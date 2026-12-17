# Project Workbench / 项目交接台

通用多项目的 DSH ↔ ChatGPT 交接插件：在 Git 工作区生成固定 commit 的交接页，通过 GitHub 专用的 `handoff` 分支发布，把 ChatGPT 的 review 收回工作区。AI-DOS、AIPM、MAIsland Studio、MAICut 和以后的新项目共用同一个插件，各自有独立的 repo 配置。

## 界面

输入框下方的 composer dock 会出现「项目交接台」一行：

- 显示当前项目、最新交接状态、已收到的 review
- 尚无交接时显示「开始交接」，已生成未发布时显示「发布交接」——两枚按钮都会复制一条可直接发送给 DSH 的指令
- 只有发布且回读验证通过后，才显示「复制给 ChatGPT」和「打开交接页」（链接钉在本次发布 commit）
- 「收 ChatGPT 回复」粘贴整段 review，保存为 `review.md` 并解析 verdict / F-xx；保存后出现「让 DSH 继续」指令
- 「刷新」重新读取状态（另有每 15 秒一次的轻量刷新）
- 在会话输入框也可用 `/workbench` 或 `/workbench list`

## 工具

- `workbench_status` — 只看状态：项目、最新交接/发布、`state/current.json` 摘要；`list:true` 列出所有项目
- `workbench_project_add` — 登记已有 GitHub 仓库 / 本地工作区
- `workbench_project_new` — 在 GitHub 创建新仓库（README 自动初始化）并登记
- `workbench_handoff_build` — 在 Git 工作区生成 `handoff/current.md`、`handoff/rounds/<round>/handoff.md`、`manifest.json`、diff、SHA-256 表
- `workbench_handoff_publish` — 把 `handoff/` 发布到专用 `handoff` 分支（新建分支或 fast-forward；绝不写 main）
- `workbench_handoff_receive` — 保存 ChatGPT 的回复为 `review.md`，解析 verdict 与 findings

## Quick start（在真实 Git 工作区，例如一个 review clone 里）

```
workbench_project_add { repo: "liguanglong11/ai-dev-workflow-lab", localPath: "/Users/wang/Downloads/AI-DOS", statePath: "state/current.json" }
workbench_handoff_build { round: "MVP-07", includeFull: true, checks: "23/23 tests passed" }
workbench_handoff_publish { dryRun: true }
workbench_handoff_publish {}
# 把结果贴给 ChatGPT，收到回复后：
workbench_handoff_receive { text: "<ChatGPT 回复原文>" }
```

`workbench_handoff_build` 默认取当前 Git 工作区的 HEAD，并以 `main` 的 merge-base 作为 base；也可显式传 `commit` / `base` / `files`。页面里的文件链接都钉在固定 commit 上；`handoff` 分支只是可移动的交接入口。

## GitHub 凭据

`workbench_handoff_publish` 与 `workbench_project_new` 需要 GitHub token。按这个顺序找（不会打印 token）：

1. 环境变量 `GITHUB_TOKEN` 或 `GH_TOKEN`
2. `~/.dsh/project-workbench/github-token.txt`（建议 chmod 600）
3. `~/.dsh/project-workbench/credentials.json` 的 `githubToken`
4. 已安装的 PicGo 插件 `~/.picgo/config.json` 里的 GitHub token（仅为兼容现有环境）

发布仅调用 GitHub REST API 写 `handoff` 分支；不创建 PR，不写 main。`workbench_project_new` 还需要 token 有建仓库权限。

## 已实现 / 未实现

已实现：4 个项目的登记表（`~/.dsh/project-workbench/registry.json`）、状态查看、交接页生成、GitHub handoff 分支发布、review 收回、composer 处的 UI 入口。
未实现（后续可加）：verify_delivery 的包装、候选稿一致性 lint、跨仓库状态看板、MCP/Connector 桥、浏览器自动发送给 ChatGPT。

## 自动审批

按用户要求，Project Workbench 的两个外部写工具（`workbench_project_new`、`workbench_handoff_publish`）默认**不再弹出逐次确认**，Agent 可以直接调用。若要恢复确认，在 plugin 的 row config 中设 `askBeforeWrite: true`。此设置只影响这两个工具，不改变 DSH 其他工具的审批或沙箱策略。
