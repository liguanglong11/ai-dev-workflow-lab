import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'

import { buildHandoff, parseReview, readLatest, receiveReview } from '../lib/handoff.js'
import { parseRepoSpec, slugify, countLines, sha256 } from '../lib/util.js'
import { commitFilesToBranch, createProjectRepository } from '../lib/github.js'
import { publishHandoff } from '../lib/publish.js'

function git(cwd, args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).toString()
}

function fixture() {
  const cwd = mkdtempSync(join(tmpdir(), 'project-workbench-test-'))
  git(cwd, ['init', '-b', 'main'])
  git(cwd, ['config', 'user.email', 'test@example.com'])
  git(cwd, ['config', 'user.name', 'Test User'])
  writeFileSync(join(cwd, 'README.md'), '# Demo\n')
  mkdirSync(join(cwd, 'src'))
  writeFileSync(join(cwd, 'src', 'a.js'), 'export const answer = 1\n')
  git(cwd, ['add', '.'])
  git(cwd, ['commit', '-m', 'base'])
  const base = git(cwd, ['rev-parse', 'HEAD']).trim()
  git(cwd, ['checkout', '-b', 'review/r1'])
  writeFileSync(join(cwd, 'src', 'a.js'), 'export const answer = 2\n')
  writeFileSync(join(cwd, 'notes.txt'), 'hello\\n')
  git(cwd, ['add', '.'])
  git(cwd, ['commit', '-m', 'r1 change'])
  const commit = git(cwd, ['rev-parse', 'HEAD']).trim()
  return { cwd, base, commit }
}

const project = { name: 'Demo Project', id: 'demo', repo: 'owner/demo', defaultBranch: 'main', handoffBranch: 'handoff' }

test('util: repo parsing, slug and line counting', () => {
  assert.equal(parseRepoSpec('owner/repo'), 'owner/repo')
  assert.equal(parseRepoSpec('https://github.com/owner/repo.git'), 'owner/repo')
  assert.equal(parseRepoSpec('git@github.com:owner/repo.git'), 'owner/repo')
  assert.equal(parseRepoSpec('not a repo'), null)
  assert.equal(slugify('MVP-06 P2 / round'), 'MVP-06-P2-round')
  assert.equal(countLines('a\nb\n'), 2)
  assert.equal(countLines('a\nb'), 2)
  assert.equal(countLines(''), 0)
  assert.equal(sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})

test('handoff build: pinned links, manifest, diff, stats and review receive', () => {
  const { cwd, base, commit } = fixture()
  const result = buildHandoff({
    cwd,
    project,
    round: 'R1',
    question: 'Please review this change.',
    checks: 'tests: 3 passed',
  })

  assert.equal(result.ok, true)
  assert.equal(result.commit, commit)
  assert.equal(result.base, base)
  assert.equal(result.files, 2)

  const manifest = JSON.parse(readFileSync(join(cwd, 'handoff', 'rounds', 'R1', 'manifest.json'), 'utf8'))
  assert.equal(manifest.commit, commit)
  assert.equal(manifest.base, base)
  assert.deepEqual(manifest.files.map((f) => f.path).sort(), ['notes.txt', 'src/a.js'])
  const changed = manifest.files.find((f) => f.path === 'src/a.js')
  assert.equal(changed.status, 'modified')
  assert.equal(changed.sha256, sha256(readFileSync(join(cwd, 'src', 'a.js'))))
  assert.ok(changed.lines >= 1)
  assert.ok(manifest.diff_bytes > 0)

  const page = readFileSync(join(cwd, 'handoff', 'rounds', 'R1', 'handoff.md'), 'utf8')
  assert.match(page, new RegExp(`https://github.com/owner/demo/blob/${commit}/src/a.js`))
  assert.match(page, new RegExp(`https://github.com/owner/demo/compare/${base}\\.\\.\\.${commit}`))
  assert.match(page, /## Diff/)
  assert.match(page, /tests: 3 passed/)
  assert.ok(existsSync(join(cwd, 'handoff', 'current.md')))

  const latest = readLatest(cwd)
  assert.equal(latest.slug, 'R1')
  assert.match(latest.stable_url, /\/blob\/handoff\/handoff\/current\.md$/)

  const review = 'Verdict: PASS_WITH_FINDINGS\n\n- F-01: src/a.js L1 — explain the change\n- F-02: notes.txt — typo\n'
  const received = receiveReview({ cwd, text: review })
  assert.equal(received.verdict, 'PASS_WITH_FINDINGS')
  assert.deepEqual(received.findings.map((f) => f.id), ['F-01', 'F-02'])
  assert.ok(existsSync(join(cwd, 'handoff', 'rounds', 'R1', 'review.md')))
  assert.equal(readLatest(cwd).review.findings, 2)
})

test('handoff build without a Git checkout works with explicit files and commit', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'project-workbench-nogit-'))
  writeFileSync(join(cwd, 'one.txt'), 'one\n')
  const result = buildHandoff({
    cwd,
    project,
    round: 'NOGIT-1',
    files: ['one.txt'],
    commit: '1234567',
    includeFull: true,
    includeDiff: false,
  })
  assert.equal(result.ok, true)
  const page = readFileSync(join(cwd, 'handoff', 'rounds', 'NOGIT-1', 'handoff.md'), 'utf8')
  assert.match(page, /https:\/\/github\.com\/owner\/demo\/blob\/1234567\/one\.txt/)
  assert.match(page, /## Full content/)
  assert.match(page, /one\n/)
})

test('handoff build rejects unsafe paths', () => {
  const { cwd } = fixture()
  assert.throws(
    () => buildHandoff({ cwd, project, round: 'R2', files: ['../outside.txt'], commit: '1234567' }),
    /unsafe or invalid file path/,
  )
})

test('parseReview handles duplicates and missing verdict', () => {
  const parsed = parseReview('F-01 something\nF-01 again\nF-3 other')
  assert.equal(parsed.verdict, null)
  assert.deepEqual(parsed.findings.map((f) => f.id), ['F-01', 'F-03'])
  const spaced = parseReview('F-01 — first\n\nSeverity: P1\n\nF-02 — second\n\nSeverity: P2\n')
  assert.deepEqual(spaced.findings.map((f) => f.severity), ['P1', 'P2'])
})

async function startFakeGitHub({ defaultBranch = 'main' } = {}) {
  const state = {
    blobs: new Map(),
    files: new Map(),
    lastTree: null,
    lastCommit: null,
    refs: { main: 'base' },
    requests: [],
  }
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null
    state.requests.push(`${req.method} ${url.pathname}`)
    const json = (status, value) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(value))
    }

    if (req.method === 'GET' && url.pathname === '/repos/o/r/git/ref/heads/handoff') {
      return json(404, { message: 'Not Found' })
    }
    if (req.method === 'GET' && url.pathname === `/repos/o/r/git/ref/heads/${defaultBranch}`) {
      return json(200, { object: { sha: 'base' } })
    }
    if (req.method === 'GET' && url.pathname === '/repos/o/r/git/commits/base') {
      return json(200, { sha: 'base', tree: { sha: 'tree0' } })
    }
    if (req.method === 'POST' && url.pathname === '/repos/o/r/git/blobs') {
      const bytes = Buffer.from(body.content, 'base64')
      const sha = sha256(bytes)
      state.blobs.set(sha, bytes)
      return json(201, { sha })
    }
    if (req.method === 'POST' && url.pathname === '/repos/o/r/git/trees') {
      assert.equal(body.base_tree, 'tree0')
      state.lastTree = body.tree
      for (const entry of body.tree) state.files.set(entry.path, state.blobs.get(entry.sha))
      return json(201, { sha: 'tree1' })
    }
    if (req.method === 'POST' && url.pathname === '/repos/o/r/git/commits') {
      assert.deepEqual(body.parents, ['base'])
      state.lastCommit = body
      return json(201, { sha: 'newcommit' })
    }
    if (req.method === 'POST' && url.pathname === '/repos/o/r/git/refs') {
      assert.equal(body.ref, 'refs/heads/handoff')
      assert.equal(body.sha, 'newcommit')
      return json(201, { object: { sha: 'newcommit' } })
    }
    if (req.method === 'GET' && url.pathname === '/repos/o/r/contents/handoff/current.md') {
      const bytes = state.files.get('handoff/current.md')
      assert.equal(url.searchParams.get('ref'), 'newcommit')
      return json(200, { type: 'file', content: bytes.toString('base64') })
    }
    return json(404, { message: `unhandled ${req.method} ${url.pathname}` })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  return { server, apiBase: `http://127.0.0.1:${port}`, state }
}

test('GitHub publish: creates handoff branch, commit, verifies current page', async () => {
  const { cwd } = fixture()
  buildHandoff({ cwd, project, round: 'R1' })
  const publishProject = { ...project, repo: 'o/r' }
  const { server, apiBase, state } = await startFakeGitHub()
  try {
    const result = await publishHandoff({
      cwd,
      project: publishProject,
      apiBase,
      tokenInfo: { token: 'test-token' },
    })
    assert.equal(result.ok, true)
    assert.equal(result.commit, 'newcommit')
    assert.equal(result.branchCreated, true)
    assert.equal(result.verified, true)
    assert.match(result.stableUrl, /^https:\/\/github\.com\/o\/r\/blob\/handoff\/handoff\/current\.md$/)
    assert.equal(state.lastCommit.message, 'docs: publish Project Workbench handoff R1')
    assert.equal(readLatest(cwd).publication.commit, 'newcommit')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})

test('createProjectRepository: creates a repo and adds the handoff placeholder', async () => {
  const seen = { repoBody: null, fileBody: null }
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null
    const json = (status, value) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(value))
    }
    if (req.method === 'GET' && url.pathname === '/user') return json(200, { login: 'o' })
    if (req.method === 'GET' && url.pathname === '/repos/o/newproj') return json(404, { message: 'Not Found' })
    if (req.method === 'POST' && url.pathname === '/user/repos') {
      seen.repoBody = body
      return json(201, {
        full_name: 'o/newproj',
        html_url: 'https://github.com/o/newproj',
        default_branch: 'main',
        private: false,
      })
    }
    if (req.method === 'PUT' && url.pathname === '/repos/o/newproj/contents/handoff/current.md') {
      seen.fileBody = body
      return json(201, { content: { path: 'handoff/current.md' } })
    }
    return json(404, { message: `unhandled ${req.method} ${url.pathname}` })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  try {
    const result = await createProjectRepository({
      apiBase: `http://127.0.0.1:${port}`,
      token: 't',
      name: 'newproj',
      owner: null,
      description: 'A new project',
    })
    assert.equal(result.repo, 'o/newproj')
    assert.equal(result.defaultBranch, 'main')
    assert.equal(result.handoffAdded, true)
    assert.equal(seen.repoBody.name, 'newproj')
    assert.equal(seen.repoBody.private, false)
    assert.equal(seen.repoBody.auto_init, true)
    assert.match(Buffer.from(seen.fileBody.content, 'base64').toString('utf8'), /Project Workbench/)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})

test('commitFilesToBranch refuses the default branch', async () => {
  await assert.rejects(
    () =>
      commitFilesToBranch({
        apiBase: 'http://127.0.0.1:1',
        token: 'x',
        repo: 'o/r',
        branch: 'main',
        defaultBranch: 'main',
        files: [{ path: 'x', content: Buffer.from('x') }],
        message: 'x',
      }),
    /Refusing to publish/,
  )
})
