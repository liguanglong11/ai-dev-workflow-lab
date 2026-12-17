# Project Workbench / 项目交接台 v1

通用、独立于具体产品的 DSH 研发协作插件：用一份 git 仓库内的小型项目记忆账本，串起 **task → 实际进度 → L1/L2/L3 交付 → ChatGPT review → findings → Human acceptance**。ChatGPT 不需要安装或调用它。

## 核心数据结构（repo 内 `state/`）

| 文件 | 内容 |
|---|---|
| `state/project.json` | 权威项目身份：id、名称、唯一 repo、默认分支、revision |
| `state/plan.json` | 意图：目标、阶段、里程碑、计划任务（状态只允许 planned/deferred） |
| `state/current.json` | 实际：当前阶段、task_status（completed/in_progress/not_started/paused）、task_evidence、技术状态、风险、blocker、open decisions、next_action |
| `state/decisions.jsonl` | 追加式 Human 决策/授权记录；不由 memory_update 修改 |
| `state/rounds/<round>.json` | 唯一的 Round Record：任务、commit/base/branch、变更、报告 hash、状态历史、review、publication、验收 |
| `state/findings.jsonl` | 跨轮 findings：id、severity、round、reviewed_commit、status、closure_evidence、history |
| `handoff/rounds/<round>/evidence/` | 证据本体（diff、git log、checks 等），随 handoff 分支发布；L3 只给索引 |
| `state/reviews/<round>/<sha>.md` | 保留每次 review 原文（按 SHA-256 命名） |

**计划与实际严格分开**：实际结果不能写进 plan；`workbench_memory_update` 的 `expected_revision` 不匹配就拒绝。`state/project.json` 是权威身份，`~/.dsh/project-workbench/registry.json` 只是本地索引。映射冲突会报错。

## 三态（状态只能向前，fail closed）

- `HARNESS_REPORTED`：只有 `workbench_handoff_publish` 逐文件回读验证全部通过、并记录 publication commit + report hash 后才设置。
- `CHATGPT_REVIEWED`：只有 Human 通过 `/workbench confirm-review <round> <review-id>` 确认一条 pending review 后才设置。`workbench_handoff_receive` 只保存原文（hash）+ findings，review `status = pending_human_confirmation`，不改变三态；必须 `reviewed_commit == round.commit`，重复文本幂等、不覆盖。Agent 没有确认工具，不能靠 actor 字符串自称 Human。
- `HUMAN_ACCEPTED`：只有 Human 输入 `/workbench accept <round> <commit> [note]` 才记录（带 source、commit、时间）。不等于 merge/landing 授权。

## Review 解析边界

- `parseReview` 只从当前 Review 的明确 `Verdict` 字段（或 `Final conclusion` / `Final decision` 显式结论段）读取 verdict；previous review 标题块、引用块、代码块和正文提及的 PASS/FAIL 不参与判定。
- Findings 从当前 Review 的明确 `Findings` 区域提取；正文中提到的 F-01、`F-01/P1 — RESOLVED` 和历史 Review 列表不会生成新 finding。兼容 `Verdict: ...` 后紧跟 bullet list 的既有格式。无 `#` 的普通 `Findings` 标题只由明确的 review-level 章节结束（`Required correction:` 等条目子标题不会截断它）。若 Review 省略 `Findings` 标题，从首个 Verdict 字段之后到下一个 review-level 章节之前也接受结构化的 `F-xx — Pn: title` finding 条目。若仍有带 severity 的 finding 行落在这些可识别区域之外，解析返回 `FINDINGS_UNSCOPED` 错误，而不是静默丢弃。
- 缺失、重复或冲突的 verdict 会进入 `parseReview(...).errors`，`workbench_handoff_receive` / `receiveReview` fail closed，不写 review 或 finding。

## 工具

原有工具保持兼容：`workbench_status`、`workbench_project_add`、`workbench_project_new`、`workbench_handoff_build`、`workbench_handoff_publish`、`workbench_handoff_receive`。

v1 新增：
- `workbench_context` — 新任务开始时读取精简 L1 + context revision；同一 Session 同 revision 只返回 unchanged（`force:true` 可强制）
- `workbench_memory_validate` — 校验 memory/round/report hash/状态迁移/证据/mapping；返回 concrete errors。可选 `preflight:true` 追加只读 readiness 诊断（git status 为 `clean`/`dirty`/`unknown`，`unknown` 时 `dirty:null` 且有 advisory warning；AGENTS.md、handoff 文件大小、pending reviews、token 是否可用、workbench 工具名里是否混入 confirm/accept）；不传时输出不变
- `workbench_memory_update` — 带 expected_revision + source 的 bounded 更新（target=plan|current）
- `workbench_memory_init` — 初始化项目记忆（不覆盖已有）
- `workbench_report` — 读 L1 / L2 / L3（默认 L1，校验 report SHA-256）
- `workbench_evidence_index` — L3 索引（无正文）；可选 `query` / `kind` 做 metadata-only 过滤（不读取 payload，不传时输出不变）；`content:true` + `query` 时只读搜索证据正文，返回有上限的 snippet；`workbench_evidence_get` — 按 id 读取单个证据（可 maxBytes）
- `workbench_finding_update` — finding 生命周期；closed 需要 closure evidence
- `workbench_review_repair` — 仅在 Human 确认之前的 pending review 上使用：按原文 SHA-256 重读未修改的 Review 原文并重新解析，只补缺失 findings 与其 `finding_ids`、追加 `repair_history`；不改 verdict/状态/原文，不确认 review。写入异常或校验失败时会恢复两份原文件，回滚失败会显式报 `REVIEW_REPAIR_ROLLBACK_FAILED`。

命令：`/workbench`（状态）、`/workbench list`、`/workbench inbox`（逐项目只读列 pending review 与 next）、`/workbench search <query>`（只读搜索最新 round 证据正文）、`/workbench round-start <round> <review-branch>`（仅在没有未提交变更且 round 不存在时，本地新建 review/… 分支；不写 memory、不 commit、不 push）、`/workbench confirm-review <round> <review-id>`（仅 Human，把待确认 review 设为 CHATGPT_REVIEWED）、`/workbench accept <round> <commit> [note]`（仅 Human，记录 HUMAN_ACCEPTED）。

## 多 GPT 协作（最小协议）

- GPT Agent 不需要安装插件：从 `handoff/current.md` → 本轮 `handoff.md` → L1/L2/L3（页面直链并显示 SHA-256）→ 按需 evidence；只认页面指向的固定 commit。  
- **Harness 是唯一 state 写者**。`workbench_handoff_receive` 是 read-modify-write，**必须通过单个 Harness writer 串行调用，同一 workspace 禁止并发调用**；不提供锁或调度器。  
- `workbench_handoff_receive` 可带可选 `reviewer` 标签；它只是描述性元数据，不是身份凭证，不能代替 Human confirm-review/accept。  
- `context_revision` 覆盖 project/plan/current/decisions 以及 rounds/findings；新建 Round 记录保存该 revision（哈希时忽略记录自身的 context_revision 字段，避免自引用）。  
- handoff 页区分 **This Round's changed files** 与 **cumulative base→commit delta**；`mode: assessment` 明确标为 report-only、本轮无源代码修改。

### Human 命令 invocation 来源校验（DSH 0.3.0-rc.1）

当前 DSH 的 `CommandInvocation` 只有 `commandId / agent / rawInput / attachments / signal`，没有 `source` 字段；`commands.execute()` 在调用 handler 前把 `command/run` 写入 Session，并设置 `source: {kind: 'user'}`（当前 `CommandSourceMap` 只有这一种来源）。`/workbench confirm-review` 在 handler 中调用 `verifyHumanCommandInvocation(invocation)`：通过 `invocation.agent.session.readEvents(seq-1, seq)` 读取该 `commandId` 的权威 `command/run` 事件，要求 type=`command/run`、name=`workbench`、commandId 相同、`source.kind==='user'`，返回带私有 Symbol 的 attestation。`confirmRoundReviewByHuman` 只接受该 attestation；`commandId` 字符串、`actor_type`、普通 text 或 Agent 参数不能完成授权。非 user 来源、缺失/不匹配 commandId 的事件 fail closed。

## 一个完整 round

1. `workbench_context` → L1 + revision（可按需 `workbench_report` / evidence）
2. 完成任务；用 `workbench_memory_update` 记录实际状态（必须带 source 与 evidence_refs）
3. `workbench_handoff_build` → `state/rounds/<round>.json` + `handoff/rounds/<round>/{L1.md,L2.md,L3.json,manifest.json}` + 证据
4. `workbench_handoff_publish` → 逐个上传文件 SHA-256 回读 → publication + `HARNESS_REPORTED`
5. Human 把 ChatGPT review 文本给 DSH → `workbench_handoff_receive` + `reviewed_commit` → pending review 原文/hash + findings（不设 CHATGPT_REVIEWED）
   → Human 执行 `/workbench confirm-review <round> <review-id>` → 记录确认来源/时间/commandId/commit/review hash → `CHATGPT_REVIEWED`
6. 修 finding → `workbench_finding_update`；只有 Human 用 `/workbench accept` 才能 `HUMAN_ACCEPTED`（另一次明确确认，不等于 merge/landing）

`workbench_handoff_build` 支持 `mode: "assessment"`（report-only round；不制造空 commit）。同一 round 不能重新绑定到另一个 commit；同 commit 重复 build 幂等。

## L1 / L2 / L3

- **L1**：Project Management Snapshot（项目基线、阶段/里程碑、计划 vs 实际、四状态、计划变化、技术状态、风险/blocker、Human 决策、下一节点）
- **L2**：Delivery & Review Report（目标、完成/未完成、Round/Branch/Commit/Base、变更文件及原因、核心实现、测试、已知问题/验证边界、计划/决策关系、审查问题）
- **L3**：Evidence Index JSON（只索引，不给正文；按需 `workbench_evidence_get`）

## 根目录 AGENTS.md

仓库根的 `AGENTS.md` 只有约 1.3KB，是给 DSH `agent-instructions` 的自动入口：开工先 `workbench_context`；按需读报告/证据；结束走 build→publish；不得改 plan/decisions。不放完整历史。

## 测试

```sh
cd plugins/project-workbench
node --test test/*.test.mjs
```

v0.1 的 8 项测试 + v1 memory/round/context/publish 测试均应通过。

## GitHub token / 边界

`workbench_handoff_publish` 与 `workbench_project_new` 需要 token（`GITHUB_TOKEN`/`GH_TOKEN` → `~/.dsh/project-workbench/github-token.txt` → credentials.json → PicGo token）。只写 `handoff` 分支、不写 main；目前按用户要求写操作默认自动允许（config `askBeforeWrite: true` 可恢复逐次确认）。publish 每个文件都回读 → 全部匹配才 `HARNESS_REPORTED`。不实现语义检索、MCP memory、数据库、自动 merge。
