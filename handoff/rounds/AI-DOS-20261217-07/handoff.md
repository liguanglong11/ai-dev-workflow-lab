# Project Workbench handoff — AI-DOS-20261217-07

> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。

| Field | Value |
|---|---|
| Project | Project Workbench |
| Repository | liguanglong11/ai-dev-workflow-lab |
| Round | AI-DOS-20261217-07 |
| Commit | `9631a96bf17c39fe1c20610c89d3b4f1dcf23f81` · [commit](https://github.com/liguanglong11/ai-dev-workflow-lab/commit/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81) |
| Base | `8cbc46f920fed29cc8683e8a667b794052f6165e` · [compare](https://github.com/liguanglong11/ai-dev-workflow-lab/compare/8cbc46f920fed29cc8683e8a667b794052f6165e...9631a96bf17c39fe1c20610c89d3b4f1dcf23f81) |
| Branch | review/ai-dos-20261217-07-project-workbench-preflight-git-status |
| Generated | 2026-12-17T11:13:48.855Z |

## Ask

请独立复审 Round AI-DOS-20261217-07 的最小 P2 修复：preflight 的 git status 是否已正确区分 clean/dirty/unknown？当 git status --porcelain 失败时是否返回 status=unknown 且 dirty=null，并产生明确 advisory warning（绝不 clean）？是否仍为只读、无自动清理/修复，且未改变 preflight 可选调用方式的兼容性、工具契约、AGENTS/Boundary/L1-L2-L3/status/evidence_index？请给 PASS / PASS_WITH_FINDINGS / FAIL 与逐条 finding。

## Changed files

| File | Change | Lines | Bytes | SHA-256 | Links |
|---|---|---:|---:|---|---|
| [`plugins/project-workbench/README.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/README.md) | added | 78 | 7490 | `8f0f819526f36a352116fcf58bcb83c697ddd0154742b28f4136c9207fa87e19` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/README.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/README.md) |
| [`plugins/project-workbench/index.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/index.js) | added | 907 | 42889 | `5fc466ab4f33c431449a13cc0ab513dc717ab3b58c902c54f6e0f6308c7ca485` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/index.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/index.js) |
| [`plugins/project-workbench/lib/preflight.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/lib/preflight.js) | added | 95 | 4434 | `9d9532628f14529a339b2a262b14eef7a1c676fb94279fb5e2df6b39e219bcea` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/lib/preflight.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/lib/preflight.js) |
| [`plugins/project-workbench/test/memory.test.mjs`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/test/memory.test.mjs) | added | 442 | 27619 | `03386bce37c4214141762bd568b9407bb7684f2222532fd74389131777778d14` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/test/memory.test.mjs) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/plugins/project-workbench/test/memory.test.mjs) |
| [`state/current.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/state/current.json) | added | 108 | 3951 | `99f24f5e7eae05f367b1423d9a285b00239ce0561fd647975344831b099e0571` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/state/current.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/9631a96bf17c39fe1c20610c89d3b4f1dcf23f81/state/current.json) |

## Validation / checks

node --test test/*.test.mjs → 23 tests, 23 pass, 0 fail（新增 1 个 tri-state 测试，覆盖 clean/dirty/unknown）。真实 DSH preflight：主 repo 输出 git=… [clean]（Preflight PASSED，2 advisory warnings）；隔离 fixture 临时损坏 .git/index 后 git status 退出 128，preflight 显示 git=main [unknown]，警告 'git status --porcelain failed; working tree cleanliness is unknown (not clean)'；恢复 index 后同一 fixture 显示 [dirty] 并警告 'working tree has uncommitted changes'。未改变 AGENTS.md、工具集合、证据索引、状态/Human 边界。

## Reply format

先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：

- F-01: …（文件路径 + 行号）
- F-02: …

