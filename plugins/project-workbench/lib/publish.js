import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import {
  apiBaseOf,
  commitFilesToBranch,
  requireGitHubToken,
  verifyPublishedFile,
} from './github.js'
import { handoffBranchOf, latestPointerPath, readLatest } from './handoff.js'
import { slugify } from './util.js'
import { sha256 } from './util.js'
import { readRoundDoc, writeRoundDoc } from './memory.js'
import { hasStatus } from './rounds.js'

/** Collect handoff/** files as repo-relative paths plus their bytes. */
export function collectHandoffFiles(cwd) {
  const root = join(cwd, 'handoff')
  if (!existsSync(root)) throw new Error('No handoff/ directory found. Run workbench_handoff_build first.')
  const out = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.DS_Store') continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.isFile()) {
        const path = relative(cwd, full).split('\\').join('/')
        out.push({ path, content: readFileSync(full) })
      }
    }
  }
  walk(root)
  if (out.length === 0) throw new Error('handoff/ is empty. Run workbench_handoff_build first.')
  return out
}

/**
 * Publish the whole local handoff/ directory to the project's dedicated
 * handoff branch through the GitHub API. Never touches main.
 */
export async function publishHandoff({
  cwd,
  project,
  round = null,
  apiBase = apiBaseOf(),
  tokenInfo = requireGitHubToken(),
  now = new Date(),
  dryRun = false,
} = {}) {
  const latest = readLatest(cwd)
  const slug = round ? slugify(round) : latest?.slug
  if (!slug) throw new Error('No built handoff found. Run workbench_handoff_build first.')
  const branch = handoffBranchOf(project)
  const defaultBranch = project.defaultBranch || 'main'
  const files = collectHandoffFiles(cwd)
  const message = `请读 ${project.name} 的交接页并独立审查（${latest?.round ?? slug}）：\nhttps://github.com/${project.repo}/blob/${branch}/handoff/current.md\n\n本轮固定 commit：${latest?.commit ?? '—'}\n`
  const plan = {
    repo: project.repo,
    branch,
    defaultBranch,
    files: files.map((f) => `${f.path} (${f.content.length} bytes)`),
    commitMessage: `docs: publish Project Workbench handoff ${slug}`,
  }
  if (dryRun) return { ok: true, dryRun: true, plan, message, text: 'Dry run: nothing was written.' }

  const result = await commitFilesToBranch({
    apiBase,
    token: tokenInfo.token,
    repo: project.repo,
    branch,
    defaultBranch,
    files,
    message: plan.commitMessage,
  })

  const current = files.find((f) => f.path === 'handoff/current.md')
  const verified = current
    ? await verifyPublishedFile({
        apiBase,
        token: tokenInfo.token,
        repo: project.repo,
        path: 'handoff/current.md',
        ref: result.commit,
        expectedBuffer: current.content,
      })
    : false

  const stableUrl = `https://github.com/${project.repo}/blob/${branch}/handoff/current.md`
  const roundUrl = `https://github.com/${project.repo}/blob/${branch}/handoff/rounds/${slug}/handoff.md`
  const commitUrl = `https://github.com/${project.repo}/commit/${result.commit}`
  const publishedAt = now.toISOString()

  if (latest) {
    latest.publication = {
      branch,
      commit: result.commit,
      published_at: publishedAt,
      verified,
      stable_url: stableUrl,
      round_url: roundUrl,
    }
    writeFileSync(latestPointerPath(cwd), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
    const requestFile = join(cwd, 'handoff', 'rounds', slug, 'review-request.txt')
    if (existsSync(requestFile)) writeFileSync(requestFile, `${message}\n`, 'utf8')
    const pubFile = join(cwd, 'handoff', 'rounds', slug, 'publication.json')
    writeFileSync(pubFile, `${JSON.stringify(latest.publication, null, 2)}\n`, 'utf8')
  }

  return {
    ok: true,
    dryRun: false,
    branch,
    commit: result.commit,
    branchCreated: result.branchCreated,
    verified,
    stableUrl,
    roundUrl,
    commitUrl,
    message,
    text: `Published ${files.length} handoff file(s) to ${project.repo}@${branch} (commit ${result.commit}). verified=${verified}. Send: ${stableUrl}`,
  }
}


/**
 * P0 round-aware publish: after the legacy publish succeeds, verify every
 * uploaded handoff file by SHA-256, record the immutable publication, and only
 * then append HARNESS_REPORTED.
 */
export async function publishRound({ cwd, project, round = null, dryRun = false, now = new Date(), ...rest } = {}) {
  const record = readRoundDoc(cwd, round ?? '')
  if (!record) throw new Error(`round ${String(round)} has no state/rounds record. Run workbench_handoff_build first.`)
  if (hasStatus(record, 'HARNESS_REPORTED')) {
    return {
      ok: true,
      already: true,
      round: record.round,
      commit: record.commit,
      publication: record.publication,
      text: `Round ${record.round} is already HARNESS_REPORTED at publication ${record.publication?.commit}. No new publication.`,
    }
  }
  if (dryRun) {
    const planResult = await publishHandoff({ cwd, project, round: record.round, dryRun: true, ...rest })
    return { ...planResult, round: record.round, deliveryCommit: record.commit }
  }

  // Resolve the same credentials/API base used by publishHandoff up front, so
  // the all-file readback never falls back to unauthenticated anonymous API
  // calls (which can hit GitHub's 60/hour quota and produce false failures).
  const tokenInfo = rest.tokenInfo ?? requireGitHubToken()
  const apiBase = rest.apiBase ?? apiBaseOf()
  // Snapshot exactly what will be uploaded: publishHandoff updates latest.json /
  // review-request.txt / publication.json after the commit, so reading again below
  // would compare against post-publication local bytes.
  const files = collectHandoffFiles(cwd)
  const legacy = await publishHandoff({ cwd, project, round: record.round, now, ...rest, apiBase, tokenInfo })
  const failures = []
  for (const file of files) {
    const ok = await verifyPublishedFile({
      apiBase,
      token: tokenInfo.token,
      repo: project.repo,
      path: file.path,
      ref: legacy.commit,
      expectedBuffer: file.content,
    })
    if (!ok) failures.push(file.path)
  }
  if (failures.length) {
    throw new Error(`PUBLISH_VERIFY_FAILED: ${failures.length}/${files.length} files failed readback: ${failures.slice(0, 10).join(', ')}`)
  }
  const reportHash = sha256(JSON.stringify(record.report_sha256 ?? {}))
  record.publication = {
    branch: legacy.branch,
    commit: legacy.commit,
    published_at: now.toISOString(),
    verified: true,
    files_verified: files.length,
    report_sha256: record.report_sha256 ?? null,
    report_hash: reportHash,
    stable_url: legacy.stableUrl,
    round_url: legacy.roundUrl,
    branch_created: legacy.branchCreated === true,
  }
  record.status_history = record.status_history ?? []
  record.status_history.push({
    status: 'HARNESS_REPORTED',
    at: now.toISOString(),
    by: 'workbench_handoff_publish',
    evidence_refs: [`publication:${legacy.commit}`, `report_hash:${reportHash}`],
  })
  writeRoundDoc(cwd, record)
  return {
    ...legacy,
    ok: true,
    round: record.round,
    deliveryCommit: record.commit,
    files_verified: files.length,
    verified: true,
    report_hash: reportHash,
    publication: record.publication,
    text: `Published ${record.round}: ${files.length}/${files.length} handoff files verified; HARNESS_REPORTED recorded at ${legacy.commit}.`,
  }
}
