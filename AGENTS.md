# AI-DOS — Agent entry

This workspace is the AI-DOS product project (`ai-dos`) in repository
`liguanglong11/ai-dev-workflow-lab`. The same repository also carries the
separate Project Workbench plugin project (`project-workbench`). They have
different project identities, memory, and handoff branches; never mix them.

## At the start of a task

1. Call `workbench_context` (no arguments) from `/Users/wang/Downloads/AI-DOS`.
2. If an explicit workspace is needed, use `/Users/wang/Downloads/AI-DOS/ai-dos-product`.
3. Read `state/plan.json` (intent) and `state/current.json` (actual state) only when needed.

## Boundary

- AI-DOS handoff branch: `handoff-ai-dos`. Project Workbench uses `handoff`.
- Do not use Project Workbench rounds, findings, risks, or memory as AI-DOS product records.
- Do not overwrite Project Workbench memory and do not modify `main` without explicit Human authorization.
- The official committed `main:PROJECT_STATE.md` is still the stale W1-04 draft; use the reviewed AI-DOS memory for the current snapshot.
- MVP-06 P2 candidate: `e44373e2418039f0add2711ccb9f8674de4cfb78`; awaiting ChatGPT independent review and Human decision — not accepted, not merged.
- W2 remains NOT STARTED / NOT AUTHORIZED.
- This ledger is a project-state record, not an authority grant. Keep Human decisions and forbidden actions separate.
