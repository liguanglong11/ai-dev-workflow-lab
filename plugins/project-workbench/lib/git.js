import { execFileSync } from 'node:child_process'
import { parseRepoSpec } from './util.js'

/** Run one git command in `cwd`. Throws a useful Error on a non-zero exit. */
export function git(cwd, args, options = {}) {
  try {
    const out = execFileSync('git', ['-C', cwd, ...args], {
      encoding: options.buffer ? 'buffer' : 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    })
    return options.buffer ? out : out.toString('utf8').replaceAll('\r\n', '\n')
  } catch (error) {
    const stderr = error && error.stderr ? String(error.stderr).trim() : ''
    const message = stderr || (error && error.message) || 'git command failed'
    const wrapped = new Error(message)
    wrapped.gitArgs = args
    throw wrapped
  }
}

export function gitTry(cwd, args, options = {}) {
  try {
    return git(cwd, args, options)
  } catch {
    return null
  }
}

export function isGitCheckout(cwd) {
  return gitTry(cwd, ['rev-parse', '--is-inside-work-tree'])?.trim() === 'true'
}

/** Facts about a checkout; null when `cwd` is not inside a Git checkout. */
export function getGitInfo(cwd) {
  if (!isGitCheckout(cwd)) return null
  const root = git(cwd, ['rev-parse', '--show-toplevel']).trim()
  const head = gitTry(root, ['rev-parse', 'HEAD'])?.trim() || null
  const branch = gitTry(root, ['rev-parse', '--abbrev-ref', 'HEAD'])?.trim() || null
  const remote = gitTry(root, ['config', '--get', 'remote.origin.url'])?.trim() || null
  const repo = remote ? parseRepoSpec(remote) : null
  return { root, head, branch, remote, repo }
}

export function getMergeBase(cwd, commit) {
  if (!commit) return null
  for (const candidate of ['main', 'origin/main']) {
    const out = gitTry(cwd, ['merge-base', candidate, commit])
    if (out && out.trim()) return out.trim()
  }
  return null
}

/** `git diff --name-status` entries for base..commit. */
export function getChangedFiles(cwd, base, commit) {
  const out = git(cwd, ['diff', '--name-status', '--no-renames', base, commit])
  const rows = []
  for (const line of out.split('\n')) {
    if (!line.trim()) continue
    const match = line.match(/^([A-Z])\t(.+)$/)
    if (!match) continue
    const status = { A: 'added', M: 'modified', D: 'deleted', T: 'typechange', U: 'unmerged' }[match[1]] ?? 'unknown'
    rows.push({ path: match[2], status })
  }
  return rows
}

export function getDiff(cwd, base, commit) {
  try {
    return git(cwd, ['diff', '--no-color', '--no-ext-diff', '--unified=3', base, commit])
  } catch {
    return null
  }
}

/** File bytes at a commit; null if the path does not exist there. */
export function getFileAtCommit(cwd, commit, path) {
  try {
    return git(cwd, ['show', `${commit}:${path}`], { buffer: true })
  } catch {
    return null
  }
}
