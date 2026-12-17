# Project Workbench handoff — AI-DOS-20261217-06

> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。

| Field | Value |
|---|---|
| Project | Project Workbench |
| Repository | liguanglong11/ai-dev-workflow-lab |
| Round | AI-DOS-20261217-06 |
| Commit | `b95286646b6f38596f3eb78be2abaf4a3cc5f3fb` · [commit](https://github.com/liguanglong11/ai-dev-workflow-lab/commit/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb) |
| Base | `8cbc46f920fed29cc8683e8a667b794052f6165e` · [compare](https://github.com/liguanglong11/ai-dev-workflow-lab/compare/8cbc46f920fed29cc8683e8a667b794052f6165e...b95286646b6f38596f3eb78be2abaf4a3cc5f3fb) |
| Branch | review/ai-dos-20261217-06-project-workbench-internal-hardening |
| Generated | 2026-12-17T11:05:23.493Z |

## Ask

请独立审查 Round AI-DOS-20261217-06：这是一次**只加可选诊断、不改契约**的内部硬化。(1) `workbench_memory_validate({preflight:true})` 增加只读 preflight（git、AGENTS.md、handoff 大小、pending reviews、token 可用性、workbench 工具名里有无 confirm/accept；默认不传输出不变）；(2) `workbench_evidence_index` 增加可选 `query`/`kind` metadata-only 过滤（不读 payload，不传时输出不变）。请确认没有改 AGENTS.md、没有增删或改名工具、没有改变 L1/L2/L3 结构、状态门槛或 Human 权限边界；同时判断这两个 optional 参数是否构成需要额外契约对齐的变化。请给 PASS / PASS_WITH_FINDINGS / FAIL 与逐条 finding。

## Changed files

| File | Change | Lines | Bytes | SHA-256 | Links |
|---|---|---:|---:|---|---|
| [`plugins/project-workbench/README.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/README.md) | added | 78 | 7407 | `5616b06a414fba84c04f6c97767b913a477b1a40f7aab70d6c0d1724fe17b330` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/README.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/README.md) |
| [`plugins/project-workbench/index.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/index.js) | added | 904 | 42664 | `3c1ac1a86742ec2ab9cd6288d1ae2811b9bdd8f23bc474d9333c1ff4af5454aa` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/index.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/index.js) |
| [`plugins/project-workbench/lib/preflight.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/preflight.js) | added | 85 | 3949 | `0022970b454d96dc26f676eee6535e6d99000c60623b03c5bcc3a4c8857864a7` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/preflight.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/preflight.js) |
| [`plugins/project-workbench/lib/reports.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/reports.js) | added | 380 | 17983 | `ae265836832488e17a2d9bb69feed59d49c17c2480a18888d2e70dedbe6a207c` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/reports.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/lib/reports.js) |
| [`plugins/project-workbench/test/memory.test.mjs`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/test/memory.test.mjs) | added | 420 | 26517 | `149aa9dbd62671eab0ee1b5b4d7d08abe1a81ac85f15578345e0854b9edfd80a` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/test/memory.test.mjs) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/plugins/project-workbench/test/memory.test.mjs) |
| [`state/current.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/state/current.json) | added | 108 | 4054 | `0938b88e68d95d0ce8731dc5fa747f889a5c396b5653d8eb746e9b37ffe7e35d` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/state/current.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b95286646b6f38596f3eb78be2abaf4a3cc5f3fb/state/current.json) |

## Validation / checks

node --test test/*.test.mjs → 22 tests, 22 pass, 0 fail（Round05 为 20，新增 2 项：optional preflight 只读/不可含 confirm accept 工具名、evidence index metadata filter）。真实 DSH 验证：set_plugin 应用新代码后，workbench_memory_validate({preflight:true}) 输出 "Memory validation PASSED (0 warnings). revision=…; Preflight PASSED (2 warnings: git=review/ai-dos-20261217-06-…, AGENTS=1467 B, handoff=45 files, pending_reviews=1)"；workbench_evidence_index({round:'AI-DOS-20261217-05',kind:'text'})→6 of 21 matched，query:'F-01'→1 of 21 matched，unfiltered/index semantics same. 无 AGENTS.md 改动；无新增/改名 workbench tool；未改 L1/L2/L3 结构或 Human 权限。

## Reply format

先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：

- F-01: …（文件路径 + 行号）
- F-02: …

