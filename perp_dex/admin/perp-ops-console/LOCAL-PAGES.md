# 本地 HTML 菜单映射（非远程 embed）

运营控制台侧栏中 **合约交易 / 体验金 / 合伙人 / 积分 / VIP&费率 / 排行榜 / 邀请返佣 / 权限** 等项，在壳内主区域加载 **本仓库** `perp_dex/admin/*.html`（`prototypeAdminBase: '../'`），带 `chromeless=1` 隐藏各页历史侧栏。

已移除 Origin 构建包中的「平台后台 · 远程原型 / 实时读取 GitHub Pages」横幅与外层 iframe 说明区。

| 壳内路由 | 菜单 | 本地文件 |
|----------|------|----------|
| `#/platform/permissions` | 权限与用户 | `权限配置后台.html#staff` |
| `#/platform/fiat-rate` | 法币汇率配置 | `法币汇率配置.html` |
| `#/platform/contract-trading` | 交易对配置 | `合约交易后台.html` |
| `#/platform/risk-fund` | 风险保障基金管理 | `风险保障基金管理.html` |
| `#/platform/user-data` | 用户数据 | `用户中心.html` |
| `#/platform/mm-dashboard` | 做市商数据看板 | `做市商数据看板.html` |
| `#/platform/invite-rebate` | 邀请返佣管理 | `邀请返佣后台.html` |
| `#/platform/partners` | 合伙人管理 | `代理中心后台.html#agent` |
| `#/platform/partner-applications` | 合伙人申请 | `代理中心后台.html#partner-applications` |
| `#/platform/rebate-migrations` | 迁移返佣关系 | `代理中心后台.html#migrate` |
| `#/platform/partner-approvals` | 合伙人审核 | `代理中心后台.html#approval` |
| `#/platform/commission-settlement` | 佣金对账与发放 | `代理中心后台.html#settlement` |
| `#/platform/partner-logs` | 操作记录 | `代理中心后台.html#logs` |
| `#/platform/bonus-card-config` | 卡组配置 | `体验金后台.html#config` |
| `#/platform/bonus-batch-issue` | 批量发放 | `体验金后台.html#issue` |
| `#/platform/bonus-approvals` | 发放审批 | `体验金后台.html#approval` |
| `#/platform/bonus-query-reclaim` | 数据查询&回收 | `体验金后台.html#users` |
| `#/platform/bonus-logs` | 操作记录 | `体验金后台.html#logs` |
| `#/platform/leaderboard-users` | 排行榜用户数据 | `排行榜后台.html` |
| `#/platform/vip-config` | VIP 配置 | `VIP配置.html` |
| `#/platform/fee-settings` | 用户费率设置 | `用户费率设置.html` |
| `#/platform/fee-approvals` | 费率审批 | `用户费率设置.html#approval` |
| `#/platform/fee-logs` | 费率操作记录 | `费率操作记录.html` |
| `#/platform/points-overview` | 积分发放总览 | `积分后台.html#overview` |
| `#/platform/points-pool` | 每周积分总池 | `积分后台.html#config` |
| `#/platform/points-bonus` | 积分加成 | `积分后台.html#bonus` |
| `#/platform/points-users` | 用户积分查询 | `积分后台.html#users` |
| `#/platform/points-manual` | 手动发放积分 | `积分后台.html#manual` |
| `#/platform/points-approvals` | 积分审核 | `积分后台.html#approval` |
| `#/platform/points-logs` | 操作记录 | `积分后台.html#logs` |

原生 React 路由仍以 `menu-index.html` / `MENU-COVERAGE.md` 为准。

**说明：** 本地页含独立 `<script>` 与 hash 子路由，壳内通过同源文档宿主加载完整 HTML 行为；若要从 Origin `perp-gary-admin` 彻底改为 DOM 内联渲染，需改源码后 `npm run build:admin` 再同步。