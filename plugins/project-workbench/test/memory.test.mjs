import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'

import {
  initializeMemory, validateMemory, updateMemory, loadProject, loadPlan, loadCurrent,
  contextRevision, migrateDocument, statePaths, writeJson, writeRoundDoc, MemoryError,
} from '../lib/memory.js'
import { validateRounds, receiveRoundReview, repairPendingReviewFindings, confirmRoundReviewByHuman, recordHumanAcceptance, updateFindingStatus, latestRound, verifyHumanCommandInvocation } from '../lib/rounds.js'
import { buildRound, renderL1, readRoundReport, readEvidenceIndex, getEvidence, filterEvidenceEntries, searchEvidenceContent, renderL2 } from '../lib/reports.js'
import { buildPreflight } from '../lib/preflight.js'
import { buildInbox } from '../lib/inbox.js'
import { startReviewRound } from '../lib/round-start.js'
import { publishRound } from '../lib/publish.js'
import { verifyPublishedFile } from '../lib/github.js'
import { addProjects, validateWorkspaceMapping } from '../lib/registry.js'
import { sha256 } from '../lib/util.js'
import { apply } from '../index.js'

function git(cwd, args) { return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim() }

// A minimal stand-in for the DSH CommandInvocation shape: the handler only has
// commandId + the invoking Session. The authoritative source lives in the
// Session's immediately preceding command/run event.
function fakeHumanCommand({
  commandId = 'cmd-test-1',
  eventCommandId = commandId,
  name = 'workbench',
  sourceKind = 'user',
  eventType = 'command/run',
  eventSeq = 7,
} = {}) {
  const event = { seq: eventSeq, type: eventType, data: { commandId: eventCommandId, name, args: ' confirm-review DEMO-2 R-01', source: { kind: sourceKind } } }
  return {
    commandId,
    rawInput: ' confirm-review DEMO-2 R-01',
    agent: {
      session: {
        seq: eventSeq + 1,
        readEvents: async (fromSeq, toSeq) => (fromSeq === eventSeq && toSeq === eventSeq + 1 ? [event] : []),
      },
    },
  }
}

function demoMemory() {
  const cwd = mkdtempSync(join(tmpdir(), 'pw-memory-test-'))
  git(cwd, ['init', '-b', 'main'])
  git(cwd, ['config', 'user.email', 'test@example.com'])
  git(cwd, ['config', 'user.name', 'Test'])
  writeFileSync(join(cwd, 'README.md'), 'demo\n')
  git(cwd, ['add', '.']); git(cwd, ['commit', '-m', 'base'])
  const base = git(cwd, ['rev-parse', 'HEAD'])
  mkdirSync(join(cwd, 'src'))
  writeFileSync(join(cwd, 'src', 'a.js'), 'export const n = 1\n')
  git(cwd, ['add', '.']); git(cwd, ['commit', '-m', 'change'])
  const head = git(cwd, ['rev-parse', 'HEAD'])
  const decisions = [
    { schema_version: 1, id: 'D-0001', title: 'Baseline approved', decision: 'Use Project Memory v1', status: 'confirmed', source: 'human test message', recorded_at: '2026-12-17T00:00:00.000Z' },
    { schema_version: 1, id: 'D-0002', title: 'Next decision', decision: 'Pending scope choice', status: 'pending', source: 'human test message', recorded_at: '2026-12-17T00:00:00.000Z' },
  ]
  initializeMemory({
    cwd, id: 'demo', name: 'Demo', repo: 'o/demo', objective: 'Demo objective',
    phases: [{ id: 'P0', title: 'Core' }], milestones: [{ id: 'M1', title: 'First', phase: 'P0' }],
    tasks: [{ id: 'T1', title: 'Do thing', milestone: 'M1', acceptance: 'Works' }], decisions,
  })
  return { cwd, base, head }
}

test('memory init: validates, separates plan/actual, supports revision checks and source', () => {
  const { cwd } = demoMemory()
  assert.equal(validateMemory(cwd).ok, true)
  assert.equal(loadPlan(cwd).revision, 1)
  const before = loadCurrent(cwd)
  assert.equal(loadCurrent(cwd).task_status.T1, 'not_started')
  const res = updateMemory({
    cwd, target: 'current', expectedRevision: 1, source: 'unit test',
    evidenceRefs: ['EV-DEMO'], patch: {
      task_status: { T1: 'completed' }, task_evidence: { T1: ['EV-DEMO'] }, open_decision_ids: ['D-0002'],
    },
  })
  assert.equal(res.ok, true)
  assert.equal(res.revision, 2)
  assert.equal(loadPlan(cwd).revision, 1)
  assert.equal(loadPlan(cwd).objective, 'Demo objective')
  assert.equal(loadCurrent(cwd).last_change.source, 'unit test')
  assert.deepEqual(loadCurrent(cwd).task_evidence.T1, ['EV-DEMO'])
  assert.throws(() => updateMemory({ cwd, target: 'current', expectedRevision: 1, patch: { next_action: 'stale' }, source: 'x' }), /MEMORY_REVISION_CONFLICT|does not match/)
  assert.throws(() => updateMemory({ cwd, target: 'plan', expectedRevision: 1, patch: { task_status: {} }, source: 'x' }), /not writable/)
  assert.throws(() => updateMemory({ cwd, target: 'current', expectedRevision: 2, patch: { next_action: 'x' }, source: '' }), /source is required/)
  assert.notEqual(contextRevision(cwd), null)
})

test('memory validation catches missing evidence, schema failure, migration and mapping conflict', () => {
  const { cwd } = demoMemory()
  const doc = loadCurrent(cwd)
  doc.task_status.T1 = 'completed'
  writeJson(statePaths(cwd).current, doc)
  const v = validateMemory(cwd)
  assert.equal(v.ok, false)
  assert.ok(v.errors.some((e) => e.includes('missing evidence')))

  const f = demoMemory()
  writeJson(statePaths(f.cwd).project, { ...loadProject(f.cwd), schema_version: 99 })
  assert.equal(validateMemory(f.cwd).ok, false)
  assert.equal(migrateDocument('project', { id: 'x' }).schema_version, 1)

  const g = demoMemory()
  assert.equal(validateMemory(g.cwd + '/missing').ok, false)
  const oldHome = process.env.DSH_HOME
  const home = mkdtempSync(join(tmpdir(), 'pw-home-'))
  process.env.DSH_HOME = home
  try {
    addProjects([{ id: 'demo', name: 'Demo', repo: 'o/demo', localPath: g.cwd }])
    assert.equal(validateWorkspaceMapping(g.cwd, loadProject(g.cwd)).ok, true)
    const conflict = validateWorkspaceMapping(g.cwd, { ...loadProject(g.cwd), id: 'other' })
    assert.equal(conflict.ok, false)
  } finally { process.env.DSH_HOME = oldHome }
})

test('round build: round record, L1/L2/L3 required content and no inline diff', () => {
  const { cwd, base, head } = demoMemory()
  updateMemory({ cwd, target: 'current', expectedRevision: 1, source: 'unit test', patch: { task_status: { T1: 'completed' }, task_evidence: { T1: ['EV-DEMO'] }, open_decision_ids: ['D-0002'] } })
  const b = buildRound({
    cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-1', commit: head, base,
    question: 'Please review?', objective: 'Do the demo', completed: ['T1 done'], incomplete: ['none'],
    implementation: 'added src/a.js', checks: '10 tests passed', knownIssues: ['minor'], verificationLimits: ['unit only'],
    relation: 'relates to plan', planChanges: ['none'], plan_changes: ['none'], taskId: 'T1',
  })
  assert.equal(b.ok, true)
  assert.ok(b.evidence_count >= 3)
  const rec = latestRound(cwd)
  assert.equal(rec.round, 'DEMO-1')
  assert.equal(rec.commit, head)
  assert.equal(rec.status_history.length, 0)
  const l1 = readRoundReport(cwd, 'DEMO-1', 'L1').text
  const l2 = readRoundReport(cwd, 'DEMO-1', 'L2').text
  for (const s of ['Plan vs actual', 'Completed / in progress / not started / paused', 'Human decisions', 'Next step', 'Risks']) assert.ok(l1.includes(s), s)
  for (const s of ['Task objective', 'Completed / not completed', 'Changed files and reasons', 'Core implementation', 'Tests and verification', 'Known issues and verification limits', 'Relation to plan', 'Questions for ChatGPT review']) assert.ok(l2.includes(s), s)
  assert.equal(l1.includes('diff --git'), false)
  assert.equal(l2.includes('diff --git'), false)
  assert.ok(l1.length < 20000 && l2.length < 20000)
  assert.equal(validateRounds(cwd).ok, true)
  // Evidence defaults to an index, not content.
  const idx = readEvidenceIndex(cwd, 'DEMO-1').index
  assert.ok(idx.entries.length >= 3)
  assert.equal(JSON.stringify(idx).includes('diff --git'), false)
  const ev = getEvidence(cwd, 'DEMO-1', idx.entries.find((e) => e.kind === 'diff').id)
  assert.ok(ev.content.includes('diff --git'))
  assert.throws(() => getEvidence(cwd, 'DEMO-1', 'NO-SUCH'), /not found/)
  // Same round cannot be rebound to a different commit.
  assert.throws(() => buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-1', commit: base, base }), /already bound|ROUND_ALREADY_BOUND/)
})

test('assessment (report-only) round needs no code change and creates no new commit', () => {
  const { cwd, head } = demoMemory()
  const b = buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-ASSESS', mode: 'assessment', commit: head, base: head, question: 'assess only' })
  assert.equal(b.ok, true)
  assert.equal(loadCurrent(cwd).revision, 1)
  assert.equal(git(cwd, ['rev-parse', 'HEAD']), head)
  const rec = latestRound(cwd)
  assert.equal(rec.mode, 'assessment')
  assert.equal(rec.changed_files.length, 0)
  assert.equal(validateRounds(cwd).ok, true)
})

test('renderL1: risks supports approved string and object forms and handles missing/empty', () => {
  const { cwd } = demoMemory()
  const project = loadProject(cwd)
  const plan = loadPlan(cwd)
  const current = loadCurrent(cwd)
  const render = (risks) => renderL1({ project, plan, current: { ...current, risks }, decisions: [], round: null })

  const stringOut = render(['A string risk'])
  assert.match(stringOut, /^- A string risk$/m)
  assert.equal(stringOut.includes('undefined'), false)

  const objectOut = render([{ id: 'R-01', severity: 'P1', status: 'open', summary: 'An object risk' }])
  assert.match(objectOut, /^- \[P1\/open\] R-01: An object risk$/m)
  assert.equal(objectOut.includes('undefined'), false)

  for (const risks of [undefined, []]) {
    const out = render(risks)
    assert.match(out, /## Risks, blockers and open issues\n\n- —/)
    assert.equal(out.includes('undefined'), false)
  }
})

test('review stays pending until a Human command confirms it; findings and Human acceptance boundaries hold', async () => {
  const { cwd, base, head } = demoMemory()
  const b = buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-2', commit: head, base, question: 'q' })
  assert.equal(b.ok, true)
  assert.throws(() => receiveRoundReview({ cwd, round: 'DEMO-2', text: 'Verdict: PASS\n', reviewedCommit: head }), /HARNESS_REPORTED|not reported/)
  // Fake the only permitted gate: a verified publication. Validation checks it.
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-2.json'), rec)
  assert.equal(validateRounds(cwd).ok, true)
  assert.throws(() => receiveRoundReview({ cwd, round: 'DEMO-2', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: issue\n', reviewedCommit: 'deadbeef' }), /does not match|REVIEW_COMMIT_MISMATCH/)
  const r1 = receiveRoundReview({ cwd, round: 'DEMO-2', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: issue\n- F-02: another', reviewedCommit: head })
  assert.equal(validateRounds(cwd).ok, true)
  assert.equal(r1.ok, true); assert.equal(r1.pending, true); assert.equal(r1.findings.length, 2)
  assert.equal(r1.review.verdict, 'PASS_WITH_FINDINGS')
  assert.equal(r1.review.status, 'pending_human_confirmation')
  assert.equal(latestRound(cwd).status_history.at(-1).status, 'HARNESS_REPORTED')
  assert.equal(latestRound(cwd).status_history.some((h) => h.status === 'CHATGPT_REVIEWED'), false)
  const r2 = receiveRoundReview({ cwd, round: 'DEMO-2', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: issue\n- F-02: another', reviewedCommit: head })
  assert.equal(r2.duplicate, true); assert.equal(latestRound(cwd).reviews.length, 1)
  // No agent tool may name a review-confirmation privilege; only the human command can confirm.
  const indexSource = readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const toolNames = [...indexSource.matchAll(/name: '(workbench_[a-z_]+)'/g)].map((m) => m[1])
  assert.equal(toolNames.some((n) => n.includes('confirm') || n.includes('accept')), false)
  assert.ok(indexSource.includes("raw.startsWith('confirm-review ')"))
  assert.ok(indexSource.includes('await verifyHumanCommandInvocation(invocation)'))
  const humanAttestation = await verifyHumanCommandInvocation(fakeHumanCommand())
  await assert.rejects(() => verifyHumanCommandInvocation(fakeHumanCommand({ commandId: '' })), /HUMAN_COMMAND_REQUIRED|commandId/)
  await assert.rejects(() => verifyHumanCommandInvocation(fakeHumanCommand({ sourceKind: 'delegation' })), /HUMAN_COMMAND_SOURCE_REJECTED|source.kind/)
  await assert.rejects(() => verifyHumanCommandInvocation(fakeHumanCommand({ eventCommandId: 'cmd-different' })), /UNVERIFIED|no matching/)
  // A caller-supplied actor label or plain object is NOT a Human confirmation.
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: '/workbench confirm-review DEMO-2 R-01', actor_type: 'human' }), /HUMAN_COMMAND_REQUIRED|attestation/)
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: 'x', commandId: 'arbitrary-string' }), /HUMAN_COMMAND_REQUIRED|attestation/)
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: 'x', humanCommandAttestation: { commandId: 'forged', sourceKind: 'user', commandSeq: 7 } }), /HUMAN_COMMAND_REQUIRED|attestation/)
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: 'R-99', source: 'x', humanCommandAttestation: humanAttestation }), /not found/)
  assert.throws(() => recordHumanAcceptance({ cwd, round: 'DEMO-2', commit: head, source: 'premature' }), /CHATGPT_REVIEWED/)
  // The confirmation checks the stored review hash again, not just the record field.
  const reviewPath = join(cwd, r1.review.text_path)
  const originalText = readFileSync(reviewPath, 'utf8')
  writeFileSync(reviewPath, `${originalText}tampered`, 'utf8')
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: 'x', humanCommandAttestation: humanAttestation }), /REVIEW_HASH_MISMATCH|hash mismatch/)
  writeFileSync(reviewPath, originalText, 'utf8')
  const cf = confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: '/workbench confirm-review DEMO-2 R-01', humanCommandAttestation: humanAttestation })
  assert.equal(cf.ok, true); assert.equal(cf.transitioned, true)
  const confirmed = latestRound(cwd)
  assert.equal(confirmed.status_history.at(-1).status, 'CHATGPT_REVIEWED')
  assert.equal(confirmed.reviews[0].status, 'confirmed')
  assert.equal(confirmed.reviews[0].confirmation.review_sha256, confirmed.reviews[0].text_sha256)
  assert.equal(confirmed.reviews[0].confirmation.reviewed_commit, head)
  assert.equal(confirmed.reviews[0].confirmation.round, 'DEMO-2')
  assert.equal(confirmed.reviews[0].confirmation.command_source_kind, 'user')
  assert.equal(confirmed.reviews[0].confirmation.command_event_seq, 7)
  assert.equal(confirmed.reviews[0].confirmation.command_id, 'cmd-test-1')
  assert.ok(confirmed.reviews[0].confirmation.confirmed_at)
  assert.ok(confirmed.reviews[0].confirmation.source.includes('confirm-review'))
  assert.equal(confirmed.human_acceptance, null)
  assert.equal(confirmed.status_history.some((h) => h.status === 'HUMAN_ACCEPTED'), false)
  assert.equal(confirmRoundReviewByHuman({ cwd, round: 'DEMO-2', reviewId: r1.review.id, source: '/workbench confirm-review DEMO-2 R-01', humanCommandAttestation: humanAttestation }).duplicate, true)
  assert.equal(latestRound(cwd).reviews.length, 1)
  assert.equal(validateRounds(cwd).ok, true)
  const finding = r1.findings[0]
  updateFindingStatus({ cwd, id: finding.id, status: 'addressed', evidenceRefs: ['next-round'], note: 'fixed' })
  assert.throws(() => updateFindingStatus({ cwd, id: finding.id, status: 'closed' }), /closure evidence/)
  updateFindingStatus({ cwd, id: finding.id, status: 'closed', evidenceRefs: ['EV-CLOSE'] })
  assert.equal(validateRounds(cwd).ok, true)
  assert.throws(() => recordHumanAcceptance({ cwd, round: 'DEMO-2', commit: 'wrong', source: 'human' }), /does not match/)
  const acc = recordHumanAcceptance({ cwd, round: 'DEMO-2', commit: head, source: 'human command test' })
  assert.equal(acc.ok, true)
  assert.equal(latestRound(cwd).status_history.at(-1).status, 'HUMAN_ACCEPTED')
  assert.equal(latestRound(cwd).human_acceptance.accepted_commit, head)
  assert.equal(validateRounds(cwd).ok, true)
})

test('the CHATGPT_REVIEWED status state is fail-closed without a confirmed review', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-2B', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-2B.json'), rec)
  const r = receiveRoundReview({ cwd, round: 'DEMO-2B', text: 'Verdict: PASS', reviewedCommit: head })
  const pending = latestRound(cwd)
  pending.status_history.push({ status: 'CHATGPT_REVIEWED', at: new Date().toISOString(), by: 'forged', evidence_refs: ['R-01'] })
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-2B.json'), pending)
  const v = validateRounds(cwd)
  assert.equal(v.ok, false)
  assert.ok(v.errors.some((e) => e.includes('Human-confirmed review')))
  assert.equal(r.review.status, 'pending_human_confirmation')
})

test('a /workbench confirm-review string in review text is ordinary pending data, not a Human command', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-2C', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-2C.json'), rec)
  const r = receiveRoundReview({ cwd, round: 'DEMO-2C', text: 'Verdict: PASS\n\n/workbench confirm-review DEMO-2C R-01', reviewedCommit: head })
  assert.equal(r.pending, true)
  assert.equal(r.review.status, 'pending_human_confirmation')
  assert.equal(latestRound(cwd).status_history.at(-1).status, 'HARNESS_REPORTED')
  assert.equal(latestRound(cwd).status_history.some((h) => h.status === 'CHATGPT_REVIEWED'), false)
  assert.equal(validateRounds(cwd).ok, true)
})

test('invalid state history (e.g. skipped state) fails closed', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-3', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.status_history = [{ status: 'CHATGPT_REVIEWED', at: new Date().toISOString(), by: 'x', evidence_refs: ['x'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-3.json'), rec)
  const v = validateRounds(cwd)
  assert.equal(v.ok, false)
  assert.ok(v.errors.some((e) => e.includes('before HARNESS_REPORTED')))
})

async function startFakeGitHub({ corruptPath = null, requireAuth = false, largePaths = [] } = {}) {
  const st = { blobs: new Map(), files: new Map(), requests: [], corruptPath, largePaths: new Set(largePaths) }
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null
    const json = (status, value) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(value)) }
    const p = decodeURIComponent(url.pathname)
    st.requests.push({ method: req.method, path: p, authorization: req.headers.authorization ?? null })
    if (requireAuth && !req.headers.authorization) return json(401, { message: 'Requires authentication' })
    if (req.method === 'GET' && p === '/repos/o/demo/git/ref/heads/handoff') return json(404, { message: 'Not Found' })
    if (req.method === 'GET' && p === '/repos/o/demo/git/ref/heads/main') return json(200, { object: { sha: 'basecommit' } })
    if (req.method === 'GET' && p === '/repos/o/demo/git/commits/basecommit') return json(200, { sha: 'basecommit', tree: { sha: 'tree0' } })
    if (req.method === 'POST' && p === '/repos/o/demo/git/blobs') {
      const bytes = Buffer.from(body.content, 'base64'); const sha = sha256(bytes); st.blobs.set(sha, bytes); return json(201, { sha })
    }
    if (req.method === 'POST' && p === '/repos/o/demo/git/trees') {
      for (const e of body.tree) st.files.set(e.path, st.blobs.get(e.sha))
      return json(201, { sha: 'tree1' })
    }
    if (req.method === 'POST' && p === '/repos/o/demo/git/commits') return json(201, { sha: 'newcommit' })
    if (req.method === 'POST' && p === '/repos/o/demo/git/refs') return json(201, { object: { sha: 'newcommit' } })
    if (req.method === 'GET' && p.startsWith('/repos/o/demo/git/blobs/')) {
      const sha = p.slice('/repos/o/demo/git/blobs/'.length)
      const bytes = st.blobs.get(sha)
      if (!bytes) return json(404, { message: 'Not Found' })
      return json(200, { encoding: 'base64', content: bytes.toString('base64'), sha, size: bytes.length })
    }
    if (req.method === 'GET' && p.startsWith('/repos/o/demo/contents/')) {
      const rel = p.slice('/repos/o/demo/contents/'.length)
      if (st.corruptPath && rel === st.corruptPath) return json(200, { type: 'file', content: Buffer.from('corrupted').toString('base64') })
      const bytes = st.files.get(rel)
      if (!bytes) return json(404, { message: 'Not Found' })
      if (st.largePaths.has(rel)) return json(200, { type: 'file', encoding: 'none', content: '', sha: sha256(bytes), size: bytes.length })
      return json(200, { type: 'file', content: bytes.toString('base64') })
    }
    return json(404, { message: 'unhandled ' + req.method + ' ' + p })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  return { server, apiBase: `http://127.0.0.1:${server.address().port}`, st }
}

test('publishRound verifies every file, records publication, and only then HARNESS_REPORTED', async () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-4', commit: head, base, question: 'q' })
  const fake = await startFakeGitHub()
  try {
    const res = await publishRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-4', apiBase: fake.apiBase, tokenInfo: { token: 't' } })
    assert.equal(res.ok, true)
    assert.ok(res.files_verified > 5)
    const rec = latestRound(cwd)
    assert.equal(rec.status_history.at(-1).status, 'HARNESS_REPORTED')
    assert.equal(rec.publication.verified, true)
    assert.equal(rec.publication.files_verified, res.files_verified)
    assert.ok(rec.publication.report_hash)
    assert.equal(validateRounds(cwd).ok, true)
  } finally { await new Promise((r) => fake.server.close(r)) }
})

test('publishRound fails closed if any uploaded file does not read back byte-identically', async () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-5', commit: head, base, question: 'q' })
  const fake = await startFakeGitHub({ corruptPath: 'handoff/current.md' })
  try {
    await assert.rejects(() => publishRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-5', apiBase: fake.apiBase, tokenInfo: { token: 't' } }), /PUBLISH_VERIFY_FAILED/)
    assert.equal(latestRound(cwd).status_history.length, 0)
  } finally { await new Promise((r) => fake.server.close(r)) }
})


test('publishRound uses the resolved GitHub token for all-file readback when tokenInfo is omitted', async () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-6', commit: head, base, question: 'q' })
  const fake = await startFakeGitHub({ requireAuth: true })
  const oldToken = process.env.GITHUB_TOKEN
  const oldApi = process.env.WORKBENCH_GITHUB_API_BASE
  process.env.GITHUB_TOKEN = 't'
  process.env.WORKBENCH_GITHUB_API_BASE = fake.apiBase
  try {
    const res = await publishRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-6' })
    assert.equal(res.ok, true)
    assert.ok(res.files_verified > 0)
    const gets = fake.st.requests.filter((r) => r.method === 'GET' && r.path.includes('/contents/'))
    assert.ok(gets.length > 0)
    assert.ok(gets.every((r) => r.authorization === 'Bearer t'))
  } finally {
    if (oldToken === undefined) delete process.env.GITHUB_TOKEN; else process.env.GITHUB_TOKEN = oldToken
    if (oldApi === undefined) delete process.env.WORKBENCH_GITHUB_API_BASE; else process.env.WORKBENCH_GITHUB_API_BASE = oldApi
    await new Promise((r) => fake.server.close(r))
  }
})


test('verifyPublishedFile falls back to the Git Blobs API when Contents API omits a >1MB file', async () => {
  const fake = await startFakeGitHub({ largePaths: ['handoff/big.bin'] })
  const big = Buffer.alloc(1_100_000, 'x')
  fake.st.files.set('handoff/big.bin', big)
  fake.st.blobs.set(sha256(big), big)
  try {
    const ok = await verifyPublishedFile({
      apiBase: fake.apiBase, token: 't', repo: 'o/demo', path: 'handoff/big.bin', ref: 'newcommit', expectedBuffer: big,
    })
    assert.equal(ok, true)
  } finally { await new Promise((r) => fake.server.close(r)) }
})

test('optional preflight diagnostics are read-only and reject Human-looking workbench tool names', () => {
  const { cwd } = demoMemory()
  const before = readFileSync(join(cwd, 'state', 'current.json'), 'utf8')
  const pf = buildPreflight(cwd, { toolNames: ['workbench_context', 'workbench_handoff_receive', 'workbench_handoff_build'] })
  assert.equal(pf.ok, true)
  assert.equal(pf.checks.git.branch, 'main')
  assert.equal(pf.checks.git.dirty, true)
  assert.equal(pf.checks.agents.exists, false)
  assert.equal(pf.checks.tools.workbenchCount, 3)
  assert.deepEqual(pf.checks.tools.forbidden, [])
  assert.equal(readFileSync(join(cwd, 'state', 'current.json'), 'utf8'), before)
  assert.equal(existsSync(join(cwd, 'handoff')), false)
  const bad = buildPreflight(cwd, { toolNames: ['workbench_confirm_review', 'workbench_context'] })
  assert.equal(bad.ok, false)
  assert.match(bad.errors[0], /forbidden Human-like/)
})

test('evidence index metadata filter is optional and does not change unfiltered results', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-FILTER', commit: head, base, question: 'q' })
  const { index } = readEvidenceIndex(cwd, 'DEMO-FILTER')
  assert.deepEqual(filterEvidenceEntries(index.entries), index.entries)
  const diffs = filterEvidenceEntries(index.entries, { kind: 'diff' })
  assert.ok(diffs.length >= 1)
  assert.ok(diffs.every((e) => e.kind === 'diff'))
  assert.ok(filterEvidenceEntries(index.entries, { query: 'diff' }).length >= 1)
  assert.equal(filterEvidenceEntries(index.entries, { query: 'no-such-evidence-token' }).length, 0)
  assert.ok(filterEvidenceEntries(index.entries, { query: 'src/a.js' }).length >= 1)
})

test('preflight git status is tri-state: clean, dirty, and unknown is never clean', () => {
  const { cwd } = demoMemory()
  git(cwd, ['add', '.'])
  git(cwd, ['commit', '-m', 'state'])
  const clean = buildPreflight(cwd, { toolNames: ['workbench_context'] })
  assert.equal(clean.checks.git.status, 'clean')
  assert.equal(clean.checks.git.dirty, false)
  assert.equal(clean.warnings.some((w) => w.includes('git status --porcelain failed')), false)

  writeFileSync(join(cwd, 'README.md'), 'dirty\n')
  const dirty = buildPreflight(cwd, { toolNames: ['workbench_context'] })
  assert.equal(dirty.checks.git.status, 'dirty')
  assert.equal(dirty.checks.git.dirty, true)
  assert.ok(dirty.warnings.some((w) => w.includes('uncommitted changes')))

  const unknown = buildPreflight(cwd, { toolNames: ['workbench_context'], gitStatus: () => null })
  assert.equal(unknown.checks.git.status, 'unknown')
  assert.equal(unknown.checks.git.dirty, null)
  assert.ok(unknown.warnings.some((w) => w.includes('unknown') && w.includes('not clean')))
  assert.equal(unknown.checks.git.status === 'clean', false)
})

test('workbench inbox is a read-only pending-review summary across registered projects', () => {
  const { cwd } = demoMemory()
  writeJson(join(statePaths(cwd).rounds, 'DEMO-INBOX.json'), {
    round: 'DEMO-INBOX', created_at: '2026-12-17T00:00:00.000Z',
    status_history: [{ status: 'HARNESS_REPORTED' }],
    reviews: [{ id: 'R-01', status: 'pending_human_confirmation' }, { id: 'R-00', status: 'confirmed' }],
  })
  const before = readFileSync(join(cwd, 'state', 'current.json'), 'utf8')
  const inbox = buildInbox([{ id: 'demo', name: 'Demo', localPath: cwd }, { id: 'no-path', name: 'No Path' }])
  assert.equal(inbox.pendingCount, 1)
  assert.ok(inbox.pendingReviews.includes('DEMO-INBOX:R-01'))
  assert.match(inbox.text, /DEMO-INBOX · HARNESS_REPORTED/)
  assert.match(inbox.text, /DEMO-INBOX:R-01/)
  assert.match(inbox.text, /No Path \(no-path\) — no localPath/)
  assert.equal(readFileSync(join(cwd, 'state', 'current.json'), 'utf8'), before)
})

test('round-start creates a clean review branch without committing or changing memory', () => {
  const { cwd } = demoMemory()
  git(cwd, ['add', '.'])
  git(cwd, ['commit', '-m', 'state'])
  const head = git(cwd, ['rev-parse', 'HEAD'])
  const before = readFileSync(join(cwd, 'state', 'current.json'), 'utf8')
  const started = startReviewRound({ cwd, round: 'DEMO-START-08', branch: 'review/demo-start-08' })
  assert.equal(started.base, head)
  assert.equal(git(cwd, ['branch', '--show-current']), 'review/demo-start-08')
  assert.equal(git(cwd, ['rev-parse', 'HEAD']), head)
  assert.equal(readFileSync(join(cwd, 'state', 'current.json'), 'utf8'), before)
  assert.throws(() => startReviewRound({ cwd, round: 'DEMO-START-09', branch: 'review/demo-start-08' }), /already exists/)
  assert.throws(() => startReviewRound({ cwd, round: 'DEMO-START-09', branch: 'main' }), /review\//)
  writeFileSync(join(cwd, 'dirty.txt'), 'x')
  assert.throws(() => startReviewRound({ cwd, round: 'DEMO-START-09', branch: 'review/demo-start-09' }), /uncommitted changes/)
})

test('evidence content search returns bounded snippets and does not expose payloads', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-SEARCH', commit: head, base, question: 'q', checks: 'SENTINEL_CONTENT_SEARCH' })
  const found = searchEvidenceContent(cwd, 'DEMO-SEARCH', { query: 'sentinel_content_search' })
  assert.ok(found.hits.length >= 1)
  assert.ok(found.hits.every((h) => h.id && typeof h.snippet === 'string' && !('content' in h)))
  assert.ok(found.hits.some((h) => h.kind === 'checks' && h.line === 1 && h.snippet.includes('SENTINEL_CONTENT_SEARCH')))
  assert.equal(searchEvidenceContent(cwd, 'DEMO-SEARCH', { query: 'does-not-exist-anywhere' }).hits.length, 0)
  assert.throws(() => searchEvidenceContent(cwd, 'DEMO-SEARCH', { query: '  ' }), /query/)
})

function contextToolFor(cwd) {
  const tools = new Map()
  const ctx = {
    effect(fn) { fn() },
    on() {},
    tools: { register(t) { tools.set(t.name, t); return () => {} } },
    get(name) { if (name === 'commands') return { register() { return () => {} } }; return undefined },
    workingDirectory: { get() { return cwd } },
    sessions: {}, agents: {},
  }
  apply(ctx, {})
  return tools
}

test('context revision covers rounds/findings and refreshes workbench_context', async () => {
  const { cwd, base, head } = demoMemory()
  const tools = contextToolFor(cwd)
  const context = tools.get('workbench_context')
  const exec = { agent: { id: 'ctx-test', session: { id: 'ctx-test' } } }
  const before = contextRevision(cwd)
  const c1 = await context.execute({}, exec)
  assert.equal(c1.unchanged, false)
  assert.equal((await context.execute({}, exec)).unchanged, true)

  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-CTX', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  assert.match(rec.context_revision, /^[0-9a-f]{64}$/)
  assert.equal(rec.context_revision, contextRevision(cwd))
  assert.notEqual(contextRevision(cwd), before)
  assert.equal((await context.execute({}, exec)).unchanged, false)

  // Storing the field must not change the hash (no circular dependency).
  const tweaked = { ...rec, context_revision: '0'.repeat(64) }
  const fixed = contextRevision(cwd)
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-CTX.json'), tweaked)
  assert.equal(contextRevision(cwd), fixed)
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-CTX.json'), rec)

  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-CTX.json'), rec)
  assert.equal((await context.execute({}, exec)).unchanged, false)

  const beforeFinding = contextRevision(cwd)
  receiveRoundReview({ cwd, round: 'DEMO-CTX', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: issue', reviewedCommit: head })
  assert.notEqual(contextRevision(cwd), beforeFinding)
  assert.equal((await context.execute({}, exec)).unchanged, false)
  assert.equal(validateRounds(cwd).ok, true)

  const oldStyle = latestRound(cwd)
  delete oldStyle.context_revision
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-CTX.json'), oldStyle)
  assert.equal(validateRounds(cwd).ok, true)
})

test('sequential review intake preserves both reviews/findings; reviewer labels never authorize Human transitions', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-SEQ', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-SEQ.json'), rec)
  const first = receiveRoundReview({ cwd, round: 'DEMO-SEQ', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: first issue', reviewedCommit: head, reviewer: 'ChatGPT / product reviewer' })
  const second = receiveRoundReview({ cwd, round: 'DEMO-SEQ', text: 'Verdict: PASS_WITH_FINDINGS\n- F-01 [P1]: second issue', reviewedCommit: head, reviewer: 'Claude / architecture reviewer' })
  const after = latestRound(cwd)
  assert.equal(after.reviews.length, 2)
  assert.deepEqual(after.reviews.map((r) => r.status), ['pending_human_confirmation', 'pending_human_confirmation'])
  assert.deepEqual(after.reviews.map((r) => r.reviewer), ['ChatGPT / product reviewer', 'Claude / architecture reviewer'])
  assert.notEqual(first.findings[0].id, second.findings[0].id)
  assert.equal(new Set(after.reviews.flatMap((r) => r.finding_ids)).size, 2)
  assert.equal(after.status_history.at(-1).status, 'HARNESS_REPORTED')
  assert.equal(validateRounds(cwd).ok, true)
  assert.throws(() => receiveRoundReview({ cwd, round: 'DEMO-SEQ', text: 'Verdict: PASS', reviewedCommit: head, reviewer: '   ' }), /REVIEWER_INVALID|reviewer/)
  assert.throws(() => confirmRoundReviewByHuman({ cwd, round: 'DEMO-SEQ', reviewId: first.review.id, source: 'x' }), /HUMAN_COMMAND_REQUIRED|attestation/)
  assert.throws(() => recordHumanAcceptance({ cwd, round: 'DEMO-SEQ', commit: head, source: 'x' }), /CHATGPT_REVIEWED/)
})

test('handoff page links reports with hashes and distinguishes round changes from cumulative delta', () => {
  const { cwd, base, head } = demoMemory()
  const b = buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-SCOPE', mode: 'assessment', commit: head, base, files: [], question: 'q' })
  assert.equal(b.ok, true)
  const rec = latestRound(cwd)
  assert.equal(rec.mode, 'assessment')
  assert.equal(rec.changed_files.length, 0)
  const page = readFileSync(join(cwd, 'handoff', 'rounds', 'DEMO-SCOPE', 'handoff.md'), 'utf8')
  assert.match(page, /## Report files in this publication/)
  assert.match(page, /\[L1\.md\]\(\.\/L1\.md\)/)
  assert.match(page, /\[L2\.md\]\(\.\/L2\.md\)/)
  assert.match(page, /\[L3\.json\]\(\.\/L3\.json\)/)
  assert.match(page, new RegExp(rec.report_sha256.L1))
  assert.match(page, /## This Round's changed files/)
  assert.match(page, /Cumulative base → commit delta/)
  assert.match(page, /report-only; no source-code changes/)
  const manifest = JSON.parse(readFileSync(join(cwd, 'handoff', 'rounds', 'DEMO-SCOPE', 'manifest.json'), 'utf8'))
  const cumulative = git(cwd, ['diff', '--name-only', `${base}..${head}`]).split('\n').filter(Boolean).length
  assert.equal(manifest.declared_change_count, 0)
  assert.equal(manifest.cumulative_change_count, cumulative)
  assert.deepEqual(manifest.report_sha256, rec.report_sha256)
  assert.equal(sha256(readFileSync(join(cwd, rec.reports.L1))), rec.report_sha256.L1)
})

test('L2 Active findings includes active statuses and excludes closed/withdrawn', () => {
  const l2 = renderL2({
    project: { id: 'demo', name: 'Demo', repo: 'o/demo' },
    round: { round: 'DEMO-F', mode: 'delivery', branch: 'b', commit: 'c', base_commit: 'b', created_at: new Date().toISOString() },
    manifest: { files: [] },
    delivery: {},
    question: 'q',
    findings: [
      { id: 'F-0001', severity: 'P1', round: 'R-1', status: 'open', summary: 'still open' },
      { id: 'F-0002', severity: 'P2', round: 'R-2', status: 'addressed', summary: 'addressed but not closed' },
      { id: 'F-0003', severity: 'P2', round: 'R-3', status: 'closed', summary: 'closed should be hidden' },
      { id: 'F-0004', severity: 'P2', round: 'R-4', status: 'withdrawn', summary: 'withdrawn should be hidden' },
    ],
  })
  assert.match(l2, /## Active findings/)
  assert.match(l2, /F-0001/)
  assert.match(l2, /F-0002/)
  assert.doesNotMatch(l2, /F-0003/)
  assert.doesNotMatch(l2, /F-0004/)
})

test('review parse errors fail closed without writing a review or new findings', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-BADVERDICT', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-BADVERDICT.json'), rec)
  const beforeFindings = readFileSync(join(cwd, 'state', 'findings.jsonl'), 'utf8')
  assert.throws(() => receiveRoundReview({ cwd, round: 'DEMO-BADVERDICT', text: 'Verdict: PASS\n\nVerdict: FAIL\n', reviewedCommit: head }), /REVIEW_PARSE_FAILED|VERDICT_CONFLICT/)
  assert.throws(() => receiveRoundReview({ cwd, round: 'DEMO-BADVERDICT', text: 'Review text without a verdict.\n', reviewedCommit: head }), /REVIEW_PARSE_FAILED|VERDICT_MISSING/)
  assert.equal(latestRound(cwd).reviews.length, 0)
  assert.equal(readFileSync(join(cwd, 'state', 'findings.jsonl'), 'utf8'), beforeFindings)
  assert.equal(existsSync(join(cwd, 'state', 'reviews', 'DEMO-BADVERDICT')), false)
  assert.equal(validateRounds(cwd).ok, true)
})

test('pending review repair adds only the missed parsed finding and preserves review/round status', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-REPAIR', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-REPAIR.json'), rec)
  const text = 'Verdict: PASS_WITH_FINDINGS\n\nFindings\n\nF-01 — P1: first issue\n\nRequired correction:\n\n- fix first\n\nF-02 — P2: second issue\n\nRequired correction:\n\n- fix second\n\nConfirmed conclusions\n\n1. Both reviewed.\n'
  const received = receiveRoundReview({ cwd, round: 'DEMO-REPAIR', text, reviewedCommit: head })
  assert.equal(received.findings.length, 2)
  const before = latestRound(cwd)
  const ids = before.reviews[0].finding_ids
  const missed = ids[1]
  const findingsFile = join(cwd, 'state', 'findings.jsonl')
  const rows = readFileSync(findingsFile, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).filter((f) => f.id !== missed)
  writeFileSync(findingsFile, rows.map((f) => JSON.stringify(f)).join('\n') + '\n', 'utf8')
  before.reviews[0].finding_ids = [ids[0]]
  delete before.reviews[0].repair_history
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-REPAIR.json'), before)
  assert.equal(validateRounds(cwd).ok, true)
  assert.throws(() => repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR', reviewId: 'R-01', expectedTextSha256: 'deadbeef' }), /SHA_MISMATCH|sha256/)
  const out = repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR', reviewId: 'R-01', expectedTextSha256: before.reviews[0].text_sha256, reason: 'boundary repair regression test' })
  assert.equal(out.changed, true)
  assert.equal(out.added.length, 1)
  assert.equal(out.added[0].id, missed)
  assert.equal(out.added[0].source_id, 'F-02')
  assert.equal(out.added[0].severity, 'P2')
  const after = latestRound(cwd)
  assert.deepEqual(after.reviews[0].finding_ids, ids)
  assert.equal(after.reviews[0].status, 'pending_human_confirmation')
  assert.equal(after.reviews[0].verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(after.status_history.map((h) => h.status), ['HARNESS_REPORTED'])
  assert.equal(after.human_acceptance, null)
  assert.equal(after.reviews[0].repair_history.length, 1)
  assert.deepEqual(after.reviews[0].repair_history[0].added_finding_ids, [missed])
  assert.equal(repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR', reviewId: 'R-01', expectedTextSha256: before.reviews[0].text_sha256 }).changed, false)
  assert.equal(validateMemory(cwd).ok, true)
  assert.equal(validateRounds(cwd).ok, true)
})

test('pending review repair rolls back both files when the second write or validation throws', () => {
  const { cwd, base, head } = demoMemory()
  buildRound({ cwd, project: { id: 'demo', repo: 'o/demo' }, round: 'DEMO-REPAIR-FAIL', commit: head, base, question: 'q' })
  const rec = latestRound(cwd)
  rec.publication = { verified: true, commit: 'handoffcommit', published_at: new Date().toISOString() }
  rec.status_history = [{ status: 'HARNESS_REPORTED', at: new Date().toISOString(), by: 'test', evidence_refs: ['publication:handoffcommit'] }]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-REPAIR-FAIL.json'), rec)
  const text = 'Verdict: PASS_WITH_FINDINGS\n\n## Findings\n\nF-01 [P1]: first issue\nF-02 [P2]: second issue\n'
  const received = receiveRoundReview({ cwd, round: 'DEMO-REPAIR-FAIL', text, reviewedCommit: head })
  assert.equal(received.findings.length, 2)
  const before = latestRound(cwd)
  const ids = before.reviews[0].finding_ids
  const missed = ids[1]
  const findingsFile = join(cwd, 'state', 'findings.jsonl')
  const rows = readFileSync(findingsFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((f) => f.id !== missed)
  writeFileSync(findingsFile, rows.map((f) => JSON.stringify(f)).join('\n') + '\n', 'utf8')
  before.reviews[0].finding_ids = [ids[0]]
  writeJson(join(cwd, 'state', 'rounds', 'DEMO-REPAIR-FAIL.json'), before)
  const beforeFindings = readFileSync(findingsFile)
  const roundFile = join(cwd, 'state', 'rounds', 'DEMO-REPAIR-FAIL.json')
  const beforeRound = readFileSync(roundFile)
  const sha = before.reviews[0].text_sha256

  // Inject a failure square on the second write: findings is written first,
  // then the injected writeRound throws once; rollback uses the real writer.
  let calls = 0
  const injected = new Error('injected second write failure')
  let sawFirstWrite = false
  try {
    repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR-FAIL', reviewId: 'R-01', expectedTextSha256: sha,
      writeRound: (cwdArg, record) => {
        calls += 1
        if (calls === 1) { sawFirstWrite = readFileSync(findingsFile, 'utf8').includes(missed); throw injected }
        return writeRoundDoc(cwdArg, record)
      },
    })
    assert.fail('expected injected failure')
  } catch (error) {
    assert.equal(error, injected)
  }
  assert.equal(sawFirstWrite, true)
  assert.equal(calls, 2)
  assert.deepEqual(readFileSync(findingsFile), beforeFindings)
  assert.deepEqual(readFileSync(roundFile), beforeRound)
  assert.equal(validateRounds(cwd).ok, true)

  // If rollback itself fails, the original error must survive and the failure
  // must be explicit (no silent partial state).
  const rollbackError = new Error('injected persistent round write failure')
  let thrown
  try {
    repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR-FAIL', reviewId: 'R-01', expectedTextSha256: sha,
      writeRound: () => { throw rollbackError },
    })
  } catch (error) { thrown = error }
  assert.ok(thrown)
  assert.equal(thrown.cause, rollbackError)
  assert.match(thrown.message, /injected persistent round write failure/)
  assert.match(thrown.message, /REVIEW_REPAIR_ROLLBACK_FAILED/)
  assert.deepEqual(readFileSync(findingsFile), beforeFindings)
  assert.deepEqual(readFileSync(roundFile), beforeRound)

  assert.throws(() => repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR-FAIL', reviewId: 'R-01', expectedTextSha256: sha,
    check: () => ({ ok: false, errors: ['injected validation failure'] }),
  }), /injected validation failure/)
  assert.deepEqual(readFileSync(findingsFile), beforeFindings)
  assert.deepEqual(readFileSync(roundFile), beforeRound)

  const firstWriteError = new Error('injected first write failure')
  try {
    repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR-FAIL', reviewId: 'R-01', expectedTextSha256: sha,
      writeFindings: () => { throw firstWriteError },
    })
    assert.fail('expected injected first-write failure')
  } catch (error) { assert.equal(error, firstWriteError) }
  assert.deepEqual(readFileSync(findingsFile), beforeFindings)
  assert.deepEqual(readFileSync(roundFile), beforeRound)

  // Normal retry still completes once writes are possible again.
  const out = repairPendingReviewFindings({ cwd, round: 'DEMO-REPAIR-FAIL', reviewId: 'R-01', expectedTextSha256: sha })
  assert.equal(out.changed, true)
  assert.deepEqual(latestRound(cwd).reviews[0].finding_ids, ids)
  assert.equal(validateRounds(cwd).ok, true)
})
