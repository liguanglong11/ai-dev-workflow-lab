# AI-DOS W1-08-R6 — 最小修订报告

- 日期：2026-12-15（Asia/Shanghai）
- 任务：AI-DOS W1-08-R6 — 最小修订
- 状态：**CANDIDATE PREPARED — AWAITING INDEPENDENT REVIEW**
- 本报告只记录 F-01、F-02 的必要修订及候选状态的常规轮次衔接。R6 未上传，未通过独立审查。

## 1. 固定基线与读取验证

### 1.1 固定 Commit 与路径

| 项目 | 值 |
|---|---|
| 仓库 | liguanglong11/ai-dev-workflow-lab |
| 基线分支 | review/ai-dos-w1-08-r5 |
| 固定 Commit | `d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352` |
| 基线文件 | `reviews/W1-08/R5/AI-DOS-W1-08-R5-PROJECT_STATE-CANDIDATE.md` |
| 基线 SHA-256 | `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc` |

已使用当前已登录的 Safari GitHub 会话打开该固定 commit 的 GitHub 页面及 commit-pinned GitHub Raw 页面，将完整 R5 正文读入内存后重新计算：

- 800 行；
- 74,674 UTF-8 bytes；
- 末尾恰有一个 LF；
- SHA-256 `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`。

结果与任务给出的固定基线完全一致。修订只使用该固定 commit 的完整候选正文；本地同内容副本在 GitHub 回读后做了逐字节比对，一致。

同期只读确认：分支 `review/ai-dos-w1-08-r5` 的最新 commit 是 `d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352`，其父 commit 为 `8cbc46f920fed29cc8683e8a667b794052f6165e`；当前 main 页面仍指向 `8cbc46f920fed29cc8683e8a667b794052f6165e`。仓库页面当前显示 **Public**。

## 2. R6 文件完整性

| 字段 | 值 |
|---|---|
| 候选文件 | `AI-DOS-W1-08-R6-PROJECT_STATE-CANDIDATE.md` |
| 候选编号 | **W1-08-R6** |
| 文档版本 | **0.5.0-draft** |
| 行数 | **838** |
| UTF-8 bytes | **83,854** |
| 末尾 LF | **是，恰有一个** |
| SHA-256 | **`469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0`** |
| Review state | **AWAITING INDEPENDENT REVIEW** |
| Review candidate publication | W1-08-R5 = YES；W1-08-R6 = NO |
| Official PROJECT_STATE.md submission | NO |
| Main-branch adoption | NOT AUTHORIZED |

计算方式：对候选文件完整 bytes（包含末尾 LF）直接做 SHA-256。`wc -l -c` 与 Python 读取结果一致。

## 3. 修改清单及对应章节

### 3.1 F-01 — 区分审查分支发布与正式 PROJECT_STATE.md/main 状态

| 章节/位置 | R5 → R6 修改 |
|---|---|
| Document header | 将 `Document content status: PROPOSED — NOT YET COMMITTED` 与 `Submitted to GitHub: NO — this candidate is not committed` 替换为：`Document content status: PROPOSED — AWAITING INDEPENDENT REVIEW`；`Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf...`；`W1-08-R6 candidate publication: NO — not uploaded to GitHub`；`Official PROJECT_STATE.md submission: NO`；`Main-branch adoption: NOT AUTHORIZED`。 |
| §4.1 Document, commit, and time scope | `Document content status`、`Candidate designation`、`Revision round` 更新为 R6；新增三行 `Review candidate publication`、`Official PROJECT_STATE.md submission`、`Main-branch adoption`；新增 “Publication and adoption are separate.” 说明：W1-08-R5 的审查分支发布不等于正式 PROJECT_STATE.md 采纳或 main 写入；main 仍为 0.4.0-draft at 8cbc46f。 |
| §4.2 Current work | 更新当前任务/下一审查步骤为 W1-08-R6；新增 `Review candidate publication`、`Official PROJECT_STATE.md submission`、`Main-branch adoption` 三个状态 bullet。 |
| §4.3–§4.4 | 记录 W1-08-R5 的独立审查结果 PASS_WITH_FINDINGS — findings F-01 与 F-02；将 W1-08-R6 记为 waiting review；保留 R1–R4 的历史关系、R2 的 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定。 |
| §7.2 Recovery from committed snapshot | 将 “No state-document commit after 8cbc46f exists; this 0.5.0-draft candidate is not committed” 明确为：main 上没有新的官方 state-document commit；W1-08-R5 的 review-branch publication 不是 main-branch adoption；W1-08-R6 candidate 未 commit 到 main。 |
| §8 Task Ledger | 必要性地更新候选状态：W1-08-R5 行为 reviewed prior candidate（PASS_WITH_FINDINGS，findings F-01/F-02；并标出 review branch 发布）；新增 W1-08-R6 current candidate 行；将 §8 叙述中 current candidate 指针改为 R6。仅工作阶段相关表述随之同步，没有改写历史结果；W2–W5 行未改变。 |
| §10 Blockers and Risks | R-06 改为 `W1-08-R6 candidate has not yet passed independent review | OPEN`。 |
| §13.3 Change history | 0.5.0-draft 行补记 W1-08-R5 的独立审查与 W1-08-R6 修订范围；Document status 改为 awaiting review 并注明 W1-08-R5 review-branch publication 与 main 未采纳；review-attempt history 新增 W1-08-R5 行；段末把 W1-08-R5 的 `not committed` 叙述改成 review-publication/main-adoption 的区分。 |
| §14 Next Required Workflow Step | 下一轮审查对象改为 W1-08-R6；基础链改为 W1-08-R5 (SHA ee77…) → W1-08-R4 → W1-08-R3；新增检查 publication/adoption/visibility 的 bullet；重写原 “no authorization for submission” 段以区分 review-branch publication 与 official/main adoption。 |
| §15 Overall Status Summary | `Document version under review` 更新为 R6；新增 publication、official submission、main adoption 和 current/historical visibility 行；新增 W1-08-R5 status、W1-08-R5 review result、Current W1-08-R6 candidate 行；将原 `Authorization for submission of W1-08-R5 candidate | NONE` 改为已完成 review-branch publication 的记录，并单列 W1-08-R6 official/main authorization NONE。 |
| §16 Historical Report Evidence Index | 新增 W1-08-R5 的 review-result 记录（PASS_WITH_FINDINGS — findings F-01/F-02；conversation-only；not persisted）。 |
| §17 Candidate Provenance Note | 新增 W1-08-R5 candidate text 的 800 行/74,674 bytes/`ee77…` 原始 SHA-256 记录及 R5→R6 的 provenance 说明；将 “not the SHA-256 of the W1-08-R5 candidate” 改为 R6 candidate。 |

### 3.2 F-02 — 仓库可见性的时间边界

| 章节/位置 | R5 → R6 修改 |
|---|---|
| §1 Project Identity | 将单一 `Repository visibility | Private` 行改为 `Repository visibility (current) | Public` 与 `Historical repository visibility | Private — during initial setup, W1-08-R5 candidate preparation, and initial verification`；新增 visibility chronology 段：当前 Public，初始 setup 与 W1-08-R5 准备/initial verification 时为 Private，public change 在 W1-08-R5 candidate preparation 之后；不声明精确时间。 |
| §3.1 Current scope | 将 `Private GitHub repository access.` 明确为当前 Public、历史 Private 的 repository access 表述，并保留 visibility changed after W1-08-R5 preparation。 |
| §5 Verified Repository Baseline | 将原 `Visibility | Private` 行标注为 `Visibility at initial baseline verification (historical) | Private`；新增 Repository visibility note，区分当前 Public 与 historical Private。 |
| §6.6 WF-BOOTSTRAP-03 | 保留 historical task name 中的 “Private”；新增 historical visibility note，说明 “Private” 是 W1-01/W1-03 当时的事实，当前为 Public，且变更发生在 W1-08-R5 candidate preparation 之后，不声明精确时间。 |
| §14–§15 verification/summary | §14 新增 F-02 verification bullet；§15 新增 current Public 与 historical Private 行，并将 `Private fixed-commit read` 重命名为 `Fixed-commit read during the historical Private-visibility period`。 |
| §16 | 已检查：该节没有独立的 repository-visibility 断言；除新增 W1-08-R5 review 记录外未为 F-02 增加新的可见性陈述。§1、§5、§6.6 的 chronology 覆盖 visibility 事实。 |

### 3.3 候选轮次/身份的必要衔接（非新增 finding）

- Header：`Revision round`、`Candidate designation` → W1-08-R6；`Base candidate` → W1-08-R5（并记 review branch commit 与 SHA-256）；`Revision scope` 改为 F-01/F-02。
- Header 与 §4.3：W1-08-R5 记为 prior candidate / base candidate for W1-08-R6，并记录其独立审查结果为 PASS_WITH_FINDINGS — findings F-01 and F-02；W1-08-R6 为 current candidate awaiting review。
- §4.2、§4.3、§13.3、§14、§15 的当前 candidate/next step 指针改为 R6；§4.5 等 “this W1-08-R5 revision” → “this W1-08-R6 revision”。
- §15 将 “Authorization for submission of W1-08-R5 candidate | NONE” 替换为 review-branch publication 记录及单独的 R6 official/main authorization NONE。
- 候选身份更新没有改变 W1-08-R1 至 R5 的历史关系或旧审查结果。

## 4. 一致性验证

### 4.1 F-01

1. **三个概念分开：** top header、§4.1、§4.2、§15 都明确列出 W1-08-R5 **Review candidate publication = YES**（review branch `review/ai-dos-w1-08-r5`，commit d7bf…）、**W1-08-R6 publication = NO**、**Official PROJECT_STATE.md submission = NO**、**Main-branch adoption = NOT AUTHORIZED**。
2. **没有把发布误写成正式采纳：** §4.1 与 §13.3 明确说 review-candidate publication 不是 official PROJECT_STATE.md adoption，也未改变 main；main 仍为 0.4.0-draft at 8cbc46f；§15 对 W1-08-R5 的 publication 和 R6 的 official/main 授权分别列行。
3. **旧措辞清除：** 全文中不再出现 `Submitted to GitHub: NO`、`GitHub submission authorization`；当前 candidate 不再使用 `NOT COMMITTED`。剩余的 `not committed`（7 处，大小写合并计）均属历史候选/早期版本或在 “not committed to main” 的明确限定中，例如 W1-08-R4 的历史行、0.1–0.3 的 SUPERSEDED 记录；没有用于 W1-08-R6。
4. **各处同步：** top header、§4.1、§4.2、§4.3、§4.4、§7.2、§8、§10、§13.3、§14、§15、§16、§17 的相应状态已同步。
5. **未扩大审查结论：** 本候选只记录 R5 review 的 results = PASS_WITH_FINDINGS 和 task-supplied findings F-01/F-02；不把它们解释为通过，也不把 R6 写成有 review result。
6. **候选状态：** W1-08-R6 为 `AWAITING INDEPENDENT REVIEW`；全文不存在将 W1-08-R6 标为已通过或已获 official/main 授权的表述。

### 4.2 F-02

1. **当前状态：** §1、§5、§15 明确 `Current repository visibility: Public`。
2. **历史事实保留：** §1、§5、§6.6 明确 historical visibility during initial setup, W1-08-R5 candidate preparation, and initial verification 为 Private；没有删掉或改写最初 Private 的历史事件/结论。
3. **时间边界：** 多处写明 `Visibility changed after W1-08-R5 candidate preparation`，并明确 `no precise change time is asserted`；没有猜测 public 的精确时间。
4. **历史语句不误读：** §1 chronology 与 §6.6 note 说明历史 “Private” wording 指向当时的事实验证；§15 仅将 `Private fixed-commit read` 标签历史化为 `Fixed-commit read during the historical Private-visibility period`。§9 的 H-04 初始创建 Private 记录（§9 未改）仍被保留为历史事实。
5. **§16 已核验：** §16 没有独立的 visibility 声明；未做与 F-02 无关的改动，visibility chronology 由 §1/§5/§6.6 (及 §15 status summary) 承担。

### 4.3 未修改章节与权限边界

- 与 R5 **逐字节相同**的 top-level sections：**§2、§9、§11、§12**（因此 H-01–H-06、P-02–P-06 与 §11 的权限边界均未改变）。
- W2–W5 的 `NOT STARTED / NOT AUTHORIZED` 四行在 §8 中保持不变（§8 仅在候选轮次状态和相关措辞上做必要更新）。
- W1-08-R2 的 `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING` 限定全部保留（出现次数与 R5 相同：17）。
- W1-08-R1–R4 既有历史关系、审查结果、R3/R4 的候选文本 SHA-256 记录和旧 commit 记录均未改变；R5 的 800 行/74,674 bytes/ee77… provenance 为新增记录。
- 修改的 top-level sections 为：preamble（document header）、§1、§3、§4、§5、§6、§7、§8、§10、§13、§14、§15、§16、§17。
- 本轮没有上传、commit、branch、PR、tag、权限/可见性改动或其他项目的改动；仅在本地新写 R6 candidate 与本报告。

## 5. 差异统计与状态

| 项目 | 数值 |
|---|---:|
| R5 行数 / bytes | 800 / 74,674 |
| R6 行数 / bytes | 838 / 83,854 |
| 新增行（unified diff `+`） | 86 |
| 删除行（unified diff `-`） | 48 |
| SequenceMatcher 非 equal opcode | 45 |
| 统一 diff hunk（2 行上下文） | 24 |
| unified diff 总行数 | 303 |

**W1-08-R6: AWAITING INDEPENDENT REVIEW**

本次仅完成本地候选修订，不表示独立审查通过；也没有授权或执行上传、main 写入或正式 PROJECT_STATE.md 采纳。

---

## 附录 A — R5 → R6 完整 unified diff

> 说明：`-` 为 R5 原行，`+` 为 R6 新行，上下文为 2 行。diff 基于固定 commit 的 R5 完整正文和新建 R6 候选。

````diff
--- AI-DOS-W1-08-R5-PROJECT_STATE-CANDIDATE.md
+++ AI-DOS-W1-08-R6-PROJECT_STATE-CANDIDATE.md
@@ -3,18 +3,23 @@
 ```text
 Document version: 0.5.0-draft
-Document content status: PROPOSED — NOT YET COMMITTED
-Submitted to GitHub: NO — this candidate is not committed
+Document content status: PROPOSED — AWAITING INDEPENDENT REVIEW
+Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352
+W1-08-R6 candidate publication: NO — not uploaded to GitHub
+Official PROJECT_STATE.md submission: NO
+Main-branch adoption: NOT AUTHORIZED
 Subtask: W1-08
-Revision round: W1-08-R5
-Base candidate: W1-08-R4 — PROJECT_STATE post-commit state revision candidate
-Candidate designation: W1-08-R5 — PROJECT_STATE post-commit state revision candidate
-Revision scope: candidate relationship, authoritative task-ledger completion, and review-result provenance qualification
+Revision round: W1-08-R6
+Base candidate: W1-08-R5 — PROJECT_STATE post-commit state revision candidate (review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc)
+Candidate designation: W1-08-R6 — PROJECT_STATE post-commit state revision candidate
+Revision scope: F-01 GitHub review-publication status distinction and F-02 repository-visibility chronology clarification
 Prepared: 2026-12-15
 Project-state snapshot as of: 2026-12-15, incorporating accepted results through W1-07
 Review state: AWAITING INDEPENDENT REVIEW
-Prior candidate review: W1-08-R2 — HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
+Prior candidate review: W1-08-R5 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required
+Earlier candidate review: W1-08-R2 — HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
 Earlier candidate review: W1-08-R1 — PASS_WITH_FINDINGS (2026-12-15; findings F-01 through F-04; addressed by W1-08-R2)
 W1-08-R3 candidate relationship: prior candidate / base candidate for W1-08-R4; no independent review result recorded; not the current candidate.
 W1-08-R4 candidate status: prior candidate / base candidate for W1-08-R5; recorded review state at handoff: AWAITING INDEPENDENT REVIEW; not independently reviewed; not the current candidate.
+W1-08-R5 candidate status: prior candidate / base candidate for W1-08-R6; independent review result: PASS_WITH_FINDINGS — findings F-01 and F-02; not the current candidate.
 Base committed version: 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e
 Current GitHub main HEAD (W1-07 observation): 8cbc46f920fed29cc8683e8a667b794052f6165e
@@ -32,9 +37,12 @@
 | Repository | liguanglong11/ai-dev-workflow-lab |
 | Repository owner | liguanglong11 |
-| Repository visibility | Private |
+| Repository visibility (current) | Public |
+| Historical repository visibility | Private — during initial setup, W1-08-R5 candidate preparation, and initial verification |
 | Default branch | main |
 | Purpose | Validate a controlled ChatGPT–DeepSeek Harness–GitHub development workflow |
 | Repository role | Isolated workflow experiment |
 | Formal product ownership | None |
+
+**Repository visibility chronology.** Current repository visibility: Public. Historical repository visibility during initial setup, W1-08-R5 candidate preparation, and initial verification: Private. Visibility changed after W1-08-R5 candidate preparation; no precise change time is asserted.
 
 This repository is an isolated experiment for validating the development workflow among ChatGPT, DeepSeek Harness (DSH), and GitHub.
@@ -75,5 +83,5 @@
 ### 3.1 Current scope
 
-* Private GitHub repository access.
+* GitHub repository access (repository visibility is Public; it was Private during initial setup and W1-08-R5 candidate preparation, and visibility changed after that preparation).
 * Fixed-commit reading.
 * Project-state documentation.
@@ -107,8 +115,11 @@
 |---|---|
 | Document content version | 0.5.0-draft |
-| Document content status | PROPOSED — NOT YET COMMITTED |
-| Candidate designation | W1-08-R5 — PROJECT_STATE post-commit state revision candidate |
-| Revision round | W1-08-R5 |
+| Document content status | PROPOSED — AWAITING INDEPENDENT REVIEW |
+| Candidate designation | W1-08-R6 — PROJECT_STATE post-commit state revision candidate |
+| Revision round | W1-08-R6 |
 | Review state | AWAITING INDEPENDENT REVIEW — no result exists for this revised text |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NO |
+| Official PROJECT_STATE.md submission | NO — main PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
+| Main-branch adoption | NOT AUTHORIZED |
 | Committed base version | 0.4.0-draft — COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Project-state snapshot as of | 2026-12-15, incorporating accepted results through W1-07 |
@@ -118,10 +129,15 @@
 A committed PROJECT_STATE.md snapshot exists and is fully readable. Its existence does not by itself establish that the project-state baseline is current or that all historical evidence is complete. W1-07 found that the committed 0.4.0-draft snapshot contained stale status statements; this 0.5.0-draft candidate records those findings and reconciles them.
 
+**Publication and adoption are separate.** Review-candidate publication is not official PROJECT_STATE.md adoption. The W1-08-R5 candidate was published to the GitHub review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 for independent review; that publication did not change main, did not adopt this 0.5.0-draft text as the official PROJECT_STATE.md, and does not authorize main-branch adoption. The W1-08-R6 candidate is a local revision and has not been published to GitHub. The official main-branch PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e.
+
 ### 4.2 Current work
 
 * Current stage: W1 — Three-Party Workflow Validation
-* Current task: W1-08-R5 — Candidate Relationship, Task Ledger, and Review-Result Provenance Clarification
+* Current task: W1-08-R6 — Review-Publication Status and Repository-Visibility Clarification
 * Current task state: revised candidate prepared; AWAITING INDEPENDENT REVIEW
-* Current next step: independent review of Document 0.5.0-draft — W1-08-R5 candidate (Section 14)
+* Review candidate publication: W1-08-R5 — published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NOT PUBLISHED
+* Official PROJECT_STATE.md submission: NO
+* Main-branch adoption: NOT AUTHORIZED
+* Current next step: independent review of Document 0.5.0-draft — W1-08-R6 candidate (Section 14)
 * Completed through W1-07: W1-04, W1-05, W1-06, and W1-07 — see Section 8 for result levels and limits; GitHub tool investigation tasks are also recorded in Section 6.6 and Section 8
 * W2–W5 remain NOT STARTED and are not authorized
@@ -129,5 +145,5 @@
 ### 4.3 Review outcome and current candidate
 
-W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger for W1-08-R3 and W1-08-R4, and adds the review-result provenance qualification; it awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received GitHub submission authorization.
+W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R6 revision addresses those two findings only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received authorization for official PROJECT_STATE.md submission or main-branch adoption.
 
 Earlier, **W1-04-R3 — PASS** was the accepted candidate review of Document 0.4.0-draft — candidate identity **W1-04-R1**. That candidate was subsequently committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. This is accepted historical input, not a review of the current candidate.
@@ -146,12 +162,15 @@
 | W1-08-R1 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R1, before revision round W1-08-R2 | PASS_WITH_FINDINGS — findings F-01 through F-04; correction required |
 | W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
+| W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
 
 **W1-08-R2 historical review-result evidence qualification:** The W1-08-R2 label is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING. It is based on the DSH original session Human-channel instruction seq 4379 (2026-12-15; session-e3d4b39e-73b9-4a13-8d56-55fecfdbe051). The original ChatGPT independent review report was not found in the DSH session records. Its complete content and the candidate text to which it is bound cannot be independently verified. The label is retained as a Human-reported historical review result and is not represented as verified from an original review artifact. This qualification applies to every reference to the W1-08-R2 historical review result in this document.
 
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the candidate relationship and adds the review-result provenance qualification; no review result exists for the revised text.
+**W1-08-R5 independent review result.** The W1-08-R5 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required distinguishing review-branch publication from official PROJECT_STATE.md and main-branch adoption status; F-02 required a repository-visibility chronology distinguishing historical Private visibility from the current Public visibility. This W1-08-R6 candidate addresses those two findings only; no review result exists for the revised text.
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R6 revision addresses those two findings only; no review result exists for this revised text.
 
 ### 4.5 GitHub tooling state from accepted historical reports
 
-These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R5 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
+These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R6 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
 
 * gh is installed: GitHub CLI v2.107.0 at /Users/wang/.local/opt/gh/2.107.0/bin/gh, with symlink /Users/wang/.local/bin/gh. Official checksum, executable-integrity, and code-signature verification were reported successful.
@@ -170,5 +189,5 @@
 | Owner | liguanglong11 |
 | Repository | ai-dev-workflow-lab |
-| Visibility | Private |
+| Visibility at initial baseline verification (historical) | Private |
 | Default branch | main |
 | Initial commit | a2b46d3d3468dc3d23d43239d0ed818094aa7dba |
@@ -179,4 +198,6 @@
 
 Initial repository content baseline: **VERIFIED**
+
+**Repository visibility note:** The visibility row records the historical visibility at initial baseline verification. Current repository visibility: Public. Historical repository visibility during initial setup, W1-08-R5 candidate preparation, and initial verification: Private. Visibility changed after W1-08-R5 candidate preparation; no precise change time is asserted.
 
 At the initial commit a2b46d3d3468dc3d23d43239d0ed818094aa7dba, no PROJECT_STATE.md existed. Project-state documentation was therefore not established at that initial commit.
@@ -242,5 +263,5 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | DSH post-commit read-only reconciliation | Accepted historical report; conversation-only; not persisted |
 
-W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger, and qualifies that historical review-result evidence; it awaits independent review.
+W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R6 revision addresses those two findings only and awaits independent review.
 
 ### 6.1 Bootstrap task interpretation
@@ -259,4 +280,6 @@
 
 **WF-BOOTSTRAP-03 — Private repository read-only verification**
+
+**Historical visibility note:** The “Private” wording in this historical task name and the W1-01/W1-03 descriptions records the repository visibility at the time of those verifications. Current repository visibility is Public. Historical repository visibility during initial setup, W1-08-R5 candidate preparation, and initial verification was Private; visibility changed after W1-08-R5 candidate preparation. No precise change time is asserted. The historical task result is not altered.
 
 The repository was created by the Human, outside the DSH repository-creation process.
@@ -423,5 +446,5 @@
 | Independent top-level Harness fresh-session recovery | NOT VERIFIED | W1-06 established only a fresh isolated subagent context |
 | Cross-device recovery | NOT VERIFIED | Not tested in the evidence supplied |
-| Fixed-version recovery of a future state-document version | NOT VERIFIED | No state-document commit after 8cbc46f exists; this 0.5.0-draft candidate is not committed |
+| Fixed-version recovery of a future state-document version | NOT VERIFIED | No official main-branch state-document commit after 8cbc46f exists; the W1-08-R5 review-branch publication is not main-branch adoption and this W1-08-R6 candidate is not committed to main |
 
 W1-06 evidence qualification: W1-06 was not a genuinely independent top-level Harness session; it used an isolated non-fork subagent context. Its PASS_WITH_FINDINGS result is an accepted historical report, and its original report is not persisted in GitHub. This revision has not re-executed W1-06. Top-level fresh-session recovery remains NOT VERIFIED, and this revision does not upgrade W1-06 beyond PASS_WITH_FINDINGS.
@@ -461,9 +484,10 @@
 | W1-06 | COMPLETED — PASS_WITH_FINDINGS | Isolated non-fork subagent recovery succeeded; an independent top-level Harness fresh session remains NOT VERIFIED |
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | main HEAD 8cbc46f920fed29cc8683e8a667b794052f6165e verified; no new commits; stale PROJECT_STATE statements confirmed |
-| W1-08-R1 | COMPLETED — PASS_WITH_FINDINGS | Findings F-01 through F-04 identified and required correction; work-stage completion status only, not current-candidate review approval or GitHub submission authorization |
-| W1-08-R2 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | W1-08-R2 work-stage completion: revision candidate prepared and awaiting independent review at that stage; its subsequent independent review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING) identified F-05, addressed by W1-08-R3; not review approval or GitHub submission authorization |
+| W1-08-R1 | COMPLETED — PASS_WITH_FINDINGS | Findings F-01 through F-04 identified and required correction; work-stage completion status only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption |
+| W1-08-R2 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | W1-08-R2 work-stage completion: revision candidate prepared and awaiting independent review at that stage; its subsequent independent review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING) identified F-05, addressed by W1-08-R3; not review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption |
 | W1-08-R3 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | Work-stage completion: a separate candidate was produced; addressed F-05 reported in the W1-08-R2 review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING); base candidate for W1-08-R4; no independent review result recorded; not the current candidate. |
 | W1-08-R4 | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Base candidate for W1-08-R5; succeeded W1-08-R3; no independent review result recorded; not the current candidate. |
-| W1-08-R5 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Successor to W1-08-R4; clarifies W1-08-R3/W1-08-R4 relationship; completes §8 for W1-08-R3/W1-08-R4; adds review-result provenance qualification; no review result exists for this revised text. |
+| W1-08-R5 | PRIOR CANDIDATE — PASS_WITH_FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R6; not the current candidate | Successor to W1-08-R4; clarifies the W1-08-R3/W1-08-R4 relationship and adds the review-result provenance qualification; published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; independent review returned PASS_WITH_FINDINGS with findings F-01 and F-02. |
+| W1-08-R6 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW | Successor to W1-08-R5; addresses F-01 review-publication status and F-02 repository-visibility chronology only; no review result exists for this revised text. |
 | W2 | NOT STARTED | Controlled GitHub write-back validation |
 | W3 | NOT STARTED | Fixed-commit independent review loop |
@@ -477,5 +501,5 @@
 A task marked COMPLETED does not automatically imply that its evidence is persisted or independently verified. Refer to Section 6 for evidence limitations.
 
-W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R5 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has GitHub submission authorization. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. This W1-08-R5 revision clarifies the candidate relationship, completes the §8 ledger for W1-08-R3/W1-08-R4, and adds the review-result provenance qualification. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
+W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R6 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has authorization for official PROJECT_STATE.md submission or main-branch adoption. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R6 revision addresses those two findings only. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
 
 ## 9. Decisions and Proposals
@@ -521,5 +545,5 @@
 | R-04 | A committed PROJECT_STATE snapshot exists at 8cbc46f920fed29cc8683e8a667b794052f6165e, but its current-state fields are stale and the historical evidence baseline is incomplete | OPEN |
 | R-05 | Cross-session and cross-device recovery are not fully verified; W1-06 tested only an isolated subagent context | PARTIAL — top-level Harness session and cross-device recovery NOT VERIFIED |
-| R-06 | W1-08-R5 candidate has not yet passed independent review | OPEN |
+| R-06 | W1-08-R6 candidate has not yet passed independent review | OPEN |
 | R-07 | DSH project-state document writing has not been verified | NOT VERIFIED |
 | R-08 | W1-03, W1-04-R3, W1-05, W1-06, W1-07, the WF-GITHUB tool results, and earlier A4 results exist only in conversation/report context and are not independently persisted repository evidence | OPEN |
@@ -647,9 +671,9 @@
 | 0.3.0-draft | 2026-12-14 | Incorporated F-01 through F-08 and R2-01/R2-02 corrections; prior candidate; subsequently reviewed by W1-02-R1-A4 on 2026-12-15 | SUPERSEDED — not committed |
 | 0.4.0-draft | 2026-12-15 | Current-state correction after W1-02-R1-A4 PASS_WITH_FINDINGS; integrates W1-03 and W1-04-PREP reported results; subsequently reviewed by W1-04-R3 and committed | COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e; SUPERSEDED by 0.5.0-draft |
-| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks | PROPOSED — NOT YET COMMITTED |
+| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks; W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R6 clarifies review-publication status and repository-visibility chronology | PROPOSED — AWAITING INDEPENDENT REVIEW; W1-08-R5 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; NOT ADOPTED IN MAIN |
 
 The 0.4.0-draft candidate was reviewed by W1-04-R3 (PASS) and committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. W1-07 subsequently found that its committed snapshot contained stale current-state statements. The document-status entry for 0.4.0-draft records the observed commit; it no longer describes that committed file as uncommitted.
 
-Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger for W1-08-R3 and W1-08-R4, and qualifies that historical review-result evidence. The revised W1-08-R5 text is a proposed candidate, not committed or independently reviewed; no review result exists for it.
+Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02; this W1-08-R6 revision addresses those findings only and is a proposed candidate awaiting independent review; no review result exists for this revised text.
 
 #### Review-attempt history
@@ -666,19 +690,20 @@
 | W1-08-R1 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R1, before revision round W1-08-R2 | PASS_WITH_FINDINGS — findings F-01 through F-04; correction required |
 | W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger, and qualifies that review-result provenance. No review attempt ID or result exists for the revised text.
-
-Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. Document 0.5.0-draft is not committed. No review report is claimed to be persisted.
+| W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R6 revision addresses those findings only; no review attempt ID or result exists for this revised text.
+
+Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e; the official main-branch PROJECT_STATE.md remains that version at that commit. Document 0.5.0-draft is not adopted in main. W1-08-R5 is published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; this W1-08-R6 candidate is not published. No review report is claimed to be persisted.
 
 ## 14. Next Required Workflow Step
 
-Next required step: **independent review of Document 0.5.0-draft — W1-08-R5 — PROJECT_STATE post-commit state revision candidate**.
+Next required step: **independent review of Document 0.5.0-draft — W1-08-R6 — PROJECT_STATE post-commit state revision candidate**.
 
 Required verification:
 
-* Confirm that this W1-08-R5 revision text is based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and preserves the original §§1–15, decisions, boundaries, and history.
+* Confirm that this W1-08-R6 revision text is based on the complete W1-08-R5 candidate text (SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc), which was based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and that the changes are limited to F-01 and F-02 while the decisions, permission boundaries, and history are preserved.
 * Confirm that the historical review result for W1-08-R2 is recorded consistently in §4.4, §13, §15, and §16 as HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3, while the §8 W1-08-R2 work-stage status remains COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW.
-* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; and that W1-08-R5 is the current candidate awaiting independent review.
-* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), and W1-08-R5 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or GitHub submission authorization.
+* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; that W1-08-R5 is the prior candidate and base candidate for W1-08-R6, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02, and is not the current candidate; and that W1-08-R6 is the current candidate awaiting independent review.
+* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), W1-08-R5 as the reviewed prior candidate and base candidate for W1-08-R6 (PASS_WITH_FINDINGS — findings F-01 and F-02), and W1-08-R6 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption.
 * Confirm that W1-03 remains PARTIAL, W1-04 is recorded COMPLETED with W1-04-R3 PASS, W1-05 COMPLETED — PASS, and W1-06/W1-07 COMPLETED — PASS_WITH_FINDINGS without simplifying either to PASS.
 * Confirm that W1-04-R1 is the candidate identity and W1-04-R3 is the revision round, and that W1-06's top-level fresh-session and W1-07's main-HEAD findings are accurately recorded.
@@ -688,5 +713,7 @@
 * Confirm that §15 attributes fixed-commit read to W1-01/W1-03 and review-package handoff only to W1-03.
 * Confirm that §16 covers the required historical reports, identifies evidence sources, treats original reports as NOT PERSISTED, and does not invent a path or hash.
-* Confirm that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished and no longer conflate the committed 0.4.0-draft with an uncommitted file.
+* Confirm that review-candidate publication (W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352), official PROJECT_STATE.md submission (NO), and main-branch adoption (NOT AUTHORIZED) are distinguished; that W1-08-R6 is not published; and that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished without conflating the committed 0.4.0-draft with an uncommitted file.
+* Confirm that current repository visibility is Public, that historical repository visibility during initial setup and W1-08-R5 candidate preparation was Private, and that visibility changed after W1-08-R5 candidate preparation with no precise change time asserted.
+* Confirm that W1-08-R1–R5 historical relationships, the W1-08-R2 evidence qualification, §9 decisions, §11 permission boundaries, and W2–W5 NOT STARTED / NOT AUTHORIZED statuses remain unchanged.
 * Confirm that H-01–H-06 remain Human-confirmed with their conversation-only source limit, and that P-02–P-06 remain PROPOSED and unapproved.
 * Confirm that the unresolved risks in §10 are retained and that W1-05/W1-06/W1-07 completion has not closed them.
@@ -699,5 +726,5 @@
 No DSH write or further task is automatically authorized.
 
-The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize submission of this 0.5.0-draft candidate. This candidate is not committed, and no authorization for its submission exists.
+The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize official PROJECT_STATE.md submission or main-branch adoption of this 0.5.0-draft candidate. The W1-08-R5 review-branch publication was separately authorized; review-candidate publication is not official adoption. This W1-08-R6 candidate is not published, and no authorization for its official PROJECT_STATE.md submission or main-branch adoption exists.
 
 No local file creation by DSH, GitHub write, commit, push, PR, API/OAuth/PAT/MCP authentication, installation, credential handling, or product-repository modification is authorized by this document.
@@ -711,11 +738,16 @@
 | Dimension | Status |
 |---|---|
-| Document version under review | 0.5.0-draft — W1-08-R5 — AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
+| Document version under review | 0.5.0-draft — W1-08-R6 — AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NO |
+| Official PROJECT_STATE.md submission | NO — main remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
+| Main-branch adoption | NOT AUTHORIZED |
 | Committed baseline snapshot | 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e — complete 596 lines; stale status content identified by W1-07 |
 | Current GitHub main HEAD (W1-07 observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e — identical to the base commit; no new commits |
 | Three-party workflow experiment | IN PROGRESS — READ-ONLY VALIDATION |
 | Initial repository content baseline | VERIFIED |
+| Current repository visibility | Public |
+| Historical repository visibility at initial setup and W1-08-R5 candidate preparation | Private — visibility changed after W1-08-R5 candidate preparation; exact time not asserted |
 | Project-state baseline | PARTIAL — committed snapshot exists, but current-state fields are stale and the historical evidence baseline is incomplete |
-| Private fixed-commit read | VERIFIED within the W1-01 and W1-03 test scope |
+| Fixed-commit read during the historical Private-visibility period | VERIFIED within the W1-01 and W1-03 test scope |
 | Review-package handoff to ChatGPT | VERIFIED within the W1-03 test scope |
 | Fixed commit to main comparison | VERIFIED — IDENTICAL / NO_CHANGE_OBSERVED (W1-03) |
@@ -735,5 +767,7 @@
 | W1-08-R3 status | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; no independent review result recorded; NOT COMMITTED; not the current candidate |
 | W1-08-R4 status | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; no independent review result recorded; NOT COMMITTED; not the current candidate |
-| Current W1-08-R5 candidate | AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
+| W1-08-R5 status | PRIOR CANDIDATE — PASS_WITH_FINDINGS (findings F-01 and F-02); review-branch publication at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; not the current candidate |
+| W1-08-R5 review result | PASS_WITH_FINDINGS — findings F-01 and F-02; addressed by W1-08-R6 |
+| Current W1-08-R6 candidate | AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
 | Project-state recovery from initial commit | PARTIAL — identity and content only; task state UNKNOWN (historical) |
 | Task-state recovery from initial commit | NOT VERIFIED (historical) |
@@ -749,16 +783,17 @@
 | Fixed-commit recovery of a new state-document version | NOT VERIFIED |
 | Formal product implementation authorization | NONE |
-| Authorization for DSH to write this document to GitHub | NONE |
+| Authorization for DSH to write this W1-08-R6 candidate to GitHub | NONE |
 | Previous Human-only submission of 0.4.0-draft via Safari | COMPLETED — committed at 8cbc46f920fed29cc8683e8a667b794052f6165e |
-| Authorization for submission of W1-08-R5 candidate | NONE |
+| Review-branch publication of W1-08-R5 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 |
+| Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R6 candidate | NONE |
 | W2–W5 | NOT STARTED / NOT AUTHORIZED |
 
-W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received GitHub submission authorization. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the current candidate awaiting independent review.
+W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received authorization for official PROJECT_STATE.md submission or main-branch adoption. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R6 is the current candidate awaiting independent review.
 
 Overall project status: **IN PROGRESS — READ-ONLY VALIDATION**
 
-Current candidate: **W1-08-R5 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and not committed.
-
-Current next step: independent review of Document 0.5.0-draft — W1-08-R5. No result exists for this candidate.
+Current candidate: **W1-08-R6 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and awaiting independent review; it is not published to GitHub and main-branch adoption is not authorized.
+
+Current next step: independent review of Document 0.5.0-draft — W1-08-R6. No result exists for this candidate.
 
 ## 16. Historical Report Evidence Index
@@ -788,4 +823,5 @@
 | W1-08-R1 | COMPLETED — PASS_WITH_FINDINGS; findings F-01 through F-04 identified and required correction | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the initial W1-08-R1 candidate; W1-08-R2 addressed findings F-01 through F-04; it does not approve a later revised text |
 | W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 | Human-reported ChatGPT review result; original review artifact missing; conversation-only | NO — NOT PERSISTED | NO — original review artifact missing | Review was of the W1-08-R2 revision candidate; correction addressed by W1-08-R3; it does not approve the revised text |
+| W1-08-R5 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R6 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R5 candidate at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; it does not approve the W1-08-R6 revised text |
 
 This index does not convert any reported result into independently persisted evidence. A summary in this document, including its acceptance as a historical result, is not the original report. Evidence limitations remain as recorded in Sections 6, 10, and 12.
@@ -793,8 +829,10 @@
 ## 17. Candidate Provenance Note
 
-This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R5 candidate.
+This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R6 candidate.
 
 - W1-08-R3 candidate text: 779 lines; 66,937 UTF-8 bytes including one trailing LF; SHA-256 `5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515`.
 - W1-08-R4 candidate text: 783 lines; 68,610 UTF-8 bytes including one trailing LF; SHA-256 `232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247`.
+- W1-08-R5 candidate text: 800 lines; 74,674 UTF-8 bytes including one trailing LF; SHA-256 `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`.
 - W1-08-R4 was based on the complete W1-08-R3 candidate text. The R3→R4 modifications affected the document header and §§4, 6, 8, 10, 13, 14, 15, and 16; §§1, 2, 3, 5, 7, 9, 11, and 12 were unchanged.
-- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R5 candidate hash.
+- W1-08-R6 was based on the complete W1-08-R5 candidate text. The R5→R6 modifications affected the document header and §§1, 3, 4, 5, 6, 7, 8, 10, 13, 14, 15, 16, and 17; §§2, 9, 11, and 12 were unchanged.
+- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R6 candidate hash.
````
