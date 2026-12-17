import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

/** Lowercase hex SHA-256 of a string or Buffer. */
export function sha256(data) {
  return createHash('sha256').update(data).digest('hex')
}

/**
 * Line count using the same convention as `wc -l` for newline-terminated text,
 * while still giving a useful count for the last unterminated line.
 */
export function countLines(text) {
  if (text === '') return 0
  let newlines = 0
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) newlines += 1
  }
  return text.endsWith('\n') ? newlines : newlines + 1
}

export function slugify(value, fallback = 'round') {
  const slug = String(value ?? '')
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 80)
  return slug || fallback
}

/** Accept `owner/repo`, a GitHub https URL, or a GitHub ssh URL. */
export function parseRepoSpec(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return null

  const url = raw.match(/^(?:git@github\.com:|(?:https?:\/\/)?(?:www\.)?github\.com[/:])([^/\s]+)\/([^/#?\s]+)/i)
  if (url) {
    const repo = url[2].replace(/\.git$/i, '')
    return `${url[1]}/${repo}`
  }

  const shorthand = raw.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/)
  if (shorthand) return `${shorthand[1]}/${shorthand[2]}`
  return null
}

export function isValidRepo(repo) {
  return typeof repo === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)
}

/** Repository-relative path with forward slashes; null when unsafe. */
export function normalizeRelPath(input) {
  const p = String(input ?? '').trim().replaceAll('\\', '/').replace(/^\.\//, '')
  if (!p || p.startsWith('/') || p.includes('\0')) return null
  const parts = p.split('/')
  if (parts.some((part) => part === '' || part === '.' || part === '..')) return null
  return parts.join('/')
}

/** URL-encode a repo-relative path one segment at a time, keeping '/'. */
export function encodePath(path) {
  return String(path).split('/').map(encodeURIComponent).join('/')
}

export function isHexCommit(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{7,64}$/.test(value)
}

export function messageOf(error) {
  if (error instanceof Error) return error.message
  return String(error)
}

export function isoNow(now = new Date()) {
  return now.toISOString()
}

export function safeJsonRead(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

export function uniqBy(items, keyOf) {
  const seen = new Set()
  const out = []
  for (const item of items) {
    const key = keyOf(item)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}
