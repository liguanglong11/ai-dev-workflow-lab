import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { sha256, slugify } from './util.js'

export const DEFAULT_API_BASE = 'https://api.github.com'

export function apiBaseOf() {
  return process.env.WORKBENCH_GITHUB_API_BASE || DEFAULT_API_BASE
}

/**
 * Find a GitHub write token without printing it. Order:
 *  1. GITHUB_TOKEN / GH_TOKEN environment variables
 *  2. ~/.dsh/project-workbench/github-token.txt
 *  3. ~/.dsh/project-workbench/credentials.json  { "githubToken": "..." }
 *  4. the GitHub token already configured for the installed PicGo plugin
 */
export function findGitHubToken() {
  for (const envKey of ['GITHUB_TOKEN', 'GH_TOKEN']) {
    if (process.env[envKey] && process.env[envKey].trim()) {
      return { token: process.env[envKey].trim(), source: `env:${envKey}` }
    }
  }

  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  const tokenFile = join(home, 'project-workbench', 'github-token.txt')
  try {
    if (existsSync(tokenFile)) {
      const token = readFileSync(tokenFile, 'utf8').trim()
      if (token) return { token, source: tokenFile }
    }
  } catch {
    /* fall through */
  }

  try {
    const credFile = join(home, 'project-workbench', 'credentials.json')
    if (existsSync(credFile)) {
      const cred = JSON.parse(readFileSync(credFile, 'utf8'))
      if (cred.githubToken) return { token: String(cred.githubToken), source: credFile }
    }
  } catch {
    /* fall through */
  }

  try {
    const picgo = JSON.parse(readFileSync(join(homedir(), '.picgo', 'config.json'), 'utf8'))
    const token = picgo?.picBed?.github?.token
    if (token) return { token: String(token), source: '~/.picgo/config.json (existing GitHub upload token)' }
  } catch {
    /* no fallback */
  }

  return null
}

export function requireGitHubToken() {
  const found = findGitHubToken()
  if (!found) {
    throw new Error(
      'No GitHub token found. Set GITHUB_TOKEN or put a token in ~/.dsh/project-workbench/github-token.txt (chmod 600).',
    )
  }
  return found
}

async function request(apiBase, method, pathname, { token, body, allow404 = false } = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2026-03-10',
    'User-Agent': 'dsh-project-workbench/0.1',
  }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${apiBase}${pathname}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    throw new Error(`GitHub API network error: ${error?.message ?? String(error)}`)
  }

  if (allow404 && response.status === 404) return null
  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  if (!response.ok) {
    const detail = data?.message || text.slice(0, 300)
    throw new Error(`GitHub API ${method} ${pathname} -> HTTP ${response.status}: ${detail}`)
  }
  return data
}

function branchPath(branch) {
  return String(branch).split('/').map(encodeURIComponent).join('/')
}

export async function githubGetRepo(apiBase, token, repo) {
  return request(apiBase, 'GET', `/repos/${repo}`, { token })
}

export async function githubGetUser(apiBase, token) {
  return request(apiBase, 'GET', '/user', { token })
}

export async function githubGetRef(apiBase, token, repo, branch) {
  return request(apiBase, 'GET', `/repos/${repo}/git/ref/heads/${branchPath(branch)}`, {
    token,
    allow404: true,
  })
}

export async function githubGetCommit(apiBase, token, repo, sha) {
  return request(apiBase, 'GET', `/repos/${repo}/git/commits/${sha}`, { token })
}

export async function githubCreateBlob(apiBase, token, repo, contentBase64) {
  return request(apiBase, 'POST', `/repos/${repo}/git/blobs`, {
    token,
    body: { content: contentBase64, encoding: 'base64' },
  })
}

export async function githubCreateTree(apiBase, token, repo, baseTree, entries) {
  return request(apiBase, 'POST', `/repos/${repo}/git/trees`, {
    token,
    body: { base_tree: baseTree, tree: entries },
  })
}

export async function githubCreateCommit(apiBase, token, repo, message, treeSha, parents) {
  return request(apiBase, 'POST', `/repos/${repo}/git/commits`, {
    token,
    body: { message, tree: treeSha, parents },
  })
}

export async function githubCreateRef(apiBase, token, repo, branch, sha) {
  return request(apiBase, 'POST', `/repos/${repo}/git/refs`, {
    token,
    body: { ref: `refs/heads/${branch}`, sha },
  })
}

export async function githubUpdateRef(apiBase, token, repo, branch, sha) {
  return request(apiBase, 'PATCH', `/repos/${repo}/git/refs/heads/${branchPath(branch)}`, {
    token,
    body: { sha, force: false },
  })
}

export async function githubGetContent(apiBase, token, repo, path, ref) {
  const suffix = ref ? `?ref=${encodeURIComponent(ref)}` : ''
  const encoded = path.split('/').map(encodeURIComponent).join('/')
  return request(apiBase, 'GET', `/repos/${repo}/contents/${encoded}${suffix}`, { token })
}

/** Read a Git blob by its object SHA (works for files >1MB, where the Contents API omits content). */
export async function githubGetBlob(apiBase, token, repo, sha) {
  return request(apiBase, 'GET', `/repos/${repo}/git/blobs/${encodeURIComponent(sha)}`, { token })
}

export async function githubPutFile(apiBase, token, repo, path, text, message, { branch, sha } = {}) {
  const encoded = path.split('/').map(encodeURIComponent).join('/')
  const body = {
    message,
    content: Buffer.from(text, 'utf8').toString('base64'),
  }
  if (branch) body.branch = branch
  if (sha) body.sha = sha
  return request(apiBase, 'PUT', `/repos/${repo}/contents/${encoded}`, { token, body })
}

export async function githubCreateRepo(apiBase, token, { owner, name, description = '', isPrivate = false }) {
  const pathname = owner && owner !== '' ? `/orgs/${owner}/repos` : '/user/repos'
  return request(apiBase, 'POST', pathname, {
    token,
    body: {
      name,
      description,
      private: isPrivate,
      auto_init: true,
    },
  })
}

/**
 * Create a repository (auto initialised with a README), add a handoff/current.md
 * placeholder, and return the created repository facts. Does not write the
 * local registry; the caller does that.
 */
export async function createProjectRepository({
  apiBase = apiBaseOf(),
  token,
  name,
  owner = null,
  description = '',
  visibility = 'public',
} = {}) {
  if (!name || !/^[A-Za-z0-9._-]+$/.test(name)) {
    throw new Error('Project/repository name must use only letters, numbers, dot, underscore or hyphen.')
  }
  const user = owner ? null : await githubGetUser(apiBase, token)
  const resolvedOwner = owner || user.login
  const isPrivate = visibility === 'private'

  const existing = await request(apiBase, 'GET', `/repos/${resolvedOwner}/${name}`, {
    token,
    allow404: true,
  })
  if (existing) throw new Error(`Repository already exists: ${resolvedOwner}/${name}`)

  const repo = await githubCreateRepo(apiBase, token, {
    owner: owner || null,
    name,
    description,
    isPrivate,
  })
  const fullName = repo.full_name
  const branch = repo.default_branch || 'main'
  let handoffAdded = false
  try {
    await githubPutFile(
      apiBase,
      token,
      fullName,
      'handoff/current.md',
      '# Project Workbench — current handoff\n\nNo handoff has been built yet.\n',
      'docs: add Project Workbench handoff placeholder',
      { branch },
    )
    handoffAdded = true
  } catch {
    /* optional scaffold; repository creation itself succeeded */
  }

  return {
    repo: fullName,
    htmlUrl: repo.html_url,
    defaultBranch: branch,
    visibility: repo.private ? 'private' : 'public',
    handoffAdded,
  }
}

/**
 * Commit the given files to `branch` using the Git Data API. When the branch
 * does not exist, it is created from the default branch head. Existing branches
 * only fast-forward (force:false). Never writes the default branch.
 */
export async function commitFilesToBranch({
  apiBase = apiBaseOf(),
  token,
  repo,
  branch,
  defaultBranch,
  files,
  message,
} = {}) {
  if (!branch || branch === defaultBranch || branch === 'main') {
    throw new Error('Refusing to publish handoff files to the default/main branch.')
  }
  if (!Array.isArray(files) || files.length === 0) throw new Error('No files to publish.')

  let ref = await githubGetRef(apiBase, token, repo, branch)
  let createdBranch = false
  if (!ref) {
    ref = await githubGetRef(apiBase, token, repo, defaultBranch)
    if (!ref) throw new Error(`Default branch ${defaultBranch} has no commit to start from: ${repo}`)
    createdBranch = true
  }
  const baseSha = ref.object.sha
  const baseCommit = await githubGetCommit(apiBase, token, repo, baseSha)
  const entries = []
  for (const file of files) {
    const blob = await githubCreateBlob(apiBase, token, repo, file.content.toString('base64'))
    entries.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha })
  }
  const tree = await githubCreateTree(apiBase, token, repo, baseCommit.tree.sha, entries)
  const commit = await githubCreateCommit(apiBase, token, repo, message, tree.sha, [baseSha])
  if (createdBranch) await githubCreateRef(apiBase, token, repo, branch, commit.sha)
  else await githubUpdateRef(apiBase, token, repo, branch, commit.sha)
  return { commit: commit.sha, branchCreated: createdBranch, baseSha }
}

/** Verify that a file on the just-created commit matches local bytes. */
export async function verifyPublishedFile({
  apiBase = apiBaseOf(),
  token,
  repo,
  path,
  ref,
  expectedBuffer,
}) {
  try {
    const data = await githubGetContent(apiBase, token, repo, path, ref)
    if (!data || data.type !== 'file') return false
    let content = data.content
    // GitHub's Contents API omits content (encoding "none") for files >1MB.
    // Their blob SHA is still present, so read that blob through the Git Blobs API.
    if (typeof content !== 'string' || (content === '' && data.encoding !== 'base64')) {
      if (!data.sha || typeof data.sha !== 'string') return false
      const blob = await githubGetBlob(apiBase, token, repo, data.sha)
      if (!blob || blob.encoding !== 'base64' || typeof blob.content !== 'string') return false
      content = blob.content
    }
    const bytes = Buffer.from(content.replaceAll('\n', ''), 'base64')
    return sha256(bytes) === sha256(expectedBuffer)
  } catch {
    return false
  }
}
