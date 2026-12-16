# AI-DOS — GH-ARCH-03 v0.7 Revision Report

- Report ID: **GH-ARCH-03-DCR-CANDIDATE-07-REVISION-REPORT**
- Date: **2026-12-16** (Asia/Shanghai)
- Model: **DeepSeek V4.1 Flash High**
- Status: **CONSOLIDATED HUMAN DECISION RECORD CANDIDATE — NUMERICAL/INTEGRITY REPORT**
- Target candidate: `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.7.md`
- Baseline: v0.6 at branch `review/ai-dos-gh-arch-03-v0.6`, final commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`

This report documents the v0.7 consolidation of the five Human decisions made on 2026-12-16. It is not a Human decision, formal acceptance, implementation authorization, or deployment record.

## 1. Baseline and output integrity

| File | Lines | Bytes | SHA-256 | Result |
|---|---:|---:|---|---|
| v0.6 candidate `...-CANDIDATE-v0.6.md` | 823 | 114,673 | `0db640dd6e406a8bc4cc8f42e44c7c349f178442707709ef7df1744cbfd73cbd` | matches expected; unchanged |
| v0.6 revision report `AI-DOS-GH-ARCH-03-v0.6-REVISION-REPORT.md` | 162 | 14,946 | `9afc4a8f02a64e7775033a30d12e661a83d0be1a6d9782d2b959001388924900` | unchanged |
| v0.7 candidate `...-CANDIDATE-v0.7.md` | **444** | **57,712** | `809235cf388c793bb17fdac366e9748884cecc8944006f5988df826d87b362035` | new output |

- Baseline v0.6 SHA-256 was checked before v0.7 was created and again after. The published baseline branch head was read-only verified at **4502db6096754e5a541c5ca6cb5d7c6d60e78567**; its parent/earlier publication commits remain history.
- v0.1–v0.5 hashes are unchanged: v0.1 `d1946eaa…bcd628`, v0.2 `bcf9dad9…851a2774`, v0.3 `b3ebe95f…bee826`, v0.4 `f97cd996…dbeae8`, v0.5 `6d8522b6…c01ce` (full hashes were verified before v0.7 was created).
- v0.6 and all earlier files were not modified.
- v0.7 line/byte/SHA-256 above are computed from the final local candidate. The report's own final metrics are in the delivery message.

## 2. Change summary

v0.6 → v0.7 is **10 unified-diff hunks, +219 additions / −364 deletions**. This is a consolidation rewrite of status and decision presentation, not an in-place selection of old option analyses:

- Replaced the v0.6 pending/option/recommendation decision chapters with a self-contained consolidated Human Decision Record for the 2026-12-16 selections.
- Added the v0.7 status hierarchy: v0.6 accepted baseline → five Human decisions made 2026-12-16 → v0.7 candidate awaiting ChatGPT independent review → formal record confirmation not yet occurred.
- Re-recorded the five exact Human decisions with their full decision text and boundaries.
- Added the **GH-F09 OPEN P2** disposition with no invented authorization semantics.
- Updated status, dependencies, verification, consistency and authorization sections for the recorded decisions.
- Retained GH-F01–GH-F08 substance and references to the v0.6 baseline, and did not substitute unselected recommendations for Human decisions.
- Identified and recorded the D-02 consequence: the newly recorded “Agent: no Bypass for any rule” supersedes v0.6’s earlier proposed Agent App Integration bypass in RS-2; this is an open design consequence, not resolved by v0.7.

The candidate is **not** a final record. The task authorization and publication for ChatGPT review do not establish formal confirmation or implementation permission.

## 3. Exact locations and selections for D-01 through D-05

All five Human decisions are in **v0.7 §3**, with the consolidated selection table in **§5**.

| Decision | Exact location | Human-selected option | Human decision topic |
|---|---:|---|---|
| D-01 | v0.7 `### D-01` lines 210–224; `§5` line 337 | **A** | Strict protection of all non-Review branches |
| D-02 | v0.7 `### D-02` lines 226–242; `§5` line 338 | **C** | Tiered Ruleset Bypass |
| D-03 | v0.7 `### D-03` lines 244–258; `§5` line 339 | **A** | Mandatory Human/Agent identity separation |
| D-04 | v0.7 `### D-04` lines 260–275; `§5` line 340 | **A** | GitHub App + local controlled Publisher |
| D-05 | v0.7 `### D-05` lines 277–319; `§5` line 341 | **A** | Three-class task permission model |

The exact selected option records are:

- **D-01 = A:** all non-Review branches subject to strict protection; designated `review/**` branches the only Agent publishing area; RS-4A restricts creation/updates of non-Review branches; RS-4B restricts deletion/non-fast-forward; the specified Review scope is excluded from the non-Review restrictions.
- **D-02 = C:** RS-4A only the designated Human User may have the defined limited exception; RS-4B no bypass; main protection no standing bypass; Agent no bypass for any rule; Agent must not use Human identity or credentials to circumvent restrictions.
- **D-03 = A:** Human personal account retains ownership/security/final authorization; Agent dedicated identity, minimal repository/authorized-work permissions, no Human credentials; Publisher verifies Human authorization, scope, paths and operations and must not expand authorization.
- **D-04 = A — accepted architecture direction only:** dedicated macOS Publisher user; GitHub App installed only on `liguanglong11/ai-dev-workflow-lab`; Contents Read/Write + Metadata Read only; no Administration/Workflows/other unnecessary permissions; Publisher validates Human authorization; short-lived installation tokens and task-scoped publication restrictions.
- **D-05 = A:** Class 1 Conditional (may enter workflow subject to conditions; still requires Candidate Approval; no automatic publishing), Class 2 Elevated (denied by default; explicit Human authorization for the specific task; independent Candidate Approval; ordinary Task Authorization alone insufficient), Prohibited (excluded from ordinary V1 Task Authorization and Candidate Approval; ordinary approvals cannot override; reconsideration only by separate formal architecture decision; no automatic task/publication authorization).

### 3.1 Non-selected options/recommendations were not substituted

- v0.7 §3 explicitly states that the earlier v0.6 `PENDING HUMAN DECISION` fields and Harness recommendations are historical and not the decisions.
- The old v0.6 D-03 *question* (Candidate Approval default) and D-04 *question* (Task-only mode) are different questions. The 2026-12-16 D-03/D-04 decisions above control. The old option analyses are retained as historical only and are not adopted as the selected options.
- The old Harness recommendation D-04=C for Task-only is not a 2026-12-16 decision; v0.7 states that no Task-only Low-risk Mode is authorized. Candidate Approval remains required for the classes specified by D-05.
- The old candidate option tables and Harness recommendations were not converted into Human decisions, except where the Human’s explicit 2026-12-16 input independently makes the selection.
- **D-02 addition:** the recorded D-02 decision says Agent has no bypass for any rule. v0.7 therefore explicitly marks the earlier v0.6 proposed Agent App Integration bypass in RS-2 as superseded, rather than silently carrying it forward. No new replacement design is invented; see the open issue below.

## 4. Structure of the consolidated record

- §0.6 records the hierarchy: **v0.6 accepted baseline**, the five Human decisions made 2026-12-16, **v0.7 consolidation candidate awaiting ChatGPT independent review**, and that **formal record confirmation has not yet occurred**.
- §2 retains GH-ARCH-01 constraints and updates statements for the D-03 identity rule, the D-04 accepted architecture direction, the D-05 class model, no Task-only authorization, and no Agent bypass.
- §3 is the authoritative Human decision record (five sections, exact selection and decision text).
- §3 retains the detailed D-05 controls: Class 1 conditional eligibility; Class 2 elevated/default-deny with task-specific Human authorization and independent Candidate Approval; the Prohibited list; GH-F08 `allowed_prefixes`/`allowed_new_exact_paths` path-operation boundary; GH-F06 Publisher verification requirements.
- §4 records dependencies and open design consequences (including D-02/RS-2 and GH-F09).
- §5 is the Human Decision Record with selected options and dates; no selection prompt remains.
- §6 records the V1 policy direction and distinguishes it from the unimplemented state.
- §7–§10 record supersession, unverified items, GH-ARCH-01 consistency and authorization boundary.
- §0.1–§0.5 historical revision records are explicitly labeled **Historical … (status at that version was pending)**; their PENDING language is not the current v0.7 status.

## 5. GH-F09 retention and disposition

GH-F09 was already identified by the previous independent ChatGPT review as an **open P2**. v0.7 does not resolve or close it and does not invent new semantics. It records that future Publisher design must clarify:

- which operations are allowed for each exact path;
- how rename source and destination paths are bound into one indivisible authorization unit;
- how multi-path and multi-operation combinations are validated; and
- how unauthorized combinations are prevented.

GH-F09 appears as **OPEN P2** in the v0.7 status block and is retained in the decision section, dependencies, and unresolved list. It is not implemented, not authorized, and not closed.

## 6. Authorization boundary verification

- The five decisions are **policy and architecture-direction decisions only**. They do not authorize implementation or configuration.
- No GitHub App creation/installation, Ruleset/modification, credential or key creation, Secure Enclave deployment, Publisher implementation/deployment, repository write, W2 actual write, or GH-ARCH-04 is authorized by v0.7.
- W1-08 is CLOSED; W2 Preflight is complete; W2 actual write is **NOT AUTHORIZED**; W3–W5 and GH-ARCH-04 remain **NOT AUTHORIZED**.
- D-05 class selection does not approve a concrete path whitelist: the exact paths, operations, limits, policy version and digest remain unset. No Task Authorization, Candidate Approval or publication permission is granted by the decision record alone.
- D-04 explicitly says architecture direction only; it does not authorize GitHub App creation/installation, key generation, credential configuration, Publisher implementation or deployment.
- No Agent bypass for any rule; only the designated Human User exception in RS-4A; RS-4B no bypass; main protection no standing bypass; no borrowing of Human identity or credentials.
- **v0.6 remains the accepted baseline; v0.7 is not formally confirmed or accepted.** The 2026-12-16 decisions are recorded, but ChatGPT independent review and a subsequent formal record confirmation remain pending.
- No files other than the two v0.7 deliverables may be published; the authorized review branch is `review/ai-dos-gh-arch-03-v0.7`.

## 7. Outstanding issues and review limitations

1. **GH-F09 remains OPEN P2** — path-to-operation binding, indivisible rename unit, multi-path/multi-operation validation and unauthorized-combination prevention are future Publisher design work and unresolved.
2. **D-02 design consequence:** v0.6 recommended an Agent App Integration bypass in RS-2 (and a possible Human RS-2 bypass). The new D-02=C Human decision states Agent has no bypass for any rule and identifies only RS-4A for the designated Human exception. What is required for the Agent’s designated review-publishing area to operate without any bypass is unresolved; v0.7 chooses no replacement design and authorizes no implementation.
3. **Formal record confirmation is not yet occurred.** v0.7 awaits ChatGPT independent review. It is a candidate, not a final record.
4. **No implementation or verification:** no Ruleset, GitHub App, Secure Enclave, Publisher, credentials, W2 actual write or GH-ARCH-04 action. All earlier unverified items remain in force, including Ruleset semantics, bypass audit behavior, branch protection enforcement, policy/whitelist values, Publisher verification and Git object checks.
5. **Concrete D-05 policy values remain unset:** exact paths, operation allowlist, normalization policy, size limits, prohibited patterns, policy version and digest. The class model is decided; no exact whitelist or task permission follows automatically.

## 8. Conclusion

- v0.7 successfully consolidates the five 2026-12-16 Human decisions with exact assignments: **D-01=A, D-02=C, D-03=A, D-04=A, D-05=A**.
- All prior approved/retained constraints are recorded; non-selected recommendations were not substituted; GH-F09 remains open P2.
- The record is a candidate pending ChatGPT independent review and formal confirmation, not Human acceptance or implementation authorization.
- No new blockers are introduced by this consolidation; the D-02 RS-2 bypass consequence and GH-F09 are explicitly left open.
