import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { parseReview } from '../lib/handoff.js'
import { sha256 } from '../lib/util.js'

const maicutReview = readFileSync(new URL('./fixtures/maicut-round04-review.md', import.meta.url), 'utf8')
const pw03Review = readFileSync(new URL('./fixtures/pw-20261217-03-review.md', import.meta.url), 'utf8')
const pw04Review = readFileSync(new URL('./fixtures/pw-20261217-04-review.md', import.meta.url), 'utf8')

test('MAICut Round 04 fixture: historical FAIL/RESOLVED text does not override PASS or create findings', () => {
  assert.equal(sha256(maicutReview), 'd2f15999e13e53bd6141a1b86dd1fc1ec2e00391a6afafb656e7d59ca708aebd')
  const parsed = parseReview(maicutReview)
  assert.equal(parsed.verdict, 'PASS')
  assert.equal(parsed.findings.length, 0)
  assert.deepEqual(parsed.errors, [])
})

test('current top PASS is not overridden by historical verdict FAIL in quoted/previous-review text', () => {
  const parsed = parseReview(
    'Review\n\nVerdict: PASS\n\nPrevious review said: verdict FAIL.\n\n```text\nVerdict: FAIL\nF-01: old finding\n```\n\n> Verdict: FAIL\n\nFindings\n\nNo new findings.\n',
  )
  assert.equal(parsed.verdict, 'PASS')
  assert.deepEqual(parsed.findings, [])
  assert.deepEqual(parsed.errors, [])
})

test('current top FAIL is not overridden by body mentions or quoted historical PASS', () => {
  const parsed = parseReview('Verdict: FAIL\n\nThis is not a PASS.\n\nThe previous review was PASS.\n\nFindings\n\n- F-01: still open\n')
  assert.equal(parsed.verdict, 'FAIL')
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-01'])
})

test('resolved/referenced F-01/F-02 in the body never become new findings', () => {
  const parsed = parseReview('Verdict: PASS\n\nThe review scope confirms F-01 and F-02 are RESOLVED. Prior findings F-01/F-02: resolved.\n\nFindings\n\nNo new findings.\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.equal(parsed.findings.length, 0)
  assert.deepEqual(parsed.errors, [])
})

test('a historical review list is not re-imported as current findings', () => {
  const parsed = parseReview('Verdict: PASS\n\n## Previous Review\n- F-01 [P1]: old issue\n- F-02 [P2]: another old issue\n\n## Findings\n\nNo new findings.\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.equal(parsed.findings.length, 0)
  assert.deepEqual(parsed.errors, [])
})

test('only the current Findings section yields new findings with ids and severity', () => {
  const parsed = parseReview('## Verdict\n\nPASS_WITH_FINDINGS\n\n## Confirmed\n1. F-01: previous item confirmed (not a finding)\n\n## Findings\n\n- F-03 [P2]: real new issue\n- F-04: second issue\nSeverity: P1\n\n## Final conclusion\n\nPASS_WITH_FINDINGS\n')
  assert.equal(parsed.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(parsed.findings.map((f) => [f.id, f.severity]), [['F-03', 'P2'], ['F-04', 'P1']])
  assert.deepEqual(parsed.errors, [])
})

test('PASS with an explicit no-new-findings section yields zero findings', () => {
  const parsed = parseReview('Verdict: PASS\n\n## Findings\n\nNo new findings.\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.equal(parsed.findings.length, 0)
  assert.deepEqual(parsed.errors, [])
})

test('missing, duplicate and conflicting verdicts fail closed instead of guessing', () => {
  const missing = parseReview('Plain review text without a verdict.\n')
  assert.equal(missing.verdict, null)
  assert.ok(missing.errors.includes('VERDICT_MISSING'))

  const duplicate = parseReview('Verdict: PASS\n\nVerdict: PASS\n')
  assert.equal(duplicate.verdict, null)
  assert.ok(duplicate.errors.includes('VERDICT_DUPLICATE'))

  const conflict = parseReview('Verdict: PASS\n\nVerdict: FAIL\n')
  assert.equal(conflict.verdict, null)
  assert.ok(conflict.errors.includes('VERDICT_CONFLICT'))

  const conclusionConflict = parseReview('Verdict: PASS\n\nFinal conclusion\n\nFAIL\n')
  assert.equal(conclusionConflict.verdict, null)
  assert.ok(conclusionConflict.errors.includes('VERDICT_CONFLICT'))
})

test('Markdown heading emphasis, numbered bullets and blank-line variations do not break boundaries', () => {
  const parsed = parseReview('   ##   Verdict   \n\n\n **PASS** \n\n### New Findings\n\n1. **F-02 [P2]**: second issue\n2) F-03: third issue\n\n#### Final conclusion\n\n**PASS**\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-02', 'F-03'])
  assert.equal(parsed.findings[0].severity, 'P2')
})

test('final conclusion is a compatible verdict location when no top Verdict field exists', () => {
  const parsed = parseReview('Review summary only.\n\nFinal conclusion\n\nPASS\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.deepEqual(parsed.errors, [])
})

test('legacy inline and spaced Findings formats remain compatible', () => {
  const inline = parseReview('Verdict: PASS_WITH_FINDINGS\n\n- F-01: src/a.js L1 — explain the change\n- F-02: notes.txt — typo\n')
  assert.equal(inline.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(inline.findings.map((f) => f.id), ['F-01', 'F-02'])
  assert.deepEqual(inline.errors, [])

  const spaced = parseReview('F-01 — first\n\nSeverity: P1\n\nF-02 — second\n\nSeverity: P2\n')
  assert.deepEqual(spaced.findings.map((f) => [f.id, f.severity]), [['F-01', 'P1'], ['F-02', 'P2']])
})

test('legacy human-condensed Findings block remains compatible', () => {
  const parsed = parseReview('Verdict: PASS_WITH_FINDINGS\n\nFindings summarized from the Human-supplied task text for Round TEST-1:\n- F-01 [P1]: legacy issue\n- F-02 [P1]: legacy second issue\n')
  assert.equal(parsed.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-01', 'F-02'])
})

test('findings inside a found section stop at the next section heading', () => {
  const parsed = parseReview('## Verdict\n\nPASS\n\n## Findings\n\n- F-01 [P2]: actual issue\n\n## Validation evidence\n\n- F-02: this line is evidence context, not a finding\n')
  assert.equal(parsed.verdict, 'PASS')
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-01'])
})

test('plain Findings heading crosses Required correction: subheading and still finds F-02', () => {
  const parsed = parseReview(
    'Verdict: PASS_WITH_FINDINGS\n\nFindings\n\nF-01 — P1: first issue\n\nRequired correction:\n\n- fix first issue\n\nF-02 — P2: second issue\n\nRequired correction:\n\n- fix second issue\n\nConfirmed conclusions\n\n1. Both issues were reviewed.\n',
  )
  assert.equal(parsed.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(parsed.findings.map((f) => [f.id, f.severity]), [['F-01', 'P1'], ['F-02', 'P2']])
  assert.deepEqual(parsed.errors, [])
})

test('PW-20261217-03 real review fixture yields F-01 and F-02 with P2 severity', () => {
  assert.equal(sha256(pw03Review), 'b7339413974a8baaeffecf25e6d563f489fd323771f6b1b7549069d2a22e44e1')
  const parsed = parseReview(pw03Review)
  assert.equal(parsed.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(parsed.findings.map((f) => [f.id, f.severity, f.line]), [['F-01', 'P2', 18], ['F-02', 'P2', 35]])
  assert.match(parsed.findings[0].excerpt, /Inaccurate PROJECT_STATE\.md evidence/)
  assert.match(parsed.findings[1].excerpt, /next_action is not evidence of excessive internal handoffs/)
  assert.deepEqual(parsed.errors, [])
})

test('finding-looking lines outside the Findings section produce a detectable error', () => {
  const parsed = parseReview(
    'Verdict: PASS_WITH_FINDINGS\n\nFindings\n\nF-01 — P1: first issue\n\nConfirmed conclusions\n\nF-02 — P2: this was cut off by the old boundary rule\n',
  )
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-01'])
  assert.ok(parsed.errors.some((e) => e.startsWith('FINDINGS_UNSCOPED:') && e.includes('F-02')))
})

test('PW-20261217-04 review without a Findings heading exposes its explicit structured F-01', () => {
  assert.equal(sha256(pw04Review), '40e84269d5e41bc1702015f13246ba8b55566d781ef39c32448e55639234543b')
  const parsed = parseReview(pw04Review)
  assert.equal(parsed.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(parsed.findings.map((f) => [f.id, f.severity, f.line]), [['F-01', 'P2', 16]])
  assert.deepEqual(parsed.errors, [])
})
