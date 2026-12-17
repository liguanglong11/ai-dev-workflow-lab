import { getGitInfo, gitTry, git } from './git.js'
import { listRoundDocs } from './memory.js'

const BRANCH_PATTERN = /^review\/[A-Za-z0-9._/-]+$/

/**
 * Create a review branch locally from the current clean HEAD. This helper does
 * not write memory, commit, push, or modify the round record. It refuses
 * unknown git status instead of guessing.
 */
export function startReviewRound({ cwd, round, branch } = {}) {
  const roundId = String(round ?? '').trim()
  const branchName = String(branch ?? '').trim()
  if (!roundId) throw new Error('Usage: /workbench round-start <round> <review-branch>')
  if (!BRANCH_PATTERN.test(branchName) || branchName.includes('..') || branchName.endsWith('/')) {
    throw new Error('round-start requires a review/… branch name (review/<branch>)')
  }
  const docs = listRoundDocs(cwd)
  if (docs.some((d) => d.round === roundId)) throw new Error(`round ${roundId} already has a record`)
  const info = getGitInfo(cwd)
  if (!info) throw new Error('not a git checkout')
  if (!info.branch || info.branch === 'HEAD') throw new Error('cannot start a round from a detached HEAD')
  const status = gitTry(cwd, ['status', '--porcelain'])
  if (status === null) throw new Error('git status check failed; working tree state is unknown — refusing to create a branch')
  if (status.trim()) throw new Error('working tree has uncommitted changes — commit or stash them before round-start')
  if (gitTry(cwd, ['rev-parse', '--verify', '--quiet', `refs/heads/${branchName}`])) {
    throw new Error(`branch already exists: ${branchName}`)
  }
  git(cwd, ['switch', '-c', branchName])
  return {
    ok: true, round: roundId, branch: branchName, base: info.head, previous_branch: info.branch,
    text: `Started review branch ${branchName} from ${info.branch} @ ${String(info.head).slice(0, 12)} for ${roundId}.\nNo memory, report, commit or push was changed.`,
  }
}
