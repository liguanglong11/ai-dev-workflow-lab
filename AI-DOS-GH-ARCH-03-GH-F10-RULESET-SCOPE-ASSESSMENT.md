# GH-ARCH-03 — GH-F10 Ruleset Scope 定向核查结论

- 日期：**2026-12-16**（Asia/Shanghai）
- 模型：**DeepSeek V4.1 Flash High**
- 状态：**只读架构核查结论；不修改 v0.7；不是新版本或新的 Human 决策，也不是实施授权**
- 冻结基线：GH-ARCH-03 v0.7，444 lines / 57,712 bytes，SHA-256 `809235cf388c793bb17fdac366e9748884cecc8944006f5988df826dbb362035`

## 1. 结论摘要（A–E）

**A. 是否为真正无法执行的架构冲突？** 旧 RS-2 设计在 D-02 下确实不能照原样执行，但这不是 D-01/D-02 不可兼容的原则性冲突，而是 **可经 Ruleset scope 退役/调整解决的旧设计冲突**。旧 RS-2 用 `Restrict creations` + `Restrict updates` 挡住 review 分支，并依赖 Agent App Integration bypass 才能放行；D-02 禁止 Agent 对任何规则集拥有 bypass，因此旧 RS-2 必须调整。

**B. 最小调整方案：** 退役（删除或停用）**RS-2 `review-agent-publish` 的 creation/update 限制**，不要把 Agent 加入任何 bypass。保留 RS-3 对 review 的 deletion/non-fast-forward 限制、RS-4A/RS-4B 对非 review 的分工和 RS-1 对 main 的保护。**旧 RS-2 的 Agent App Integration bypass 依赖必须删除/不再作为有效设计**；未来任何生效的规则集中 Agent 都不是 bypass actor。

**C. 是否存在不可解决的具体冲突？** 无。D-01 只要求严格保护非 Review 分支，并指定 `review/**` 为 Agent 发布区域；D-02 要求 Agent 无 bypass。两项都不要求把 `Restrict creations` 或 `Restrict updates` 施加于 Agent 有权使用的 review 分支。Ruleset 规则是限制性的、非默认全面禁止；对 review 不设 creation/update 限制，就是允许按 GitHub 普通写权限创建/fast-forward，而不是授予额外权限。

**D. 普通 Contents 写权限与 Ruleset 保护之间是否还有未解决限制？** 文档语义上无结构性障碍：GitHub App 的 `Contents: write` 是普通写权限，GitHub Rulesets 以显式规则叠加限制；无 bypass 时 rules 对 App 同样适用。缺失的是 GitHub 服务器对具体写入路径的实测证据（Git push、Git Data/Refs、Contents API），不能仅凭文档宣称全部已验证。

**E. 推荐：** 在独立审查接受本结论后，可将 **GH-F10 作为设计层冲突关闭**，不需要修改 D-01–D-05。实施前仍须在另行授权的真实、非生产 GitHub 环境完成 §6 的最小验证；GH-F10 关闭不等于验证通过，也不授权配置。**GH-F09 不是本核查主题，保持原状。**

## 2. 核查输入与只读状态

- 已读取/核对冻结的 `AI-DOS-GH-ARCH-03-HUMAN-CONFIGURATION-DECISION-RECORD-CANDIDATE-v0.7.md`，其 SHA-256 与记录一致。
- 对照 `AI-DOS-GITHUB-APP-IMPLEMENTATION-DESIGN.md` 的 RS-1/RS-2/RS-3 设计（约 lines 108–127；该文件是 GH-ARCH-02 之前的实现设计输入）及 v0.6 中保留的 RS-4A/RS-4B/GH-F05 设计。GH-ARCH-02 的审查文本本身为会话材料，不是独立本地文件。
- 官方文档（访问日 2026-12-16）：
  - [Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
  - [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
  - [Creating rulesets for a repository](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)
  - [Permissions required for GitHub Apps](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps)
  - [Choosing permissions for a GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app)

2026-12-16 19:38 CST 的只读 GitHub API 检查：`GET /rulesets` → `[]`；`branches/main.protected=false`；`GET /rules/branches/main` → `[]`。这是时点观察，不是未来保护或已验证的证明。

## 3. 官方语义与旧设计为何冲突

官方 Available rules 文档的原文要点：

- **Restrict creations:** “If selected, only users with bypass permissions can create branches or tags whose name matches the pattern you specify.”
- **Restrict updates:** “If selected, only users with bypass permissions can push to branches or tags whose name matches the pattern you specify.”
- **Restrict deletions:** 只有拥有 bypass 权限的用户可删除匹配的分支/标签。
- **Block force pushes:** 阻止对匹配分支/标签的 force push；它不禁止普通 fast-forward update，也不替代其他规则。

官方 About rulesets 文档说明：多个 ruleset 指向同一分支时，**没有优先级，所有规则叠加**；同一规则有不同版本时取更严格者。Bypass 是 **该 Ruleset 自身** 的显式列表，可使列出的角色、团队或 GitHub App 绕过“该 Ruleset 的规则”，不是跨所有 Ruleset 的全局豁免。

旧 RS-1/RS-2/RS-3 设计（`AI-DOS-GITHUB-APP-IMPLEMENTATION-DESIGN.md` lines 108–127）：

| Ruleset | 旧 target | 旧 rules | 旧 Agent 依赖 |
|---|---|---|---|
| RS-1 `main-protect` | main | Restrict updates, Restrict deletions, Block force pushes | Agent 不在 bypass |
| RS-2 `review-agent-publish` | review | Restrict creations, Restrict updates | **Agent App Integration 在 bypass list** |
| RS-3 `review-integrity` | review | Block force pushes, Restrict deletions | Agent 不在 bypass |

因此旧 RS-2 在 **D-02 = C “Agent: no Bypass for any rule”** 下：撤掉 Agent bypass 后，`Restrict creations` 与 `Restrict updates` 会按官方文字挡住 Agent 新建和推送 review 分支。**这是旧 RS-2 设计的一个已发现冲突（GH-F10），不是 D-01/D-02 本身不可实现。**

## 4. 最小规则调整方案及叠加结果

**调整（设计建议，未执行）：** 退役/删除 **RS-2 `review-agent-publish`** 的生效 creation/update 限制。若无其他规则要保留，最简单是删除 RS-2 或将其保持 disabled 的非生效记录；**不得**以保留 RS-2 的 Active 限制同时删除 Agent bypass 的方式制造 GH-F10，也不得为放行而把 Agent 加回 bypass。旧 RS-2 的 Agent App Integration bypass 依赖一并废弃。

保留（仍为设计示例，**本次未创建或修改任何 Ruleset**）：

| Ruleset | Target / condition | Rules | Bypass | 对 Agent 的预期 |
|---|---|---|---|---|
| **RS-1 `main-protect`** | main | Restrict updates, Restrict deletions, Block force pushes | 无 Agent standing bypass（D-02：main no standing bypass） | main 的 update、删除、force 被挡 |
| **RS-2 `review-agent-publish`** | **退役/disabled** | 不生效 | **不得包含 Agent App Integration** | 不再以 creation/update 限制挡住 Agent |
| **RS-3 `review-integrity`** | `refs/heads/review/**/*` | `deletion`, `non_fast_forward` | 无 Agent bypass | 禁止删除、force/non-fast-forward；不阻止 fast-forward |
| **RS-4A** | `~ALL`，exclude `refs/heads/review/**/*` | creation, update | Agent 不在 bypass | 保护非 review 的 create/update |
| **RS-4B** | same include/exclude | deletion, non_fast_forward | Agent 不在 bypass | 保护非 review 的 delete/force |
| RS-5 `tags-protect` | tags | 原设计不变 | 无 Agent bypass | 与本 branch scope 问题无关 |

叠加判断（对符合 `refs/heads/review/**/*` 的合法 review 分支）：

1. **创建—允许**：RS-2 已退役，RS-4A/B 因排除条件不匹配，RS-1 只针对 main；没有匹配的 `Restrict creations`。在 Contents:write 的普通权限内可创建，无需 bypass。
2. **已有 review 分支 fast-forward—允许**：没有匹配的 `Restrict updates`；RS-3 的 `Block force pushes` 只挡 force，不挡普通 fast-forward。
3. **删除 review—禁止**：RS-3 的 `Restrict deletions` 适用于 review；Agent 无 bypass。
4. **force/non-fast-forward—禁止**：RS-3 的 `Block force pushes` 适用于 review；Agent 无 bypass。
5. **main 修改—禁止**：RS-1 和 RS-4A/B 都命中（review 排除不包含 main）；Agent 无 bypass。
6. **develop/feature/release 等非 review—禁止**：RS-4A/B 命中；Agent 无 bypass。
7. **匹配互补**：RS-3 的 include 与 RS-4A/B 的 exclude 必须使用同一个 GH-F05 表达式 **`refs/heads/review/**/*`**；RS-2 退役后不存在 RS-2/RS-3 include 不一致的问题。不得把普通 `review/**` 当作与 REST full-ref 等价的模式，也不得凭 `*` 跨目录的假设。

**为何不是“放宽权限”：** `Contents: write` 是 GitHub App 的常规权限；Ruleset 是额外的限制层。移除一个本应要求 bypass 的限制后，授权边界恢复为“普通写权限 + 其他各 Ruleset 的限制”，并未增加新的 Act（例如 Agent 仍不能 delete/force/main）。**D-01/D-02/D-03/D-04/D-05 均不需要修改。** 建议的只是删除旧设计中依赖 D-02 已禁止的 Agent bypass 的 RS-2 部分。

## 5. 剩余风险

1. **普通写权限的横向范围：** 删除 review 的 creation/update 限制后，任何拥有仓库写权限的协作者（不只 Agent）也可新建/更新 review 分支。D-01 说 review 是 Agent 的发布区域，并不自动等于“只允许 Agent 写”。若 Human 要后者，需通过未来授权仓库权限管理或其他设计实现；不能靠给 Agent bypass 的方式。需确认 collaborators/权限范围。
2. **其他叠加限制仍可能挡路：** 现有仓库状态是 `rulesets:[]`，因此当前未实际验证。配置后必须核查是否有其他 ruleset、classic branch protection、org 级要求、required checks/signatures/PR 规则等在 review 上叠加。
3. **GitHub API/写路径覆盖范围：** 官方规则页确认 rule 语义，但未在本次只读核查中给出每个 App 写入路径的端到端保证。Git push、Git Data API（create/update refs）、Contents API 等应分别验证；不得把此设计结论当作服务器实测。
4. **GH-F05 的 fnmatch 边界：** `refs/heads/review/**/*` 的 include/exclude 互补、`review/a` 与任意深度 review 分支的匹配仍属既有 NOT VERIFIED 项；实施前需用真实有效规则确认。
5. **无 bypass 的 App 权限边界：** App 仍需 `Contents: Read and write` 和 `Metadata: Read`，不能有 Administration/Workflows；D-04 是架构方向，未部署。若 App 没有正确安装/权限，普通 Git 写仍会失败（权限不足），这不属于 Ruleset conflict。
6. **旧设计文字残留：** v0.7 已把 Agent App Integration bypass 标为被 D-02 取代的旧候选内容；任何后续实现设计必须删除该 bypass 依赖，不能从 v0.6 旧表恢复它。本核查未修改 v0.7。

## 6. 最小必要验证方案（实施前、另行授权；本次未执行）

**文档/只读验证（可先做）：**

- 核查全部 active Rulesets 的 JSON include/exclude、rules、bypass actors（包含 Integration ID）和 enforcement；确认 Agent Integration 不在任何 bypass list。
- 调用 `GET /repos/{owner}/{repo}/rules/branches/{branch}` 对 `review/<one-level>`、`review/<nested>/...`、main、develop、feature 取 effective rules，确认：review 无 creation/update restriction、有 RS-3 deletion/non-fast-forward；非 review 有 RS-4A/B 且 main 有 RS-1；没有任何 orphan 规则。
- 确认无 classic protection/org ruleset 或其他与 review 冲突的 requirement。

**真实 GitHub 环境验证（必须在未来授权的隔离/非生产环境进行）：**

1. 用仅具 Contents:write + Metadata:read、**无 bypass** 的 GitHub App installation 身份，从 Human 批准 base 创建新的 review 分支：预期成功（普通 Git push 与未来 Publisher 实际使用的 API 路径各验证）。
2. 对该分支做一次正常的 fast-forward commit 更新：预期成功。
3. 尝试 non-fast-forward/force-push：预期被 RS-3 拒绝。
4. 尝试删除该 review 分支：预期被 RS-3 拒绝。
5. 尝试 create/update main 与 develop/feature：预期被 RS-1/RS-4A/B 拒绝；在隔离仓库测试，避免触碰真实 main。
6. 核对 bypass lists 未含 App，并记录服务器响应、实际 commit/ref 状态和生效规则证据。未完成这些服务器验证前，只能称“文档设计上可解决”。

## 7. 处置建议

- **GH-F10：** 建议在独立审查确认本结论后，作为**可在设计层解决的架构冲突**关闭；不需要修改 D-01–D-05，也不需要新增 Human 决策。最小解决方案是退役 RS-2 的 review creation/update 限制，并彻底弃用旧 Agent App Integration bypass 依赖；保留 RS-3 的 deletion/non-fast-forward 与 RS-4A/4B/RS-1 的非 review/main 保护。
- **不关闭验证待办：** §6 的真实 GitHub 验证仍是实施前条件，文档结论不能替代它。
- **不处理 GH-F09，不修改 v0.7，不开始实施。**

**结论：GH-F10 可经 Ruleset scope 解决，不是 D-01/D-02 的不可执行冲突；不应通过放宽 D-02 来修复。**
