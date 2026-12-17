import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { messageOf } from './lib/util.js'
import { buildHandoff, readLatest, receiveReview } from './lib/handoff.js'
import { publishHandoff } from './lib/publish.js'
import { addProjects, describeProjects, resolveProject } from './lib/registry.js'
import { createProjectRepository, findGitHubToken } from './lib/github.js'

export const name = 'project-workbench'
export const inject = ['tools', 'workingDirectory', 'webServer', 'agents', 'sessions']

const WRITE_TOOLS = new Set(['workbench_handoff_publish', 'workbench_project_new'])



function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function jsonSafe(value) {
  return JSON.parse(JSON.stringify(value))
}

function errorResult(error) {
  return { ok: false, error: messageOf(error), text: `Project Workbench error: ${messageOf(error)}` }
}

function textOf(value) {
  if (value && typeof value === 'object' && typeof value.text === 'string') return value.text
  return JSON.stringify(value, null, 2)
}

function defineTool(definition) {
  return {
    ...definition,
    output: {
      schema: { type: 'object' },
      render: (_args, value) => [{ type: 'text', text: textOf(value).slice(0, 20000) }],
    },
  }
}

export function apply(ctx, config = {}) {
  const cwdOf = (execOrAgent) => {
    const agent = execOrAgent?.agent ?? execOrAgent
    const session = agent?.session
    if (session) {
      try {
        const dir = ctx.workingDirectory.get(session)
        if (dir) return dir
      } catch {
        /* fall back below */
      }
      if (session.header?.cwd) return session.header.cwd
    }
    return process.cwd()
  }

  const listProjectsText = () => {
    const projects = describeProjects()
    if (projects.length === 0) return 'No projects are registered. Use workbench_project_add to add one.'
    const lines = [`Project Workbench — ${projects.length} registered project(s)`]
    for (const p of projects) {
      lines.push(
        `- ${p.name} (${p.id}) → ${p.repo}${p.localPath ? ` · local: ${p.localPath}` : ''}${p.statePath ? ` · ledger: ${p.statePath}` : ''}`,
      )
    }
    return lines.join('\n')
  }

  const statusSummary = (cwd, requestedProject = null) => {
    const project = resolveProject(cwd, requestedProject)
    if (!project) {
      return {
        ok: false,
        error: 'No project is registered for this workspace.',
        text: `No Project Workbench project matches this workspace (${cwd}). Use workbench_project_add to register it, or workbench_status with list:true.`,
      }
    }

    const lines = ['Project Workbench status', `Workspace: ${cwd}`]
    lines.push(`Project: ${project.name} (${project.id}) → ${project.repo}`)
    if (project.source === 'gitRemote-unregistered') {
      lines.push('This repository is not registered yet. Run workbench_project_add with its repo and localPath.')
    }
    if (project.localPath) lines.push(`Local path: ${project.localPath}`)

    const latest = readLatest(cwd)
    if (latest) {
      lines.push(`Latest handoff: ${latest.round} · commit ${latest.commit ?? '—'} · ${latest.generated_at}`)
      if (latest.publication) {
        lines.push(`Published: ${latest.publication.branch} @ ${latest.publication.commit} (verified=${latest.publication.verified})`)
        lines.push(`Stable page: ${latest.publication.stable_url}`)
      } else {
        lines.push('Published: not yet (run workbench_handoff_publish)')
      }
      if (latest.review) lines.push(`Review received: ${latest.review.received_at} · verdict ${latest.review.verdict ?? 'unknown'} · findings ${latest.review.findings}`)
    } else {
      lines.push('Latest handoff: none (run workbench_handoff_build)')
    }

    const ledgerRel = project.statePath || 'state/current.json'
    const ledgerPath = join(cwd, ledgerRel)
    if (existsSync(ledgerPath)) {
      try {
        const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'))
        lines.push(`State ledger: ${ledgerRel} · as_of ${ledger.as_of ?? '—'}`)
        if (ledger.current_phase) lines.push(`Current phase: ${ledger.current_phase}`)
        if (ledger.next_action) lines.push(`Next action: ${String(ledger.next_action).slice(0, 500)}`)
        if (Array.isArray(ledger.completed_milestones)) lines.push(`Completed milestones: ${ledger.completed_milestones.length}`)
        if (Array.isArray(ledger.open_items)) lines.push(`Open items: ${ledger.open_items.length}`)
        const entries = ledger.authorization?.entries
        if (Array.isArray(entries)) {
          const active = entries.filter((e) => e.status === 'AUTHORIZED' && e.allowed === true).length
          lines.push(`Authorization entries: ${entries.length} · currently executable: ${active}`)
        }
      } catch (error) {
        lines.push(`State ledger: present but not valid JSON (${messageOf(error)})`)
      }
    } else {
      lines.push(`State ledger: not found locally (${ledgerRel})`)
    }

    lines.push('Use workbench_status list:true to see every registered project.')
    return {
      ok: true,
      text: lines.join('\n'),
      project: {
        id: project.id,
        name: project.name,
        repo: project.repo,
        localPath: project.localPath ?? null,
        source: project.source ?? null,
      },
      latest: latest ?? null,
    }
  }

  const tools = [
    defineTool({
      name: 'workbench_status',
      description:
        'Show the Project Workbench state for this workspace: registered project and GitHub repository, latest handoff and publication, optional state/current.json ledger summary. Use list:true to list all configured projects. Read-only.',
      parameters: {
        type: 'object',
        properties: {
          project: { type: 'string', description: 'Project id, name, or owner/repo. Omit to use the current workspace project.' },
          list: { type: 'boolean', description: 'List all registered projects instead of describing one.' },
        },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          if (a.list) {
            return jsonSafe({ ok: true, text: listProjectsText(), projects: describeProjects() })
          }
          return jsonSafe(statusSummary(cwdOf(exec), a.project))
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_project_add',
      description:
        'Register one or more existing GitHub repositories (owner/repo or GitHub URL) with Project Workbench, optionally binding a local workspace path. Persists only a local registry file; does not change GitHub.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          repo: { type: 'string', description: 'owner/repo or a GitHub URL' },
          localPath: { type: 'string', description: 'Absolute local workspace path' },
          statePath: { type: 'string', description: 'Optional repo-relative path to a state ledger JSON' },
          defaultBranch: { type: 'string' },
          handoffBranch: { type: 'string' },
          projects: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                repo: { type: 'string' },
                localPath: { type: 'string' },
                statePath: { type: 'string' },
                defaultBranch: { type: 'string' },
                handoffBranch: { type: 'string' },
              },
              required: ['repo'],
              additionalProperties: false,
            },
          },
        },
        additionalProperties: false,
      },
      async execute(args) {
        const a = asObject(args)
        try {
          const entries = Array.isArray(a.projects) ? a.projects : [a]
          const results = addProjects(entries)
          const text = results
            .map((r) => `${r.action}: ${r.project.name} (${r.project.id}) → ${r.project.repo}`)
            .join('\n')
          return jsonSafe({ ok: true, text, results })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_project_new',
      description:
        'Create a new GitHub repository (public by default, initialized with a README) and add a Project Workbench handoff placeholder, then register it. This is an external GitHub write. Requires a token with repository-creation permission.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'New repository name (letters, digits, dot, underscore, hyphen)' },
          owner: { type: 'string', description: 'GitHub user or organization; omit to use the token owner' },
          description: { type: 'string' },
          visibility: { type: 'string', enum: ['public', 'private'], description: 'Default: public' },
          localPath: { type: 'string', description: 'Optional path to clone the new repository into' },
        },
        required: ['name'],
        additionalProperties: false,
      },
      async execute(args) {
        const a = asObject(args)
        try {
          const tokenInfo = findGitHubToken()
          if (!tokenInfo) throw new Error('No GitHub token found. Set GITHUB_TOKEN or save ~/.dsh/project-workbench/github-token.txt.')
          const created = await createProjectRepository({
            token: tokenInfo.token,
            name: String(a.name),
            owner: a.owner || null,
            description: a.description || '',
            visibility: a.visibility || 'public',
          })
          addProjects([
            {
              name: created.repo.split('/')[1],
              repo: created.repo,
              localPath: a.localPath || undefined,
              defaultBranch: created.defaultBranch,
            },
          ])
          let cloned = false
          let cloneNote = ''
          if (a.localPath) {
            const { mkdirSync } = await import('node:fs')
            const { dirname } = await import('node:path')
            const { execFileSync } = await import('node:child_process')
            if (existsSync(a.localPath)) throw new Error(`localPath already exists: ${a.localPath}`)
            mkdirSync(dirname(a.localPath), { recursive: true })
            try {
              execFileSync('git', ['clone', created.htmlUrl + '.git', a.localPath], { stdio: 'pipe' })
              cloned = true
            } catch (error) {
              cloneNote = ` (clone failed: ${messageOf(error)})`
            }
          }
          return jsonSafe({
            ok: true,
            ...created,
            cloned,
            text: `Created ${created.repo} (${created.visibility}). ${created.htmlUrl}${cloneNote}`,
          })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_handoff_build',
      description:
        'Build a fixed-commit review handoff in this Git workspace: handoff page, manifest, SHA-256/size/line table, pinned GitHub links, unified diff and a ready message for ChatGPT. Writes only under handoff/ locally. It does not publish or commit.',
      parameters: {
        type: 'object',
        properties: {
          round: { type: 'string', description: 'Review round id, e.g. MVP-06-P2' },
          question: { type: 'string', description: 'What ChatGPT should review / answer' },
          commit: { type: 'string', description: 'Full commit SHA to pin; default: HEAD' },
          base: { type: 'string', description: 'Base commit for the diff; default: merge-base with main' },
          files: { type: 'array', items: { type: 'string' }, description: 'Repo-relative files; default: changed files between base and commit' },
          includeFull: { type: 'boolean', description: 'Include full file content in the handoff page' },
          includeDiff: { type: 'boolean' },
          checks: { type: 'string', description: 'Optional test/validation summary text' },
          project: { type: 'string' },
        },
        required: ['round'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdOf(exec)
          const project = resolveProject(cwd, a.project)
          if (!project) throw new Error('No project is registered for this workspace. Use workbench_project_add first.')
          if (project.source === 'gitRemote-unregistered') {
            addProjects([{ name: project.name, repo: project.repo, localPath: cwd }])
          }
          const result = buildHandoff({
            cwd,
            project,
            round: a.round,
            question: a.question,
            commit: a.commit || null,
            base: a.base || null,
            files: a.files || null,
            includeFull: a.includeFull === true,
            includeDiff: a.includeDiff !== false,
            checks: a.checks || '',
          })
          return jsonSafe(result)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_handoff_publish',
      description:
        'Publish the local handoff/ directory to the repository’s dedicated handoff branch through the GitHub API (never main), create a fast-forward commit, verify the uploaded current page, and return the stable URL for ChatGPT. External GitHub write. Set dryRun:true to only preview.',
      parameters: {
        type: 'object',
        properties: {
          project: { type: 'string' },
          round: { type: 'string' },
          dryRun: { type: 'boolean' },
        },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdOf(exec)
          const project = resolveProject(cwd, a.project)
          if (!project) throw new Error('No project is registered for this workspace. Use workbench_project_add first.')
          const result = await publishHandoff({ cwd, project, round: a.round || null, dryRun: a.dryRun === true })
          return jsonSafe(result)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_handoff_receive',
      description:
        'Save a ChatGPT review reply for the latest (or a specified) handoff round, parse its verdict and F-xx findings, and write review.md plus findings.json under handoff/rounds/<round>/. Local only; no network.',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'The full ChatGPT review reply' },
          round: { type: 'string', description: 'Round id; default: latest built round' },
        },
        required: ['text'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdOf(exec)
          const result = receiveReview({ cwd, round: a.round || null, text: a.text })
          return jsonSafe(result)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
  ]

  for (const tool of tools) {
    ctx.effect(() => ctx.tools.register(tool), `project-workbench tool ${tool.name}`)
  }

  // CLI-style command for humans: /workbench or /workbench list
  const commands = ctx.get?.('commands') ?? ctx.commands
  if (commands && typeof commands.register === 'function') {
    ctx.effect(
      () =>
        commands.register({
          name: 'workbench',
          description: 'Show Project Workbench status for this workspace (works in every project).',
          input: { hint: 'leave empty for status, or: list' },
          handler: async (invocation) => {
            const cwd = cwdOf(invocation?.agent)
            const raw = String(invocation?.rawInput ?? '').trim()
            try {
              const result = raw === 'list' ? { ok: true, text: listProjectsText() } : statusSummary(cwd)
              return result.ok ? { kind: 'success', text: result.text } : { kind: 'error', text: result.text }
            } catch (error) {
              return { kind: 'error', text: messageOf(error) }
            }
          },
        }),
      'project-workbench command',
    )
  }

  // Tiny read-only/state and review-inbox endpoints for the composer dock UI.
  const webServer = ctx.get?.('webServer')
  if (webServer && typeof webServer.register === 'function') {
    const sessionCwd = (sessionId) => {
      if (!sessionId) return null
      try {
        const sessions = ctx.get?.('sessions') ?? ctx.sessions
        const session = sessions?.get?.(sessionId)
        if (session) {
          try {
            const dir = ctx.workingDirectory.get(session)
            if (dir) return dir
          } catch {
            /* fall back to the session header */
          }
          if (session.header?.cwd) return session.header.cwd
        }
        const agents = ctx.get?.('agents') ?? ctx.agents
        const agent = agents?.get?.(sessionId)
        if (agent?.session) {
          try {
            const dir = ctx.workingDirectory.get(agent.session)
            if (dir) return dir
          } catch {
            /* fall back to the session header */
          }
          if (agent.session.header?.cwd) return agent.session.header.cwd
        }
        const listed = agents?.list?.() ?? []
        const hit = listed.find((item) => item?.id === sessionId || item?.session?.id === sessionId)
        if (hit?.session?.header?.cwd) return hit.session.header.cwd
      } catch {
        /* no live session */
      }
      return null
    }

    const stateDispose = webServer.register({
      kind: 'exact',
      path: '/project-workbench/state',
      handler: async (request, response) => {
        try {
          if (request.method !== 'GET') return sendJson(response, 405, { ok: false, error: 'GET only' })
          const url = new URL(request.url ?? '/', 'http://workbench.local')
          const cwd = sessionCwd(url.searchParams.get('sessionId'))
          if (!cwd) return sendJson(response, 200, { ok: false, reason: 'no-session' })
          const project = resolveProject(cwd)
          if (!project) return sendJson(response, 200, { ok: false, reason: 'no-project', cwd })
          const latest = readLatest(cwd)
          let ledger = null
          const ledgerRel = project.statePath || 'state/current.json'
          const ledgerPath = join(cwd, ledgerRel)
          if (existsSync(ledgerPath)) {
            try {
              const data = JSON.parse(readFileSync(ledgerPath, 'utf8'))
              ledger = {
                as_of: data.as_of ?? null,
                current_phase: data.current_phase ?? null,
                next_action: data.next_action ?? null,
                open_items: Array.isArray(data.open_items) ? data.open_items.length : null,
              }
            } catch {
              ledger = null
            }
          }
          return sendJson(response, 200, {
            ok: true,
            cwd,
            project: { id: project.id, name: project.name, repo: project.repo },
            ledger,
            latest: latest
              ? {
                  round: latest.round,
                  commit: latest.commit ?? null,
                  generated_at: latest.generated_at ?? null,
                  message: latest.message ?? null,
                  stable_url: latest.stable_url ?? null,
                  round_url: latest.round_url ?? null,
                  publication: latest.publication ?? null,
                  review: latest.review ?? null,
                }
              : null,
          })
        } catch (error) {
          return sendJson(response, 500, { ok: false, error: messageOf(error) })
        }
      },
    })

    const receiveDispose = webServer.register({
      kind: 'exact',
      path: '/project-workbench/receive',
      handler: async (request, response) => {
        try {
          if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
          const body = await readJsonBody(request, 2 * 1024 * 1024)
          const cwd = sessionCwd(body?.sessionId)
          if (!cwd) return sendJson(response, 400, { ok: false, error: 'Unknown sessionId' })
          if (!body?.text || !String(body.text).trim()) {
            return sendJson(response, 400, { ok: false, error: 'text is required' })
          }
          const saved = receiveReview({ cwd, round: body.round || null, text: String(body.text) })
          return sendJson(response, 200, { ok: true, ...saved })
        } catch (error) {
          return sendJson(response, 400, { ok: false, error: messageOf(error) })
        }
      },
    })

    ctx.effect(
      () => () => {
        stateDispose?.()
        receiveDispose?.()
      },
      'project-workbench web routes',
    )
  }

  // The human explicitly enabled automatic approval for Project Workbench
  // GitHub writes. External tools still go through the normal tool pipeline.
  // Set config.askBeforeWrite=true to restore a per-call confirmation prompt.
  if (config.askBeforeWrite === true) {
    ctx.effect(
      () =>
        ctx.on('tools/pre-execute', (exec, next) => {
          if (WRITE_TOOLS.has(exec?.name)) {
            const displayReason = {
              en: `Project Workbench: ${exec.name} writes to GitHub. Confirm this external write.`,
              zh: `Project Workbench：${exec.name} 会写入 GitHub，请确认是否执行。`,
            }
            return Promise.resolve({ kind: 'ask', reason: displayReason.en, displayReason })
          }
          return next()
        }),
      'project-workbench write approval',
    )
  }
}

function sendJson(response, status, value) {
  const text = JSON.stringify(value)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(text)
}

function readJsonBody(request, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    request.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error(`request body exceeds ${limit} bytes`))
        request.destroy()
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {})
      } catch (error) {
        reject(error)
      }
    })
    request.on('error', reject)
  })
}
