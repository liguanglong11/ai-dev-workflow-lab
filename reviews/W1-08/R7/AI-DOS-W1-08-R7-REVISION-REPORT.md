# AI-DOS W1-08-R7 — 完整修订报告

- 日期：2026-12-15（Asia/Shanghai）
- 任务：AI-DOS W1-08-R7 — 完整修订、自主迭代与交付
- 状态：**W1-08-R7: AWAITING INDEPENDENT REVIEW**
- 本轮只读取固定 R6 GitHub Commit 并在本地生成 R7 候选与报告；未执行任何 GitHub 写入。

## 1. 固定 R6 Commit 与基线 SHA 验证

| 项目 | 值 |
|---|---|
| 仓库 | liguanglong11/ai-dev-workflow-lab |
| R6 审查分支 | review/ai-dos-w1-08-r6 |
| 固定 Commit | `373bf373f2b17b132e9be76c045cd51a0deeaa7b` |
| R6 候选 path | `reviews/W1-08/R6/AI-DOS-W1-08-R6-PROJECT_STATE-CANDIDATE.md` |
| R6 报告 path | `reviews/W1-08/R6/AI-DOS-W1-08-R6-REVISION-REPORT.md` |

已使用当前已登录的 Safari GitHub 会话打开上述固定 commit 的 GitHub Raw 页面，将两份文件完整读入内存并重新计算：

| 文件 | 行数 | UTF-8 bytes | 末尾 LF | 重新计算 SHA-256 | 与任务给定值 |
|---|---:|---:|---|---|---|
| R6 候选 | 838 | 83,854 | 是，恰有一个 | `469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0` | 一致 |
| R6 修订报告 | 441 | 62,992 | 是，恰有一个 | `5515c771d3e2cf38e82ef1049d2f6d114d31685132bda9507da62459e462a84b` | 一致 |

回读到的两份 R6 文本与本地 R6 文件逐字节相等。**R6 基线验证通过后**才生成本轮 R7；本轮没有用本地旧副本、摘要或其他分支版本替代固定 commit 回读。

## 2. R7 文件完整性

| 字段 | 值 |
|---|---|
| 候选文件 | `AI-DOS-W1-08-R7-PROJECT_STATE-CANDIDATE.md` |
| 候选编号 | **W1-08-R7** |
| 文档版本 | **0.5.0-draft** |
| 行数 | **869** |
| UTF-8 bytes | **94,181** |
| 末尾 LF | **是，恰有一个** |
| SHA-256 | **`74d65a9b8e91eb9497d101d3c4d5a799108e1c03db4345ca3490f390c8fa9d27`** |
| Review state | **AWAITING INDEPENDENT REVIEW** |
| Review candidate publication | W1-08-R5 = YES；W1-08-R6 = YES；W1-08-R7 = NO |
| W1-08-R6 publication commit | `373bf373f2b17b132e9be76c045cd51a0deeaa7b` |
| Official PROJECT_STATE.md submission | NO |
| Main-branch adoption | NOT AUTHORIZED |

R7 候选在写入后已重新从磁盘读取复算，行数、bytes、末尾 LF 与 SHA-256 如上一致。

## 3. 本轮修订目标与实际修改清单

本轮处理的是 W1-08-R6 独立审查的 **PASS WITH FINDINGS — findings F-01、F-02**。以下 F-01/F-02 均指 W1-08-R6 review；与 W1-08-R5 review 的同名本地标签是不同审查轮次的发现，文档 §4.4 已明确这一点。

### 3.1 F-01 — R6 已发布，但正文仍称未发布

**Review finding：** R6 已实际发布到 review/ai-dos-w1-08-r6，commit 为 373bf373f2b17b132e9be76c045cd51a0deeaa7b，但 R6 正文仍含 NOT PUBLISHED、NO — not uploaded to GitHub 等过时表述。

**实际处理：**

| 位置 | R6 → R7 修改 |
|---|---|
| 文档 header | `Review candidate publication` 由仅 R5 为 YES 改为 **W1-08-R5 YES + W1-08-R6 YES**，各自列明 branch、commit；删除 `W1-08-R6 candidate publication: NO — not uploaded to GitHub`；新增 `W1-08-R6 publication commit: 373bf373f2b17b132e9be76c045cd51a0deeaa7b`；改为 `W1-08-R7 candidate publication: NO — not uploaded to GitHub`。 |
| §4.1 | Review candidate publication 行改为 R5、R6 均为 YES 并写全 commit，R7 为 NO；新增 `W1-08-R6 publication commit` 和 `W1-08-R7 candidate publication` 行；Publication and adoption are separate 段落写明 R6 “later published … for independent review”，同时仍是 review-candidate publication only，不是 official adoption。 |
| §4.2 | Review candidate publication bullet 把 R6 改为 published 并附 commit；新增 W1-08-R6 publication commit bullet；下一步改为 W1-08-R7。 |
| §4.3–§4.4 | 记录 W1-08-R6 review result；W1-08-R6 从 current candidate 改为 prior candidate/base candidate for R7；W1-08-R7 成为当前候选。 |
| §6.6, §7.2 | 传播 R6 review 结果和 R6 review-branch publication；§7.2 明确 R5、R6 publication 均非 main-branch adoption，R7 未 commit 到 main。 |
| §8 | W1-08-R6 改为 reviewed PRIOR CANDIDATE（PASS_WITH_FINDINGS，findings F-01/F-02），写明 R6 review-branch publication 的 `review/ai-dos-w1-08-r6` 和 `373bf…`；增加 W1-08-R7 CURRENT CANDIDATE 行；同步 §8 叙述和 current candidate 指针。历史 R1–R5 结果和 W2–W5 不变。 |
| §10 | R-06 从 W1-08-R6 candidate 改为 W1-08-R7 candidate 尚未通过 independent review。 |
| §13.3 | 0.5.0-draft 版本历史行补记 R6 review 和 R6 publication；Document status 同时列出 R5 和 R6 的 review-branch publication 及 full commit；review-attempt history 新增 W1-08-R6 行；段落把 R6 的未发布说法改为完整 publication 记录。 |
| §14 | 下一审查对象改为 W1-08-R7；基底链加入完整 R6 SHA-256 `469f…`；review-candidate publication 验证 bullet 要求写明 R5/R6 均已发布及全 commit，W1-08-R7 未发布。 |
| §15 | Document version under review 从 R6 改为 R7；Review candidate publication 行写 R5/R6 YES、R7 NO；新增 W1-08-R6 publication commit、W1-08-R7 candidate publication；新增 W1-08-R6 status、review result 和 Current W1-08-R7 candidate 行。 |
| §16 | 新增 W1-08-R6 review-result row（PASS_WITH_FINDINGS — findings F-01 and F-02；conversation-only；NOT PERSISTED；不批准 W1-08-R7 文本）。 |
| §17 | 新增 R6 candidate text 的 838 行 / 83,854 bytes / SHA-256 `469f…` 记录以及 R6→R7 provenance；不再把“not the SHA-256”指向 R6。 |

### 3.2 F-02 — R6 上传授权记录错误

**Review finding：** R6 正文仍称 `Authorization for DSH to write this W1-08-R6 candidate to GitHub | NONE`，但 Human 已针对 R6 指定独立分支上的一次性审查材料发布明确授权，Harness 已完成该发布。

**实际处理：**

| 位置 | R6 → R7 修改 |
|---|---|
| §11.1 | 将“Create or modify GitHub repository content / Commit or push … | No current authorization”改为 **No continuing authorization** 并指向历史已完成授权；新增 R5、R6 各自 `review-branch publication` 行，其中 R6 行写全 `review/ai-dos-w1-08-r6`、commit 373bf…、one-time Human authorization、limited to two specified R6 review files on that branch/path、not continuing；新增 W1-08-R7 发布及后续 GitHub 变更为 No current authorization；新增 create or merge PR 行并保持未授权。 |
| §11.1 后说明 | 新增 **Review-branch publication authorization history (one-time and completed).** 段落，明确 W1-08-R6 授权仅覆盖 `reviews/W1-08/R6/` 下两份审查文件及指定 branch/path；授权已使用一次且 exhausted；不是持续 GitHub write 授权；不授权 official PROJECT_STATE.md submission、main-branch adoption、PR、merge、settings 变更或任何其他 write。重写旧 0.4.0-draft 授权段，避免与后续一次性授权冲突。 |
| §11.3 | 新增禁止性解释：不得把 R5/R6 one-time publication authorization 当作持续、可复用或适用于其他 branch/path/file 的授权；不得把 review-branch publication 当作 official submission/adoption、PR 或 merge 授权；不得把 R7 本地创建视为 GitHub 写入授权。 |
| §13.3 | 版本历史/叙述补记“W1-08-R7 corrects the W1-08-R6 publication-status and upload-authorization records”，并将 R6 已发布和 R6 review 结果纳入同一条历史记录。 |
| §14 | 新增两项审查 bullet，要求核对 §11/§15 的一次性授权记录、受限 branch/path/文件范围、非持续性，以及 official/main/PR/merge 均未授权；改写原授权说明。 |
| §15 | 删除错误行 `Authorization for DSH to write this W1-08-R6 candidate to GitHub | NONE`，改为 `ONE-TIME HUMAN AUTHORIZATION — COMPLETED ...`，限定于指定 R6 文件、branch/path，not continuing；新增 W1-08-R7 写入授权 NONE；新增 R6 review-branch publication 的 AUTHORIZED AND COMPLETED 行；保留 official submission/main-branch adoption 对 R6 仍为 NONE，并新增 R7 为 NONE；新增 PR/merge 授权 NONE。 |
| §16 | review-result index 新增 W1-08-R6 行；没有把一次性授权写成持续权限；evidence limitations 保持原样。 |

### 3.3 其他为 R7 轮次一致性而必须同步的引用

这些不是新增 finding，只是新候选身份和候选关系的必要衔接：

- header 的 `Revision round`、`Candidate designation` 更新为 W1-08-R7；`Base candidate` 更新为 W1-08-R6，附 review branch、commit 和 SHA-256 `469f…`；`Revision scope` 写明为 W1-08-R6 review findings F-01/F-02。
- header 的 review 记录新增 `Prior candidate review: W1-08-R6` 及 `Earlier candidate review: W1-08-R5`；新增 `W1-08-R6 candidate status: prior candidate / base candidate for W1-08-R7`。
- §4.1–§4.4、§8、§13.3、§14、§15 中 current candidate / next review / review-state 指针统一改为 W1-08-R7，W1-08-R6 作为 reviewed prior candidate；所有历史 R1–R5 关系保留。
- §4.4 的 review-attempt table、review result 叙述和 §13.3 review-attempt table 新增 W1-08-R6；并新增说明：F-01/F-02 是 round-local 标签，W1-08-R5 与 W1-08-R6 的 review findings 是不同发现。
- §4.5 及其他“this W1-08-R6 revision”措辞改为 W1-08-R7；§17 增加 R6→R7 变更 sections 说明。未改无关实质内容。
- §13.3 的版本行、文档状态和 §15 的 summary 将“W1-08-R7 candidate is not published”正确保留，并且**没有**将 R7 写成已发布或已审查。

## 4. 一致性验证结果

### 4.1 F-01 发布/提交/采纳状态

- **R5/R6 两个公开事实：** header、§4.1、§4.2、§13.3、§15 均写 W1-08-R5 和 W1-08-R6 review-branch publication = YES，并给出各自 branch 和完整 commit（`d7bf…` / `373bf…`）。W1-08-R6 publication commit 的完整 40 位 SHA 出现在 header、§4.1、§4.2、§15；§13.3/§16 的 R6 review 行亦写出该完整 SHA。
- **R7 未发布：** header、§4.1、§4.2、§15 明确 W1-08-R7 candidate publication = NO / NOT PUBLISHED；§13.3 也写 this W1-08-R7 candidate is not published。没有把 R7 写成已经发布。
- **区分 official/main：** header、§4.1、§4.2、§13.3、§15 始终写 Official PROJECT_STATE.md submission = NO、Main-branch adoption = NOT AUTHORIZED。W1-08-R6 publication 明确为 review-candidate publication only，不是 official PROJECT_STATE.md adoption、不改变 main、不授权 main-branch adoption。
- **过时字段清零：** full-text 检查确认以下旧 R6-current 说法 0 次：`W1-08-R6 candidate publication: NO`、`W1-08-R6 — NOT PUBLISHED`、`W1-08-R6 candidate is not published`、`current W1-08-R6`、`Current W1-08-R6`、`W1-08-R6 is the current candidate`、`W1-08-R6 revision`、`Authorization for DSH to write this W1-08-R6 candidate to GitHub | NONE`。
- `NOT PUBLISHED` 仍在 4 处出现：W1-08-R7 的当前状态/候选 publication 字段（2 处）以及描述已被修复的旧 R6 finding 的引用处（1 处）和 §4.2 的 W1-08-R7 项（1 处）；均为正确语境，不是对 R6 的现状陈述。

### 4.2 F-02 授权边界

- §11.1 和 §15 现在都把 W1-08-R6 review-branch publication 记为 **ONE-TIME HUMAN AUTHORIZATION — COMPLETED**，并限定到指定 branch/path 及两份指定 R6 审查文件；两处均说明 not continuing。
- §11.1 的授权说明明确 “Both authorizations were used once and are exhausted … not continuing GitHub write authorization … do not authorize official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, any change to repository settings, or any other write。”
- §11.3 新增不得把一次性授权扩大为持续/可复用/其他路径权限、不得把 review-branch publication 当作 official adoption/PR/merge 授权的条款。
- §15 中 W1-08-R7 candidate 对 GitHub 的 authorization = NONE，official/main adoption = NONE，PR/merge = NONE。
- §14 的 reviewer checklist 增加对上述授权范围、非持续性和未授权事项的验证。
- 全文中 “GitHub submission authorization” 这一容易混淆的旧泛称已不再出现；授权状态使用明确的 “review-branch publication authorization” 或 “official PROJECT_STATE.md submission/main-branch adoption” 区分。

### 4.3 历史事实与权限边界核验

- **逐字节未改的 top-level sections：§1、§2、§3、§5、§9、§12。** §9 的 H-01–H-06 和 P-02–P-06 记录逐字保留；§5 的 historical Private / current Public 时间限定保留；§1 的 visibility chronology 保留；§2/3/12/5 未修改。
- **W2–W5** 的 4 行与 R6 逐字相同（`NOT STARTED` / `NOT AUTHORIZED` 边界未动）。
- **W1-08-R2 的历史限定** `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING` 在 R6 与 R7 中都出现 17 次；原文限定段和所有引用未被改写或删减。
- **W1-08-R5 的 PASS_WITH_FINDINGS 结论与 findings F-01/F-02** 的全部历史记录保留；§4.4、§13.3、§15、§16 仍有其 review 行/结果，且 W1-08-R5 的 800 行 / 74,674 bytes / `ee77…` provenance 未变。
- **W1-08-R6 的 PASS_WITH_FINDINGS — findings F-01/F-02** 现记录于 §4.4、§13.3、§15、§16；这是本轮新增的 R6 review 记录，不改变 R1–R5 结果。
- **R1–R4 的既有历史关系、旧 review 结果、R3/R4 provenance SHA** 仍保留；W1-08-R1–R4 的 task ledger 行（包括未审查/未 commit 等历史事实）未被重写。§8 的必要修改只涉及 R6 的状态转承、R7 current 行、与候选状态/授权相关措辞。
- **W1-01 至 W1-08 的历史任务状态与证据来源限制** 未改（包括 W1-03 PARTIAL、W1-05 PASS、W1-06/W1-07 PASS_WITH_FINDINGS、原 review 报告的 NOT PERSISTED 限制）。
- **H-01–H-06** 的确认状态与 §9 决策记录逐字保留；**P-02–P-06** 仍为 PROPOSED。
- **R7 未被写成独立审查通过**；§15 与 header 的 current candidate 状态为 AWAITING INDEPENDENT REVIEW，§10 的 R-06 以 R7 candidate 尚未通过 independent review 保持 OPEN。
- **未改变仓库可见性历史**：current Public；initial setup、R5 candidate preparation 与 initial verification 时 Private；visibility changed after W1-08-R5 candidate preparation，且没有精确时间断言。

### 4.4 结构与全文检查

- 章节编号 1–17 完整；所有 Markdown 表格的列数与表头一致；代码围栏配平；新文本无截断。
- full-text automatic checks：无 `current W1-08-R6`、无 R6 “not published” 现状说法、无错误的 R6 写入授权 NONE、无旧标题指针；W1-08-R7 当前候选状态存在。
- 新候选从固定 R6 完整文本生成，R7 对 R6 的修改只落在 F-01、F-02 及 R7 候选身份/关系的必要同步（详见上方和附录 diff）。
- 本轮第一次试算/扫描后发现的内部文字冲突已在写最终文件前修复，并以最终文件重算验证。

## 5. 差异统计

| 项目 | 数值 |
|---|---:|
| R6 行数 / UTF-8 bytes | 838 / 83,854 |
| R7 行数 / UTF-8 bytes | 869 / 94,181 |
| 新增行（unified diff `+`） | 88 |
| 删除行（unified diff `-`） | 57 |
| SequenceMatcher 非 equal opcode | 43 |
| unified diff hunk（2 行上下文） | 23 |
| unified diff 总行数 | 305 |

**变化 top-level sections：** document header（preamble）、§4、§6、§7、§8、§10、§11、§13、§14、§15、§16、§17。  
**逐字节未变 top-level sections：** §1、§2、§3、§5、§9、§12。

## 6. 未解决问题、风险与证据限制

- **W1-08-R7 尚无独立审查结果；状态仍为 AWAITING INDEPENDENT REVIEW。** 这不是 PASS，也不是已发布/已采纳。
- **W1-08-R6 review result** 是依据本轮任务说明记录的 conversation-supplied ChatGPT independent review result（PASS_WITH_FINDINGS — findings F-01 and F-02）；原审查报告没有作为 repository artifact 存在，§16 标为 `NO — NOT PERSISTED` / `NO — review report not available`。本轮没有自行制造原报告。
- **W1-08-R5 review result** 的历史记录保留；其 F-01/F-02 与本轮 W1-08-R6 review 的 F-01/F-02 为不同轮次的 round-local labels，已注明。
- **W1-08-R2 的限定** 保持 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING；原报告缺失的历史证据限制未消除。
- 其他既有证据限制未消除：W1-03 为 PARTIAL；W1-06 为 isolated non-fork subagent PASS_WITH_FINDINGS，非独立 top-level 新会话；W1-07 为 PASS_WITH_FINDINGS；原历史报告普遍未持久化；top-level fresh-session 与 cross-device recovery 仍 NOT VERIFIED；repository visibility 变化没有精确时间证据。
- 一次性授权的历史事实已记录，但没有任何持续/新的 GitHub 写入授权；下一轮若要上传 R7，仍需另行明确授权。此点不是本轮待修 finding，而是必须保留的权限边界。
- 无新的已知事实冲突或需 Human 在本次候选文本内决定的开放问题；是否需要向 GitHub 发布 R7 及是否进行下一轮独立审查属于后续授权/流程决定。

## 7. 交付状态

**W1-08-R7: AWAITING INDEPENDENT REVIEW**

本轮仅本地创建 R7 candidate 和本修订报告；未上传、未 commit、未改 main、未创建 PR/tag；没有修改 R6 branch、R6 files 或任何历史文件。

---

## 附录 A — R6 → R7 完整 unified diff

> `-` 为 R6 原行，`+` 为 R7 新行，上下文 2 行。文档行号、UTF-8 bytes、末尾 LF、SHA-256 均以最终 R7 候选写入磁盘后重新读取为准。

````diff
--- AI-DOS-W1-08-R6-PROJECT_STATE-CANDIDATE.md
+++ AI-DOS-W1-08-R7-PROJECT_STATE-CANDIDATE.md
@@ -4,17 +4,19 @@
 Document version: 0.5.0-draft
 Document content status: PROPOSED — AWAITING INDEPENDENT REVIEW
-Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352
-W1-08-R6 candidate publication: NO — not uploaded to GitHub
+Review candidate publication: YES — W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b
+W1-08-R6 publication commit: 373bf373f2b17b132e9be76c045cd51a0deeaa7b
+W1-08-R7 candidate publication: NO — not uploaded to GitHub
 Official PROJECT_STATE.md submission: NO
 Main-branch adoption: NOT AUTHORIZED
 Subtask: W1-08
-Revision round: W1-08-R6
-Base candidate: W1-08-R5 — PROJECT_STATE post-commit state revision candidate (review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc)
-Candidate designation: W1-08-R6 — PROJECT_STATE post-commit state revision candidate
-Revision scope: F-01 GitHub review-publication status distinction and F-02 repository-visibility chronology clarification
+Revision round: W1-08-R7
+Base candidate: W1-08-R6 — PROJECT_STATE post-commit state revision candidate (review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; SHA-256 469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0)
+Candidate designation: W1-08-R7 — PROJECT_STATE post-commit state revision candidate
+Revision scope: W1-08-R6 review findings F-01 and F-02 — publication-status and upload-authorization record correction
 Prepared: 2026-12-15
 Project-state snapshot as of: 2026-12-15, incorporating accepted results through W1-07
 Review state: AWAITING INDEPENDENT REVIEW
-Prior candidate review: W1-08-R5 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required
+Prior candidate review: W1-08-R6 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R7
+Earlier candidate review: W1-08-R5 — PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R6
 Earlier candidate review: W1-08-R2 — HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
 Earlier candidate review: W1-08-R1 — PASS_WITH_FINDINGS (2026-12-15; findings F-01 through F-04; addressed by W1-08-R2)
@@ -22,4 +24,5 @@
 W1-08-R4 candidate status: prior candidate / base candidate for W1-08-R5; recorded review state at handoff: AWAITING INDEPENDENT REVIEW; not independently reviewed; not the current candidate.
 W1-08-R5 candidate status: prior candidate / base candidate for W1-08-R6; independent review result: PASS_WITH_FINDINGS — findings F-01 and F-02; not the current candidate.
+W1-08-R6 candidate status: prior candidate / base candidate for W1-08-R7; independent review result: PASS_WITH_FINDINGS — findings F-01 and F-02; not the current candidate.
 Base committed version: 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e
 Current GitHub main HEAD (W1-07 observation): 8cbc46f920fed29cc8683e8a667b794052f6165e
@@ -116,8 +119,10 @@
 | Document content version | 0.5.0-draft |
 | Document content status | PROPOSED — AWAITING INDEPENDENT REVIEW |
-| Candidate designation | W1-08-R6 — PROJECT_STATE post-commit state revision candidate |
-| Revision round | W1-08-R6 |
+| Candidate designation | W1-08-R7 — PROJECT_STATE post-commit state revision candidate |
+| Revision round | W1-08-R7 |
 | Review state | AWAITING INDEPENDENT REVIEW — no result exists for this revised text |
-| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NO |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NO |
+| W1-08-R6 publication commit | 373bf373f2b17b132e9be76c045cd51a0deeaa7b |
+| W1-08-R7 candidate publication | NO — not uploaded to GitHub |
 | Official PROJECT_STATE.md submission | NO — main PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Main-branch adoption | NOT AUTHORIZED |
@@ -129,15 +134,16 @@
 A committed PROJECT_STATE.md snapshot exists and is fully readable. Its existence does not by itself establish that the project-state baseline is current or that all historical evidence is complete. W1-07 found that the committed 0.4.0-draft snapshot contained stale status statements; this 0.5.0-draft candidate records those findings and reconciles them.
 
-**Publication and adoption are separate.** Review-candidate publication is not official PROJECT_STATE.md adoption. The W1-08-R5 candidate was published to the GitHub review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 for independent review; that publication did not change main, did not adopt this 0.5.0-draft text as the official PROJECT_STATE.md, and does not authorize main-branch adoption. The W1-08-R6 candidate is a local revision and has not been published to GitHub. The official main-branch PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e.
+**Publication and adoption are separate.** Review-candidate publication is not official PROJECT_STATE.md adoption. The W1-08-R5 candidate was published to the GitHub review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 for independent review; that publication did not change main, did not adopt this 0.5.0-draft text as the official PROJECT_STATE.md, and does not authorize main-branch adoption. The W1-08-R6 candidate was later published to the GitHub review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b for independent review; this was review-candidate publication only. The W1-08-R7 candidate is a local revision and has not been published to GitHub. The official main-branch PROJECT_STATE.md remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e.
 
 ### 4.2 Current work
 
 * Current stage: W1 — Three-Party Workflow Validation
-* Current task: W1-08-R6 — Review-Publication Status and Repository-Visibility Clarification
+* Current task: W1-08-R7 — R6 Review-Finding Correction and Authorization-Record Reconciliation
 * Current task state: revised candidate prepared; AWAITING INDEPENDENT REVIEW
-* Review candidate publication: W1-08-R5 — published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NOT PUBLISHED
+* Review candidate publication: W1-08-R5 — published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NOT PUBLISHED
+* W1-08-R6 publication commit: 373bf373f2b17b132e9be76c045cd51a0deeaa7b
 * Official PROJECT_STATE.md submission: NO
 * Main-branch adoption: NOT AUTHORIZED
-* Current next step: independent review of Document 0.5.0-draft — W1-08-R6 candidate (Section 14)
+* Current next step: independent review of Document 0.5.0-draft — W1-08-R7 candidate (Section 14)
 * Completed through W1-07: W1-04, W1-05, W1-06, and W1-07 — see Section 8 for result levels and limits; GitHub tool investigation tasks are also recorded in Section 6.6 and Section 8
 * W2–W5 remain NOT STARTED and are not authorized
@@ -145,5 +151,5 @@
 ### 4.3 Review outcome and current candidate
 
-W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R6 revision addresses those two findings only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received authorization for official PROJECT_STATE.md submission or main-branch adoption.
+W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R7 revision addresses the W1-08-R6 review findings only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received authorization for official PROJECT_STATE.md submission or main-branch adoption.
 
 Earlier, **W1-04-R3 — PASS** was the accepted candidate review of Document 0.4.0-draft — candidate identity **W1-04-R1**. That candidate was subsequently committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. This is accepted historical input, not a review of the current candidate.
@@ -163,14 +169,17 @@
 | W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
 | W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
+| W1-08-R6 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R6, at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
 
 **W1-08-R2 historical review-result evidence qualification:** The W1-08-R2 label is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING. It is based on the DSH original session Human-channel instruction seq 4379 (2026-12-15; session-e3d4b39e-73b9-4a13-8d56-55fecfdbe051). The original ChatGPT independent review report was not found in the DSH session records. Its complete content and the candidate text to which it is bound cannot be independently verified. The label is retained as a Human-reported historical review result and is not represented as verified from an original review artifact. This qualification applies to every reference to the W1-08-R2 historical review result in this document.
 
-**W1-08-R5 independent review result.** The W1-08-R5 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required distinguishing review-branch publication from official PROJECT_STATE.md and main-branch adoption status; F-02 required a repository-visibility chronology distinguishing historical Private visibility from the current Public visibility. This W1-08-R6 candidate addresses those two findings only; no review result exists for the revised text.
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R6 revision addresses those two findings only; no review result exists for this revised text.
+**W1-08-R5 independent review result.** The W1-08-R5 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required distinguishing review-branch publication from official PROJECT_STATE.md and main-branch adoption status; F-02 required a repository-visibility chronology distinguishing historical Private visibility from the current Public visibility. W1-08-R6 addressed those two findings only; its own review result is recorded below. The F-01 and F-02 labels are round-local; the W1-08-R5 and W1-08-R6 review findings are distinct.
+
+**W1-08-R6 independent review result.** The W1-08-R6 candidate received a ChatGPT independent review result of PASS_WITH_FINDINGS with findings F-01 and F-02: F-01 required correcting the R6 publication-status statements (including the stale NOT PUBLISHED / NO — not uploaded statements) and recording the actual W1-08-R6 review-branch publication at review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; F-02 required correcting the R6 upload-authorization record to reflect the one-time Human authorization for the completed W1-08-R6 review-branch publication and its limited scope. This W1-08-R7 candidate addresses those two findings only; no review result exists for the revised text.
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only; no review result exists for this revised text.
 
 ### 4.5 GitHub tooling state from accepted historical reports
 
-These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R6 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
+These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R7 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
 
 * gh is installed: GitHub CLI v2.107.0 at /Users/wang/.local/opt/gh/2.107.0/bin/gh, with symlink /Users/wang/.local/bin/gh. Official checksum, executable-integrity, and code-signature verification were reported successful.
@@ -263,5 +272,5 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | DSH post-commit read-only reconciliation | Accepted historical report; conversation-only; not persisted |
 
-W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R6 revision addresses those two findings only and awaits independent review.
+W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 received PASS_WITH_FINDINGS with findings F-01 and F-02. W1-08-R6 received PASS_WITH_FINDINGS with findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only and awaits independent review.
 
 ### 6.1 Bootstrap task interpretation
@@ -446,5 +455,5 @@
 | Independent top-level Harness fresh-session recovery | NOT VERIFIED | W1-06 established only a fresh isolated subagent context |
 | Cross-device recovery | NOT VERIFIED | Not tested in the evidence supplied |
-| Fixed-version recovery of a future state-document version | NOT VERIFIED | No official main-branch state-document commit after 8cbc46f exists; the W1-08-R5 review-branch publication is not main-branch adoption and this W1-08-R6 candidate is not committed to main |
+| Fixed-version recovery of a future state-document version | NOT VERIFIED | No official main-branch state-document commit after 8cbc46f exists; the W1-08-R5 and W1-08-R6 review-branch publications are not main-branch adoption and this W1-08-R7 candidate is not committed to main |
 
 W1-06 evidence qualification: W1-06 was not a genuinely independent top-level Harness session; it used an isolated non-fork subagent context. Its PASS_WITH_FINDINGS result is an accepted historical report, and its original report is not persisted in GitHub. This revision has not re-executed W1-06. Top-level fresh-session recovery remains NOT VERIFIED, and this revision does not upgrade W1-06 beyond PASS_WITH_FINDINGS.
@@ -489,5 +498,6 @@
 | W1-08-R4 | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Base candidate for W1-08-R5; succeeded W1-08-R3; no independent review result recorded; not the current candidate. |
 | W1-08-R5 | PRIOR CANDIDATE — PASS_WITH_FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R6; not the current candidate | Successor to W1-08-R4; clarifies the W1-08-R3/W1-08-R4 relationship and adds the review-result provenance qualification; published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; independent review returned PASS_WITH_FINDINGS with findings F-01 and F-02. |
-| W1-08-R6 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW | Successor to W1-08-R5; addresses F-01 review-publication status and F-02 repository-visibility chronology only; no review result exists for this revised text. |
+| W1-08-R6 | PRIOR CANDIDATE — PASS_WITH_FINDINGS — findings F-01 and F-02; correction addressed by W1-08-R7; not the current candidate | Successor to W1-08-R5; addressed review-publication status and repository-visibility chronology; published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; independent review returned PASS_WITH_FINDINGS with findings F-01 and F-02. |
+| W1-08-R7 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW | Successor to W1-08-R6; addresses W1-08-R6 review findings F-01 (publication status) and F-02 (upload-authorization record) only; no review result exists for this revised text. |
 | W2 | NOT STARTED | Controlled GitHub write-back validation |
 | W3 | NOT STARTED | Fixed-commit independent review loop |
@@ -501,5 +511,5 @@
 A task marked COMPLETED does not automatically imply that its evidence is persisted or independently verified. Refer to Section 6 for evidence limitations.
 
-W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R6 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has authorization for official PROJECT_STATE.md submission or main-branch adoption. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R6 revision addresses those two findings only. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
+W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R7 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has authorization for official PROJECT_STATE.md submission or main-branch adoption. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02; it is not the current candidate. This W1-08-R7 revision addresses the W1-08-R6 review findings only. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
 
 ## 9. Decisions and Proposals
@@ -545,5 +555,5 @@
 | R-04 | A committed PROJECT_STATE snapshot exists at 8cbc46f920fed29cc8683e8a667b794052f6165e, but its current-state fields are stale and the historical evidence baseline is incomplete | OPEN |
 | R-05 | Cross-session and cross-device recovery are not fully verified; W1-06 tested only an isolated subagent context | PARTIAL — top-level Harness session and cross-device recovery NOT VERIFIED |
-| R-06 | W1-08-R6 candidate has not yet passed independent review | OPEN |
+| R-06 | W1-08-R7 candidate has not yet passed independent review | OPEN |
 | R-07 | DSH project-state document writing has not been verified | NOT VERIFIED |
 | R-08 | W1-03, W1-04-R3, W1-05, W1-06, W1-07, the WF-GITHUB tool results, and earlier A4 results exist only in conversation/report context and are not independently persisted repository evidence | OPEN |
@@ -571,11 +581,14 @@
 |---|---|
 | Read the specified private repository through the existing authorized browser session | Previously performed for read-only verification |
-| Read a specified fixed commit | Previously performed for W1-01, W1-03, W1-05, W1-06, and W1-07 |
-| Create or modify local project files | No current authorization |
-| Create or modify GitHub repository content by DSH or automation | No current authorization |
-| Commit or push by DSH or automation | No current authorization |
+| Read a specified fixed commit | Previously performed for W1-01, W1-03, W1-05, W1-06, and W1-07, and for the W1-08 review cycles |
+| Create or modify local project files | Authorized only for the W1-08-R7 candidate and revision report; no general authorization |
+| Create or modify GitHub repository content by DSH or automation | No continuing authorization; the one-time W1-08-R5 and W1-08-R6 review-branch publications were separately authorized and completed (see below) |
+| Commit or push by DSH or automation | No continuing authorization; the W1-08-R5 (d7bf6d9) and W1-08-R6 (373bf37) review-branch commits were completed one-time authorizations; any further commit or push requires separate authorization |
 | Human creation and submission of Document 0.4.0-draft through the Safari GitHub web interface | Previously approved for the Human and executed — commit 8cbc46f920fed29cc8683e8a667b794052f6165e; not a continuing authorization |
-| Human creation and submission of Document 0.5.0-draft through the Safari GitHub web interface | No current authorization |
-| Create a pull request | No current authorization |
+| Human creation and submission of Document 0.5.0-draft through the Safari GitHub web interface | No current authorization; the separately authorized review-branch publications are recorded below |
+| W1-08-R5 review-branch publication to review/ai-dos-w1-08-r5 | One-time Human authorization; COMPLETED — commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; limited to the two specified R5 review files on that branch/path; not continuing |
+| W1-08-R6 review-branch publication to review/ai-dos-w1-08-r6 | One-time Human authorization; COMPLETED — commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; limited to the two specified R6 review files on that branch/path; not continuing |
+| Publish W1-08-R7 review materials or make any other further GitHub change | No current authorization; separate explicit Human authorization is required |
+| Create or merge a pull request | No current authorization |
 | Change repository settings or permissions | No current authorization |
 | Access, transmit, or store PATs | No current authorization |
@@ -583,5 +596,7 @@
 | Modify AI-DOS, AIPM, or MAIsland | No authorization from this experiment |
 
-The earlier Human approval was limited to the Human's own action of creating and submitting Document 0.4.0-draft through the Safari GitHub web interface. That submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It does not authorize DSH or automation to create GitHub files, commit, push, use GitHub API/OAuth/PAT/MCP, or modify remote content, and it is not an ongoing authorization or an approval of this 0.5.0-draft candidate. No authorization for submitting this candidate exists. The reported historical GitHub CLI installation and invocation did not authenticate any account and do not create present authority to install or configure additional tools or MCP connections.
+**Review-branch publication authorization history (one-time and completed).** The Human gave separate one-time authorizations for the review materials of W1-08-R5 on branch review/ai-dos-w1-08-r5 (commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352) and W1-08-R6 on branch review/ai-dos-w1-08-r6 (commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b). The W1-08-R6 authorization was limited to the two specified files at reviews/W1-08/R6/ on that branch and path; the W1-08-R5 authorization was similarly limited to its two review files at reviews/W1-08/R5/. Both authorizations were used once and are exhausted. They are not continuing GitHub write authorization. They do not authorize official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, any change to repository settings, or any other write. W1-08-R7 has not been published, and any future GitHub write requires separate explicit Human authorization.
+
+The earlier Human-only approval for Document 0.4.0-draft was limited to the Human's own action of creating and submitting that document through the Safari GitHub web interface. That submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization or an approval of this 0.5.0-draft candidate. The separate one-time W1-08-R5 and W1-08-R6 review-branch publications were the only DSH/automation GitHub writes authorized by those later instructions; they did not authorize use of the GitHub API/OAuth/PAT/MCP or any other repository content. The reported historical GitHub CLI installation and invocation did not authenticate any account and do not create present authority to install or configure additional tools or MCP connections.
 
 ### 11.2 Requirements for future write authorization
@@ -608,4 +623,7 @@
 * Do not treat conversation-only reports as persisted repository evidence.
 * Do not treat the earlier Human authorization for submission of Document 0.4.0-draft as authorization to submit this new candidate or any further change.
+* Do not treat the one-time W1-08-R5 or W1-08-R6 review-branch publication authorization as continuing, reusable, or applicable to any other branch, path, or file.
+* Do not treat review-branch publication as official PROJECT_STATE.md submission, main-branch adoption, permission to create a pull request, or permission to merge.
+* Do not treat the W1-08-R7 local candidate and report creation as any GitHub write authorization.
 * Do not treat installation or successful absolute-path execution of GitHub CLI, or support for MCP capability, as GitHub authentication, remote API access, or write authorization.
 * Do not modify other product repositories from this experiment workflow.
@@ -671,9 +689,9 @@
 | 0.3.0-draft | 2026-12-14 | Incorporated F-01 through F-08 and R2-01/R2-02 corrections; prior candidate; subsequently reviewed by W1-02-R1-A4 on 2026-12-15 | SUPERSEDED — not committed |
 | 0.4.0-draft | 2026-12-15 | Current-state correction after W1-02-R1-A4 PASS_WITH_FINDINGS; integrates W1-03 and W1-04-PREP reported results; subsequently reviewed by W1-04-R3 and committed | COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e; SUPERSEDED by 0.5.0-draft |
-| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks; W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R6 clarifies review-publication status and repository-visibility chronology | PROPOSED — AWAITING INDEPENDENT REVIEW; W1-08-R5 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; NOT ADOPTED IN MAIN |
+| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks; W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R6 clarifies review-publication status and repository-visibility chronology and was independently reviewed with PASS_WITH_FINDINGS (findings F-01 and F-02); W1-08-R7 corrects the W1-08-R6 publication-status and upload-authorization records | PROPOSED — AWAITING INDEPENDENT REVIEW; W1-08-R5 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r5 at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 PUBLISHED TO REVIEW BRANCH review/ai-dos-w1-08-r6 at 373bf373f2b17b132e9be76c045cd51a0deeaa7b; NOT ADOPTED IN MAIN |
 
 The 0.4.0-draft candidate was reviewed by W1-04-R3 (PASS) and committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. W1-07 subsequently found that its committed snapshot contained stale current-state statements. The document-status entry for 0.4.0-draft records the observed commit; it no longer describes that committed file as uncommitted.
 
-Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02; this W1-08-R6 revision addresses those findings only and is a proposed candidate awaiting independent review; no review result exists for this revised text.
+Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was subsequently independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only and is a proposed candidate awaiting independent review; no review result exists for this revised text.
 
 #### Review-attempt history
@@ -691,19 +709,20 @@
 | W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
 | W1-08-R5 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R5, at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R6 revision addresses those findings only; no review attempt ID or result exists for this revised text.
-
-Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e; the official main-branch PROJECT_STATE.md remains that version at that commit. Document 0.5.0-draft is not adopted in main. W1-08-R5 is published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; this W1-08-R6 candidate is not published. No review report is claimed to be persisted.
+| W1-08-R6 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R6, at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required |
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R5 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. W1-08-R6 was independently reviewed with PASS_WITH_FINDINGS — findings F-01 and F-02. This W1-08-R7 revision addresses the W1-08-R6 review findings only; no review attempt ID or result exists for this revised text.
+
+Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e; the official main-branch PROJECT_STATE.md remains that version at that commit. Document 0.5.0-draft is not adopted in main. W1-08-R5 is published to review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 is published to review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; this W1-08-R7 candidate is not published. No review report is claimed to be persisted.
 
 ## 14. Next Required Workflow Step
 
-Next required step: **independent review of Document 0.5.0-draft — W1-08-R6 — PROJECT_STATE post-commit state revision candidate**.
+Next required step: **independent review of Document 0.5.0-draft — W1-08-R7 — PROJECT_STATE post-commit state revision candidate**.
 
 Required verification:
 
-* Confirm that this W1-08-R6 revision text is based on the complete W1-08-R5 candidate text (SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc), which was based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and that the changes are limited to F-01 and F-02 while the decisions, permission boundaries, and history are preserved.
+* Confirm that this W1-08-R7 revision text is based on the complete W1-08-R6 candidate text (SHA-256 469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0), which was based on the complete W1-08-R5 candidate text (SHA-256 ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc), which was based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and that the changes are limited to the W1-08-R6 review findings F-01 and F-02 while the decisions, permission boundaries, and history are preserved.
 * Confirm that the historical review result for W1-08-R2 is recorded consistently in §4.4, §13, §15, and §16 as HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3, while the §8 W1-08-R2 work-stage status remains COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW.
-* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; that W1-08-R5 is the prior candidate and base candidate for W1-08-R6, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02, and is not the current candidate; and that W1-08-R6 is the current candidate awaiting independent review.
-* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), W1-08-R5 as the reviewed prior candidate and base candidate for W1-08-R6 (PASS_WITH_FINDINGS — findings F-01 and F-02), and W1-08-R6 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption.
+* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; that W1-08-R5 is the prior candidate and base candidate for W1-08-R6, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R5 review), and is not the current candidate; that W1-08-R6 is the prior candidate and base candidate for W1-08-R7, with an independent review result of PASS_WITH_FINDINGS — findings F-01 and F-02 (W1-08-R6 review), and is not the current candidate; and that W1-08-R7 is the current candidate awaiting independent review.
+* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), W1-08-R5 as the reviewed prior candidate and base candidate for W1-08-R6 (PASS_WITH_FINDINGS — findings F-01 and F-02), W1-08-R6 as the reviewed prior candidate and base candidate for W1-08-R7 (PASS_WITH_FINDINGS — findings F-01 and F-02), and W1-08-R7 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or authorization for official PROJECT_STATE.md submission or main-branch adoption.
 * Confirm that W1-03 remains PARTIAL, W1-04 is recorded COMPLETED with W1-04-R3 PASS, W1-05 COMPLETED — PASS, and W1-06/W1-07 COMPLETED — PASS_WITH_FINDINGS without simplifying either to PASS.
 * Confirm that W1-04-R1 is the candidate identity and W1-04-R3 is the revision round, and that W1-06's top-level fresh-session and W1-07's main-HEAD findings are accurately recorded.
@@ -713,7 +732,8 @@
 * Confirm that §15 attributes fixed-commit read to W1-01/W1-03 and review-package handoff only to W1-03.
 * Confirm that §16 covers the required historical reports, identifies evidence sources, treats original reports as NOT PERSISTED, and does not invent a path or hash.
-* Confirm that review-candidate publication (W1-08-R5 at review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352), official PROJECT_STATE.md submission (NO), and main-branch adoption (NOT AUTHORIZED) are distinguished; that W1-08-R6 is not published; and that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished without conflating the committed 0.4.0-draft with an uncommitted file.
+* Confirm that review-candidate publication for both W1-08-R5 (review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352) and W1-08-R6 (review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b) is recorded as YES with the exact commits, while W1-08-R7 is not published; that official PROJECT_STATE.md submission remains NO and main-branch adoption remains NOT AUTHORIZED; and that document-content status, repository commit status, project-state snapshot date, and current main HEAD are distinguished without conflating the committed 0.4.0-draft with an uncommitted file.
 * Confirm that current repository visibility is Public, that historical repository visibility during initial setup and W1-08-R5 candidate preparation was Private, and that visibility changed after W1-08-R5 candidate preparation with no precise change time asserted.
-* Confirm that W1-08-R1–R5 historical relationships, the W1-08-R2 evidence qualification, §9 decisions, §11 permission boundaries, and W2–W5 NOT STARTED / NOT AUTHORIZED statuses remain unchanged.
+* Confirm that W1-08-R1–R6 historical relationships, the W1-08-R2 evidence qualification, W1-08-R5's review result, §9 decisions, and W2–W5 NOT STARTED / NOT AUTHORIZED statuses remain preserved. Confirm that §11 permission boundaries now record the one-time R5/R6 review-branch publication authorizations accurately without turning them into continuing write authority.
+* Confirm that the §11 and §15 authorization records distinguish: the completed one-time W1-08-R6 review-branch publication authorization, limited to its two specified review files, branch and path; the earlier completed one-time R5 publication; and the continuing-not-authorized status of official PROJECT_STATE.md submission, main-branch adoption, a pull request, a merge, or any further GitHub write. Confirm that W1-08-R7 is not published and that no new GitHub write is authorized.
 * Confirm that H-01–H-06 remain Human-confirmed with their conversation-only source limit, and that P-02–P-06 remain PROPOSED and unapproved.
 * Confirm that the unresolved risks in §10 are retained and that W1-05/W1-06/W1-07 completion has not closed them.
@@ -726,7 +746,7 @@
 No DSH write or further task is automatically authorized.
 
-The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize official PROJECT_STATE.md submission or main-branch adoption of this 0.5.0-draft candidate. The W1-08-R5 review-branch publication was separately authorized; review-candidate publication is not official adoption. This W1-08-R6 candidate is not published, and no authorization for its official PROJECT_STATE.md submission or main-branch adoption exists.
-
-No local file creation by DSH, GitHub write, commit, push, PR, API/OAuth/PAT/MCP authentication, installation, credential handling, or product-repository modification is authorized by this document.
+The earlier Human-only approval covered creation and submission of Document 0.4.0-draft through the Safari GitHub web interface; that submission is reflected by commit 8cbc46f920fed29cc8683e8a667b794052f6165e. It is not an ongoing authorization and does not authorize official PROJECT_STATE.md submission or main-branch adoption of this 0.5.0-draft candidate. The W1-08-R5 and W1-08-R6 review-branch publications were separately authorized on a one-time basis and completed at d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 and 373bf373f2b17b132e9be76c045cd51a0deeaa7b respectively; the W1-08-R6 authorization was limited to its two specified review files, branch, and path. Neither is a continuing authorization. This W1-08-R7 candidate is not published. No authorization exists for its official PROJECT_STATE.md submission, main-branch adoption, a pull request, or a merge.
+
+No GitHub write, commit, push, PR, merge, API/OAuth/PAT/MCP authentication, installation, credential handling, or product-repository modification is authorized by this document. The only local file creation authorized for W1-08-R7 was its candidate and revision report.
 
 ## 15. Overall Status Summary
@@ -738,6 +758,8 @@
 | Dimension | Status |
 |---|---|
-| Document version under review | 0.5.0-draft — W1-08-R6 — AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
-| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — NO |
+| Document version under review | 0.5.0-draft — W1-08-R7 — AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
+| Review candidate publication | W1-08-R5 — YES, review branch review/ai-dos-w1-08-r5 at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; W1-08-R6 — YES, review branch review/ai-dos-w1-08-r6 at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; W1-08-R7 — NO |
+| W1-08-R6 publication commit | 373bf373f2b17b132e9be76c045cd51a0deeaa7b |
+| W1-08-R7 candidate publication | NO — not uploaded to GitHub |
 | Official PROJECT_STATE.md submission | NO — main remains 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e |
 | Main-branch adoption | NOT AUTHORIZED |
@@ -769,5 +791,7 @@
 | W1-08-R5 status | PRIOR CANDIDATE — PASS_WITH_FINDINGS (findings F-01 and F-02); review-branch publication at commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; not the current candidate |
 | W1-08-R5 review result | PASS_WITH_FINDINGS — findings F-01 and F-02; addressed by W1-08-R6 |
-| Current W1-08-R6 candidate | AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
+| W1-08-R6 status | PRIOR CANDIDATE — PASS_WITH_FINDINGS (findings F-01 and F-02); review-branch publication at commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; not the current candidate |
+| W1-08-R6 review result | PASS_WITH_FINDINGS — findings F-01 and F-02; addressed by W1-08-R7 |
+| Current W1-08-R7 candidate | AWAITING INDEPENDENT REVIEW; NOT PUBLISHED |
 | Project-state recovery from initial commit | PARTIAL — identity and content only; task state UNKNOWN (historical) |
 | Task-state recovery from initial commit | NOT VERIFIED (historical) |
@@ -783,17 +807,21 @@
 | Fixed-commit recovery of a new state-document version | NOT VERIFIED |
 | Formal product implementation authorization | NONE |
-| Authorization for DSH to write this W1-08-R6 candidate to GitHub | NONE |
+| Authorization for DSH to write the W1-08-R6 candidate to GitHub | ONE-TIME HUMAN AUTHORIZATION — COMPLETED for the two specified R6 review files at reviews/W1-08/R6/ on branch review/ai-dos-w1-08-r6; limited to that branch/path and files; not continuing |
+| Authorization for DSH to write the W1-08-R7 candidate to GitHub | NONE |
 | Previous Human-only submission of 0.4.0-draft via Safari | COMPLETED — committed at 8cbc46f920fed29cc8683e8a667b794052f6165e |
-| Review-branch publication of W1-08-R5 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352 |
+| Review-branch publication of W1-08-R5 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r5, commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; one-time authorization |
+| Review-branch publication of W1-08-R6 | AUTHORIZED AND COMPLETED — review branch review/ai-dos-w1-08-r6, commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; one-time authorization, limited to the two specified R6 review files at reviews/W1-08/R6/ |
 | Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R6 candidate | NONE |
+| Authorization for official PROJECT_STATE.md submission or main-branch adoption of the W1-08-R7 candidate | NONE |
+| Authorization for a pull request or merge | NONE |
 | W2–W5 | NOT STARTED / NOT AUTHORIZED |
 
-W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received authorization for official PROJECT_STATE.md submission or main-branch adoption. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R6 is the current candidate awaiting independent review.
+W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received authorization for official PROJECT_STATE.md submission or main-branch adoption. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the prior candidate and base candidate for W1-08-R6; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R6 is the prior candidate and base candidate for W1-08-R7; its independent review result is PASS_WITH_FINDINGS — findings F-01 and F-02 — and it is not the current candidate. W1-08-R7 is the current candidate awaiting independent review.
 
 Overall project status: **IN PROGRESS — READ-ONLY VALIDATION**
 
-Current candidate: **W1-08-R6 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and awaiting independent review; it is not published to GitHub and main-branch adoption is not authorized.
-
-Current next step: independent review of Document 0.5.0-draft — W1-08-R6. No result exists for this candidate.
+Current candidate: **W1-08-R7 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and awaiting independent review; it is not published to GitHub and main-branch adoption is not authorized.
+
+Current next step: independent review of Document 0.5.0-draft — W1-08-R7. No result exists for this candidate.
 
 ## 16. Historical Report Evidence Index
@@ -824,4 +852,5 @@
 | W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 | Human-reported ChatGPT review result; original review artifact missing; conversation-only | NO — NOT PERSISTED | NO — original review artifact missing | Review was of the W1-08-R2 revision candidate; correction addressed by W1-08-R3; it does not approve the revised text |
 | W1-08-R5 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R6 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R5 candidate at review branch commit d7bf6d9c4c86f4a4dab19bba1a7673cfd6710352; it does not approve the W1-08-R6 revised text |
+| W1-08-R6 | PASS_WITH_FINDINGS — findings F-01 and F-02; correction required; addressed by W1-08-R7 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R6 candidate at review branch commit 373bf373f2b17b132e9be76c045cd51a0deeaa7b; it does not approve the W1-08-R7 revised text |
 
 This index does not convert any reported result into independently persisted evidence. A summary in this document, including its acceptance as a historical result, is not the original report. Evidence limitations remain as recorded in Sections 6, 10, and 12.
@@ -829,10 +858,12 @@
 ## 17. Candidate Provenance Note
 
-This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R6 candidate.
+This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R7 candidate.
 
 - W1-08-R3 candidate text: 779 lines; 66,937 UTF-8 bytes including one trailing LF; SHA-256 `5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515`.
 - W1-08-R4 candidate text: 783 lines; 68,610 UTF-8 bytes including one trailing LF; SHA-256 `232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247`.
 - W1-08-R5 candidate text: 800 lines; 74,674 UTF-8 bytes including one trailing LF; SHA-256 `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`.
+- W1-08-R6 candidate text: 838 lines; 83,854 UTF-8 bytes including one trailing LF; SHA-256 `469f187fee501786e797280e021ad0316a2d0b3d02f6df3b560d73697ed7cdf0`.
 - W1-08-R4 was based on the complete W1-08-R3 candidate text. The R3→R4 modifications affected the document header and §§4, 6, 8, 10, 13, 14, 15, and 16; §§1, 2, 3, 5, 7, 9, 11, and 12 were unchanged.
 - W1-08-R6 was based on the complete W1-08-R5 candidate text. The R5→R6 modifications affected the document header and §§1, 3, 4, 5, 6, 7, 8, 10, 13, 14, 15, 16, and 17; §§2, 9, 11, and 12 were unchanged.
-- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R6 candidate hash.
+- W1-08-R7 was based on the complete W1-08-R6 candidate text. The R6→R7 modifications affected the document header and §§4, 6, 7, 8, 10, 11, 13, 14, 15, 16, and 17; §§1, 2, 3, 5, 9, and 12 were unchanged.
+- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R7 candidate hash.
````
