import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import {
  contextRevision,
  MemoryError,
  loadFindings,
  loadCurrent,
  loadDecisions,
  loadPlan,
  loadProject,
  readRoundDoc,
  statePaths,
  validateMemory,
  writeRoundDoc,
  roundFileName,
} from './memory.js'
import { getDiff, getGitInfo, getMergeBase, git, gitTry, getFileAtCommit } from './git.js'
import { buildHandoff, parseReview } from './handoff.js'
import { sha256, countLines } from './util.js'

export function buildEvidenceIndex({ cwd, round, commit, base, changedFiles = [], checks = '', extraEvidence = [], now = new Date() }) {
  const root = join(cwd, 'handoff', 'rounds', round, 'evidence')
  mkdirSync(root, { recursive: true })
  const entries = []
  const add = (entry) => { entries.push(entry); return entry }

  const diff = base && commit ? getDiff(cwd, base, commit) : null
  if (diff) {
    const file = `handoff/rounds/${round}/evidence/diff.patch`
    writeFileSync(join(cwd, file), diff, 'utf8')
    add({
      id: `EV-${String(entries.length + 1).padStart(3, '0')}`,
      kind: 'diff',
      title: `git diff ${base}..${commit}`,
      file,
      bytes: Buffer.byteLength(diff),
      lines: countLines(diff),
      sha256: sha256(diff),
    })
  }

  if (base && commit) {
    const log = gitTry(cwd, ['log', '--oneline', '--no-decorate', `${base}..${commit}`])
    if (log && log.trim()) {
      const file = `handoff/rounds/${round}/evidence/git-log.txt`
      writeFileSync(join(cwd, file), log, 'utf8')
      add({ id: `EV-${String(entries.length + 1).padStart(3, '0')}`, kind: 'git-log', title: 'commit history', file, bytes: Buffer.byteLength(log), lines: countLines(log), sha256: sha256(log) })
    }
  }

  for (const f of changedFiles) {
    add({
      id: `EV-${String(entries.length + 1).padStart(3, '0')}`,
      kind: 'file',
      title: f.path,
      path: f.path,
      commit,
      bytes: f.bytes ?? null,
      lines: f.lines ?? null,
      sha256: f.sha256 ?? null,
    })
  }

  if (checks && String(checks).trim()) {
    const text = String(checks).trim() + '\n'
    const file = `handoff/rounds/${round}/evidence/checks.txt`
    writeFileSync(join(cwd, file), text, 'utf8')
    add({ id: `EV-${String(entries.length + 1).padStart(3, '0')}`, kind: 'checks', title: 'validation / tests / checks', file, bytes: Buffer.byteLength(text), lines: countLines(text), sha256: sha256(text) })
  }

  let extraIndex = 0
  for (const e of Array.isArray(extraEvidence) ? extraEvidence : []) {
    if (!e || typeof e !== 'object') continue
    extraIndex += 1
    if (typeof e.text === 'string') {
      const id = e.id ? String(e.id) : `EV-EXTRA-${extraIndex}`
      const file = `handoff/rounds/${round}/evidence/${id.replace(/[^A-Za-z0-9._-]/g, '_')}.txt`
      writeFileSync(join(cwd, file), e.text, 'utf8')
      add({ id, kind: e.kind || 'text', title: e.title || id, file, bytes: Buffer.byteLength(e.text), lines: countLines(e.text), sha256: sha256(e.text), note: e.note || '' })
    } else if (typeof e.path === 'string' && existsSync(join(cwd, e.path))) {
      const bytes = readFileSync(join(cwd, e.path))
      add({ id: e.id ? String(e.id) : `EV-EXTRA-${extraIndex}`, kind: e.kind || 'file', title: e.title || e.path, path: e.path, commit, bytes: bytes.length, lines: countLines(bytes.toString('utf8')), sha256: sha256(bytes), note: e.note || '' })
    }
  }

  return {
    schema_version: 1,
    round,
    project_id: loadProject(cwd).id,
    commit,
    base_commit: base,
    generated_at: now.toISOString(),
    entries,
  }
}

function md(value) {
  return String(value ?? '—').replaceAll('|', '\\|').replaceAll('\n', ' ')
}
function list(values, fallback = '—') {
  if (!Array.isArray(values) || values.length === 0) return fallback
  return values.map((v) => `- ${typeof v === 'string' ? v : JSON.stringify(v)}`).join('\n')
}

export function renderL1({ project, plan, current, decisions, round, now = new Date() }) {
  const tasks = plan.tasks ?? []
  const statusOf = (id) => current.task_status?.[id] ?? 'not_started'
  const by = Object.fromEntries(['completed', 'in_progress', 'not_started', 'paused'].map((s) => [s, tasks.filter((t) => statusOf(t.id) === s)]))
  const confirmed = decisions.filter((d) => d.status === 'confirmed')
  const pending = decisions.filter((d) => d.status === 'pending')
  const changes = round?.plan_changes ?? []
  const lines = []
  lines.push('# L1 — Project Management Snapshot', '')
  lines.push(`- Project: **${project.name}** (${project.id}) — \`${project.repo}\``)
  lines.push(`- Current development baseline: branch \`${round?.branch ?? '—'}\` @ \`${round?.commit ?? '—'}\` (base \`${round?.base_commit ?? '—'}\`)`)
  lines.push(`- Round: \`${round?.round ?? '—'}\` · Snapshot: ${round?.created_at ?? now.toISOString()}`)
  lines.push(`- Plan revision: ${plan.revision} · Current revision: ${current.revision} · as_of: ${current.as_of}`)
  lines.push('')
  lines.push('## Phase & milestones', '')
  lines.push(`- Current phase: **${current.current_phase}** — ${md((plan.phases ?? []).find((p) => p.id === current.current_phase)?.title)}`)
  lines.push(`- Current milestone: **${current.current_milestone}** — ${md((plan.milestones ?? []).find((m) => m.id === current.current_milestone)?.title)}`)
  for (const m of plan.milestones ?? []) lines.push(`- ${m.id} ${m.title} (phase ${m.phase ?? '—'})`)
  lines.push('')
  lines.push('## Plan vs actual', '')
  lines.push('| Task | Planned outcome | Actual status | Actual evidence |')
  lines.push('|---|---|---|---|')
  for (const t of tasks) {
    const ev = (current.task_evidence?.[t.id] ?? []).join(', ') || '—'
    lines.push(`| ${md(t.id)} ${md(t.title)} | ${md(t.acceptance ?? '—')} | ${statusOf(t.id)} | ${md(ev)} |`)
  }
  lines.push('')
  lines.push('## Completed / in progress / not started / paused', '')
  lines.push(`- Completed: ${by.completed.map((t) => `${t.id} ${t.title}`).join('; ') || '—'}`)
  lines.push(`- In progress: ${by.in_progress.map((t) => `${t.id} ${t.title}`).join('; ') || '—'}`)
  lines.push(`- Not started: ${by.not_started.map((t) => `${t.id} ${t.title}`).join('; ') || '—'}`)
  lines.push(`- Paused: ${by.paused.map((t) => `${t.id} ${t.title}`).join('; ') || '—'}`)
  lines.push('')
  lines.push('## Plan changes this round', '')
  lines.push(list(changes))
  lines.push('')
  lines.push('## Technical state', '')
  lines.push(md(current.technical_state ?? '—'))
  lines.push('')
  lines.push('## Risks, blockers and open issues', '')
  const risks = Array.isArray(current.risks) ? current.risks : []
  for (const r of risks) {
    if (typeof r === 'string') lines.push(`- ${md(r)}`)
    else if (r && typeof r === 'object') lines.push(`- [${r.severity ?? 'unclassified'}/${r.status ?? 'open'}] ${r.id ?? '—'}: ${md(r.summary ?? r.description ?? r.text ?? '—')}`)
  }
  if ((current.blockers ?? []).length) for (const b of current.blockers) lines.push(`- blocker: ${md(b)}`)
  if (!risks.length && !(current.blockers ?? []).length) lines.push('- —')
  lines.push('')
  lines.push('## Human decisions', '')
  lines.push('Confirmed:')
  for (const d of confirmed) lines.push(`- ${d.id}: ${md(d.title)} — ${md(d.decision)} (source: ${md(d.source)})`)
  if (!confirmed.length) lines.push('- —')
  lines.push('Pending:')
  for (const d of pending) lines.push(`- ${d.id}: ${md(d.title)} — ${md(d.decision)}`)
  if (!pending.length) lines.push('- —')
  lines.push('')
  lines.push('## Next step', '')
  lines.push(md(current.next_action))
  if (current.next_node) lines.push(`- Next node: ${md(current.next_node)}`)
  lines.push('')
  lines.push(`_Derived from state/project.json, state/plan.json (r${plan.revision}), state/current.json (r${current.revision}), state/decisions.jsonl and the round record; evidence is in L3._`)
  lines.push('')
  return lines.join('\n')
}

export function renderL2({ project, round, manifest, delivery = {}, question = '', findings = [] }) {
  const lines = []
  lines.push(`# L2 — Delivery & Review Report — ${round.round}`, '')
  lines.push(`- Project: **${project.name}** (${project.id}) — \`${project.repo}\``)
  lines.push(`- Round: \`${round.round}\` · Branch: \`${round.branch ?? '—'}\` · Commit: \`${round.commit}\` · Base: \`${round.base_commit}\``)
  lines.push(`- Mode: ${round.mode} · Generated: ${round.created_at}`)
  lines.push('')
  lines.push('## Task objective', '')
  lines.push(md(delivery.objective ?? round.task?.title ?? '—'))
  lines.push('')
  lines.push('## Completed / not completed', '')
  lines.push('Completed:')
  for (const x of delivery.completed ?? []) lines.push(`- ${md(x)}`)
  if (!(delivery.completed ?? []).length) lines.push('- —')
  lines.push('Incomplete:')
  for (const x of delivery.incomplete ?? []) lines.push(`- ${md(x)}`)
  if (!(delivery.incomplete ?? []).length) lines.push('- —')
  lines.push('')
  lines.push('## Changed files and reasons', '')
  lines.push('| File | Change | Lines | Bytes | SHA-256 | Reason |')
  lines.push('|---|---|---:|---:|---|---|')
  for (const f of manifest.files ?? []) lines.push(`| \`${md(f.path)}\` | ${f.status ?? '—'} | ${f.lines ?? '—'} | ${f.bytes ?? '—'} | ${f.sha256 ? '`' + f.sha256 + '`' : '—'} | ${md(delivery.fileReasons?.[f.path] ?? '见 diff / Changed file')} |`)
  lines.push('')
  lines.push('## Core implementation', '')
  lines.push(md(delivery.implementation ?? '—'))
  lines.push('')
  lines.push('## Tests and verification', '')
  lines.push(md(delivery.checks ?? '—'))
  lines.push('')
  lines.push('## Known issues and verification limits', '')
  for (const x of delivery.knownIssues ?? []) lines.push(`- ${md(x)}`)
  if (!(delivery.knownIssues ?? []).length) lines.push('- none recorded')
  for (const x of delivery.verificationLimits ?? []) lines.push(`- limit: ${md(x)}`)
  if (!(delivery.verificationLimits ?? []).length) lines.push('- No additional verification limit stated.')
  lines.push('')
  lines.push('## Active findings')
  lines.push('')
  const activeFindings = (findings ?? []).filter((f) => !['closed', 'withdrawn'].includes(f.status))
  if (activeFindings.length === 0) {
    lines.push('- none')
  } else {
    lines.push('| ID | Severity | Source round | Status | Summary |')
    lines.push('|---|---|---|---|---|')
    for (const f of activeFindings) {
      lines.push(`| ${md(f.id ?? '—')} | ${md(f.severity ?? 'unclassified')} | ${md(f.round ?? '—')} | ${md(f.status ?? '—')} | ${md(String(f.summary ?? '—').slice(0, 180))} |`)
    }
  }
  lines.push('')
  lines.push('## Relation to plan, architecture and prior decisions', '')
  lines.push(md(delivery.relation ?? '—'))
  lines.push('')
  lines.push('## Questions for ChatGPT review', '')
  lines.push(md(question || '请基于本报告和固定 commit 做独立审查，并逐条给出 F-xx findings。'))
  lines.push('')
  lines.push('_Evidence: see the same round L3 index. It is not inlined by default._')
  lines.push('')
  return lines.join('\n')
}

export function reportPaths(cwd, slug) {
  const base = join('handoff', 'rounds', slug)
  return {
    L1: `${base}/L1.md`.split('\\').join('/'),
    L2: `${base}/L2.md`.split('\\').join('/'),
    L3: `${base}/L3.json`.split('\\').join('/'),
  }
}

function appendReportLinks(cwd, pagePath, reportSha256) {
  const names = { L1: 'L1.md', L2: 'L2.md', L3: 'L3.json' }
  const rows = ['L1', 'L2', 'L3']
    .map((layer) => `| ${layer} | [${names[layer]}](./${names[layer]}) | \`${reportSha256[layer]}\` |`)
    .join('\n')
  const block = [
    '',
    '## Report files in this publication',
    '',
    '| Layer | Report | SHA-256 |',
    '|---|---|---|',
    rows,
    '',
    'These files are siblings of this page in the same Round directory. The displayed SHA-256 values are the fixed report hashes for this publication; use them to verify the files you read.',
    '',
  ].join('\n')
  const abs = join(cwd, pagePath)
  writeFileSync(abs, `${readFileSync(abs, 'utf8').trimEnd()}\n${block}`, 'utf8')
}

/**
 * Convert the legacy one-page builder into the P0 round pipeline: record,
 * evidence index and L1/L2/L3 projections. Legacy export fields remain.
 */
export function buildRound({
  cwd, project, round, mode = 'delivery', question = '',
  commit = null, base = null, files = null,
  checks = '', objective = '', completed = [], incomplete = [], implementation = '',
  knownIssues = [], verificationLimits = [], relation = '', planChanges = [],
  taskId = null, taskText = null, fileReasons = {}, extraEvidence = [], now = new Date(),
} = {}) {
  const validation = validateMemory(cwd)
  if (!validation.ok) throw new MemoryError('MEMORY_INVALID', validation.errors.join('; '))
  roundFileName(round)

  const projectDoc = loadProject(cwd)
  if (project && (String(project.repo).toLowerCase() !== String(projectDoc.repo).toLowerCase() || project.id !== projectDoc.id)) {
    throw new MemoryError('PROJECT_MAPPING_CONFLICT', `workspace project ${project.id}/${project.repo} conflicts with state/project.json ${projectDoc.id}/${projectDoc.repo}`)
  }

  const info = getGitInfo(cwd)
  let c = commit || info?.head || null
  if (c && info) c = gitTry(cwd, ['rev-parse', `${c}^{commit}`])?.trim() || c
  if (!c) throw new MemoryError('ROUND_COMMIT_REQUIRED', 'a delivery commit is required')
  let b = base || (info ? getMergeBase(cwd, c) : null) || null
  if (mode === 'assessment' && !base) b = c

  const prior = readRoundDoc(cwd, round)
  if (prior) {
    if (String(prior.commit).toLowerCase() !== String(c).toLowerCase() || prior.mode !== mode) {
      throw new MemoryError('ROUND_ALREADY_BOUND', `round ${round} is already bound to ${prior.commit} (${prior.mode}); refusing to rebind to ${c}`)
    }
    return { ok: true, existing: true, round, commit: prior.commit, base_commit: prior.base_commit, reports: prior.reports, text: `Round ${round} already exists at ${prior.commit}; not rebuilt.` }
  }

  const handoff = buildHandoff({
    cwd, project: projectDoc, round, question, commit: c, base: b, files,
    includeFull: false, includeDiff: false, allowEmpty: mode === 'assessment', checks, mode,
    now,
  })
  const manifest = JSON.parse(readFileSync(join(cwd, handoff.manifestPath), 'utf8'))
  const changed = (manifest.files ?? []).map((f) => ({ path: f.path, status: f.status, lines: f.lines, bytes: f.bytes, sha256: f.sha256 }))
  const evidence = buildEvidenceIndex({ cwd, round, commit: c, base: b, changedFiles: changed, checks, extraEvidence, now })
  const slug = handoff.slug
  const paths = reportPaths(cwd, slug)

  const l1 = renderL1({
    project: projectDoc,
    plan: loadPlan(cwd),
    current: loadCurrent(cwd),
    decisions: loadDecisions(cwd),
    round: { round, branch: info?.branch ?? null, commit: c, base_commit: b, created_at: now.toISOString(), plan_changes: planChanges },
    now,
  })
  const l2 = renderL2({
    project: projectDoc,
    round: { round, mode, branch: info?.branch ?? null, commit: c, base_commit: b, created_at: now.toISOString(), task: { title: objective } },
    manifest,
    delivery: { objective, completed, incomplete, implementation, checks, knownIssues, verificationLimits, relation, fileReasons },
    question,
    findings: loadFindings(cwd),
  })
  const l3 = `${JSON.stringify(evidence, null, 2)}\n`
  const reportSha256 = { L1: sha256(l1), L2: sha256(l2), L3: sha256(l3) }

  writeFileSync(join(cwd, paths.L1), l1, 'utf8')
  writeFileSync(join(cwd, paths.L2), l2, 'utf8')
  writeFileSync(join(cwd, paths.L3), l3, 'utf8')
  appendReportLinks(cwd, handoff.pagePath, reportSha256)
  try {
    const manifestAfter = JSON.parse(readFileSync(join(cwd, handoff.manifestPath), 'utf8'))
    manifestAfter.reports = paths
    manifestAfter.report_sha256 = reportSha256
    writeFileSync(join(cwd, handoff.manifestPath), `${JSON.stringify(manifestAfter, null, 2)}\n`, 'utf8')
  } catch { /* manifest remains valid if it cannot be enriched */ }

  let task = null
  if (taskText && String(taskText).trim()) {
    const tp = join(cwd, 'state', 'tasks', `${round}.md`)
    mkdirSync(join(cwd, 'state', 'tasks'), { recursive: true })
    writeFileSync(tp, String(taskText).trim() + '\n', 'utf8')
    task = { task_id: taskId ?? round, title: objective || null, text_path: `state/tasks/${round}.md`, text_sha256: sha256(String(taskText).trim() + '\n') }
  } else {
    task = { task_id: taskId ?? round, title: objective || null }
  }

  const record = {
    schema_version: 1,
    round,
    project_id: projectDoc.id,
    mode,
    created_at: now.toISOString(),
    task,
    commit: c,
    base_commit: b ?? null,
    branch: info?.branch ?? null,
    changed_files: changed,
    plan_changes: planChanges,
    question,
    reports: paths,
    report_sha256: reportSha256,
    evidence_index_path: paths.L3,
    status_history: [],
    publication: null,
    reviews: [],
    human_acceptance: null,
  }
  writeRoundDoc(cwd, record)
  record.context_revision = contextRevision(cwd)
  if (!record.context_revision) throw new MemoryError('CONTEXT_REVISION_UNAVAILABLE', 'cannot compute context revision after round record is written')
  writeRoundDoc(cwd, record)

  return {
    ok: true,
    round, slot: slug, commit: c, base: b ?? null, mode,
    reports: paths,
    report_sha256: record.report_sha256,
    evidence_count: evidence.entries.length,
    pagePath: handoff.pagePath,
    manifestPath: handoff.manifestPath,
    message: handoff.message,
    stableUrl: handoff.stableUrl,
    roundUrl: handoff.roundUrl,
    text: `Built ${mode} round ${round} @ ${c}: ${record.report_sha256.L1.slice(0, 12)}… L1/L2/L3 (${evidence.entries.length} evidence entries). Not yet HARNESS_REPORTED.`,
  }
}

export function readRoundReport(cwd, round, layer) {
  if (!['L1', 'L2', 'L3'].includes(layer)) throw new MemoryError('REPORT_LAYER', 'layer must be L1, L2 or L3')
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  const rel = record.reports?.[layer]
  if (!rel) throw new MemoryError('REPORT_MISSING', `round ${round} has no ${layer} report`)
  const text = readFileSync(join(cwd, rel), 'utf8')
  if (record.report_sha256?.[layer] !== sha256(text)) throw new MemoryError('REPORT_HASH_MISMATCH', `${layer} report hash mismatch`)
  return { ok: true, round, layer, commit: record.commit, path: rel, sha256: sha256(text), text }
}

export function readEvidenceIndex(cwd, round) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  const rel = record.reports?.L3
  const index = JSON.parse(readFileSync(join(cwd, rel), 'utf8'))
  return { index, record, path: rel }
}

/** Metadata-only evidence filtering: never reads entry payloads. */
export function filterEvidenceEntries(entries, { query = '', kind = '' } = {}) {
  const q = String(query ?? '').trim().toLowerCase()
  const k = String(kind ?? '').trim().toLowerCase()
  return (entries ?? []).filter((e) => {
    if (k && String(e.kind ?? '').toLowerCase() !== k) return false
    if (!q) return true
    return [e.id, e.kind, e.title, e.file, e.path]
      .some((value) => String(value ?? '').toLowerCase().includes(q))
  })
}

/** Read-only, bounded content search; snippets only, never full payloads. */
export function searchEvidenceContent(cwd, round, { query = '', kind = '', maxHits = 20 } = {}) {
  const q = String(query ?? '').trim()
  if (!q) throw new MemoryError('EVIDENCE_SEARCH_QUERY_REQUIRED', 'content search requires a non-empty query')
  const { index, record } = readEvidenceIndex(cwd, round)
  const needle = q.toLowerCase()
  const hits = []
  let searched = 0
  let skipped = 0
  for (const entry of index.entries) {
    if (kind && entry.kind !== kind) continue
    searched += 1
    let evidence
    try { evidence = getEvidence(cwd, round, entry.id, { maxBytes: 32 * 1024 * 1024 }) } catch { skipped += 1; continue }
    const text = evidence.content
    const at = text.toLowerCase().indexOf(needle)
    if (at < 0) continue
    const line = text.slice(0, at).split('\n').length
    const lineStart = text.lastIndexOf('\n', at - 1) + 1
    const nextLine = text.indexOf('\n', at)
    const lineEnd = nextLine < 0 ? text.length : nextLine
    let snippet = text.slice(lineStart, lineEnd).trim()
    if (snippet.length > 240) snippet = snippet.slice(0, 240) + '…'
    hits.push({ id: entry.id, kind: entry.kind, title: entry.title, line, snippet, truncated: evidence.truncated })
    if (hits.length >= maxHits) break
  }
  const text = hits.length
    ? `${hits.length} content hit(s) for "${q}" in ${round} (snippets show the first match per entry):\n${hits.map((h) => `${h.id} · ${h.kind} · ${h.title} · line ${h.line}: ${h.snippet}`).join('\n')}`
    : `No evidence content matched "${q}" in round ${round}.`
  return { ok: true, round, commit: record.commit, query: q, kind: kind || null, hits, searched, skipped, maxHits, text }
}

export function getEvidence(cwd, round, id, { maxBytes = 50000 } = {}) {
  const { index, record } = readEvidenceIndex(cwd, round)
  const entry = index.entries.find((e) => e.id === id)
  if (!entry) throw new MemoryError('EVIDENCE_NOT_FOUND', `evidence ${id} not found in round ${round}`)
  let bytes
  if (entry.kind === 'file' && entry.commit) {
    bytes = getFileAtCommit(cwd, entry.commit, entry.path)
    if (!bytes) throw new MemoryError('EVIDENCE_UNAVAILABLE', `evidence file ${entry.path} not found at ${entry.commit}`)
  } else if (entry.file) {
    bytes = readFileSync(join(cwd, entry.file))
  } else throw new MemoryError('EVIDENCE_UNAVAILABLE', `evidence ${id} has no readable payload`)
  const full = bytes
  const truncated = full.length > maxBytes
  const content = full.subarray(0, maxBytes).toString('utf8')
  return { ok: true, round, id, kind: entry.kind, title: entry.title, bytes: full.length, sha256: sha256(full), truncated, content, commit: record.commit }
}
