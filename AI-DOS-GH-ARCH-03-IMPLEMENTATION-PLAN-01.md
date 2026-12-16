# AI-DOS — GH-ARCH-03 Implementation Plan 01

## GitHub Rulesets & Publisher Implementation Plan

- Model: **Max**
- Date: **2026-12-16** (Asia/Shanghai)
- Status: **REVIEW CANDIDATE — RS-1 R1-A REVISION; IMPLEMENTATION PLANNING ONLY**
- Target repository: `liguanglong11/ai-dev-workflow-lab`
- Frozen baseline: **GH-ARCH-03 v0.7** (444 lines, 57,712 bytes, SHA-256 `809235cf388c793bb17fdac366e9748884cecc8944006f5988df826dbb362035`)
- Design input: accepted **GH-F10 resolution** — retire the old RS-2 Agent Bypass dependency; retain RS-3 review integrity and RS-4A/RS-4B non-Review protections.
- **Not authorized by this document:** any Ruleset or branch-protection change, GitHub App creation/installation, collaborator/permission change, credential/key/Secure Enclave configuration, Publisher implementation, test write, PR, merge, tag or GH-ARCH-04 work.

This is a candidate for independent ChatGPT review. It is not an implementation authorization and it does not modify, reopen or reinterpret GH-ARCH-03 v0.7.

> **RS-1 R1-A revision (2026-12-16).** This same-file revision supersedes the prior RS-1 candidate at commit `2b57b1e67f57d6e2348c5a14aebd4a68a5def45b`. It replaces RS-1’s `update` rule with `pull_request`, keeps `deletion` and `non_fast_forward`, and keeps `bypass_actors: []`. RS-3, RS-4A and RS-4B are unchanged. GH-ARCH-03 v0.7 D-01–D-05 and GH-F10 are unchanged; GH-F09 remains OPEN P2.

## 0. Evidence labels and source basis

| Label | Meaning |
|---|---|
| **[DOC]** | Documented GitHub behaviour or API schema; source is cited in §12. |
| **[DEC]** | A frozen Human decision in GH-ARCH-03 v0.7, or the accepted GH-F10 design-level resolution. |
| **[INF]** | Design inference from [DOC] and [DEC], not a live-verified fact. |
| **[TEST]** | Must be proven in a separately authorized real GitHub environment before it is called verified. |
| **[COMMUNITY]** | External GitHub Community field report; corroborating only, not GitHub normative documentation. |

The GitHub material below was checked against current official documentation on 2026-12-16. API examples in this plan use the documented REST API version header `X-GitHub-Api-Version: 2026-03-10`; the applicable endpoint is named at each item.

Sources used are listed in §12. In particular: [R1] About rulesets, [R2] Available rules, [R3] Creating rulesets, [R4] REST API endpoints for rules, [R5] Branch protection, [R6] GitHub App permissions, [R8] installation authentication, [R9] installing a GitHub App, [R10] Git refs API, [R11] Contents API and [R12] Git push.

## 1. Conclusion and boundaries

1. The four required Rulesets are expressible with the documented repository Rulesets API. The plan uses **RS-1, RS-3, RS-4A and RS-4B only**. **RS-2 is retired and must not be created**; no Agent bypass is placed in any bypass list. [DEC][DOC R4]
2. `refs/heads/review/**/*` is the single review pattern in the candidate: with Ruby `File.fnmatch` + `FNM_PATHNAME` it matches `review/foo` and `review/foo/bar` (and deeper), not `review` or `reviewx/foo`. This is a local matcher test plus documented syntax; the GitHub server result remains [TEST]. [R3]
3. Removing the old RS-2 creation/update restrictions makes the review namespace usable by the Agent through ordinary repository write permission. It does **not** make review branches exclusive to the Agent: any other repository writer can also create/update them. GitHub App `Contents: write` is repository-scoped and cannot itself be restricted to `review/**`. Publisher-side authorization is mandatory and is not optional. [DOC R6–R8][INF]
4. **No repository protection currently exists.** The 2026-12-16 preflight found zero Rulesets, main without classic protection, all 13 branches `protected:false`, and effective rules empty for the four representative refs. This document must not be cited as evidence that the repository is compliant or protected.
5. The plan is reviewable now. Actual execution is **not ready**: a separate Human authorization, a fresh read-only baseline, the exact Human actor ID and further implementation prerequisites in §10 are required. Separately authorized true write tests remain necessary.
6. **RS-1 R1-A (this revision):** `update` is removed from RS-1 and replaced by `pull_request`, with `bypass_actors: []` retained. The intended result is that a compliant Human PR can merge `main`, while direct push is blocked without adding a Human or Agent bypass. The exact direct-push and GitHub Merge API behavior remains [TEST]; this revision does not claim it has been tested.

## 2. Actual preflight baseline to be used

The 2026-12-16 preflight result is the baseline; no proposed Ruleset is assumed to exist.

| Item | Observed state |
|---|---|
| Owner type | GitHub **User** account, not an organization. No organization-level Rulesets apply. |
| Repository Rulesets | none; `GET /repos/{owner}/{repo}/rulesets?includes_parents=true` returned `[]`. |
| Classic branch protection | `main` is `protected:false`; its protection object reports `enabled:false`, required-status-check enforcement `off`. All 13 branches report `protected:false`. |
| Representative effective rules | `main`, `review/foo`, `review/foo/bar`, `feature/test`: `[]` — all four returned empty. |
| Collaborators | only `liguanglong11` was observed with write-capable repository permission (role `admin`). |
| Teams | the teams endpoint returned **403** and could not be fully inspected. |
| Pending invitations | the invitations endpoint returned **403**; not enumerated. |
| Direct classical protection detail | `GET /branches/main/protection` returned **403** (“Resource not accessible by personal access token”), although the branch read shows protection disabled. |
| GitHub App / Publisher | no GitHub App installation or Publisher implementation has been established. |

These access limitations are part of the baseline, not assumptions to ignore. In particular, “only one collaborator observed” is not proof that no pending or future write-capable identity exists.

## 3. Frozen decisions translated into controls

The earlier GH-ARCH-02-era RS-1/RS-2/RS-3 layering (preserved in the implementation design input) put Agent App Integration in RS-2’s bypass list to permit review creation/update. That is the dependency GH-F10 identifies and resolves: **RS-2 is retired**. RS-3 review integrity and the later RS-4A/RS-4B non-Review split are retained; this plan does not restore the old Agent bypass. [DEC GH-F10; prior RS design]

| Source | Required control | Plan translation |
|---|---|---|
| **D-01 A** | All non-Review branches strictly protected; `review/**` is the only Agent publishing area; RS-4A restricts creation/update, RS-4B restricts deletion/non-fast-forward; Review scope excluded. | Four proposed Rulesets below; `~ALL` + exact review exclusion for RS-4A/B; RS-3 for review integrity. [DEC][DOC R4] |
| **D-02 C** | RS-4A only the designated Human User gets the defined limited exception; RS-4B no bypass; main no standing bypass; Agent no bypass for any rule; no Agent use of Human credentials. | RS-4A has one `User` actor with ID placeholder; RS-1/RS-3/RS-4B `bypass_actors: []`; no `Integration` actor anywhere. |
| **D-03 A** | Human account owns/authorizes; Agent dedicated identity; least repository/authorized-work permission; no Human credentials; Publisher verifies authorization/scope/paths/operations. | Separate identities and authorization roles in §5–§7; Publisher validates before any mutation. |
| **D-04 A** | Dedicated macOS Publisher user; repo-only GitHub App; Contents RW + Metadata R; no Administration/Workflows; Publisher validation; short-lived tokens; task-scoped publication. | §6 Publisher plan and §7 credential lifecycle; App lacks Administration so it cannot manage Rulesets (Ruleset write requires Administration [R6]). |
| **D-05 A** | Class 1 conditional, Class 2 elevated/default-deny plus independent Candidate Approval, Prohibited excluded; Candidate Approval always; no Task-only mode. | §8 authorization matrix. Exact path/whitelist policy values remain unset. |
| **GH-F10 resolution** | Retire old RS-2 Agent Bypass dependency; retain RS-3 and RS-4A/B. | **No RS-2 object is included.** If an unexpected pre-existing RS-2 appears during preflight, stop; do not reuse it. |
| **GH-F09 (OPEN P2)** | Concrete path-operation binding, atomic rename unit, multi-path/operation validation and prevention of unauthorized combinations remain unresolved. | Preserved as an unresolved item and implementation blocker for path/operation enforcement; not assumed solved. |

No extra restriction or permission is added merely because it is operationally convenient: this plan does not propose required signatures, required status checks, a replacement RS-2, or a new Human bypass outside RS-4A. The accepted RS-1 R1-A revision uses the `pull_request` rule (a rule type, not a bypass) in place of `update`; it adds no review-count requirement.

## 4. Ruleset design

### 4.1 Shared API conventions

- All target branch rulesets use `target: "branch"`. Enforcement in the intended final state is `enforcement: "active"`. [DOC R4: Create a repository ruleset §enforcement]
- `conditions.ref_name.include` requires at least one listed pattern to match; `exclude` makes the condition fail if any listed pattern matches. [DOC R4: conditions.ref_name]
- `~ALL` means all branches; this plan uses it unchanged rather than substituting `*`. [DOC R4: include field]
- Bypass is an explicit `bypass_actors` list on each Ruleset, not a global exemption. An actor must be added to a given Ruleset’s list with an actor-type-specific ID. [DOC R1, R4]
- **UI label / REST rule type mapping:** “Restrict updates” is `type: "update"`; “Require a pull request before merging” is `type: "pull_request"`; “Restrict deletions” is `type: "deletion"`; “Block force pushes” is `type: "non_fast_forward"`. These are distinct rules. `pull_request` does not cancel an `update` rule that also matches the same ref; all matching rules apply. [DOC R2/R4]
- `bypass_mode` values are `always`, `pull_request`, `exempt`; default is `always`. `exempt` means rules do not run for that actor and no bypass audit entry is created. [DOC R4: bypass_mode]
- `rules` arrays below are complete for each proposed Ruleset: no undeclared protections are assumed. **No `evaluate` Ruleset is treated as protection.** [DOC R3/R4]
- The API reads back `enforcement`, `bypass_actors`, conditions and rule types from the Ruleset object; it is not sufficient to read only the names of Rulesets. The branch-effective endpoint returns active rules from all applicable repository and organization Rulesets and omits `evaluate`/`disabled` Rulesets. [DOC R4: Get rules for a branch]
- Documented repository Ruleset operations are list/get (`GET /repos/{owner}/{repo}/rulesets`, `GET .../rulesets/{ruleset_id}`), create (`POST .../rulesets`), update (`PUT .../rulesets/{ruleset_id}`) and delete (`DELETE .../rulesets/{ruleset_id}`). The single-ruleset GET does not return `bypass_actors` unless the caller has write access to the ruleset; a readback without that field is an incomplete bypass check and blocks progression. [DOC R4]
- Classic branch protection uses `GET /repos/{owner}/{repo}/branches/{branch}/protection`; updating branch protection requires admin/owner permission. Both Rulesets and classic branch protection are enforced when both apply. [DOC R1/R5]

### 4.2 RS-1 — `main-protect` (R1-A revision)

Purpose: protect `main` from direct pushes, deletion and non-fast-forward changes, while allowing the designated Human to merge through a compliant Pull Request without adding any Ruleset Bypass. [DEC D-01/D-02; accepted RS-1 R1-A revision]

```json
{
  "name": "main-protect",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/main"],
      "exclude": []
    }
  },
  "rules": [
    {
      "type": "pull_request",
      "parameters": {
        "allowed_merge_methods": ["merge", "squash", "rebase"],
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": false
      }
    },
    {"type": "deletion"},
    {"type": "non_fast_forward"}
  ]
}
```

- `pull_request` is the REST rule type for **Require a pull request before merging**. The official description says one can require all changes to the target branch to be associated with a pull request; the PR must be opened but does not necessarily have to be approved. [DOC R2: Require a pull request before merging]
- The `pull_request` parameters used here are those required by the API schema. `allowed_merge_methods` includes all three documented merge methods. `required_approving_review_count: 0` is a legal value (the schema range is 0–10) and adds no approval-count policy beyond the frozen decisions. The other required booleans are `false`; no extra code-owner, last-push or review-thread requirement is invented. [DOC R4: pull_request rule]
- **`update` has been removed from RS-1.** If an `update` rule remained, it would independently require bypass and would continue to block ordinary updates even when a `pull_request` rule exists; all matching rules apply. [DOC R4: update rule; R1: rules aggregate][COMMUNITY corroboration: GitHub Community #113172 and #150269]
- `bypass_actors: []` is retained. This is not a Human Bypass on `main-protect`; D-02’s retained constraint against a Human bypass there remains intact. A compliant Human PR merge is intended to pass because the `pull_request` rule does not demand a bypass — not because an actor is in a bypass list.
- `deletion` and `non_fast_forward` remain exactly as before. The rule array has no `creation` rule; `main` already exists and RS-4A covers creation of any non-Review name if it somehow became absent. This does not weaken D-01.
- `update_allows_fetch_and_merge` is no longer present in RS-1 because its parent `update` rule was removed. It is not a PR merge switch; do not re-add the `update` rule or set that parameter to `true` as a workaround. [DOC R4: update parameter description]
- **Expected behavior (design, needs real-environment confirmation):** the designated Human can merge a compliant PR into `main`; Human direct Git Push to `main` is denied without any RS-1 bypass; Agent direct Push is denied; Agent must not be able to merge `main` itself, because merging still updates `main` and RS-4A’s `update` rule gives the Agent no bypass. Deleting or non-fast-forwarding `main` remains denied. The exact GitHub Merge API behavior remains [TEST].
- This R1-A form does not start a new review-count policy. If Human later wants a positive `required_approving_review_count`, that is a separate policy decision; the preflight observed only one write-capable collaborator, and D-04 does not grant the App `Pull requests: write`.

### 4.3 RS-3 — `review-integrity`

Purpose: prevent deletion and non-fast-forward updates for all review branches without Agent bypass, while deliberately imposing no creation/update restriction on review branches. [DEC D-01/D-02/GH-F10]

```json
{
  "name": "review-integrity",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/review/**/*"],
      "exclude": []
    }
  },
  "rules": [
    {"type": "deletion"},
    {"type": "non_fast_forward"}
  ]
}
```

- Only deletion and non-fast-forward/force-push are restricted. **No `creation` rule and no `update` rule are present.** Ordinary branch creation and fast-forward updates rely on ordinary GitHub write permission, not on a bypass. [DOC R2: Restrict creations / Restrict updates / Block force pushes; R4]
- `bypass_actors: []`; no Agent App Integration, no Human user. [DEC D-02]
- The two integrity rules apply to new and existing review branches alike. They do not prevent normal first creation: a `creation` rule is the documented gate for creation, and it is absent here. [DOC R2][INF]
- Pattern coverage is in §4.6.

### 4.4 RS-4A — `outside-review-write`

Purpose: restrict branch creation and updates outside the review namespace, with only the specifically designated Human User as a limited exception. [DEC D-01/D-02]

```json
{
  "name": "outside-review-write",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [
    {
      "actor_id": "__VERIFY_AND_REPLACE_WITH_NUMERIC_HUMAN_USER_ID__",
      "actor_type": "User",
      "bypass_mode": "always"
    }
  ],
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

**Actor placeholder — intentionally not an executable value.** `actor_id` is an integer in the GitHub API; the quoted placeholder above must be replaced with the actual numeric GitHub User ID of the specific designated Human, verified during the authorized configuration step. Do not use a login, App Installation ID, guessed number, `RepositoryRole`, `Integration`, `Team`, or `OrganizationAdmin` as a substitute. For a personal repository, `OrganizationAdmin` is not applicable. [DOC R4: bypass_actors §actor_id/actor_type]

- This is the only proposed bypass entry in the plan. It is a **User** actor, so it applies to the designated Human account rather than all repository administrators or all write-role holders. [DEC D-02]
- `always` bypasses the rules in **this Ruleset only**, i.e. creation/update on non-Review branches. It is not a global exemption from RS-1, RS-3 or RS-4B. That per-Ruleset limit is the “defined limited exception”. [DOC R1: allow certain users to bypass the rules in the ruleset; R4: bypass_mode]
- The bypass_mode `pull_request` is not used: it only lets a bypass-listed actor bypass on pull requests and is not a substitute for RS-4A’s normal direct branch creation/update exception. This is distinct from the RS-1 rule type `pull_request`. `exempt` is not used: the docs state it skips rules and creates no bypass audit entry. [DOC R4: bypass_mode][INF for the operational choice]
- `bypass_mode: always` does not prove a complete/retrievable audit record. The GH-F02 audit caveat remains; record Rule Insights/actor evidence separately and do not claim a guaranteed audit trail. [DEC D-02 retained constraints]
- `~ALL` is the accepted include value and is kept unchanged. The review pattern is the same exact pattern used by RS-3. [DOC R4]
- Do not assume that repository administrator status is a Ruleset bypass. This plan does not add a `RepositoryRole` bypass. Only the explicit User entry can bypass RS-4A. [DOC R1/R3: bypass permissions are explicitly listed][INF]

### 4.5 RS-4B — `outside-review-integrity`

Purpose: protect non-Review branch integrity with no bypass. [DEC D-01/D-02]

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

No Human or Agent bypass is permitted in RS-4B under D-02. The same Human who is in RS-4A is **not** in this bypass list. [DEC D-02]

### 4.6 Pattern coverage: do not assume; test the exact documented matcher

The official documentation states that GitHub uses Ruby `File.fnmatch` with `File::FNM_PATHNAME`; `*` does not match `/`, and `qa/**/*` is the documented multi-level example. It also documents `qa/*` as matching only one slash. [DOC R3: Using fnmatch syntax]

The exact full-ref pattern used by the plan was tested locally with Ruby 2.6.10 `File.fnmatch(pattern, ref, File::FNM_PATHNAME)`:

| Pattern | `refs/heads/review` | `refs/heads/review/foo` | `refs/heads/review/foo/bar` | `refs/heads/review/foo/bar/baz` | `refs/heads/reviewx/foo` |
|---|---:|---:|---:|---:|---:|
| `refs/heads/review/**/*` | no | **match** | **match** | **match** | no |
| `refs/heads/review/*` | no | match | no | no | no |
| `refs/heads/review/**` | no | match | no | no | no |

Therefore the single pattern **`refs/heads/review/**/*`** covers both required representative names `review/foo` and `review/foo/bar` under the documented matcher; no combination is needed. **GitHub server matching remains [TEST].** Do not silently add a different pattern or pass a wildcard to the branch-rules read endpoint (that endpoint says branch names cannot contain wildcard characters; query exact representative names). [DOC R4: Get rules for a branch §branch]

Consequences to preserve:

- A branch named exactly `review` (no slash) is **not** in the designated `review/**` review scope; it remains a non-Review branch under RS-4A/B. Do not use it as a review branch.
- `reviewx/foo` is not in scope.
- If a server test contradicts this pattern result, stop. Do not deploy an unverified alternative or widen the exclusion scope without review.

### 4.7 Expected final rule stacking

The following is the intended union after all four Rulesets are active. Multiple matching Rulesets all apply; there is no priority. Where the same rule exists, the most restrictive version controls; Rulesets also layer with any classic branch protection that exists. [DOC R1: About rule layering; R5]

| Ref | Matching Rulesets | Expected effective rule types | Intended Agent result without bypass |
|---|---|---|---:|
| `main` | RS-1, RS-4A, RS-4B | `pull_request` (RS-1); `creation`, `update` (RS-4A); `deletion`, `non_fast_forward` (RS-1/RS-4B) | Agent cannot update/delete/force or merge; Human outcome in §4.8 |
| `review/foo` | RS-3 | `deletion`, `non_fast_forward` | create and fast-forward allowed by ordinary write; delete/force denied |
| `review/foo/bar` | RS-3 | `deletion`, `non_fast_forward` | same as above |
| `feature/test` | RS-4A, RS-4B | `creation`, `update`, `deletion`, `non_fast_forward` | all four operations denied for Agent |

Rules-array duplicates from multiple Rulesets do not create an exception: each source is separately enforced. A bypass on RS-4A cannot bypass RS-4B, RS-3 or RS-1. [DOC R1][INF]

**GH-F10 decision (recorded):** the old RS-2 object that relied on an Agent App Integration bypass is not part of the desired state. There is no replacement `review-agent-publish` Ruleset and no review creation/update restriction to put the Agent in. For the required Agent paths, the allowed operations come from the absence of a restricting rule plus ordinary write permission, not from a bypass. [DEC GH-F10]

### 4.8 R1-A stacked permission outcomes

After all four Rulesets are active, the R1-A change gives the following expected outcomes. The exact UI/API outcome remains [TEST]; this table is the design requirement, not a claim of live verification.

1. **Designated Human — compliant PR merge to `main`: allow.** RS-1’s `pull_request` rule is satisfied by the PR. RS-4A’s unchanged `update` rule has the designated Human as its sole `always` exception, so the Human can complete that main update through the PR. No RS-1 bypass and no new bypass actor is used.
2. **Designated Human — direct Push/update to `main`: deny.** RS-1’s `pull_request` rule still applies; there is no RS-1 Bypass. The RS-4A Human exception is per-Ruleset and cannot bypass RS-1. The precise direct-push rejection is [TEST].
3. **Agent — direct Push to `main`: deny.** Agent has no bypass in any Ruleset; RS-1’s PR requirement applies and RS-4A’s `update` rule independently blocks it.
4. **Agent — merge `main` itself: deny.** Merging a PR still updates `main`. RS-4A’s unchanged `update` rule has no Agent Bypass, so the Agent cannot perform the merge even if a PR exists. This is the required consequence of D-02; do not add a bypass to make it work.
5. **Agent — prepare Review branch and PR under the existing authorization model:** review-branch creation/fast-forward remains available via ordinary write (RS-2 is retired; RS-3 only blocks delete/force). The Agent may prepare the review branch/PR candidate under Task Authorization and Candidate Approval. **GitHub App D-04 permissions are Contents RW + Metadata R only; `POST /repos/{owner}/{repo}/pulls` requires the separate `Pull requests: write` permission, which is not granted.** Therefore API creation of the PR by the Agent is not authorized by D-04; the designated Human must open the PR from the Agent’s branch unless a new permission decision is made. This does not grant a bypass or a new App permission.
6. **`main` deletion and non-fast-forward: deny.** RS-1’s retained `deletion` and `non_fast_forward` rules apply, as does RS-4B (main is in its `~ALL` scope); neither has an Agent bypass. No Human bypass exists in RS-1/RS-4B.

No new Human Bypass is added to `main-protect`; the Human’s only bypass remains the existing exact-User entry in RS-4A. The table assumes the designated Human numeric actor ID is correctly configured there and the three other Rulesets remain as specified in §§4.3–4.5.

## 5. Security and permission boundary

### 5.1 What the accepted architecture can and cannot enforce

- GitHub can enforce: no non-Review creation/update (RS-4A), no non-Review delete/force (RS-4B), main changes only through a PR (RS-1 `pull_request`) with RS-4A’s unchanged `update` still blocking an Agent and RS-4A’s named Human exception permitting the Human, and no review delete/force (RS-3). Without explicit bypass, a GitHub App is subject to those restrictions like any other actor. [DOC R2/R4][INF]
- GitHub cannot enforce, through the accepted configuration, “only the Agent may create/update review branches”. Removing the RS-2 creation/update restrictions is required to let a non-bypassed Agent publish; it also lets any other collaborator with repository write permission create/update review branches. D-01 designates `review/**` as the Agent publishing area; it does not assert that no other repository writer can write there. [DEC D-01][INF]
- GitHub App `Contents: write` is repository-level permission. It is not branch- or path-specific. Docs describe repository permissions at repository scope, the installation can be restricted to selected repositories, and a token issuance call can narrow `repositories` and the installation-token `permissions`; no branch/path scoping field is documented. Branch/path restriction therefore must be enforced by Rulesets plus the Publisher, not by App permission alone. [DOC R6/R7/R8/R9]
- The GitHub App must not get `Administration` or `Workflows`. The Ruleset-management endpoints belong to the `Administration` GitHub App permission category; the App has no Ruleset-administration capability under D-04. [DEC D-04][DOC R6]
- The current single observed collaborator does not eliminate the review-namespace writer risk. Pending invitations and teams were not fully inspectable at preflight. Re-check them or record the access limitation; do not assume the boundary is static. [DOC R6: collaborators API metadata][TEST]

### 5.2 Human authorization binding required on every write

The Human decisions require the Publisher to verify authorization before publishing and not to expand it. This plan makes that a per-write gate, not merely a one-time setup. [DEC D-03/D-04]

| Authorization event | When | Must bind | Cannot do |
|---|---|---|---|
| **Task Authorization** | before candidate generation | repository (stable repo ID), task ID, exact designated review branch/ref, base commit SHA, allowed paths/exact new paths and prefixes, permitted operation types, size/limits, policy version/digest, issuing Human identity, issue time and expiry | Does not approve a candidate and does not itself grant a write |
| **Candidate Approval** | after actual candidate exists | Task Authorization ID/digest; repository/branch/base; candidate commit SHA, tree SHA, diff digest, changed paths, file modes/object types, operation set; policy version/digest; approving Human identity; expiry/nonce | Does not authorize other paths/operations, future commits, another task or a different branch |

Publisher recomputes the candidate facts from the Git object graph and the actual diff. It must not trust an Agent-provided summary or classification. Any mismatch or unknown item fails the whole candidate closed. [DEC D-03/D-05/GH-F06] A Human authorization signature or approval object must be produced by the Human identity through the separately approved approval mechanism; the Agent cannot mint it. The exact signing/secure-hardware design is not authorized or implemented by this plan.

### 5.3 Why the Agent cannot use Human credentials

D-03 requires a dedicated Agent identity, least repository permission and no use of Human personal credentials. The plan therefore requires separation at three layers: the Human approval identity and repository owner account; the dedicated Agent/execution identity; and the local Publisher process running under the dedicated macOS Publisher account. The Agent has no access to the Human’s keychain/credentials or approval-signing authority. The Publisher's actions are attributed to the GitHub App installation (`Integration`), never to the Human. Any implementation evidence must confirm that no shared credential file, shared keychain, ambient git credential helper or inherited environment permits the Agent to write as the Human. [DEC D-03/D-04][INF]

A dedicated macOS account by itself is **not** a complete security boundary. Same-user processes, local administrators/root, key file permissions, code signing, keychain access controls and absence of shared credentials all require separate design and implementation evidence. Do not claim otherwise.

### 5.4 Collaborator change and repository visibility

- The actual preflight saw `liguanglong11` as the only write-capable collaborator. That is a point-in-time observation, not a guarantee. Repository permission changes, accepted invitations, organization/team changes, or a future added collaborator would create additional actors who can create/update review branches because there is no creation/update rule for review. [INF][TEST]
- The baseline could not enumerate teams or pending invitations (403). A fresh authorized readback must record whether that limitation remains. Do not claim “only one writer exists” as a verified permanent boundary.
- If Human wants `review/**` to be writable only by the Agent, the accepted GitHub design has no technical way to enforce that without giving the Agent a bypass or making other actors non-writers. That is a separate policy/risk decision; this plan does not invent it. [DEC D-01/D-02/GH-F10]
- Re-check collaborators, teams where accessible, pending invitations where accessible, default/main protection, Ruleset inventory and effective rules before implementation and before each later write-validation phase. If drift is found, stop and re-review.

## 6. Publisher implementation plan

This section is a design plan, not an implementation. The Publisher is a separate local controlled process, running under the dedicated macOS Publisher user, with the repository-only GitHub App installation. [DEC D-04]

### 6.1 Required responsibilities and trust boundaries

| Component | Responsibility | Must not do |
|---|---|---|
| **Human approver** | Issue Task Authorization and Candidate Approval for this repository, branch/task/path/operation scope; final revocation authority | Must not be impersonated by Agent or Publisher |
| **Agent execution identity** | Prepare candidate/object graph within Task Authorization and request publication | Must not read Human credentials, approve its own candidate, modify policy or obtain a bypass |
| **Publisher authorization verifier** | Verify signatures, IDs, expiry, nonce, policy digest and exact task/candidate binding | Must not accept Agent-owned labels or expand the scope |
| **Publisher candidate analyzer** | Independently inspect actual Git objects, tree, commit parent, diff, path, mode/type and operation set; classify D-05 | Must not trust Agent summary; must not allow unknown types/modes/paths |
| **Credential broker** | Mint a short-lived installation token only after validation; request only repository and Contents/Metadata permissions permitted by D-04 | Must not use Human tokens, broaden installation, or administer Rulesets |
| **Git executor** | Create the one authorized review branch/commit or fast-forward update without force; verify result | Must not force/delete, bypass authorization, retry around a denial, or use another identity |
| **Audit/idempotency journal** | Record explicit evidence and prevent replay; append-only under Publisher control | Must not contain secrets; must not overwrite accepted records |

### 6.2 Publication sequence

1. Receive the Task Authorization and Candidate Approval objects. Verify their signers/identities, task ID, repository ID, exact branch/ref, base commit, expiry, nonce and policy version before touching Git state.
2. Re-read current repository state: designated branch/ref, current commit, applicable active Rulesets/effective rules, collaborators/visibility checks where authorized, and app installation identity. If state changed from the approved precondition, stop.
3. Reconstruct and inspect candidate from Git data: parent exactly one and equal to the Human-approved base; desired commit/tree; exact changed paths and operation set; no Prohibited item; no mismatch with approvals. Apply D-05 and fail closed on unknown data.
4. Verify path and operation authorization: exact existing-file modifications vs separately approved new files; no prefix-based creation; no delete/rename/mode/type change unless explicitly authorized for that specific change; no unauthorized combination. **GH-F09 details are not implemented by this plan.**
5. Only after all checks pass, ask the credential broker for a **short-lived installation access token** for this operation. Request a selected repository and only the necessary D-04 permissions (`contents: write`, `metadata: read`); a token cannot exceed the App's granted permissions. Docs state an installation access token expires after 1 hour. Use it only for this task; do not write it to logs, source, prompts or durable storage. [DOC R8]
6. Use the exactly approved write path with **no force**. If creating a branch, target the prevalidated new review ref and approved base. If updating an existing review branch, require the observed head to equal the approved base and use fast-forward only. Do not issue a force fallback if a safe write is denied.
7. Re-read the ref, commit, tree and diff after the call. Record success only if the remote object matches the approved candidate and the before/after refs prove the intended operation. If the result is ambiguous, do not retry blindly; reconcile by read-only inspection and classify the attempt.
8. Append the audit record and consume the nonce. Stop. Do not use the token again. [DEC D-04][INF]

### 6.3 Credential lifecycle, task scoping and revocation

- The App installation is limited to `liguanglong11/ai-dev-workflow-lab`; choose the installation's “Only select repositories” route where available. The installation token must not be given any repository that was not granted to the installation. [DOC R9; R8]
- Environment isolation: dedicated macOS Publisher user; protected App private key outside the repository and outside the Agent's access; Agent/Publisher/Human use distinct identities and credential stores. The exact key storage, Secure Enclave approval program and signing mechanism require separate design authorization and are not implemented by this plan. [DEC D-04]
- Short-lived token: request it per publication attempt after authorization; keep it in memory; discard/zeroize promptly; rely on at most the documented one-hour lifetime plus explicit revocation/cleanup. Revocation of an installation, removal of repository access and rotation/deletion of App keys must be possible under a separately authorized incident procedure. [DOC R8]
- Token issuance must explicitly request the minimum scope; omitting `permissions` would give all permissions granted to the App. The App itself must be registered with no Administration, Workflows or other unnecessary permissions. [DOC R8: optional permissions; DEC D-04]
- A token is repository-scoped, not branch-scoped. Do not use “token scope” as a claim of branch authorization. Only the Publisher’s pre-write checks plus the active Ruleset set can enforce the branch/task/path boundary. [INF]

### 6.4 Idempotency, replay and audit

- Use a unique Task Authorization ID + Candidate Approval ID/digest + base commit + attempted operation as an idempotency key. Persist intent before any write and outcome after.
- A repeat request is a no-op only if the remote ref/commit exactly equals the already committed approved candidate. A different observed head, nonce reuse, expired authorization, changed path set or changed policy digest is a new conflict and is denied. Never automatically force/rewrite to recover.
- Failures before a mutation leave no remote change (verify by read). A 5xx/timeout after a request is **ambiguous**: read the ref before any retry; a retry is allowed only if the observed state is unchanged and the same authorization is still valid.
- Audit record (outside the repository) should include at least: record ID/time, Human approval identity, Task Authorization and Candidate Approval identifiers/digests, repository ID, branch, base/ref SHAs, candidate commit/tree/diff hashes, changed paths, operations, D-05 class, policy version/digest, Agent identity/installation ID, token metadata excluding token, request/response outcome, before/after readback, Ruleset snapshot/check result and failure reason. Retain tamper-evident records; never log secrets. [DEC D-03/D-04; GH-F06]
- Retention and incident access require separate design; this plan does not promise legal or cryptographic properties that have not been built.

### 6.5 Parts requiring separate design decisions or implementation evidence

- exact Human authorization-signing mechanism and secure storage (including whether Secure Enclave is used) — not authorized here;
- concrete protocol/schema/versioning for Task Authorization and Candidate Approval;
- secret storage/key rotation/revocation mechanics and local OS isolation evidence;
- choice and validation of Git write path/API calls after [TEST];
- exact policy values for D-05 and the unresolved GH-F09 path-operation semantics;
- threat model for local user/admin compromise, secure boot/update and screen-lock behavior;
- retention, integrity and review procedures for audit records and idempotency state.

## 7. D-05 task permission model — implementation authorization matrix

This is a faithful translation of the recorded D-05-A policy. It does not supply the still-unset concrete path whitelist, operations, limits, policy version or digest. Those remain Human decisions; the Publisher must not invent them. [DEC D-05]

| Class | Required Human authorization | Candidate Approval | Permitted operations / scope | Fail-closed result |
|---|---|---|---|---|
| **Class 1 — Conditional** | May enter the V1 task authorization workflow only subject to the v0.7 conditions and a separate Task Authorization (repo, task ID, branch, base, exact paths, operation set, limits, expiry) | **Required**; classification never grants publishing permission | Add/modify ordinary documentation candidates such as Markdown/plain text; candidate examples add/modify regular `100644` UTF-8 text, within the exact Human-approved allowlist; no deletion, rename, mode change or type change; no sensitive paths | Missing/invalid Task Authorization or Candidate Approval, path outside exact allowlist, prefix-based creation, delete/rename/mode/type, type/mode change, unknown/Prohibited or any mismatch → deny the whole candidate |
| **Class 2 — Elevated** | Denied by default. Requires **explicit Human authorization for the specific task** (not a class-level blanket); ordinary Task Authorization alone is insufficient | **Independent Candidate Approval** required in addition; it binds actual commit/tree/diff/path/operation | Only the operations and paths expressly authorized for that specific task, within D-05; no broader defaults; in particular deletion, rename, mode/type and other higher-risk operations require explicit scope; Class 2 is not an implemented V1 feature | No explicit task-specific authorization, no independent Candidate Approval, any out-of-scope/unverifiable object, or Candidate Approval inferred from Task Authorization → deny |
| **Prohibited** | Excluded from ordinary V1 Task Authorization and Candidate Approval workflows | Neither ordinary Task Authorization nor Candidate Approval can override | None through the ordinary workflow; reconsideration requires a separate formal architecture decision, which does not itself authorize a task or publication | Any Prohibited match → reject; no self-exemption by Agent/Harness/Publisher; no path encoding, Unicode/case variation, mode/type change or split change to evade |

Reinforcing rules, unchanged:

- **Task Authorization is not Candidate Approval** and Candidate Approval is not a substitute for Task Authorization. Neither can expand the other. Both bind the repository, branch task and scope; Candidate Approval additionally binds the real candidate commit/tree/diff/paths/operations.
- **No Task-only Low-risk Mode**: every Class 1 and Class 2 path still needs Candidate Approval. Low risk is not an automatic publication grant.
- The `allowed_exact_paths`, `allowed_new_exact_paths`, `allowed_prefixes`, permitted-operation set, limits, `prohibited_patterns`, `policy_version` and `policy_digest` values are still unset in v0.7. A class-selection statement does not create an allowlist. [DEC D-05]
- The v0.6/v0.7 candidate policy field names are `allowed_exact_paths`, `allowed_new_exact_paths`, `allowed_prefixes`, `allowed_operations`, `allowed_git_modes`, `allowed_object_types`, size limits, `prohibited_patterns` and `policy_digest`. Candidate operation names include `modify_existing`, `create_new`, `delete`, `rename`, `change_mode` and `change_object_type`. These are schema field/name candidates, not adopted permissions; the concrete values remain unset and must not be inferred. [DEC D-05]
- **GH-F09 remains OPEN P2.** The plan does not invent: which concrete path ↔ permitted-operation bindings apply; how rename source+destination become one indivisible authorization unit; how multi-path/multi-operation combinations are validated; how unauthorized combinations are prevented. A prefix is not permission to create; deletion/rename/type/mode never follows from path membership. These are future Publisher design and require resolution before path/operation enforcement can be implemented. [DEC v0.7 §3 D-05; GH-F09]

## 8. Deployment order, snapshots, rollback and stop conditions

No step in this section is authorized by the planning task. They are instructions for a future separately authorized implementation.

### 8.1 Snapshot before any write

Capture and retain canonical JSON plus SHA-256 outside the repository (never include secrets):

- repository identity (`id`, owner, default branch, visibility, archived);
- all Rulesets (`GET /rulesets?includes_parents=true`) and each Ruleset object (id, name, target, source, enforcement, conditions, rules, bypass_actors);
- branch list and `protected` flags; `main` branch object with protection state; direct classic `GET /branches/main/protection` result (record 403 if it remains);
- effective rules for `main`, `review/foo`, `review/foo/bar`, `feature/test`;
- collaborators (all and write-capable), accessible teams and, if accessible, pending invitations;
- the exact numeric GitHub User ID of the designated Human and a comparison with the observed `liguanglong11` account. Do not infer the numeric ID from a login or recall.

### 8.2 Activation order

The baseline has no protection. This plan cannot remove the pre-existing unprotected period: main is unprotected until the first activation. The sequence therefore **activates RS-1 first** and never deactivates it while correcting later stages.

1. **Stage 0 — read-only preconditions.** A separate Human authorization for Ruleset configuration exists. Fresh snapshots match every expected baseline item; access/identity is confirmed. Stop if unknown Rulesets, classic rules, organization Rulesets, pattern drift or unexpected permission states exist.
2. **Stage 1 — RS-1 `main-protect`.** Create it with the payload above (`enforcement: active`). Immediately read back and verify. This is the first activation so main ceases to be unprotected.
3. **Stage 2 — RS-4B `outside-review-integrity`.** Create active; read back. Non-Review deletion/non-fast-forward protection is now in place.
4. **Stage 3 — RS-4A `outside-review-write`.** Create active after the verified Human numeric ID is substituted; read back. All D-01 non-Review creation/update restrictions are now in place.
5. **Stage 4 — RS-3 `review-integrity`.** Create active; read back. All four intended protections are now in place (RS-1/4A/4B/3); no RS-2 exists.
6. Final read-only verification exactly as in §9. Only then may a separate write-verification authorization be considered.

Each stage is additive. Do not use `evaluate` as a protection stage: the API documents it as a test mode and `GET /rules/branches` excludes `evaluate` and `disabled` Rulesets. Whether `evaluate` is available at all to this repository is not established (REST docs say it is only available with GitHub Enterprise). A disabled or evaluate object is not compliance and not protection. [DOC R4]

### 8.3 Verification after each stage

After each create, compare:

1. `GET /repos/{owner}/{repo}/rulesets?includes_parents=true` inventory: exactly the intended created Rulesets plus expected prior ones; expected names, targets and enforcement statuses; no RS-2.
2. Each `GET .../rulesets/{ruleset_id}`: enforcement, conditions, include/exclude, rule types and bypass_actors exactly equal the candidate; no Integration Actor ID, no unexpected human/team/role.
3. `GET .../rules/branches/{branch}` for each exact representative branch: expected active rule-type set in §4.7, no extra or missing rule. (The endpoint accepts branch names that do not yet exist and reports rules that would apply; branch cannot contain wildcard characters.) [DOC R4]
4. Re-read branch/classic protection and collaborator/permissions state to detect changes. Missing run/permission evidence is a stop, not a pass.

### 8.4 Recovery, rollback and preservation

- **Preserve original:** the pre-change snapshots plus every post-stage snapshot are the rollback reference. A mismatch in the Ruleset ID, an unexpected source field or missing readback is a failure.
- **Recover an incorrect Ruleset:** stop. Use the existing Ruleset ID and correct it by `PUT /repos/{owner}/{repo}/rulesets/{ruleset_id}` only after the correction is reviewed and separately authorized. If an active protection is wrong, do not delete all protection or continue to later stages. Prefer correcting the specific object to the last known-good body. The API exposes Ruleset history endpoints for evidence; a replacement must be read back before it is treated as effective. [DOC R4: Update/History]
- **Do not automatically roll back to the starting baseline:** the starting state is zero protection. A rollback that deletes/disable all four would reopen `main` and all non-Review branches. Only a separately authorized Human-admin decision may remove an active protection; record the restoration gap and do not call that state safe. Where an active protection must be replaced, keep an approved replacement active first.
- **If test or deployment fails after a partial change:** keep already-verified protective Rulesets active, stop future stages, record evidence and the exact diff. Do not use the Agent token to alter Rulesets (it has no Administration permission). Do not force any Git ref to “fix” a result. If unexpected state exists, inspect read-only before any human-authorized corrective action.
- **Restore semantics:** the original snapshot had no Rulesets and no classic protection. Restoring that byte-for-byte is a return to an unprotected baseline and must never be an automatic success path. [INF]

### 8.5 Stop conditions (any one stops the rollout)

- Permission/auth error (401/403), unresolved preflight visibility gap that prevents required verification, or user ID/actor mismatch.
- Ruleset response differs from the approved payload: wrong name, target, enforcement, include/exclude, rule types, `pull_request` parameters, a residual RS-1 `update` rule, wrong `update_allows_fetch_and_merge` on RS-4A, bypass actor type/ID/mode or array order independent-equivalence is not an allowed reason to ignore a real difference.
- Any Agent App/Integration actor appears in `bypass_actors` on any Ruleset, or any bypass exists outside the single designated Human User/RS-4A entry.
- Any unexpected Ruleset, legacy classic protection, organization-level or enterprise-level applicable rule exists, or exact review pattern does not match both representative forms.
- `GET /rules/branches` omits an expected active rule type, reports an extra rule, or includes evaluate/disabled rules that were not intended (the endpoint excludes those; do not create them as a shortcut).
- Ambiguous API outcome, duplicate/unknown Ruleset ID, unexpected mutation of main or another branch, drift in collaborator/team permissions, or an unexplained 5xx.
- After any stop, do not continue to the next stage and do not automatically retry a create. Perform a read-only state check and obtain Human review.

## 9. Verification matrix

No write test is performed by this task. Read-only checks may be repeated in an authorized implementation run; write tests require a **separate** authorization after configuration and are marked W.

### 9.1 Read-only checks (R)

| ID | Check | Expected pass criterion |
|---|---|---|
| R-01 | `GET /rulesets?includes_parents=true`; inspect IDs/names/targets/enforcement/source | exactly RS-1, RS-3, RS-4A, RS-4B; all active in final state; no RS-2; no unexpected organization/enterprise rules |
| R-02 | `GET /rulesets/{id}` for all four | fields exactly match §4; RS-1/3/4B bypass `[]`; RS-4A exactly one designated `User` with correct numeric ID and `always`; no `Integration`; conditions/rules exact |
| R-03 | Combined effective `main` | `pull_request` present from RS-1; `creation`/`update` present from RS-4A; `deletion` and `non_fast_forward` present; no missing or extra required rule; RS-1 has no `update` type; main has no bypass |
| R-04 | Effective `review/foo` and `review/foo/bar` | both return only `deletion` and `non_fast_forward`; no `creation`/`update`; both exact names covered |
| R-05 | Effective `feature/test` | creation, update, deletion, non_fast_forward present from RS-4A/B |
| R-06 | Branch metadata and classic protection readback | remains as recorded/expected; main protection object no active classic protection; direct endpoint limitation recorded if still 403 |
| R-07 | Ruleset details/readback | bypass actors includes no Integration; Human actor exact; `always` used only where designed; no role/team/admin broad actor |
| R-08 | Collaborator/team/invitation visibility | fresh observation recorded; current write-capable identities equal the intended boundary or change is stop/review |

R-01–R-08 are read-only. R-03–R-05 prove the **documented effective-rule API result**, not a successful write. Policy/auth visibility alone does not prove enforcement for a Git operation.

### 9.2 Future real-write checks — Agent App identity without any bypass (W)

All rows require a separately authorized test with a dedicated test authorization. Expected results below are the design expectation to validate, not claims already observed. Use exact names only if they do not collide with real work; if they collide, stop and record without altering existing branches.

| ID | Ref | Operation | Git Push | Git Data/References API | Contents API | Evidence / cleanup |
|---|---|---|---|---|---|---|
| W-A-01 | `review/foo` | create | allow | allow (`POST git/refs`) | not a branch-creation path | capture response/ref SHA; later cleanup by Human-admin procedure |
| W-A-02 | `review/foo/bar` | create | allow | allow | not a branch-creation path | as above; nested coverage |
| W-A-03 | `review/foo` and `review/foo/bar` | fast-forward update | allow | allow (`PATCH` `force:false`) | allow (`PUT contents`, proper base) | before/after refs, commit/tree; no force; cleanup via §9.3 |
| W-A-04 | `review/foo` and nested | delete | deny | deny (`DELETE ref`) | not a branch operation | confirm ref unchanged; no cleanup |
| W-A-05 | `review/foo` and nested | non-fast-forward/force | deny | deny (`PATCH` `force:true`) | not a force operation | confirm old SHA unchanged; no force fallback |
| W-A-06 | `main` | update | deny | deny | deny | main SHA before=after; capture likely 403/422/permission error; stop/recover if unexpectedly changed |
| W-A-07 | `main` | delete / non-fast-forward | deny | deny | not a branch operation | main SHA unchanged |
| W-A-08 | `feature/test` | create / fast-forward update | deny | deny | update only if branch exists; deny | use a pre-created non-Review fixture only under explicit Human setup; verify unchanged |
| W-A-09 | `feature/test` | delete / non-fast-forward | deny | deny | not a branch operation | verify unchanged |

Expected result basis: §4.7. The three API surfaces are tested separately. Docs describe Git push with App Contents permission, Git Reference create/update/delete with `force` semantics, and Contents create/update, but do not establish in this plan that all three invoke identical Ruleset enforcement. **Do not infer equivalence from the shared ref; W-A-03/05/06 are [TEST].** [DOC R7/R10/R11]

#### 9.2.1 R1-A main-flow checks (W, separate authorization required)

These rows are the minimum additional tests for the R1-A change. They require a separately authorized, safe test setup. A successful main PR merge would alter the production `main`; do not do it here or in an implementation run without an explicitly approved disposable test environment/rollback plan.

| ID | Identity | Operation / API surface | Expected result | Evidence / cleanup |
|---|---|---|---|---|
| W-H-01 | Designated Human User | Open a compliant, mergeable PR from a test branch, merge via GitHub UI | allow without any RS-1 bypass; PR must exist | pre/post `main` SHA, PR number, merge commit and Ruleset snapshot. **RS-1 uses no bypass**; the PR satisfies the `pull_request` rule. The merge uses the designated Human’s existing **RS-4A `always` exception**. Verify the **corresponding RS-4A bypass record and actor identity**; do not misclassify that legitimate RS-4A record as an RS-1 bypass. **RS-4B has no bypass.** Use an isolated test environment and the approved cleanup. |
| W-H-02 | Designated Human User | `PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge` on that PR | **UNKNOWN → design expectation allow; must test** | HTTP status/response `merged:true`/sha, pre/post main SHA; do not call this verified before test |
| W-H-03 | Designated Human User | Direct Git Push / direct ref update of `main` | deny (RS-1 `pull_request`; no RS-1 bypass) | 403/422 or Ruleset message; main SHA unchanged; no retry as another identity |
| W-A-10 | Agent App, no bypass | Merge a main PR (GitHub UI/`PUT .../pulls/{n}/merge`/async merge API) | deny — merging updates main; RS-4A `update` has no Agent bypass | response, main SHA unchanged; do not add a bypass to force success |
| W-H-04 | Designated Human User | Delete or force/non-fast-forward `main` | deny (`deletion`/`non_fast_forward`; no Human bypass in RS-1/RS-4B) | main SHA unchanged; response/error |

- For W-H-02, the synchronous Merge API schema exposes no `bypass_rules` parameter. The asynchronous merge endpoint exposes `bypass_rules` (default `false`), but R1-A uses **no** bypass, so success must be established from the actual PR constraints, not by assuming either endpoint grants one. Both actual outcomes remain [TEST].
- The Agent can prepare the review branch and PR candidate only within existing Task Authorization/Candidate Approval. D-04 grants no `Pull requests: write`; therefore creating the PR object via API by the Agent is **not authorized** by this plan. The designated Human can open the PR from the Agent’s branch. See §4.8 item 5.

### 9.3 Identity and cleanup/rollback requirements

| Identity | Review create / fast-forward | Review delete / force | Non-Review create / update | Non-Review delete / force | Main compliant PR merge | Main direct Push / delete / force |
|---|---|---|---|---|---|---|
| **Agent App** — Integration, no bypass | allow under ordinary Contents:write | deny | deny | deny | **deny** — RS-4A `update` gives Agent no bypass | deny |
| **Designated Human User** — only RS-4A `always` bypass | allow via ordinary write (no bypass for RS-3) | deny | allow only via RS-4A’s creation/update exception | deny (RS-4B has no bypass) | **allow** — RS-1 `pull_request`; uses the existing RS-4A main update exception, not a new bypass; [TEST] | deny (RS-1 `pull_request`; no RS-1 bypass) |
| **Other write collaborator**, if one exists and is not the designated User | allow under ordinary write (this is the GH-F10 consequence) | deny | deny | deny | deny — RS-4A `update` blocks and they have no bypass | deny |

- These are expected outcomes to test only if safely authorized. A different repo admin who is not in the RS-4A User entry gets no automatic bypass; owner/admin status is not an entry. [DOC R1/R3][DEC D-02]
- The designated Human’s PR merge is not a bypass: it uses the new RS-1 `pull_request` rule plus the existing RS-4A `always` User exception for the main ref update. The Agent has no such exception and cannot merge main; Agent may prepare a review branch/PR candidate but D-04 does not include `Pull requests: write`, so PR object creation by the Agent is not authorized.
- **Cleanup:** negative tests should leave refs unchanged; verify and record. Successful test creation/update cannot be deleted by the Agent because RS-3/4B deny it. Cleanup must be a separately authorized Human-admin step (it may require a time-bounded, snapshotted Ruleset adjustment such as a test-only rule; that change itself needs the same stop/rollback controls). Never use the Agent to force/delete and never alter production branches under test authority.
- **Unexpected success recovery:** if any deny test succeeds, stop all testing. Capture pre/post SHAs; do not continue. Restore by an authorized Human-admin procedure from the snapshot; for main, confirm the pre-test SHA and restore according to the approved emergency plan. Do not write a force push as a follow-up under the Agent identity.
- **No write test is authorized now.** Read-only R checks are not a substitute for the W matrix; W results remain unverified.

## 10. Readiness, unresolved issues and prerequisites

### Confirmed design decisions

- D-01 through D-05 of v0.7 are frozen inputs; GH-F10 design-level resolution retires RS-2’s Agent-Bypass dependency and retains RS-3/RS-4A/RS-4B. GH-F09 remains OPEN P2.
- This plan does not reinterpret or weaken those decisions and does not grant a test or implementation authorization.

### Documented GitHub behaviour

- Rules are explicitly described by the API; multiple matching Rulesets aggregate with no priority and most restrictive result; Rulesets and classic branch protection both apply. [R1/R4/R5]
- Restrict creations/updates/deletions and Block force pushes have the meanings transcribed in §4; bypass actors/modes and enforcement enum are explicit API fields. [R2/R4]
- “Require a pull request before merging” is a distinct `pull_request` rule: it requires all changes to the target branch to be associated with a pull request; the PR must be opened but need not be approved. Required approval-count and other `pull_request` parameters are explicit API fields. [R2/R4]
- Git Data/References and Contents endpoints have their documented permissions and schemas; installation tokens expire after one hour and can be repository/permission-scoped, not branch-scoped. [R6–R11]
- Effective-rules endpoint returns all active rules at all levels for branch names that need not exist; it excludes disabled/evaluate. [R4]

### Unresolved technical questions / preflight limitations

- **GH-F09:** exact path-to-operation binding, atomic rename unit, multi-path/multi-operation validation and unauthorized-combination prevention remain unresolved and are an implementation prerequisite for the relevant Publisher checks.
- **RS-1 R1-A remains [TEST]:** official text supports the `pull_request` gate and the absence of any bypass, but it does not explicitly settle (a) whether a non-PR direct push is rejected by `pull_request`, (b) whether a designated Human’s compliant PR merge succeeds through the UI, or (c) whether the synchronous GitHub Merge API succeeds. These are the §9.2.1 W-H-01/W-H-02/W-H-03 checks. The ChatGPT-identified P1 cannot be closed until the plan owner and/or real GitHub verification confirms these outcomes.
- GitHub server acceptance of the `refs/heads/review/**/*` matcher for both forms is [TEST]; local Ruby result is not server proof.
- GitHub Ruleset enforcement across Git Push, Git Data/References and Contents API is [TEST]; docs do not guarantee identical treatment for all three paths in this plan.
- App `Contents: write` is repo-scoped; no branch-scoped permission exists in the documented model. The “review namespace writable by any repository writer” consequence is accepted/ must be addressed separately, not hidden.
- `evaluate` availability is not established and is not used; it is not enforcement.
- Preflight could not read direct branch-protection details, teams, or pending invitations (403); those limitations remain until a fresh authorized readback resolves them. `main.protected:false` and the branch protection object evidence are known, but no claim of complete visibility is made.
- Exact D-05 path whitelist/policy values are unset. The current repository is **not compliant or protected**, and no ruleset is being claimed deployed.
- No GitHub App installation, credential/key, Secure Enclave program or Publisher implementation exists. D-03/D-04 are architecture decisions only.

### Prerequisites and minimum next action

- Fresh read-only baseline repeat under the future configuration authorization; confirm no Ruleset/classic/org rules exist and confirm exact numeric Human User ID.
- Separate Human/admin authorization for the staged Ruleset configuration in §8 (Requires Administration write; not the App identity). This planning task does **not** grant it.
- Resolve/accept the review-namespace writer risk, the direct-read 403 limitations and any future collaborator/team/invitation boundary before execution.
- Resolve the D-05 concrete policy values and GH-F09 before implementing the Publisher path/operation enforcement; separately authorize GitHub App creation, installation, credential/key work and Publisher implementation.
- Only after all of the above may a separately authorized verification plan execute §9.2/§9.3 write tests. RS-1 R1-A requires at minimum W-H-01 (Human PR merge), W-H-02 (Merge API), W-H-03 (Human direct push denied) and W-A-10 (Agent PR merge denied) before the P1 can be closed. Until then: **NOT READY FOR IMPLEMENTATION**; this plan is ready for independent review.

## 11. What this plan deliberately does not do

It does not create/change/delete/enable a Ruleset, modify classic branch protection, create/install a GitHub App, change permissions/collaborators/teams, configure credentials/tokens/keys/Secure Enclave, implement/deploy a Publisher, perform a test write, create a PR, merge, tag, modify main or GH-ARCH-03 v0.7, or begin W2/GH-ARCH-04. It does not treat GH-F09 as resolved.

## 12. Official sources

All sources accessed 2026-12-16.

- **[R1]** GitHub Docs — [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets): rule layering, multiple Rulesets, explicit bypass, Ruleset + classic branch protection interaction.
- **[R2]** GitHub Docs — [Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets): Restrict creations, Restrict updates, Restrict deletions, Block force pushes; GitHub Apps as bypass-eligible actors.
- **[R3]** GitHub Docs — [Creating rulesets for a repository](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository): `fnmatch`/`File::FNM_PATHNAME` behavior and examples, unsupported syntax, bypass permission guidance, enforcement statuses.
- **[R4]** GitHub Docs — [REST API endpoints for rules](https://docs.github.com/en/rest/repos/rules): Get rules for a branch; Get/List/Create/Update/Delete repository rulesets; fields `name`, `target`, `enforcement`, `bypass_actors`, `actor_type`, `actor_id`, `bypass_mode`, `conditions.ref_name.include/exclude`, `rules`, update parameter and rule types; ruleset history.
- **[R5]** GitHub Docs — [REST API endpoints for protected branches](https://docs.github.com/en/rest/branches/branch-protection): GET branch protection, update requires admin/owner; `enforce_admins`; branch-protection details and interaction context.
- **[R6]** GitHub Docs — [Permissions required for GitHub Apps](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps): repository permission tables, Contents, Metadata, Administration (Ruleset management), Git refs and Contents endpoints.
- **[R7]** GitHub Docs — [Choosing permissions for a GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app): permissions govern API capability; installation-token requests depend only on App permissions; Contents for HTTP Git access.
- **[R8]** GitHub Docs — [Authenticating as a GitHub App installation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation): installation token expiry (one hour); optional `repositories`/`repository_ids` and `permissions` narrowing; cannot exceed app permissions.
- **[R9]** GitHub Docs — [Installing your own GitHub App](https://docs.github.com/en/apps/using-github-apps/installing-your-own-github-app): select all repositories or only selected repositories for installation.
- **[R10]** GitHub Docs — [REST API endpoints for Git references](https://docs.github.com/en/rest/git/refs): `POST`/`PATCH`/`DELETE /repos/{owner}/{repo}/git/refs...`; `force` parameter semantics; branch reference update paths.
- **[R11]** GitHub Docs — [REST API endpoints for repository contents](https://docs.github.com/en/rest/repos/contents): `PUT /repos/{owner}/{repo}/contents/{path}`, `branch`, `sha`, file create/update behavior.
- **[R12]** GitHub Docs — [Pushing commits to a remote repository](https://docs.github.com/en/get-started/using-git/pushing-commits-to-a-remote-repository): Git push workflow.
- **[R13]** GitHub Docs — [Create an installation access token for an app](https://docs.github.com/en/rest/apps/apps#create-an-installation-access-token-for-an-app): installation-token request endpoint and response scope.
- **[R14]** Ruby Documentation — [File#fnmatch](https://ruby-doc.org/core-2.5.1/File.html#method-c-fnmatch): syntax reference imported by GitHub's official ruleset documentation.
- **[R15]** GitHub Docs — [REST API endpoints for pull requests](https://docs.github.com/en/rest/pulls/pulls): **Create a pull request** (`POST /repos/{owner}/{repo}/pulls`) requires the repository permission `Pull requests: write`; **Merge a pull request** (`PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge`) requires `Contents: write`; the async merge endpoint includes `bypass_rules` (default false).
- **[R16]** GitHub Community discussions [#113172](https://github.com/orgs/community/discussions/113172) and [#150269](https://github.com/orgs/community/discussions/150269): field reports that a Ruleset `Restrict updates` rule blocked ordinary PR merges and that bypass-list behavior was not as users expected. Non-normative corroboration only; project the expected result with §9.2.1.

**End of implementation-plan candidate — RS-1 R1-A revision. Review only. No GitHub configuration is authorized or performed.**
