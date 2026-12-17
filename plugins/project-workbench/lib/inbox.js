import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listRoundDocs } from './memory.js'

function slim(value, max = 240) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
}

/**
 * Read-only summary over the local registry. It never writes state, never
 * creates a round and never changes statuses. Projects without localPath or
 * state are reported as not inspected rather than guessed.
 */
export function buildInbox(projects = []) {
  const lines = [`Project Workbench inbox — ${projects.length} registered project(s)`]
  const pendingReviews = []
  for (const p of projects) {
    const label = `${p.name ?? p.id} (${p.id})`
    if (!p.localPath) {
      lines.push(`- ${label} — no localPath; not inspected`)
      continue
    }
    if (!existsSync(p.localPath)) {
      lines.push(`- ${label} — localPath missing; not inspected`)
      continue
    }
    let docs = []
    try { docs = listRoundDocs(p.localPath) } catch (error) {
      lines.push(`- ${label} — cannot read rounds: ${slim(error.message)}`)
      continue
    }
    docs = [...docs].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
    const latest = docs[docs.length - 1] ?? null
    const pending = []
    for (const d of docs) for (const rv of d.reviews ?? []) {
      if (rv.status === 'pending_human_confirmation') {
        pending.push(`${d.round}:${rv.id}`)
        pendingReviews.push(`${d.round}:${rv.id}`)
      }
    }
    let ledger = null
    try { ledger = JSON.parse(readFileSync(join(p.localPath, p.statePath || 'state/current.json'), 'utf8')) } catch { /* optional */ }
    const status = latest?.status_history?.at(-1)?.status ?? 'unknown'
    lines.push(`- ${label} — latest ${latest ? `${latest.round} · ${status}` : 'none'} · pending review(s): ${pending.length > 0 ? pending.join(', ') : 'none'}`)
    if (ledger?.next_action) lines.push(`  next: ${slim(ledger.next_action)}`)
  }
  lines.push(pendingReviews.length > 0
    ? `Pending Human review(s): ${pendingReviews.length} — ${pendingReviews.join(', ')}`
    : 'No pending Human review across inspected projects.')
  return { text: lines.join('\n'), pendingCount: pendingReviews.length, pendingReviews }
}
