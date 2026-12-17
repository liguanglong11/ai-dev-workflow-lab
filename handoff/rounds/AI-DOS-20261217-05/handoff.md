# Project Workbench handoff — AI-DOS-20261217-05

> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。

| Field | Value |
|---|---|
| Project | Project Workbench |
| Repository | liguanglong11/ai-dev-workflow-lab |
| Round | AI-DOS-20261217-05 |
| Commit | `17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48` · [commit](https://github.com/liguanglong11/ai-dev-workflow-lab/commit/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48) |
| Base | `8cbc46f920fed29cc8683e8a667b794052f6165e` · [compare](https://github.com/liguanglong11/ai-dev-workflow-lab/compare/8cbc46f920fed29cc8683e8a667b794052f6165e...17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48) |
| Branch | review/ai-dos-20261217-05-project-workbench-human-command-source |
| Generated | 2026-12-17T10:40:49.886Z |

## Ask

请独立复审 Round AI-DOS-20261217-05：F-01 的 Human 命令入口来源校验是否真正闭环？DSH 0.3.0-rc.1 的 CommandInvocation 没有 source 字段；当前实现在 handler 中 await verifyHumanCommandInvocation，经 Session.readEvents 读取同 commandId 的 command/run 事件并强制 source.kind === 'user'，再以私有 Symbol attestation 阻断仅凭 commandId 字符串的授权。另请确认：Agent 工具面仍无 confirm/accept；普通消息里的 /workbench confirm-review 不触发命令；错误 commit、Review hash 篡改、重复确认、HUMAN_ACCEPTED、F-02 既有证据无回退；并确认 publishRound 的 token 复用及 >1MB Git Blobs API 回读回退两处发布修复。

## Changed files

| File | Change | Lines | Bytes | SHA-256 | Links |
|---|---|---:|---:|---|---|
| [`AGENTS.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/AGENTS.md) | added | 24 | 1467 | `2b740705f4ccb73b3c32600f18339788a07d4ba2bca055cfdd279d3531ae53d5` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/AGENTS.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/AGENTS.md) |
| [`plugins/project-workbench/README.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/README.md) | added | 78 | 7087 | `a680d7a9d741ce5c70d46172d7871923ef3a3ead25d5606605ef61b9b0439bfa` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/README.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/README.md) |
| [`plugins/project-workbench/index.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/index.js) | added | 888 | 40810 | `90237a4cb2fb4c3fc6076bc22f12f49c7bfa0f8bd04fcfea528a6ebe95343dd0` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/index.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/index.js) |
| [`plugins/project-workbench/lib/github.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/github.js) | added | 323 | 10679 | `b266b73f9193fc71d9c728da67b9d31e5f3df4a811c544dbfe9d5c29e80441aa` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/github.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/github.js) |
| [`plugins/project-workbench/lib/publish.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/publish.js) | added | 204 | 7600 | `5fabc0b6739d2389ef6c60eb45d54c09a85ac71fad395c77ec4c38437e6a0dff` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/publish.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/publish.js) |
| [`plugins/project-workbench/lib/rounds.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/rounds.js) | added | 397 | 20961 | `15d221c9e75e5237ada4753e9e33c275021dea5b72c8cb8283af2ebd75572b06` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/rounds.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/lib/rounds.js) |
| [`plugins/project-workbench/locale/en.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/en.json) | added | 6 | 650 | `dc3b0fdb6dade1d1479c404d88963b22a365cd0377bcf126cf6aca2afb4aa44a` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/en.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/en.json) |
| [`plugins/project-workbench/locale/zh.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/zh.json) | added | 6 | 604 | `cf9ccdd1194dcc941605211bfcac8c23ea58387123ee820b3a0dfb6d951d5868` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/zh.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/locale/zh.json) |
| [`plugins/project-workbench/test/memory.test.mjs`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/test/memory.test.mjs) | added | 389 | 24689 | `6b6c7e2fd3d0d3de28e79581170d0f44925da4c634411cd5864ece720ec7cffa` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/test/memory.test.mjs) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/plugins/project-workbench/test/memory.test.mjs) |
| [`state/current.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/current.json) | added | 109 | 4560 | `acbdc3702ceefc4ba1d301b42805e77f8f95d6c0b6c23330fc3d6babb2b45aef` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/current.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/current.json) |
| [`state/findings.jsonl`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/findings.jsonl) | added | 2 | 3251 | `88399baf76f33e1800140f25c3e3584efb062d7131f20464ae58ac26ae9627db` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/findings.jsonl) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/findings.jsonl) |
| [`state/plan.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/plan.json) | added | 100 | 3547 | `8ff05e49b1e6ce6d3649590c5005e25aa43fa77c78ca3abab1a954be5016fca4` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/plan.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/17452ab41bfd64b9b63ce1fb20c9a4b77bb3de48/state/plan.json) |

## Validation / checks

node --test test/*.test.mjs → 20 tests, 20 pass, 0 fail。真实 DSH：/workbench confirm-review F01-VALIDATION-01 R-02 成功（session-64... seq5 command/run commandId cmd-5ca03297-4 source.kind=user → seq6 success；R-02 confirmation.command_source_kind=user, command_event_seq=5）；Agent 输出 `/workbench confirm-review ...` 的 assistant/message seq23 未产生 command/run。Tool.listTools 14 个 workbench 工具，无 confirm/accept。发布修复：publishRound 回读复用 token；Contents API >1MB 无 content 时经 Git Blobs API 回读（diff.patch 1,137,962 bytes）。

## Reply format

先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：

- F-01: …（文件路径 + 行号）
- F-02: …

