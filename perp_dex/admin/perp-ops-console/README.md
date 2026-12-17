# Perp 运营控制台（整站静态原型）

本目录是 **perp-gary-admin 全站运营后台** 的已构建静态包，覆盖 **活动、消息、公告、平台配置（币种/风控等）、代币发奖、系统管理** 等原生页面，以及侧栏里对同仓库 `perp_dex/admin/*.html` 的嵌入面板。数据在浏览器 `localStorage`。

**全项目唯一后台菜单入口**：**`perp_ops_console.html`**。合约/体验金/合伙人等项在壳内加载 **本仓库** `../` 下 HTML（见 [`LOCAL-PAGES.md`](./LOCAL-PAGES.md)），无远程原型阅读器 UI。本地页在壳内打开时带 `chromeless=1` 隐藏历史侧栏。

## 复制到 prototype

将本目录 **全部文件** 复制到：

`prototype/perp_dex/admin/perp-ops-console/`

推送后打开：

`https://dashuaibizzy.github.io/prototype/perp_dex/admin/perp-ops-console/perp_ops_console.html`

默认进入活动数据总览（`#/dashboard`，可在 `perp-ops-console.config.js` 改 `initialPath`）。

## 菜单覆盖与验收

- **[`MENU-COVERAGE.md`](./MENU-COVERAGE.md)**：原生 vs 嵌入菜单清单。
- **[`menu-index.html`](./menu-index.html)**：可点击验收索引。

## 改配置

编辑 `perp-ops-console.config.js`。示例见 `perp-ops-console.config.example.js`。

## 重新生成本目录

在仓库根目录执行：

```bash
npm ci
npm run build:admin
```

然后提交 `admin/` 目录变更。