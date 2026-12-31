# API IP 管理

## 1. 背景与范围

用户在创建 API Key 后，可在 **Key 详情** 中查看凭证概要，并支持配置 **IP 白名单**，配置后可限制仅可信来源调用需授权的API接口。

|端|原型路径|
|---|---|
|Web · API 管理|[链接](https://dashuaibizzy.github.io/prototype/perp_dex/API%E7%AE%A1%E7%90%86.html)|
|后台 · 用户中心 API 管理（代管）|[链接](https://dashuaibizzy.github.io/prototype/perp_dex/admin/perp-ops-console/perp_ops_console.html#/platform/user-data) 用户数据 -\> API管理子页面|



## 2. 详情新增 IP 白名单

- 详情弹窗-已开启样式：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=ODMyZDBjYzlkYmVhMjcyOGRkMDI2YTk1YmNhNzUzYjJfNTVkMDcyMjA1ODNkMTcxOTMwMmViMTc1MzYwNmEyZTRfSUQ6NzcyNTAwMDc5NTQ5MzYwMTA0NV8xNzk4Njg4NzE4OjE3OTg3NzUxMThfVjM)



- 详情弹窗未开启样式：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=YTk2NTBjOWM1ZTQxMmY2ODkxYTZmNWI1YmVjMjYzMDBfOWJlOGFhOWNmMjY3Y2NmYmQ0YTE4MzMwYjEzNDQ4MzdfSUQ6NzcyNDk3ODg3NzI5ODE1MTE4OV8xNzk4Njg4NzE4OjE3OTg3NzUxMThfVjM)



**弹窗右下方按钮更新为编辑按钮，点击编辑进入编辑子页面。**



## 3. 编辑子页面

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=MjczYzAxZDNkODFlMzdjNzM3YTliOWE3YjY2Yjc1ZDNfNTcwNzQzZDlhMmU4OGY2MTMzYmFlNzRhNWFiNDBiMjVfSUQ6NzcyNDk3OTMzODUwMzgzNTQxNl8xNzk4Njg4NzE4OjE3OTg3NzUxMThfVjM)



1. 备注：支持修改备注

2. **IP 白名单主开关**

    - **关闭**：不展示 IP 列表与绿色提示条；用户不可在此状态下维护 IP 列表。

    - **开启**：展示下方内容与 IP 列表。

3. **IP 白名单列表：支持按行输入 IP 白名单配置。**

4. 保存按钮：如有修改更新，需验证 GA 后可保存最新修改。

