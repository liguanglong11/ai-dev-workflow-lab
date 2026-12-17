import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { messageOf, slugify } from './lib/util.js'
import { readLatest } from './lib/handoff.js'
import { publishRound } from './lib/publish.js'
import { addProjects, describeProjects, resolveProject, validateWorkspaceMapping } from './lib/registry.js'
import { createProjectRepository, findGitHubToken } from './lib/github.js'
import {
  contextRevision, initializeMemory, loadCurrent, loadDecisions, loadPlan, loadProject, readRoundDoc, updateMemory, validateMemory,
} from './lib/memory.js'
import { buildRound, filterEvidenceEntries, getEvidence, readEvidenceIndex, readRoundReport, renderL1, searchEvidenceContent } from './lib/reports.js'
import { buildPreflight } from './lib/preflight.js'
import { buildInbox } from './lib/inbox.js'
import { startReviewRound } from './lib/round-start.js'
import { confirmRoundReviewByHuman, latestRound, receiveRoundReview, repairPendingReviewFindings, recordHumanAcceptance, updateFindingStatus, validateRounds, hasStatus, verifyHumanCommandInvocation } from './lib/rounds.js'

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
  const contextSeen = new Map()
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

  const cwdFor = (a, exec) => (a && typeof a.workspace === 'string' && a.workspace.trim() ? resolve(a.workspace) : cwdOf(exec))

  const projectFor = (cwd, requested = null) => {
    const project = resolveProject(cwd, requested)
    if (!project) throw new Error('No project is registered for this workspace. Use workbench_project_add first.')
    return project
  }

  const sessionKeyOf = (exec) => exec?.agent?.id ?? exec?.agent?.session?.id ?? 'anonymous'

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
          return jsonSafe(statusSummary(cwdFor(a, exec), a.project))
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
        'Build the Round Record and the L1/L2/L3 reports for this fixed-commit delivery: state/rounds/<round>.json, handoff/rounds/<round>/{L1,L2,L3.json}, and an evidence index. Does NOT publish and does not set HARNESS_REPORTED. Refuses to rebind an existing round to another commit. mode=assessment allows a report-only round with no code changes.',
      parameters: {
        type: 'object',
        properties: {
          round: { type: 'string', description: 'Round id, e.g. AI-DOS-20261217-03' },
          question: { type: 'string', description: 'What ChatGPT should review / answer' },
          commit: { type: 'string', description: 'Full delivery commit SHA; default: HEAD' },
          base: { type: 'string', description: 'Base commit; default: merge-base with main (assessment defaults to commit)' },
          files: { type: 'array', items: { type: 'string' }, description: 'Changed files; default: git diff from base to commit' },
          checks: { type: 'string', description: 'Tests / validation summary, stored as evidence' },
          mode: { type: 'string', enum: ['delivery', 'assessment'] },
          objective: { type: 'string' },
          completed: { type: 'array', items: { type: 'string' } },
          incomplete: { type: 'array', items: { type: 'string' } },
          implementation: { type: 'string', description: 'Core implementation summary for L2' },
          knownIssues: { type: 'array', items: { type: 'string' } },
          verificationLimits: { type: 'array', items: { type: 'string' } },
          relation: { type: 'string', description: 'Relation to plan, architecture and prior decisions' },
          planChanges: { type: 'array', items: { type: 'string' } },
          taskId: { type: 'string' },
          taskText: { type: 'string', description: 'Original task text (saved with hash in state/tasks/)' },
          fileReasons: { type: 'object', additionalProperties: { type: 'string' } },
          extraEvidence: { type: 'array', items: { type: 'object' } },
          project: { type: 'string' },
          workspace: { type: 'string', description: 'Optional workspace directory override (validation)' },
        },
        required: ['round'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const project = projectFor(cwd, a.project)
          const result = buildRound({
            cwd, project,
            round: a.round, mode: a.mode || 'delivery', question: a.question || '',
            commit: a.commit || null, base: a.base || null, files: a.files || null,
            checks: a.checks || '', objective: a.objective || '',
            completed: a.completed || [], incomplete: a.incomplete || [],
            implementation: a.implementation || '', knownIssues: a.knownIssues || [],
            verificationLimits: a.verificationLimits || [], relation: a.relation || '',
            planChanges: a.planChanges || [], taskId: a.taskId || a.round,
            taskText: a.taskText || null, fileReasons: a.fileReasons || {},
            extraEvidence: a.extraEvidence || [],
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
        'Publish the built handoff/ round folder to the repository’s dedicated handoff branch through the GitHub API (never main), verify every uploaded file by SHA-256, record the immutable publication and only then append HARNESS_REPORTED. External GitHub write; set dryRun:true to preview only.',
      parameters: {
        type: 'object',
        properties: {
          project: { type: 'string' },
          round: { type: 'string', description: 'Default: latest round in state/rounds/' },
          dryRun: { type: 'boolean' },
          workspace: { type: 'string' },
        },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const project = projectFor(cwd, a.project)
          const r = a.round || latestRound(cwd)?.round
          if (!r) throw new Error('No round found. Run workbench_handoff_build first.')
          const result = await publishRound({ cwd, project, round: r, dryRun: a.dryRun === true })
          return jsonSafe(result)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_handoff_receive',
      description:
        'Save a ChatGPT review text as PENDING Human confirmation for a round. REQUIRES reviewed_commit equal to the round delivery commit; rejects old commits. Stores raw review text with SHA-256 (never silently overwrites) and appends unique findings, but does NOT set CHATGPT_REVIEWED. A Human must run /workbench confirm-review <round> <review-id>; the agent cannot confirm. Serialize review intake through one Harness writer; do not call concurrently for the same workspace. reviewer is descriptive metadata only, never an identity credential. Local only.',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'The full ChatGPT review reply' },
          round: { type: 'string', description: 'Round id; default: latest round' },
          reviewed_commit: { type: 'string', description: 'Delivery commit the review applies to (must equal round commit)' },
          source: { type: 'string', description: 'Review source label; default: ChatGPT review text supplied by Human' },
          reviewer: { type: 'string', description: 'Optional descriptive reviewer/role label only; NOT an authentication credential and cannot authorize any state transition.' },
          workspace: { type: 'string' },
        },
        required: ['text', 'reviewed_commit'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const round = a.round || latestRound(cwd)?.round
          if (!round) throw new Error('No round found. Run workbench_handoff_build first.')
          const result = receiveRoundReview({
            cwd, round, text: a.text, reviewedCommit: a.reviewed_commit,
            source: a.source || 'ChatGPT review text submitted via workbench_handoff_receive',
            reviewer: a.reviewer ?? null,
          })
          // keep the latest pointer's small summary field the UI reads
          try {
            const latest = readLatest(cwd)
            const record = readRoundDoc(cwd, round)
            if (latest && latest.round === round && record) {
              latest.review = { received_at: record.reviews?.at(-1)?.received_at ?? new Date().toISOString(), verdict: record.reviews?.at(-1)?.verdict ?? null, findings: record.reviews?.at(-1)?.finding_ids?.length ?? 0, status: record.reviews?.at(-1)?.status ?? null }
              writeLatestCompat(cwd, latest)
            }
          } catch { /* compatibility summary is optional */ }
          return jsonSafe(result)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_context',
      description:
        'Start a new task with the compact L1 Project Management Snapshot and context revision. Repeated calls with the same revision in the same Session return only "unchanged" (use force:true to override). Does not load all history or evidence.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' },
          project: { type: 'string' },
          force: { type: 'boolean' },
        },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const memCheck = validateMemory(cwd)
          if (!memCheck.ok) throw new Error(`memory invalid: ${memCheck.errors.join('; ')}`)
          const roundCheck = validateRounds(cwd)
          if (!roundCheck.ok) throw new Error(`round records invalid: ${roundCheck.errors.join('; ')}`)
          const revision = contextRevision(cwd)
          const sessionKey = sessionKeyOf(exec)
          if (!a.force && contextSeen.get(sessionKey) === revision) {
            return jsonSafe({
              ok: true, unchanged: true, revision: revision,
              text: `Context revision ${revision.slice(0, 16)} is unchanged since this Session last read it. Do not reload the full L1 snapshot.`,
            })
          }
          const projectDoc = loadProject(cwd)
          const plan = loadPlan(cwd)
          const current = loadCurrent(cwd)
          const decisions = loadDecisions(cwd)
          const round = latestRound(cwd)
          const text = `${renderL1({ project: projectDoc, plan, current, decisions, round })}\n\n_Context revision: ${revision}_\n`
          contextSeen.set(sessionKey, revision)
          return jsonSafe({
            ok: true, unchanged: false, revision,
            project: { id: projectDoc.id, name: projectDoc.name, repo: projectDoc.repo },
            latest_round: round?.round ?? null,
            latest_status: round?.status_history?.at(-1)?.status ?? null,
            context_markdown: text,
            text,
          })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_memory_validate',
      description:
        'Validate the state memory (project/plan/current/decisions/findings), all round records, report hashes, status transitions, evidence references and workspace mapping. Returns ok=false with concrete errors; fail closed.',
      parameters: { type: 'object', properties: { workspace: { type: 'string' }, preflight: { type: 'boolean', description: 'Optional read-only readiness diagnostics (git, AGENTS.md, handoff sizes, pending reviews, token availability, forbidden workbench tools). Default output is unchanged.' } }, additionalProperties: false },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const m = validateMemory(cwd)
          const r = validateRounds(cwd)
          let mapping = { ok: true, errors: [], warnings: [] }
          try { mapping = validateWorkspaceMapping(cwd, loadProject(cwd)) } catch (error) { mapping = { ok: false, errors: [messageOf(error)], warnings: [] } }
          const errors = [...m.errors, ...r.errors, ...mapping.errors]
          const warnings = [...m.warnings, ...r.warnings, ...mapping.warnings]
          const payload = {
            ok: errors.length === 0,
            errorCount: errors.length,
            errors: errors.slice(0, 100),
            warnings: warnings.slice(0, 100),
            revisions: m.revisions ?? null,
            context_revision: m.context_revision ?? null,
            text: errors.length ? `Memory validation FAILED (${errors.length}):\n` + errors.slice(0, 30).map((e) => `- ${e}`).join('\n') : `Memory validation PASSED (${warnings.length} warnings). revision=${m.context_revision?.slice(0, 16)}`,
          }
          if (a.preflight === true) {
            const p = buildPreflight(cwd, { toolNames: tools.map((t) => t.name) })
            payload.preflight = p
            payload.ok = errors.length === 0 && p.ok
            payload.errorCount = errors.length + p.errors.length
            payload.errors = [...errors, ...p.errors].slice(0, 100)
            payload.warnings = [...warnings, ...p.warnings].slice(0, 100)
            const warningLines = p.warnings.length
              ? `\nAdvisory warnings:\n${p.warnings.slice(0, 20).map((w) => `- ${w}`).join('\n')}`
              : ''
            payload.text += (p.ok
              ? `\nPreflight PASSED (${p.warnings.length} warnings: git=${p.checks.git?.branch ?? 'n/a'} [${p.checks.git?.status ?? 'unknown'}], AGENTS=${p.checks.agents?.bytes ?? 'missing'} B, handoff=${p.checks.handoff?.files ?? 0} files, pending_reviews=${p.checks.rounds?.pendingReviewCount ?? 0}).`
              : `\nPreflight FAILED: ${p.errors.join('; ')}`) + warningLines
          }
          return jsonSafe(payload)
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_memory_update',
      description:
        'Update the actual-state or plan snapshot with a revision check and required source. target="current" changes actual progress only; target="plan" changes intent only (never write actual results into plan). Decisions cannot be edited here. Returns a new revision; stale expected_revision is rejected.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' },
          target: { type: 'string', enum: ['plan', 'current'] },
          expected_revision: { type: 'number' },
          patch: { type: 'object' },
          source: { type: 'string', description: 'Where this change comes from (message, review, evidence, ...)' },
          evidence_refs: { type: 'array', items: { type: 'string' } },
        },
        required: ['target', 'expected_revision', 'patch', 'source'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const result = updateMemory({ cwd, target: a.target, expectedRevision: a.expected_revision, patch: a.patch, source: a.source, evidenceRefs: a.evidence_refs || [] })
          return jsonSafe({ ...result, text: `Updated state/${a.target}.json to revision ${result.revision}.` })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_memory_init',
      description:
        'Initialize Project Memory (state/project.json, plan.json, current.json, decisions.jsonl, findings.jsonl) for a new project. Fails closed if memory already exists. Optional phases/milestones/tasks objects define the plan. Registers the workspace in local registry when requested.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' },
          id: { type: 'string' }, name: { type: 'string' }, repo: { type: 'string' },
          default_branch: { type: 'string' }, description: { type: 'string' }, objective: { type: 'string' },
          phases: { type: 'array', items: { type: 'object' } },
          milestones: { type: 'array', items: { type: 'object' } },
          tasks: { type: 'array', items: { type: 'object' } },
          decisions: { type: 'array', items: { type: 'object' } },
          register: { type: 'boolean', description: 'Also add this workspace to the local project index (default true)' },
        },
        required: ['name', 'repo'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const id = a.id || slugify(a.name, 'project').toLowerCase()
          initializeMemory({
            cwd, id, name: a.name, repo: a.repo, defaultBranch: a.default_branch || 'main',
            description: a.description || '', objective: a.objective || '',
            phases: a.phases, milestones: a.milestones, tasks: a.tasks, decisions: a.decisions,
          })
          if (a.register !== false) {
            addProjects([{ id, name: a.name, repo: a.repo, localPath: cwd, statePath: 'state/current.json', defaultBranch: a.default_branch || 'main' }])
          }
          const v = validateMemory(cwd)
          return jsonSafe({ ok: v.ok, id, revision: contextRevision(cwd), text: `Initialized project memory for ${a.name} (${id}) → ${a.repo}. ${v.ok ? 'Validated.' : v.errors.join('; ')}` })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_report',
      description: 'Read one report layer for a round: L1 (Project Management Snapshot), L2 (Delivery & Review Report), or L3 (Evidence Index JSON). Defaults to latest round and L1. Verifies the report SHA-256 against the Round Record.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' },
          round: { type: 'string' },
          layer: { type: 'string', enum: ['L1', 'L2', 'L3'] },
        },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const round = a.round || latestRound(cwd)?.round
          if (!round) throw new Error('No round found. Run workbench_handoff_build first.')
          const r = readRoundReport(cwd, round, a.layer || 'L1')
          return jsonSafe({ ...r, text: r.text })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_evidence_index',
      description: 'Return the L3 Evidence Index for a round: ids, kinds, titles, sizes and SHA-256 only (not content). Defaults to latest round. Optional query/kind are metadata-only filters (never read entry payloads); content:true with query searches payloads read-only and returns bounded snippets. No-filter output is unchanged. Use workbench_evidence_get for one entry.',
      parameters: {
        type: 'object',
        properties: { workspace: { type: 'string' }, round: { type: 'string' }, query: { type: 'string', description: 'Optional case-insensitive metadata filter over id, kind, title and file/path; with content:true, search evidence payloads.' }, kind: { type: 'string', description: 'Optional exact evidence kind filter, e.g. diff, file, text, checks.' }, content: { type: 'boolean', description: 'When true and query is set, search evidence content read-only and return bounded snippets instead of metadata matches.' } },
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const round = a.round || latestRound(cwd)?.round
          if (!round) throw new Error('No round found. Run workbench_handoff_build first.')
          const r = readEvidenceIndex(cwd, round)
          if (a.content === true) {
            return jsonSafe({ ...searchEvidenceContent(cwd, round, { query: a.query ?? '', kind: a.kind ?? '', maxHits: 20 }), contentSearch: true })
          }
          const all = r.index.entries
          const filtered = Boolean((typeof a.query === 'string' && a.query.trim()) || (typeof a.kind === 'string' && a.kind.trim()))
          const matched = filterEvidenceEntries(all, { query: a.query ?? '', kind: a.kind ?? '' })
          const entries = matched.map((e) => ({ id: e.id, kind: e.kind, title: e.title, file: e.file ?? null, bytes: e.bytes ?? null, lines: e.lines ?? null, sha256: e.sha256 ?? null }))
          return jsonSafe({
            ok: true, round, commit: r.record.commit, count: entries.length, total: all.length, filtered, entries,
            text: `${entries.map((e) => `${e.id} ${e.kind} ${e.title}${e.bytes != null ? ` (${e.bytes} B)` : ''}`).join('\n')}\n${filtered ? `${entries.length} of ${all.length} evidence entries matched — metadata filter only.` : `${all.length} evidence entries — use workbench_evidence_get(round,id) to read one.`}`,
          })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_evidence_get',
      description: 'Read ONE evidence entry by id for a round on demand. Returns its text (bounded by maxBytes) and verifies bytes; does not dump the whole evidence index or all files.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' }, round: { type: 'string' }, id: { type: 'string' },
          maxBytes: { type: 'number', description: 'Default 50000' },
        },
        required: ['id'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const round = a.round || latestRound(cwd)?.round
          if (!round) throw new Error('No round found. Run workbench_handoff_build first.')
          const e = getEvidence(cwd, round, a.id, { maxBytes: Number.isFinite(a.maxBytes) ? a.maxBytes : 50000 })
          return jsonSafe({ ...e, text: e.content })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_finding_update',
      description: 'Update one finding’s lifecycle state. Closing a finding requires closure evidence. Does not change round status and never records HUMAN_ACCEPTED.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' }, id: { type: 'string' },
          status: { type: 'string', enum: ['open', 'addressed', 'closed', 'withdrawn', 'accepted'] },
          evidence_refs: { type: 'array', items: { type: 'string' } },
          note: { type: 'string' },
        },
        required: ['id', 'status'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const r = updateFindingStatus({ cwd, id: a.id, status: a.status, evidenceRefs: a.evidence_refs || [], note: a.note || '' })
          return jsonSafe({ ok: r.ok, finding: r.finding, text: r.text })
        } catch (error) {
          return errorResult(error)
        }
      },
    }),
    defineTool({
      name: 'workbench_review_repair',
      description: 'Repair only the finding links of a pending review after a parser fix: re-read its unchanged original text by hash, add verified missing findings, and append a repair history. Never edits review text, verdict, review status, round status, or Human acceptance.',
      parameters: {
        type: 'object',
        properties: {
          workspace: { type: 'string' },
          round: { type: 'string' },
          review_id: { type: 'string' },
          expected_text_sha256: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['round', 'review_id', 'expected_text_sha256'],
        additionalProperties: false,
      },
      async execute(args, exec) {
        const a = asObject(args)
        try {
          const cwd = cwdFor(a, exec)
          const r = repairPendingReviewFindings({
            cwd, round: a.round, reviewId: a.review_id,
            expectedTextSha256: a.expected_text_sha256, reason: a.reason || '',
          })
          return jsonSafe({ ok: r.ok, changed: r.changed, round: r.round, review: r.review, matched: r.matched, added: r.added, text: r.text })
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
          description: 'Show Project Workbench status. Human-only: confirm-review <round> <review-id> confirms a pending ChatGPT review; accept <round> <commit> [note] records Human acceptance; inbox lists pending review across registered projects; round-start <round> <review-branch> creates a local review branch; search <query> searches latest-round evidence content (read-only).',
          input: { hint: 'empty=status | list | inbox | search <query> | round-start <round> <review-branch> | confirm-review <round> <review-id> | accept <round> <commit> [note]' },
          handler: async (invocation) => {
            const cwd = cwdOf(invocation?.agent)
            const raw = String(invocation?.rawInput ?? '').trim()
            try {
              if (raw.startsWith('confirm-review ')) {
                const [round, reviewId] = raw.slice('confirm-review '.length).split(/\s+/)
                if (!round || !reviewId) return { kind: 'error', text: 'Usage: /workbench confirm-review <round> <review-id>' }
                // The invocation carries commandId, but no `source`. Read the
                // matching DSH command/run event from the invoking Session and
                // require its source.kind === 'user' before granting the
                // CHATGPT_REVIEWED transition.
                const humanCommandAttestation = await verifyHumanCommandInvocation(invocation)
                const hit = confirmRoundReviewByHuman({
                  cwd, round, reviewId,
                  source: '/workbench confirm-review ' + round + ' ' + reviewId,
                  humanCommandAttestation,
                })
                return { kind: 'success', text: hit.text }
              }
              if (raw.startsWith('accept ')) {
                const [round, commit, ...rest] = raw.slice('accept '.length).split(/\s+/)
                if (!round || !commit) return { kind: 'error', text: 'Usage: /workbench accept <round> <commit> [note]' }
                const hit = recordHumanAcceptance({ cwd, round, commit, source: '/workbench accept ' + round + ' ' + commit, note: rest.join(' ') })
                return { kind: 'success', text: hit.text + ' This is a Human acceptance only — it does not authorize merge/landing.' }
              }
              if (raw === 'inbox') {
                return { kind: 'success', text: buildInbox(describeProjects()).text }
              }
              if (raw.startsWith('round-start ')) {
                const [round, branch] = raw.slice('round-start '.length).trim().split(/\s+/)
                if (!round || !branch) return { kind: 'error', text: 'Usage: /workbench round-start <round> <review-branch>' }
                const started = startReviewRound({ cwd, round, branch })
                return { kind: 'success', text: started.text }
              }
              if (raw === 'search' || raw === 'round-start') {
                return { kind: 'error', text: raw === 'search' ? 'Usage: /workbench search <query>' : 'Usage: /workbench round-start <round> <review-branch>' }
              }
              if (raw.startsWith('search ')) {
                const query = raw.slice('search '.length).trim()
                if (!query) return { kind: 'error', text: 'Usage: /workbench search <query>' }
                const round = latestRound(cwd)?.round
                if (!round) return { kind: 'error', text: 'No round found. Run workbench_handoff_build first.' }
                return { kind: 'success', text: searchEvidenceContent(cwd, round, { query, maxHits: 10 }).text }
              }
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
          const latestRec = latest ? latestRound(cwd) : null
          if (latest && latestRec && latestRec.round === latest.round) {
            const lastReview = latestRec.reviews?.[latestRec.reviews.length - 1]
            latest.review = lastReview ? { received_at: lastReview.received_at, verdict: lastReview.verdict, findings: lastReview.finding_ids?.length ?? 0 } : null
            if (latestRec.publication) latest.publication = latestRec.publication
          }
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
          const saved = receiveRoundReview({ cwd, round: body.round || null, text: String(body.text), reviewedCommit: body.reviewed_commit })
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

function writeLatestCompat(cwd, latest) {
  writeFileSync(join(cwd, 'handoff', 'latest.json'), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
}
