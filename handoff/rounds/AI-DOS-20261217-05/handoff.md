# Project Workbench handoff — AI-DOS-20261217-05

> 固定版本审查页。请只审查本页指向的 commit；分支名只是导航，不是版本依据。

| Field | Value |
|---|---|
| Project | Project Workbench |
| Repository | liguanglong11/ai-dev-workflow-lab |
| Round | AI-DOS-20261217-05 |
| Commit | `b50fb7a563752cf7d481296f233d2d0fcc65ec4e` · [commit](https://github.com/liguanglong11/ai-dev-workflow-lab/commit/b50fb7a563752cf7d481296f233d2d0fcc65ec4e) |
| Base | `8cbc46f920fed29cc8683e8a667b794052f6165e` · [compare](https://github.com/liguanglong11/ai-dev-workflow-lab/compare/8cbc46f920fed29cc8683e8a667b794052f6165e...b50fb7a563752cf7d481296f233d2d0fcc65ec4e) |
| Branch | review/ai-dos-20261217-05-project-workbench-human-command-source |
| Generated | 2026-12-17T10:32:07.321Z |

## Ask

请独立复审 Round AI-DOS-20261217-05：F-01 的 Human 命令入口来源校验是否真正闭环？DSH 0.3.0-rc.1 的 CommandInvocation 本身没有 source 字段，当前实现经 Session.readEvents 读到同 commandId 的 command/run 事件并强制 source.kind === 'user'，再用私有 Symbol attestation 阻止仅靠 commandId 字符串授权；请检查这是否符合实际 DSH API 与最小可行安全降级。另请确认：Agent 工具面仍无 confirm/accept；普通消息文本中的 /workbench confirm-review 不触发命令；错误 commit、hash 篡改、重复确认、HUMAN_ACCEPTED 边界与 F-02 既有证据没有回归。请给 PASS / PASS_WITH_FINDINGS / FAIL 与逐条 F-xx finding。

## Changed files

| File | Change | Lines | Bytes | SHA-256 | Links |
|---|---|---:|---:|---|---|
| [`AGENTS.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/AGENTS.md) | added | 24 | 1467 | `2b740705f4ccb73b3c32600f18339788a07d4ba2bca055cfdd279d3531ae53d5` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/AGENTS.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/AGENTS.md) |
| [`plugins/project-workbench/README.md`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/README.md) | added | 78 | 7087 | `a680d7a9d741ce5c70d46172d7871923ef3a3ead25d5606605ef61b9b0439bfa` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/README.md) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/README.md) |
| [`plugins/project-workbench/index.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/index.js) | added | 888 | 40810 | `90237a4cb2fb4c3fc6076bc22f12f49c7bfa0f8bd04fcfea528a6ebe95343dd0` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/index.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/index.js) |
| [`plugins/project-workbench/lib/rounds.js`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/lib/rounds.js) | added | 397 | 20961 | `15d221c9e75e5237ada4753e9e33c275021dea5b72c8cb8283af2ebd75572b06` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/lib/rounds.js) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/lib/rounds.js) |
| [`plugins/project-workbench/locale/en.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/en.json) | added | 6 | 650 | `dc3b0fdb6dade1d1479c404d88963b22a365cd0377bcf126cf6aca2afb4aa44a` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/en.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/en.json) |
| [`plugins/project-workbench/locale/zh.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/zh.json) | added | 6 | 604 | `cf9ccdd1194dcc941605211bfcac8c23ea58387123ee820b3a0dfb6d951d5868` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/zh.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/locale/zh.json) |
| [`plugins/project-workbench/test/memory.test.mjs`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/test/memory.test.mjs) | added | 342 | 22076 | `ecf3e5a564bad02e643579b138b66738823f27831d6fecb38e3e50c31e17b6a7` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/test/memory.test.mjs) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/plugins/project-workbench/test/memory.test.mjs) |
| [`state/current.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/current.json) | added | 110 | 4458 | `2a036831207c97acb115fc4a31ebe33f7378e5f33e1937fc9a4e2ce9e2d7e197` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/current.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/current.json) |
| [`state/findings.jsonl`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/findings.jsonl) | added | 2 | 3251 | `88399baf76f33e1800140f25c3e3584efb062d7131f20464ae58ac26ae9627db` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/findings.jsonl) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/findings.jsonl) |
| [`state/plan.json`](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/plan.json) | added | 100 | 3547 | `8ff05e49b1e6ce6d3649590c5005e25aa43fa77c78ca3abab1a954be5016fca4` | [blob](https://github.com/liguanglong11/ai-dev-workflow-lab/blob/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/plan.json) · [raw](https://raw.githubusercontent.com/liguanglong11/ai-dev-workflow-lab/b50fb7a563752cf7d481296f233d2d0fcc65ec4e/state/plan.json) |

## Validation / checks

node --test test/*.test.mjs → 18 tests, 18 pass, 0 fail（Round04 为 17，新增 1 个 command-as-text 负向测试并扩展现有 F-01 测试）。真实 DSH：/workbench confirm-review F01-VALIDATION-01 R-02 在新源码加载后成功；session-64... 日志 seq5 command/run {commandId:cmd-5ca03297-4,name:workbench,source:{kind:user}} → seq6 command/done success；R-02 confirmation.command_source_kind=user, command_event_seq=5。随后 Agent 被要求把 /workbench confirm-review ... 作为普通回答输出，seq23 assistant/message 含该字符串，但整个 log 只有 2 个 command/run（seq3、seq5），没有新增 command/run；状态仍 CHATGPT_REVIEWED（既有状态，不误升）。Tool.listTools 14 个 workbench 工具，无 confirm/accept。

## Reply format

先给 verdict（PASS / PASS_WITH_FINDINGS / FAIL），再逐条列出 findings：

- F-01: …（文件路径 + 行号）
- F-02: …

