# AI-DOS W1-08-R5 — 最小修订报告

- 日期：2026-12-15（Asia/Shanghai）
- 任务：AI-DOS W1-08-R5 — 最小修订实施
- 状态：**CANDIDATE PREPARED — AWAITING INDEPENDENT REVIEW**
- 性质：仅生成新候选文本与修订报告；不构成独立审查通过、Git 提交授权或 GitHub 写入授权。

## 1. 基线与完整性

### 1.1 修订基线（重新从原始 DSH 会话恢复并验证）

- DSH session：`session-e3d4b39e-73b9-4a13-8d56-55fecfdbe051`
- 原始 assistant message：**seq 4497**，2026-12-15T05:37:17.830Z（Asia/Shanghai 13:37:17.830）
- 从该消息中 ````markdown` 围栏正文第 19–801 行（即外层围栏内全部正文）提取的 W1-08-R4 候选文本：
  - 783 行
  - 68,610 UTF-8 bytes（含末尾一个 LF）
  - SHA-256 `232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247`
- **与任务指定的 R4 预期 SHA-256 一致。** 基线验证通过后才进行修订；没有从 R1/2/3 拼接。
- 这个 R4 文本是会话中的原始候选正文；不是本地已存在的文件。R4 原文件/原记录未修改。

### 1.2 A. 新候选完整性

| 字段 | 值 |
|---|---|
| 候选编号 | **W1-08-R5** |
| 文档版本 | **0.5.0-draft** |
| 文件 | `AI-DOS-W1-08-R5-PROJECT_STATE-CANDIDATE.md` |
| 完整文本行数 | **800** |
| UTF-8 字节数 | **74,674** |
| 末尾 LF | **是，恰有一个** |
| SHA-256 | **`ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`** |
| 状态 | **AWAITING INDEPENDENT REVIEW** |

**计算方法：** 对候选文件全部 74,674 bytes（包含末尾 LF）直接做 SHA-256。用系统 `shasum -a 256` 与独立 Python `hashlib.sha256(Path.read_bytes())` 结果一致；行数用 `wc -l` 与 Python splitlines 交叉校验。本次没有在候选正文中嵌入 R5 自身 hash（避免自指）；R5 hash 只记录在本报告和交付结果中。

## 2. B. 修改清单（按事项）

以下 Before/After 为关键摘录；**全部逐行变化见本报告附录完整 unified diff**。所有行号均为该版本正文行号（R4 为原始 seq 4497 正文行号，R5 为候选文件行号）。

### 修改事项 1 — 候选身份 / 版本轮次和范围（对应 F01、F04；同时属于新候选身份要求）

- 原章节/字段：header 元数据。
- R4 Before：`Revision round: W1-08-R4`；`Base candidate: W1-08-R3 — …`；`Candidate designation: W1-08-R4 — …`；`Revision scope: W1-08-R2 historical review-result label correction`。
- R5 After：`Revision round: W1-08-R5`；`Base candidate: W1-08-R4 — …`；`Candidate designation: W1-08-R5 — …`；`Revision scope: candidate relationship, authoritative task-ledger completion, and review-result provenance qualification`。
- 另在 header `Earlier candidate review` 行后新增两条关系字段：
  - `W1-08-R3 candidate relationship: prior candidate / base candidate for W1-08-R4; no independent review result recorded; not the current candidate.`
  - `W1-08-R4 candidate status: prior candidate / base candidate for W1-08-R5; recorded review state at handoff: AWAITING INDEPENDENT REVIEW; not independently reviewed; not the current candidate.`
- 理由：新候选必须为 W1-08-R5，基线为 R4；F01 要求明确 R3/R4 关系；不得改写 R3 历史状态。
- 证据/依据：R4 header；seq 4372 R3 全文；seq 4497 R4 全文。

### 修改事项 2 — §4.1/§4.2 的当前候选指针

- R4：`| Candidate designation | W1-08-R4 … |`；`| Revision round | W1-08-R4 |`；`Current task: W1-08-R4 — Historical Review Result Label Correction`；`Current next step: … W1-08-R4 candidate`。
- R5：候选 designation/revision round 均改为 W1-08-R5；当前任务为 `W1-08-R5 — Candidate Relationship, Task Ledger, and Review-Result Provenance Clarification`；next step 为 W1-08-R5 candidate。
- 理由：R5 是唯一当前候选/当前任务，R4 是 previous/base candidate。
- F01、F02。

### 修改事项 3 — §4.3 候选关系叙述（完整替换该段）

- R4 After 原句：`W1-08-R2 … subsequent independent review returned PASS_WITH_FINDINGS — F-05 …`；`This W1-08-R4 revision corrects the W1-08-R2 historical review-result label only …`。
- R5：给 W1-08-R2 结果加 `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING` 限定；新增：
  - `W1-08-R3 is the prior candidate and base candidate for W1-08-R4; … no independent review result is recorded for it … not the current candidate.`
  - `W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate.`
  - 并说明 R5 修订范围为关系澄清、§8 台账补全和 provenance qualification。
- 理由：将 F01 的关系落到 §4；F03 在 §4 的行文中也统一限定。
- F01、F03。

### 修改事项 4 — §4.4 W1-08-R2 历史审查结果与来源限定

- R4 第145行 W1-08-R2 结果：`PASS_WITH_FINDINGS — F-05 identified: …`。
- R5 同行：`HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: …`。
- R5 在 §4.4 表后新增一整段 **W1-08-R2 historical review-result evidence qualification**：说明该标签来自 DSH 原始会话 Human-channel 指令 **seq 4379**（2026-12-15；session-e3d4…）；原始 ChatGPT 独立审查报告未在 DSH 会话记录中找到；其完整内容及绑定的候选文本无法独立验证；标签仍作为 Human-reported 历史结果保留，不改写历史，也不宣称已由原始 review artifact 验证。
- 理由：R5-F03。保留 `PASS_WITH_FINDINGS` 原文，不删、不将其改成 PASS，也不臆造报告/审查时间/签名。
- F03。

### 修改事项 5 — §4.5/§6 的修订轮次引用与 W1-08-R2 标签限定

- R4：`not re-executed in this W1-08-R4 revision` → R5 改 `W1-08-R5 revision`。
- §6 关于 W1-08-R2 的 `independent review returned PASS_WITH_FINDINGS — F-05 …` 句，增加同一 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定，并改为 R5 的修订说明。
- 理由：新候选编号更新 + 多处来源限定一致化。
- F03、F04（provenance chain 的上下文也同步到 R5）。

### 修改事项 6 — §8 权威任务台账（F02 核心）

- R4 §8 只有 W1-08-R1、W1-08-R2 两行（后接 W2）。
- R5 在 W1-08-R2 后新增 3 行，原有 R1/R2 行保留（R2 的 work-stage status 仍为 `COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW`；仅在其 note 中给后续 review 加 HUMAN-REPORTED 限定）：
  - `| W1-08-R3 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | Work-stage completion: a separate candidate was produced; addressed F-05 reported in the W1-08-R2 review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING); base candidate for W1-08-R4; no independent review result recorded; not the current candidate. |`
  - `| W1-08-R4 | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Base candidate for W1-08-R5; succeeded W1-08-R3; no independent review result recorded; not the current candidate. |`
  - `| W1-08-R5 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Successor to W1-08-R4; clarifies W1-08-R3/W1-08-R4 relationship; completes §8 for W1-08-R3/W1-08-R4; adds review-result provenance qualification; no review result exists for this revised text. |`
- 同时更新 §8 表后说明段（将原 `current W1-08-R4 candidate` / `W1-08-R3 remains …` 更新为 R5 当前候选、R3/R4 prior 状态），并将 W1-08-R2 review 结果加来源限定。
- 理由：F02 的遗漏已确认；R3 原行状态保持 AWAITING（未改 SUPERSEDED），补记“独立候选文本已形成、处理 F-05、是 R4 基础候选、不再当前、无结果”；R4 增补 prior 行；R5 为唯一 current 行。未写 `PASS`。
- F01、F02、F03。

### 修改事项 7 — §10 R-06

- R4：`| R-06 | W1-08-R4 candidate has not yet passed independent review | OPEN |`
- R5：`W1-08-R5 candidate has not yet passed independent review`。
- 理由：当前候选号更新；没有改风险边界/结论。
- F01。

### 修改事项 8 — §13.3 文档版本历史 / review-attempt 表 / 叙述

- 0.5.0-draft 历史行 R4 描述后追加 R5 内容（关系澄清、§8 补全、provenance qualification），并在 W1-08-R2 的 `PASS_WITH_FINDINGS` 前加 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定。
- W1-08-R2 review-attempt 表行结果加同一限定。
- 叙述中的 `subsequent review of W1-08-R2 returned …` 同样加限定，且 “This W1-08-R4 revision …” 改为 R5；保留原 W1-08-R1、W1-04 等历史结果不动。
- 理由：F03 全文档一致；F01 新当前候选；既有历史事实未改。
- F01、F03。

### 修改事项 9 — §14 Next Required Workflow Step

- R4：next required step = W1-08-R4；checklist 说 “W1-08-R3 remains AWAITING … W1-08-R4 current candidate”；且“§8 adds W1-08-R1 and W1-08-R2 …”。
- R5：next required step = W1-08-R5；要求核验：
  - R5 以完整 W1-08-R4 candidate 为基础（嵌入 R4 SHA-256 `232a…` 与 R3 SHA-256 `5c0…`），保留来源链；
  - R3 是 R4 的 prior/base；无独立审查结果、不是当前候选；
  - R4 是 R5 的 prior/base；尚未通过独立审查、不是当前候选；
  - R5 是当前候选 awaiting independent review；
  - §8 已列 R1–R5，且历史状态/含义保持；
  - W1-08-R2 的历史结果各处均以 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 标识。
- 理由：更新下一轮 review 对象并纳入 F01–F03 的验证要求，避免 checklist 自身仍描述旧状态。
- F01、F02、F03、F04。

### 修改事项 10 — §15 Overall Status Summary

- `Document version under review`：`W1-08-R4` → `W1-08-R5`。
- 原 `Current W1-08-R4 candidate` 行替换为 `W1-08-R4 status | PRIOR CANDIDATE — … not the current candidate` + `Current W1-08-R5 candidate | AWAITING INDEPENDENT REVIEW; NOT COMMITTED`。
- 原 `W1-08-R3 status | AWAITING…` 增加 prior/无结果/非常 current 限定。
- W1-08-R2 status 与 review result 加 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING 限定；`Authorization for submission of W1-08-R4 candidate` 改为 R5；底部 narrative、Current candidate、Current next step 均更新为 R5，并明确 R3/R4 不再 current。
- 理由：F01/F02/F03；保留原 W1-08-R1、W1-04、W1-06、W1-07 等既有结论。
- F01、F02、F03。

### 修改事项 11 — §16 Historical Report Evidence Index

- W1-08-R2 行 result 由 `PASS_WITH_FINDINGS — …` 改为 `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — …`；Evidence source 改为 `Human-reported ChatGPT review result; original review artifact missing; conversation-only`；`Independently re-verifiable` 改为 `NO — original review artifact missing`。已有 `NO — NOT PERSISTED` 保留。
- 其他行未动（W1-08-R1 等）。
- 理由：F03 全文档一致，不把该标签写为已由原始 artifact 独立验证。
- F03。

### 修改事项 12 — 新增 §17 Candidate Provenance Note（F04）

新增（文末） 4 条 provenance 记录：

- W1-08-R3 candidate text：779 行；66,937 UTF-8 bytes；SHA-256 `5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515`。
- W1-08-R4 candidate text：783 行；68,610 UTF-8 bytes；SHA-256 `232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247`。
- R4 基于完整 R3；R3→R4 修改涉及 document header 和 §§4、6、8、10、13、14、15、16；§§1、2、3、5、7、9、11、12 未变。
- 这些是历史候选文本的完整性标识，不是 review result，也不是 R5 hash。

理由：记录 R3→R4 来源证据（F04）；不改既有版本历史。
- F04。

### 修改事项 13 — 其他未改内容

- §1、§2、§3、§5、§7、§9、§11、§12 与 R4 逐字节一致。
- 未改变 W1-04、W1-06、W1-07 的既有审查结论；未改变 W1-02 的历史审查尝试；未改变 H-01–H-06、P-02–P-06、权限/授权边界、CLI/MCP 描述、W2–W5 状态；未新增产品功能/架构内容。
- 例外是 §10 只改 R-06 当前候选编号，不改变风险内容。 

## 3. C. 差异统计

| 指标 | 数值 |
|---|---:|
| R4 行数 | 783 |
| R5 行数 | 800（净增 17） |
| R4 UTF-8 bytes | 68,610 |
| R5 UTF-8 bytes | 74,674 |
| 新增行（unified diff `+` 行） | **56** |
| 删除行（unified diff `-` 行） | **39** |
| 修改块（SequenceMatcher 非 equal opcode） | **25** |
| 统一 diff hunk（2 行上下文） | **16** |
| R4→R5 diff 总行数 | 196 |

- **未变化章节（逐字节一致）：** §1、§2、§3、§5、§7、§9、§11、§12。
- **实际变化章节：** document header；§4、§6、§8、§10、§13、§14、§15、§16；并新增 §17。
- 该变化范围比 R4 自述的“仅标签修正”大，但完全属于本轮授权范围（候选关系、§8 ledger、来源限定、provenance）。没有改 §1–§3/§5/§7/§9/§11/§12，没有重写整份 PROJECT_STATE。
- 完整 unified diff 见附录。

## 4. D. 一致性验证

| # | 要求 | 验证结果 | 证据 |
|---:|---|---|---|
| 1 | R3 不再被误认为当前候选 | **PASS** — R3 全文只在 prior/base（R4）语境出现；`current W1-08-R3` 0 处 | R5 header、§4.3、§8 新行、§14、§15 |
| 2 | R3 历史 Review state 未被篡改 | **PASS** — R3 原候选未改；R5 写 `PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; no independent review result recorded`，无 `SUPERSEDED` 赋予 R3；未改 R3 SHA | §8 R3 行、§15、r3 原 seq4372 未变 |
| 3 | R4 不再被误认为已审查通过 | **PASS** — R4 写 prior candidate；明确 `has not passed independent review`、`not independently reviewed`；无 PASS 用于 R4 正文 | header、§4.3、§8、§14、§15 |
| 4 | R5 是唯一当前候选 | **PASS** — `Current candidate`、next step、§15 `Current W1-08-R5 candidate` 指向 R5；`current W1-08-R4/R3` 0 处 | header、§4、§14、§15 |
| 5 | §8 与其他章节的任务状态一致 | **PASS** — §8 现含 W1-08-R1–R5 行；R1/R2 原状态保留；R3/R4/R5 状态与 §4/§14/§15 对齐；W2 仍 NOT STARTED | §8 新行 463–467 等 |
| 6 | W1-08-R2 历史标签的证据限制在所有相关位置一致表达 | **PASS** — §4.3/§4.4 表与说明/§6/§8/§13.3/§14/§15/§16 的 W1-08-R2 结果引用均加 `HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING`；保留 `PASS_WITH_FINDINGS` 原文 | 上述各节；见搜索核验 |
| 7 | 原有权限、审批和 W2–W5 边界没有改变 | **PASS** — §11、§9 等逐字节相同；§2/§3/§7/§12 相同；§10 仅改 R-06 当前候选号；W2–W5 行未改 | section-by-section 比较；diff |

## 5. E. 修订后状态

**W1-08-R5: AWAITING INDEPENDENT REVIEW**

- 文档版本仍为 0.5.0-draft。
- 本次完成仅表示 **候选文本修订完成**，不表示独立审查通过。
- R5 尚未提交，不是 committed；不得开始 GitHub 写入。
- R3、R4 保持历史候选身份；不得抹去。
- W1-08-R2 的 `PASS_WITH_FINDINGS` 标签保留，但仅为 HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING；不是已经原始报告独立验证的结果。

## 6. 文件与边界

- 新增候选文本：`AI-DOS-W1-08-R5-PROJECT_STATE-CANDIDATE.md`
  - 800 lines, 74,674 bytes, SHA-256 `ee77d191402b2f30e3420f0b7db6d37101f8207fdf1b635c608229f3fe0753cc`
- 新增本修订报告：`AI-DOS-W1-08-R5-REVISION-REPORT.md`
- 原 R1–R4 候选没有本地文件被覆盖；未修改 GitHub、未 commit/push、未创建 branch、未改认证配置、未启动 W2–W5。
- 本报告不包含任何凭据值。

---

## 附录 A — 完整 unified diff（W1-08-R4 → W1-08-R5）

> 说明：`-` 是 R4 原行，`+` 是 R5 新行；diff 以两个空行上下文显示。diff 的“文件”标签仅指候选正文（R4 来自 seq 4497；R5 为新建候选文件），不是两个已存在的本地源文件。

```diff
--- AI-DOS-W1-08-R4-PROJECT_STATE-CANDIDATE (seq 4497 body)
+++ AI-DOS-W1-08-R5-PROJECT_STATE-CANDIDATE
@@ -6,13 +6,15 @@
 Submitted to GitHub: NO — this candidate is not committed
 Subtask: W1-08
-Revision round: W1-08-R4
-Base candidate: W1-08-R3 — PROJECT_STATE post-commit state revision candidate
-Candidate designation: W1-08-R4 — PROJECT_STATE post-commit state revision candidate
-Revision scope: W1-08-R2 historical review-result label correction
+Revision round: W1-08-R5
+Base candidate: W1-08-R4 — PROJECT_STATE post-commit state revision candidate
+Candidate designation: W1-08-R5 — PROJECT_STATE post-commit state revision candidate
+Revision scope: candidate relationship, authoritative task-ledger completion, and review-result provenance qualification
 Prepared: 2026-12-15
 Project-state snapshot as of: 2026-12-15, incorporating accepted results through W1-07
 Review state: AWAITING INDEPENDENT REVIEW
-Prior candidate review: W1-08-R2 — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
+Prior candidate review: W1-08-R2 — HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3
 Earlier candidate review: W1-08-R1 — PASS_WITH_FINDINGS (2026-12-15; findings F-01 through F-04; addressed by W1-08-R2)
+W1-08-R3 candidate relationship: prior candidate / base candidate for W1-08-R4; no independent review result recorded; not the current candidate.
+W1-08-R4 candidate status: prior candidate / base candidate for W1-08-R5; recorded review state at handoff: AWAITING INDEPENDENT REVIEW; not independently reviewed; not the current candidate.
 Base committed version: 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e
 Current GitHub main HEAD (W1-07 observation): 8cbc46f920fed29cc8683e8a667b794052f6165e
@@ -106,6 +108,6 @@
 | Document content version | 0.5.0-draft |
 | Document content status | PROPOSED — NOT YET COMMITTED |
-| Candidate designation | W1-08-R4 — PROJECT_STATE post-commit state revision candidate |
-| Revision round | W1-08-R4 |
+| Candidate designation | W1-08-R5 — PROJECT_STATE post-commit state revision candidate |
+| Revision round | W1-08-R5 |
 | Review state | AWAITING INDEPENDENT REVIEW — no result exists for this revised text |
 | Committed base version | 0.4.0-draft — COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e |
@@ -119,7 +121,7 @@
 
 * Current stage: W1 — Three-Party Workflow Validation
-* Current task: W1-08-R4 — Historical Review Result Label Correction
+* Current task: W1-08-R5 — Candidate Relationship, Task Ledger, and Review-Result Provenance Clarification
 * Current task state: revised candidate prepared; AWAITING INDEPENDENT REVIEW
-* Current next step: independent review of Document 0.5.0-draft — W1-08-R4 candidate (Section 14)
+* Current next step: independent review of Document 0.5.0-draft — W1-08-R5 candidate (Section 14)
 * Completed through W1-07: W1-04, W1-05, W1-06, and W1-07 — see Section 8 for result levels and limits; GitHub tool investigation tasks are also recorded in Section 6.6 and Section 8
 * W2–W5 remain NOT STARTED and are not authorized
@@ -127,5 +129,5 @@
 ### 4.3 Review outcome and current candidate
 
-W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects the W1-08-R2 historical review-result label only and awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received GitHub submission authorization.
+W1-08-R1 is recorded as COMPLETED — PASS_WITH_FINDINGS; its independent review identified findings F-01 through F-04 and required correction. W1-08-R2 is recorded as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage): it prepared the revision addressing F-01 through F-04, and its subsequent independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; it addressed F-05, no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded review state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger for W1-08-R3 and W1-08-R4, and adds the review-result provenance qualification; it awaits independent review. These stage-completion statuses do not mean the current candidate has passed review or received GitHub submission authorization.
 
 Earlier, **W1-04-R3 — PASS** was the accepted candidate review of Document 0.4.0-draft — candidate identity **W1-04-R1**. That candidate was subsequently committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. This is accepted historical input, not a review of the current candidate.
@@ -143,11 +145,13 @@
 | W1-04-R3 | Complete candidate review of Document 0.4.0-draft — candidate identity W1-04-R1 — for revision round W1-04-R3 | PASS — accepted historical result |
 | W1-08-R1 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R1, before revision round W1-08-R2 | PASS_WITH_FINDINGS — findings F-01 through F-04; correction required |
-| W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R2, after revision round W1-08-R2 | PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects that historical review-result label; no review result exists for the revised text.
+| W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
+
+**W1-08-R2 historical review-result evidence qualification:** The W1-08-R2 label is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING. It is based on the DSH original session Human-channel instruction seq 4379 (2026-12-15; session-e3d4b39e-73b9-4a13-8d56-55fecfdbe051). The original ChatGPT independent review report was not found in the DSH session records. Its complete content and the candidate text to which it is bound cannot be independently verified. The label is retained as a Human-reported historical review result and is not represented as verified from an original review artifact. This qualification applies to every reference to the W1-08-R2 historical review result in this document.
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. W1-04-PREP did not find a pre-existing A4 PASS record, and no such record was fabricated. W1-02-R1-A4's PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently returned PASS for Document 0.4.0-draft. Separately, the W1-08-R1 candidate review returned PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed them. The subsequent W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the candidate relationship and adds the review-result provenance qualification; no review result exists for the revised text.
 
 ### 4.5 GitHub tooling state from accepted historical reports
 
-These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R4 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
+These facts come from accepted historical reports and conversation context; they were not re-executed in this W1-08-R5 revision, and the original reports are not persisted in GitHub. The related task IDs are WF-GITHUB-TOOL-SELECTION-01, WF-GITHUB-TOOL-INSTALL-01, WF-GITHUB-TOOL-VERIFY-02, and WF-GITHUB-MCP-VERIFY-01 (Sections 6.6, 8, and 16).
 
 * gh is installed: GitHub CLI v2.107.0 at /Users/wang/.local/opt/gh/2.107.0/bin/gh, with symlink /Users/wang/.local/bin/gh. Official checksum, executable-integrity, and code-signature verification were reported successful.
@@ -238,5 +242,5 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | DSH post-commit read-only reconciliation | Accepted historical report; conversation-only; not persisted |
 
-W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects that historical review-result label only and awaits independent review.
+W1-02-R1-A4 was performed on 2026-12-15. It is not a historical 2026-12-14 attempt. Its PASS_WITH_FINDINGS result did not approve later candidates. W1-04-R3 subsequently reviewed Document 0.4.0-draft and returned PASS; that result does not approve the W1-08-R1 candidate. The W1-08-R1 candidate received a separate review result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent W1-08-R2 review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger, and qualifies that historical review-result evidence; it awaits independent review.
 
 ### 6.1 Bootstrap task interpretation
@@ -458,5 +462,8 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | main HEAD 8cbc46f920fed29cc8683e8a667b794052f6165e verified; no new commits; stale PROJECT_STATE statements confirmed |
 | W1-08-R1 | COMPLETED — PASS_WITH_FINDINGS | Findings F-01 through F-04 identified and required correction; work-stage completion status only, not current-candidate review approval or GitHub submission authorization |
-| W1-08-R2 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | W1-08-R2 work-stage completion: revision candidate prepared and awaiting independent review at that stage; its subsequent independent review identified F-05, addressed by W1-08-R3; not review approval or GitHub submission authorization |
+| W1-08-R2 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | W1-08-R2 work-stage completion: revision candidate prepared and awaiting independent review at that stage; its subsequent independent review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING) identified F-05, addressed by W1-08-R3; not review approval or GitHub submission authorization |
+| W1-08-R3 | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW | Work-stage completion: a separate candidate was produced; addressed F-05 reported in the W1-08-R2 review (HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING); base candidate for W1-08-R4; no independent review result recorded; not the current candidate. |
+| W1-08-R4 | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Base candidate for W1-08-R5; succeeded W1-08-R3; no independent review result recorded; not the current candidate. |
+| W1-08-R5 | CURRENT CANDIDATE — AWAITING INDEPENDENT REVIEW; NOT COMMITTED | Successor to W1-08-R4; clarifies W1-08-R3/W1-08-R4 relationship; completes §8 for W1-08-R3/W1-08-R4; adds review-result provenance qualification; no review result exists for this revised text. |
 | W2 | NOT STARTED | Controlled GitHub write-back validation |
 | W3 | NOT STARTED | Fixed-commit independent review loop |
@@ -470,5 +477,5 @@
 A task marked COMPLETED does not automatically imply that its evidence is persisted or independently verified. Refer to Section 6 for evidence limitations.
 
-W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R4 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has GitHub submission authorization. The W1-08-R2 independent review returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects that historical review-result label; W1-08-R3 remains awaiting independent review. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
+W1-04-R3 is a 2026-12-15 review result for candidate identity W1-04-R1. Its PASS does not approve the current W1-08-R5 candidate (Document 0.5.0-draft). W1-08-R1 is recorded COMPLETED — PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 is recorded COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW. These work-stage statuses do not mean the current candidate passed review or has GitHub submission authorization. The W1-08-R2 independent review result is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; its recorded state is AWAITING INDEPENDENT REVIEW; it has not passed independent review and is not the current candidate. This W1-08-R5 revision clarifies the candidate relationship, completes the §8 ledger for W1-08-R3/W1-08-R4, and adds the review-result provenance qualification. W1-06's PASS_WITH_FINDINGS and W1-07's PASS_WITH_FINDINGS must not be simplified to PASS.
 
 ## 9. Decisions and Proposals
@@ -514,5 +521,5 @@
 | R-04 | A committed PROJECT_STATE snapshot exists at 8cbc46f920fed29cc8683e8a667b794052f6165e, but its current-state fields are stale and the historical evidence baseline is incomplete | OPEN |
 | R-05 | Cross-session and cross-device recovery are not fully verified; W1-06 tested only an isolated subagent context | PARTIAL — top-level Harness session and cross-device recovery NOT VERIFIED |
-| R-06 | W1-08-R4 candidate has not yet passed independent review | OPEN |
+| R-06 | W1-08-R5 candidate has not yet passed independent review | OPEN |
 | R-07 | DSH project-state document writing has not been verified | NOT VERIFIED |
 | R-08 | W1-03, W1-04-R3, W1-05, W1-06, W1-07, the WF-GITHUB tool results, and earlier A4 results exist only in conversation/report context and are not independently persisted repository evidence | OPEN |
@@ -640,9 +647,9 @@
 | 0.3.0-draft | 2026-12-14 | Incorporated F-01 through F-08 and R2-01/R2-02 corrections; prior candidate; subsequently reviewed by W1-02-R1-A4 on 2026-12-15 | SUPERSEDED — not committed |
 | 0.4.0-draft | 2026-12-15 | Current-state correction after W1-02-R1-A4 PASS_WITH_FINDINGS; integrates W1-03 and W1-04-PREP reported results; subsequently reviewed by W1-04-R3 and committed | COMMITTED at 8cbc46f920fed29cc8683e8a667b794052f6165e; SUPERSEDED by 0.5.0-draft |
-| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks | PROPOSED — NOT YET COMMITTED |
+| 0.5.0-draft | 2026-12-15 | Post-commit state reconciliation as W1-08-R1; revised in W1-08-R2 after PASS_WITH_FINDINGS (findings F-01 through F-04); further revised in W1-08-R3 after HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS on W1-08-R2 — F-05 identified: task-ledger completeness correction required; W1-08-R4 corrects the W1-08-R2 historical review-result label; W1-08-R5 clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes §8 for W1-08-R3 and W1-08-R4, and qualifies the review-result provenance; records accepted W1-04-R3 through W1-07 results; adds a historical-report evidence index, snapshot/commit mapping, and current uncertainty; updates status, ledger, and risks | PROPOSED — NOT YET COMMITTED |
 
 The 0.4.0-draft candidate was reviewed by W1-04-R3 (PASS) and committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. W1-07 subsequently found that its committed snapshot contained stale current-state statements. The document-status entry for 0.4.0-draft records the observed commit; it no longer describes that committed file as uncommitted.
 
-Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review of W1-08-R2 returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects that historical review-result label. The revised W1-08-R4 text is a proposed candidate, not committed or independently reviewed; no review result exists for it.
+Version 0.5.0-draft is proposed because this is a material post-commit revision: it updates current status and the task ledger, records W1-04-R3 through W1-07 accepted results, adds the historical-report evidence index, corrects decision/authorization chronology, and retains unresolved risks. The W1-08-R1 candidate received ChatGPT independent review result PASS_WITH_FINDINGS with findings F-01 through F-04; W1-08-R2 addressed those findings. The subsequent independent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger for W1-08-R3 and W1-08-R4, and qualifies that historical review-result evidence. The revised W1-08-R5 text is a proposed candidate, not committed or independently reviewed; no review result exists for it.
 
 #### Review-attempt history
@@ -658,7 +665,7 @@
 | W1-04-R3 | ChatGPT complete candidate review of Document 0.4.0-draft — candidate identity W1-04-R1 — revision round W1-04-R3, on 2026-12-15 | PASS — accepted historical result |
 | W1-08-R1 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R1, before revision round W1-08-R2 | PASS_WITH_FINDINGS — findings F-01 through F-04; correction required |
-| W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R2, after revision round W1-08-R2 | PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
-
-W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review of W1-08-R2 returned PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R4 revision corrects that historical review-result label. No review attempt ID or result exists for the revised text.
+| W1-08-R2 | ChatGPT independent review of Document 0.5.0-draft — candidate identity W1-08-R2, after revision round W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
+
+W1-02-R1-A4 occurred on 2026-12-15 and is not one of the 2026-12-14 historical attempts. It was not a historical A4 PASS record found by W1-04-PREP; no earlier A4 PASS was fabricated. W1-04-R3 is a separate later candidate-review round for candidate W1-04-R1 and returned PASS. Those earlier results do not approve the W1-08-R1 candidate. The W1-08-R1 candidate was separately reviewed with result PASS_WITH_FINDINGS (findings F-01 through F-04); W1-08-R2 addressed those findings. The subsequent review result of W1-08-R2 is HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3. This W1-08-R5 revision clarifies the W1-08-R3/W1-08-R4 candidate relationship, completes the §8 authoritative task ledger, and qualifies that review-result provenance. No review attempt ID or result exists for the revised text.
 
 Document 0.4.0-draft is committed at 8cbc46f920fed29cc8683e8a667b794052f6165e. Document 0.5.0-draft is not committed. No review report is claimed to be persisted.
@@ -666,12 +673,12 @@
 ## 14. Next Required Workflow Step
 
-Next required step: **independent review of Document 0.5.0-draft — W1-08-R4 — PROJECT_STATE post-commit state revision candidate**.
+Next required step: **independent review of Document 0.5.0-draft — W1-08-R5 — PROJECT_STATE post-commit state revision candidate**.
 
 Required verification:
 
-* Confirm that this W1-08-R4 revision text is based on the complete W1-08-R3 candidate text, which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and preserves the original §§1–15, decisions, boundaries, and history.
-* Confirm that the historical review result for W1-08-R2 is recorded consistently in §4.4, §13, §15, and §16 as PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3, while the §8 W1-08-R2 work-stage status remains COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW.
-* Confirm that W1-08-R3 remains AWAITING INDEPENDENT REVIEW and W1-08-R4 is the current candidate awaiting independent review.
-* Confirm that §8 adds W1-08-R1 and W1-08-R2 after W1-07, records W1-08-R1 as COMPLETED — PASS_WITH_FINDINGS (F-01 through F-04 identified and required correction) and W1-08-R2 as COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or GitHub submission authorization.
+* Confirm that this W1-08-R5 revision text is based on the complete W1-08-R4 candidate text (SHA-256 232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247), which was based on the complete W1-08-R3 candidate text (SHA-256 5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515), which traces back through W1-08-R2 and W1-08-R1 to the complete fixed-commit text at 8cbc46f920fed29cc8683e8a667b794052f6165e, and preserves the original §§1–15, decisions, boundaries, and history.
+* Confirm that the historical review result for W1-08-R2 is recorded consistently in §4.4, §13, §15, and §16 as HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3, while the §8 W1-08-R2 work-stage status remains COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW.
+* Confirm that W1-08-R3 is the prior candidate and base candidate for W1-08-R4, with no independent review result recorded and not the current candidate; that W1-08-R4 is the prior candidate and base candidate for W1-08-R5, has not passed independent review, and is not the current candidate; and that W1-08-R5 is the current candidate awaiting independent review.
+* Confirm that §8 lists W1-08-R1 and W1-08-R2 with their historical statuses, W1-08-R3 as the prior candidate and base candidate for W1-08-R4 (no independent review result recorded), W1-08-R4 as the prior candidate and base candidate for W1-08-R5 (AWAITING INDEPENDENT REVIEW; not independently reviewed), and W1-08-R5 as the current candidate, and makes clear these statuses mean work-stage completion only, not current-candidate review approval or GitHub submission authorization.
 * Confirm that W1-03 remains PARTIAL, W1-04 is recorded COMPLETED with W1-04-R3 PASS, W1-05 COMPLETED — PASS, and W1-06/W1-07 COMPLETED — PASS_WITH_FINDINGS without simplifying either to PASS.
 * Confirm that W1-04-R1 is the candidate identity and W1-04-R3 is the revision round, and that W1-06's top-level fresh-session and W1-07's main-HEAD findings are accurately recorded.
@@ -704,5 +711,5 @@
 | Dimension | Status |
 |---|---|
-| Document version under review | 0.5.0-draft — W1-08-R4 — AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
+| Document version under review | 0.5.0-draft — W1-08-R5 — AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
 | Committed baseline snapshot | 0.4.0-draft at 8cbc46f920fed29cc8683e8a667b794052f6165e — complete 596 lines; stale status content identified by W1-07 |
 | Current GitHub main HEAD (W1-07 observation) | 8cbc46f920fed29cc8683e8a667b794052f6165e — identical to the base commit; no new commits |
@@ -724,8 +731,9 @@
 | W1-08-R1 status | COMPLETED — PASS_WITH_FINDINGS; findings F-01 through F-04 identified and required correction |
 | W1-08-R1 review result | PASS_WITH_FINDINGS — findings F-01 through F-04; addressed by W1-08-R2 |
-| W1-08-R2 status | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage); subsequent independent review identified F-05 |
-| W1-08-R2 review result | PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
-| W1-08-R3 status | AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
-| Current W1-08-R4 candidate | AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
+| W1-08-R2 status | COMPLETED — REVISION CANDIDATE PREPARED; AWAITING INDEPENDENT REVIEW (at that stage); subsequent independent review identified F-05; HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING |
+| W1-08-R2 review result | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 |
+| W1-08-R3 status | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; no independent review result recorded; NOT COMMITTED; not the current candidate |
+| W1-08-R4 status | PRIOR CANDIDATE — AWAITING INDEPENDENT REVIEW; no independent review result recorded; NOT COMMITTED; not the current candidate |
+| Current W1-08-R5 candidate | AWAITING INDEPENDENT REVIEW; NOT COMMITTED |
 | Project-state recovery from initial commit | PARTIAL — identity and content only; task state UNKNOWN (historical) |
 | Task-state recovery from initial commit | NOT VERIFIED (historical) |
@@ -743,14 +751,14 @@
 | Authorization for DSH to write this document to GitHub | NONE |
 | Previous Human-only submission of 0.4.0-draft via Safari | COMPLETED — committed at 8cbc46f920fed29cc8683e8a667b794052f6165e |
-| Authorization for submission of W1-08-R4 candidate | NONE |
+| Authorization for submission of W1-08-R5 candidate | NONE |
 | W2–W5 | NOT STARTED / NOT AUTHORIZED |
 
-W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received GitHub submission authorization. W1-08-R3 remains AWAITING INDEPENDENT REVIEW; W1-08-R4 is the current candidate awaiting independent review.
+W1-08-R1 and W1-08-R2 statuses record completion of their respective work stages only; they do not mean that the current candidate has passed independent review or received GitHub submission authorization. W1-08-R3 is the prior candidate and base candidate for W1-08-R4; no independent review result is recorded for it, and it is not the current candidate. W1-08-R4 is the prior candidate and base candidate for W1-08-R5; it has not passed independent review and is not the current candidate. W1-08-R5 is the current candidate awaiting independent review.
 
 Overall project status: **IN PROGRESS — READ-ONLY VALIDATION**
 
-Current candidate: **W1-08-R4 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and not committed.
-
-Current next step: independent review of Document 0.5.0-draft — W1-08-R4. No result exists for this candidate.
+Current candidate: **W1-08-R5 — PROJECT_STATE post-commit state revision candidate**, document version 0.5.0-draft. It is proposed and not committed.
+
+Current next step: independent review of Document 0.5.0-draft — W1-08-R5. No result exists for this candidate.
 
 ## 16. Historical Report Evidence Index
@@ -779,5 +787,14 @@
 | W1-07 | COMPLETED — PASS_WITH_FINDINGS | Accepted historical report; conversation-only | NO — NOT PERSISTED | PARTIAL — main HEAD and current file facts are re-checkable at 8cbc46f; report itself not available | Confirmed main HEAD 8cbc46f, no new commits, 0.4.0-draft 596 lines/33,844 bytes, and stale status content; no original report artifact |
 | W1-08-R1 | COMPLETED — PASS_WITH_FINDINGS; findings F-01 through F-04 identified and required correction | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the initial W1-08-R1 candidate; W1-08-R2 addressed findings F-01 through F-04; it does not approve a later revised text |
-| W1-08-R2 | PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 | Accepted ChatGPT review result; conversation-only | NO — NOT PERSISTED | NO — review report not available | Review was of the W1-08-R2 revision candidate; correction addressed by W1-08-R3; it does not approve the revised text |
+| W1-08-R2 | HUMAN-REPORTED / ORIGINAL REVIEW ARTIFACT MISSING — PASS_WITH_FINDINGS — F-05 identified: task-ledger completeness correction required; addressed by W1-08-R3 | Human-reported ChatGPT review result; original review artifact missing; conversation-only | NO — NOT PERSISTED | NO — original review artifact missing | Review was of the W1-08-R2 revision candidate; correction addressed by W1-08-R3; it does not approve the revised text |
 
 This index does not convert any reported result into independently persisted evidence. A summary in this document, including its acceptance as a historical result, is not the original report. Evidence limitations remain as recorded in Sections 6, 10, and 12.
+
+## 17. Candidate Provenance Note
+
+This section records historical candidate-text integrity identifiers. They are not review results and not the SHA-256 of the W1-08-R5 candidate.
+
+- W1-08-R3 candidate text: 779 lines; 66,937 UTF-8 bytes including one trailing LF; SHA-256 `5c0af98d198243fb8265a3b95cf106c880aca4d0376defe6b2f2eff5ae056515`.
+- W1-08-R4 candidate text: 783 lines; 68,610 UTF-8 bytes including one trailing LF; SHA-256 `232a4b4ac2a207e41797c3037ba948a3bd592f29189764cab1d5ebb07a1c5247`.
+- W1-08-R4 was based on the complete W1-08-R3 candidate text. The R3→R4 modifications affected the document header and §§4, 6, 8, 10, 13, 14, 15, and 16; §§1, 2, 3, 5, 7, 9, 11, and 12 were unchanged.
+- These SHA-256 values identify those historical candidate texts only. They do not represent review approval or the W1-08-R5 candidate hash.
```
