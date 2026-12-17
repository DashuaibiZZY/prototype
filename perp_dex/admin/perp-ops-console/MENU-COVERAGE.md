# 菜单与静态包覆盖说明

## 结论（无需按菜单逐个再写页面）

**所有「原生 React」页面** 已通过一次 `npm run build:admin` 打进 `perp_ops_console.html`（同一个 JS 包）。
侧栏里点到它们时，用 Hash 路由切换（`#/activities` 等），**不需要** 也 **没有** 为每个菜单单独再生成一个 HTML。

## 两类菜单

| 类型 | 侧栏举例 | 静态包内 |
|------|----------|----------|
| **原生** | 活动、消息、公告、平台配置、系统 | ✅ 已在 `perp_ops_console.html` |
| **本地 HTML** | 体验金、合伙人、积分、合约交易等 | ✅ 同仓库 `../` 下团队维护的 `*.html`（壳内主区加载，`chromeless=1` 隐藏历史侧栏） |

已去掉「远程原型 / 实时读取 GitHub Pages」类横幅；菜单项对应 `LOCAL-PAGES.md` 路由表。

## 原生菜单一览（`admin/` 内已包含）

| 分组 | 菜单 | Hash |
|------|------|------|
| 平台配置 | 币种管理 | `#/deposit-token-config` |
| 平台配置 | 提现风控配置 | `#/withdrawal-risk-config` |
| 平台配置 | 提现风控审核 | `#/withdrawal-risk-reviews` |
| 平台配置 | App 更新与下载 | `#/app-distribution` |
| 活动数据 | 活动数据总览 | `#/dashboard` |
| 活动数据 | 活动用户数据 | `#/activity-data` |
| 活动运营 | 活动管理 | `#/activities` |
| 活动运营 | 自定义任务完成名单 | `#/activities/custom-task-lists` |
| 活动运营 | Banner 管理 | `#/banners` |
| 活动审核与发布 | 活动内容审核 | `#/reviews` |
| 活动审核与发布 | 多语言 | `#/localization` |
| 活动审核与发布 | 紧急变更 | `#/emergency-changes` |
| 活动奖励结算 | 奖励发放 | `#/rewards` |
| 代币空投管理 | 代币发奖 | `#/usdc-payouts` |
| 代币空投管理 | 代币发奖审批 | `#/usdc-approvals` |
| 消息数据 | 消息数据总览 | `#/message-data` |
| 消息运营 | 用户与受众 | `#/message/audiences` |
| 消息运营 | 人工消息任务 | `#/message/tasks` |
| 消息运营 | 人工消息模板 | `#/message/manual-templates` |
| 事件通知 | 事件目录 | `#/message/events` |
| 消息审核 | 内容审核中心 | `#/message/reviews` |
| 消息审核 | 消息多语言审核 | `#/message/localization` |
| 公告中心 | 公告管理 | `#/announcements` |
| 公告审核 | 公告内容审核 | `#/announcement-reviews` |
| 公告审核 | 公告多语言审核 | `#/announcement-localization` |
| 系统管理 | 系统配置 | `#/system-config` |
| 系统管理 | 登录安全演示 | `#/login-security-demo` |
| 子页面 / 深链 | 活动规则配置 | `#/activities/rules` |
| 子页面 / 深链 | 新建人工消息任务 | `#/message/tasks/create` |
| 子页面 / 深链 | 消息预览 | `#/message/previews` |
| 子页面 / 深链 | 活动 Debug 预览（示例路径） | `#/activity/demo-activity` |

## 本地 HTML 菜单一览（`perp_dex/admin/`）

| 分组 | 菜单 | 壳内路由 | 本地 HTML |
|------|------|----------|----------|
| 系统 | 权限与用户 | `#/platform/permissions` | `%E6%9D%83%E9%99%90%E9%85%8D%E7%BD%AE%E5%90%8E%E5%8F%B0.html#staff` |
| 平台配置 | 法币汇率配置 | `#/platform/fiat-rate` | `%E6%B3%95%E5%B8%81%E6%B1%87%E7%8E%87%E9%85%8D%E7%BD%AE.html` |
| 合约配置 | 交易对配置 | `#/platform/contract-trading` | `%E5%90%88%E7%BA%A6%E4%BA%A4%E6%98%93%E5%90%8E%E5%8F%B0.html` |
| 合约配置 | 风险保障基金管理 | `#/platform/risk-fund` | `%E9%A3%8E%E9%99%A9%E4%BF%9D%E9%9A%9C%E5%9F%BA%E9%87%91%E7%AE%A1%E7%90%86.html` |
| 用户中心 | 用户数据 | `#/platform/user-data` | `%E7%94%A8%E6%88%B7%E4%B8%AD%E5%BF%83.html` |
| 用户中心 | 做市商数据看板 | `#/platform/mm-dashboard` | `%E5%81%9A%E5%B8%82%E5%95%86%E6%95%B0%E6%8D%AE%E7%9C%8B%E6%9D%BF.html` |
| 邀请返佣 | 邀请返佣管理 | `#/platform/invite-rebate` | `%E9%82%80%E8%AF%B7%E8%BF%94%E4%BD%A3%E5%90%8E%E5%8F%B0.html` |
| 合伙人中心 | 合伙人管理 | `#/platform/partners` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#agent` |
| 合伙人中心 | 合伙人申请管理 | `#/platform/partner-applications` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#partner-applications` |
| 合伙人中心 | 迁移返佣关系 | `#/platform/rebate-migrations` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#migrate` |
| 合伙人中心 | 合伙人审核 | `#/platform/partner-approvals` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#approval` |
| 合伙人中心 | 佣金对账与发放 | `#/platform/commission-settlement` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#settlement` |
| 合伙人中心 | 操作记录 | `#/platform/partner-logs` | `%E4%BB%A3%E7%90%86%E4%B8%AD%E5%BF%83%E5%90%8E%E5%8F%B0.html#logs` |
| 体验金 | 卡组配置 | `#/platform/bonus-card-config` | `%E4%BD%93%E9%AA%8C%E9%87%91%E5%90%8E%E5%8F%B0.html#config` |
| 体验金 | 批量发放 | `#/platform/bonus-batch-issue` | `%E4%BD%93%E9%AA%8C%E9%87%91%E5%90%8E%E5%8F%B0.html#issue` |
| 体验金 | 发放审批 | `#/platform/bonus-approvals` | `%E4%BD%93%E9%AA%8C%E9%87%91%E5%90%8E%E5%8F%B0.html#approval` |
| 体验金 | 数据查询&回收 | `#/platform/bonus-query-reclaim` | `%E4%BD%93%E9%AA%8C%E9%87%91%E5%90%8E%E5%8F%B0.html#users` |
| 体验金 | 操作记录 | `#/platform/bonus-logs` | `%E4%BD%93%E9%AA%8C%E9%87%91%E5%90%8E%E5%8F%B0.html#logs` |
| 排行榜 | 排行榜用户数据配置 | `#/platform/leaderboard-users` | `%E6%8E%92%E8%A1%8C%E6%A6%9C%E5%90%8E%E5%8F%B0.html` |
| VIP&费率 | VIP 配置 | `#/platform/vip-config` | `VIP%E9%85%8D%E7%BD%AE.html` |
| VIP&费率 | 用户费率设置 | `#/platform/fee-settings` | `%E7%94%A8%E6%88%B7%E8%B4%B9%E7%8E%87%E8%AE%BE%E7%BD%AE.html` |
| VIP&费率 | 费率审批 | `#/platform/fee-approvals` | `%E7%94%A8%E6%88%B7%E8%B4%B9%E7%8E%87%E8%AE%BE%E7%BD%AE.html#approval` |
| VIP&费率 | 费率操作记录 | `#/platform/fee-logs` | `%E8%B4%B9%E7%8E%87%E6%93%8D%E4%BD%9C%E8%AE%B0%E5%BD%95.html` |
| 积分 | 积分发放总览 | `#/platform/points-overview` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#overview` |
| 积分 | 每周积分总池设置 | `#/platform/points-pool` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#config` |
| 积分 | 积分加成配置 | `#/platform/points-bonus` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#bonus` |
| 积分 | 用户积分查询 | `#/platform/points-users` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#users` |
| 积分 | 手动发放积分 | `#/platform/points-manual` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#manual` |
| 积分 | 积分审核 | `#/platform/points-approvals` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#approval` |
| 积分 | 操作记录 | `#/platform/points-logs` | `%E7%A7%AF%E5%88%86%E5%90%8E%E5%8F%B0.html#logs` |

## 验收

打开 [`menu-index.html`](./menu-index.html) 可逐项点开原生与嵌入链接。

