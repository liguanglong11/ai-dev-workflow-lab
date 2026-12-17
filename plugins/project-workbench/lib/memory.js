import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { sha256 } from './util.js'

export const SCHEMA_VERSION = 1
export const TASK_STATUSES = ['completed', 'in_progress', 'not_started', 'paused']

export class MemoryError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'MemoryError'
    this.code = code
  }
}

export function statePaths(cwd) {
  const state = join(cwd, 'state')
  return {
    state,
    project: join(state, 'project.json'),
    plan: join(state, 'plan.json'),
    current: join(state, 'current.json'),
    decisions: join(state, 'decisions.jsonl'),
    findings: join(state, 'findings.jsonl'),
    rounds: join(state, 'rounds'),
    reviews: join(state, 'reviews'),
    reports: join(state, 'reports'),
    evidence: join(state, 'evidence'),
  }
}

export function readJson(path, label = path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    throw new MemoryError('MEMORY_MISSING', `${label} is missing. Run workbench_memory_init or workbench_memory_validate.`)
  }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new MemoryError('MEMORY_INVALID_JSON', `${label} is not valid JSON: ${error.message}`)
  }
}

export function readJsonl(path) {
  if (!existsSync(path)) return []
  const out = []
  const lines = readFileSync(path, 'utf8').split('\n')
  lines.forEach((line, index) => {
    if (!line.trim()) return
    try {
      out.push(JSON.parse(line))
    } catch (error) {
      throw new MemoryError('MEMORY_INVALID_JSONL', `${path}:${index + 1} is not valid JSON: ${error.message}`)
    }
  })
  return out
}

export function writeJson(path, value) {
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}

export function writeJsonl(path, rows) {
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, rows.map((row) => JSON.stringify(row)).join('\n') + (rows.length ? '\n' : ''), 'utf8')
}

export function loadProject(cwd) {
  return readJson(statePaths(cwd).project, 'state/project.json')
}

export function loadPlan(cwd) {
  return readJson(statePaths(cwd).plan, 'state/plan.json')
}

export function loadCurrent(cwd) {
  return readJson(statePaths(cwd).current, 'state/current.json')
}

export function loadDecisions(cwd) {
  return readJsonl(statePaths(cwd).decisions)
}

export function loadFindings(cwd) {
  return readJsonl(statePaths(cwd).findings)
}

export function readRoundDoc(cwd, round) {
  const safe = roundFileName(round)
  const path = join(statePaths(cwd).rounds, safe)
  if (!existsSync(path)) return null
  return readJson(path, `state/rounds/${safe}`)
}

export function roundFileName(round) {
  const r = String(round ?? '').trim()
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(r)) {
    throw new MemoryError('ROUND_INVALID', 'round must match [A-Za-z0-9][A-Za-z0-9._-]{0,120}')
  }
  return `${r}.json`
}

export function writeRoundDoc(cwd, record) {
  const path = join(statePaths(cwd).rounds, roundFileName(record.round))
  writeJson(path, record)
  return path
}

export function listRoundDocs(cwd) {
  const dir = statePaths(cwd).rounds
  if (!existsSync(dir)) return []
  return readdirNames(dir)
    .filter((n) => n.endsWith('.json'))
    .map((n) => readJson(join(dir, n), `state/rounds/${n}`))
}

function readdirNames(dir) {
  try {
    return readdirSync(dir)
  } catch {
    return []
  }
}

function canonicalJson(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (typeof value === 'object') {
    return `{${Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

export function contextRevision(cwd) {
  const p = statePaths(cwd)
  const parts = []
  for (const file of [p.project, p.plan, p.current]) {
    try {
      parts.push(canonicalJson(JSON.parse(readFileSync(file, 'utf8'))))
    } catch {
      return null
    }
  }
  try {
    parts.push(readFileSync(p.decisions, 'utf8'))
  } catch {
    parts.push('')
  }

  // A new Round / review / finding must invalidate workbench_context's cache.
  // Strip context_revision itself so storing this hash on the record is not
  // self-referential. Old records without the field hash identically.
  let roundNames = []
  try { roundNames = readdirSync(p.rounds).filter((name) => name.endsWith('.json')).sort() } catch { /* no rounds yet */ }
  for (const name of roundNames) {
    try {
      const doc = JSON.parse(readFileSync(join(p.rounds, name), 'utf8'))
      if (doc && typeof doc === 'object' && !Array.isArray(doc)) delete doc.context_revision
      parts.push(`round:${name}\n${canonicalJson(doc)}`)
    } catch {
      return null
    }
  }
  try {
    const rows = readFileSync(p.findings, 'utf8').split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line))
    parts.push(`findings:\n${rows.map(canonicalJson).join('\n')}`)
  } catch (error) {
    if (error?.code !== 'ENOENT') return null
    parts.push('findings:\n')
  }
  return sha256(parts.join('\n'))
}

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function str(value) {
  return typeof value === 'string' && value.trim().length > 0
}

/** Schema migrations are deliberately small named transforms. */
export function migrateDocument(kind, doc) {
  if (!isObject(doc)) throw new MemoryError('SCHEMA_INVALID', `${kind} must be an object`)
  const version = doc.schema_version ?? 0
  if (version === SCHEMA_VERSION) return doc
  if (version === 0) {
    return { ...doc, schema_version: SCHEMA_VERSION }
  }
  throw new MemoryError('SCHEMA_UNSUPPORTED', `${kind} has unsupported schema_version ${String(doc.schema_version)}`)
}

/**
 * Validate the project memory snapshot. Returns all findings instead of
 * throwing so workbench_memory_validate can report them at once.
 */
export function validateMemory(cwd) {
  const errors = []
  const warnings = []
  let project
  let plan
  let current
  let decisions = []
  let findings = []

  try { project = migrateDocument('project', loadProject(cwd)) } catch (error) { errors.push(error.message); return { ok: false, errors, warnings } }
  try { plan = migrateDocument('plan', loadPlan(cwd)) } catch (error) { errors.push(error.message); return { ok: false, errors, warnings } }
  try { current = migrateDocument('current', loadCurrent(cwd)) } catch (error) { errors.push(error.message); return { ok: false, errors, warnings } }
  try { decisions = loadDecisions(cwd) } catch (error) { errors.push(error.message) }
  try { findings = loadFindings(cwd) } catch (error) { errors.push(error.message) }

  for (const [doc, label] of [[project, 'project'], [plan, 'plan'], [current, 'current']]) {
    if (doc.schema_version !== SCHEMA_VERSION) errors.push(`${label}.schema_version must be ${SCHEMA_VERSION}`)
    if (!Number.isInteger(doc.revision) || doc.revision < 1) errors.push(`${label}.revision must be a positive integer`)
    if (!str(doc.updated_at)) errors.push(`${label}.updated_at is required`)
  }

  for (const [label, value] of [['project.id', project.id], ['project.name', project.name], ['project.repo', project.repo], ['project.default_branch', project.default_branch]]) {
    if (!str(value)) errors.push(`${label} is required`)
  }
  if (str(project.repo) && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(project.repo)) errors.push('project.repo must be owner/repo')

  const phaseIds = new Set((plan.phases ?? []).map((x) => x?.id).filter(Boolean))
  const milestoneIds = new Set((plan.milestones ?? []).map((x) => x?.id).filter(Boolean))
  const tasks = Array.isArray(plan.tasks) ? plan.tasks : []
  const taskIds = new Set(tasks.map((x) => x?.id).filter(Boolean))
  if (!Array.isArray(plan.phases) || plan.phases.length === 0) errors.push('plan.phases must be a non-empty array')
  if (!Array.isArray(plan.milestones) || plan.milestones.length === 0) errors.push('plan.milestones must be a non-empty array')
  if (!Array.isArray(plan.tasks) || plan.tasks.length === 0) errors.push('plan.tasks must be a non-empty array')
  if (!str(plan.objective)) errors.push('plan.objective is required')
  if (!str(plan.updated_at)) errors.push('plan.updated_at is required')

  for (const p of plan.phases ?? []) if (!str(p?.id) || !str(p?.title)) errors.push('each plan.phase needs id and title')
  for (const m of plan.milestones ?? []) {
    if (!str(m?.id) || !str(m?.title)) errors.push('each plan.milestone needs id and title')
    if (m?.phase && !phaseIds.has(m.phase)) errors.push(`plan.milestone ${m.id} references unknown phase ${m.phase}`)
    if (m?.status && !['planned', 'deferred'].includes(m.status)) errors.push(`plan.milestone ${m.id} status must be planned/deferred`)
  }
  const seenTasks = new Set()
  for (const t of tasks) {
    if (!str(t?.id) || !str(t?.title)) { errors.push('each plan.task needs id and title'); continue }
    if (seenTasks.has(t.id)) errors.push(`duplicate plan.task id: ${t.id}`)
    seenTasks.add(t.id)
    if (t.milestone && !milestoneIds.has(t.milestone)) errors.push(`plan.task ${t.id} references unknown milestone ${t.milestone}`)
    if (t.status && !['planned', 'deferred'].includes(t.status)) errors.push(`plan.task ${t.id} plan status must be planned/deferred, not actual status`)
    for (const dep of t.depends_on ?? []) if (!taskIds.has(dep)) errors.push(`plan.task ${t.id} depends on unknown task ${dep}`)
  }

  if (current.project_id !== project.id) errors.push('current.project_id must equal project.id')
  if (current.current_phase && !phaseIds.has(current.current_phase)) errors.push(`current.current_phase references unknown phase ${current.current_phase}`)
  if (current.current_milestone && !milestoneIds.has(current.current_milestone)) errors.push(`current.current_milestone references unknown milestone ${current.current_milestone}`)
  if (!str(current.current_phase)) errors.push('current.current_phase is required')
  if (!str(current.current_milestone)) errors.push('current.current_milestone is required')
  if (!str(current.next_action)) errors.push('current.next_action is required')
  if (!isObject(current.task_status)) errors.push('current.task_status must be an object')
  else {
    for (const [id, status] of Object.entries(current.task_status)) {
      if (!taskIds.has(id)) errors.push(`current.task_status references unknown task ${id}`)
      if (!TASK_STATUSES.includes(status)) errors.push(`current.task_status.${id} must be one of ${TASK_STATUSES.join(', ')}`)
      const ev = current.task_evidence?.[id]
      if (status !== 'not_started' && (!Array.isArray(ev) || ev.length === 0)) errors.push(`current.task_status.${id}=${status} requires task_evidence.${id}[] (missing evidence)`)
    }
    for (const id of taskIds) if (!(id in current.task_status)) errors.push(`current.task_status is missing plan task ${id}`)
  }
  if (!Array.isArray(current.risks)) errors.push('current.risks must be an array')
  if (!Array.isArray(current.blockers)) errors.push('current.blockers must be an array')
  if (!Array.isArray(current.open_decision_ids)) errors.push('current.open_decision_ids must be an array')
  if (!str(current.technical_state)) errors.push('current.technical_state is required')

  const decisionIds = new Set(decisions.map((d) => d?.id).filter(Boolean))
  for (const d of decisions) {
    if (!str(d?.id) || !str(d?.title) || !str(d?.decision)) errors.push('each decision needs id, title, decision')
    if (!['confirmed', 'pending'].includes(d.status)) errors.push(`decision ${d.id} status must be confirmed/pending`)
    if (!str(d.source)) errors.push(`decision ${d.id} requires source`)
    if (!str(d.recorded_at)) errors.push(`decision ${d.id} requires recorded_at`)
  }
  if (new Set(decisions.map((d) => d.id)).size !== decisions.length) errors.push('duplicate decision ids')
  for (const id of current.open_decision_ids ?? []) if (!decisionIds.has(id)) errors.push(`current.open_decision_ids references unknown decision ${id}`)

  const findingIds = new Set()
  for (const f of findings) {
    if (!str(f?.id) || !str(f?.round) || !str(f?.reviewed_commit) || !str(f?.summary)) errors.push('each finding requires id, round, reviewed_commit, summary')
    if (findingIds.has(f.id)) errors.push(`duplicate finding id: ${f.id}`)
    findingIds.add(f.id)
    if (!['open', 'addressed', 'closed', 'withdrawn', 'accepted'].includes(f.status)) errors.push(`finding ${f.id} has invalid status ${String(f.status)}`)
    if (f.status === 'closed' && (!Array.isArray(f.closure_evidence) || f.closure_evidence.length === 0)) errors.push(`finding ${f.id} closed without closure_evidence`)
  }

  return { ok: errors.length === 0, errors, warnings, revisions: { project: project.revision, plan: plan.revision, current: current.revision }, context_revision: contextRevision(cwd) }
}

const PLAN_FIELDS = new Set(['objective', 'phases', 'milestones', 'tasks', 'out_of_scope'])
const CURRENT_FIELDS = new Set(['as_of', 'current_phase', 'current_milestone', 'task_status', 'task_evidence', 'technical_state', 'plan_changes', 'risks', 'blockers', 'open_decision_ids', 'next_action', 'next_node'])

/**
 * Bounded, revision-checked update. The plan and actual snapshots are separate
 * files/IDs: an Agent can update actual state but cannot rewrite the plan as if
 * it were a result. Decisions are append-only and are never writable here.
 */
export function updateMemory({ cwd, target, expectedRevision, patch, source, evidenceRefs = [], now = new Date() } = {}) {
  if (!['plan', 'current'].includes(target)) throw new MemoryError('MEMORY_UPDATE_TARGET', 'target must be "plan" or "current"')
  if (!isObject(patch)) throw new MemoryError('MEMORY_UPDATE_PATCH', 'patch must be an object')
  if (!str(source)) throw new MemoryError('MEMORY_UPDATE_SOURCE', 'source is required for memory updates')
  const allowed = target === 'plan' ? PLAN_FIELDS : CURRENT_FIELDS
  for (const key of Object.keys(patch)) if (!allowed.has(key)) throw new MemoryError('MEMORY_UPDATE_FIELD', `field ${key} is not writable on state/${target}.json`)
  const path = target === 'plan' ? statePaths(cwd).plan : statePaths(cwd).current
  const doc = readJson(path, `state/${target}.json`)
  if (!Number.isInteger(expectedRevision) || expectedRevision !== doc.revision) {
    throw new MemoryError('MEMORY_REVISION_CONFLICT', `expected revision ${String(expectedRevision)} does not match current ${target} revision ${doc.revision}`)
  }
  const candidate = { ...doc, ...patch, revision: doc.revision + 1, updated_at: now.toISOString() }
  candidate.last_change = { at: now.toISOString(), by: 'agent', source, evidence_refs: evidenceRefs }
  if (target === 'plan') {
    if (!candidate.last_change) candidate.last_change = {}
    // plan changes only describe intent; actual status is not writable here
  }
  mkdirSync(statePaths(cwd).state, { recursive: true })
  writeJson(path, candidate)
  const check = validateMemory(cwd)
  if (!check.ok) {
    // fail closed: restore the exact prior snapshot
    writeJson(path, doc)
    throw new MemoryError('MEMORY_VALIDATION_FAILED', `update rejected: ${check.errors.join('; ')}`)
  }
  return { ok: true, target, revision: candidate.revision, context_revision: contextRevision(cwd) }
}

export function memorySummary(cwd) {
  const p = loadProject(cwd)
  const plan = loadPlan(cwd)
  const cur = loadCurrent(cwd)
  return {
    project: { id: p.id, name: p.name, repo: p.repo, default_branch: p.default_branch },
    plan: { revision: plan.revision, objective: plan.objective, phases: plan.phases?.length ?? 0, milestones: plan.milestones?.length ?? 0, tasks: plan.tasks?.length ?? 0 },
    current: { revision: cur.revision, current_phase: cur.current_phase, current_milestone: cur.current_milestone, next_action: cur.next_action, task_status: cur.task_status },
    context_revision: contextRevision(cwd),
  }
}

export const AGENTS_ENTRY = `# Project Workbench — Agent entry

This repository uses the Project Workbench DSH plugin for project memory and fixed-commit delivery.

## At the start of a task
1. Call \`workbench_context\` (no arguments) and use only its compact L1 snapshot and revision.
2. Read \`state/plan.json\` (intent) and \`state/current.json\` (actual state) only when needed.
   Never write actual results into the plan and never edit \`state/decisions.jsonl\`
   unless the Human explicitly changes a decision.
3. For deeper detail use \`workbench_report\` and \`workbench_evidence_index/get\` on demand.
   Do not load all history or all evidence by default.

## When changing state
Use \`workbench_memory_update\` with the current expected revision and a source.
Plan and actual state are separate files: an Agent result cannot overwrite the plan.

## At the end of a task
1. \`workbench_handoff_build\`: round=the task id, commit=delivery HEAD, base=main merge-base.
2. \`workbench_handoff_publish\`: only a verified publication becomes HARNESS_REPORTED.
3. After the Human returns a ChatGPT review, call \`workbench_handoff_receive\` with its
   reviewed commit. Only an explicit Human command may record HUMAN_ACCEPTED.
`

export function initializeMemory({
  cwd, id, name, repo, defaultBranch = 'main', description = '', objective = '',
  phases, milestones, tasks, decisions = [], now = new Date(),
}) {
  if (!cwd) throw new MemoryError('MEMORY_INIT', 'cwd is required')
  const p = statePaths(cwd)
  if (existsSync(p.project)) throw new MemoryError('MEMORY_EXISTS', 'state/project.json already exists; refusing to overwrite memory')
  if (!str(id)) throw new MemoryError('MEMORY_INIT', 'id is required')
  if (!str(name)) throw new MemoryError('MEMORY_INIT', 'name is required')
  if (!str(repo)) throw new MemoryError('MEMORY_INIT', 'repo is required')
  const ph = Array.isArray(phases) && phases.length ? phases : [{ id: 'P0', title: 'Initial phase' }]
  const ms = Array.isArray(milestones) && milestones.length ? milestones : [{ id: 'M0', title: 'Initial milestone', phase: ph[0].id }]
  const ts = Array.isArray(tasks) && tasks.length ? tasks : [{ id: 'T0', title: 'Initial task', milestone: ms[0].id }]
  const at = now.toISOString()
  const project = { schema_version: 1, revision: 1, updated_at: at, created_at: at, id, name, repo, default_branch: defaultBranch, description }
  const plan = { schema_version: 1, revision: 1, updated_at: at, objective: objective || 'Ongoing development', phases: ph, milestones: ms, tasks: ts }
  const taskStatus = Object.fromEntries(ts.map((t) => [t.id, 'not_started']))
  const current = {
    schema_version: 1, revision: 1, as_of: at, updated_at: at, project_id: id,
    current_phase: ph[0].id, current_milestone: ms[0].id, task_status: taskStatus,
    task_evidence: {}, technical_state: 'Initial state; no work recorded yet.',
    plan_changes: [], risks: [], blockers: [], open_decision_ids: [],
    next_action: 'Start the first task through Project Workbench.',
    last_change: { at, by: 'workbench:memory_init', source: 'workbench_memory_init', evidence_refs: [] },
  }
  mkdirSync(p.state, { recursive: true })
  mkdirSync(p.rounds, { recursive: true })
  mkdirSync(p.reviews, { recursive: true })
  writeJson(p.project, project)
  writeJson(p.plan, plan)
  writeJson(p.current, current)
  writeJsonl(p.decisions, decisions)
  writeJsonl(p.findings, [])
  const check = validateMemory(cwd)
  if (!check.ok) throw new MemoryError('MEMORY_INIT_INVALID', check.errors.join('; '))
  return { ok: true, id, context_revision: contextRevision(cwd), project: project.id, path: 'state' }
}
