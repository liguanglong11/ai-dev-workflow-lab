import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import {
  MemoryError,
  loadDecisions,
  loadFindings,
  loadProject,
  readRoundDoc,
  statePaths,
  writeJsonl,
  writeRoundDoc,
  listRoundDocs,
  roundFileName,
} from './memory.js'
import { parseReview } from './handoff.js'
import { sha256 } from './util.js'

export const ROUND_STATUSES = ['HARNESS_REPORTED', 'CHATGPT_REVIEWED', 'HUMAN_ACCEPTED']
export const FINDING_STATUSES = ['open', 'addressed', 'closed', 'withdrawn', 'accepted']

export function hasStatus(record, status) {
  return Array.isArray(record?.status_history) && record.status_history.some((h) => h.status === status)
}

export function latestStatus(record) {
  return record?.status_history?.[record.status_history.length - 1]?.status ?? null
}

export function latestRound(cwd) {
  const rounds = listRoundDocs(cwd)
  if (rounds.length === 0) return null
  rounds.sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
  return rounds[rounds.length - 1]
}

function appendStatus(record, status, { at, by, evidenceRefs = [] }) {
  if (!ROUND_STATUSES.includes(status)) throw new MemoryError('ROUND_STATUS_INVALID', `unknown status ${status}`)
  if (hasStatus(record, status)) return false
  if (status === 'CHATGPT_REVIEWED' && !hasStatus(record, 'HARNESS_REPORTED')) {
    throw new MemoryError('INVALID_STATE_TRANSITION', 'CHATGPT_REVIEWED requires HARNESS_REPORTED first')
  }
  if (status === 'HUMAN_ACCEPTED' && !hasStatus(record, 'CHATGPT_REVIEWED')) {
    throw new MemoryError('INVALID_STATE_TRANSITION', 'HUMAN_ACCEPTED requires CHATGPT_REVIEWED first')
  }
  record.status_history = record.status_history ?? []
  record.status_history.push({ status, at, by, evidence_refs: evidenceRefs })
  return true
}

function validateReviewFile(cwd, record, review) {
  const errors = []
  if (!review?.text_path) return errors.concat([`round ${record.round}: review ${review?.id} lacks text_path`])
  const p = join(cwd, review.text_path)
  if (!existsSync(p)) return errors.concat([`round ${record.round}: review text missing: ${review.text_path}`])
  try {
    const bytes = readFileSync(p)
    if (sha256(bytes) !== review.text_sha256) errors.push(`round ${record.round}: review hash mismatch ${review.id}`)
  } catch (error) {
    errors.push(`round ${record.round}: cannot read review ${review.id}: ${error.message}`)
  }
  return errors
}

/** Validate every round record and its linkage to reports/reviews. */
export function validateRounds(cwd) {
  const errors = []
  const warnings = []
  let project = null
  try { project = loadProject(cwd) } catch { /* validateMemory reports this first */ }
  let records = []
  try { records = listRoundDocs(cwd) } catch (error) { return { ok: false, errors: [error.message], warnings } }

  for (const record of records) {
    const id = record?.round ?? '<unknown>'
    if (!record || record.schema_version !== 1) errors.push(`round ${id}: schema_version must be 1`)
    if (!record || record.project_id !== project?.id) errors.push(`round ${id}: project_id does not match state/project.json`)
    if (!['delivery', 'assessment'].includes(record?.mode)) errors.push(`round ${id}: mode must be delivery|assessment`)
    if (!record?.commit) errors.push(`round ${id}: commit is required`)
    if (!record?.base_commit) errors.push(`round ${id}: base_commit is required`)
    if (!Array.isArray(record?.status_history)) errors.push(`round ${id}: status_history must be an array`)
    const seen = new Set()
    for (const h of record?.status_history ?? []) {
      if (!ROUND_STATUSES.includes(h.status)) errors.push(`round ${id}: invalid status ${h.status}`)
      if (seen.has(h.status)) errors.push(`round ${id}: duplicate status history ${h.status}`)
      if (h.status === 'CHATGPT_REVIEWED' && !seen.has('HARNESS_REPORTED')) errors.push(`round ${id}: CHATGPT_REVIEWED before HARNESS_REPORTED`)
      if (h.status === 'HUMAN_ACCEPTED' && !seen.has('CHATGPT_REVIEWED')) errors.push(`round ${id}: HUMAN_ACCEPTED before CHATGPT_REVIEWED`)
      if (!h.at) errors.push(`round ${id}: status ${h.status} lacks at`)
      if (!Array.isArray(h.evidence_refs) || h.evidence_refs.length === 0) errors.push(`round ${id}: status ${h.status} lacks evidence_refs`)
      seen.add(h.status)
    }
    if (hasStatus(record, 'HARNESS_REPORTED') && !(record.publication?.verified === true && record.publication?.commit)) {
      errors.push(`round ${id}: HARNESS_REPORTED requires a verified publication`)
    }
    if (hasStatus(record, 'CHATGPT_REVIEWED')) {
      if (!Array.isArray(record.reviews) || record.reviews.length === 0) errors.push(`round ${id}: CHATGPT_REVIEWED has no reviews`)
      for (const r of record.reviews ?? []) {
        if (r.reviewed_commit !== record.commit) errors.push(`round ${id}: review ${r.id} reviewed_commit does not equal round commit`)
        errors.push(...validateReviewFile(cwd, record, r))
      }
    }
    if (hasStatus(record, 'HUMAN_ACCEPTED')) {
      const a = record.human_acceptance
      if (!a || a.accepted_commit !== record.commit || !a.accepted_at || !a.source) errors.push(`round ${id}: HUMAN_ACCEPTED lacks a valid human acceptance record`)
    }
    for (const r of record.reviews ?? []) {
      for (const fid of r.finding_ids ?? []) null // IDs are validated in the global findings file
    }
    if (record.reports) {
      for (const layer of ['L1', 'L2', 'L3']) {
        const rel = record.reports?.[layer]
        if (!rel) { errors.push(`round ${id}: missing report ${layer}`); continue }
        const p = join(cwd, rel)
        if (!existsSync(p)) { errors.push(`round ${id}: report file missing ${rel}`); continue }
        const actual = sha256(readFileSync(p))
        if (record.report_sha256?.[layer] !== actual) errors.push(`round ${id}: report hash mismatch ${layer}`)
      }
    } else {
      errors.push(`round ${id}: reports mapping missing`)
    }
  }

  try {
    const findings = loadFindings(cwd)
    const byId = new Map(findings.map((f) => [f.id, f]))
    for (const record of records) {
      for (const r of record.reviews ?? []) for (const fid of r.finding_ids ?? []) {
        if (!byId.has(fid)) errors.push(`round ${record.round}: review ${r.id} references unknown finding ${fid}`)
      }
    }
  } catch (error) {
    errors.push(error.message)
  }
  return { ok: errors.length === 0, errors, warnings, rounds: records.length }
}

function nextFindingId(findings) {
  let n = 0
  for (const f of findings) {
    const m = /^F-(\d+)$/.exec(String(f.id ?? ''))
    if (m) n = Math.max(n, Number(m[1]))
  }
  return `F-${String(n + 1).padStart(4, '0')}`
}

function severityFromExcerpt(excerpt) {
  const m = /\b(P[0-2])\b/i.exec(String(excerpt ?? ''))
  return m ? m[1].toUpperCase() : 'unclassified'
}

/**
 * Record a ChatGPT review text against an exact delivery commit.
 * Rejects wrong-round/wrong-commit reviews. Identical text is idempotent and
 * never overwrites the original review. Findings are appended to the global
 * ledger with stable IDs.
 */
export function receiveRoundReview({ cwd, round, text, reviewedCommit, source = 'ChatGPT review text supplied by Human', now = new Date() } = {}) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  if (!text || !String(text).trim()) throw new MemoryError('REVIEW_EMPTY', 'review text is required')
  if (!reviewedCommit) throw new MemoryError('REVIEW_COMMIT_REQUIRED', 'reviewed_commit is required')
  if (String(reviewedCommit).toLowerCase() !== String(record.commit).toLowerCase()) {
    throw new MemoryError('REVIEW_COMMIT_MISMATCH', `reviewed_commit ${reviewedCommit} does not match round commit ${record.commit}`)
  }
  if (!hasStatus(record, 'HARNESS_REPORTED')) throw new MemoryError('ROUND_NOT_REPORTED', 'review requires HARNESS_REPORTED first')
  if (hasStatus(record, 'HUMAN_ACCEPTED')) throw new MemoryError('ROUND_ALREADY_ACCEPTED', 'round is already HUMAN_ACCEPTED')

  const normalizedText = String(text).endsWith('\n') ? String(text) : `${text}\n`
  const digest = sha256(normalizedText)
  const existing = (record.reviews ?? []).find((r) => r.text_sha256 === digest && r.reviewed_commit === record.commit)
  if (existing) return { ok: true, duplicate: true, round: record.round, review: existing, text: `Review already recorded (${existing.id}); no overwrite.` }

  const parsed = parseReview(String(text))
  const at = now.toISOString()
  const reviewSeq = (record.reviews?.length ?? 0) + 1
  const reviewId = `R-${String(reviewSeq).padStart(2, '0')}`
  const textRel = join('state', 'reviews', round, `${digest}.md`).split('\\').join('/')
  mkdirSync(join(cwd, 'state', 'reviews', round), { recursive: true })
  writeFileSync(join(cwd, textRel), normalizedText, 'utf8')

  const findings = loadFindings(cwd)
  const created = []
  const newFindings = []
  for (const f of parsed.findings) {
    const id = nextFindingId([...findings, ...created])
    const recordFinding = {
      schema_version: 1,
      id,
      round: record.round,
      reviewed_commit: record.commit,
      review_id: reviewId,
      source_id: f.id,
      severity: severityFromExcerpt(f.excerpt),
      summary: f.excerpt,
      status: 'open',
      created_at: at,
      updated_at: at,
      closure_evidence: [],
      history: [{ status: 'open', at, by: 'ChatGPT review', evidence_refs: [reviewId] }],
    }
    created.push(recordFinding)
    newFindings.push(recordFinding)
  }
  if (newFindings.length) writeJsonl(statePaths(cwd).findings, [...findings, ...newFindings])

  const review = {
    id: reviewId,
    received_at: at,
    source,
    reviewed_commit: record.commit,
    verdict: parsed.verdict,
    text_sha256: digest,
    text_path: textRel,
    finding_ids: created.map((f) => f.id),
  }
  record.reviews = [...(record.reviews ?? []), review]
  appendStatus(record, 'CHATGPT_REVIEWED', { at, by: 'ChatGPT review received', evidenceRefs: [reviewId] })
  writeRoundDoc(cwd, record)

  return { ok: true, round: record.round, review, findings: created, text: `Saved review ${reviewId} for ${record.round}: verdict=${review.verdict ?? 'unknown'}, findings=${created.length}.` }
}

/**
 * HUMAN_ACCEPTED is intentionally NOT a model tool. Only the human-facing
 * /workbench accept command calls this helper. It checks the accepted commit
 * and records the human source text. It never authorises merge/landing.
 */
export function recordHumanAcceptance({ cwd, round, commit, source, note = '', now = new Date() } = {}) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  if (!commit) throw new MemoryError('ACCEPT_COMMIT_REQUIRED', 'commit is required')
  if (String(commit).toLowerCase() !== String(record.commit).toLowerCase()) {
    throw new MemoryError('ACCEPT_COMMIT_MISMATCH', `accepted commit ${commit} does not match round commit ${record.commit}`)
  }
  if (!hasStatus(record, 'CHATGPT_REVIEWED')) throw new MemoryError('INVALID_STATE_TRANSITION', 'HUMAN_ACCEPTED requires CHATGPT_REVIEWED first')
  if (!source || !String(source).trim()) throw new MemoryError('ACCEPT_SOURCE_REQUIRED', 'human acceptance source is required')
  if (record.human_acceptance) {
    if (record.human_acceptance.accepted_commit === record.commit) return { ok: true, duplicate: true, human_acceptance: record.human_acceptance, text: 'Human acceptance already recorded; no overwrite.' }
    throw new MemoryError('ACCEPT_CONFLICT', 'a different acceptance record already exists for this round')
  }
  const at = now.toISOString()
  record.human_acceptance = {
    accepted_at: at,
    accepted_commit: record.commit,
    accepted_by: 'Human',
    source: String(source),
    note: String(note ?? ''),
  }
  appendStatus(record, 'HUMAN_ACCEPTED', { at, by: 'Human', evidenceRefs: [`acceptance:${String(source).slice(0, 120)}`] })
  writeRoundDoc(cwd, record)
  return { ok: true, round: record.round, commit: record.commit, human_acceptance: record.human_acceptance, text: `Recorded HUMAN_ACCEPTED for ${record.round} @ ${record.commit}. This is not a merge/landing authorization.` }
}

export function updateFindingStatus({ cwd, id, status, evidenceRefs = [], note = '', now = new Date() } = {}) {
  if (!FINDING_STATUSES.includes(status)) throw new MemoryError('FINDING_STATUS_INVALID', `unknown finding status ${status}`)
  const findings = loadFindings(cwd)
  const index = findings.findIndex((f) => f.id === id)
  if (index < 0) throw new MemoryError('FINDING_NOT_FOUND', `finding ${id} not found`)
  if (status === 'closed' && (!Array.isArray(evidenceRefs) || evidenceRefs.length === 0)) {
    throw new MemoryError('FINDING_CLOSURE_EVIDENCE_REQUIRED', 'closed finding needs closure evidence')
  }
  const f = findings[index]
  const at = now.toISOString()
  f.status = status
  f.updated_at = at
  f.history = [...(f.history ?? []), { status, at, by: 'agent-or-human', note: String(note ?? ''), evidence_refs: evidenceRefs }]
  if (Array.isArray(evidenceRefs) && evidenceRefs.length) f.closure_evidence = [...(f.closure_evidence ?? []), ...evidenceRefs]
  writeJsonl(statePaths(cwd).findings, findings)
  return { ok: true, finding: f, text: `Finding ${id}: ${status}` }
}
