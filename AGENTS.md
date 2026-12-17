# Project Workbench — Agent entry

This repository uses the Project Workbench DSH plugin for project memory and fixed-commit delivery.

## At the start of a task
1. Call `workbench_context` (no arguments) and use only its compact L1 snapshot and revision.
2. Read `state/plan.json` (intent) and `state/current.json` (actual state) only when needed.
   Never write actual results into the plan and never edit `state/decisions.jsonl`
   unless the Human explicitly changes a decision.
3. For deeper detail use `workbench_report` and `workbench_evidence_index/get` on demand.
   Do not load all history or all evidence by default.

## When changing state
Use `workbench_memory_update` with the current expected revision and a source.
Plan and actual state are separate files: an Agent result cannot overwrite the plan.

## At the end of a task
1. `workbench_handoff_build`: round=the task id, commit=delivery HEAD, base=main merge-base.
2. `workbench_handoff_publish`: only a verified publication becomes HARNESS_REPORTED.
3. After the Human returns a ChatGPT review, call `workbench_handoff_receive` with its
   reviewed commit. This saves a pending review only; it never sets CHATGPT_REVIEWED.
   Only a Human runs `/workbench confirm-review <round> <review-id>` to confirm it.
   It checks the DSH command/run source.kind=user and commandId; no agent confirm tool exists.
   Only an explicit Human command may record HUMAN_ACCEPTED; neither is merge authorization.
