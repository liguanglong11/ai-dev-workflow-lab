# AI-DOS — GH-ARCH-03 Human Configuration Decision Record Candidate v0.6

- Document ID: **GH-ARCH-03-DCR-CANDIDATE-06**
- Version: **0.6 — review-publication history and path-prefix boundary revision candidate**
- Date: **2026-12-16** (Asia/Shanghai)
- Repository: `liguanglong11/ai-dev-workflow-lab`
- Status: **DRAFT — PENDING HUMAN DECISION**
- Authority: **read-only decision preparation authorized by the Human instruction; no decision recorded here has been made by the Human**
- Scope: the five Human configuration decisions D-01 to D-05 only; this revision addresses **GH-F07** (v0.5 review-publication authorization history) and **GH-F08** (D-05 `allowed_prefixes` and operation-specific path authorization boundary)
- Supersedes for review: **v0.5**; v0.1, v0.2, v0.3, v0.4 and v0.5 are retained unchanged

> **Status interpretation:** `DRAFT — PENDING HUMAN DECISION` applies to this entire document and to every decision row. The word “recommendation” means a Harness recommendation for review, not a Human decision, acceptance, approval, implementation, or activation. The references to prior files whose titles contain “Final Specification” are citations to their names only; they are not a statement that this decision record is final.

## 0.1 v0.2 revision record (GH-F01–GH-F04)

This is a new candidate revision; it does not modify v0.1 and does not change the status of any Human decision.

| Finding | v0.1 issue | v0.2 handling |
|---|---|---|
| **GH-F01** | A single RS-4 combined creation, update, deletion and non-fast-forward. Adding a Human User to its bypass list would bypass all rules in that Ruleset, potentially including deletion and force updates. | Split RS-4 into **RS-4A outside-review-write** (creation + update) and **RS-4B outside-review-integrity** (deletion + non-fast-forward). Under the Harness recommendation, a named Human User appears only in RS-4A bypass, never RS-4B; the App appears in neither. D-01 and D-02 text, matrix, recommendation and dependencies updated. |
| **GH-F02** | v0.1 said `always` produces a bypass audit entry and treated that as sufficient. That is not stated broadly in official docs. | Replaced with exact official semantics: `exempt` suppresses bypass audit entry; `always`/`pull_request` descriptions do not guarantee a complete retrievable audit record. Added explicit future validation of actor, Ruleset, operation/branch, event existence/retrievability and task/authorization/commit correlation. |
| **GH-F03** | D-05 illustrative paths could be read as a default whitelist; a precise, versioned policy structure was missing. | Explicitly states examples are not the whitelist or Publisher wildcard rules. Added the candidate policy field set and fail-closed, versioned, protected Publisher-policy requirements. |
| **GH-F04** | v0.1 described temporary Rule changes/restoration only generally; restoration success was not defined verifiably. | Added pre/post snapshots and semantic digest, required Human authorization/record fields, field-by-field restoration checks, and stop/alarm conditions when restoration fails or the remote state differs. No built-in auto-expiry is assumed. |

No new finding is added outside the requested scope. All D-01–D-05 Human decision fields remain `PENDING HUMAN DECISION`; Harness recommendations in this revision are not decisions.

## 0.2 v0.3 revision record (GH-F05)

This v0.3 is a limited follow-up to v0.2. The v0.2 body below this revision note is retained except for the specific matcher, Human-actor placeholder, and cross-reference changes described here. No Human decision changes.

| Finding | v0.2 issue | v0.3 handling |
|---|---|---|
| **GH-F05** | v0.2 used `refs/heads/review/**` in Ruleset conditions. GitHub Rulesets use Ruby-style `fnmatch` with `File::FNM_PATHNAME`; `*` does not cross `/`. The official multi-level example is `qa/**/*`. The v0.2 pattern matched only one path segment after `review/`, so nested review branches such as `review/ai-dos/task-01` were not covered by RS-2/RS-3 and the same exclude also failed to remove them from RS-4A/RS-4B. That was a fail-closed denial of intended review targets, not an authorization to write non-review branches. | Changed the review namespace condition to **`refs/heads/review/**/*`** in all four Rulesets: RS-2 and RS-3 include it; RS-4A and RS-4B exclude exactly the same expression. Added the official fnmatch basis, the local Ruby FNM_PATHNAME model test, the required branch matrix, before/after comparison, and an explicit NOT VERIFIED boundary for GitHub server behavior. |
| **Human actor placeholder** | v0.2 carried a concrete numeric Human actor_id from a live public user lookup. | Replaced every occurrence with `HUMAN_USER_ID_TO_VERIFY_AT_CONFIGURATION`. This is **not a valid API value**; the Human must verify the numeric actor_id at future configuration time. No historical numeric ID may be treated as approved. |
| **Consistency check** | v0.2's other design decisions and constraints. | No change to D-01–D-05 statuses (all PENDING HUMAN DECISION), governance, bypass boundaries, Candidate Approval, V1 unique-branch/parent rules, authorization boundary, or unverified status. See the checked matrix in the GH-F05 section and the final diff summary in the delivery message. |

No new finding is added. Every Human decision remains **PENDING HUMAN DECISION**.

## 0.3 v0.4 revision record (GH-F06)

This v0.4 is a limited follow-up to v0.3. It changes D-05's class/authorization boundary and directly related D-03/D-04/D-05 relationship, decision-matrix, Publisher-validation and conclusion text. It does not alter GH-F01–GH-F05 or any earlier decision recommendation.

| Finding | v0.3 issue | v0.4 handling |
|---|---|---|
| **GH-F06** | v0.3 called Class 1 "V1 may request" and described Class 1 plus Task Authorization/Candidate Approval without first making the PENDING status of D-05 an explicit gate. It did not fully distinguish a file-class definition from permission to request a task, generate a candidate and have Publisher write; it also did not consolidate the layered Class 2 approvals and the Prohibited boundary that ordinary approvals cannot override. | Added the D-05-PENDING authorization-state table: Class 1 is not automatically eligible or permitted to write; Class 2 is default-denied; Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow. Added the four-way distinction (category definition, task-request eligibility, candidate generation, Publisher write), Class 2's separate task-specific and candidate-bound approvals, Prohibited non-override, the D-03/D-04/D-05 relationship, and the Publisher enforcement constraints. |
| **Cross-reference consistency** | Several D-05-linked matrix rows still read as if Class 1 already had an active "may request" status. | Qualified all such rows as conditional on a future Human D-05 selection; retained the Harness recommendations **D-01 A, D-02 C, D-03 A, D-04 C, D-05 A**, all still **PENDING HUMAN DECISION**. No other reviewed content changed. |

No new finding is added beyond GH-F06. Every Human decision remains **PENDING HUMAN DECISION**. Until the Human records a D-05 decision, no file category is authorized for the V1 task-application workflow, candidate generation, or Publisher write.

## 0.4 v0.5 revision record — Prohibited boundary wording correction

This v0.5 is a minimal wording follow-up to v0.4. It changes only statements about the Prohibited boundary; it does not add a decision, recommendation, authorization, implementation, configuration or verification claim.

v0.4 used terms such as “permanently excluded” and “never eligible” in some Prohibited statements. Those could be read as saying the boundary can never be reviewed through a formal architecture decision. v0.5 instead says **Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow**. A change to the boundary requires a separate formal architecture decision. Ordinary Task Authorization and Candidate Approval cannot override Prohibited, and the Agent, Harness and Publisher must not self-exempt. A future formal architecture decision that changes the boundary would not by itself grant any Task Authorization or publication authorization.

The important restrictions were retained: ordinary Task Authorization cannot override Prohibited, Candidate Approval cannot override Prohibited, the Agent/Harness/Publisher cannot self-exempt or bypass it through renaming, path encoding, Unicode or case variation, type change, or splitting a change across commits. GH-F01–GH-F06, D-01–D-05 and all PENDING statuses are unchanged.

## 0.5 v0.6 revision record (GH-F07–GH-F08)

This v0.6 is a limited follow-up to v0.5. It addresses only the two non-blocking review findings below and directly related records; it does not change any earlier decision, recommendation, class boundary, RuleSet, bypass, Publisher requirement, or unverified status.

| Finding | v0.5 issue | v0.6 handling |
|---|---|---|
| **GH-F07** | The v0.5 §10 statement that GitHub Review Branch publishing was NOT AUTHORIZED was accurate when v0.5 was generated, but the document did not record the later limited Human authorization for, and completion of, the single-file v0.5 review publication. | Retained the generation-time NOT AUTHORIZED status as history and added a separate GH-F07 record of the later limited authorization and completed publication to `review/ai-dos-gh-arch-03-v0.5` (commit `33823bdda2477decd63bacc26297c44946199183`). Explicitly states this is not GH-ARCH-03 acceptance, a decision on D-01–D-05, App/Ruleset/Publisher authorization, a broader write authorization, or W2 actual-write authorization. |
| **GH-F08** | v0.5 said a directory prefix was not permission to submit arbitrary new files, but did not fully distinguish existing-file modification, new-file creation, deletion, rename and Git type/mode change, or operation-specific reclassification. | Added the `allowed_new_exact_paths` candidate field and clarified that `allowed_prefixes` can only support modification of already-existing files, never new-file creation; new-file creation needs an explicit exact path and Task Authorization + Candidate Approval; deletion, rename, type/mode changes and unrecognized operations fail closed unless separately authorized within class bounds. Path normalization, Unicode/case variants, Git type/mode and Publisher independent validation remain required. |

No new decision or recommendation is added. All D-01–D-05 Human decision fields remain **PENDING HUMAN DECISION**. This is a candidate text revision, not a Human Decision or implementation authorization.

## 0. Document purpose and rules of use

This is a **candidate decision record**, prepared for ChatGPT independent review and then for Human decision. It is not an implementation plan, an authorization, or a record of an accepted choice. A Harness recommendation becomes effective only if the Human explicitly records a selected option in the Human Decision Record in §5 and satisfies §6.

The five decisions are:

| ID | Decision topic |
|---|---|
| **D-01** | Whether to freeze all non-review branches with split RS-4A/RS-4B |
| **D-02** | Human's exception/bypass authority on protected branches |
| **D-03** | Whether Candidate Approval is required by default |
| **D-04** | Whether to enable Task-only Low-risk Mode in V1 |
| **D-05** | V1 Agent file-modification whitelist and risk classification |

Each decision has at least two options (four are provided for each), security/operability/maintenance/future-impact analysis, failure scenarios, GH-ARCH-01 relationship, a Harness recommendation, a PENDING Human decision field, an effectiveness condition, and a statement of its effect on later implementation authorization.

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
- It does not claim any Human decision has been made.
- It does not claim GitHub administrators are automatically in every bypass list.
- It does not claim any branch rule automatically covers Release APIs, tags, or API writes beyond what official documentation states.
- It does not claim a screenshot, summary, hash, or HMAC proves Human authorization.
- It does not claim any D-05 file category is authorized for a task request, candidate generation, or Publisher write while D-05 is PENDING.

## 2. Confirmed architecture constraints and decision principles

The following are constraints from the accepted prior principles/design direction, not new choices:

1. **GH-01:** Human owns repository/security management and final authorization.
2. **GH-02:** Agent uses a GitHub App installation identity separate from the Human personal GitHub identity.
3. **GH-03:** Agent writes only explicitly authorized `review/**` branches.
4. **GH-04:** Agent cannot directly modify, delete, or force-push `main`.
5. **GH-05:** Agent lacks Administration, Ruleset-modification, and permission-management capability.
6. **GH-06:** Every publish is traceable to executor identity, branch, commit, and task.
7. Preferred architecture: dedicated macOS publisher user + GitHub App + local controlled Publisher.
8. Candidate App permissions: Contents: Read and write + Metadata: Read only; no Administration, Ruleset management, Workflows or unrelated permissions; installed only on the target repository.
9. Human approval signing key is separate from the Publisher's GitHub App private key; Human approval is to use a Secure Enclave P-256 signature design, **not yet verified**.
10. Publisher must validate Human signature, task scope, candidate content, Git object integrity, paths and modes.
11. V1 uses one new review branch per task, one controlled commit; candidate parent exactly one and equal to Human-approved base; no force, overwrite, reuse, Tag/Release write.
12. Task Authorization and Candidate Approval are distinct decisions and distinct signatures.
13. Candidate Approval is currently the design default; Task-only Low-risk Mode is still a decision item (D-04).
14. All implementation and security tests remain unauthorized.

**Evaluation principles** (defaults for Harness reasoning, not approved facts): prioritize safety, auditability, recoverability; narrow V1 permissions; Human control must be real; Agent obtains no more capability than the task requires; never use Human identity/credential for the Agent; do not hide unverified assumptions; do not state design as deployment; do not state Harness recommendation as Human decision; do not force all undecided questions closed.

**Pattern terminology (GH-F05):** in prose below, `review/**` is only a human-readable shorthand for the review-branch namespace. The actual GitHub Ruleset `ref_name`—as used in the RS-2/RS-3 include and RS-4A/RS-4B exclude conditions—is `refs/heads/review/**/*`. Do not mix that REST full-ref pattern with the branch-name form used in listings or the `GET .../rules/branches/{branch}` path parameter. The complete correction, evidence, and branch matrix are in D-01.

## 3. The five Human Configuration Decisions

### D-01 — Should RS-4A and RS-4B freeze all non-review branches?

#### Decision question and background

v0.1 used one RS-4 containing creation, update, deletion and non-fast-forward. GH-F01 identified that Ruleset bypass applies to the whole Ruleset, so adding a Human User to that single RS-4 bypass could also bypass deletion and non-fast-forward. **v0.2 replaces the single RS-4 with two independent Rulesets sharing the same branch conditions:**

- **RS-4A `outside-review-write`** — all non-review branches; **creation + update**; the Agent App is never in bypass; D-02 decides whether an exact Human User is in bypass.
- **RS-4B `outside-review-integrity`** — the same branches; **deletion + non-fast-forward**; no standing Human bypass by default; the Agent App is never in bypass.

Both are design examples, **not deployed and not authorized**. The current public Ruleset list is `[]`.

```json
{
  "name": "outside-review-write",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["~ALL"],
      "exclude": ["refs/heads/review/**/*"]
    }
  },
  "rules": [
    {"type": "creation"},
    {"type": "update", "parameters": {"update_allows_fetch_and_merge": false}}
  ]
}
```

```json
{
  "name": "outside-review-integrity",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["~ALL"],
      "exclude": ["refs/heads/review/**/*"]
    }
  },
  "rules": [
    {"type": "deletion"},
    {"type": "non_fast_forward"}
  ]
}
```

`bypass_actors: []` above is the baseline before D-02's Human-decision option is applied; it is not a decision that no Human may ever have an exception. If D-02-C is selected, the exact Human User is added **only** to RS-4A. No bypass added to one Ruleset applies to the other. This decision only chooses the intended coverage policy; it does not authorize creating or changing any Ruleset.

#### Options and comparison

| Option | Security | Operability | Maintenance cost | Future extension | Failure scenarios / risks |
|---|---|---|---|---|---|
| **A. Strictly freeze all non-review branches via RS-4A + RS-4B** (same include/exclude; the two rule groups split; no Agent bypass; D-02 decides Human RS-4A bypass) | **Strongest for GH-03/GH-04/GH-05:** with Contents write, Agent cannot create/update via RS-4A, and cannot delete/non-fast-forward via RS-4B, on feature, release-candidate, hotfix, release, main and every other branch outside `review/**`. | Human normal create/update needs only the explicit RS-4A bypass; deletion/non-fast-forward remains blocked by RS-4B. Slightly more configuration than one Ruleset. | Two similar conditions must be kept identical; read-back must cover both. Overlap is intentional. | Clean separation for future exceptions: adding an actor to the write half never grants integrity-half bypass. | A typo in one half leaves only one rule class; a Human might be accidentally added to RS-4B or use RepositoryRole admin in both; a broad bypass can admit unintended admins; the owner can alter Rulesets. Must read back both and test. |
| **B. Protect main and explicitly listed critical branches only** | Lower: unlisted feature/release/hotfix branches become writable by an App with Contents:write. Without another rule, this **conflicts with GH-03**. | More comfortable for normal work; list maintenance is simple initially. | Risk of stale list: newly created important branches are unprotected until someone remembers to add them. | Poor: each new branch class requires a policy update. | A typo or new branch name bypasses the design; an Agent can create its own unlisted branch and publish there; only main and listed branches would use the split write/integrity layers. |
| **C. Other precisely argued branch scope** | Can be as strong as A only if its net effect is still "App may write only review/**"; otherwise it cannot satisfy GH-03. | Could support a deliberate extra branch class or require per-branch approval. Adds explanation and validation work. | Medium/high: policy reasoning, pattern tests, maintenance of conditions. | Possible for future extension, but must be designed and tested. | Hard-to-reason fnmatch/case/encoding interactions; one exception or an unsplit rule can violate GH-03. |
| **D. Do not decide now** | No direct new risk; no RS-4A/RS-4B protection is approved or deployed. | Preserves status quo; some manual operations remain possible. | No immediate work; blocks any decision to use server-side GH-03 enforcement. | Unknown. | Continuing without a decision leaves the repo currently without Ruleset protection; cannot rely on future automation. |

#### GH-F01 answers, official basis, and rule matrix

**Answers:**

1. **Does bypass cover all applicable rules in its Ruleset?** **Yes.** Official API text defines the bypass list as actors that “can bypass the rules in this ruleset” and says “when the specified actor can bypass the ruleset.” The bypass permission is a whole-Ruleset permission, not a rule-specific one. [Official + derived]
2. **How do multiple matching Rulesets combine?** All matching Rulesets apply and their rules are aggregated; there is no priority. Where the same rule is defined differently, the most restrictive version applies. [Official]
3. **Does one Ruleset's bypass exempt another matching Ruleset?** **No.** Each Ruleset has its own `bypass_actors`; an actor not listed in another applicable Ruleset gets no bypass there. The official migration guidance similarly says to add a bypass actor “for each applicable ruleset.” [Official/derived]
4. **With Human bypass on RS-4A only, can the Human create/update ordinary branches but not delete or non-fast-forward them through that bypass?** **Yes, as the design expectation.** RS-4A allows creation/update for the explicitly listed Human; RS-4B (deletion + non-fast-forward) has no Human bypass. Main additionally matches RS-1; its update/deletion/non-fast-forward restrictions remain independently applicable. Actual enforcement is [Unverified] until tested.
5. **What is the exact single-Human User actor API expression for a personal repository?** Use `actor_type: "User"` with the numeric `actor_id` of the Human account. This candidate uses the explicit placeholder **`HUMAN_USER_ID_TO_VERIFY_AT_CONFIGURATION`**; the Human must verify the actual numeric ID at future configuration time. The placeholder is not a valid GitHub API value and is not a decision. The candidate entry is below. This is not a deployed or approved bypass; D-02 remains pending. [Official schema; actor ID NOT VERIFIED]
6. **What do `always`, `pull_request`, and `exempt` mean, including audit differences?** See the corrected wording in GH-F02 below. In brief: `always` (default) permits bypass of that Ruleset; `pull_request` permits only pull-request-related bypass (not applicable to DeployKey; branch rulesets only); `exempt` means the rules are not run for that actor and **no bypass audit entry is created**. Official docs do **not** establish that every `always` action yields a complete retrievable audit entry; that is [Unverified].

Candidate single-Human bypass actor entry (design example to be inserted only after Human approval, and only into the applicable Ruleset — RS-4A for routine non-review write):

```json
{
  "actor_id": "HUMAN_USER_ID_TO_VERIFY_AT_CONFIGURATION",
  "actor_type": "User",
  "bypass_mode": "always"
}
```

**Rule design-expectation matrix (recommended standing configuration: D-01-A plus D-02-C; not executed or verified).** The assumed bypass lists are: RS-1 `main-protect` none; RS-2 `review-agent-publish` Agent App Integration + explicit Human User; RS-3 `review-integrity` none; RS-4A Human User only; RS-4B none; RS-5 `tags-protect` none. App bypass is only in RS-2. All other matching Rulesets still apply.

| Scenario | Create branch | Update branch (fast-forward) | Delete branch | non-fast-forward |
|---|---|---|---|---|
| **Agent App, main** | 禁止 (RS-4A creation) | 禁止 (RS-1 update; RS-4A also matches) | 禁止 (RS-1 + RS-4B deletion) | 禁止 (RS-1 + RS-4B) |
| Agent App, `review/**` | 允许 (RS-2 App bypass; task scope still required) | 允许 (RS-2 App bypass; fast-forward normal update) | 禁止 (RS-3) | 禁止 (RS-3) |
| Agent App, `feature/**` | 禁止 (RS-4A) | 禁止 (RS-4A) | 禁止 (RS-4B) | 禁止 (RS-4B) |
| **指定 Human, main** | N/A — main exists; creation-main not a supported operation | 禁止 (RS-1 no standing bypass; RS-4A bypass does not bypass RS-1) | 禁止 (RS-1 + RS-4B no bypass) | 禁止 (RS-1 + RS-4B no bypass) |
| 指定 Human, `review/**` | 允许 (RS-2 exact-user bypass) | 允许 (RS-2 exact-user bypass) | 禁止 (RS-3 no Human bypass) | 禁止 (RS-3 no Human bypass) |
| 指定 Human, `feature/**` | 允许 (RS-4A exact-user bypass) | 允许 (RS-4A exact-user bypass) | 禁止 (RS-4B no Human bypass) | 禁止 (RS-4B no Human bypass) |
| 普通未授权协作者, `feature/**` | 禁止 (RS-4A) | 禁止 (RS-4A) | 禁止 (RS-4B) | 禁止 (RS-4B) |

Matrix notes: Every cell is a **design expectation**, not a verified GitHub result. Human `main` update remains blocked because RS-1 has no standing Human bypass even though the Human is in RS-4A's bypass; a bypass in one Ruleset cannot override another. A temporary, Human-authorized main-protect change for an emergency is governed by GH-F04 below, not by this standing matrix. “普通未授权协作者” means a collaborator with ordinary write access but no applicable bypass; a repository administrator is eligible to be explicitly added to a bypass list but is not assumed to bypass automatically. No create-main-from-absent scenario is authorized or relied on here.

#### GH-F05 correction — exact `fnmatch` review-branch expression

**Official basis (accessed 2026-12-16).** GitHub's "Using fnmatch syntax" section says:

> “Because GitHub uses the `File::FNM_PATHNAME` flag for the `File.fnmatch` syntax, the `*` wildcard does not match directory separators (`/`). For example, `qa/*` will match all branches beginning with `qa/` and containing a single slash, but will not match `qa/foo/bar`. You can include any number of slashes after `qa` with `qa/**/*`, which would match, for example, `qa/foo/bar/foobar/hello-world`.”

The same page says backslash quoting and `File::FNM_EXTGLOB` are not supported by GitHub branch protection rules. The REST Rulesets docs define `conditions.ref_name.include` as an array of “ref names or patterns” (also accepting `~ALL` for all branches) and `exclude` as “patterns to exclude”; the condition does not pass if any exclude pattern matches. REST examples use full refs such as `refs/heads/main`. [Official docs; the missing zero-directory formal statement is discussed below.]

**Formats that must not be mixed:** `review/task-01` is a *branch name*. The corresponding full Git ref is `refs/heads/review/task-01`. The REST `conditions.ref_name.include/exclude` values use full refs/patterns; the `GET /repos/{owner}/{repo}/rules/branches/{branch}` path parameter uses the branch name (URL-encoded). `~ALL` is the documented REST include macro for all branches, not a substitute for a fnmatch pattern in text descriptions.

**v0.2 → v0.3 expression change across all four affected Rulesets:**

| Ruleset | Field | v0.2 expression | v0.3 expression |
|---|---|---|---|
| RS-2 `review-agent-publish` | `conditions.ref_name.include` | `refs/heads/review/**` | **`refs/heads/review/**/*`** |
| RS-3 `review-integrity` | `conditions.ref_name.include` | `refs/heads/review/**` | **`refs/heads/review/**/*`** |
| RS-4A `outside-review-write` | `conditions.ref_name.exclude` | `refs/heads/review/**` | **`refs/heads/review/**/*`** |
| RS-4B `outside-review-integrity` | `conditions.ref_name.exclude` | `refs/heads/review/**` | **`refs/heads/review/**/*`** |

RS-2 and RS-3 both **include** exactly `refs/heads/review/**/*`. RS-4A and RS-4B both **include** `~ALL` and **exclude** exactly that same expression. With the documented `~ALL` meaning all branches and the documented exclusion behavior, the review set and the RS-4 non-review set are set-theoretic complements whenever both use the same `fnmatch` pattern. This complement is a design derivation; it does not assume that the v0.2 `refs/heads/review/**` pattern was correct.

**Why the change is necessary:** under the documented FNM_PATHNAME semantics, v0.2's `refs/heads/review/**` matched only a single segment after `review/`; it did not match `refs/heads/review/ai-dos/task-01`, `refs/heads/review/security/audit/task-01`, or `refs/heads/review/a/b/c/d`. Those nested review branches therefore missed RS-2/RS-3, and the same broken exclude failed to exempt them from RS-4A/RS-4B. The result was a **fail-closed denial of intended review branches** (RS-4 covered them), not an Agent write grant to a non-review branch. v0.3 uses `refs/heads/review/**/*`, following GitHub's `qa/**/*` multi-level example.

**Local offline verification (completed; not GitHub server validation):** Ruby 2.6.10 `File.fnmatch(pattern, full_ref, File::FNM_PATHNAME)` was run locally on 2026-12-16. With **`refs/heads/review/**/*`**, all five required review examples matched (including the single-segment `review/task-01` and `review/a`, as well as arbitrary deeper paths), and all four required non-review examples did not match. With the old v0.2 pattern, the nested review examples did not match. Additional boundary probes `review` (no slash), `reviewer/task-01`, and `review2/task-01` did not match the new review pattern and would therefore fall under RS-4. This establishes a local FNM_PATHNAME model check only. **GitHub server behavior and exact `~ALL`/exclude evaluation remain NOT VERIFIED** until a separately authorized, non-production test; no Ruleset was created or modified in this round.

**Required branch-match matrix — local Ruby FNM_PATHNAME model (design expectation; GitHub server NOT VERIFIED).** “RS match” means the Ruleset's applicable branch condition matches the branch. Agent permission in the last column is under the recommended D-02-C standing bypass configuration; actual task authorization/approval is still required separately.

| branch name | Is review branch? | RS-2 match | RS-3 match | RS-4A match | RS-4B match | Agent App allowed to write? | Basis / explanation |
|---|---:|---:|---:|---:|---:|---|---|
| `review/task-01` | yes | yes | yes | no | no | yes only within the authorized RS-2 scope | full ref `refs/heads/review/task-01`; new pattern matches one segment (`**/` matches zero intermediate dirs + final name in local fnmatch) |
| `review/ai-dos/task-01` | yes | yes | yes | no | no | yes only within the authorized RS-2 scope | matches two levels; old pattern failed |
| `review/security/audit/task-01` | yes | yes | yes | no | no | yes only within the authorized RS-2 scope | matches three levels; old pattern failed |
| `review/a` | yes | yes | yes | no | no | yes only within the authorized RS-2 scope | one-segment review name; new pattern still matches |
| `review/a/b/c/d` | yes | yes | yes | no | no | yes only within the authorized RS-2 scope | arbitrary depth; old pattern failed |
| `main` | no | no | no | yes | yes | no | no review-prefix match; `~ALL` include + review exclude leaves RS-4A/RS-4B applicable; RS-1 also protects main |
| `develop` | no | no | no | yes | yes | no | non-review branch; same complement; RS-4 blocks App create/update via A and delete/nonFF via B |
| `feature/task-01` | no | no | no | yes | yes | no | non-review branch; same complement; Agent App has no bypass in RS-4A/RS-4B |
| `release/v1.0` | no | no | no | yes | yes | no | non-review branch; same complement; RS-4 blocks App create/update/delete/nonFF |

The matrix is the *expected* local matcher result. For review rows, the Agent is permitted only under RS-2's explicit Integration bypass for creation/update and must obey RS-3's deletion/non-fast-forward restrictions; it is not authorized to bypass RS-3. For all non-review rows, both RS-4 halves apply to the Agent and it is not in either bypass list. For `main`, RS-1 additionally applies and has no Agent bypass. None of these row results is a GitHub-server-verified fact; see the validation boundary below.

**Remaining GH-F05 validation boundary:** The official docs do not spell out the zero-directory behavior of `**/`; the local Ruby `File.fnmatch` test indicates it (producing the matrix above), while the official docs explicitly guarantee the general multi-level `qa/**/*` example. Before any Ruleset is deployed, an authorized isolated test must confirm that GitHub applies `refs/heads/review/**/*` to both single-level and deep branch names and to both include and exclude fields, and that no non-review branch matches. If the server differs from this model, **stop and redesign with exact verified patterns**; do not assume it works. The v0.3 document, and the matrix above, is not proof that GitHub Rulesets have been tested.

**Required additional analysis:**

- **feature, release-candidate, hotfix, release, main:** RS-4A blocks ordinary create/update for non-bypassed actors; RS-4B blocks delete/non-fast-forward. Review branches are excluded from both and governed by RS-2/RS-3.
- **Human normal work:** With the recommended split, a named Human User on RS-4A can create/update ordinary non-review branches, but not delete or force them through that bypass; RS-4B is independently enforced. Main still matches RS-1.
- **Controlled Human exceptions:** only exact named User actor(s) in the minimal Ruleset(s) needed; no broad RepositoryRole admin unless Human accepts it. Any bypass is Ruleset-local. Temporary exceptions and restoration must follow GH-F04.
- **Ruleset layering:** all matching Rulesets aggregate concurrently. An App bypass in RS-2 does not affect RS-4A/RS-4B; a Human bypass in RS-4A does not affect RS-4B. `main` matches RS-1, RS-4A, RS-4B (and any other applicable Ruleset).
- **Preventing Agent bypass:** neither RS-4A nor RS-4B may contain the Agent App Integration. Verify both by read-back (stable Integration ID), verify no unexpected bypass entries, and retain proof with current timestamp. No Administration for the App. 
- **Official basis:** GitHub Docs say a Ruleset can allow certain roles/teams/apps to bypass “the rules in the ruleset”; all matching Rulesets aggregate, with the most restrictive same rule applied. API descriptions for `bypass_mode` are quoted in the GH-F02 correction below. Actual enforcement for every API path and audit behavior is [Unverified] until tested.

#### Harness recommendation, status, and effect

**Harness recommendation: A — strict freeze via the split RS-4A + RS-4B**, with the exact patterns and read-back requirements above. This is the simplest design that denies the Agent all non-review branch writes while ensuring that any Human bypass granted for normal branch creation/update in RS-4A cannot simultaneously bypass RS-4B deletion/non-fast-forward. It requires D-02 to make Human work practical.

- **Human final decision:** **PENDING HUMAN DECISION**
- **Decision effective condition:** Human records option A/B/C/D in §5; if A is selected, the two Rulesets' exact conditions, both rule sets and both bypass lists must be separately authorized, created and read back; D-02 defines Human bypass; no configuration is authorized by this candidate.
- **Effect on later authorization:** Yes. No Ruleset-creation/configuration authorization should rely on this until the selected option and bypass policy are recorded and the exact current Rulesets are verified. Selecting A now is still not authorization to configure anything.

---

### D-02 — Human exception/bypass authority on protected branches

#### Decision question and background

This decision chooses how Human Owner/Admin can make legitimate exceptions to protected branches without giving the Agent the Human identity. GitHub Rulesets offer an **explicit bypass list**, not an “owner is always exempt” assumption. GitHub Docs list repository admins/org/enterprise owners as eligible bypass actors; they must be added. The same documentation says administrators cannot rename/change default branch when force pushes are blocked unless authorized to bypass. The REST schema states that the OrganizationAdmin actor type is not applicable to personal repositories; this repository is owned by a personal user, so any Human exception must use an applicable User/RepositoryRole actor rather than assume an org-owner role affects it.

**GH-F01 correction:** bypass is not rule-selective. v0.1 proposed adding the Human User to one combined RS-4 bypass; that could bypass creation/update/deletion/non-fast-forward together. v0.2 therefore has separate RS-4A (write restrictions) and RS-4B (integrity restrictions); D-02's recommendation follows that split: Human bypass is considered only for RS-4A, not RS-4B. This is about the Human GitHub identity/administrative action, not the Agent GitHub App token. The Agent continues to have only its installation permissions.

#### Options and comparison

| Option | Security | Operability | Maintenance cost | Future extension | Failure scenarios / risks |
|---|---|---|---|---|---|
| **A. Human Owner/Admin is explicitly a bypass actor in designated Rulesets** | Medium; broad if one standing bypass covers many rules. Still no Agent bypass if the App is not listed. | Convenient: normal Human pushes/creations work immediately. | Low; list must be maintained and reviewed. | Easy but risky as more actors/rulesets are added. | Bypass applies to all rules of that Ruleset; an accidental main update becomes possible if main rule includes the actor; broad RepositoryRole admin may include future admins; gives a long-lived exception path. |
| **B. Human cannot bypass; Human must first modify the Ruleset** | **Strongest against accidental main operations**; every exception visibly alters policy. | Slower; emergency work requires rule edit, then edit back. | Higher procedural/maintenance overhead; needs reliable runbook. | Scales poorly for frequent operations. | Human modifies it but forgets to restore; an urgent fix is delayed; edit privileges themselves can be abused by a compromised Human account. |
| **C. Different operations have different authorization levels** | **Tiered:** explicit Human bypass only for routine non-review creation/update via RS-4A; no standing Human bypass for main, deletion/non-fast-forward or review integrity rules. | Balances daily work and protection; split RS-4A/RS-4B makes the boundary real. | Moderate: several Rulesets with different bypass lists must be reviewed. | Best fit for policy expansion by operation/role. | Misclassification of an operation as routine; stale exceptions; an accidental RS-4B bypass would be broad and must be rejected; bypass list review must be systematic. |
| **D. Do not decide now** | Current no-Ruleset state remains; later configuration is blocked. | No immediate disruption. | None now. | Undefined. | Anyone assuming “admin bypass” without a recorded decision gets a false sense of security. |

#### Required analysis

- **Emergency hotfix:** Under C, the named Human User on RS-4A can create/update ordinary non-review branches (feature/hotfix/release-candidate) without touching RS-4B. Deleting or non-fast-forwarding such a branch still needs an explicit exception under GH-F04 and is not routine. For an emergency **main fast-forward update**, see GH-F04: a time-boxed change to `main-protect` may be considered, but RS-4B still independently blocks delete/non-fast-forward, and main's restrictive rule remains the control. A main force push is not offered as a V1 temporary-exception path; it would require also bypassing RS-4B and is not recommended.
- **Accidental main risk:** the strongest default is **no standing Human bypass on `main-protect`**. The Human can still alter the Rule itself. Adding a broad RepositoryRole admin to main bypass would let all admins bypass main, which is a chosen weaker policy and should not be assumed.
- **Ruleset modification risk:** any Human with administration can change/delete Rulesets. This decision cannot remove that power (GH-01). It should reduce routine use of bypass and record any rule changes.
- **Bypass mode semantics (GH-F02):** the official REST schema says `always` is the default and an actor with it can bypass the referred-to Ruleset; `pull_request` permits bypass only on pull requests and is not applicable to DeployKey or tag rulesets; `exempt` means “rules will not be run for that actor and a bypass audit entry will not be created.” The API’s per-Ruleset `bypass_actors` field is the only place a bypass is granted, so it does not cross to another Ruleset. Use `always` only where an explicitly recorded direct-action exception is intended; do not use `pull_request` for direct branch operations; do not use `exempt` where auditability matters.
- **Temporary grants / auto-revoke:** GitHub Rulesets does not provide built-in auto-expiring bypass actors. A temporary exception requires the GH-F04 snapshot/restoration protocol and explicit Human authorization. Automating add/remove would be a separate implementation requiring authorization; until then it is manual and audit-recorded. Do not rely on an automatic expiry that does not exist.
- **Avoid Agent abuse of Human capability:** Agent keeps the separate GitHub App installation token and never receives the Human GitHub login/PAT/OAuth session. Its App identity cannot use a Human User/role bypass unless it is separately listed as Integration. OS/user separation and the separate Human approval key are required. A compromised shared Human session is a risk to be managed separately, not declared impossible.

#### GH-F02 correction — bypass audit is not proven by choosing `always`

**Official statements:**

- `bypass_mode: exempt` → “rules will not be run for that actor and a bypass audit entry will not be created.” This is the explicit no-audit-entry statement. [Official]
- `bypass_mode: pull_request` → the actor can only bypass rules on pull requests; not applicable to DeployKey; only branch rulesets. [Official]
- `bypass_mode: always` (default) → the selected actor can bypass the Ruleset; this describes permission, not a guaranteed, complete or retrievable audit event with named fields. [Official permission + Unverified audit consequence]
- GitHub's Ruleset Rule Insights documentation says the page includes “Actions where someone has bypassed one or more rulesets” and filtering by Ruleset, branch, actor and time. That supports existence of some bypass visibility in the product, but does not establish the exact schema/retention/availability for this personal public repo. [Official page + Unverified applicability]
- I did not find in the official GitHub enterprise audit-log documentation I reviewed a documented per-bypass event with task/commit linkage; the references I saw describe repository_ruleset configuration events and fields such as `ruleset_bypass_actors`. Do not infer a per-bypass event from `always`. [Official docs review]
- The official Rule Suites REST API exposes a result filter including `bypass`; that is another read surface, not proof that every bypass has all desired fields. [Official endpoint docs + Unverified field coverage]

**Do not claim:** “setting `always` proves an audit event; that event is complete; that it names actor, Ruleset, operation, target branch and task/authorization/commit; or that it is retrievable.” The earlier v0.1 statement that `always` yields the normal audit entry is withdrawn.

**Future verification must check, after explicit authorization, at least:**

1. **Who** performed the bypass (authenticated actor/User; app if relevant).
2. **Which Ruleset** (stable ruleset_id/name).
3. **Which operation** (create/update/delete/non-fast-forward) and **which target branch**.
4. **Whether an event is actually produced** for the selected mode/Ruleset/operation.
5. **Whether/how it is retrievable** (UI Rule Insights, audit-log/API endpoint, time range, retention; plan availability).
6. **Whether it can be correlated** to `task_id`, `authorization_id`, and target commit SHA.

Publisher's own append-only audit must separately record authorization ID, task ID, candidate commit/tree, operation, target branch and timestamp; GitHub may not carry these local fields. If any audit criterion cannot be met, do not represent GH-06 as satisfied; disable the bypass route or add a Human-decided compensating control. **No such test was executed in this round.**

#### GH-F04 — temporary Ruleset exception and restoration acceptance

A temporary exception is allowed only on explicit Human authorization with a specific operation, target and time limit. It is not part of ordinary D-02 standing bypass. The following is the minimum acceptance procedure; **all of it is design only and no Ruleset was changed**.

1. **Before any change**, record: `exception_id`, Human authorization/reason, target branch, allowed operation(s), starting time, expected duration/deadline, responsible Human for restoration, and exact Ruleset(s) affected.
2. **Snapshot:** read the complete current Ruleset via authenticated Human/admin GitHub API (`GET /repos/{owner}/{repo}/rulesets/{ruleset_id}`), including `id`, `name`, `target`, `enforcement`, `conditions` (include/exclude), every rule with full parameters (including `update_allows_fetch_and_merge`), and `bypass_actors` (actor_id/type/mode). Record the raw response, timestamp and `updated_at`. Store a canonical pre-state digest (`snapshot_digest = SHA-256` over domain-separated canonicalized snapshot fields; sort semantically unordered arrays) and re-read immediately before applying the change to ensure it is still current. Exclude volatile `updated_at`/`_links` from the semantic digest but retain them as evidence.
3. **Authorize and apply the minimum change:** Human explicitly approves only that Ruleset change. Do not add the App or a broad RepositoryRole admin; prefer an exact Human User. For a main fast-forward exception, adding the exact Human User to `main-protect` bypass may be used only under the GH-F04 record; because bypass applies to all main-protect rules, check that RS-4B still independently blocks deletion/non-fast-forward and not add Human to RS-4B for that purpose. Main force/delete exceptions are not recommended for V1. Any change to shared RS-4A/RS-4B affects every matching non-review branch; do not make it without explicitly stating that breadth.
4. **Perform the authorized operation** only after the change is in effect and confirmed by read-back; do not treat the write as automatically allowed.
5. **Restore:** after the operation (or at the approved deadline) restore the prior Ruleset state (remove the temporary User/bypass, rule or enforcement change). If applying the restore configuration returns success, that return is **not** success evidence.
6. **Verify restoration:** re-read the remote Ruleset via `GET` after the restore. Compare field-by-field against the pre-change snapshot: same `id`, `name`, `target`, `enforcement`, same include/exclude conditions, all rules and parameters semantically equal, and the same bypass actor set. Compute post-restoration semantic digest and require equality with `snapshot_digest`. Do not accept a command exit code, UI appearance, or local file as proof.
7. **Stop/alert:** if the restore fails, a field differs, an extra/missing actor/rule appears, the Ruleset is disabled, or any read is inconclusive → set `RESTORATION_FAILED`; stop all subsequent Publisher token mints/writes; alert the Human; do not claim restoration; require Human remediation/incident review before any next write. Record the raw readback as evidence.
8. **Record** change author/operator, target, reason, start and restore time, outcome, and full before/after semantic comparison. If concurrent change makes the pre-change snapshot stale, abort before applying the exception rather than overwriting someone else's state.
9. **No auto-expiry assumption:** the existing API does not document a timed bypass expiry. A time-based check in Publisher is a local safety rule and does not replace explicit restoration verification.

#### Harness recommendation, status, and effect

**Harness recommendation: C — differentiated operation levels over the split RS-4A/RS-4B architecture**, concretely:

- **`main-protect` (main updates/deletes/force):** no standing Human bypass. Emergency exceptions require an explicit Human rule change under GH-F04 and later verified restoration. Owner authority remains intact through rule administration. Adding Human to main-protect solely for a fast-forward update would also bypass all rules in that Ruleset for that actor; RS-4B still blocks deletion/non-fast-forward unless separately altered, which V1 does not recommend.
- **`review-agent-publish`:** recommended explicit exact Human Owner `User` bypass for Human review-branch creation/update (otherwise Human is governed like any non-bypassed actor there); never add Agent permissions beyond its explicit RS-2 Integration entry.
- **`review-integrity` (review delete/force):** no standing Human bypass; use a separate GH-F04 temporary exception if needed.
- **`outside-review-write` (RS-4A):** add exactly the Human Owner User actor as an explicit bypass for normal Human feature/hotfix/release-candidate create/update. Do not add the Agent App.
- **`outside-review-integrity` (RS-4B):** **no Human bypass and no Agent bypass.** Human cannot delete or non-fast-forward via the RS-4A bypass.
- **`tags-protect`:** prefer no standing bypass; explicit Human exception under GH-F04.
- **All bypass entries:** minimal set; exact User where approved; no Agent Integration in RS-4A/RS-4B or other bypass not intended; verify by read-back and periodically re-review the bypass list. Mode `always` does not prove an audit event—see GH-F02 verification.

- **Human final decision:** **PENDING HUMAN DECISION**
- **Decision effective condition:** Human selects option and exact actor type(s); D-01 coverage and actual Ruleset config separately authorized; read-back proves all bypass lists; any temporary exception must satisfy GH-F04.
- **Effect on later authorization:** Yes. The actual bypass lists must match the recorded decision before any write authorization. It does not grant access to the Agent.

---

### D-03 — Is Candidate Approval required by default?

#### Decision question and background

Task Authorization approves a bounded task **before** the Agent generates candidate content. Candidate Approval means the Human sees the actual candidate (commit SHA, tree SHA, diff digest, changed paths, operations) and signs approval binding those exact values. Under GH-ARCH-02's current default, Candidate Approval is required unless an explicitly eligible low-risk Task-only mode is enabled.

This decision asks for the **default** approval requirement. It is separate from whether a Task-only exception is enabled now (D-04).

#### Options and comparison

| Option | Security | Operability | Maintenance cost | Future extension | Failure scenarios / risks |
|---|---|---|---|---|---|
| **A. Every task requires Human Candidate Approval** | **Highest:** Human reviews actual diff/file list for every candidate, so no unreviewed content gain | More Human review time; one commit per branch still limited; throughput lower | Simplest V1 policy; no risk classifier needed | May be slower with parallel Agents; can later consider tiered options | Review fatigue/rubber-stamping; compromised approval UI; if UI cannot show real content there is no valid Candidate Approval |
| **B. Only strictly defined low-risk tasks may be Task-only** | Lower for those tasks: human approves policy/class not final contents | Less review for documentation-like changes | Requires validated classifier, deny rules, Publisher enforcement, reassessment | Extends cautiously after D-04 evidence | Risk classification can be gamed; path/Unicode tricks; a missed high-risk file becomes unreviewed; depends on robust D-05 enforcement |
| **C. Different tiers by task type, path and risk** | Can match risk reasonably if D-05 implemented accurately | Best throughput potential | Most complex: tier definitions, exceptions, auditing, regular review | Flexible for many use cases/Agents | Tier misclassification, policy drift, gaming low-risk tier, more test matrix needed; not suitable to improvise in V1 |
| **D. Do not decide now** | No clear approval default; cannot implement an approval flow | Blocks Authorization/Publisher design | None yet | Unknown | If deployment starts without a default, it may omit Candidate Approval, violating the proposed safety model |

#### Required analysis

- **Must Human view actual diff?** Under option A yes: every Candidate Approval must show actual candidate paths, operations, mode/size info and diff/content, and the signed digest must bind the exact candidate commit and tree. It must not be a summary supplied by the Agent. A low-risk Task-only exception (if ever enabled via D-04) is the only stated case where actual candidate content was not individually reviewed.
- **Low-risk definition / high-risk values:** any task-only class must be a strict set defined through D-05 and the Publisher's own rules; paths with `.github/**`, credentials/secrets, dependency manifests, infrastructure, executable/mode changes, deletion/rename, binary, symlink/submodule, or out-of-allowlist content require Candidate Approval or prohibition. For V1 with option A, all such tasks still require Candidate Approval; some are prohibited entirely by D-05.
- **Prevent Agent pretending low risk:** if B/C were ever chosen, the classification must be computed by Publisher from the actual validated Tree and perhaps Human-defined exact path rules, not from Agent labels. The Agent cannot choose `task_only`. For V1 A there is no such bypass.
- **Future parallel Agents:** A will cause more approval interactions; a later evidence-based decision can revisit C/B. This does not justify weakening V1 now.
- **Task Authorization ≠ Candidate Approval:** Task Authorization is the pre-generation envelope; Candidate Approval is the Human signature over the exact generated commit/tree/diff. The former must not be represented as review of final content, and the latter cannot expand the former.
- **Relationship to D-04 and D-05 (GH-F06):** D-03 decides only whether Candidate Approval is the default requirement. A D-05 class definition or later eligibility cannot waive that requirement: under D-03-A every candidate, including a Class 1 candidate, still needs Candidate Approval. D-03 does not enable Task-only (D-04) or approve any file class (D-05).

#### Harness recommendation, status, and effect

**Harness recommendation: A for V1 — all tasks require Human Candidate Approval.** This is the simplest defensible V1 rule and matches the narrow-permissions-first principle. It is a recommendation only; future adoption of B/C would require a new Human decision and evidence.

- **Human final decision:** **PENDING HUMAN DECISION**
- **Decision effective condition:** Human records the choice; if A, Publisher implementation must require Candidate Approval before every write; D-05 defines the path classification, and D-04 cannot enable Task-only unless D-03 is changed accordingly.
- **Effect on later authorization:** Yes. It selects the required approval flow and its validation evidence. It does not authorize implementation or any write.

---

### D-04 — Should Task-only Low-risk Mode be enabled in V1?

#### Decision question and background

Task-only Low-risk Mode would allow a publication based on Task Authorization plus Publisher validation **without** a separate Human signature over the exact candidate. GH-ARCH-02 currently recommends not enabling it in V1. If ever enabled, it requires strict path/operation/size definitions (D-05) and independent Publisher validation.

#### Options and comparison

| Option | Security | Operability | Maintenance cost | Future extension | Failure scenarios / risks |
|---|---|---|---|---|---|
| **A. V1 completely disables Task-only** | **Highest for V1**; every candidate is Human-reviewed | Every publication needs a Candidate Approval; slower | Lowest: no classifier/Task-only exception path in V1 | Simple; may revisit later via new decision | Human review bottleneck; review fatigue may reduce quality if volume grows |
| **B. V1 allows a limited strict allowlist** | Lower by design; safe only with precise path/mode/size rules and Publisher recalculation | Faster for small doc changes | High: maintain allowlist, deny rules, test classifier, review evidence | Could expand after validation | Agent/gaming of "low risk"; hidden files, Unicode/case tricks; accidental config/CI access; a bad approval policy spreads unreviewed content |
| **C. First complete Candidate Approval implementation and validation, then evaluate later** | No unreviewed V1 content; preserves option for evidence-based reconsideration | V1 is slower but safe; decision can be scheduled | Sequential: first build/validate mandatory approval, then evaluate Task-only with data | Good evidence-driven path; requires later decision | Delay may encourage workarounds; without explicit review date, could linger indefinitely |
| **D. Other supported option** | Depends on design | Depends | Depends | Depends | Must be separately documented; cannot be implicit |

#### If Task-only were enabled (not recommended now)

Any later option B must be a separately signed decision and at minimum:

- **Paths:** only an explicit narrow whitelist of ordinary documentation/text paths from D-05; never broad prefixes or Agent-supplied globs; no `.github/**`, auth/secret/key files, dependency manifests/lockfiles, infra/deploy files, binaries, symlinks or submodules, executable modes, deletions/renames.
- **Operations/modes:** only add/modify of regular 100644 UTF-8 text blobs; no delete/rename, no executable-bit/type/mode change; per-file and total limits (for illustration, a future policy could set 5 files, 64 KiB/file, 256 KiB total).
- **Who approves whitelist and changes:** only the Human Owner via a new version of D-05 (not Harness, not Agent). The Publisher's configuration must be protected; an Agent cannot change its own classification.
- **Publisher validation:** independently read the actual Git Tree, validate hash/type/mode/path/size and D-05 class; never trust an Agent's "low risk" claim. It must still enforce all GH-ARCH-01 and Ruleset constraints.
- **Boundaries:** candidate contents not individually Human-reviewed must never be described as Candidate Approval; Task Authorization alone does not imply review of content.
- **Testing and effectiveness:** only after implementation and evidence; enabling requires separate Human authorization and an updated record.
- **Relationship to D-03 and D-05 (GH-F06):** D-04 only decides whether V1 has a Task-only Low-risk Mode. Passing D-04 technical validation does not automatically change D-03 or D-05. Even if a future D-05 decision allows Class 1 or Class 2, that does not enable Task-only; any D-03/D-04/D-05 change requires a new Human decision record. Task-only cannot be enabled by changing Publisher configuration, Agent parameters or file labels.

#### Harness recommendation, status, and effect

**Harness recommendation: C — do not enable Task-only in V1; first complete Candidate Approval implementation and validation, then evaluate separately.** This has the same V1 effect as A (no Task-only) but makes a deliberate later evidence gate explicit. If Human prefers a simpler closed-ended V1, A is a consistent alternative; option B is not recommended for V1.

- **Human final decision:** **PENDING HUMAN DECISION**
- **Decision effective condition:** Human records the choice. If D-03 is A, Task-only cannot be enabled (direct conflict); if later B is selected, D-03 and D-05 must first be amended and the matching tests pass.
- **Effect on later authorization:** Yes. It controls whether any unreviewed-candidate path exists; no implementation/review test is authorized by this record.

---

### D-05 — V1 Agent file-modification whitelist and risk classification

#### Decision question and background

GH-03 limits the Agent to specified `review/**` branches, but branch scope alone does not define which file/content types may be worked on. D-05 decides which file categories may enter the V1 task-application and publishing workflow and defines their boundaries. It does not itself grant a Task Authorization, Candidate Approval, candidate-generation permission, or Publisher write permission.

**D-05 is PENDING HUMAN DECISION.** The candidate classes below are Harness proposals for a future Human decision, not a final whitelist, an approval, or an authorization. No Agent may self-classify.

#### GH-F06 — D-05 is PENDING: the current authorization state

Until the Human explicitly selects and records a D-05 decision, this is the only operative authorization state:

| Category | Class definition exists? | May enter the V1 task-application workflow? | Candidate generation authorized? | Publisher write authorized? |
|---|---|---|---|---|
| **Class 1 — ordinary documentation** | Yes, as a candidate definition only | **No** — a definition is not eligibility; no D-05 selection exists | **No** | **No** |
| **Class 2 — higher-risk source/config/etc.** | Yes, as a candidate definition only | **No — default deny** | **No** | **No** |
| **Prohibited (Class 3)** | Yes, as a prohibition only | **Excluded from the ordinary V1 task-authorization and publishing workflow** | **No** | **No — ordinary Task Authorization and Candidate Approval cannot override the boundary; any change requires a separate formal architecture decision** |

- Class 1 does **not** become eligible or authorized because it is low-risk. Its definition is not a pre-approval and grants no active "may request" status.
- Class 2 is **default denied** until a valid D-05 decision expressly permits it.
- Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow. Any change to this boundary requires a separate formal architecture decision; ordinary Task Authorization and Candidate Approval cannot override it. The Agent, Harness and Publisher must not self-exempt. A future formal architecture decision that changes the boundary would not by itself grant any Task Authorization or publication authorization.
- The Agent's existing `Contents: Read and write` installation permission, or any other existing permission, is a technical capability only. It **must not** be interpreted as a D-05 file-category approval, a Task Authorization, or Candidate Approval.
- Harness, the Agent and Publisher must not infer that the Human approved any class. Missing, unresolved, stale or ambiguous D-05 state means deny; no category is approved by default or by silence.

#### Candidate file categories — definitions only, not current permission

The four distinct questions are: (1) is the file category merely defined; (2) may a task request be submitted for it; (3) may the Agent generate a candidate; and (4) may Publisher write it. Only after a valid Human D-05 decision may the conditional pathway below apply. Even then, “may request” is not a Task Authorization and “may generate” is not publication permission.

| Category | Candidate content / path examples | Candidate operation limits | Conditional pathway — only if a valid D-05 decision permits the class; current status is NOT AUTHORIZED |
|---|---|---|---|
| **Class 1 — ordinary documentation** | Markdown docs; ordinary plain-text documentation; documentation records such as `README.md` / `PROJECT_STATE.md` | Add/modify only; regular `100644` UTF-8 text blobs; within the exact Human-approved path allowlist; no deletion, rename or mode change; exclude sensitive names | Eligible to submit a task request; a separate Human Task Authorization is required before candidate generation; Publisher write requires Task Authorization + Candidate Approval under D-03-A and all Publisher checks. No Task-only. Class 1 never skips Candidate Approval. Low risk grants no automatic permission. |
| **Class 2 — higher-risk source/config/etc.** | Source code; test source and test data; ordinary configuration files; dependency manifests and lockfiles; non-executable scripts | Only with task-specific scope; always separate Candidate Approval; never Task-only; no executable bit or mode/type change; no binary/large content; no secrets | Default deny. Only if D-05 is validly recorded and expressly permits Class 2: requires Human Task Authorization naming the specific task, repository, branch, file range and operation type(s), plus a separate Candidate Approval that binds the actual candidate commit SHA, tree SHA, diff digest, changed paths and operation types. Publisher independently verifies all of it. |
| **Prohibited (Class 3)** | `.github/**` (including workflows/actions); environment, credential, token, private-key and authentication material; **Publisher's own policy, authorization and security configuration; GitHub App private key and Human approval signing key**; infrastructure, deployment or security-boundary configuration; binary/non-UTF-8 files; symlink `120000`; submodule/gitlink `160000`; unapproved executable files or mode/type changes; unknown mode/type; and other v0.3 prohibited categories | No publication under any ordinary V1 task authorization | **Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow.** Ordinary Task Authorization and Candidate Approval cannot override it; the Agent, Harness and Publisher must not self-exempt. Any change to this boundary requires a separate formal architecture decision, and such a decision would not by itself grant any Task Authorization or publication authorization. |

The prohibition list restates and makes explicit the v0.3 prohibited scope; it is not a new exception and no category is removed from it.

#### Class 2 — layered authorization constraints (GH-F06)

Even if a future Human D-05 decision allows Class 2, all of the following apply:

1. **D-05 pending:** all Class 2 Publisher writes are **denied**.
2. **Task-specific authorization:** Human Task Authorization is required for the specific task, repository, branch, file/path scope and operation type(s). A generic "source code" or repository-wide approval does not satisfy this requirement.
3. **Separate Candidate Approval:** Candidate Approval must be obtained separately from Task Authorization.
4. **Exact binding:** Candidate Approval must bind the actual candidate **commit SHA, tree SHA, diff digest, changed paths and operation types**.
5. **No mutual expansion:** Task Authorization cannot enlarge the scope of Candidate Approval, and Candidate Approval cannot enlarge the scope of Task Authorization. Both must cover the same repository, branch, task/path range and operations; a mismatch fails closed.
6. **No Agent downgrade:** the Agent cannot declare Class 2 to be Class 1 or otherwise self-downgrade, relabel or reclassify a file.
7. **Independent Publisher verification:** Publisher must independently verify the actual Git Tree, file paths, object type, mode, content and operation type; it must not trust an Agent-supplied classification label.
8. **Whole-candidate fail closed:** any file or operation outside the approved boundaries, any undisclosed extra file, or any unverifiable object causes the **entire candidate publication to fail closed**; there is no partial publication.

Class 2 is not an implemented V1 feature. Allowing Class 2 in a future D-05 decision is a possibility and the Harness recommendation, not an established capability, outcome, or current authorization.

#### D-03 / D-04 / D-05 approval relationship (GH-F06)

| Decision | What it decides | What it does not decide |
|---|---|---|
| **D-03** | whether Candidate Approval is required by default | does not select file categories, grant Task Authorization, or enable Task-only |
| **D-04** | whether V1 has a Task-only Low-risk Mode | does not approve a file class and does not waive Candidate Approval where D-03 requires it |
| **D-05** | which file categories may enter the V1 task-application and publishing workflow | does not grant a particular Task Authorization, candidate-generation permission or Publisher write permission; does not select D-03 or D-04 |

The Harness recommendations remain **D-03 A — every task requires Human Candidate Approval; D-04 C — no Task-only in V1, and evaluate only after Candidate Approval implementation and validation; D-05 A — a strict, explicit, protected file whitelist**; all are **PENDING HUMAN DECISION**, not adopted.

1. Passing D-04 technical validation does **not** automatically change D-03 or D-05.
2. Any future change to D-03, D-04 or D-05 requires a new Human decision record.
3. Task-only cannot be enabled by editing a Publisher configuration, an Agent parameter or a file label.
4. Class 2, even if future Human policy allows it, does not mean Task-only is allowed.
5. Class 1, even if future Human policy allows it, does not mean it may skip Candidate Approval.

#### Prohibited boundary is not waivable by ordinary approval

- Candidate Approval **cannot** override Prohibited.
- Human ordinary task approval **cannot** override Prohibited.
- Harness, the Agent and Publisher must not self-exempt from Prohibited or bypass it through renaming, path encoding, Unicode variation, case variation, file-type change, or splitting a change across commits; attempts fail closed.
- If a Prohibited change is genuinely needed, a separate formal architecture decision is required to reconsider and change the boundary first; a normal D-05 Task Authorization cannot permit it. Such a formal decision would not by itself grant Task Authorization or publication authorization.
- No D-05 option in this candidate can create an implicit exception to Prohibited.

#### GH-F03 correction — the actual whitelist must be exact, versioned, Human-chosen, and Publisher-owned

The examples below are **illustrative only**. A string such as `docs/**/*.md` in this candidate is not an approved whitelist and must not become a Publisher wildcard merely because it is shown here. The Human must separately select the exact paths and values; an Agent may not classify its own path or modify any policy.

Candidate policy record (this is a proposed data structure, **not implemented**; empty values mean nothing is allowed yet):

```json
{
  "policy_version": "PENDING-HUMAN-DECISION",
  "policy_id": "PENDING-HUMAN-DECISION",
  "allowed_exact_paths": [],
  "allowed_new_exact_paths": [],
  "allowed_prefixes": [],
  "allowed_operations": [],
  "allowed_git_modes": ["100644"],
  "allowed_object_types": ["blob"],
  "per_file_size_limit": null,
  "total_size_limit": null,
  "max_changed_files": null,
  "prohibited_patterns": [],
  "policy_digest": null
}
```

Minimum policy fields and requirements:

- `policy_version` / `policy_id`: immutable version identifier chosen by the Human; no silent edits.
- `allowed_exact_paths`: exact normalized relative path list for **modification of already-existing files** when `allowed_operations` explicitly includes `modify_existing`. It is not a permission to create a file. Empty means deny.
- `allowed_new_exact_paths`: separate exact normalized path list for **creation of new files** only; no prefix and no wildcard. A new file must be listed here (empty means no creation), must satisfy the applicable class policy, and must be expressly within the Human Task Authorization and Candidate Approval for that task. Membership alone is not authorization.
- `allowed_prefixes`: optional Human-chosen prefix-level authorization for modification of **already-existing files only**; it never authorizes creation of a new file. Prefixes must use component-boundary matching after the approved normalization and may not be bare string prefixes or Agent-supplied wildcards. Empty means deny. A directory prefix is not permission to submit any new file under it.
- `allowed_operations`: distinct operations must each be explicitly allowed; the candidate operation names are `modify_existing`, `create_new`, `delete`, `rename`, `change_mode`, and `change_object_type`. One allowed operation does not imply another; an unlisted or unrecognized operation fails closed. All operation permissions remain subject to the applicable Class 1/Class 2/Prohibited boundary.
- `allowed_git_modes`: allowed modes, e.g. `100644`; it allows no change of mode by itself and cannot be inherited by a prefix.
- `allowed_object_types`: allowed types, e.g. `blob`; it allows no change of type by itself and types outside the list are denied.
- `per_file_size_limit`, `total_size_limit`, `max_changed_files`: explicit numeric or null (null = no approval / fail closed) limits; Human supplies values.
- `prohibited_patterns`: sensitive/high-risk path patterns that override any allow; Human-defined.
- `policy_digest`: SHA-256 over the domain-separated canonical policy covering the fields above, excluding the digest field itself; Publisher verifies it.

Publisher must maintain its own protected policy copy inside the dedicated Publisher account, check that version/digest and content match a Human-authorized policy, and refuse any write if the policy is missing, malformed, stale, or unclear. **Any path, pattern, object type, mode or operation not explicitly allowed fails closed.** The Publisher records the policy version/digest with the decision; no Agent-provided list, label, or “low risk” claim is authoritative. Any change to whitelist values requires a new Human decision/version, not an Agent or Harness edit.

#### GH-F08 — `allowed_prefixes` and operation-specific path authorization boundary

`allowed_prefixes` is an optional prefix-level **existing-file modification** scope, not permission to create, delete or rename a path or to change a Git object type or mode. The following rules apply together with the existing D-05/Publisher checks:

- **Existing-file modification only.** A path under a Human-approved `allowed_prefixes` entry is eligible for modification only if the file already exists in the actual Git Tree being reviewed and the policy explicitly permits `modify_existing` there. Prefix matching occurs after the approved normalization, at component boundaries, and is not a glob or bare substring. A directory prefix never authorizes an arbitrary new child path.
- **New files need a separate exact list.** Creating a new file requires the exact normalized path to be in `allowed_new_exact_paths`; an empty list means no creation. The path must also be expressly within the Human Task Authorization for the task and in the separate Candidate Approval that binds the candidate. A prefix, an existing file's authorization, a class-level statement, an Agent label or an implied “add” operation cannot substitute for that explicit path authority.
- **Deletion and rename are not implied.** Deletion requires specific explicit Human-approved operation/path authorization; a rename requires explicit authorization of both source and destination paths and the paired operation. Neither is permitted merely because the file is under an allowed prefix, in `allowed_exact_paths`, or in `allowed_new_exact_paths`; current candidate class rules remain unchanged and any unlisted delete/rename fails closed.
- **Git type and mode changes are separate operations.** A change from a blob to another object type, or any mode change (for example `100644` to `100755`), is a `change_object_type`/`change_mode` operation requiring explicit Human approval, Task Authorization and Candidate Approval in addition to normal checks. It is never inferred from path membership or an allowed prefix. Symlinks, submodules/gitlinks, executable mode and unknown object types remain subject to the unchanged Class 3 / Prohibited boundary.
- **Normalization, case and Unicode.** Authorization uses only the fixed, Human-approved path normalization recorded with the policy. Unicode normalization variants and case variants are not automatically equivalent to an authorized path and do not inherit permission; if two distinct paths collide after canonicalization, the matching is ambiguous and must fail closed. Directory separators, `.`/`..`, absolute paths, empty segments, trailing separators, invalid encodings and other path-prefix ambiguities are rejected as before.
- **No operation reclassification or expansion.** Agent, Harness and Publisher must derive the actual operation from the real Git Tree/diff (for example, a path that was absent and is now present is creation, not modification) and must not relabel it to fit an allowed prefix. None may expand a path, prefix, operation, object type or mode; an unlisted or unrecognized operation fails closed. Publisher uses its protected policy and independently validates every changed object.
- **Class boundaries remain unchanged.** This clarification does not make any path or operation authorized while D-05 is PENDING and does not weaken Class 1, Class 2 or Prohibited. If a precise normalization, operation-name or new-path authorization is not explicitly selected and recorded by the Human, it remains **PENDING HUMAN DECISION** and fails closed.

Illustrative examples for classification (not authorization and not an exhaustive encoded whitelist):

- **Class 1:** `docs/**/*.md`, top-level `README.md`/`PROJECT_STATE.md` and ordinary `.txt`/`.rst` docs **only if** the exact Human-approved path policy includes them; no sensitive-name match, no external links executed.
- **Class 2:** `.py`, `.js`, `.ts`, `.go`, `.rs`, `.sh` source text as non-executable `100644`; tests/tests data; `.json`/`.yaml`/`.toml`/`.ini` config; `requirements*.txt`, `package.json`, lockfiles. Requires the higher per-task approval path and Candidate Approval; not task-only.
- **Class 3 / Prohibited:** `.github/**` and any workflow path; `.env*`, `*.pem`, `*.key`, SSH keys, token/credential/secret files; Publisher policy/authorization/security configuration and GitHub App/Human approval private-key material; `terraform/**`, Kubernetes/IaC/deploy and security-boundary configs; Docker/deployment manifests; binaries; symlinks/submodules/gitlinks; executable-bit or mode/type changes; any unknown mode/type.

#### Required analyses

- **Markdown / plain text docs:** remains a Class 1 definition only until D-05 is decided. Under a future D-05 selection, ordinary UTF-8 text mode `100644` is subject to Task Authorization and Candidate Approval under D-03-A; a path must be exact and normalized.
- **Project state record:** documentation but sensitive to false project-status claims; no current permission. If Class 1 is later allowed, still requires Task Authorization and Candidate Approval; no automatic Task-only without an explicit D-04 decision.
- **Tests and source:** executable in future/CI; elevate to Class 2, not the documentation class; if ever allowed, require task-specific Human Task Authorization, Candidate Approval and explicit file/operation scope.
- **Configs / dependency manifests / lockfiles:** can alter build, package resolution, or runtime behavior; Class 2; if ever allowed, separate task-specific approval and Candidate Approval; no Task-only.
- **GitHub Actions / `.github/**`:** Prohibited in V1; also the App lacks Workflows permission. Do not rely on that absence alone; policy denies.
- **Scripts / executables:** script text is Class 2 (non-executable); unapproved executable files or executable-bit/mode/type changes are Prohibited in V1; an ordinary D-05 task authorization cannot allow them, only a formal architecture change decision could revisit that boundary.
- **Env / credentials / keys:** Prohibited; should never be a candidate. Any content-bearing secret-like file must be rejected before review. This includes the Publisher's own policy/auth/security material, the GitHub App private key and the Human approval signing key.
- **Infrastructure/deployment:** Prohibited in V1; high impact and out of the current documentation-oriented scope.
- **Binary/non-text:** Prohibited (including large objects); suspicious encoding should be rejected.
- **symlink/submodule/gitlink:** Prohibited regardless of path; Git Tree verifier rejects modes `120000`/`160000` before approval.
- **Path rule:** only an exact Human-defined normalized relative path or narrow prefix with component boundary; reject `..`, absolute paths, empty segments, casefold/NFC collisions, unknown modes/types, path-prefix confusion. Path normalization must handle Unicode normalization, case, directory separators, rename/delete paths and object type/mode before classification. The Agent cannot supply its own allowlist or declare a path class.
- **Who approves whitelist and changes:** only the Human Owner through a new, dated/hash-versioned D-05 record; material changes require a new Human decision; not delegated to Harness or Agent.
- **Publisher verification:** compare actual recursive Git Tree type/mode/path/size/hash against the Publisher-owned D-05 class and signed task; no Agent “low risk” flag; independently validates every changed object.

#### GH-F06 — Publisher enforcement constraints (design requirements; not implemented)

These constraints are candidate design requirements, not evidence of an implemented Publisher:

- Use only a **versioned file policy explicitly approved in the Human decision record**; Publisher holds its own protected policy copy and does not accept a replacement policy from the Agent.
- The Agent has no ability to modify the policy, whitelist, classification rules or authorization state.
- Publisher independently computes the classification from the actual Git Tree; it must not trust an Agent-reported path class, low-risk label, or self-downgrade.
- Validation must cover path normalization, Unicode normalization, case and directory-separator handling, rename/delete paths, Git object type and mode, content/object integrity and operation type.
- Any unrecognised, unclassifiable, non-whitelisted, prohibited or incompletely verified object is rejected.
- Audit records must include the classification result, policy version, Task Authorization ID, Candidate Approval ID, and commit/tree/diff digests.
- The entire candidate operation must pass all checks atomically; partial checks never trigger partial publication. Any failure means no publication.

#### Options (D-05 as a decision)

**None of these options becomes effective through this candidate.** They are choices for a future Human decision; selecting any option would still require the separately governed Task Authorization and Candidate Approval flows.

| Option | Security / operability | Maintenance | Future |
|---|---|---|---|
| **A. Adopt the recommended three-class structure (Harness recommendation only)** | Conditional Class 1 request path; Class 2 only with task-specific authorization plus separate Candidate Approval; Prohibited excluded from the ordinary V1 task-authorization and publishing workflow | Requires exact list maintenance and Publisher class enforcement | Extensible by explicit Human amendment only |
| **B. Allow only documentation paths (Class 1) in V1; defer classes 2 temporarily** | Narrowest; source/test/config all unavailable | Simple; low maintenance | Later expansion by amendment; may limit needed tasks |
| **C. Broader custom whitelist after Human analysis** | Depends on the exact list; must explicitly address high-risk categories and cannot override Prohibited | Potentially complex; needs its own review | Flexible but higher misclassification risk |
| **D. Do not decide now** | No file-scope policy; no approved write can proceed | Blocks Publisher configuration | Undefined |

#### Harness recommendation, status, and effect

**Harness recommendation: A — if the Human later selects it, adopt the three-class structure: Class 1 conditionally requestable only after that selection; Class 2 only with task-specific Human Task Authorization and separate Candidate Approval; Prohibited excluded from the ordinary V1 task-authorization and publishing workflow, with any boundary change requiring a separate formal architecture decision and ordinary approvals unable to override it.** This is a recommendation only. Under the recommended D-03-A, Class 1 and Class 2 require Candidate Approval; D-04-C means no Task-only in V1. All actual paths remain subject to a later explicitly approved exact whitelist; this record does not itself authorize any file modification, task request, candidate generation or Publisher write.

- **Human final decision:** **PENDING HUMAN DECISION**
- **Decision effective condition:** Human records a dated D-05 choice, classes/paths/policy and the D-03/D-04 relationship; Publisher policy version is later implemented under separate authorization and verified. Selecting a D-05 option would not itself be Task Authorization or Candidate Approval.
- **Effect on later authorization:** Yes. Publisher must not process a path that is not in the Human-selected class policy; a later Agent request cannot expand it. Until D-05 is recorded, no class is admitted to the V1 workflow.

---

## 4. Decision dependencies and conflicts

```text
D-05 (file/risk classes) ──informs──► D-03 (Candidate Approval default)
        │                                    │
        │                                    └─ constrains ─► D-04 (Task-only enablement)
        │
        ├─ influences D-01 (which non-review branches?) and D-02 (bypass exceptions)
        ▼
D-01 (Ruleset coverage) ◄──interacts──► D-02 (Human exception policy)
        │
        └─ both must be fixed before any Ruleset-config authorization
```

- **D-01 and D-02 must be considered together.** D-01 sets which branches are controlled; D-02 sets whether a Human can act on them. Under D-01-A with D-02-B, Human normal branch work would require a rule change every time. Under D-01-A with D-02-C, an explicit Human User bypass is allowed only for routine creation/update on **RS-4A** (and, if approved, review creation/update via RS-2). The separately matching RS-4B still blocks deletion/non-fast-forward; a bypass in RS-4A cannot cross to RS-4B. Main still matches RS-1.
- **D-05 qualifies D-03 and D-04 but does not override them (GH-F06).** D-05 determines which file categories may enter the V1 task-application and publishing workflow; D-03 determines whether Candidate Approval is the default requirement; D-04 determines whether V1 has a Task-only Low-risk Mode. Until a valid D-05 decision is recorded, no class is admitted to the workflow. If D-05 later allows Class 1 or Class 2, D-03-A still requires Candidate Approval and D-04-C still allows no Task-only. Passing D-04 technical validation does not change D-03 or D-05. Any change to D-03, D-04 or D-05 requires a new Human decision record; a config, Agent parameter or file label cannot enable Task-only. D-05 candidate policy fields are a data structure only; no values or implementation are adopted.
- **D-01 covers both halves of the split.** Selecting the coverage without both RS-4A and RS-4B, or adding an actor to both halves, is inconsistent with the GH-F01 correction. RS-4A and RS-4B must have identical branch conditions, be verified together, and retain separate bypass lists.
- **D-03 constrains D-04.** D-03-A (all tasks need Candidate Approval) is logically incompatible with D-04-B (a Task-only mode in V1). If Human wants D-04-B, D-03 must not be A; D-04 must specify which D-03 option applies.
- **D-04 may remain pending only with no Task-only mode.** For V1, D-03-A + D-04-C means no Task-only. D-04 may be revisited only by a new record after Candidate Approval validation. It is not an implicit effect of D-03.
- **D-01-B or D-01-C are not automatically compliant with GH-03.** They need an additional enforceable rule covering all non-review branches (effectively equivalent to A) or they leave the App able to write unlisted branches. Do not select them without resolving that conflict.
- **Decision order for any later implementation:** (1) D-05 file/risk policy; (2) D-01 coverage and D-02 exception policy; (3) D-03 default; (4) D-04 only if Task-only is intended. D-01/D-02/D-03/D-05 must be recorded before any corresponding implementation authorization. D-04 may remain `PENDING HUMAN DECISION` only while Task-only is disabled; D-01/D-02/D-05 cannot be considered ready for Rule/Publisher configuration if still pending.
- **No class while D-05 is PENDING:** a category definition is not eligibility. Class 1 receives no automatic request or write permission, Class 2 is default-denied, and Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow. See D-05 GH-F06 for the state table and enforcement requirements.

## 5. Decision matrix and Human final decision record

**All Human decision fields are initialized to `PENDING HUMAN DECISION`. Nothing in this table is a Human selection.**

| ID | Decision | Options (short) | Harness recommendation | Human final decision | Blocks if pending |
|---|---|---|---|---|---:|
| **D-01** | RS-4A/RS-4B coverage | A strict all non-review (split); B main+listed; C other precise; D defer | **A** | **PENDING HUMAN DECISION** | Ruleset configuration / GH-03 proof |
| **D-02** | Human exception authority | A explicit bypass; B modify rule only; C operation-tiered; D defer | **C** (RS-4A User only, not RS-4B) | **PENDING HUMAN DECISION** | Ruleset bypass configuration |
| **D-03** | Candidate Approval default | A all candidate; B low-risk only Task-only; C risk-tiered; D defer | **A for V1** | **PENDING HUMAN DECISION** | Approval/Publisher design |
| **D-04** | V1 Task-only mode | A disabled; B limited whitelist; C validate Candidate then evaluate; D other | **C** (no Task-only in V1) | **PENDING HUMAN DECISION** | Enabling Task-only; conflicts with D-03-A |
| **D-05** | V1 file whitelist/classes | A three classes; B docs-only V1; C custom; D defer | **A — Class 1 conditionally requestable only after a recorded D-05 selection** | **PENDING HUMAN DECISION** | All category eligibility and Publisher path policy; no class eligible now |

### 5.1 Human selection fields (to be completed only by Human)

```
D-01: [ ] A  [ ] B  [ ] C  [ ] D        Status: PENDING HUMAN DECISION
D-02: [ ] A  [ ] B  [ ] C  [ ] D        Status: PENDING HUMAN DECISION
D-03: [ ] A  [ ] B  [ ] C  [ ] D        Status: PENDING HUMAN DECISION
D-04: [ ] A  [ ] B  [ ] C  [ ] D        Status: PENDING HUMAN DECISION
D-05: [ ] A  [ ] B  [ ] C  [ ] D        Status: PENDING HUMAN DECISION

Human Identity / authority record: __________________________________
Decision date: _____________________________________________________
Signature / approval record (separate from this candidate): ________
Conditions / reasons: ______________________________________________
```

No signature, identity, date, or selection has been filled. A Harness-agent note, a task ID, or a commit author field cannot fill these fields. The eventual Human decision is to be captured in a separate Human-controlled record/channel; this candidate may not be promoted by Harness.

## 6. Recommended V1 configuration combination and effectiveness

**This is a recommendation for Human consideration, not a decision.**

| Area | Harness recommendation | Status |
|---|---|---:|
| D-01 | Option A: **RS-4A + RS-4B** both cover all branches except `refs/heads/review/**/*`; RS-4A creation/update, RS-4B deletion/non-fast-forward; no Agent App bypass | **PENDING HUMAN DECISION** |
| D-02 | Option C: no standing main bypass; exact Human Owner User in **RS-4A only** and (if approved) RS-2; **no Human bypass in RS-4B**, RS-3 or RS-1; no Agent bypass; temporary exceptions per GH-F04 | **PENDING HUMAN DECISION** |
| D-03 | Option A for V1: all tasks require Candidate Approval | **PENDING HUMAN DECISION** |
| D-04 | Option C: no Task-only in V1 until Candidate Approval implementation and validation, then evaluate separately | **PENDING HUMAN DECISION** |
| D-05 | Option A (not selected): if Human later records it, only Class 1 ordinary docs may enter the request path, still subject to Task Authorization and Candidate Approval; Class 2 would need task-specific authorization and separate Candidate Approval, never Task-only; Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow. While D-05 is PENDING no class is authorized. The exact whitelist and policy values still must be chosen and versioned under GH-F03 (examples are not the policy). | **PENDING HUMAN DECISION** |

A valid Human decision needs at least: Human identity/authority record, selected option per D-ID, date, any conditions, and acknowledgment of residual risks. **No decision is effective merely because this candidate exists.** If a combination is internally inconsistent (e.g. D-03-A with D-04-B), it must not be treated as a valid decision; it must be resolved by the Human before any implementation authorization.

**Effect on later implementation authorization:** These decisions would set the policy to be implemented/verified, but would still not themselves authorize GitHub App creation, Ruleset configuration, Secure Enclave key/program deployment, credentials, Publisher implementation, or any GitHub write. Those actions require their own explicit authorization and successful tests. No implementation is authorized currently.

## 7. Decision change, supersession, and revocation

- This document is candidate version **0.6**. v0.1, v0.2, v0.3, v0.4 and v0.5 are retained unchanged at their recorded hashes. v0.6 is the GH-F07/GH-F08 review revision for review; a new revision is not approval. No Human decision has been made on any version.
- After a Human decision, later change of an option requires a new dated/versioned Human decision that states the affected D-ID(s), reason, dependencies re-evaluated, and the effective time. Do not silently overwrite a selected option; preserve history.
- A Human may revoke or supersede a decision; record date, reason, and which decisions remain pending. Revocation stops future actions under it but does not undo already completed remote commits or other actions. Any ongoing work must stop/reassess before continuing.
- Harness and the Agent cannot amend, accept, or revoke any decision; only the Human can.
- If D-04-B is adopted after validation, D-03 and D-05 must be reviewed/updated as described in §4; no implicit cross-decision mutation.
- A decision cannot retroactively validate actions taken before its effective date. An implementation that is configured differently from the Human-selected record fails closed and requires new authorization.

## 8. Unverified items and remaining risks

1. **No current protection observed:** at 17:05 CST the public Rulesets list was `[]`; main `protected:false`. This is a point-in-time observation, not a guarantee after any authorized configuration.
2. **The RS-4A/RS-4B split is design-only:** both Rulesets and their shared include/exclude conditions are not deployed. Matching of `~ALL`/exclude patterns, all rule enforcement across Git/Contents/Git Ref/merge/rename/Release-tag paths, and exact error semantics are NOT VERIFIED.
3. **Bypass-scope and layering behavior is not experimentally demonstrated:** documented aggregation and per-Ruleset bypass imply RS-4A bypass does not cross to RS-4B and RS-1 still blocks main; actual behavior must be tested after authorization.
4. **Administrator bypass behavior is not fully established by this record:** docs show administrators are eligible for bypass lists and that the block-force-push note requires authorization to bypass default branch changes; actual behavior must be tested rather than assumed.
5. **Human authorization mechanism is not implemented:** Secure Enclave key generation, code-signing requirement, user-presence gate, display/signed-payload equality, revocation/key rotation, and same-UID boundary are all NOT VERIFIED.
6. **Human selection is absent:** all five decisions are PENDING HUMAN DECISION. None of the Harness recommendations may be represented as accepted.
7. **Approval UI fidelity:** actual diff/file display, canonical serialization, and binding to candidate commit/tree/diff digests are not built or tested. If the UI cannot show the actual content, Candidate Approval cannot be claimed.
8. **State machine and Publisher enforcement:** idempotency/high-water sequence, expiry/revocation/replay, stale candidate, timeout/indeterminate push, and one-branch-per-task race handling are design only.
9. **Git object integrity tests are design only:** corrupted blob/tree/commit, wrong OID/type/header/length, missing object, SHA-1/SHA-256 format confusion, large/deep objects have not been run. Current object format was observed as sha1; recheck before an authorized test.
10. **GH-F02 bypass audit is not verified:** no test has shown whether an `always` bypass produces an event; which actor/Ruleset/operation/target branch fields it contains; whether Rule Insights/Rule Suites/audit API exposes it; its retention or plan availability; or correlation to task_id/authorization_id/commit. `exempt` explicitly creates no bypass audit entry. Do not claim coverage.
11. **GH-F03 exact whitelist is not established:** D-05 is pending; examples such as `docs/**/*.md` are not approved policy. `policy_version`, exact paths, prefixes, operations, modes/types, size limits, prohibited patterns and `policy_digest` are candidate fields only. No Publisher policy copy or enforcement exists.
12. **GH-F04 restoration acceptance is design-only:** no snapshot/digest, mutation, restore, remote re-read, comparison or failure-stop process has been executed. There is no built-in auto-expiring bypass; actual availability/behavior of such APIs remains untested.
13. **Operating and residual risks:** Human Owner can still change/delete Rulesets (GH-01); OS administrators or a compromised Human account remain outside the Agent boundary; an OS root compromise cannot be prevented by this design; no cryptographic proof of which local Agent acted beyond task/audit correlation.
14. **Some source artifacts are chat-only:** Supplementary Review and Final Design Addendum have no local file on which to compute a hash. This is recorded rather than fabricated.
15. **GH-F05 branch-matcher semantics:** the local Ruby 2.6.10 FNM_PATHNAME test (not GitHub server) matched all required review names with `refs/heads/review/**/*` and rejected the non-review examples. Official docs explicitly show `qa/**/*` for multiple levels but do not formally spell out zero-intermediate-directory behavior of `**/`. GitHub server evaluation of include/exclude, `~ALL`, and this pattern is NOT VERIFIED; no Ruleset was created or edited.
16. **GH-F06 D-05 authorization boundary is design-only:** no Human D-05 selection exists, no category is authorized, the Publisher has no implementing class/policy enforcement, and path normalization, Unicode/case handling, rename/delete, object type/mode validation, audit-field capture and atomic candidate acceptance are untested. No task request, candidate generation or Publisher write has been authorized or performed.
17. **GH-F08 operation-specific prefix semantics is design-only:** no Human-approved normalization, operation allowlist, `allowed_new_exact_paths`, or exact path policy exists; the proposed distinct operations, no-implicit-creation rule, delete/rename/type-mode checks and Publisher actual-Tree operation classification have not been implemented or tested.

## 9. GH-ARCH-01 six-principle consistency matrix

| Decision / option | GH-01 | GH-02 | GH-03 | GH-04 | GH-05 | GH-06 | Constraint |
|---|---|---|---|---|---|---|---|
| D-01 A (split) | Supports Owner final control | Neutral | **Strengthens:** RS-4A blocks create/update, RS-4B delete/non-fast-forward for all non-review branches | **Strengthens** | **Strengthens** | Supports scope | Preferred; needs D-02 exceptions; both halves required |
| D-01 B/C without additional rule | Owner still controls | Neutral | **Conflicts** by leaving unlisted branches writable by App | Weakens/uncertain | Weakens/uncertain | Partial | Not acceptable unless compensating rule makes coverage equivalent to A |
| D-02 A/B/C (recommended C split) | **Supports** Human authority and choice | Neutral | Supports when combined with D-01; C uses RS-4A Human bypass only | No standing main bypass supports GH-04 | Agent never gets Human bypass; RS-4B remains integrity block | Audit of exceptions needed (GH-F02) | No Agent bypass; no Human RS-4B bypass under C |
| D-03 A (V1) | Supports final authorization | Neutral | Neutral | Neutral | Neutral | **Supports:** exact candidate binding | Chosen by Human; B/C would need D-04/D-05 |
| D-04 C | Preserves Human final authorization | Neutral | Supports | Supports | Supports | Task audit still exists | No Task-only until separate decision |
| D-04 B if ever adopted | Human approved policy only | Neutral | Could weaken if classification misses paths | Could weaken | Could weaken | It is Task-only, no candidate approval | Requires D-03/D-05 changes and validation |
| D-05 A | Supports Human policy control | Neutral | **Strengthens** path boundary | Supports | Supports | Supports | Actual path list still Human-defined |
| D-05 B/C | Supports | Neutral | Depending on breadth | Depends | Must explicitly exclude risky types | Depends | Custom whitelist cannot override class 3/prohibited categories without a new decision |

No option recommended above weakens GH-01–GH-06. Options that conflict (D-01-B/C without compensating coverage; D-03-A with D-04-B) are flagged and must not be silently adopted.

GH-F05 changes only the branch-match expression across RS-2, RS-3, RS-4A and RS-4B. It restores accurate review matching without changing any bypass, Approval, file-scope, or privilege boundary. The local fnmatch model supports the intended complement; GitHub server enforcement remains NOT VERIFIED, so no principle is treated as implemented.

GH-F06 changes only the D-05 class/authorization boundary and its directly related D-03/D-04/D-05 explanation, matrix wording and Publisher design constraints. It creates no category permission while D-05 is pending, changes no GH-F01–GH-F05 result, and leaves all recommendations and all five decisions pending; it is not an implemented control.

The v0.5 wording correction changes no design conclusion or authorization state. Prohibited remains excluded from the ordinary V1 task-authorization and publishing workflow; a formal architecture decision is the route for reconsidering that boundary and would not itself grant Task Authorization or publication authorization.

The v0.6 revision changes only the GH-F07 publication-authorization history record and the GH-F08 operation-specific `allowed_prefixes` boundary. It does not change any principle result, D-01–D-05 recommendation, category permission, or authorization state beyond recording the already-completed limited v0.5 single-file review publication.

## 10. Authorization boundary and current state

- **W1-08: CLOSED**
- **W2 Preflight: 已完成**
- **W2 实际写入: NOT AUTHORIZED**
- **W3–W5: NOT AUTHORIZED**
- **D-05 file-category authorization: NONE while D-05 is PENDING** — Class 1 is not automatically authorized; Class 2 is default-denied; Prohibited is excluded from the ordinary V1 task-authorization and publishing workflow; `Contents: Read and write` is not category authorization
- **GH-ARCH-03: this v0.6 candidate revision is authorized as read-only Human decision-record preparation; GH-ARCH-03 implementation is NOT AUTHORIZED**
- **GH-ARCH-04: NOT AUTHORIZED**
- **GitHub App creation/configuration: NOT AUTHORIZED**
- **Rulesets configuration: NOT AUTHORIZED**
- **Secure Enclave key/approval-program deployment: NOT AUTHORIZED**
- **Publisher implementation: NOT AUTHORIZED**
- **All real write tests: NOT AUTHORIZED**
- **GitHub Review Branch publishing at v0.5 generation: NOT AUTHORIZED (historical)** — the later limited authorization and completed single-file v0.5 review publication are recorded in GH-F07 below; no general or automatic publishing authority exists
- **Limited v0.5 single-file review publication: COMPLETED under separate specific Human authorization (GH-F07)** — branch `review/ai-dos-gh-arch-03-v0.5`, commit `33823bdda2477decd63bacc26297c44946199183`; this does not authorize other files, branches or general publication

#### GH-F07 — GitHub review-branch publication authorization history

1. **At v0.5 candidate generation:** GitHub Review Branch publishing was **NOT AUTHORIZED**. That was the accurate state for the v0.5 generation round and is preserved as history; it is not rewritten as though generic publication permission existed at that time.
2. **Later Human authorization — limited single-file scope:** after v0.5 was generated, the Human expressly authorized only publication of the single v0.5 candidate file to the specified `review/ai-dos-gh-arch-03-v0.5` review branch for ChatGPT independent review. The authorization did not approve GH-ARCH-03, decide D-01–D-05, authorize GitHub App creation/configuration, Ruleset configuration, Secure Enclave key/approval-program deployment, Publisher implementation, any other repository write, or W2 actual write.
3. **Completed publication fact:** the single authorized file was published to `review/ai-dos-gh-arch-03-v0.5` in commit `33823bdda2477decd63bacc26297c44946199183` (parent `8cbc46f920fed29cc8683e8a667b794052f6165e`, main). The commit added exactly that one file; main and all other files were not modified. The published file has 783 lines, 104,080 bytes and SHA-256 `6d8522b6f4b7c3c380a07eaf70516f30ea6d1307a3954a26ac2d7f1e5caf01ce`; the downloaded Raw content matched the local v0.5 byte-for-byte.
4. **Still not authorized by that limited act:** GH-ARCH-03 formal acceptance; any D-01–D-05 decision; GitHub App creation/configuration; Ruleset configuration; Secure Enclave key/approval-program deployment; Publisher implementation; general or automatic GitHub Review Branch publishing; any other file, branch or repository write; W2 actual write; GH-ARCH-04. All remain **NOT AUTHORIZED**. The single-file review publication is a specific completed action, not a precedent for general or future publication.

The v0.5 generation round did only: read v0.4 and other existing files/hashes, review Prohibited-boundary wording, create the v0.5 Markdown candidate and revision report, and run local document/consistency checks. v0.1, v0.2, v0.3, v0.4 and all other original files were left unchanged. It did not login/authenticate; did not create or read a token/secret/private key; did not configure Git, Keychain, Secure Enclave, macOS user, App or Ruleset; did not commit/push/branch/tag/release/PR/merge; did not execute any Publisher/approval implementation, audit test, or write test. No Computer Use was used in that generation round. The later separate single-file review publication is recorded in GH-F07 above.

This v0.6 revision round addresses only GH-F07 and GH-F08 and adds no new decision, recommendation, implementation or authorization beyond this candidate text.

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

**End of candidate. Status remains DRAFT — PENDING HUMAN DECISION. Stop here; wait for ChatGPT independent review and Human decision. Do not start implementation or GH-ARCH-04.**
