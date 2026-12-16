# AI-DOS — GH-ARCH-03 v0.6 Revision Report

- Report ID: **GH-ARCH-03-DCR-CANDIDATE-06-REVISION-REPORT**
- Date: **2026-12-16** (Asia/Shanghai)
- Model: **DeepSeek V4.1 Flash High**
- Status: **CANDIDATE TEXT REVISION REPORT — NOT HUMAN DECISION, NOT IMPLEMENTATION AUTHORIZATION**
- Target candidate: `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.6.md`
- Source baseline: `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.5.md`

This report documents the limited v0.6 revision addressing GH-F07 and GH-F08 only. It is a candidate-text revision, not a Human decision, implementation authorization, or architecture acceptance.

## 1. Baseline and output integrity

### 1.1 Baseline verification

| File | Lines | Bytes | SHA-256 | Result |
|---|---:|---:|---|---|
| v0.1 `...-CANDIDATE.md` | 459 | 54,146 | `d1946eaa367fbb611193dfccafa030223ec8347982794b3f6fb19013fbbcd628` | unchanged |
| v0.2 `...-CANDIDATE-v0.2.md` | 615 | 74,891 | `bcf9dad9277564b876054ddf3b97d2d13a3fab221b2dae8540acf269851a2774` | unchanged |
| v0.3 `...-CANDIDATE-v0.3.md` | 677 | 86,217 | `b3ebe95fb92acd91f6edf03f23765d7e9ee6f302a95f4f7582de990999bee826` | unchanged |
| v0.4 `...-CANDIDATE-v0.4.md` | 771 | 101,027 | `f97cd996d68d678bcd735779fbbb972d1b6545dce093ac383189565e07dbeae8` | unchanged |
| v0.5 `...-CANDIDATE-v0.5.md` | 783 | 104,080 | `6d8522b6f4b7c3c380a07eaf70516f30ea6d1307a3954a26ac2d7f1e5caf01ce` | **matches expected**; unchanged |

The supplied v0.5 baseline SHA-256 matched exactly before v0.6 was created. The public v0.5 Raw file on `review/ai-dos-gh-arch-03-v0.5` was also read and returned the same SHA-256. v0.1–v0.5 were not overwritten, renamed, deleted or otherwise modified.

### 1.2 v0.6 output

| File | Lines | Bytes | SHA-256 |
|---|---:|---:|---|
| `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.6.md` | **823** | **114,673** | `0db640dd6e406a8bc4cc8f42e44c7c349f178442707709ef7df1744cbfd73cbd` |

The report's own final metrics are stated in the delivery message.

### 1.3 Diff size

v0.5→v0.6 is **9 unified-diff hunks, +42 additions / −2 deletions**. The edits are confined to the version/record metadata, the GH-F07 §10 publication-history text, the GH-F08 path/operation policy wording, and directly related version/consistency/unverified notes. No other design conclusion was changed.

## 2. GH-F07 — §10 GitHub publication-authorization history

### 2.1 What was corrected

v0.5's `GitHub Review Branch publishing: NOT AUTHORIZED` was accurate for the v0.5 generation round. It was not, however, the full later history: after v0.5 was generated, the Human separately authorized publication of only the single v0.5 candidate file to `review/ai-dos-gh-arch-03-v0.5`, and that publication was completed by commit `33823bdda2477decd63bacc26297c44946199183`.

v0.6 **preserves** the historical v0.5 generation-time NOT AUTHORIZED state and adds the later limited authorization and the completed fact. It does not rewrite the earlier state as if permission had existed then.

### 2.2 Before → after

**Before (v0.5 §10, line 757):**
> `- **GitHub Review Branch publishing: NOT AUTHORIZED**`

**After (v0.6 §10 lines 787–788):**
> `- **GitHub Review Branch publishing at v0.5 generation: NOT AUTHORIZED (historical)** — the later limited authorization and completed single-file v0.5 review publication are recorded in GH-F07 below; no general or automatic publishing authority exists`
>
> `- **Limited v0.5 single-file review publication: COMPLETED under separate specific Human authorization (GH-F07)** — branch review/ai-dos-gh-arch-03-v0.5, commit 33823bdda2477decd63bacc26297c44946199183; this does not authorize other files, branches or general publication`

**New v0.6 §10 subsection (lines 790–795), `GH-F07 — GitHub review-branch publication authorization history`:**

1. **At v0.5 candidate generation:** publishing was **NOT AUTHORIZED** — accurate generation-time state, preserved as history.
2. **Later Human authorization — limited single-file scope:** on a later date (2026-12-16, Asia/Shanghai per the record) the Human expressly authorized only the single v0.5 candidate file for the specified `review/ai-dos-gh-arch-03-v0.5` branch for independent review. This did not approve GH-ARCH-03, decide D-01–D-05, authorize GitHub App/Ruleset/Secure Enclave/Publisher work, any other repository write, or W2 actual write.
3. **Completed publication fact:** commit `33823bdda2477decd63bacc26297c44946199183` (parent `8cbc46f920fed29cc8683e8a667b794052f6165e`, main) added only the single v0.5 file; main and other files were unmodified. The published file is 783 lines, 104,080 bytes, SHA-256 `6d8522b6f4b7c3c380a07eaf70516f30ea6d1307a3954a26ac2d7f1e5caf01ce`; downloaded Raw content matched local byte-for-byte.
4. **Still not authorized by that limited act:** GH-ARCH-03 formal acceptance; any D-01–D-05 decision; GitHub App creation/configuration; Ruleset configuration; Secure Enclave key/approval-program deployment; Publisher implementation; general/automatic review-branch publishing; any other file/branch/repository write; W2 actual write; GH-ARCH-04. All remain NOT AUTHORIZED.

The historical generation-round paragraph was relabeled “The v0.5 generation round did only: …” and explicitly states that its “No Computer Use” sentence refers to that generation round; the later separate publication is recorded in GH-F07. A new paragraph states that v0.6 addresses only GH-F07/GH-F08 and adds no decision, recommendation, implementation or authorization beyond the candidate text.

### 2.3 Boundary check for GH-F07

The limited v0.5 permission is not represented as GH-ARCH-03 acceptance, any D-01–D-05 Human choice, GitHub App or Publisher authorization, general repository write authority, a general/automatic review-branch publishing capability, or W2 actual-write authorization. History was not rewritten.

## 3. GH-F08 — allowed_prefixes and operation-specific authorization boundary

### 3.1 Policy schema change

`allowed_new_exact_paths: []` was added to the candidate policy JSON immediately after `allowed_exact_paths`. This separates new-file creation from modification of existing files. Empty means deny; the field is a candidate data structure only and is **not implemented**.

No existing Class 1, Class 2 or Prohibited definition was loosened.

### 3.2 Before → after policy bullets

**`allowed_exact_paths` — before:**
> "exact normalized relative path list (the only default for a whitelist). Empty means deny."

**After:**
> "exact normalized relative path list for **modification of already-existing files** when allowed_operations explicitly includes modify_existing. It is not a permission to create a file. Empty means deny."

**`allowed_prefixes` — before:**
> "allowed only if genuinely necessary and explicitly chosen by the Human; must use component-boundary matching after normalization, not bare string prefix/wildcards supplied by an Agent. A directory prefix is not permission to submit arbitrary new files."

**After:**
> "optional Human-chosen prefix-level authorization for modification of **already-existing files only**; it never authorizes creation of a new file. Prefixes must use component-boundary matching after the approved normalization and may not be bare string prefixes or Agent-supplied wildcards. Empty means deny. A directory prefix is not permission to submit any new file under it."

**`allowed_operations` — before:**
> "e.g. add/modify only; anything not listed is denied."

**After:**
> "distinct operations must each be explicitly allowed; the candidate operation names are modify_existing, create_new, delete, rename, change_mode, and change_object_type. One allowed operation does not imply another; an unlisted or unrecognized operation fails closed. All operation permissions remain subject to the applicable Class 1/Class 2/Prohibited boundary."

**`allowed_git_modes` / `allowed_object_types` — before:**
> "allowed modes, e.g. 100644; not an implicit grant to change executable mode."
> "allowed types, e.g. blob; types outside are denied."

**After:**
> "allowed modes, e.g. 100644; it allows no change of mode by itself and cannot be inherited by a prefix."
> "allowed types, e.g. blob; it allows no change of type by itself and types outside the list are denied."

### 3.3 New GH-F08 subsection (v0.6 lines 586–598)

The subsection is headed **`GH-F08 — allowed_prefixes and operation-specific path authorization boundary`**. It states:

- **Existing-file modification only:** `allowed_prefixes` is not permission to create, delete or rename, nor to change object type/mode. It may only support modification of files already in the actual Git Tree; prefix matches are component-boundary after approved normalization, not globs or bare substrings.
- **New files need a separate exact list:** new file creation requires the exact normalized path in `allowed_new_exact_paths` (empty = no creation), satisfaction of the applicable class policy, and express inclusion in Human Task Authorization and in the separate Candidate Approval binding the candidate. Prefix/existing-file/class statement/Agent label/implied "add" cannot substitute.
- **Deletion and rename are not implied:** deletion requires specific explicit Human-approved operation/path authorization; rename requires explicit source and destination paths and paired operation. Prefix/exact/new path membership alone does not permit it; any unlisted delete/rename fails closed and current class rules remain unchanged.
- **Git type and mode changes are separate operations:** blob→other type or any mode change (e.g. 100644→100755) requires explicit Human approval, Task Authorization and Candidate Approval; never inferred from path membership/prefix; symlink/submodule/gitlink/executable/unknown types remain under the unchanged Class 3/Prohibited boundary.
- **Normalization, case, Unicode:** only the fixed Human-approved normalization is used; Unicode/case variants do not automatically inherit permission; canonicalization collisions fail closed; separators, `.`/`..`, absolute/empty segments, trailing separators, invalid encodings and path-prefix ambiguities are rejected.
- **No operation reclassification/expansion:** Agent, Harness and Publisher derive actual operation from the real Git Tree/diff (absent→present is creation, not modification) and may not relabel to fit a prefix; none may expand a path/prefix/operation/type/mode; Publisher uses its protected policy and independently validates every object.
- **Class boundaries remain unchanged:** no path/operation is authorized while D-05 is PENDING; Class 1/Class 2/Prohibited unchanged. Unselected normalization, operation-name or new-path authorization remains **PENDING HUMAN DECISION** and fails closed.

### 3.4 Related v0.6 notes

- §8 adds item **17**: GH-F08 operation-specific prefix semantics and its proposed fields remain design-only and untested.
- §9 adds a v0.6 note: only GH-F07/GH-F08 boundary/history changed; no principle result, recommendation or category permission changed.
- §7/authorization text and revision metadata identify v0.6; the v0.5 historical NOT AUTHORIZED statement remains explicit.

## 4. Exact change locations

- **Lines 1–13:** title/ID/version/scope changed to v0.6, GH-F07/GH-F08; prior versions retained.
- **After line 57, new lines 58–69:** v0.6 revision record for GH-F07 and GH-F08.
- **Line 109:** v0.5 baseline paragraph added (783 lines / 104,080 bytes / expected hash; published Raw hash matched).
- **Line 558:** `allowed_new_exact_paths` added to candidate policy JSON.
- **Lines 571–584:** policy-field bullets clarified.
- **New lines 586–598:** GH-F08 subsection.
- **Line 723:** v0.6 supersession/version wording.
- **Line 748:** GH-F08 unverified item.
- **Line 771:** v0.6 consistency note.
- **Lines 780–799:** §10 v0.6/current state, GH-F07 history, historical v0.5 generation paragraph, v0.6-round scope paragraph.

## 5. Consistency and acceptance checks

Completed locally:

- v0.4 and v0.5 hashes rechecked after v0.6 creation; both unchanged and match the baseline. v0.1–v0.3 hashes remain the recorded values.
- v0.5 remote Raw returned HTTP 200 and SHA-256 `6d8522…01ce`, matching local v0.5.
- v0.6 metrics: **823 lines / 114,673 bytes / 0db640dd6e406a8bc4cc8f42e44c7c349f178442707709ef7df1744cbfd73cbd**.
- All 5 Human final decision fields remain one each (`PENDING HUMAN DECISION`); 35 total PENDING HUMAN DECISION occurrences (increased for the new GH-F07/GH-F08 text). D-01–D-05 titles present.
- Recommendations unchanged: D-01 A, D-02 C, D-03 A, D-04 C, D-05 A.
- v0.5→v0.6 diff: **9 hunks, +42 / −2**; all edits are within the scope above.
- All 4 JSON code blocks parse; Markdown table pipe-count check: zero malformed rows.
- `gh` CLI remains unauthenticated and the prior Git HTTPS credential is unusable; no credential was read/output. Publication will use the existing PicGo CLI/GitHub uploader configuration only, with verification.
- No changes to GH-F01–GH-F06 conclusions, RuleSet expressions, bypass boundaries, D-03/D-04/D-05 recommendations, pending states, or other authorization limits.
- No GitHub App/Ruleset/Publisher/Secure Enclave/W2/GH-ARCH-04 authorization is added by this revision.

## 6. Remaining unverified / unresolved

All prior v0.5 unverified items remain in force. In addition, GH-F08's new `allowed_new_exact_paths` field, discrete operation allowlist, normalization rules, no-implicit-creation behavior, delete/rename/type-mode handling, and Publisher's operation classification are proposals only: no Human policy selection exists, no implementation/test has run. D-01–D-05 remain PENDING HUMAN DECISION. No class is authorized. General/automatic review-branch publication, GitHub App/Ruleset/Publisher setup, W2 actual writes and GH-ARCH-04 remain NOT AUTHORIZED.

## 7. Conclusion

- **GH-F07:** corrected at candidate-text level; generation-time NOT AUTHORIZED retained and later limited authorization/completed publication recorded without expanding any authority.
- **GH-F08:** clarified at candidate-text level; prefix creation boundary, new-file exact path list, operation distinctions, and normalization/type/mode fail-closed rules added without weakening class boundaries.
- **New blocking issue:** none identified in the v0.6 text-only revision.
- **Status:** v0.6 plus this report are ready for ChatGPT independent review and the separately authorized publication of only these two files to `review/ai-dos-gh-arch-03-v0.6`. This is not GH-ARCH-03 acceptance, not a Human decision, and not implementation authorization.

No other file was changed. No main/PR/merge/tag/Ruleset/App/Publisher/credential/configuration action was performed. Final publication verification will be reported after the two authorized files are uploaded and read back.
