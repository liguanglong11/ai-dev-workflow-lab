import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import {
  countLines,
  encodePath,
  isHexCommit,
  normalizeRelPath,
  safeJsonRead,
  sha256,
  slugify,
} from './util.js'
import {
  getChangedFiles,
  getDiff,
  getFileAtCommit,
  getGitInfo,
  getMergeBase,
  gitTry,
} from './git.js'

export const HANDOFF_DIR = 'handoff'

export function latestPointerPath(cwd) {
  return join(cwd, HANDOFF_DIR, 'latest.json')
}

export function readLatest(cwd) {
  return safeJsonRead(latestPointerPath(cwd))
}

export function handoffBranchOf(project) {
  return project.handoffBranch || 'handoff'
}

export function parseReview(text) {
  const source = String(text ?? '')
  const upper = source.toUpperCase()
  let verdict = null
  if (upper.includes('PASS_WITH_FINDINGS') || upper.includes('PASS WITH FINDINGS')) verdict = 'PASS_WITH_FINDINGS'
  else if (/\bFAIL\b/.test(upper)) verdict = 'FAIL'
  else if (/\bPASS\b/.test(upper)) verdict = 'PASS'

  const seen = new Map()
  const lines = source.split('\n')
  lines.forEach((line, index) => {
    const match = line.match(/\bF[-\s_]?(\d{1,3})\b/i)
    if (!match) return
    const id = `F-${String(Number(match[1])).padStart(2, '0')}`
    if (seen.has(id)) return
    let severity = null
    for (let i = index + 1; i < Math.min(index + 8, lines.length); i += 1) {
      if (/\bF[-\s_]?\d{1,3}\b/i.test(lines[i])) break
      const found = lines[i].match(/\bSeverity\s*:\s*(P[0-2])\b/i)
      if (found) { severity = found[1].toUpperCase(); break }
    }
    seen.set(id, { id, line: index + 1, excerpt: line.trim().slice(0, 240), ...(severity ? { severity } : {}) })
  })

  return { verdict, findings: [...seen.values()] }
}

/**
 * Build a fixed-commit review handoff page in the workspace.
 *
 * The page lives under handoff/rounds/<slug>/handoff.md and is referenced by
 * handoff/current.md. No network call is made.
 */
export function buildHandoff({
  cwd,
  project,
  round,
  question = '',
  commit = null,
  base = null,
  files = null,
  includeFull = false,
  includeDiff = true,
  allowEmpty = false,
  checks = '',
  mode = 'delivery',
  now = new Date(),
} = {}) {
  if (!cwd) throw new Error('cwd is required')
  if (!project) throw new Error('project is required (run workbench_project_add first)')
  if (!round || !String(round).trim()) throw new Error('round is required')
  const cleanRound = String(round).trim()
  const slug = slugify(cleanRound)
  if (!slug) throw new Error('round must contain a usable name')

  const info = getGitInfo(cwd)
  const repo = project.repo || info?.repo || null

  const rawFiles = Array.isArray(files) ? files : null
  let requested = null
  if (rawFiles) {
    requested = rawFiles.map((entry) => {
      const p = normalizeRelPath(entry)
      if (!p) throw new Error(`unsafe or invalid file path: ${String(entry)}`)
      return p
    })
  }

  if (!commit && info?.head) commit = info.head
  if (commit && info) {
    const resolved = gitTry(cwd, ['rev-parse', `${commit}^{commit}`])
    if (resolved && isHexCommit(resolved.trim())) commit = resolved.trim()
  }
  if (!base && commit && info) base = getMergeBase(cwd, commit)
  if (base && info) {
    const resolved = gitTry(cwd, ['rev-parse', `${base}^{commit}`])
    if (resolved && isHexCommit(resolved.trim())) base = resolved.trim()
  }

  let changed = null
  if (requested) {
    const map = new Map()
    if (info && base && commit) {
      for (const row of getChangedFiles(cwd, base, commit)) map.set(row.path, row.status)
    }
    changed = requested.map((path) => ({ path, status: map.get(path) ?? null }))
  } else if (info && base && commit) {
    changed = getChangedFiles(cwd, base, commit)
  } else {
    throw new Error(
      'Cannot derive a file list. Pass files: [...] or run in a Git checkout with base and commit (or pass both explicitly).',
    )
  }
  if (changed.length === 0 && !allowEmpty) throw new Error('No changed files were found for this round.')
  const cumulativeCount = info && base && commit ? getChangedFiles(cwd, base, commit).length : null

  const diff = includeDiff && info && base && commit ? getDiff(cwd, base, commit) : null
  const diffBytes = diff ? Buffer.byteLength(diff) : 0
  const maxDiffBytes = 300_000
  const diffTruncated = diffBytes > maxDiffBytes
  const shownDiff = diffTruncated ? diff.slice(0, maxDiffBytes) : diff

  const filesOut = changed.map(({ path, status }) => {
    let bytes = null
    let lines = null
    let digest = null
    let text = null
    if (info && commit) {
      const data = getFileAtCommit(cwd, commit, path)
      if (data) {
        bytes = data.length
        digest = sha256(data)
        text = data.toString('utf8')
        lines = countLines(text)
      }
    }
    if (text === null) {
      try {
        const data = readFileSync(join(cwd, path))
        bytes = data.length
        digest = sha256(data)
        text = data.toString('utf8')
        lines = countLines(text)
      } catch {
        /* deleted or unavailable in the working tree */
      }
    }
    const blobUrl = repo && commit ? `https://github.com/${repo}/blob/${commit}/${encodePath(path)}` : null
    const rawUrl = repo && commit ? `https://raw.githubusercontent.com/${repo}/${commit}/${encodePath(path)}` : null
    return { path, status, lines, bytes, sha256: digest, blobUrl, rawUrl, _text: text }
  })

  const withText = filesOut.map(({ _text, ...rest }) => ({ ...rest, _text }))

  const compareUrl = repo && base && commit ? `https://github.com/${repo}/compare/${base}...${commit}` : null
  const branchName = handoffBranchOf(project)
  const stableUrl = repo ? `https://github.com/${repo}/blob/${branchName}/handoff/current.md` : null
  const roundUrl = repo
    ? `https://github.com/${repo}/blob/${branchName}/handoff/rounds/${slug}/handoff.md`
    : null

  const questionText =
    String(question || '').trim() ||
    '请基于本交接页的固定 commit 做独立审查，并给出 PASS / PASS_WITH_FINDINGS / FAIL 以及逐条 findings（F-xx）。'

  const message = repo
    ? `请读 ${project.name} 的交接页并独立审查（${cleanRound}）：\n${stableUrl}\n\n本轮固定 commit：${commit}\n`
    : `请读 ${project.name} 的交接页并独立审查（${cleanRound}）。\n\n本轮固定 commit：${commit}\n`

  const generatedAt = now.toISOString()
  const pathLabel = (p, url) => (url ? `[\`${p.replaceAll('|', '\\|')}\`](${url})` : `\`${p.replaceAll('|', '\\|')}\``)

  const rows = withText
    .map((f) => {
      const links = [f.blobUrl ? `[blob](${f.blobUrl})` : null, f.rawUrl ? `[raw](${f.rawUrl})` : null]
        .filter(Boolean)
        .join(' · ')
      return `| ${pathLabel(f.path, f.blobUrl)} | ${f.status ?? '—'} | ${f.lines ?? '—'} | ${f.bytes ?? '—'} | ${f.sha256 ? `\`${f.sha256}\`` : '—'} | ${links || '—'} |`
    })
    .join('\n')

  let page = `# Project Workbench handoff — ${cleanRound}\n\n`
  page += `> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。\n\n`
  page += `| Field | Value |\n|---|---|\n`
  page += `| Project | ${project.name} |\n`
  page += `| Repository | ${repo ?? '—'} |\n`
  page += `| Round | ${cleanRound} |\n`
  page += `| Commit | \`${commit ?? '—'}\`${repo && commit ? ` · [commit](${`https://github.com/${repo}/commit/${commit}`})` : ''} |\n`
  page += `| Base | \`${base ?? '—'}\`${compareUrl ? ` · [compare](${compareUrl})` : ''} |\n`
  page += `| Branch | ${info?.branch ?? '—'} |\n`
  page += `| Mode | ${mode}${mode === 'assessment' ? ' — report-only; no source-code changes in this Round' : ''} |\n`
  page += `| Generated | ${generatedAt} |\n\n`
  page += `## Ask\n\n${questionText}\n\n`
  page += `## This Round's changed files\n\n| File | Change | Lines | Bytes | SHA-256 | Links |\n|---|---|---:|---:|---|---|\n${rows}\n\n`
  page += '## Change scope\n\n'
  page += `- This Round's declared changes: **${changed.length}** file(s) (table above).\n`
  if (cumulativeCount !== null) {
    page += `- Cumulative base → commit delta: **${cumulativeCount}** file(s)${compareUrl ? ` — [compare](${compareUrl})` : ''}. This includes earlier Rounds and is **not** this Round's change list.\n`
  }
  page += `- Mode: **${mode}**${mode === 'assessment' ? ' — report-only; no source-code changes in this Round.' : ''}\n\n`
  if (shownDiff) {
    page += `## Diff (base → commit)\n\n`
    if (diffTruncated) page += `_Diff 太大（${diffBytes} bytes），下面只显示前 ${maxDiffBytes} bytes；完整内容请用 compare 链接。_\n\n`
    page += `${fence(shownDiff, 'diff')}\n\n`
  } else if (includeDiff) {
    page += `## Diff\n\n_未提供可用的 base / commit，未生成 diff。_\n\n`
  }
  if (checks) page += `## Validation / checks\n\n${String(checks).trim()}\n\n`
  if (includeFull) {
    page += `## Full content\n\n`
    for (const f of withText) {
      if (!f._text) continue
      page += `### \`${f.path}\`\n\n${fence(f._text, '')}\n\n`
    }
  }
  page += `## Reply format\n\n`
  page += `先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：\n\n`
  page += `- F-01: …（文件路径 + 行号）\n- F-02: …\n`

  const manifest = {
    schema_version: 1,
    generated_at: generatedAt,
    round: cleanRound,
    slug,
    project: { name: project.name, id: project.id ?? null },
    repo,
    mode,
    branch: info?.branch ?? null,
    commit: commit ?? null,
    base: base ?? null,
    question: questionText,
    declared_change_count: changed.length,
    cumulative_change_count: cumulativeCount,
    files: withText.map(({ _text, ...rest }) => rest),
    diff_bytes: diffBytes,
    diff_truncated: diffTruncated,
    include_full: includeFull,
  }

  const roundDir = join(cwd, HANDOFF_DIR, 'rounds', slug)
  mkdirSync(roundDir, { recursive: true })
  const pagePath = join(roundDir, 'handoff.md')
  const manifestPath = join(roundDir, 'manifest.json')
  const requestPath = join(roundDir, 'review-request.txt')
  writeFileSync(pagePath, `${page}\n`, 'utf8')
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  writeFileSync(requestPath, `${message}\n`, 'utf8')

  const latest = {
    schema_version: 1,
    round: cleanRound,
    slug,
    generated_at: generatedAt,
    commit: commit ?? null,
    base: base ?? null,
    repo,
    page_path: `handoff/rounds/${slug}/handoff.md`,
    manifest_path: `handoff/rounds/${slug}/manifest.json`,
    request_path: `handoff/rounds/${slug}/review-request.txt`,
    message,
    stable_url: stableUrl,
    round_url: roundUrl,
  }
  writeFileSync(latestPointerPath(cwd), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
  writeFileSync(join(cwd, HANDOFF_DIR, 'current.md'), renderCurrent(latest), 'utf8')

  return {
    ok: true,
    round: cleanRound,
    slug,
    commit: commit ?? null,
    base: base ?? null,
    repo,
    files: withText.length,
    pagePath: relative(cwd, pagePath).split('\\').join('/'),
    manifestPath: relative(cwd, manifestPath).split('\\').join('/'),
    reviewRequestPath: relative(cwd, requestPath).split('\\').join('/'),
    message,
    stableUrl,
    roundUrl,
    text: `Built handoff for ${cleanRound}: ${withText.length} file(s), ${pagePath}. Publish with workbench_handoff_publish to get the GitHub URL.`,
  }
}

function fence(text, language) {
  const runs = text.match(/`+/g) || []
  let size = 3
  for (const run of runs) size = Math.max(size, run.length + 1)
  const bar = '`'.repeat(size)
  return `${bar}${language}\n${text.endsWith('\n') ? text : `${text}\n`}${bar}`
}

function renderCurrent(latest) {
  const lines = []
  lines.push('# Project Workbench — current handoff')
  lines.push('')
  lines.push(`Latest round: **${latest.round}** → [handoff page](rounds/${latest.slug}/handoff.md)`)
  lines.push('')
  lines.push(`- Commit: \`${latest.commit ?? '—'}\``)
  lines.push(`- Base: \`${latest.base ?? '—'}\``)
  lines.push(`- Generated: ${latest.generated_at}`)
  if (latest.stable_url) lines.push(`- Stable entry: ${latest.stable_url}`)
  lines.push('')
  lines.push('## Message for ChatGPT')
  lines.push('')
  lines.push('```text')
  lines.push(latest.message.trim())
  lines.push('```')
  lines.push('')
  return `${lines.join('\n')}\n`
}

/** Save a ChatGPT review reply, parse verdict and F-xx findings. */
export function receiveReview({ cwd, round = null, text, now = new Date() } = {}) {
  const source = String(text ?? '').trim()
  if (!source) throw new Error('text is required: paste the ChatGPT review reply')
  const latest = readLatest(cwd)
  const slug = round ? slugify(String(round)) : latest?.slug
  if (!slug) throw new Error('No round specified and no handoff/latest.json found; run workbench_handoff_build first.')

  const roundDir = join(cwd, HANDOFF_DIR, 'rounds', slug)
  mkdirSync(roundDir, { recursive: true })
  const reviewPath = join(roundDir, 'review.md')
  const findingsPath = join(roundDir, 'findings.json')
  const parsed = parseReview(source)
  const receivedAt = now.toISOString()
  writeFileSync(reviewPath, `${source}\n`, 'utf8')
  writeFileSync(
    findingsPath,
    `${JSON.stringify({ schema_version: 1, received_at: receivedAt, ...parsed }, null, 2)}\n`,
    'utf8',
  )

  if (latest && latest.slug === slug) {
    latest.review = { received_at: receivedAt, verdict: parsed.verdict, findings: parsed.findings.length }
    writeFileSync(latestPointerPath(cwd), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
  }

  const ids = parsed.findings.map((f) => f.id).join(', ') || 'none'
  return {
    ok: true,
    round: slug,
    verdict: parsed.verdict,
    findings: parsed.findings,
    reviewPath: relative(cwd, reviewPath).split('\\').join('/'),
    findingsPath: relative(cwd, findingsPath).split('\\').join('/'),
    text: `Saved review for ${slug}: verdict=${parsed.verdict ?? 'unknown'}, findings=${ids}.`,
  }
}
