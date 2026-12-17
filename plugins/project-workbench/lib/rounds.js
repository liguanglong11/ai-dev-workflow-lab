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
export const REVIEW_STATUSES = ['pending_human_confirmation', 'confirmed']
export const HUMAN_COMMAND_NAME = 'workbench'

// Private brand for an attestation that was produced only by reading the
// DSH-recorded command/run event from the invoking Session. It is not an
// argument that an agent tool can pass: the only production site is
// verifyHumanCommandInvocation(), called by the commands.register handler.
const HUMAN_COMMAND_ATTESTATION = Symbol('project-workbench:human-command')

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
    if (record?.context_revision !== undefined && (typeof record.context_revision !== 'string' || !/^[0-9a-f]{64}$/.test(record.context_revision))) {
      errors.push(`round ${id}: context_revision must be a 64-character lowercase SHA-256 hex string when present`)
    }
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
    const reviews = Array.isArray(record?.reviews) ? record.reviews : []
    for (const r of reviews) {
      if (!r?.id) errors.push(`round ${id}: review lacks id`)
      if (r?.reviewer !== undefined && (typeof r.reviewer !== 'string' || !r.reviewer.trim())) {
        errors.push(`round ${id}: review ${r.id} reviewer must be a non-empty string when present`)
      }
      if (r.reviewed_commit !== record.commit) errors.push(`round ${id}: review ${r.id} reviewed_commit does not equal round commit`)
      errors.push(...validateReviewFile(cwd, record, r))
      if (!REVIEW_STATUSES.includes(r.status)) errors.push(`round ${id}: review ${r.id} has invalid status ${r.status}`)
      if (r.status === 'confirmed') {
        const c = r.confirmation
        if (!c || !c.confirmed_at || !c.source || !c.confirmed_by || !c.command_id || c.command_source_kind !== 'user' || !Number.isSafeInteger(c.command_event_seq) || c.round !== record.round || c.reviewed_commit !== record.commit || c.review_sha256 !== r.text_sha256) {
          errors.push(`round ${id}: review ${r.id} confirmation record is incomplete or does not bind reviewed_commit/review hash/Human command source`)
        }
      } else if (r.confirmation) {
        errors.push(`round ${id}: unconfirmed review ${r.id} must not have a confirmation record`)
      }
    }
    if (hasStatus(record, 'CHATGPT_REVIEWED')) {
      if (reviews.length === 0) errors.push(`round ${id}: CHATGPT_REVIEWED has no reviews`)
      if (!reviews.some((r) => r.status === 'confirmed' && r.confirmation)) errors.push(`round ${id}: CHATGPT_REVIEWED requires a Human-confirmed review`)
    } else if (reviews.some((r) => r.status === 'confirmed' && r.confirmation)) {
      errors.push(`round ${id}: confirmed review requires CHATGPT_REVIEWED status`)
    }
    if (hasStatus(record, 'HUMAN_ACCEPTED')) {
      const a = record.human_acceptance
      if (!a || a.accepted_commit !== record.commit || !a.accepted_at || !a.source) errors.push(`round ${id}: HUMAN_ACCEPTED lacks a valid human acceptance record`)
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

function findingRecordFromParsed({ record, reviewId, f, id, at }) {
  return {
    schema_version: 1,
    id,
    round: record.round,
    reviewed_commit: record.commit,
    review_id: reviewId,
    source_id: f.id,
    severity: f.severity ?? severityFromExcerpt(f.excerpt),
    summary: f.excerpt,
    status: 'open',
    created_at: at,
    updated_at: at,
    closure_evidence: [],
    history: [{ status: 'open', at, by: 'ChatGPT review', evidence_refs: [reviewId] }],
  }
}

/**
 * Record a ChatGPT review text against an exact delivery commit.
 * Rejects wrong-round/wrong-commit reviews. Identical text is idempotent and
 * never overwrites the original review. Findings are appended to the global
 * ledger with stable IDs.
 */
export function receiveRoundReview({ cwd, round, text, reviewedCommit, source = 'ChatGPT review text submitted via workbench_handoff_receive', reviewer = null, now = new Date() } = {}) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  if (!text || !String(text).trim()) throw new MemoryError('REVIEW_EMPTY', 'review text is required')
  if (!reviewedCommit) throw new MemoryError('REVIEW_COMMIT_REQUIRED', 'reviewed_commit is required')
  const cleanReviewer = reviewer === null || reviewer === undefined ? null : String(reviewer).trim()
  if (reviewer !== null && reviewer !== undefined && !cleanReviewer) {
    throw new MemoryError('REVIEWER_INVALID', 'reviewer must be a non-empty descriptive label when supplied')
  }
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
  if (parsed.errors?.length) {
    throw new MemoryError('REVIEW_PARSE_FAILED', `review parse failed: ${parsed.errors.join('; ')}`)
  }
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
    const recordFinding = findingRecordFromParsed({ record, reviewId, f, id, at })
    created.push(recordFinding)
    newFindings.push(recordFinding)
  }
  if (newFindings.length) writeJsonl(statePaths(cwd).findings, [...findings, ...newFindings])

  const review = {
    id: reviewId,
    status: 'pending_human_confirmation',
    received_at: at,
    source,
    ...(cleanReviewer ? { reviewer: cleanReviewer } : {}),
    reviewed_commit: record.commit,
    verdict: parsed.verdict,
    text_sha256: digest,
    text_path: textRel,
    finding_ids: created.map((f) => f.id),
  }
  record.reviews = [...(record.reviews ?? []), review]
  writeRoundDoc(cwd, record)

  return {
    ok: true, pending: true, round: record.round, review, findings: created,
    text: `Saved pending review ${reviewId} for ${record.round}: verdict=${review.verdict ?? 'unknown'}, findings=${created.length}. CHATGPT_REVIEWED is NOT set. Human must confirm with: /workbench confirm-review ${record.round} ${reviewId}`,
  }
}

/**
 * Small, explicit repair path for a pending review whose original text was
 * already stored before a parser boundary fix. It re-parses only the saved
 * original bytes: it can add missing findings and link them, but never
 * changes verdict/status, removes an existing link, edits review text, or
 * authorizes review/Human acceptance.
 */
export function repairPendingReviewFindings({
  cwd, round, reviewId, expectedTextSha256, reason = '', now = new Date(),
  writeRound = writeRoundDoc, writeFindings = writeJsonl, check = validateRounds,
} = {}) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  if (!hasStatus(record, 'HARNESS_REPORTED')) throw new MemoryError('ROUND_NOT_REPORTED', 'review repair requires HARNESS_REPORTED first')
  if (hasStatus(record, 'CHATGPT_REVIEWED') || hasStatus(record, 'HUMAN_ACCEPTED')) {
    throw new MemoryError('REVIEW_REPAIR_NOT_PENDING', 'review repair is allowed only before Human confirmation/acceptance')
  }
  const review = (record.reviews ?? []).find((r) => r.id === reviewId)
  if (!review) throw new MemoryError('REVIEW_NOT_FOUND', `review ${reviewId} not found for round ${round}`)
  if (review.status !== 'pending_human_confirmation' || review.confirmation) {
    throw new MemoryError('REVIEW_REPAIR_NOT_PENDING', `review ${reviewId} is not pending Human confirmation`)
  }
  const expected = String(expectedTextSha256 ?? '').toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(expected) || expected !== review.text_sha256) {
    throw new MemoryError('REVIEW_TEXT_SHA_MISMATCH', 'expected_text_sha256 does not match the review text_sha256')
  }
  if (!review.text_path) throw new MemoryError('REVIEW_TEXT_MISSING', 'review text_path is missing')
  const textFile = join(cwd, review.text_path)
  if (!existsSync(textFile)) throw new MemoryError('REVIEW_TEXT_MISSING', `review text is missing: ${review.text_path}`)
  const originalBytes = readFileSync(textFile)
  const actualSha = sha256(originalBytes)
  if (actualSha !== review.text_sha256 || actualSha !== expected) {
    throw new MemoryError('REVIEW_HASH_MISMATCH', `review text hash ${actualSha} does not match ${review.text_sha256}`)
  }
  const parsed = parseReview(originalBytes.toString('utf8'))
  if (parsed.errors?.length) throw new MemoryError('REVIEW_PARSE_FAILED', `review parse failed: ${parsed.errors.join('; ')}`)
  if (!parsed.verdict || parsed.verdict !== review.verdict) {
    throw new MemoryError('REVIEW_VERDICT_MISMATCH', `reparsed verdict ${parsed.verdict ?? 'null'} does not match review verdict ${review.verdict ?? 'null'}`)
  }

  const findings = loadFindings(cwd)
  const previousIds = [...(review.finding_ids ?? [])]
  const nextIds = [...previousIds]
  const added = []
  const matched = []
  const workingFindings = [...findings]
  for (const f of parsed.findings) {
    const existing = workingFindings.find((x) => x.round === record.round && x.review_id === reviewId && x.source_id === f.id)
    if (existing) {
      matched.push({ source_id: f.id, finding_id: existing.id, existing: true })
      if (!nextIds.includes(existing.id)) nextIds.push(existing.id)
      continue
    }
    const id = nextFindingId(workingFindings)
    const created = findingRecordFromParsed({ record, reviewId, f, id, at: now.toISOString() })
    workingFindings.push(created)
    added.push(created)
    matched.push({ source_id: f.id, finding_id: id, existing: false })
    if (!nextIds.includes(id)) nextIds.push(id)
  }

  if (added.length === 0 && nextIds.length === previousIds.length) {
    return { ok: true, changed: false, round: record.round, review, matched, added: [], text: 'Pending review already contains every finding parsed from its unchanged original text.' }
  }

  const previousRecord = JSON.stringify(record)
  const findingsFile = statePaths(cwd).findings
  const previousFindings = readFileSync(findingsFile, 'utf8')
  const at = now.toISOString()
  review.finding_ids = nextIds
  review.repair_history = [
    ...(Array.isArray(review.repair_history) ? review.repair_history : []),
    {
      at,
      by: 'workbench_review_repair',
      reason: String(reason || 'reparse unchanged original review text after parser boundary fix'),
      text_sha256: review.text_sha256,
      previous_finding_ids: previousIds,
      parsed_finding_ids: parsed.findings.map((f) => f.id),
      matched,
      added_finding_ids: added.map((f) => f.id),
    },
  ]
  try {
    writeFindings(findingsFile, workingFindings)
    writeRound(cwd, record)
    const checked = check(cwd)
    if (!checked.ok) throw new MemoryError('REVIEW_REPAIR_VALIDATION_FAILED', checked.errors.join('; '))
  } catch (error) {
    const rollbackFailures = []
    try { writeFileSync(findingsFile, previousFindings, 'utf8') } catch (rollbackError) {
      rollbackFailures.push(`findings: ${rollbackError?.message ?? String(rollbackError)}`)
    }
    try { writeRound(cwd, JSON.parse(previousRecord)) } catch (rollbackError) {
      rollbackFailures.push(`round: ${rollbackError?.message ?? String(rollbackError)}`)
    }
    if (rollbackFailures.length > 0) {
      const wrapped = new MemoryError(error?.code ?? 'REVIEW_REPAIR_FAILED', `${error?.message ?? String(error)}; REVIEW_REPAIR_ROLLBACK_FAILED: ${rollbackFailures.join(' | ')}`)
      wrapped.cause = error
      throw wrapped
    }
    throw error
  }
  return {
    ok: true,
    changed: true,
    round: record.round,
    review,
    matched,
    added: added.map((f) => ({ id: f.id, source_id: f.source_id, severity: f.severity, summary: f.summary })),
    text: `Repaired review ${review.id}: finding_ids ${previousIds.join(', ') || '—'} → ${nextIds.join(', ')}; added ${added.length} finding(s). Review remains pending_human_confirmation; no status transition.`,
  }
}

/**
 * Verify that a command handler invocation has a matching DSH-recorded
 * command/run event with the trusted Human source marker.
 *
 * Installed DSH (0.3.0-rc.1) CommandInvocation itself has no `source` field.
 * `commands.execute()` appends the command/run event immediately before the
 * handler and sets its data.source to { kind: 'user' }; `Session.readEvents`
 * is the authoritative way to read that event here. Requiring a matching
 * commandId, command name and source.kind makes non-user events fail closed
 * if a future adapter ever emits another CommandSource variant.
 */
export async function verifyHumanCommandInvocation(invocation, { name = HUMAN_COMMAND_NAME } = {}) {
  if (!invocation || typeof invocation !== 'object') {
    throw new MemoryError('HUMAN_COMMAND_REQUIRED', 'a DSH Human command invocation is required')
  }
  if (typeof invocation.commandId !== 'string' || !invocation.commandId.trim()) {
    throw new MemoryError('HUMAN_COMMAND_REQUIRED', 'a DSH Human command invocation commandId is required')
  }
  const session = invocation.agent?.session
  if (!session || typeof session.readEvents !== 'function') {
    throw new MemoryError('HUMAN_COMMAND_REQUIRED', 'the DSH Human command invocation is not bound to a readable Session')
  }
  const toSeq = Number(session.seq)
  if (!Number.isSafeInteger(toSeq) || toSeq < 1) {
    throw new MemoryError('HUMAN_COMMAND_REQUIRED', 'the DSH Human command invocation has no readable command event')
  }
  const recent = await session.readEvents(toSeq - 1, toSeq)
  const event = recent?.[0]
  if (!event || event.type !== 'command/run' || event.data?.commandId !== invocation.commandId || event.data?.name !== name) {
    throw new MemoryError('HUMAN_COMMAND_INVOCATION_UNVERIFIED', 'no matching DSH command/run event for this invocation')
  }
  if (event.data?.source?.kind !== 'user') {
    throw new MemoryError('HUMAN_COMMAND_SOURCE_REJECTED', `command/run source.kind must be user, got ${String(event.data?.source?.kind)}`)
  }
  return Object.freeze({
    [HUMAN_COMMAND_ATTESTATION]: true,
    commandId: invocation.commandId,
    commandName: name,
    sourceKind: event.data.source.kind,
    commandSeq: event.seq,
  })
}

/**
 * The ONLY authoritative CHATGPT_REVIEWED transition.
 *
 * This is intentionally NOT an agent tool. The DSH Human Command handler is the
 * only caller. DSH creates that invocation from the composer (not a model
 * message), and we require its commandId rather than accepting an actor string
 * from arguments. The confirmation record binds round, commit, review hash,
 * source and time. It does not accept the delivery, authorise merge/landing, or
 * record HUMAN_ACCEPTED.
 */
export function confirmRoundReviewByHuman({ cwd, round, reviewId, source, humanCommandAttestation, now = new Date() } = {}) {
  const record = readRoundDoc(cwd, round)
  if (!record) throw new MemoryError('ROUND_NOT_FOUND', `round ${round} not found`)
  if (!reviewId) throw new MemoryError('REVIEW_ID_REQUIRED', 'review id is required')
  if (!humanCommandAttestation || humanCommandAttestation[HUMAN_COMMAND_ATTESTATION] !== true) {
    throw new MemoryError('HUMAN_COMMAND_REQUIRED', 'CHATGPT_REVIEWED requires a verified DSH Human command invocation attestation; commandId strings or actor strings are not accepted')
  }
  if (humanCommandAttestation.sourceKind !== 'user') {
    throw new MemoryError('HUMAN_COMMAND_SOURCE_REJECTED', 'CHATGPT_REVIEWED requires a command/run event whose source.kind is user')
  }
  const commandId = String(humanCommandAttestation.commandId)
  if (!source || !String(source).trim()) throw new MemoryError('CONFIRMATION_SOURCE_REQUIRED', 'Human confirmation source is required')
  if (!hasStatus(record, 'HARNESS_REPORTED')) throw new MemoryError('INVALID_STATE_TRANSITION', 'review confirmation requires HARNESS_REPORTED first')
  if (hasStatus(record, 'HUMAN_ACCEPTED')) throw new MemoryError('ROUND_ALREADY_ACCEPTED', 'round is already HUMAN_ACCEPTED')
  const review = (record.reviews ?? []).find((r) => r.id === reviewId)
  if (!review) throw new MemoryError('REVIEW_NOT_FOUND', `review ${reviewId} not found for round ${round}`)
  if (String(review.reviewed_commit).toLowerCase() !== String(record.commit).toLowerCase()) {
    throw new MemoryError('REVIEW_COMMIT_MISMATCH', `review ${reviewId} reviewed_commit does not match round commit ${record.commit}`)
  }
  const fileErrors = validateReviewFile(cwd, record, review)
  if (fileErrors.length) throw new MemoryError('REVIEW_HASH_MISMATCH', fileErrors.join('; '))
  if (review.status === 'confirmed' && review.confirmation) {
    return { ok: true, duplicate: true, round: record.round, review, text: `Review ${review.id} was already confirmed by Human; no state change.` }
  }
  if (review.status !== 'pending_human_confirmation') {
    throw new MemoryError('REVIEW_STATUS_CONFLICT', `review ${reviewId} is not pending Human confirmation (status ${review.status})`)
  }
  const at = now.toISOString()
  review.status = 'confirmed'
  review.confirmed_at = at
  review.confirmation = {
    confirmed_at: at,
    confirmed_by: 'Human',
    source: String(source),
    command_id: String(commandId),
    command_source_kind: humanCommandAttestation.sourceKind,
    command_event_seq: humanCommandAttestation.commandSeq,
    round: record.round,
    reviewed_commit: record.commit,
    review_sha256: review.text_sha256,
  }
  const transitioned = appendStatus(record, 'CHATGPT_REVIEWED', {
    at,
    by: 'Human command confirmation (DSH /workbench confirm-review)',
    evidenceRefs: [review.id, `review_sha256:${review.text_sha256}`, `command:${String(commandId)}`, `command_event_seq:${humanCommandAttestation.commandSeq}`],
  })
  writeRoundDoc(cwd, record)
  return {
    ok: true, round: record.round, review, transitioned,
    text: `Human confirmed review ${review.id}; CHATGPT_REVIEWED recorded for ${record.round} @ ${record.commit}. This is not HUMAN_ACCEPTED and does not authorise merge or landing.`,
  }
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
