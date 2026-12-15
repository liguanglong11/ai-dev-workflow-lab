# AI-DOS W1-08-R8 — 完整修订报告

- 日期：2026-12-15（Asia/Shanghai）
- 任务：AI-DOS W1-08-R8 — 发布状态与授权历史最终校正
- 状态：**W1-08-R8: AWAITING INDEPENDENT REVIEW**
- 内容口径：本报告与候选文件的 publication 状态均为 **content-freeze 状态**；后续 publication event 单独记录，不反写内容冻结时的事实（Section 18）。

## 1. 固定 R7 Commit 与基线验证

| 项目 | 值 |
|---|---|
| 仓库 | liguanglong11/ai-dev-workflow-lab |
| R7 branch | review/ai-dos-w1-08-r7 |
| 固定 R7 commit | `927d4ae0a00674c90c4916d817b79ce91a7c2507` |
| R7 candidate path | `reviews/W1-08/R7/AI-DOS-W1-08-R7-PROJECT_STATE-CANDIDATE.md` |
| R7 report path | `reviews/W1-08/R7/AI-DOS-W1-08-R7-REVISION-REPORT.md` |

本轮从 commit-pinned GitHub Raw 地址读取了上述两份 R7 文件（HTTP 200），重新计算，并与本地同名文件逐字节比较：

| 文件 | 行数 | UTF-8 bytes | 末尾 LF | 重算 SHA-256 | 结果 |
|---|---:|---:|---|---|---|
| R7 candidate | 869 | 94,181 | 是，恰有一个 | `74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27` | 与 R7 已发布 SHA 一致；本地相同 |
| R7 report | 480 | 78,411 | 是，恰有一个 | `6a8c5030edf32b1fb4f2b6af799b485f7af6836df090b4d222477fc1e95cf5f4` | 与 R7 已发布 SHA 一致；本地相同 |

基线校验时 GitHub API 确认：`review/ai-dos-w1-08-r7` 指向上列固定 commit；`main` 为 `8cbc46f920fed29cc8683e8a667b794052f6165e`；`review/ai-dos-w1-08-r8` 尚未创建（404）。

## 2. R8 交付文件完整性

| 字段 | 值 |
|---|---|
| 候选文件 | `AI-DOS-W1-08-R8-PROJECT_STATE-CANDIDATE.md` |
| 候选编号 | **W1-08-R8** |
| 文档版本 | **0.5.0-draft** |
| 行数 | **923** |
| UTF-8 bytes | **110,723** |
| 末尾 LF | **是，恰有一个** |
| SHA-256 | **`5237693ff72d2de7e979c1a06bc4689882e0ff55900e6748f1c2cad213d41c43`** |
| Review state | **AWAITING INDEPENDENT REVIEW** |
| 章节 | 1–18，完整 |

### 2.1 本轮 public 基线事实

- W1-08-R5 publication: **YES** — review/ai-dos-w1-08-r5 @ `d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352`
- W1-08-R6 publication: **YES** — review/ai-dos-w1-08-r6 @ `373bf373f2b17b132e9be76c045cd51a0deeaa7b`
- W1-08-R7 publication: **YES** — review/ai-dos-w1-08-r7 @ `927d4ae0a00674c90c4916d817b79ce91a7c2507`
- Official PROJECT_STATE.md submission: **NO**
- Main-branch adoption: **NOT AUTHORIZED**
- W1-08-R8 的 **content-freeze** publication state: **NOT YET PUBLISHED**（不是当前状态声明；后续 publication event 单独记录）
- W1-08-R7 independent review result: **FAIL — CONTENT FINDINGS — findings F-01 and F-02**；在 W1-08-R8 完成独立审查之前不会改为 PASS。

## 3. F-01 — R7 发布状态修正

### 3.1 Finding

R7 已实际发布，但 R7 候选正文仍以 `W1-08-R7 candidate publication: NO — not uploaded to GitHub`、`W1-08-R7 — NOT PUBLISHED` 等描述其发布状态；这将 review-branch publication 与内容冻结时的本地状态混淆了。

### 3.2 实际处理

- **Header：** `Review candidate publication` 现在依次列出 R5、R6、R7 均为 YES，并写出 R7 的 branch 与完整 commit；新增 `W1-08-R7 publication commit: 927d4ae…`；本候选 R8 状态标为 `W1-08-R8 content-freeze publication state: NOT YET PUBLISHED at content freeze — publication after freeze is a separate event`。
- **§4.1：** 表格的 `Review candidate publication` 行列齐 R5/R6/R7 的 YES 及各自 branch/commit，并将 R8 标为 `NOT YET PUBLISHED AT CONTENT FREEZE`；新增 `W1-08-R7 publication commit` 行；`Publication and adoption are separate` 段落明确 R7 的 candidate 和 revision report 均已随后发布，并说明该发布只是 review-candidate publication，不等于 official submission 或 main adoption；同时记录 R7 发布时临时分支名异常（详见 §5）。
- **§4.2 / §4.3 / §4.4：** 当前审查对象改为 R8；R7 的审阅结果是 FAIL — CONTENT FINDINGS；R7 publication 和其 review-branch publication 的既定事实跨节同步。
- **§6、§7.2、§8、§10、§11、§13.3、§14、§15、§16：** 所有会与本轮 R7 发布状态相关的表述更新；R7 在 §8 和 §15 中成为 PRIOR CANDIDATE；R7 的 review 结果列为 FAIL；§13.3 版本历史/审阅历史行和 §16 证据索引均新增 R7 行。
- **§18.2：** 新增正式时间口径，明确 W1-08-R7 在自身 content freeze 时是未发布；它的 publication event 是以后的独立事件；不得把后来的发布反写为冻结时事实。

### 3.3 保留的区分

`Review candidate publication` 始终单独列出：R5 = YES，R6 = YES，R7 = YES，W1-08-R8 = NOT YET PUBLISHED AT CONTENT FREEZE；`Official PROJECT_STATE.md submission = NO` 和 `Main-branch adoption = NOT AUTHORIZED` 未变为 YES。R5/R6/R7 的 review-branch publication 从未写成 official adoption。

## 4. F-02 — R7 一次性发布授权历史

### 4.1 Finding

R7 两份文件已由 Human 明确一次性授权发布并执行完成，但 R7 正文仍漏记这一历史：其 §11/§15 没有把 R7 的 one-time authorization 当作已完成事件记录。

### 4.2 实际处理

- **§11.1：** 新增 `W1-08-R7 review-branch publication to review/ai-dos-w1-08-r7 | One-time Human authorization; COMPLETED — commit 927d4…; limited to the two specified R7 review files on that branch/path; not continuing`。同步把 GitHub content write、commit/push 行从 R5/R6 扩至 R5/R6/R7 已完成的 one-time authorization，并保留“没有持续授权”。
- **§11.1 授权历史：** 全段改为 R5、R6、R7 三组独立 one-time authorizations；每组仅限其 `reviews/W1-08/R5|R6|R7/` 路径的两份审查文件、相应 branch 和 path；三组均已使用且 exhausted，均非持续授权；均不授权 official PROJECT_STATE.md submission、main adoption、PR、merge、settings 变更或任何其他 write。
- **W1-08-R8 的本次授权：** 在同一 §11.1 记录为独立 one-time authorization（目标 branch review/ai-dos-w1-08-r8；`reviews/W1-08/R8/` 两份指定文件）；在 content freeze 时 **received but not yet executed**，且 not continuing。没有把该授权扩大成其他路径或未来写入权限。
- **§11.3：** 禁止把 R5/R6/R7 的一次性授权当作持续、可复用或可跨 branch/path/file 的授权；禁止把 R8 的一次性授权用于任何其他写入；保留“review-branch publication 不等于 official submission/main adoption/PR/merge”的禁止性解释。
- **§14 / §15：** 审查清单及总体状态表同步记录 R7 authorization 为 COMPLETED，R8 authorization 为 RECEIVED/NOT YET EXECUTED at content freeze；删除旧 R7 authorization = NONE 的错误行；对 R8 的 official submission/main adoption 仍记 NONE。
- **§13.3 / §16：** 版本历史明确 R7 授权一次性完成；R7 evidence row 保留 review 结果及 publication 异常记录。

没有新增或扩大任何实际写入权限。本轮实际新增的 GitHub write authorization 仅是本任务明确给出的、限定于 review/ai-dos-w1-08-r8 的 R8 两份文件发布。

## 5. R7 发布过程异常记录（必须保留）

实际历史如下，已写入候选的 §4.1、§15 和 §18.3，以及本报告：

> 在 W1-08-R7 publication event 中，GitHub 最初将新分支创建成 `review/ai-dos-w1-08-r6-1`，而不是 intended `review/ai-dos-w1-08-r7`。随即使用 GitHub 的 Rename branch 把该刚创建的分支改名为 `review/ai-dos-w1-08-r7`；R7 publication commit 为 `927d4ae0a00674c90c4916d817b79ce91a7c2507`。该操作只纠正新创建的 R7 review branch 的名称，**没有修改、覆盖或移动既有 R6 历史分支 `review/ai-dos-w1-08-r6`**；R6 仍为 `373bf373f2b17b132e9be76c045cd51a0deeaa7b`。改回后，GitHub 的实际 branch list 为 main、R5、R6、R7；旧名只是 redirect alias，不是独立分支。

本候选明确写到：这是 R7 发布历史的 anomaly and correction，没有隐瞒，也不构成 R6 历史分支修改。

## 6. 时间口径与防自引用规则

在 §12 新增报告规则 11，在 §18 新增：

- **§18.1 — Rule：**
  1. 候选自身的 publication status 是 **as of content freeze** 的陈述，必须标为 content-freeze statement，不能读成之后状态的声明。
  2. 内容冻结后的发布是单独、带日期的 publication event；branch、commit、files、authorization、verification 单独记录，不得 back-date。
  3. 后续发布不反向使先前的冻结时记录变成谎言；保留先前记录、追加事件；不得删除历史或写成当时已经发布。
  4. 不得把当前候选的 post-freeze publication 编码为 content-freeze 前的事实，也不得在 content freeze 时声称知道尚未产生的 commit SHA；对已执行的后续授权 operation，由交付记录记录 event，后续候选应保留其日期。
  5. 本规则适用于 W1-08-R8 和所有后续 W1-08 candidate rounds。
- **§18.2 — Application to W1-08-R8：** content freeze 2026-12-15；本 snapshot 的 content-freeze publication state 为 NOT YET PUBLISHED；已记录的 R5/R6/R7 publication events 是各自 content freeze 之后的 later events；R8 post-freeze publication event 不在 frozen text 中冒充已知事实，将在执行后的 delivery record 单独记录；读者不能把 R8 content-freeze 字段当成 freeze 后一直未发布的证据。
- **§18.2 额外保留：** W1-08-R7 在自己的 content-freeze 文件中确实写的是未发布；这是历史 freeze-state 记录。R7 后来的 publication event 发生在其后；R8 只追加 R7 后发事件，不修改 R7 文件，也不 retroactively 改写 R7 freeze-state。
- 该规则并不仅是抽象提案：本轮自己已按此写 R8 header、§4.1、§15 和 §18；后续候选必须沿用以避免每次发布都重复同样矛盾。

## 7. R7 独立审查结果的基准同步

本轮输入固定的事实为 **W1-08-R7 的独立审查结果仍是 FAIL — CONTENT FINDINGS**（findings F-01 and F-02）。因此：

- R7 不再是“当前等待审查”的候选；它成为 R8 的 prior candidate/base candidate，并保留 **FAIL**，不是 PASS、不是 PASS_WITH_FINDINGS。
- R8 是唯一的 current candidate，尚未有独立审查结果。
- 该 FAIL 结果在 §4.1（prior candidate review result）、§4.4（review-attempt table 及独立段落）、§8（task ledger row）、§10（R-06）、§13.3（review-attempt history）、§15（status/review result）、§16（evidence index）中同步记录。
- W1-08-R5 和 W1-08-R6 原有的 PASS_WITH_FINDINGS（各自 findings F-01/F-02）结果没有删除或改写；三组 F-01/F-02 被说明为 round-local labels。R2 的 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定继续保留（R7 与 R8 文件中出现次数均为 17 次，未丢失）。

## 8. 修改范围与保留范围

**changed top-level sections（相对完整 R7 candidate）：** document header (preamble), §4, §6, §7, §8, §10, §11, §12, §13, §14, §15, §16, §17, §18 (new)。

**byte-identical unchanged top-level sections：** §1, §2, §3, §5, §9。

- §1/§2/§3/§5 保留原 identity、objective、scope、baseline、visibility chronology 等文字。
- §9 逐字未改：H-01–H-06 仍为 Human-confirmed；P-02–P-06 仍为 PROPOSED — no separate approval record。
- §9 未改使 H-01–H-06、P-02–P-06 的文本和状态完整保留。
- W2–W5 的 4 行（`NOT STARTED`/`NOT AUTHORIZED`）与 R7 行级完全相同。
- R5/R6 review 行未删；R5 和 R6 的 publication/authorization 已扩展至 R7 但仍保留 R5/6 项；W1-08-R1–R6 的历史关系仍在。
- §11 是 F-02 指定修改区域；§12 只新增规则 11，没有改写既有 1–10 条。
- 其余局部修改均是 R8 candidate identity/current-candidate/review-state 同步，以及 R7 FAIL 这一新基准事实的同步；不存在删除历史记录来消除矛盾。

## 9. 自主验证结果

### 9.1 关键状态扫描

- 三个 review-branch publication 均为 YES：`W1-08-R5 — YES`、`W1-08-R6 — YES`、`W1-08-R7 — YES`；各自 branch 和完整 commit 存在。
- `W1-08-R7 candidate publication: NO`、`W1-08-R7 — NOT PUBLISHED`、`W1-08-R7 is not published`、`W1-08-R7 has not been published`、`current W1-08-R7 candidate`、`Current W1-08-R7 candidate`、`W1-08-R7 is the current candidate`、`W1-08-R7 — AWAITING INDEPENDENT REVIEW` 的出现次数均为 **0**。
- `W1-08-R7 — YES` 出现在 §4.1 与 §15；R7 full commit `927d4ae0a00674c90c4916d817b79ce91a7c2507` 在 publication/auth 记录与 provenance 中一致。
- R7 candidate review result 的 FAIL — CONTENT FINDINGS 在 §4.4 表、§4.4 独立段、§8、§10、§13、§15、§16 一致；没有任何现存句子写 W1-08-R7 passed / PASS_WITH_FINDINGS。
- R8 state 仍是 AWAITING INDEPENDENT REVIEW；§4.1/§4.2/§15 将 R8 publication 标成 **content-freeze 时 NOT YET PUBLISHED**，未写成 current state 的 NO，也未声称已发布的 R8 commit SHA。
- `W1-08-R7 review-branch publication` 为 One-time / COMPLETED、限两份 R7 审查文件及 branch/path、not continuing；`W1-08-R8 review-branch publication` 为 One-time / RECEIVED FOR THIS TASK / NOT YET EXECUTED at content freeze、限两份 R8 文件；两者匹配 §4.2/§11.1/§15。
- W1-08-R8 的 official PROJECT_STATE.md submission = NO、main-branch adoption = NOT AUTHORIZED；PR、merge、tag、其他未来 GitHub write 均无授权。
- R7 anomaly name `review/ai-dos-w1-08-r6-1` 在 §4.1、§15、§18.3、§16 的对应记录中存在，且明确 R6 branch 未修改；`did not modify, overwrite, or re-point the existing R6 history branch` 文本存在。
- “content freeze” 标签在 header、§4.1、§4.2、§15、§18 中一致；§18.2 明确保留 W1-08-R7 的旧冻结时“未发布”记录，不 retroactively 改写。
- `§12` 规则 11 与 §18 的 5 条规则存在；每项说明后续候选继续适用。
- R2 的 `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING` 限定在 R7 与 R8 中均为 17 次；§4.4 的 W1-08-R2 evidence qualification 段保留。
- `W1-08-R5 | ChatGPT independent review…`、`W1-08-R6 | ChatGPT independent review…`、两者的 PASS_WITH_FINDINGS 历史记录仍在；W1-08-R7 new row 是 FAIL。
- §1、§2、§3、§5、§9 逐字相同；W2–W5 行逐字相同；§9 的 H-01–H-06 与 P-02–P-06 未被改动。
- 结构检查：18 个 top-level sections；所有 Markdown table 的列数一致；fence 配对；全文末尾恰有一个 LF。

### 9.2 数字校验

| 指标 | 值 |
|---|---:|
| R7 基线行数 / UTF-8 bytes | 869 / 94,181 |
| R8 candidate 行数 / UTF-8 bytes | 923 / 110,723 |
| 新增行（unified diff `+`） | 123 |
| 删除行（unified diff `-`） | 69 |
| SequenceMatcher 非 equal opcode | 52 |
| unified diff hunk（2 行上下文） | 24 |
| unified diff 总行数 | 377 |

**最终候选 SHA-256：** `5237693ff72d2de7e979c1a06bc4689882e0ff55900e6748f1c2cad213d41c43`。  
**R7 基线 SHA-256：** `74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27`。  
**R6 基线 SHA-256：** `469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0`。

## 10. 未解决问题、风险与证据限制

- **W1-08-R8 尚无独立审查结果；W1-08-R7 的独立审查结果仍为 FAIL — CONTENT FINDINGS。** 本文件没有把 R8 写成 PASS 或已获采纳。
- W1-08-R7 review result 是依照本轮任务提供的 ChatGPT review outcome 记录（conversation-supplied）；原审查报告 artifact 仍为 NO — NOT PERSISTED / NO — review report not available，未伪造。
- W1-08-R2 的 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定未解除。
- 既有证据限制保留：W1-03 PARTIAL；W1-06 为 isolated non-fork subagent PASS_WITH_FINDINGS，不是独立 top-level Harness session；W1-07 为 PASS_WITH_FINDINGS；历史原报告普遍未持久化；top-level fresh-session / cross-device recovery 仍未验证；visibility changed after W1-08-R5 preparation，无精确时间断言。
- 本轮没有产生新的权限主张：W1-08-R8 的 one-time review-branch publication authorization 仅限本任务指定 branch/path 的两份 R8 文件；official PROJECT_STATE.md submission、main-branch adoption、PR、merge、tag 和未来 GitHub 写入仍须单独授权。
- R7 的临时分支命名异常已如实记录为发布历史；它是被及时纠正的 branch-name anomaly，不构成修改 R6 历史分支，也未留下额外实际 branch。
- 本文件按 §18 的时间口径记录：R8 content-freeze 的 publication state 是 NOT YET PUBLISHED；R8 的后续发布不 retroactively 改变 freeze-time 事实。

## 11. 交付状态

**W1-08-R8: AWAITING INDEPENDENT REVIEW**

在 content freeze 时，W1-08-R8 candidate 和本报告尚未发布。此后按本轮授权执行的独立 GitHub 发布是 **publication event**，其 commit、parent、页面、Raw URL 与上传前后 SHA-256 验证由本轮交付报告单独返回；该 event 不应被读成 content freeze 时已经发生的事实。

本轮未修改 main、R5、R6、R7 历史文件；未创建 PR、merge 或 tag；未启动 W2–W5；未读取、输出或传递凭据。

---

## 附录 A — R7 → R8 完整 unified diff

> `-` 为 R7 原行，`+` 为 R8 新行，上下文 2 行。由固定 commit 927d4ae 的 R7 candidate 到本 R8 candidate 的全量 diff。

````diff
--- AI-DOS-W1-08-R7-PROJECT_STATE-CANDIDATE.md
+++ AI-DOS-W1-08-R8-PROJECT_STATE-CANDIDATE.md
@@ -4,18 +4,21 @@
 Document version: 0.5.0-draft
 Document content status: PROPOSED — AWAITING INDEPENDENT REVIEW
-Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b
+Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 at review branch review/ai-dos-w1-08-r7, commit 927d4ae0a00674c90c4916d817b79ce91a7c2507
 W1-08-R6 publication commit: 373bf373f2b17b132e9be76c045cd51a0deeaa7b
-W1-08-R7 candidate publication: NO — not uploaded to GitHub
+W1-08-R7 publication commit: 927d4ae0a00674c90c4916d817b79ce91a7c2507
+W1-08-R8 content-freeze publication state: NOT YET PUBLISHED at content freeze — publication after freeze is a separate event
 Official PROJECT_STATE.md submission: NO
 Main-branch adoption: NOT AUTHORIZED
 Subtask: W1-08
-Revision round: W1-08-R7
-Base candidate: W1-08-R6 — PROJECT_STATE post-commit state revision candidate (review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; SHA-256 469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0)
-Candidate designation: W1-08-R7 — PROJECT_STATE post-commit state revision candidate
-Revision scope: W1-08-R6 review findings F-01 and F-02 — publication-status and upload-authorization record correction
+Revision round: W1-08-R8
+Base candidate: W1-08-R7 — PROJECT_STATE post-commit state revision candidate (review branch review/ai-dos-w1-08-r7, commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; SHA-256 74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27)
+Candidate designation: W1-08-R8 — PROJECT_STATE post-commit state revision candidate
+Revision scope: W1-08-R7 review findings F-01 and F-02 — publication-status and upload-authorization record correction; R7 publication-history anomaly record and time-bound publication-status rule
 Prepared: 2026-12-15
 Project-state snapshot as of: 2026-12-15, incorporating accepted results through W1-07
 Review state: AWAITING INDEPENDENT REVIEW
-Prior candidate review: W1-08-R6 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R7
+Content freeze: 2026-12-15 — publication statements in this snapshot are content-freeze statements; later publication events are separate and are not back-dated (Section 18)
+Prior candidate review: W1-08-R7 — FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R8
+Earlier candidate review: W1-08-R6 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R7
 Earlier candidate review: W1-08-R5 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R6
 Earlier candidate review: W1-08-R2 — HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
@@ -25,6 +28,7 @@
 W1-08-R5 candidate status: prior candidate / base candidate for W1-08-R6; independent review result: PASS_WITH_FINDINGS — findings F-01 and F-02; not the current candidate.
 W1-08-R6 candidate status: prior candidate / base candidate for W1-08-R7; independent review result: PASS_WITH_FINDINGS — findings F-01 and F-02; not the current candidate.
+W1-08-R7 candidate status: prior candidate / base candidate for W1-08-R8; independent review result: FAIL — CONTENT FINDINGS — findings F-01 and F-02; not the current candidate.
 Base committed version: 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e
-Current GitHub main HEAD (W1-07 observation): 8cbc46f920fed29cc8683e8a667b794052f6165e
+Current GitHub main HEAD (W1-08-R8 pre-publication observation): 8cbc46f920fed29cc8683e8a667b794052f6165e
 Prior accepted review: W1-04-R3 — PASS (2026-12-15; candidate identity W1-04-R1)
 Prior committed content SHA-256: 8ee13de1cef1515acdf33f52077e643d9be39c196eba4ae98193d7af3e8a283d
@@ -119,31 +123,36 @@
 | Document content version | 0.5.0-draft |
 | Document content status | PROPOSED — AWAITING INDEPENDENT REVIEW |
-| Candidate designation | W1-08-R7 — PROJECT_STATE post-commit state revision candidate |
-| Revision round | W1-08-R7 |
+| Candidate designation | W1-08-R8 — PROJECT_STATE post-commit state revision candidate |
+| Revision round | W1-08-R8 |
 | Review state | AWAITING INDEPENDENT REVIEW — no result exists for this revised text |
-| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NO |
+| Content freeze | 2026-12-15 — all own-candidate publication statements in this snapshot are content-freeze statements |
+| Prior candidate review result | W1-08-R7 — FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R8 |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — YES, review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; W1-08-R8 — NOT YET PUBLISHED AT CONTENT FREEZE |
 | W1-08-R6 publication commit | 373bf373f2b17b132e9be76c045cd51a0deeaa7b |
-| W1-08-R7 candidate publication | NO — not uploaded to GitHub |
+| W1-08-R7 publication commit | 927d4ae0a00674c90c4916d817b79ce91a7c2507 |
+| W1-08-R8 content-freeze publication state | NOT YET PUBLISHED at content freeze — publication after freeze is a separate event |
 | Official PROJECT_STATE.md submission | NO — main PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Main-branch adoption | NOT AUTHORIZED |
 | Committed base version | 0.4.0-draft — COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Project-state snapshot as of | 2026-12-15, incorporating accepted results through W1-07 |
-| Current GitHub main HEAD (W1-07 observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e |
+| Current GitHub main HEAD (W1-08-R8 pre-publication observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Overall project status | IN PROGRESS — READ-ONLY VALIDATION |
 
 A committed PROJECT_STATE.md snapshot exists and is fully readable. Its existence does not by itself establish that the project-state baseline is current or that all historical evidence is complete. W1-07 found that the committed 0.4.0-draft snapshot contained stale status statements; this 0.5.0-draft candidate records those findings and reconciles them.
 
-**Publication and adoption are separate.** Review-candidate publication is not official PROJECT_STATE.md adoption. The W1-08-R5 candidate was published to the GitHub review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 for independent review; that publication did not change main, did not adopt this 0.5.0-draft text as the official PROJECT_STATE.md, and does not authorize main-branch adoption. The W1-08-R6 candidate was later published to the GitHub review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b for independent review; this was review-candidate publication only. The W1-08-R7 candidate is a local revision and has not been published to GitHub. The official main-branch PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e.
+**Publication and adoption are separate.** Review-candidate publication is not official PROJECT_STATE.md adoption. The W1-08-R5 candidate was published to the GitHub review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 for independent review; that publication did not change main, did not adopt this 0.5.0-draft text as the official PROJECT_STATE.md, and does not authorize main-branch adoption. The W1-08-R6 candidate was later published to the GitHub review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b for independent review; this was review-candidate publication only. The W1-08-R7 candidate and its revision report were later published to the GitHub review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507 for independent review; this was review-candidate publication only. The R7 publication event included a temporary misnamed branch review/ai-dos-w1-08-r6-1 that was immediately renamed to review/ai-dos-w1-08-r7; it did not modify the existing R6 branch (Section 18). The W1-08-R8 candidate is this content-freeze snapshot and had not been published at its content-freeze time. The official main-branch PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e.
 
 ### 4.2 Current work
 
 * Current stage: W1 — Three-Party Workflow Validation
-* Current task: W1-08-R7 — R6 Review-Finding Correction and Authorization-Record Reconciliation
+* Current task: W1-08-R8 — R7 Publication-Status and Authorization-History Final Correction
 * Current task state: revised candidate prepared; AWAITING INDEPENDENT REVIEW
-* Review candidate publication: W1-08-R5 — published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NOT PUBLISHED
+* Prior candidate review result: W1-08-R7 — FAIL — CONTENT FINDINGS — findings F-01 and F-02; addressed by W1-08-R8
+* Review candidate publication: W1-08-R5 — published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — published to review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; W1-08-R8 — NOT YET PUBLISHED AT CONTENT FREEZE
 * W1-08-R6 publication commit: 373bf373f2b17b132e9be76c045cd51a0deeaa7b
+* W1-08-R7 publication commit: 927d4ae0a00674c90c4916d817b79ce91a7c2507
 * Official PROJECT_STATE.md submission: NO
 * Main-branch adoption: NOT AUTHORIZED
-* Current next step: independent review of Document 0.5.0-draft — W1-08-R7 candidate (Section 14)
+* Current next step: independent review of Document 0.5.0-draft — W1-08-R8 candidate (Section 14)
 * Completed through W1-07: W1-04, W1-05, W1-06, and W1-07 — see Section 8 for result levels and limits; GitHub tool investigation tasks are also recorded in Section 6.6 and Section 8
 * W2–W5 remain NOT STARTED and are not authorized
@@ -151,5 +160,5 @@
 ### 4.3 Review outcome and current candidate
 
-W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R7 revision addresses the W1-08-R6 review findings only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received authorization for official PROJECT_STATE.md submission or main-branch adoption.
+W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R7 is the prior candidate and base candidate for W1-08-R8; its independent review result is FAIL — CONTENT FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R8 revision addresses the W1-08-R7 review findings only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received authorization for official PROJECT_STATE.md submission or main-branch adoption.
 
 Earlier, **W1-04-R3 — PASS** was the accepted candidate review of Document 0.4.0-draft — candidate identity **W1-04-R1**. That candidate was subsequently committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. This is accepted historical input, not a review of the current candidate.
@@ -170,16 +179,19 @@
 | W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
 | W1-08-R6 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R6, at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
+| W1-08-R7 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R7, at review branch commit 927d4ae0a00674c90c4916d817b79ce91a7c2507 | FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction required |
 
 **W1-08-R2 historical review-result evidence qualification:** The W1-08-R2 label is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING. It is based on the DSH original session Human-channel instruction seq 4379 (2026-12-15; session-e3d4b39e-73b9-4a13-8d56-55fecfdbe051). The original ChatGPT independent review report was not found in the DSH session records. Its complete content and the candidate text to which it is bound cannot be independently verified. The label is retained as a Human-reported historical review result and is not represented as verified from an original review artifact. This qualification applies to every reference to the W1-08-R2 historical review result in this document.
 
-**W1-08-R5 independent review result.** The W1-08-R5 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required distinguishing review-branch publication from official PROJECT_STATE.md and main-branch adoption status; F-02 required a repository-visibility chronology distinguishing historical Private visibility from the current Public visibility. W1-08-R6 addressed those two findings only; its own review result is recorded below. The F-01 and F-02 labels are round-local; the W1-08-R5 and W1-08-R6 review findings are distinct.
-
-**W1-08-R6 independent review result.** The W1-08-R6 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required correcting the R6 publication-status statements (including the stale NOT PUBLISHED / NO — not uploaded statements) and recording the actual W1-08-R6 review-branch publication at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; F-02 required correcting the R6 upload-authorization record to reflect the one-time Human authorization for the completed W1-08-R6 review-branch publication and its limited scope. This W1-08-R7 candidate addresses those two findings only; no review result exists for the revised text.
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only; no review result exists for this revised text.
+**W1-08-R5 independent review result.** The W1-08-R5 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required distinguishing review-branch publication from official PROJECT_STATE.md and main-branch adoption status; F-02 required a repository-visibility chronology distinguishing historical Private visibility from the current Public visibility. W1-08-R6 addressed those two findings only; its own review result is recorded below. The F-01 and F-02 labels are round-local; the W1-08-R5, W1-08-R6, and W1-08-R7 review findings are distinct.
+
+**W1-08-R6 independent review result.** The W1-08-R6 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required correcting the R6 publication-status statements (including the stale NOT PUBLISHED / NO — not uploaded statements) and recording the actual W1-08-R6 review-branch publication at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; F-02 required correcting the R6 upload-authorization record to reflect the one-time Human authorization for the completed W1-08-R6 review-branch publication and its limited scope. W1-08-R7 addressed those two findings only. Its subsequent independent review result is FAIL — CONTENT FINDINGS — findings F-01 and F-02; see below.
+
+**W1-08-R7 independent review result.** The W1-08-R7 candidate received a ChatGPT independent review result of FAIL — CONTENT FINDINGS with findings F-01 and F-02: F-01 required correcting the R7 publication-status statements, recording the actual publication of both R7 files at review branch review/ai-dos-w1-08-r7, commit 927d4ae0a00674c90c4916d817b79ce91a7c2507, and distinguishing review-candidate publication from official PROJECT_STATE.md submission and main-branch adoption; F-02 required recording the one-time Human authorization for that completed R7 review-branch publication, limited to the two specified R7 files and path, as already used and not continuing. This W1-08-R8 candidate addresses those two findings only. It also records the R7 publication-process branch-name anomaly and adds the time-bound publication-status rule in Section 18. No independent review result exists for W1-08-R8.
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R7 received FAIL — CONTENT FINDINGS with findings F-01 and F-02. This W1-08-R8 revision addresses the W1-08-R7 review findings only; no review result exists for this revised text.
 
 ### 4.5 GitHub tooling state from accepted historical reports
 
-These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R7 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
+These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R8 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
 
 * gh is installed: GitHub CLI v2.107.0 at /Users/wang/.local/opt/gh/2.107.0/bin/gh, with symlink /Users/wang/.local/bin/gh. Official checksum, executable-integrity, and code-signature verification were reported successful.
@@ -272,5 +284,5 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | DSH post-commit read-only reconciliation | Accepted historical report; conversation-only; not persisted |
 
-W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only and awaits independent review.
+W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R7 received FAIL — CONTENT FINDINGS with findings F-01 and F-02. This W1-08-R8 revision addresses the W1-08-R7 review findings only and awaits independent review.
 
 ### 6.1 Bootstrap task interpretation
@@ -455,5 +467,5 @@
 | Independent top-level Harness fresh-session recovery | NOT VERIFIED | W1-06 established only a fresh isolated subagent context |
 | Cross-device recovery | NOT VERIFIED | Not tested in the evidence supplied |
-| Fixed-version recovery of a future state-document version | NOT VERIFIED | No official main-branch state-document commit after 8cbc46f exists; the W1-08-R5 and W1-08-R6 review-branch publications are not main-branch adoption and this W1-08-R7 candidate is not committed to main |
+| Fixed-version recovery of a future state-document version | NOT VERIFIED | No official main-branch state-document commit after 8cbc46f exists; the W1-08-R5, W1-08-R6, and W1-08-R7 review-branch publications are not main-branch adoption; this W1-08-R8 candidate is not committed to main |
 
 W1-06 evidence qualification: W1-06 was not a genuinely independent top-level Harness session; it used an isolated non-fork subagent context. Its PASS_WITH_FINDINGS result is an accepted historical report, and its original report is not persisted in GitHub. This revision has not re-executed W1-06. Top-level fresh-session recovery remains NOT VERIFIED, and this revision does not upgrade W1-06 beyond PASS_WITH_FINDINGS.
@@ -499,5 +511,6 @@
 | W1-08-R5 | PRIOR CANDIDATE — PASS_WITH_FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R6; not the current candidate | Successor to W1-08-R4; clarifies the W1-08-R3/W1-08-R4 relationship and adds the review-result provenance qualification; published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; independent review returned PASS_WITH_FINDINGS with findings F-01 and F-02. |
 | W1-08-R6 | PRIOR CANDIDATE — PASS_WITH_FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R7; not the current candidate | Successor to W1-08-R5; addressed review-publication status and repository-visibility chronology; published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; independent review returned PASS_WITH_FINDINGS with findings F-01 and F-02. |
-| W1-08-R7 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW | Successor to W1-08-R6; addresses W1-08-R6 review findings F-01 (publication status) and F-02 (upload-authorization record) only; no review result exists for this revised text. |
+| W1-08-R7 | PRIOR CANDIDATE — FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R8; not the current candidate | Successor to W1-08-R6; addressed W1-08-R6 review findings F-01 and F-02 only; independently reviewed with FAIL — CONTENT FINDINGS (findings F-01 and F-02); published to review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; not the current candidate. |
+| W1-08-R8 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW | Successor to W1-08-R7; addresses W1-08-R7 review findings F-01 (R7 publication status) and F-02 (R7 upload-authorization record) plus the R7 publication-history anomaly and the time-bound publication-status rule; no review result exists for this revised text. |
 | W2 | NOT STARTED | Controlled GitHub write-back validation |
 | W3 | NOT STARTED | Fixed-commit independent review loop |
@@ -511,5 +524,5 @@
 A task marked COMPLETED does not automatically imply that its evidence is persisted or independently verified. Refer to Section 6 for evidence limitations.
 
-W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R7 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has authorization for official PROJECT_STATE.md submission or main-branch adoption. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R7 revision addresses the W1-08-R6 review findings only. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
+W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R8 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has authorization for official PROJECT_STATE.md submission or main-branch adoption. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R7 is the prior candidate and base candidate for W1-08-R8; its independent review result is FAIL — CONTENT FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R8 revision addresses the W1-08-R7 review findings only and awaits independent review. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
 
 ## 9. Decisions and Proposals
@@ -555,5 +568,5 @@
 | R-04 | A committed PROJECT_STATE snapshot exists at 8cbc46f920fed29cc8683e8a667b794052f6165e, but its current-state fields are stale and the historical evidence baseline is incomplete | OPEN |
 | R-05 | Cross-session and cross-device recovery are not fully verified; W1-06 tested only an isolated subagent context | PARTIAL — top-level Harness session and cross-device recovery NOT VERIFIED |
-| R-06 | W1-08-R7 candidate has not yet passed independent review | OPEN |
+| R-06 | W1-08-R7 independent review is FAIL — CONTENT FINDINGS; W1-08-R8 candidate has not yet passed independent review | OPEN |
 | R-07 | DSH project-state document writing has not been verified | NOT VERIFIED |
 | R-08 | W1-03, W1-04-R3, W1-05, W1-06, W1-07, the WF-GITHUB tool results, and earlier A4 results exist only in conversation/report context and are not independently persisted repository evidence | OPEN |
@@ -582,12 +595,14 @@
 | Read the specified private repository through the existing authorized browser session | Previously performed for read-only verification |
 | Read a specified fixed commit | Previously performed for W1-01, W1-03, W1-05, W1-06, and W1-07, and for the W1-08 review cycles |
-| Create or modify local project files | Authorized only for the W1-08-R7 candidate and revision report; no general authorization |
-| Create or modify GitHub repository content by DSH or automation | No continuing authorization; the one-time W1-08-R5 and W1-08-R6 review-branch publications were separately authorized and completed (see below) |
-| Commit or push by DSH or automation | No continuing authorization; the W1-08-R5 (d7bf6d9) and W1-08-R6 (373bf37) review-branch commits were completed one-time authorizations; any further commit or push requires separate authorization |
+| Create or modify local project files | Authorized only for the W1-08-R8 candidate and revision report; no general authorization |
+| Create or modify GitHub repository content by DSH or automation | No continuing authorization; the one-time W1-08-R5, W1-08-R6, and W1-08-R7 review-branch publications were separately authorized and completed; the separate one-time W1-08-R8 review-branch publication authorization is received but not yet executed at content freeze (see below) |
+| Commit or push by DSH or automation | No continuing authorization; the W1-08-R5 (d7bf6d9), W1-08-R6 (373bf37), and W1-08-R7 (927d4ae) review-branch commits were completed one-time authorizations; the separate one-time W1-08-R8 review-branch publication authorization is received but not yet executed at content freeze; any further commit or push requires separate authorization |
 | Human creation and submission of Document 0.4.0-draft through the Safari GitHub web interface | Previously approved for the Human and executed — commit 8cbc46f920fed29cc8683e8a667b794052f6165e; not a continuing authorization |
 | Human creation and submission of Document 0.5.0-draft through the Safari GitHub web interface | No current authorization; the separately authorized review-branch publications are recorded below |
 | W1-08-R5 review-branch publication to review/ai-dos-w1-08-r5 | One-time Human authorization; COMPLETED — commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; limited to the two specified R5 review files on that branch/path; not continuing |
 | W1-08-R6 review-branch publication to review/ai-dos-w1-08-r6 | One-time Human authorization; COMPLETED — commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; limited to the two specified R6 review files on that branch/path; not continuing |
-| Publish W1-08-R7 review materials or make any other further GitHub change | No current authorization; separate explicit Human authorization is required |
+| W1-08-R7 review-branch publication to review/ai-dos-w1-08-r7 | One-time Human authorization; COMPLETED — commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; limited to the two specified R7 review files on that branch/path; not continuing |
+| W1-08-R8 review-branch publication to review/ai-dos-w1-08-r8 | One-time Human authorization; RECEIVED FOR THIS TASK — NOT YET EXECUTED at content freeze; limited to the two specified R8 review files at reviews/W1-08/R8/ on that branch/path; not continuing |
+| Publish W1-08-R9 or later review materials, or make any other further GitHub change | No current authorization; separate explicit Human authorization is required |
 | Create or merge a pull request | No current authorization |
 | Change repository settings or permissions | No current authorization |
@@ -596,7 +611,7 @@
 | Modify AI-DOS, AIPM, or MAIsland | No authorization from this experiment |
 
-**Review-branch publication authorization history (one-time and completed).** The Human gave separate one-time authorizations for the review materials of W1-08-R5 on branch review/ai-dos-w1-08-r5 (commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352) and W1-08-R6 on branch review/ai-dos-w1-08-r6 (commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b). The W1-08-R6 authorization was limited to the two specified files at reviews/W1-08/R6/ on that branch and path; the W1-08-R5 authorization was similarly limited to its two review files at reviews/W1-08/R5/. Both authorizations were used once and are exhausted. They are not continuing GitHub write authorization. They do not authorize official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, any change to repository settings, or any other write. W1-08-R7 has not been published, and any future GitHub write requires separate explicit Human authorization.
-
-The earlier Human-only approval for Document 0.4.0-draft was limited to the Human's own action of creating and submitting that document through the Safari GitHub web interface. That submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization or an approval of this 0.5.0-draft candidate. The separate one-time W1-08-R5 and W1-08-R6 review-branch publications were the only DSH/automation GitHub writes authorized by those later instructions; they did not authorize use of the GitHub API/OAuth/PAT/MCP or any other repository content. The reported historical GitHub CLI installation and invocation did not authenticate any account and do not create present authority to install or configure additional tools or MCP connections.
+**Review-branch publication authorization history (one-time and completed).** The Human gave separate one-time authorizations for the review materials of W1-08-R5 on branch review/ai-dos-w1-08-r5 (commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352), W1-08-R6 on branch review/ai-dos-w1-08-r6 (commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b), and W1-08-R7 on branch review/ai-dos-w1-08-r7 (commit 927d4ae0a00674c90c4916d817b79ce91a7c2507). Each authorization was limited to the two specified review files at its respective reviews/W1-08/R5/, reviews/W1-08/R6/, or reviews/W1-08/R7/ path on that branch and path. All three authorizations were used once and are exhausted. They are not continuing GitHub write authorization. They do not authorize official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, any change to repository settings, or any other write. A separate one-time authorization exists for this task W1-08-R8: branch review/ai-dos-w1-08-r8, the two specified files at reviews/W1-08/R8/. At the content freeze it is received but not yet executed; it is likewise limited, one-time, and not continuing. No authorization exists for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R8 candidate, a pull request, a merge, a tag, or any other future GitHub write; any such write requires separate explicit Human authorization.
+
+The earlier Human-only approval for Document 0.4.0-draft was limited to the Human's own action of creating and submitting that document through the Safari GitHub web interface. That submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization or an approval of this 0.5.0-draft candidate. The separate one-time W1-08-R5, W1-08-R6, and W1-08-R7 review-branch publications were the DSH/automation GitHub writes authorized and completed by those later instructions; the separate one-time W1-08-R8 review-branch publication authorization is recorded above and was not yet executed at content freeze. They did not authorize use of the GitHub API/OAuth/PAT/MCP or any other repository content. The reported historical GitHub CLI installation and invocation did not authenticate any account and do not create present authority to install or configure additional tools or MCP connections.
 
 ### 11.2 Requirements for future write authorization
@@ -623,7 +638,8 @@
 * Do not treat conversation-only reports as persisted repository evidence.
 * Do not treat the earlier Human authorization for submission of Document 0.4.0-draft as authorization to submit this new candidate or any further change.
-* Do not treat the one-time W1-08-R5 or W1-08-R6 review-branch publication authorization as continuing, reusable, or applicable to any other branch, path, or file.
+* Do not treat the one-time W1-08-R5, W1-08-R6, or W1-08-R7 review-branch publication authorization as continuing, reusable, or applicable to any other branch, path, or file.
+* Do not treat the separate one-time W1-08-R8 review-branch publication authorization as authority for any other branch, path, file, or GitHub write.
 * Do not treat review-branch publication as official PROJECT_STATE.md submission, main-branch adoption, permission to create a pull request, or permission to merge.
-* Do not treat the W1-08-R7 local candidate and report creation as any GitHub write authorization.
+* Do not treat the W1-08-R8 local candidate and report creation as any GitHub write authorization.
 * Do not treat installation or successful absolute-path execution of GitHub CLI, or support for MCP capability, as GitHub authentication, remote API access, or write authorization.
 * Do not modify other product repositories from this experiment workflow.
@@ -643,6 +659,7 @@
 9. Every repository change should be tied to a specific commit.
 10. A report’s presence in conversation history does not make it a repository artifact.
-
-These rules remain proposals until separately reviewed and approved.
+11. Treat a candidate’s own publication status as time-bound to its content freeze. Record a later publication as a separate event with branch, commit, files, authorization, and verification; do not back-date that event into the freeze-time statement or rewrite earlier freeze-time history to imply publication had already occurred. Apply this rule to subsequent candidate rounds, as detailed in Section 18.
+
+These rules remain proposals until separately reviewed and approved. This document applies the time-bound publication-status rule in item 11 to its own status statements and to subsequent candidate rounds (Section 18).
 
 ## 13. Document Maintenance and Change History
@@ -689,9 +706,9 @@
 | 0.3.0-draft | 2026-12-14 | Incorporated F-01 through F-08 and R2-01/R2-02 corrections; prior candidate; subsequently reviewed by W1-02-R1-A4 on 2026-12-15 | SUPERSEDED — not committed |
 | 0.4.0-draft | 2026-12-15 | Current-state correction after W1-02-R1-A4 PASS_WITH_FINDINGS; integrates W1-03 and W1-04-PREP reported results; subsequently reviewed by W1-04-R3 and committed | COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e; SUPERSEDED by 0.5.0-draft |
-| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks; W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R6 clarifies review-publication status and repository-visibility chronology and was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R7 corrects the W1-08-R6 publication-status and upload-authorization records | PROPOSED — AWAITING INDEPENDENT REVIEW; W1-08-R5 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r6 at 373bf373f2b17b132e9be76c045cd51a0deeaa7b; NOT ADOPTED IN MAIN |
+| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks; W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R6 clarifies review-publication status and repository-visibility chronology and was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R7 was independently reviewed with FAIL — CONTENT FINDINGS (findings F-01 and F-02); W1-08-R8 corrects the W1-08-R7 publication-status and upload-authorization records, records the R7 publication-process branch-name anomaly, and adds the time-bound publication-status rule | PROPOSED — AWAITING INDEPENDENT REVIEW; W1-08-R5 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r6 at 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r7 at 927d4ae0a00674c90c4916d817b79ce91a7c2507; W1-08-R8 NOT YET PUBLISHED AT CONTENT FREEZE; NOT ADOPTED IN MAIN |
 
 The 0.4.0-draft candidate was reviewed by W1-04-R3 (PASS) and committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. W1-07 subsequently found that its committed snapshot contained stale current-state statements. The document-status entry for 0.4.0-draft records the observed commit; it no longer describes that committed file as uncommitted.
 
-Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was subsequently independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only and is a proposed candidate awaiting independent review; no review result exists for this revised text.
+Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was subsequently independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R7 was subsequently independently reviewed with FAIL — CONTENT FINDINGS — findings F-01 and F-02. This W1-08-R8 revision addresses the W1-08-R7 review findings only and is a proposed candidate awaiting independent review; no review result exists for this revised text.
 
 #### Review-attempt history
@@ -710,19 +727,20 @@
 | W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
 | W1-08-R6 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R6, at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only; no review attempt ID or result exists for this revised text.
-
-Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e; the official main-branch PROJECT_STATE.md remains that version at that commit. Document 0.5.0-draft is not adopted in main. W1-08-R5 is published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 is published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; this W1-08-R7 candidate is not published. No review report is claimed to be persisted.
+| W1-08-R7 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R7, at review branch commit 927d4ae0a00674c90c4916d817b79ce91a7c2507 | FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction required |
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R7 was independently reviewed with FAIL — CONTENT FINDINGS — findings F-01 and F-02. This W1-08-R8 revision addresses the W1-08-R7 review findings only; no review attempt ID or result exists for this revised text.
+
+Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e; the official main-branch PROJECT_STATE.md remains that version at that commit. Document 0.5.0-draft is not adopted in main. W1-08-R5 is published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 is published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 is published to review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; this W1-08-R8 content-freeze candidate is not published. No review report is claimed to be persisted.
 
 ## 14. Next Required Workflow Step
 
-Next required step: **independent review of Document 0.5.0-draft — W1-08-R7 — PROJECT_STATE post-commit state revision candidate**.
+Next required step: **independent review of Document 0.5.0-draft — W1-08-R8 — PROJECT_STATE post-commit state revision candidate**.
 
 Required verification:
 
-* Confirm that this W1-08-R7 revision text is based on the complete W1-08-R6 candidate text (SHA-256 469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0), which was based on the complete W1-08-R5 candidate text (SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc), which was based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and that the changes are limited to the W1-08-R6 review findings F-01 and F-02 while the decisions, permission boundaries, and history are preserved.
+* Confirm that this W1-08-R8 revision text is based on the complete W1-08-R7 candidate text (SHA-256 74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27), which was based on the complete W1-08-R6 candidate text (SHA-256 469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0), which was based on the complete W1-08-R5 candidate text (SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc), which was based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and that the changes are limited to the W1-08-R7 review findings F-01 and F-02, plus the required R7 publication-history anomaly record and time-bound publication-status rule, while the decisions, permission boundaries, and history are preserved.
 * Confirm that the historical review result for W1-08-R2 is recorded consistently in §4.4, §13, §15, and §16 as HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3, while the §8 W1-08-R2 work-stage status remains COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW.
-* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; that W1-08-R5 is the prior candidate and base candidate for W1-08-R6, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R5 review), and is not the current candidate; that W1-08-R6 is the prior candidate and base candidate for W1-08-R7, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R6 review), and is not the current candidate; and that W1-08-R7 is the current candidate awaiting independent review.
-* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), W1-08-R5 as the reviewed prior candidate and base candidate for W1-08-R6 (PASS_WITH_FINDINGS — findings F-01 and F-02), W1-08-R6 as the reviewed prior candidate and base candidate for W1-08-R7 (PASS_WITH_FINDINGS — findings F-01 and F-02), and W1-08-R7 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption.
+* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; that W1-08-R5 is the prior candidate and base candidate for W1-08-R6, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R5 review), and is not the current candidate; that W1-08-R6 is the prior candidate and base candidate for W1-08-R7, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R6 review), and is not the current candidate; that W1-08-R7 is the prior candidate and base candidate for W1-08-R8, with an independent review result of FAIL — CONTENT FINDINGS — findings F-01 and F-02 (W1-08-R7 review), and is not the current candidate; and that W1-08-R8 is the current candidate awaiting independent review.
+* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), W1-08-R5 as the reviewed prior candidate and base candidate for W1-08-R6 (PASS_WITH_FINDINGS — findings F-01 and F-02), W1-08-R6 as the reviewed prior candidate and base candidate for W1-08-R7 (PASS_WITH_FINDINGS — findings F-01 and F-02), W1-08-R7 as the reviewed prior candidate and base candidate for W1-08-R8 (FAIL — CONTENT FINDINGS — findings F-01 and F-02), and W1-08-R8 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption.
 * Confirm that W1-03 remains PARTIAL, W1-04 is recorded COMPLETED with W1-04-R3 PASS, W1-05 COMPLETED — PASS, and W1-06/W1-07 COMPLETED — PASS_WITH_FINDINGS without simplifying either to PASS.
 * Confirm that W1-04-R1 is the candidate identity and W1-04-R3 is the revision round, and that W1-06's top-level fresh-session and W1-07's main-HEAD findings are accurately recorded.
@@ -732,8 +750,10 @@
 * Confirm that §15 attributes fixed-commit read to W1-01/W1-03 and review-package handoff only to W1-03.
 * Confirm that §16 covers the required historical reports, identifies evidence sources, treats original reports as NOT PERSISTED, and does not invent a path or hash.
-* Confirm that review-candidate publication for both W1-08-R5 (review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352) and W1-08-R6 (review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b) is recorded as YES with the exact commits, while W1-08-R7 is not published; that official PROJECT_STATE.md submission remains NO and main-branch adoption remains NOT AUTHORIZED; and that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished without conflating the committed 0.4.0-draft with an uncommitted file.
+* Confirm that review-candidate publication for W1-08-R5 (review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352), W1-08-R6 (review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b), and W1-08-R7 (review branch review/ai-dos-w1-08-r7, commit 927d4ae0a00674c90c4916d817b79ce91a7c2507) is recorded as YES with the exact commits, while W1-08-R8 is NOT YET PUBLISHED AT CONTENT FREEZE; that official PROJECT_STATE.md submission remains NO and main-branch adoption remains NOT AUTHORIZED; and that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished without conflating the committed 0.4.0-draft with an uncommitted file.
 * Confirm that current repository visibility is Public, that historical repository visibility during initial setup and W1-08-R5 candidate preparation was Private, and that visibility changed after W1-08-R5 candidate preparation with no precise change time asserted.
-* Confirm that W1-08-R1–R6 historical relationships, the W1-08-R2 evidence qualification, W1-08-R5's review result, §9 decisions, and W2–W5 NOT STARTED / NOT AUTHORIZED statuses remain preserved. Confirm that §11 permission boundaries now record the one-time R5/R6 review-branch publication authorizations accurately without turning them into continuing write authority.
-* Confirm that the §11 and §15 authorization records distinguish: the completed one-time W1-08-R6 review-branch publication authorization, limited to its two specified review files, branch and path; the earlier completed one-time R5 publication; and the continuing-not-authorized status of official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, or any further GitHub write. Confirm that W1-08-R7 is not published and that no new GitHub write is authorized.
+* Confirm that W1-08-R1–R7 historical relationships, the W1-08-R2 evidence qualification, the W1-08-R5 and W1-08-R6 review results and the W1-08-R7 FAIL — CONTENT FINDINGS result, §9 decisions, and W2–W5 NOT STARTED / NOT AUTHORIZED statuses remain preserved. Confirm that §11 permission boundaries now record the one-time R5/R6/R7 review-branch publication authorizations accurately and record the separate one-time R8 authorization as received but not yet executed at content freeze, without turning any of them into continuing write authority.
+* Confirm that the §11 and §15 authorization records distinguish the completed one-time W1-08-R5, W1-08-R6, and W1-08-R7 review-branch publication authorizations, each limited to its two specified review files/branch/path; the separate one-time W1-08-R8 publication authorization received for this task and not yet executed at content freeze; and the continuing-not-authorized status of official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, a tag, or any further GitHub write. Confirm that W1-08-R8 is NOT YET PUBLISHED AT CONTENT FREEZE.
+* Confirm that the R7 publication history records the temporary branch name review/ai-dos-w1-08-r6-1 and its immediate Rename branch correction to review/ai-dos-w1-08-r7, does not describe that as modification of the existing R6 branch, and does not imply that review/ai-dos-w1-08-r6-1 remains a separate branch.
+* Confirm that the time-bound rule in §12 and §18 is applied: content-freeze statements are not later current-state claims; post-freeze publication is a separate publication event; later publication must not be back-dated or used to rewrite earlier time-bound history.
 * Confirm that H-01–H-06 remain Human-confirmed with their conversation-only source limit, and that P-02–P-06 remain PROPOSED and unapproved.
 * Confirm that the unresolved risks in §10 are retained and that W1-05/W1-06/W1-07 completion has not closed them.
@@ -746,7 +766,7 @@
 No DSH write or further task is automatically authorized.
 
-The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize official PROJECT_STATE.md submission or main-branch adoption of this 0.5.0-draft candidate. The W1-08-R5 and W1-08-R6 review-branch publications were separately authorized on a one-time basis and completed at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 and 373bf373f2b17b132e9be76c045cd51a0deeaa7b respectively; the W1-08-R6 authorization was limited to its two specified review files, branch, and path. Neither is a continuing authorization. This W1-08-R7 candidate is not published. No authorization exists for its official PROJECT_STATE.md submission, main-branch adoption, a pull request, or a merge.
-
-No GitHub write, commit, push, PR, merge, API/OAuth/PAT/MCP authentication, installation, credential handling, or product-repository modification is authorized by this document. The only local file creation authorized for W1-08-R7 was its candidate and revision report.
+The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize official PROJECT_STATE.md submission or main-branch adoption of this 0.5.0-draft candidate. The W1-08-R5, W1-08-R6, and W1-08-R7 review-branch publications were separately authorized on a one-time basis and completed at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352, 373bf373f2b17b132e9be76c045cd51a0deeaa7b, and 927d4ae0a00674c90c4916d817b79ce91a7c2507 respectively; each authorization was limited to its two specified review files, branch, and path. None is a continuing authorization. At content freeze the W1-08-R8 review-branch publication has a separate one-time authorization for the two specified files at reviews/W1-08/R8/ on branch review/ai-dos-w1-08-r8; it is received but not yet executed at content freeze. This W1-08-R8 candidate is not published at its content freeze. No authorization exists for its official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, or a tag.
+
+No GitHub write, commit, push, PR, merge, API/OAuth/PAT/MCP authentication, installation, credential handling, or product-repository modification is authorized by this document. The only local file creation authorized for W1-08-R8 was its candidate and revision report.
 
 ## 15. Overall Status Summary
@@ -758,12 +778,13 @@
 | Dimension | Status |
 |---|---|
-| Document version under review | 0.5.0-draft — W1-08-R7 — AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
-| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NO |
+| Document version under review | 0.5.0-draft — W1-08-R8 — AWAITING INDEPENDENT REVIEW; CONTENT-FREEZE PUBLICATION STATE: NOT YET PUBLISHED |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — YES, review branch review/ai-dos-w1-08-r7 at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; W1-08-R8 — NOT YET PUBLISHED AT CONTENT FREEZE |
 | W1-08-R6 publication commit | 373bf373f2b17b132e9be76c045cd51a0deeaa7b |
-| W1-08-R7 candidate publication | NO — not uploaded to GitHub |
+| W1-08-R7 publication commit | 927d4ae0a00674c90c4916d817b79ce91a7c2507 |
+| W1-08-R8 content-freeze publication state | NOT YET PUBLISHED at content freeze — later publication is a separate event |
 | Official PROJECT_STATE.md submission | NO — main remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Main-branch adoption | NOT AUTHORIZED |
 | Committed baseline snapshot | 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e — complete 596 lines; stale status content identified by W1-07 |
-| Current GitHub main HEAD (W1-07 observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e — identical to the base commit; no new commits |
+| Current GitHub main HEAD (W1-08-R8 pre-publication observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e — identical to the base commit; no new commits |
 | Three-party workflow experiment | IN PROGRESS — READ-ONLY VALIDATION |
 | Initial repository content baseline | VERIFIED |
@@ -793,5 +814,7 @@
 | W1-08-R6 status | PRIOR CANDIDATE — PASS_WITH_FINDINGS (findings F-01 and F-02); review-branch publication at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; not the current candidate |
 | W1-08-R6 review result | PASS_WITH_FINDINGS — findings F-01 and F-02; addressed by W1-08-R7 |
-| Current W1-08-R7 candidate | AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
+| W1-08-R7 status | PRIOR CANDIDATE — FAIL — CONTENT FINDINGS (findings F-01 and F-02); review-branch publication at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; not the current candidate |
+| W1-08-R7 review result | FAIL — CONTENT FINDINGS — findings F-01 and F-02; addressed by W1-08-R8 |
+| Current W1-08-R8 candidate | AWAITING INDEPENDENT REVIEW; content-freeze publication state NOT YET PUBLISHED |
 | Project-state recovery from initial commit | PARTIAL — identity and content only; task state UNKNOWN (historical) |
 | Task-state recovery from initial commit | NOT VERIFIED (historical) |
@@ -808,20 +831,25 @@
 | Formal product implementation authorization | NONE |
 | Authorization for DSH to write the W1-08-R6 candidate to GitHub | ONE-TIME HUMAN AUTHORIZATION — COMPLETED for the two specified R6 review files at reviews/W1-08/R6/ on branch review/ai-dos-w1-08-r6; limited to that branch/path and files; not continuing |
-| Authorization for DSH to write the W1-08-R7 candidate to GitHub | NONE |
+| Authorization for DSH to write the W1-08-R7 candidate to GitHub | ONE-TIME HUMAN AUTHORIZATION — COMPLETED for the two specified R7 review files at reviews/W1-08/R7/ on branch review/ai-dos-w1-08-r7; limited to that branch/path and files; not continuing |
+| Authorization for DSH to write the W1-08-R8 candidate to GitHub | ONE-TIME HUMAN AUTHORIZATION — RECEIVED FOR THIS TASK; NOT YET EXECUTED at content freeze — for the two specified R8 review files at reviews/W1-08/R8/ on branch review/ai-dos-w1-08-r8; limited to that branch/path and files; not continuing |
 | Previous Human-only submission of 0.4.0-draft via Safari | COMPLETED — committed at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Review-branch publication of W1-08-R5 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; one-time authorization |
 | Review-branch publication of W1-08-R6 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; one-time authorization, limited to the two specified R6 review files at reviews/W1-08/R6/ |
+| Review-branch publication of W1-08-R7 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r7, commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; one-time authorization, limited to the two specified R7 review files at reviews/W1-08/R7/ |
+| W1-08-R8 review-branch publication authorization | ONE-TIME HUMAN AUTHORIZATION — RECEIVED FOR THIS TASK; NOT YET EXECUTED at content freeze; limited to the two specified R8 review files at reviews/W1-08/R8/ on branch review/ai-dos-w1-08-r8; not continuing |
+| R7 publication branch-name anomaly | During W1-08-R7 publication GitHub temporarily created review/ai-dos-w1-08-r6-1; it was immediately renamed to review/ai-dos-w1-08-r7. The existing R6 branch was not modified. The old name is only a redirect and is not a separate branch. |
 | Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R6 candidate | NONE |
 | Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R7 candidate | NONE |
-| Authorization for a pull request or merge | NONE |
+| Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R8 candidate | NONE |
+| Authorization for a pull request, merge, or tag | NONE |
 | W2–W5 | NOT STARTED / NOT AUTHORIZED |
 
-W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received authorization for official PROJECT_STATE.md submission or main-branch adoption. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R7 is the current candidate awaiting independent review.
+W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received authorization for official PROJECT_STATE.md submission or main-branch adoption. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R7 is the prior candidate and base candidate for W1-08-R8; its independent review result is FAIL — CONTENT FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R8 is the current candidate awaiting independent review.
 
 Overall project status: **IN PROGRESS — READ-ONLY VALIDATION**
 
-Current candidate: **W1-08-R7 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and awaiting independent review; it is not published to GitHub and main-branch adoption is not authorized.
-
-Current next step: independent review of Document 0.5.0-draft — W1-08-R7. No result exists for this candidate.
+Current candidate: **W1-08-R8 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and awaiting independent review; at content freeze it is NOT YET PUBLISHED, and main-branch adoption is not authorized. Its own post-freeze publication event, if any, is separate from this content-freeze statement (Section 18).
+
+Current next step: independent review of Document 0.5.0-draft — W1-08-R8. No result exists for this candidate.
 
 ## 16. Historical Report Evidence Index
@@ -853,4 +881,5 @@
 | W1-08-R5 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R6 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R5 candidate at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; it does not approve the W1-08-R6 revised text |
 | W1-08-R6 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R7 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R6 candidate at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; it does not approve the W1-08-R7 revised text |
+| W1-08-R7 | FAIL — CONTENT FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R8 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R7 candidate at review branch commit 927d4ae0a00674c90c4916d817b79ce91a7c2507; it does not approve the W1-08-R8 revised text. R7 publication history: temporary branch review/ai-dos-w1-08-r6-1 was immediately renamed to review/ai-dos-w1-08-r7; the existing R6 branch was not modified. |
 
 This index does not convert any reported result into independently persisted evidence. A summary in this document, including its acceptance as a historical result, is not the original report. Evidence limitations remain as recorded in Sections 6, 10, and 12.
@@ -858,5 +887,5 @@
 ## 17. Candidate Provenance Note
 
-This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R7 candidate.
+This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R8 candidate.
 
 - W1-08-R3 candidate text: 779 lines; 66,937 UTF-8 bytes including one trailing LF; SHA-256 `5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515`.
@@ -864,6 +893,31 @@
 - W1-08-R5 candidate text: 800 lines; 74,674 UTF-8 bytes including one trailing LF; SHA-256 `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`.
 - W1-08-R6 candidate text: 838 lines; 83,854 UTF-8 bytes including one trailing LF; SHA-256 `469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0`.
+- W1-08-R7 candidate text: 869 lines; 94,181 UTF-8 bytes including one trailing LF; SHA-256 `74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27`.
 - W1-08-R4 was based on the complete W1-08-R3 candidate text. The R3→R4 modifications affected the document header and §§4, 6, 8, 10, 13, 14, 15, and 16; §§1, 2, 3, 5, 7, 9, 11, and 12 were unchanged.
 - W1-08-R6 was based on the complete W1-08-R5 candidate text. The R5→R6 modifications affected the document header and §§1, 3, 4, 5, 6, 7, 8, 10, 13, 14, 15, 16, and 17; §§2, 9, 11, and 12 were unchanged.
 - W1-08-R7 was based on the complete W1-08-R6 candidate text. The R6→R7 modifications affected the document header and §§4, 6, 7, 8, 10, 11, 13, 14, 15, 16, and 17; §§1, 2, 3, 5, 9, and 12 were unchanged.
-- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R7 candidate hash.
+- W1-08-R8 was based on the complete W1-08-R7 candidate text. The R7→R8 modifications affected the document header and §§4, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, and 18 (new); §§1, 2, 3, 5, and 9 were unchanged.
+- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R8 candidate hash.
+
+## 18. Time-Bound Publication Status Rule and R7 Publication Event
+
+### 18.1 Rule
+
+1. A candidate's own publication status is a statement as of that candidate's content freeze. It must be labeled as a content-freeze statement and must not be read as a claim about later state.
+2. A publication occurring after the content freeze is a separate, dated publication event. Record its branch, commit, files, authorization, and verification separately; do not back-date it into the freeze-time statement.
+3. A later publication does not retroactively make an earlier content-freeze statement false. Preserve the earlier freeze-time record and add the later event; do not delete or rewrite earlier history to imply publication had already happened.
+4. A candidate's own post-freeze publication must not be encoded as a pre-publication fact, and no candidate may assert a commit SHA that did not exist at its content freeze. The delivery record for the subsequent authorized operation may record that event; a later candidate must preserve it with an explicit event date.
+5. This rule applies to W1-08-R8 and to every subsequent W1-08 candidate round.
+
+### 18.2 Application to W1-08-R8
+
+* W1-08-R8 content freeze: 2026-12-15.
+* Content-freeze publication state of this candidate snapshot: NOT YET PUBLISHED. The candidate and revision report had not been published at the content-freeze time. The separate one-time W1-08-R8 review-branch publication authorization recorded in Section 11.1 was received for this task but not yet executed at that freeze.
+* Publication events already recorded in this snapshot: W1-08-R5 was published to review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 was published to review/ai-dos-w1-08-r6 at 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 was published to review/ai-dos-w1-08-r7 at 927d4ae0a00674c90c4916d817b79ce91a7c2507. These are later events relative to the respective candidates' content freezes, not facts that existed at those freezes.
+* For clarity, the W1-08-R7 content-freeze record stated that the R7 candidate was not published. That statement is a historical freeze-state record. The R7 publication event at commit 927d4ae0a00674c90c4916d817b79ce91a7c2507 occurred after that freeze. This R8 snapshot records the later event; it does not alter the R7 file or retroactively change the R7 freeze-state.
+* The W1-08-R8 post-freeze publication event is not embedded in this frozen text: its commit could not be known at content freeze. It is to be recorded separately in the authorized delivery record after execution. A later candidate must record it as a new event without changing the R8 content-freeze state above.
+* A reader must not use the R8 content-freeze publication state above as evidence that R8 remained unpublished after the freeze. It records the state at freeze only.
+
+### 18.3 R7 publication-process branch-name anomaly (historical record)
+
+During the W1-08-R7 publication event, GitHub temporarily created a branch named review/ai-dos-w1-08-r6-1 instead of the intended review/ai-dos-w1-08-r7. The error was corrected immediately through GitHub's Rename branch operation: review/ai-dos-w1-08-r6-1 was renamed to review/ai-dos-w1-08-r7, and the R7 publication commit is 927d4ae0a00674c90c4916d817b79ce91a7c2507. This was a correction of the newly created R7 review branch's name only. It did not modify, overwrite, or re-point the existing R6 history branch review/ai-dos-w1-08-r6, which remained at 373bf373f2b17b132e9be76c045cd51a0deeaa7b. After the rename, GitHub's branch list contained only main, review/ai-dos-w1-08-r5, review/ai-dos-w1-08-r6, and review/ai-dos-w1-08-r7; the old name is only a redirect alias and is not a separate branch. This anomaly and its correction are preserved as part of the publication history, not concealed.
````
