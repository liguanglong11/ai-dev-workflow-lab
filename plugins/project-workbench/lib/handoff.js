import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import {
  countLines,
  encodePath,
  isHexCommit,
  normalizeRelPath,
  safeJsonRead,
  sha256,
  slugify,
} from './util.js'
import {
  getChangedFiles,
  getDiff,
  getFileAtCommit,
  getGitInfo,
  getMergeBase,
  gitTry,
} from './git.js'

export const HANDOFF_DIR = 'handoff'

export function latestPointerPath(cwd) {
  return join(cwd, HANDOFF_DIR, 'latest.json')
}

export function readLatest(cwd) {
  return safeJsonRead(latestPointerPath(cwd))
}

export function handoffBranchOf(project) {
  return project.handoffBranch || 'handoff'
}

function verdictToken(value) {
  const s = String(value ?? '')
    .replace(/[*`]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
  const compact = s.replace(/[^A-Z]+/g, ' ').trim()
  if (/^PASS WITH FINDINGS(?:\b|$)/.test(compact)) return 'PASS_WITH_FINDINGS'
  if (/^PASS(?:\b|$)/.test(compact)) return 'PASS'
  if (/^FAIL(?:\b|$)/.test(compact)) return 'FAIL'
  return null
}

function labelLine(line) {
  let s = String(line ?? '').trim()
  if (!s || s.startsWith('>')) return null
  s = s.replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)?/, '')
  s = s.replace(/^#{1,6}\s*/, '')
  s = s.replace(/\*\*|__|`/g, '').trim()
  return s
}

function parseVerdictLabel(line) {
  const s = labelLine(line)
  if (!s) return null
  if (/^(?:previous|prior|old|historical|earlier)\b/i.test(s)) return null
  const m = s.match(/^(?:(?:current|final|overall)\s+)?verdict\b(.*)$/i)
  if (!m) return null
  let rest = m[1].trim()
  if (!rest) return { empty: true }
  if (/^[:：\-–—]/.test(rest)) rest = rest.slice(1).trim()
  else if (!verdictToken(rest)) return null
  if (!rest) return { empty: true }
  return { value: verdictToken(rest), explicit: true }
}

function parseConclusionLabel(line) {
  const s = labelLine(line)
  if (!s) return null
  if (/^(?:previous|prior|old|historical|earlier)\b/i.test(s)) return null
  const m = s.match(/^(?:final\s+(?:decision|conclusion)|overall\s+conclusion)\b(.*)$/i)
  if (!m) return null
  let rest = m[1].trim()
  if (!rest) return { empty: true }
  if (/^[:：\-–—]/.test(rest)) rest = rest.slice(1).trim()
  else if (!verdictToken(rest)) return null
  if (!rest) return { empty: true }
  return { value: verdictToken(rest), explicit: true }
}

function buildIgnoredMask(lines) {
  const ignored = new Array(lines.length).fill(false)
  let inFence = false
  for (let i = 0; i < lines.length; i += 1) {
    const s = lines[i].trim()
    if (/^(?:```|~~~)/.test(s)) {
      ignored[i] = true
      inFence = !inFence
      continue
    }
    if (inFence) { ignored[i] = true; continue }
    if (/^\s*>/.test(lines[i])) ignored[i] = true
  }
  // A section explicitly about a previous review is quoted history, not the
  // current review's verdict or findings list.
  let priorLevel = 0
  for (let i = 0; i < lines.length; i += 1) {
    if (ignored[i]) continue
    const h = lines[i].match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (h) {
      const level = h[1].length
      const text = h[2].replace(/\*\*|`/g, '').trim()
      if (priorLevel && level <= priorLevel) priorLevel = 0
      if (!priorLevel && /(?:previous|prior|historical|earlier|old)\s+(?:review|round)/i.test(text)) priorLevel = level
    }
    if (priorLevel) ignored[i] = true
  }
  return ignored
}

function nextMeaningfulLine(lines, from, ignored) {
  for (let i = from; i < lines.length; i += 1) {
    if (ignored[i]) continue
    const t = lines[i].trim()
    if (!t) continue
    if (/^[-*_]{3,}$/.test(t)) continue
    return i
  }
  return -1
}

function isFindingsTitle(text) {
  const t = String(text).replace(/\*\*|__|`/g, '').replace(/[：:]\s*$/, '').trim()
  if (!t) return false
  if (/^(?:no|not)\s+new\s+findings?\b/i.test(t)) return false
  return /\bfindings?\b/i.test(t)
}

function atxHeading(line) {
  const m = String(line).match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/)
  if (!m) return null
  return { level: m[1].length, text: m[2].replace(/\*\*|`/g, '').trim() }
}

function looksLikePlainHeading(line) {
  const t = line.trim().replace(/\*\*|`/g, '').replace(/[：:]\s*$/, '').trim()
  if (!t || /^[-*+]\s/.test(t) || /^\d+[.)]\s/.test(t)) return false
  if (/[.!?;。]$/.test(t)) return false
  return t.length <= 80 && t.split(/\s+/).length <= 10
}

function isReviewTopLevelPlainHeading(line) {
  if (!looksLikePlainHeading(line)) return false
  // A plain `Findings` section contains item-level subheadings such as
  // "Required correction:" or "Evidence:". Only review-level section names
  // may terminate it; matching every short line silently drops later items.
  const t = line.trim().replace(/\*\*|`/g, '').replace(/[：:]\s*$/, '').trim()
  return /^(?:overall|review|final|confirmed|verification|recommended|recommendation|assessment|summary|conclusion|approved|acceptance|next\s+steps?|remaining|additional|notes?|appendix|risks?|open\s+questions?)\b/i.test(t)
    || /^(?:总体|评审|审查|最终|确认|验证|建议|结论|摘要|总结|后续|剩余|补充|备注|附录|风险|下一步|验收|已确认)/.test(t)
}

function findingEntry(line, { allowNumbered = false } = {}) {
  let t = line.trim()
  if (!t || t.startsWith('>')) return null
  let m = t.match(/^(?:[-*+]\s+)(.*)$/)
  if (m) t = m[1].trim()
  else if (allowNumbered) {
    m = t.match(/^\d+[.)]\s+(.*)$/)
    if (m) t = m[1].trim()
  }
  t = t.replace(/^#{1,6}\s+/, '').replace(/\*\*|`/g, '').trim()
  m = t.match(/^F[-_ ]?(\d{1,3})(?:\s*[\[(]\s*(P[0-2])\s*[\])])?\s*[:：\-–—]\s*(?:([Pp][0-2])\s*[:：\-–—]\s*)?(.+)$/i)
  if (!m) return null
  return { id: `F-${String(Number(m[1])).padStart(2, '0')}`, severity: (m[2] || m[3] || '').toUpperCase() || null }
}

function findingSections(lines, ignored) {
  const sections = []
  for (let i = 0; i < lines.length; i += 1) {
    if (ignored[i]) continue
    const atx = atxHeading(lines[i])
    let start = null
    if (atx && isFindingsTitle(atx.text)) start = { level: atx.level }
    if (!start) {
      const t = lines[i].trim()
      if (!atx && /^findings?\b/i.test(t.replace(/\*\*|`/g, '').replace(/[：:]\s*$/, '').trim())) start = { level: 0 }
    }
    if (!start) continue
    let end = lines.length
    for (let j = i + 1; j < lines.length; j += 1) {
      if (ignored[j]) continue
      const h = atxHeading(lines[j])
      if (h) {
        if (start.level === 0 || h.level <= start.level) { end = j; break }
        continue
      }
      if (start.level === 0 && isReviewTopLevelPlainHeading(lines[j])) {
        end = j
        break
      }
    }
    sections.push({ start: i, end })
    i = end - 1
  }
  return sections
}

function completeSeverities(lines, ignored, items) {
  const sorted = [...items].sort((a, b) => a.line - b.line)
  for (let index = 0; index < sorted.length; index += 1) {
    const item = sorted[index]
    if (item.severity) continue
    const stop = index + 1 < sorted.length ? sorted[index + 1].line - 1 : lines.length
    for (let i = item.line; i < Math.min(stop, item.line + 12, lines.length); i += 1) {
      if (ignored[i]) continue
      if (findingEntry(lines[i], { allowNumbered: true })) break
      const m = lines[i].match(/\bSeverity\s*:\s*(P[0-2])\b/i)
      if (m) { item.severity = m[1].toUpperCase(); break }
    }
  }
  return sorted
}

function extractFindingsFromSections(lines, ignored, sections) {
  const found = new Map()
  for (const section of sections) {
    for (let i = section.start + 1; i < section.end; i += 1) {
      if (ignored[i]) continue
      const e = findingEntry(lines[i], { allowNumbered: true })
      if (!e || found.has(e.id)) continue
      found.set(e.id, { ...e, line: i + 1, excerpt: lines[i].trim().slice(0, 240) })
    }
  }
  return completeSeverities(lines, ignored, [...found.values()].sort((a, b) => a.line - b.line))
}

export function parseReview(text) {
  const source = String(text ?? '')
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const ignored = buildIgnoredMask(lines)
  const errors = []
  const verdictFields = []
  const conclusionFields = []
  let sawVerdictLabel = false

  for (let i = 0; i < lines.length; i += 1) {
    if (ignored[i]) continue
    for (const [kind, label, bucket] of [['verdict', parseVerdictLabel(lines[i]), verdictFields], ['conclusion', parseConclusionLabel(lines[i]), conclusionFields]]) {
      if (!label) continue
      sawVerdictLabel = true
      let at = i
      let value = label.value
      if (label.empty) {
        const j = nextMeaningfulLine(lines, i + 1, ignored)
        if (j < 0) { errors.push('VERDICT_INVALID'); break }
        value = verdictToken(lines[j])
        at = j
      }
      if (!value) { errors.push('VERDICT_INVALID'); break }
      bucket.push({ value, at })
      void kind
      break
    }
  }

  let verdict = null
  if (verdictFields.length === 0 && conclusionFields.length === 0) {
    if (!sawVerdictLabel) errors.push('VERDICT_MISSING')
  } else if (verdictFields.length > 1) {
    errors.push(new Set(verdictFields.map((v) => v.value)).size > 1 ? 'VERDICT_CONFLICT' : 'VERDICT_DUPLICATE')
  } else if (verdictFields.length === 1) {
    verdict = verdictFields[0].value
    const conflicting = conclusionFields.some((v) => v.value !== verdict)
    if (conflicting) { errors.push('VERDICT_CONFLICT'); verdict = null }
    else if (conclusionFields.length > 1) errors.push('VERDICT_DUPLICATE')
  } else if (conclusionFields.length > 1) {
    errors.push(new Set(conclusionFields.map((v) => v.value)).size > 1 ? 'VERDICT_CONFLICT' : 'VERDICT_DUPLICATE')
  } else {
    verdict = conclusionFields[0].value
  }

  let findings = []
  const sections = findingSections(lines, ignored)
  let anchor = -1
  if (sections.length > 0) {
    findings = extractFindingsFromSections(lines, ignored, sections)
  } else {
    // Reviews may omit the literal `Findings` heading but still present
    // structured F-xx entries before the next review-level section. Scan that
    // pre-conclusion body for finding entries instead of requiring the first
    // line after the verdict to be a bullet (the old legacy assumption).
    // Start at the first explicit verdict/conclusion: a review with both a top
    // Verdict field and a closing Final conclusion must not start its implicit
    // findings scan after the top findings were already presented.
    anchor = [...verdictFields, ...conclusionFields].map((v) => v.at).sort((a, b) => a - b).at(0) ?? -1
    if (anchor >= 0) {
      const legacy = new Map()
      for (let i = anchor + 1; i < lines.length; i += 1) {
        if (ignored[i]) continue
        if (atxHeading(lines[i])) break
        if (isReviewTopLevelPlainHeading(lines[i])) break
        const e = findingEntry(lines[i], { allowNumbered: true })
        if (e && !legacy.has(e.id)) legacy.set(e.id, { ...e, line: i + 1, excerpt: lines[i].trim().slice(0, 240) })
      }
      findings = completeSeverities(lines, ignored, [...legacy.values()])
    }
  }
  if (findings.length === 0 && sections.length === 0 && anchor < 0) {
    // Preserve the legacy findings-only parser input (no Verdict field), but
    // require each item to start with an F-id at the beginning of a line.
    const legacy = new Map()
    for (let i = 0; i < lines.length; i += 1) {
      if (ignored[i]) continue
      const m = lines[i].trim().match(/^F[-\s_]?(\d{1,3})\b\s*(.+)$/i)
      if (!m) continue
      const id = `F-${String(Number(m[1])).padStart(2, '0')}`
      if (!legacy.has(id)) legacy.set(id, { id, line: i + 1, excerpt: lines[i].trim().slice(0, 240) })
    }
    findings = completeSeverities(lines, ignored, [...legacy.values()])
  }

  // Fail loudly instead of silently forgetting a finding when a malformed or
  // incompletely structured review has finding-looking, severity-bearing lines
  // outside every accepted Findings region.
  const captured = new Set(findings.map((f) => f.id))
  const unscoped = new Set()
  for (let i = 0; i < lines.length; i += 1) {
    if (ignored[i]) continue
    const e = findingEntry(lines[i], { allowNumbered: true })
    if (e && e.severity && !captured.has(e.id)) unscoped.add(e.id)
  }
  if (unscoped.size > 0) errors.push(`FINDINGS_UNSCOPED: ${[...unscoped].sort().join(', ')}`)

  return { verdict, findings, errors }
}

/**
 * Build a fixed-commit review handoff page in the workspace.
 *
 * The page lives under handoff/rounds/<slug>/handoff.md and is referenced by
 * handoff/current.md. No network call is made.
 */
export function buildHandoff({
  cwd,
  project,
  round,
  question = '',
  commit = null,
  base = null,
  files = null,
  includeFull = false,
  includeDiff = true,
  allowEmpty = false,
  checks = '',
  mode = 'delivery',
  now = new Date(),
} = {}) {
  if (!cwd) throw new Error('cwd is required')
  if (!project) throw new Error('project is required (run workbench_project_add first)')
  if (!round || !String(round).trim()) throw new Error('round is required')
  const cleanRound = String(round).trim()
  const slug = slugify(cleanRound)
  if (!slug) throw new Error('round must contain a usable name')

  const info = getGitInfo(cwd)
  const repo = project.repo || info?.repo || null

  const rawFiles = Array.isArray(files) ? files : null
  let requested = null
  if (rawFiles) {
    requested = rawFiles.map((entry) => {
      const p = normalizeRelPath(entry)
      if (!p) throw new Error(`unsafe or invalid file path: ${String(entry)}`)
      return p
    })
  }

  if (!commit && info?.head) commit = info.head
  if (commit && info) {
    const resolved = gitTry(cwd, ['rev-parse', `${commit}^{commit}`])
    if (resolved && isHexCommit(resolved.trim())) commit = resolved.trim()
  }
  if (!base && commit && info) base = getMergeBase(cwd, commit)
  if (base && info) {
    const resolved = gitTry(cwd, ['rev-parse', `${base}^{commit}`])
    if (resolved && isHexCommit(resolved.trim())) base = resolved.trim()
  }

  let changed = null
  if (requested) {
    const map = new Map()
    if (info && base && commit) {
      for (const row of getChangedFiles(cwd, base, commit)) map.set(row.path, row.status)
    }
    changed = requested.map((path) => ({ path, status: map.get(path) ?? null }))
  } else if (info && base && commit) {
    changed = getChangedFiles(cwd, base, commit)
  } else {
    throw new Error(
      'Cannot derive a file list. Pass files: [...] or run in a Git checkout with base and commit (or pass both explicitly).',
    )
  }
  if (changed.length === 0 && !allowEmpty) throw new Error('No changed files were found for this round.')
  const cumulativeCount = info && base && commit ? getChangedFiles(cwd, base, commit).length : null

  const diff = includeDiff && info && base && commit ? getDiff(cwd, base, commit) : null
  const diffBytes = diff ? Buffer.byteLength(diff) : 0
  const maxDiffBytes = 300_000
  const diffTruncated = diffBytes > maxDiffBytes
  const shownDiff = diffTruncated ? diff.slice(0, maxDiffBytes) : diff

  const filesOut = changed.map(({ path, status }) => {
    let bytes = null
    let lines = null
    let digest = null
    let text = null
    if (info && commit) {
      const data = getFileAtCommit(cwd, commit, path)
      if (data) {
        bytes = data.length
        digest = sha256(data)
        text = data.toString('utf8')
        lines = countLines(text)
      }
    }
    if (text === null) {
      try {
        const data = readFileSync(join(cwd, path))
        bytes = data.length
        digest = sha256(data)
        text = data.toString('utf8')
        lines = countLines(text)
      } catch {
        /* deleted or unavailable in the working tree */
      }
    }
    const blobUrl = repo && commit ? `https://github.com/${repo}/blob/${commit}/${encodePath(path)}` : null
    const rawUrl = repo && commit ? `https://raw.githubusercontent.com/${repo}/${commit}/${encodePath(path)}` : null
    return { path, status, lines, bytes, sha256: digest, blobUrl, rawUrl, _text: text }
  })

  const withText = filesOut.map(({ _text, ...rest }) => ({ ...rest, _text }))

  const compareUrl = repo && base && commit ? `https://github.com/${repo}/compare/${base}...${commit}` : null
  const branchName = handoffBranchOf(project)
  const stableUrl = repo ? `https://github.com/${repo}/blob/${branchName}/handoff/current.md` : null
  const roundUrl = repo
    ? `https://github.com/${repo}/blob/${branchName}/handoff/rounds/${slug}/handoff.md`
    : null

  const questionText =
    String(question || '').trim() ||
    '请基于本交接页的固定 commit 做独立审查，并给出 PASS / PASS_WITH_FINDINGS / FAIL 以及逐条 findings（F-xx）。'

  const message = repo
    ? `请读 ${project.name} 的交接页并独立审查（${cleanRound}）：\n${stableUrl}\n\n本轮固定 commit：${commit}\n`
    : `请读 ${project.name} 的交接页并独立审查（${cleanRound}）。\n\n本轮固定 commit：${commit}\n`

  const generatedAt = now.toISOString()
  const pathLabel = (p, url) => (url ? `[\`${p.replaceAll('|', '\\|')}\`](${url})` : `\`${p.replaceAll('|', '\\|')}\``)

  const rows = withText
    .map((f) => {
      const links = [f.blobUrl ? `[blob](${f.blobUrl})` : null, f.rawUrl ? `[raw](${f.rawUrl})` : null]
        .filter(Boolean)
        .join(' · ')
      return `| ${pathLabel(f.path, f.blobUrl)} | ${f.status ?? '—'} | ${f.lines ?? '—'} | ${f.bytes ?? '—'} | ${f.sha256 ? `\`${f.sha256}\`` : '—'} | ${links || '—'} |`
    })
    .join('\n')

  let page = `# Project Workbench handoff — ${cleanRound}\n\n`
  page += `> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。\n\n`
  page += `| Field | Value |\n|---|---|\n`
  page += `| Project | ${project.name} |\n`
  page += `| Repository | ${repo ?? '—'} |\n`
  page += `| Round | ${cleanRound} |\n`
  page += `| Commit | \`${commit ?? '—'}\`${repo && commit ? ` · [commit](${`https://github.com/${repo}/commit/${commit}`})` : ''} |\n`
  page += `| Base | \`${base ?? '—'}\`${compareUrl ? ` · [compare](${compareUrl})` : ''} |\n`
  page += `| Branch | ${info?.branch ?? '—'} |\n`
  page += `| Mode | ${mode}${mode === 'assessment' ? ' — report-only; no source-code changes in this Round' : ''} |\n`
  page += `| Generated | ${generatedAt} |\n\n`
  page += `## Ask\n\n${questionText}\n\n`
  page += `## This Round's changed files\n\n| File | Change | Lines | Bytes | SHA-256 | Links |\n|---|---|---:|---:|---|---|\n${rows}\n\n`
  page += '## Change scope\n\n'
  page += `- This Round's declared changes: **${changed.length}** file(s) (table above).\n`
  if (cumulativeCount !== null) {
    page += `- Cumulative base → commit delta: **${cumulativeCount}** file(s)${compareUrl ? ` — [compare](${compareUrl})` : ''}. This includes earlier Rounds and is **not** this Round's change list.\n`
  }
  page += `- Mode: **${mode}**${mode === 'assessment' ? ' — report-only; no source-code changes in this Round.' : ''}\n\n`
  if (shownDiff) {
    page += `## Diff (base → commit)\n\n`
    if (diffTruncated) page += `_Diff 太大（${diffBytes} bytes），下面只显示前 ${maxDiffBytes} bytes；完整内容请用 compare 链接。_\n\n`
    page += `${fence(shownDiff, 'diff')}\n\n`
  } else if (includeDiff) {
    page += `## Diff\n\n_未提供可用的 base / commit，未生成 diff。_\n\n`
  }
  if (checks) page += `## Validation / checks\n\n${String(checks).trim()}\n\n`
  if (includeFull) {
    page += `## Full content\n\n`
    for (const f of withText) {
      if (!f._text) continue
      page += `### \`${f.path}\`\n\n${fence(f._text, '')}\n\n`
    }
  }
  page += `## Reply format\n\n`
  page += `先写明确的 Verdict 字段（PASS / PASS_WITH_FINDINGS / FAIL），例如 \`Verdict: PASS\`。\n\n`
  page += `只把**本轮新增** findings 写在 \`## Findings\` 区域；无新 findings 写 \`No new findings.\`。历史 Review、引用和已解决说明不要放进该区域。\n\n`
  page += `- F-01: …（文件路径 + 行号）\n- F-02: …\n`

  const manifest = {
    schema_version: 1,
    generated_at: generatedAt,
    round: cleanRound,
    slug,
    project: { name: project.name, id: project.id ?? null },
    repo,
    mode,
    branch: info?.branch ?? null,
    commit: commit ?? null,
    base: base ?? null,
    question: questionText,
    declared_change_count: changed.length,
    cumulative_change_count: cumulativeCount,
    files: withText.map(({ _text, ...rest }) => rest),
    diff_bytes: diffBytes,
    diff_truncated: diffTruncated,
    include_full: includeFull,
  }

  const roundDir = join(cwd, HANDOFF_DIR, 'rounds', slug)
  mkdirSync(roundDir, { recursive: true })
  const pagePath = join(roundDir, 'handoff.md')
  const manifestPath = join(roundDir, 'manifest.json')
  const requestPath = join(roundDir, 'review-request.txt')
  writeFileSync(pagePath, `${page}\n`, 'utf8')
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  writeFileSync(requestPath, `${message}\n`, 'utf8')

  const latest = {
    schema_version: 1,
    round: cleanRound,
    slug,
    generated_at: generatedAt,
    commit: commit ?? null,
    base: base ?? null,
    repo,
    page_path: `handoff/rounds/${slug}/handoff.md`,
    manifest_path: `handoff/rounds/${slug}/manifest.json`,
    request_path: `handoff/rounds/${slug}/review-request.txt`,
    message,
    stable_url: stableUrl,
    round_url: roundUrl,
  }
  writeFileSync(latestPointerPath(cwd), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
  writeFileSync(join(cwd, HANDOFF_DIR, 'current.md'), renderCurrent(latest), 'utf8')

  return {
    ok: true,
    round: cleanRound,
    slug,
    commit: commit ?? null,
    base: base ?? null,
    repo,
    files: withText.length,
    pagePath: relative(cwd, pagePath).split('\\').join('/'),
    manifestPath: relative(cwd, manifestPath).split('\\').join('/'),
    reviewRequestPath: relative(cwd, requestPath).split('\\').join('/'),
    message,
    stableUrl,
    roundUrl,
    text: `Built handoff for ${cleanRound}: ${withText.length} file(s), ${pagePath}. Publish with workbench_handoff_publish to get the GitHub URL.`,
  }
}

function fence(text, language) {
  const runs = text.match(/`+/g) || []
  let size = 3
  for (const run of runs) size = Math.max(size, run.length + 1)
  const bar = '`'.repeat(size)
  return `${bar}${language}\n${text.endsWith('\n') ? text : `${text}\n`}${bar}`
}

function renderCurrent(latest) {
  const lines = []
  lines.push('# Project Workbench — current handoff')
  lines.push('')
  lines.push(`Latest round: **${latest.round}** → [handoff page](rounds/${latest.slug}/handoff.md)`)
  lines.push('')
  lines.push(`- Commit: \`${latest.commit ?? '—'}\``)
  lines.push(`- Base: \`${latest.base ?? '—'}\``)
  lines.push(`- Generated: ${latest.generated_at}`)
  if (latest.stable_url) lines.push(`- Stable entry: ${latest.stable_url}`)
  lines.push('')
  lines.push('## Message for ChatGPT')
  lines.push('')
  lines.push('```text')
  lines.push(latest.message.trim())
  lines.push('```')
  lines.push('')
  return `${lines.join('\n')}\n`
}

/** Save a ChatGPT review reply, parse verdict and F-xx findings. */
export function receiveReview({ cwd, round = null, text, now = new Date() } = {}) {
  const source = String(text ?? '').trim()
  if (!source) throw new Error('text is required: paste the ChatGPT review reply')
  const latest = readLatest(cwd)
  const slug = round ? slugify(String(round)) : latest?.slug
  if (!slug) throw new Error('No round specified and no handoff/latest.json found; run workbench_handoff_build first.')

  const roundDir = join(cwd, HANDOFF_DIR, 'rounds', slug)
  mkdirSync(roundDir, { recursive: true })
  const reviewPath = join(roundDir, 'review.md')
  const findingsPath = join(roundDir, 'findings.json')
  const parsed = parseReview(source)
  if (parsed.errors?.length) throw new Error(`review parse failed: ${parsed.errors.join('; ')}`)
  const receivedAt = now.toISOString()
  writeFileSync(reviewPath, `${source}\n`, 'utf8')
  writeFileSync(
    findingsPath,
    `${JSON.stringify({ schema_version: 1, received_at: receivedAt, ...parsed }, null, 2)}\n`,
    'utf8',
  )

  if (latest && latest.slug === slug) {
    latest.review = { received_at: receivedAt, verdict: parsed.verdict, findings: parsed.findings.length }
    writeFileSync(latestPointerPath(cwd), `${JSON.stringify(latest, null, 2)}\n`, 'utf8')
  }

  const ids = parsed.findings.map((f) => f.id).join(', ') || 'none'
  return {
    ok: true,
    round: slug,
    verdict: parsed.verdict,
    findings: parsed.findings,
    reviewPath: relative(cwd, reviewPath).split('\\').join('/'),
    findingsPath: relative(cwd, findingsPath).split('\\').join('/'),
    text: `Saved review for ${slug}: verdict=${parsed.verdict ?? 'unknown'}, findings=${ids}.`,
  }
}
