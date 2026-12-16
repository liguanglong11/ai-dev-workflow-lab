# AI-DOS — GH-ARCH-03 Human Configuration Decision Record Candidate v0.7

- Document ID: **GH-ARCH-03-DCR-CANDIDATE-07**
- Version: **0.7 — consolidated Human Decision Record candidate**
- Date: **2026-12-16** (Asia/Shanghai)
- Repository: `liguanglong11/ai-dev-workflow-lab`
- Status: **CONSOLIDATED HUMAN DECISION RECORD CANDIDATE — PENDING CHATGPT INDEPENDENT REVIEW; NOT FORMALLY CONFIRMED**
- Human decision date: **2026-12-16** (Asia/Shanghai)
- Authority: **Human decision-recording instruction; this candidate records Human decisions and is not an implementation authorization**
- Scope: consolidate the five Human decisions D-01 to D-05 made on 2026-12-16; retain GH-F09 as open P2
- Consolidated baseline: **v0.6**; v0.1, v0.2, v0.3, v0.4, v0.5 and v0.6 are retained unchanged
- Supersedes for review: **v0.6**; this v0.7 is itself a candidate pending independent review

> **Status interpretation:** The five decisions recorded in §3 were explicitly made by the Human on **2026-12-16**. They supersede the earlier candidate versions’ PENDING fields and Harness recommendations for D-01–D-05. This v0.7 is a **consolidated Human Decision Record candidate** awaiting ChatGPT independent review and a subsequent formal record confirmation; it is not formally finalized, not finally accepted and not an implementation authorization. The revision records in §0.1–§0.5 describe earlier candidate versions and are historical snapshots only. The references to prior files whose titles contain “Final Specification” are citations to their names only.

## 0.1 Historical v0.2 revision record (GH-F01–GH-F04; status at that version was pending)

This is a new candidate revision; it does not modify v0.1 and does not change the status of any Human decision.

| Finding | v0.1 issue | v0.2 handling |
|---|---|---|
| **GH-F01** | A single RS-4 combined creation, update, deletion and non-fast-forward. Adding a Human User to its bypass list would bypass all rules in that Ruleset, potentially including deletion and force updates. | Split RS-4 into **RS-4A outside-review-write** (creation + update) and **RS-4B outside-review-integrity** (deletion + non-fast-forward). Under the Harness recommendation, a named Human User appears only in RS-4A bypass, never RS-4B; the App appears in neither. D-01 and D-02 text, matrix, recommendation and dependencies updated. |
| **GH-F02** | v0.1 said `always` produces a bypass audit entry and treated that as sufficient. That is not stated broadly in official docs. | Replaced with exact official semantics: `exempt` suppresses bypass audit entry; `always`/`pull_request` descriptions do not guarantee a complete retrievable audit record. Added explicit future validation of actor, Ruleset, operation/branch, event existence/retrievability and task/authorization/commit correlation. |
| **GH-F03** | D-05 illustrative paths could be read as a default whitelist; a precise, versioned policy structure was missing. | Explicitly states examples are not the whitelist or Publisher wildcard rules. Added the candidate policy field set and fail-closed, versioned, protected Publisher-policy requirements. |
| **GH-F04** | v0.1 described temporary Rule changes/restoration only generally; restoration success was not defined verifiably. | Added pre/post snapshots and semantic digest, required Human authorization/record fields, field-by-field restoration checks, and stop/alarm conditions when restoration fails or the remote state differs. No built-in auto-expiry is assumed. |

No new finding is added outside the requested scope. All D-01–D-05 Human decision fields remain `PENDING HUMAN DECISION`; Harness recommendations in this revision are not decisions.

## 0.2 Historical v0.3 revision record (GH-F05; status at that version was pending)

This v0.3 is a limited follow-up to v0.2. The v0.2 body below this revision note is retained except for the specific matcher, Human-actor placeholder, and cross-reference changes described here. No Human decision changes.

| Finding | v0.2 issue | v0.3 handling |
|---|---|---|
| **GH-F05** | v0.2 used `refs/heads/review/**` in Ruleset conditions. GitHub Rulesets use Ruby-style `fnmatch` with `File::FNM_PATHNAME`; `*` does not cross `/`. The official multi-level example is `qa/**/*`. The v0.2 pattern matched only one path segment after `review/`, so nested review branches such as `review/ai-dos/task-01` were not covered by RS-2/RS-3 and the same exclude also failed to remove them from RS-4A/RS-4B. That was a fail-closed denial of intended review targets, not an authorization to write non-review branches. | Changed the review namespace condition to **`refs/heads/review/**/*`** in all four Rulesets: RS-2 and RS-3 include it; RS-4A and RS-4B exclude exactly the same expression. Added the official fnmatch basis, the local Ruby FNM_PATHNAME model test, the required branch matrix, before/after comparison, and an explicit NOT VERIFIED boundary for GitHub server behavior. |
| **Human actor placeholder** | v0.2 carried a concrete numeric Human actor_id from a live public user lookup. | Replaced every occurrence with `HUMAN_USER_ID_TO_VERIFY_AT_CONFIGURATION`. This is **not a valid API value**; the Human must verify the numeric actor_id at future configuration time. No historical numeric ID may be treated as approved. |
| **Consistency check** | v0.2's other design decisions and constraints. | No change to D-01–D-05 statuses (all PENDING HUMAN DECISION), governance, bypass boundaries, Candidate Approval, V1 unique-branch/parent rules, authorization boundary, or unverified status. See the checked matrix in the GH-F05 section and the final diff summary in the delivery message. |

No new finding is added. Every Human decision remains **PENDING HUMAN DECISION**.

## 0.3 Historical v0.4 revision record (GH-F06; status at that version was pending)

This v0.4 is a limited follow-up to v0.3. It changes D-05's class/authorization boundary and directly related D-03/D-04/D-05 relationship, decision-matrix, Publisher-validation and conclusion text. It does not alter GH-F01–GH-F05 or any earlier decision recommendation.

| Finding | v0.3 issue | v0.4 handling |
|---|---|---|
| **GH-F06** | v0.3 called Class 1 "V1 may request" and described Class 1 plus Task Authorization/Candidate Approval without first making the PENDING status of D-05 an explicit gate. It did not fully distinguish a file-class definition from permission to request a task, generate a candidate and have Publisher write; it also did not consolidate the layered Class 2 approvals and the Prohibited boundary that ordinary approvals cannot override. | Added the D-05-PENDING authorization-state table: Class 1 is not automatically eligible or permitted to write; Class 2 is default-denied; Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow. Added the four-way distinction (category definition, task-request eligibility, candidate generation, Publisher write), Class 2's separate task-specific and candidate-bound approvals, Prohibited non-override, the D-03/D-04/D-05 relationship, and the Publisher enforcement constraints. |
| **Cross-reference consistency** | Several D-05-linked matrix rows still read as if Class 1 already had an active "may request" status. | Qualified all such rows as conditional on a future Human D-05 selection; retained the Harness recommendations **D-01 A, D-02 C, D-03 A, D-04 C, D-05 A**, all still **PENDING HUMAN DECISION**. No other reviewed content changed. |

No new finding is added beyond GH-F06. Every Human decision remains **PENDING HUMAN DECISION**. Until the Human records a D-05 decision, no file category is authorized for the V1 task-application workflow, candidate generation, or Publisher write.

## 0.4 Historical v0.5 revision record — Prohibited boundary wording correction (status then pending)

This v0.5 is a minimal wording follow-up to v0.4. It changes only statements about the Prohibited boundary; it does not add a decision, recommendation, authorization, implementation, configuration or verification claim.

v0.4 used terms such as “permanently excluded” and “never eligible” in some Prohibited statements. Those could be read as saying the boundary can never be reviewed through a formal architecture decision. v0.5 instead says **Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow**. A change to the boundary requires a separate formal architecture decision. Ordinary Task Authorization and Candidate Approval cannot override Prohibited, and the Agent, Harness and Publisher must not self-exempt. A future formal architecture decision that changes the boundary would not by itself grant any Task Authorization or publication authorization.

The important restrictions were retained: ordinary Task Authorization cannot override Prohibited, Candidate Approval cannot override Prohibited, the Agent/Harness/Publisher cannot self-exempt or bypass it through renaming, path encoding, Unicode or case variation, type change, or splitting a change across commits. GH-F01–GH-F06, D-01–D-05 and all PENDING statuses are unchanged.

## 0.5 Historical v0.6 revision record (GH-F07–GH-F08; status then pending)

This v0.6 is a limited follow-up to v0.5. It addresses only the two non-blocking review findings below and directly related records; it does not change any earlier decision, recommendation, class boundary, RuleSet, bypass, Publisher requirement, or unverified status.

| Finding | v0.5 issue | v0.6 handling |
|---|---|---|
| **GH-F07** | The v0.5 §10 statement that GitHub Review Branch publishing was NOT AUTHORIZED was accurate when v0.5 was generated, but the document did not record the later limited Human authorization for, and completion of, the single-file v0.5 review publication. | Retained the generation-time NOT AUTHORIZED status as history and added a separate GH-F07 record of the later limited authorization and completed publication to `review/ai-dos-gh-arch-03-v0.5` (commit `33823bdda2477decd63bacc26297c44946199183`). Explicitly states this is not GH-ARCH-03 acceptance, a decision on D-01–D-05, App/Ruleset/Publisher authorization, a broader write authorization, or W2 actual-write authorization. |
| **GH-F08** | v0.5 said a directory prefix was not permission to submit arbitrary new files, but did not fully distinguish existing-file modification, new-file creation, deletion, rename and Git type/mode change, or operation-specific reclassification. | Added the `allowed_new_exact_paths` candidate field and clarified that `allowed_prefixes` can only support modification of already-existing files, never new-file creation; new-file creation needs an explicit exact path and Task Authorization + Candidate Approval; deletion, rename, type/mode changes and unrecognized operations fail closed unless separately authorized within class bounds. Path normalization, Unicode/case variants, Git type/mode and Publisher independent validation remain required. |

No new decision or recommendation is added. All D-01–D-05 Human decision fields remain **PENDING HUMAN DECISION**. This is a candidate text revision, not a Human Decision or implementation authorization.

## 0.6 v0.7 consolidated Human Decision Record status

- **Accepted baseline:** **v0.6** is accepted as the **Human Configuration Decision Record baseline** for this consolidation (branch `review/ai-dos-gh-arch-03-v0.6`, final commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`, candidate SHA-256 `0db640dd6e406a8bc4cc8f42e44c7c349f178442707709ef7df1744cbfd73cbd`).
- **Human decisions made:** on **2026-12-16**, the Human explicitly made D-01 = **A**, D-02 = **C**, D-03 = **A**, D-04 = **A** and D-05 = **A**, as stated in §3 and §5. These are Human decisions, not Harness recommendations.
- **Consolidation candidate:** **v0.7** is the resulting consolidated Human Decision Record candidate. It awaits **ChatGPT independent review**. It is not formally finalized or accepted; publishing it for review is not final acceptance.
- **Subsequent formal record confirmation:** **has not occurred**.
- **Implementation boundary:** these decisions are policy and architecture direction only. None authorizes GitHub App creation/installation, Ruleset configuration, credential/key creation, Publisher implementation, Secure Enclave deployment, publication workflow implementation, W2 actual repository write, or GH-ARCH-04. Nothing in this record authorizes architecture implementation.

| ID | Human-selected option | Decision topic |
|---|---|---|
| **D-01** | **A** | Strict protection of all non-Review branches |
| **D-02** | **C** | Tiered Ruleset Bypass |
| **D-03** | **A** | Mandatory Human/Agent identity separation |
| **D-04** | **A** | GitHub App + local controlled Publisher |
| **D-05** | **A** | Three-class task permission model |

The selected topics for D-03 and D-04 supersede the different D-03/D-04 *questions* in the earlier v0.6 candidate analysis. Letters in this consolidation identify the 2026-12-16 Human choices; they must not be substituted with, or read as, the earlier Harness recommendations.

### GH-F09 — OPEN P2 (not resolved by v0.7)

The previous independent ChatGPT review identified **GH-F09** as an **open P2, future Publisher design requirement**. The policy structure must explicitly bind concrete paths to permitted operations. Future Publisher design must clarify:

- which operations are allowed for each exact path;
- how rename source and destination paths are bound into one indivisible authorization unit;
- how multi-path and multi-operation combinations are validated; and
- how unauthorized combinations are prevented.

v0.7 does **not** invent new authorization semantics to resolve GH-F09 and does not expand into Publisher architecture design or implementation. GH-F09 remains **OPEN P2**. It is not marked implemented, authorized or closed.

## 0. Document purpose, record hierarchy, and rules of use

This is the **v0.7 consolidated Human Decision Record candidate** for GH-ARCH-03. It records the five decisions the Human explicitly made on 2026-12-16 and consolidates them with the retained GH-ARCH-01–03 constraints. It is not an implementation plan, a deployment record, or an authorization to implement any decision.

The record hierarchy is:

1. **Accepted baseline:** v0.6 is the baseline accepted for this consolidation.
2. **Human decisions made 2026-12-16:** D-01 = A, D-02 = C, D-03 = A, D-04 = A, D-05 = A, recorded in §3 and §5.
3. **v0.7:** the consolidated Human Decision Record candidate, awaiting ChatGPT independent review.
4. **Formal record confirmation:** has not yet occurred.

The five recorded decision topics are:

| ID | Human-selected option | Topic |
|---|---|---|
| **D-01** | **A** | Strict protection of all non-Review branches |
| **D-02** | **C** | Tiered Ruleset Bypass |
| **D-03** | **A** | Mandatory Human/Agent identity separation |
| **D-04** | **A** | GitHub App + local controlled Publisher |
| **D-05** | **A** | Three-class task permission model |

The non-selected options and earlier Harness recommendations are not Human decisions. The five decisions are policy and architecture-direction records, not authorization to configure Rulesets, create accounts or Apps, create credentials, implement a Publisher, deploy anything, write to the repository, start W2 or start GH-ARCH-04. **GH-F09 remains OPEN P2** and is not resolved by this consolidation.

The v0.6 candidate is retained unchanged as the accepted technical baseline and contains the detailed GH-F01–GH-F08 evidence. This v0.7 is self-contained for the decisions and retained controls; no earlier recommendation is substituted for a Human decision.

The complete v0.6 baseline text and its detailed GH-F01–GH-F08 technical evidence remain available unchanged at the baseline file and at `review/ai-dos-gh-arch-03-v0.6` commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`; this v0.7 restates the controlling decisions and boundaries and does not reopen or re-decide those findings.

## 1. Verified inputs, baseline, and current state

### 1.1 Existing-file hash verification

The following local files were checked on 2026-12-16; all exist and hash as shown. None was modified.

| File | Lines | Bytes | SHA-256 |
|---|---:|---:|---|
| `AI-DOS-GITHUB-APP-IMPLEMENTATION-DESIGN.md` | 349 | 37,771 | `2df84fc4247e9c2c7c1c78fd571d7fa36f9df56cbbef01ef660a02317385cc1b` |
| `AI-DOS-GITHUB-APP-IMPLEMENTATION-DECISION.md` | 178 | 24,163 | `99a956462b2ad4658101b6f96375e90ef4d20a454e12dc8b04f481e7c7ba3e37` |
| `AI-DOS-GITHUB-APP-FINAL-SPECIFICATION-ADDENDUM.md` | 487 | 49,647 | `1dbf50055659b54d9248b7fefd418475debf3b664cfdcac44751f6044b1fbe4c` |
| `AI-DOS-GITHUB-AUTH-ARCHITECTURE-ASSESSMENT.md` | 259 | 36,390 | `18ac42c73966ac5052cb92a2d21a0c180208cd28d4fd4ef876ae399c18280388` |
| `AI-DOS-GITHUB-AUTH-ARCHITECTURE-RECOMMENDATION.md` | 237 | 25,481 | `92aa749528ca83d72a945872fc12d79112d0488d0aace02a0a7f69246bbea3a8` |
| `AI-DOS-GITHUB-AUTH-ARCHITECTURE-ADDENDUM.md` | 222 | 31,053 | `e283f5c84e2e1ef03b34f1fc9885148f3c8635d79fb4267b72dcc6ec4b7f79ee` |
| `AI-DOS-GITHUB-AUTH-ARCHITECTURE-ADDENDUM-RECOMMENDATION.md` | 222 | 23,085 | `70daebfcd167a2d27a2b6a8c020555c66de17bc196fbe9c03cf8e80069488764` |

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE.md` **v0.1** was present and measured before the v0.2 candidate was created: 459 lines, 54,146 bytes, SHA-256 `d1946eaa367fbb611193dfccafa030223ec8347982794b3f6fb19013fbbcd628`. It is to remain unchanged; the post-creation verification is reported in the delivery message.

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.2.md` **v0.2** was present and measured before the v0.3 candidate was created: **615 lines, 74,891 bytes, SHA-256 `bcf9dad9277564b876054ddf3b97d2d13a3fab221b2dae8540acf269851a2774`**. v0.2 is retained unchanged; the v0.3 delivery message reported the post-creation verification.

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.3.md` **v0.3** was present and measured before this v0.4 file was created: **677 lines, 86,217 bytes, SHA-256 `b3ebe95fb92acd91f6edf03f23765d7e9ee6f302a95f4f7582de990999bee826`**. v0.3 is retained unchanged; the v0.4 delivery message reports the post-creation verification.

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.4.md` **v0.4** was present and measured before this v0.5 file was created: **771 lines, 101,027 bytes, SHA-256 `f97cd996d68d678bcd735779fbbb972d1b6545dce093ac383189565e07dbeae8`**. v0.4 is retained unchanged; the v0.5 delivery message reports the post-creation verification.

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.5.md` **v0.5** was present and measured before this v0.6 file was created: **783 lines, 104,080 bytes, SHA-256 `6d8522b6f4b7c3c380a07eaf70516f30ea6d1307a3954a26ac2d7f1e5caf01ce`**. The published v0.5 Raw file at the review branch was separately read and returned the same hash. v0.5 is retained unchanged; the v0.6 delivery message reports the post-creation verification.

Revision source `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.6.md` **v0.6** was present and measured before this v0.7 file was created: **823 lines, 114,673 bytes, SHA-256 `0db640dd6e406a8bc4cc8f42e44c7c349f178442707709ef7df1744cbfd73cbd`**. It is the accepted baseline for this consolidation; at branch `review/ai-dos-gh-arch-03-v0.6`, final commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`. v0.6 is retained unchanged.

`GH-ARCH-02 Supplementary Review` and `GH-ARCH-02 Final Design Addendum` were delivered only as Harness conversation text. No standalone local file exists for either, so no file hash can be asserted; their delivered content was treated as prior review input and is not represented as a hashed local artifact. The GH-01–GH-06 numbered principles come from the Human-approved instruction and the prior architecture reports.

### 1.2 Current public read-only observation (not a historical assumption)

Checked anonymously on **2026-12-16 17:05 CST**:

- `GET /repos/liguanglong11/ai-dev-workflow-lab/rulesets` → HTTP 200, JSON `[]`
- `GET .../branches/main` → HTTP 200, `protected: false`, `protection.enabled: false`, commit SHA `8cbc46f920fed29cc8683e8a667b794052f6165e`
- `GET .../rules/branches/main` → HTTP 200, JSON `[]`
- `GET .../hash-algorithm` → HTTP 200, `{"hash_algorithm":"sha1"}`
- `main` = `8cbc46f920fed29cc8683e8a667b794052f6165e`; `review/ai-dos-w2-preflight` = `53f18c26d94123b964d40b9c17aa6135dc52c730`
- `gh` 2.107.0, `gh auth status --no-refresh` exit 1 (not logged in); Git 2.54.0; `credential.helper=osxkeychain`; `user.name` unset

These are point-in-time observations, not permanent guarantees or permission to skip later verification. At this moment no repository Ruleset exists and main is not reported protected; no GitHub App, Ruleset, Secure Enclave approval program, Publisher, or GitHub write was observed as deployed. The current state confirms that the design has not been implemented.

### 1.3 What this document does not claim

- It does not claim any GH-ARCH-02 option is deployed or verified.
- It does not claim any further Human decision beyond the five recorded decisions of 2026-12-16.
- It does not claim that v0.7 is formally finalized or finally accepted; it remains a candidate pending ChatGPT independent review and a subsequent formal record confirmation.
- It does not claim GitHub administrators are automatically in every bypass list.
- It does not claim any branch rule automatically covers Release APIs, tags, or API writes beyond what official documentation states.
- It does not claim a screenshot, summary, hash, or HMAC proves Human authorization.
- It does not claim that a recorded class, policy, task, path, operation or implementation is authorized without the separately required Task Authorization, Candidate Approval and exact policy; no implementation is authorized by this record.

## 2. Confirmed architecture constraints and decision principles

The following constraints are retained from the accepted prior principles and are consistent with the recorded Human decisions; the 2026-12-16 decisions are the new authoritative selections.

1. **GH-01:** Human owns repository/security management and final authorization.
2. **GH-02:** Agent uses a GitHub App installation identity separate from the Human personal GitHub identity.
3. **GH-03:** Agent writes only explicitly authorized `review/**` branches.
4. **GH-04:** Agent cannot directly modify, delete, or force-push `main`.
5. **GH-05:** Agent lacks Administration, Ruleset-modification, and permission-management capability.
6. **GH-06:** Every publish is traceable to executor identity, branch, commit, and task.
7. **D-04 accepted architecture direction:** dedicated macOS Publisher user + GitHub App + local controlled Publisher (policy direction only; not implemented).
8. **D-04 App permissions:** Contents: Read and write + Metadata: Read only; no Administration, Ruleset management, Workflows or unrelated permissions; installed only on the target repository (policy direction only).
9. Human approval signing key is separate from the Publisher's GitHub App private key; Human approval is to use a Secure Enclave P-256 signature design, **not yet verified**.
10. Publisher must validate Human signature, task scope, candidate content, Git object integrity, paths and modes.
11. V1 uses one new review branch per task, one controlled commit; candidate parent exactly one and equal to Human-approved base; no force, overwrite, reuse, Tag/Release write.
12. Task Authorization and Candidate Approval are distinct decisions and distinct signatures.
13. Candidate Approval remains required for the classes specified by D-05; **no Task-only Low-risk Mode is authorized in V1**. D-03 requires identity separation and D-04 accepts the Publisher architecture direction; neither authorizes implementation.
14. All implementation and security tests remain unauthorized. The five Human decisions are policy and architecture-direction decisions, not implementation authorization.
15. **D-02 = C:** Agent has no bypass for any rule; the only designated Human exception is in RS-4A; no standing bypass for main protection. No Human bypass in RS-4B.

**Evaluation principles** (defaults for Harness reasoning, not approved facts): prioritize safety, auditability, recoverability; narrow V1 permissions; Human control must be real; Agent obtains no more capability than the task requires; never use Human identity/credential for the Agent; do not hide unverified assumptions; do not state design as deployment; do not state Harness recommendation as Human decision; do not force all undecided questions closed.

**Pattern terminology (GH-F05):** in prose below, `review/**` is only a human-readable shorthand for the review-branch namespace. The actual GitHub Ruleset `ref_name`—as used in the RS-2/RS-3 include and RS-4A/RS-4B exclude conditions—is `refs/heads/review/**/*`. Do not mix that REST full-ref pattern with the branch-name form used in listings or the `GET .../rules/branches/{branch}` path parameter. The complete correction, evidence, and branch matrix are in D-01.

## 3. Recorded Human Decisions — 2026-12-16 (authoritative)

The five decisions below were explicitly made by the Human on **2026-12-16**. They are the authoritative final inputs for this consolidated record. Earlier v0.6 `PENDING HUMAN DECISION` fields and Harness recommendations are historical and are not the decisions. The selected option letters below refer only to the 2026-12-16 Human decisions; they must not be substituted with, or read as, the earlier v0.6 Harness recommendations.

These are policy and architecture-direction decisions only. They do not authorize implementation, configuration, account creation, credential use, Ruleset changes, deployment or publication workflow operation.

### D-01 — A: Strict protection of all non-Review branches

**Human-selected option: D-01 = A. Recorded: 2026-12-16.**

**Human decision:**

- All non-Review branches are subject to strict protection.
- Designated `review/**` branches are the only Agent publishing area.
- RS-4A (`outside-review-write`) restricts creation and updates of non-Review branches.
- RS-4B (`outside-review-integrity`) restricts deletion and non-fast-forward updates of non-Review branches.
- The specified Review branch scope is excluded from these non-Review restrictions.

This is a **policy decision, not authorization to configure Rulesets**.

**Retained technical boundary (from v0.6; design only, not deployed).** RS-4A and RS-4B remain separate Rulesets: RS-4A carries creation/update restrictions, and RS-4B deletion/non-fast-forward restrictions. Both target `refs/heads/review/**/*` exclusions (and `~ALL` for the non-Review coverage), as established by GH-F05. `main` is also subject to RS-1. The `fnmatch` analysis, branch-match matrix and the rule-design details in v0.6 remain the technical basis; no Ruleset has been created or validated on the server. This decision records the boundary only.

### D-02 — C: Tiered Ruleset Bypass

**Human-selected option: D-02 = C. Recorded: 2026-12-16.**

**Human decision:**

- RS-4A: only the designated Human User may have the defined limited exception.
- RS-4B: no Bypass.
- Main protection rules: no standing Bypass.
- Agent: no Bypass for any rule.
- Agent must not borrow or use Human identity or credentials to circumvent restrictions.

This preserves the distinction between a limited Human exception and unrestricted bypass. It is a **policy decision, not authorization to configure Rulesets**.

**Retained constraints.** The exception is confined to the designated Human User in RS-4A; it is not a general Human bypass and is not a RepositoryRole/admin bypass. No Human bypass is authorized in RS-4B or on `main-protect` by this decision. The Agent has **no bypass for any rule**; it must not borrow or use Human identity or credentials to circumvent restrictions. The earlier v0.6 candidate text that assumed an Agent App Integration bypass in RS-2 (and the associated Human review-branch bypass recommendation) is superseded by this Human decision and is not carried forward as an authorized bypass. How the designated Agent review-publishing area is to operate without any Agent bypass is an outstanding design question; v0.7 does not invent a replacement.

`bypass_mode: always` permits bypass of the Ruleset’s rules generally; it does not prove a complete or retrievable audit event. The GH-F02 audit caveats and the GH-F04 temporary-exception/restoration protocol are retained, but neither authorizes configuring bypass now. The actor ID remains the placeholder `HUMAN_USER_ID_TO_VERIFY_AT_CONFIGURATION` until the Human verifies it at configuration.

### D-03 — A: Mandatory Human/Agent identity separation

**Human-selected option: D-03 = A. Recorded: 2026-12-16.**

**Human decision:**

- Human personal GitHub account remains responsible for repository ownership, security management and final authorization.
- Agent must use a dedicated identity separate from the Human’s personal GitHub identity.
- Agent receives only the minimum permissions required for the designated repository and authorized work.
- Agent must not directly use the Human’s personal GitHub credentials.
- Publisher must verify Human authorization, task scope, paths and operations, and must not expand the authorization.

This is a **policy decision, not authorization to create accounts, Apps or credentials**.

**Retained control.** The Agent’s identity remains separate from the Human personal account and is limited to the designated repository and authorized work. Task Authorization and Candidate Approval remain distinct: Task Authorization is the pre-generation envelope, while Candidate Approval binds the exact submitted candidate. Neither may expand the other. The 2026-12-16 D-03 decision replaces the v0.6 candidate’s previous D-03 question about Candidate Approval; the Candidate Approval requirement is retained under D-05 and the approval controls below.

### D-04 — A: GitHub App + local controlled Publisher

**Human-selected option: D-04 = A. Recorded: 2026-12-16.**

**Human decision — accepted architecture direction:**

- Dedicated macOS Publisher user.
- GitHub App installed only on `liguanglong11/ai-dev-workflow-lab`.
- Minimum permissions: Contents Read/Write and Metadata Read.
- No Administration, Workflows or other unnecessary permissions.
- Publisher validates Human authorization before publishing.
- Short-lived installation tokens and task-scoped publication restrictions.

This is an **accepted architecture direction only**. It does **not** authorize GitHub App creation or installation, key generation, credential configuration, Publisher implementation or deployment.

**Retained boundary.** This Human decision selects the architecture direction; it does not implement it. No GitHub App, installation token, Secure Enclave approval program, macOS Publisher user or Publisher software exists by reason of this decision. The prior approval controls and implementation restrictions remain in force.

### D-05 — A: Three-class task permission model

**Human-selected option: D-05 = A. Recorded: 2026-12-16.**

**Human decision:**

**Class 1 — Conditional**

- May enter the V1 task authorization workflow subject to defined conditions.
- Still requires Candidate Approval.
- Classification does not automatically grant publishing permission.

**Class 2 — Elevated**

- Denied by default.
- Requires explicit Human authorization for the specific task.
- Requires independent Candidate Approval.
- Ordinary Task Authorization alone is insufficient.

**Prohibited**

- Excluded from ordinary V1 Task Authorization and Candidate Approval workflows.
- Ordinary Task Authorization and Candidate Approval cannot override this boundary.
- Any reconsideration requires a separate formal architecture decision.
- Such a formal decision does not automatically authorize an individual task or publication.

All v0.6 Class 1/Class 2/Prohibited details and restrictions are retained. In particular:

- **Class 1 — ordinary documentation.** Markdown and ordinary plain-text documentation, such as documentation records `README.md` / `PROJECT_STATE.md`, are the candidate Class 1 content; add/modify only, regular `100644` UTF-8 text blobs, within the exact Human-approved path allowlist, no deletion/rename/mode change, excluding sensitive names. Class 1 may enter the workflow only subject to defined conditions; a separate Human Task Authorization and Candidate Approval remain required. Low risk is not an automatic publishing grant. The concrete exact whitelist and limits are not yet selected and remain pending.
- **Class 2 — higher-risk source/config/etc.** Source code, test source/data, ordinary configuration files, dependency manifests/lockfiles and non-executable scripts remain elevated. Class 2 is denied by default and requires explicit Human authorization for the specific task, repository, branch, file/path scope and operation type(s), plus independent Candidate Approval binding the actual commit SHA, tree SHA, diff digest, changed paths and operation types. Candidate Approval must not be inferred from Task Authorization; Task Authorization must not be expanded by Candidate Approval. Publisher independently verifies the actual Git Tree, paths, object types, modes, content and operations; any out-of-scope or unverifiable object fails the whole candidate closed. Class 2 is not an implemented V1 feature.
- **Prohibited.** The v0.6 prohibition list remains unchanged, including `.github/**` and workflow/action content; environment, credential, token, private-key and authentication material; the Publisher's own policy/authorization/security configuration; GitHub App private key and Human approval signing key; infrastructure, deployment and security-boundary configuration; binary/non-UTF-8 files; symlinks `120000`; submodules/gitlinks `160000`; unapproved executable files and mode/type changes; unknown mode/type; and other v0.6 Prohibited categories. Candidate Approval and ordinary Task Authorization cannot override Prohibited; Agent, Harness and Publisher must not self-exempt; only a separate formal architecture decision can reconsider the boundary and it does not itself authorize a task or publication.
- **Prefix and operation boundary (GH-F08; retained).** `allowed_exact_paths` applies only to modification of already-existing files and does not create. `allowed_new_exact_paths` is the separate exact-path list required for new-file creation, together with Task Authorization and Candidate Approval; an empty list means no creation. `allowed_prefixes` is only an optional existing-file modification scope and never permits arbitrary new files, deletion or rename; prefixes must use component-boundary matching after the approved normalization. Deletion and rename need specific explicit approval and are not implied by a prefix or path membership; rename binds source and destination. A Git type or mode change is a separate operation requiring explicit approval and is never inferred from path membership. Unlisted or unrecognized operations fail closed; Agent, Harness and Publisher cannot expand a path, prefix, operation, type or mode; Unicode/case variants are not assumed equivalent; `.`/`..`, absolute/empty segments, separator ambiguity and canonicalization collisions are rejected. Publisher derives the actual operation from the real Git Tree/diff, not an Agent label. The exact normalization, operation-name and new-path authorization remain to be explicitly recorded; otherwise they fail closed.
- **Publisher enforcement (GH-F06; design requirements, not implemented).** Publisher uses only a versioned policy explicitly approved in the Human decision record, maintains its own protected policy copy, ignores Agent-provided classification, independently validates Git Tree content/type/mode/path/operation, rejects any unrecognized/unclassifiable/out-of-whitelist/prohibited/incompletely verified object, records classification result, policy version, Task Authorization ID, Candidate Approval ID and commit/tree/diff digests, and requires the whole candidate to pass atomically. No Publisher implementation is authorized by this record.
- **Exact policy values remain pending.** The D-05 option A class model is decided, but the concrete `policy_version`, exact path lists, permitted operations, size limits, `prohibited_patterns` and `policy_digest` in the candidate policy record are still unset (empty/null/PENDING placeholders). No exact whitelist is approved by this record. A class-level statement does not substitute for the required Task Authorization, Candidate Approval, exact path policy and Publisher validation.

#### Retained approval controls and V1 constraints (from v0.6)

- **Candidate Approval is still required** for the classes specified above: it binds the actual candidate commit SHA, tree SHA, diff digest, changed paths and operations; it cannot be replaced by an Agent summary. A later Class 1/2 decision does not waive it.
- **Task Authorization and Candidate Approval are distinct.** Task Authorization is the pre-generation envelope; Candidate Approval is the Human signature over the exact generated candidate. Neither may expand the other, and both must match the repository, branch, task/path range and operations.
- **No Task-only Low-risk Mode is authorized in V1.** The v0.6 candidate’s old D-04 Task-only question/option analysis is historical only; it is not the 2026-12-16 D-04 decision and creates no authorization. Under the recorded D-05 class model, both Class 1 and Class 2 require Candidate Approval; no unreviewed-candidate publication path is established.
- **V1 constraints unchanged.** One new review branch per task, one controlled commit; candidate parent exactly one and equal to the Human-approved base; no force, overwrite, reuse, Tag/Release write; no direct main write; Agent lacks Administration/Ruleset-manipulation/permission-management capability; all claims of deployment/verification remain subject to the unverified list below.
- **GH-F01–GH-F08 retained.** The earlier findings and their technical boundaries remain in effect: RS-4A/RS-4B separation (GH-F01), bypass-audit caveats (GH-F02), exact versioned protected policy (GH-F03), temporary Ruleset restoration protocol (GH-F04), `refs/heads/review/**/*` branch matching (GH-F05), D-05 authorization boundary (GH-F06), the limited v0.5 review-publication history (GH-F07), and GH-F08 prefix/operation boundaries. Where prior candidate wording assumed an Agent RS-2 bypass, the 2026-12-16 D-02 decision controls and that assumption is superseded.
- **GH-F09 remains OPEN P2.** The path-to-operation binding, indivisible rename unit, multi-path/multi-operation validation and prevention of unauthorized combinations are future Publisher design requirements and are not resolved by v0.7.

## 4. Decision dependencies and open design consequences

- **D-01 + D-02 are the branch protection policy pair.** D-01 defines the strict non-Review boundary and the designated `review/**` area; D-02 provides the tiered bypass policy. Under the recorded D-02=C, the only stated Human exception is the designated Human User in RS-4A. RS-4B has no bypass; main protection has no standing bypass; the Agent has no bypass for any rule. The Agent must not use Human credentials to circumvent this. This does not itself authorize any Ruleset configuration.
- **Superseded RS-2 bypass assumption (open design consequence).** v0.6's pre-decision recommendation included an Agent App Integration bypass in RS-2 (and a possible Human RS-2 bypass). The 2026-12-16 D-02 decision states “Agent: no Bypass for any rule” and names only RS-4A for the designated Human user exception. Those earlier assumed bypasses are therefore not part of the Human decision and must not be implemented as though authorized. The resulting question—how the Agent's designated review-publishing area is to function without any Agent bypass—is unresolved; it requires further architecture design and a future Human decision. v0.7 invents no replacement. No Ruleset configuration or implementation is authorized.
- **D-03 identity rule applies to all work.** The Human personal account retains ownership/security/final authorization; the Agent identity is separate, minimally scoped and must not use the Human's credentials. Publisher verifies Human authorization, task scope, paths and operations and cannot expand authorization.
- **D-04 is an architecture direction, not implementation.** It accepts the dedicated macOS Publisher user, dedicated repo-installed GitHub App, Contents RW + Metadata R permissions, no Administration/Workflows, Publisher authorization validation, short-lived installation tokens and task-scoped publication. It does not authorize App creation/installation, key generation, credential configuration, Publisher implementation/deployment or Secure Enclave work.
- **D-05 controls file-class permission.** Class 1 may enter the V1 task authorization workflow conditionally but still requires Candidate Approval and all path/Publisher checks; Class 2 is denied by default and requires explicit task-specific Human authorization plus independent Candidate Approval; Prohibited remains excluded and cannot be overridden by ordinary Task Authorization or Candidate Approval. None of these grants a specific task or path permission without the separately required decisions and approvals.
- **Task Authorization, Candidate Approval and no Task-only path.** These remain distinct; D-05-A does not create a Task-only mode. The earlier v0.6 D-04 Task-only option analysis is not a Human decision and gives no authorization. Candidate Approval must bind the actual candidate; neither authorization may expand the other.
- **GH-F09 open P2.** Path-to-operation binding and multi-operation validation remain future Publisher design work; not resolved here.

## 5. Human Decision Record

The following are the five Human decisions explicitly made on 2026-12-16. The non-selected options and earlier Harness recommendations are not Human decisions and are not adopted by this record.

| ID | Human-selected option | Decision topic | Date | Status |
|---|---|---|---|---:|
| **D-01** | **A** | Strict protection of all non-Review branches | 2026-12-16 | **HUMAN DECISION RECORDED** |
| **D-02** | **C** | Tiered Ruleset Bypass | 2026-12-16 | **HUMAN DECISION RECORDED** |
| **D-03** | **A** | Mandatory Human/Agent identity separation | 2026-12-16 | **HUMAN DECISION RECORDED** |
| **D-04** | **A** | GitHub App + local controlled Publisher | 2026-12-16 | **HUMAN DECISION RECORDED** |
| **D-05** | **A** | Three-class task permission model | 2026-12-16 | **HUMAN DECISION RECORDED** |

**Human decision fields (recorded; not a new selection prompt):**

```
D-01 = A   Strict protection of all non-Review branches             Recorded 2026-12-16
D-02 = C   Tiered Ruleset Bypass                                    Recorded 2026-12-16
D-03 = A   Mandatory Human/Agent identity separation               Recorded 2026-12-16
D-04 = A   GitHub App + local controlled Publisher                  Recorded 2026-12-16
D-05 = A   Three-class task permission model                       Recorded 2026-12-16
```

These are recorded policy decisions; they are not an implementation authorization and do not themselves configure Rulesets, create a GitHub App, create credentials or deploy a Publisher. **v0.7 remains a consolidated candidate awaiting ChatGPT independent review; the subsequent formal record confirmation has not occurred.**

## 6. Recorded V1 direction and implementation boundary

| Area | Human decision | Implementation state |
|---|---|---:|
| D-01 | A — strict protection of all non-Review branches; split RS-4A/RS-4B | Policy only; **not configured** |
| D-02 | C — tiered bypass: only designated Human User in RS-4A; no RS-4B; no standing main bypass; no Agent bypass for any rule | Policy only; **not configured** |
| D-03 | A — mandatory Human/Agent identity separation and minimal Agent permissions | Policy only; **no accounts/Apps/credentials authorized** |
| D-04 | A — accepted direction: dedicated macOS Publisher user, repo-scoped GitHub App, Contents RW + Metadata R, no Admin/Workflows, Publisher validation, short-lived tokens | Architecture direction only; **not implemented/deployed** |
| D-05 | A — Class 1 conditional (still Candidate Approval); Class 2 elevated/default-deny with task-specific authorization + independent Candidate Approval; Prohibited excluded | Class model only; **no path whitelist or task authority selected** |

This is the consolidated policy direction; it is not evidence that any control is implemented or verified. All prior unverified items remain, and the open GH-F09 P2 remains unresolved.

## 7. Decision change, supersession, and revocation

- **v0.6** is the accepted baseline for this consolidation. **v0.7** is the consolidated Human Decision Record candidate pending ChatGPT independent review and formal record confirmation; it is not formally finalized or accepted. Publication for review or task authorization does not equal that confirmation.
- The 2026-12-16 Human decisions are the authoritative selected options. Earlier candidate text still contains old `PENDING HUMAN DECISION` labels and Harness recommendations in §0.1–§0.5 historical records and in the retained v0.6 baseline file; those statements are superseded by §0.6 and §3 for the five decisions and do not state the current v0.7 status.
- The D-03/D-04 *questions* in the v0.6 candidate were different; the 2026-12-16 D-03 and D-04 decisions above control. Non-selected options, old Harness recommendations and old D-03/D-04 option analyses are historical only and not adopted.
- Any future change to a recorded decision requires a new dated, versioned Human decision record stating the affected D-ID, reason, dependencies and effective time. No Harness, Agent, Publisher, config file or Agent label may change a decision.
- A Human may revoke or supersede a decision; record date, reason and which decisions remain. Revocation stops future actions but does not undo completed remote actions. Any ongoing work must stop and re-assess.
- A decision cannot retroactively validate actions before its effective date. An implementation that differs from the recorded decision fails closed and requires new authorization.
- **GH-F09 remains open P2**; no part of this v0.7 record closes it.

## 8. Unverified items, outstanding issues, and review limitations

1. **No current protection observed:** latest recorded public read-only snapshot (2026-12-16 17:05 CST) showed Rulesets `[]`, main `protected:false`, no branch rules. This is point-in-time only; no configuration was authorized by the Human decisions.
2. **Ruleset coverage/effect is not deployed or verified:** RS-4A/RS-4B and RS-2/RS-3 branch-match semantics, `~ALL`/exclude behavior, rule enforcement across Git/Contents/Ref paths and error semantics remain NOT VERIFIED. The D-01/D-02 decisions record policy direction, not an executed Ruleset design.
3. **Bypass behavior remains unverified:** no test has shown whether an `always` bypass produces an event or its fields/retention/retrievability or task correlation; `exempt` explicitly creates no bypass audit entry. No Agent bypass is authorized by D-02.
4. **D-02 design consequence is open:** the earlier v0.6 recommendation assumed an Agent App Integration bypass in RS-2 and a possible Human RS-2 bypass. The 2026-12-16 D-02 decision states Agent no bypass for any rule and names only RS-4A for the designated Human exception. How the designated Agent review-publishing area is to operate without any bypass is unresolved; no replacement architecture is chosen and no implementation is authorized.
5. **Identity/credential/secure-signing implementation is not built or verified:** Human identity record, Secure Enclave key generation/code-signing/user presence/display binding/rotation, same-UID boundary and separate Publisher account are not verified.
6. **Formal record confirmation is absent:** D-01–D-05 are now Human-decided, but the subsequent formal confirmation of the consolidated record has not occurred. No GH-ARCH-03 final acceptance or implementation authorization exists.
7. **Concrete D-05 policy remains unset:** the class model is decided, but exact paths, prefixes, permitted operation combinations, size limits, prohibited patterns, policy version and policy digest are unset. No exact whitelist is approved. `allowed_prefixes`/`allowed_new_exact_paths` rules from GH-F08 remain design requirements.
8. **GH-F09 OPEN P2:** which operations are allowed per exact path; how rename source/destination become one indivisible authorization unit; how multi-path/multi-operation combinations are validated; how unauthorized combinations are prevented. These are not implemented or resolved.
9. **Publisher is not implemented or verified:** independent Tree/path/type/mode/content/operation validation, normalization/Unicode/case handling, audit capture, atomic candidate acceptance and state machine/idempotency/race handling are design only.
10. **Git object integrity and GitHub server behavior are untested:** corrupted object, SHA-1/SHA-256 confusion, large/deep objects, `fnmatch` server evaluation and Rule Insights/Rule Suites coverage remain NOT VERIFIED as recorded in v0.6.
11. **The v0.6 policy placeholders remain placeholders:** `policy_version`, exact paths, operations, limits and digest are not implemented; no Publisher policy copy or enforcement exists.
12. **All prior GH-F01–GH-F08 test limitations remain** as recorded in v0.6 and its revision reports. The limited v0.5 review publication and the v0.6 baseline publication are publication facts, not implementation/verification of the architecture.
13. **No deployment/configuration/operational test is authorized:** GitHub App, Rulesets, Secure Enclave, Publisher, W2 actual write and GH-ARCH-04 all remain NOT AUTHORIZED.

## 9. GH-ARCH-01 six-principle consistency check

The recorded decisions align with GH-ARCH-01 as follows; this is a policy consistency check, not evidence of implementation.

| Human decision | GH-01 | GH-02 | GH-03 | GH-04 | GH-05 | GH-06 |
|---|---|---|---|---|---|---|
| D-01 A strict protection | Human retains final control | Neutral | **Supports:** only designated `review/**` is Agent publishing area; non-review write/integrity restrictions | **Supports:** main protected | **Supports:** reduces Agent reach | Supports scope/audit boundary |
| D-02 C tiered bypass | Human authority retained; no broad bypass | Neutral | Supports when D-01 scope is applied; no Agent bypass | **Supports:** no standing main bypass | Agent gets no bypass | Bypass exceptions require audit/verification |
| D-03 A identity separation | **Supports:** Human remains owner/final authority | **Supports:** separate Agent identity | **Supports:** designated work only | Supports | **Supports:** least privilege | **Supports:** traceable identities |
| D-04 A GitHub App + Publisher | Human final authorization | **Supports:** dedicated identity | **Supports:** repo-scoped, task-scoped | **Supports:** no Admin/Workflows | **Supports:** minimum permissions | **Supports:** Publisher verification/audit |
| D-05 A three-class model | Human policy control | Neutral | **Supports:** class/path boundaries | Supports | **Supports:** elevated/prohibited limits | **Supports:** Candidate Approval and audit |

No recorded decision weakens GH-01–GH-06. Open implementation design questions (including GH-F09 and the D-02 RS-2 bypass consequence) remain outside this consistency check and cannot be treated as resolved.

## 10. Authorization boundary and current state

- **v0.6** is accepted as the consolidation baseline at `review/ai-dos-gh-arch-03-v0.6`, commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`.
- **Human decisions recorded 2026-12-16:** D-01 = A; D-02 = C; D-03 = A; D-04 = A; D-05 = A. These are policy decisions and are not an authorization to implement/configure.
- **v0.7 status:** **consolidated Human Decision Record candidate, awaiting ChatGPT independent review and formal record confirmation**. It is not formally finalized or accepted.
- **Implementation authorization: NOT GRANTED.** No GitHub App creation/installation, Ruleset/branch-protection configuration, credential/key creation, Secure Enclave deployment, Publisher implementation, automation, repository write, W2 actual write, or GH-ARCH-04 is authorized by this record.
- **W1-08: CLOSED; W2 Preflight: 已完成; W2 实际写入: NOT AUTHORIZED; W3–W5: NOT AUTHORIZED; GH-ARCH-04: NOT AUTHORIZED.**
- **Agent bypass: NONE (D-02 C).** No Human bypass in RS-4B/main; the only defined Human exception is in RS-4A. No Agent bypass for any rule.
- **D-05 concrete path/task authorization: NOT GRANTED.** Class 1 may enter the workflow only subject to conditions, Task Authorization, Candidate Approval, exact path policy and Publisher validation; Class 2 is denied by default until explicit task-specific authorization plus independent Candidate Approval; Prohibited cannot be overridden.
- **GH-F09: OPEN P2.**
- **Formal record confirmation: NOT YET OCCURRED.**
- **Review-branch publication history:** the separately authorized single-file v0.5 publication to `review/ai-dos-gh-arch-03-v0.5` (commit `33823bdda2477decd63bacc26297c44946199183`) and the authorized v0.6 review publication to `review/ai-dos-gh-arch-03-v0.6` (commit `4502db6096754e5a541c5ca6cb5d7c6d60e78567`) are completed publication facts only. They do not accept GH-ARCH-03, decide D-01–D-05, authorize implementation, or establish general publishing authority. Any later review-branch publication requires its own specific Human authorization.

This v0.7 revision records the five Human decisions and consolidates the record for review. It does not implement or deploy any architecture and must not be represented as formal acceptance or as a new implementation authorization.

## 11. References and official sources

Internal inputs (all hashes in §1.1): GH-ARCH-01 architecture reports, `AI-DOS-GITHUB-APP-IMPLEMENTATION-DESIGN.md`, `AI-DOS-GITHUB-APP-IMPLEMENTATION-DECISION.md`, and `AI-DOS-GITHUB-APP-FINAL-SPECIFICATION-ADDENDUM.md`. The Supplementary Review and Final Design Addendum are conversation-only prior texts.

Official technical sources previously relied on and applicable to these decisions:

- GitHub Rulesets — About, creating, available rules, managing: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets ; https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository ; https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
- GitHub REST — repository rules / include, exclude / bypass actors / bypass_mode: https://docs.github.com/en/rest/repos/rules?apiVersion=2026-03-10
- GitHub Docs — Managing rulesets for a repository (Rule Insights bypass visibility): https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository
- GitHub REST — rule suites (result includes bypass): https://docs.github.com/en/rest/repos/rule-suites
- GitHub Docs — migration guidance to add a bypass for each applicable ruleset: https://docs.github.com/en/enterprise-cloud@latest/migrations/using-github-enterprise-importer/migrating-between-github-products/about-migrations-between-github-products
- GitHub REST — users API (for the Human to verify the numeric actor ID in a future authorized configuration step; not approved now): https://docs.github.com/en/rest/users/users#get-a-user
- GitHub Docs — enterprise audit-log event list reviewed for ruleset config events: https://docs.github.com/en/enterprise-cloud@latest/admin/monitoring-activity-in-your-enterprise/reviewing-audit-logs-for-your-enterprise/audit-log-events-for-your-enterprise
- GitHub App permissions: https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps
- GitHub App installation authentication: https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation
- GitHub Releases / assets: https://docs.github.com/en/rest/releases/releases ; https://docs.github.com/en/rest/releases/assets
- GitHub Git refs: https://docs.github.com/en/rest/git/refs
- Git hash-function transition / SHA-1 vs SHA-256 object IDs: https://git-scm.com/docs/hash-function-transition
- Git ls-tree / gitdata model: https://git-scm.com/docs/git-ls-tree ; https://git-scm.com/docs/gitdatamodel
- Apple Platform Security — Secure Enclave: https://support.apple.com/guide/security/sec59b0b31ff/web
- Apple Platform Security — Keychain data protection: https://support.apple.com/guide/security/keychain-data-protection-secb0694df1a/web

**End of the v0.7 consolidated Human Decision Record candidate. The five Human decisions of 2026-12-16 are recorded; formal record confirmation has not occurred and v0.7 awaits ChatGPT independent review. Do not start implementation, GitHub App/Ruleset/Publisher configuration, W2, or GH-ARCH-04.**
