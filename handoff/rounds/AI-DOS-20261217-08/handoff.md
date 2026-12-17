# Project Workbench handoff — AI-DOS-20261217-08

> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。

| Field | Value |
|---|---|
| Project | Project Workbench |
| Repository | liguanglong11/ai-dev-workflow-lab |
| Round | AI-DOS-20261217-08 |
| Commit | `6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe` · [commit](https://github.com/liguanglong11/ai-dev-workflow-lab/commit/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe) |
| Base | `5e3a2ce44bfaa14547cece8a141044f6387b3564` · [compare](https://github.com/liguanglong11/ai-dev-workflow-lab/compare/5e3a2ce44bfaa14547cece8a141044f6387b3564...6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe) |
| Branch | review/ai-dos-20261217-08-project-workbench-assist-commands |
| Generated | 2026-12-17T12:03:20.113Z |

## Ask

请独立复审 Round AI-DOS-20261217-08：三个无需预对齐的 Human-only 辅助效率补丁。(1) /workbench inbox 是否只读且正确汇总已注册本地项目的 pending review / latest / next；(2) /workbench round-start 是否只在 git 状态 clean、分支名 review/…、round 未占用时本地建分支，绝不写 memory/commit/push，并拒绝 dirty 或 unknown；(3) workbench_evidence_index(content:true)+query 与 /workbench search 是否只读、返回有上限的 snippet、不泄露整份 payload，且默认 metadata 行为不变。请确认没有新增/重命名 Agent 工具（仍 14 个）、不改 AGENTS.md / L1-L2-L3 结构 / 状态晋级或 Human 权限边界。

## Changed files

| File | Change | Lines | Bytes | SHA-256 | Links |
|---|---|---:|---:|---|---|
| [`plugins/project-workbench/README.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/README.md) | modified | 78 | 7895 | `6f2f197e3fc2b525957b45a85db9ddffc6948506543d66a5ec625fab85cab390` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/README.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/README.md) |
| [`plugins/project-workbench/index.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/index.js) | modified | 931 | 45059 | `6491fae868baa4e8a8ad7a3a40d2488be4a3c98113edfe70b0e6a3dff9f2a0c6` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/index.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/index.js) |
| [`plugins/project-workbench/lib/inbox.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/inbox.js) | added | 51 | 2259 | `8a929cb583c75f6f68c6aca1b687301457343a77e21be81af6fe086842fb05d0` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/inbox.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/inbox.js) |
| [`plugins/project-workbench/lib/reports.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/reports.js) | modified | 412 | 19722 | `e0ecc6e7a9e1943cf4d1c41c78f1fcac7017d9ae1dfd74e6985cfa76d8ad3285` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/reports.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/reports.js) |
| [`plugins/project-workbench/lib/round-start.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/round-start.js) | added | 34 | 1897 | `d8d18214426cd058a8b7e6d597cb6ae1071583a36df2c02a7c23f3371c65a54f` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/round-start.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/lib/round-start.js) |
| [`plugins/project-workbench/test/memory.test.mjs`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/test/memory.test.mjs) | modified | 489 | 30619 | `cf94c8cade4ffb6acc1ba6e1c5c9d557e9cf9a9a51dff3ada04d17937094e475` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/test/memory.test.mjs) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/plugins/project-workbench/test/memory.test.mjs) |
| [`state/current.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/state/current.json) | modified | 107 | 3972 | `eeb454246ce486362f5f356c72b1c2af2345e76b312c08ddef865c3b3909fa0b` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/state/current.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/6730a639dbeeff2e61c1c9df5648bc29a3dcb0fe/state/current.json) |

## Validation / checks

node --test test/*.test.mjs → 26 tests, 26 pass, 0 fail（+3 个：inbox 只读汇总、round-start clean 分支、evidence content snippet search）。Node+fake DSH context 冒烟：注册工具仍 14 个、commands 1 个；/workbench inbox 返回 4 个注册项目的摘要（Project Workbench latest AI-DOS-20261217-07 HUMAN_ACCEPTED；AIPM latest AIPM-20261217-08 HARNESS_REPORTED；MAIsland 无 round；MAICut 无 localPath）；/workbench search unknown 返回 10 条 snippet；无参数 search 返回 usage。真实 UI 未 reload 该 worktree 代码，故本次只有 helper 单测+fake ctx smoke，未声称真实 DSH UI 验证。

## Reply format

先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：

- F-01: …（文件路径 + 行号）
- F-02: …

