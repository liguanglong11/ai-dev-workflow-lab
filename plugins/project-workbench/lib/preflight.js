import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { getGitInfo, gitTry } from './git.js'
import { listRoundDocs } from './memory.js'
import { collectHandoffFiles } from './publish.js'
import { findGitHubToken } from './github.js'

/**
 * Optional, read-only preflight diagnostics. It never repairs state, never
 * changes report hashes/statuses and never contacts GitHub. Callers decide
 * whether to display it before publication.
 */
export function buildPreflight(cwd, { toolNames = [], gitStatus = null } = {}) {
  const errors = []
  const warnings = []
  const checks = {}
  const info = getGitInfo(cwd)
  if (!info) {
    errors.push('not a git checkout')
  } else {
    let statusText = null
    try {
      statusText = typeof gitStatus === 'function' ? gitStatus(cwd) : gitTry(cwd, ['status', '--porcelain'])
    } catch {
      statusText = null
    }
    const worktreeStatus = typeof statusText === 'string'
      ? (statusText.trim().length > 0 ? 'dirty' : 'clean')
      : 'unknown'
    const dirty = worktreeStatus === 'unknown' ? null : worktreeStatus === 'dirty'
    const main = gitTry(cwd, ['rev-parse', 'main'])?.trim() || null
    const mergeBase = gitTry(cwd, ['merge-base', 'main', 'HEAD'])?.trim() || null
    checks.git = {
      branch: info.branch, head: info.head, main, mergeBase,
      status: worktreeStatus, dirty,
    }
    if (worktreeStatus === 'unknown') warnings.push('git status --porcelain failed; working tree cleanliness is unknown (not clean)')
    else if (dirty) warnings.push('working tree has uncommitted changes')
    if (!info.branch || info.branch === 'main') warnings.push('not on a review branch')
  }

  const agentsPath = join(cwd, 'AGENTS.md')
  let agentsBytes = null
  if (existsSync(agentsPath)) {
    try { agentsBytes = statSync(agentsPath).size } catch { agentsBytes = null }
  }
  checks.agents = { exists: agentsBytes !== null, bytes: agentsBytes }
  if (agentsBytes === null) warnings.push('AGENTS.md is missing')
  else if (agentsBytes < 512 || agentsBytes > 2048) warnings.push(`AGENTS.md is ${agentsBytes} bytes; recommended 1-2KB`)

  let handoff = { files: null, largeFiles: [], largeCount: 0 }
  if (existsSync(join(cwd, 'handoff'))) {
    try {
      const files = collectHandoffFiles(cwd)
      const largeFiles = files.filter((f) => f.content.length > 1_000_000).map((f) => ({ path: f.path, bytes: f.content.length }))
      handoff = { files: files.length, largeFiles, largeCount: largeFiles.length }
    } catch (error) {
      warnings.push(`handoff scan failed: ${error.message}`)
    }
  } else {
    warnings.push('no handoff/ directory')
  }
  checks.handoff = handoff
  if (handoff.largeCount > 0) warnings.push(`${handoff.largeCount} handoff file(s) >1MB; readback requires the Git Blobs API`)

  let docs = []
  try { docs = listRoundDocs(cwd) } catch (error) { errors.push(`cannot list rounds: ${error.message}`) }
  docs = [...docs].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
  const latest = docs[docs.length - 1] ?? null
  const pendingReviews = []
  for (const r of docs) for (const rv of r.reviews ?? []) if (rv.status === 'pending_human_confirmation') pendingReviews.push(`${r.round}:${rv.id}`)
  checks.rounds = {
    count: docs.length,
    latest: latest ? { round: latest.round, status: latest.status_history?.at(-1)?.status ?? null, commit: latest.commit } : null,
    pendingReviewCount: pendingReviews.length,
    pendingReviews,
  }
  if (pendingReviews.length > 0) warnings.push(`${pendingReviews.length} review(s) await Human confirmation`)

  let token = { present: false, source: null }
  try {
    const found = findGitHubToken()
    if (found) token = { present: true, source: found.source ?? null }
  } catch { /* availability is reported, never thrown from preflight */ }
  checks.githubToken = token
  if (!token.present) warnings.push('no GitHub token available for publish')

  const names = toolNames.filter((n) => String(n).startsWith('workbench_'))
  const forbidden = names.filter((n) => /confirm|accept/i.test(n))
  checks.tools = { workbenchCount: names.length, names, forbidden }
  if (forbidden.length > 0) errors.push(`forbidden Human-like workbench tools registered: ${forbidden.join(', ')}`)
  if (names.length === 0) warnings.push('no workbench tool names supplied to preflight')

  return { ok: errors.length === 0, errors, warnings, checks }
}
