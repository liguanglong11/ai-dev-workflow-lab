import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, basename } from 'node:path'
import { isValidRepo, parseRepoSpec, safeJsonRead, slugify } from './util.js'
import { getGitInfo } from './git.js'

export function dshHome() {
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}

export function workbenchDataDir() {
  return join(dshHome(), 'project-workbench')
}

export function registryPath() {
  return join(workbenchDataDir(), 'registry.json')
}

export function loadRegistry() {
  const value = safeJsonRead(registryPath())
  if (!value || typeof value !== 'object' || !Array.isArray(value.projects)) {
    return { schema_version: 1, projects: [] }
  }
  return value
}

export function saveRegistry(registry) {
  mkdirSync(workbenchDataDir(), { recursive: true })
  writeFileSync(registryPath(), `${JSON.stringify(registry, null, 2)}\n`, 'utf8')
}

export function normalizeProjectEntry(input) {
  const rawName = String(input.name ?? '').trim()
  const repo = parseRepoSpec(input.repo)
  if (!repo || !isValidRepo(repo)) throw new Error(`invalid GitHub repository: ${String(input.repo ?? '')}`)
  const name = rawName || repo.split('/')[1]
  const id = String(input.id ?? slugify(name, 'project')).toLowerCase()
  const entry = {
    id,
    name,
    repo,
    defaultBranch: input.defaultBranch || 'main',
    handoffBranch: input.handoffBranch || 'handoff',
  }
  if (input.localPath && String(input.localPath).trim()) {
    const p = String(input.localPath).trim()
    entry.localPath = isAbsolute(p) ? p : join(process.cwd(), p)
  }
  if (input.statePath && String(input.statePath).trim()) entry.statePath = String(input.statePath).trim()
  return entry
}

/** Add or update projects and persist the registry. */
export function addProjects(entries) {
  const registry = loadRegistry()
  const results = []
  for (const input of entries) {
    const entry = normalizeProjectEntry(input)
    const index = registry.projects.findIndex((p) => p.id === entry.id || p.repo === entry.repo)
    if (index >= 0) {
      registry.projects[index] = { ...registry.projects[index], ...entry }
      results.push({ action: 'updated', project: registry.projects[index] })
    } else {
      registry.projects.push(entry)
      results.push({ action: 'added', project: entry })
    }
  }
  saveRegistry(registry)
  return results
}

function resolvesTo(cwd) {
  try {
    return realpathSync(cwd)
  } catch {
    return cwd
  }
}

/**
 * Find the project for a working directory: explicit request first, then a
 * registered localPath prefix, then the checkout's GitHub remote, then a name
 * or folder-name match.
 */
export function resolveProject(cwd, requested = null) {
  const registry = loadRegistry()
  if (requested) {
    const needle = String(requested).toLowerCase()
    const found = registry.projects.find(
      (p) =>
        String(p.id).toLowerCase() === needle ||
        String(p.name).toLowerCase() === needle ||
        String(p.repo).toLowerCase() === needle ||
        String(p.repo).split('/')[1].toLowerCase() === needle,
    )
    if (!found) throw new Error(`Unknown project: ${requested}. See workbench_status list:true.`)
    return { ...found, source: 'requested' }
  }

  const real = resolvesTo(cwd)
  let best = null
  for (const p of registry.projects) {
    if (!p.localPath) continue
    const prefix = resolvesTo(p.localPath).replace(/\/$/, '')
    if (real === prefix || real.startsWith(`${prefix}/`)) {
      if (!best || prefix.length > best.prefix.length) best = { prefix, project: p }
    }
  }
  if (best) return { ...best.project, source: 'localPath' }

  const info = getGitInfo(cwd)
  if (info?.repo) {
    const match = registry.projects.find((p) => String(p.repo).toLowerCase() === info.repo.toLowerCase())
    if (match) return { ...match, source: 'gitRemote' }
    return {
      id: slugify(info.repo.split('/')[1], 'project').toLowerCase(),
      name: info.repo.split('/')[1],
      repo: info.repo.toLowerCase(),
      defaultBranch: 'main',
      handoffBranch: 'handoff',
      source: 'gitRemote-unregistered',
    }
  }

  const folder = basename(real).toLowerCase()
  const byFolder = registry.projects.find(
    (p) => p.id.toLowerCase() === folder || String(p.name).toLowerCase() === folder,
  )
  if (byFolder) return { ...byFolder, source: 'folderName' }

  return null
}

export function describeProjects() {
  return loadRegistry().projects
}

/**
 * Workspace -> project mapping must be unambiguous: longest path prefix wins
 * only when it is unique. A repo may not be claimed by two different projects.
 * `state/project.json` (when present) is the authoritative identity.
 */
export function validateWorkspaceMapping(cwd, projectDoc = null) {
  const registry = loadRegistry()
  const errors = []
  const warnings = []
  const real = resolvesTo(cwd)
  const hits = registry.projects
    .filter((p) => p.localPath)
    .filter((p) => {
      const prefix = resolvesTo(p.localPath).replace(/\/$/, '')
      return real === prefix || real.startsWith(`${prefix}/`)
    })
  let longest = 0
  let top = []
  for (const p of hits) {
    const n = resolvesTo(p.localPath).replace(/\/$/, '').length
    if (n > longest) { longest = n; top = [p] }
    else if (n === longest) top.push(p)
  }
  if (top.length > 1 && new Set(top.map((p) => p.id)).size > 1) {
    errors.push(`workspace mapping conflict: ${top.map((p) => `${p.id}:${p.repo}`).join(', ')} all match ${cwd}`)
  }
  if (projectDoc) {
    const byRepo = registry.projects.filter((p) => String(p.repo).toLowerCase() === String(projectDoc.repo).toLowerCase())
    const other = byRepo.find((p) => String(p.id) !== String(projectDoc.id))
    if (other) warnings.push(`local registry also maps this repository to project ${other.id}; state/project.json (${projectDoc.id}) is authoritative`)
    if (top.length === 1 && String(top[0].id) !== String(projectDoc.id)) {
      errors.push(`workspace mapping conflict: registry says ${top[0].id} for ${cwd}, state/project.json says ${projectDoc.id}`)
    } else if (top.length === 1 && String(top[0].repo).toLowerCase() !== String(projectDoc.repo).toLowerCase()) {
      errors.push(`workspace mapping conflict: registry repo ${top[0].repo} != state/project.json repo ${projectDoc.repo}`)
    }
    if (byRepo.length === 0 && top.length === 0) warnings.push('no local registry entry for this project (state/project.json is authoritative)')
  }
  return { ok: errors.length === 0, errors, warnings }
}
