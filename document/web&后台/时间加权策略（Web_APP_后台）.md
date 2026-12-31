# 时间加权策略（Web_APP_后台）

> **【重要说明】**
> 
> 本文档描述 **时间加权策略（TWAP）** 在 Web / App 上的信息展示、下单参数与交互流程。
> 
> 策略拆单、吃单定价、风控停策略、撤单与资金处理等 **底层撮合与风控规则** 以合作方合约交易系统为准；若与原型展示不一致，以产研对齐结果为准。
> 
> 

---

## 策略定义

### 1.1 产品定义

**时间加权策略（TWAP）** 将用户目标成交量拆成多笔小额委托，按固定 **时间间隔** 依次以 **吃单** 方式下单，从而降低大单对盘口造成的冲击与滑点。



- 帮用户把大额订单拆分成小额订单，分批吃单。此策略对市场造成较小波动，不易产生滑点。

- 通过简单设置价格区间、下单间隔，策略将大单委托自动拆为多笔委托，并按照设置的间隔时间来触发现价委托。

- 用户可在策略运行中查看进度与成交；**手动停止** 时撤销未成交委托并停止后续拆单，**已成交部分不受影响。**

    

### 1.2 核心参数

|参数|说明|
|---|---|
|**交易对**|当前合约交易对|
|**开仓 / 平仓方向**|策略方向维度|
|**全仓 / 杠杆**|保证金模式与杠杆倍数|
|**价距模式（下单模式）**|**支持选择：价距** 或 **比例**<br>- 价距：挂子单IOC的委托价=当前盘口买一卖一价+价距数值<br>- 价距：挂子单IOC的委托价=当前盘口首档价+(盘口首档价\*比例数值)|
|**吃单价优于盘口**|子单吃单定价偏移的具体 **价距** 或 **比例 的数值**<br>|
|**吃单限制价**|策略是否允许运行的限价门槛<br>买向：低于吃单限制价时策略循环才会下发子单<br>卖向：高于吃单限制价时策略循环才会下发子单|
|**订单时间间隔**|相邻两笔子委托的最小时间差|
|**单笔委托量**|每笔子单的基础币数量|
|**委托总量**|策略生命周期内目标成交的基础币总量|



### 1.3 策略状态

|状态|子状态|说明|
|---|---|---|
|**运行中**|-|策略正常运行中|
|**已停止**|**已手动停止**|用户手动停止策略|
||**运行结束**|策略正常运行周期结束|
||**委托失败**|策略运作过程中委托IOC订单失败|

---

## 2. 策略执行流程图



说明：风控强制停止、资金不足等分支本期原型未单独画支路，以实现方策略引擎为准。



---

## 3. 策略交互与流水

### 3.1 Web 下单与策略管理

**Web 原型**：[链接](https://dashuaibizzy.github.io/prototype/perp_dex/%E5%90%88%E7%BA%A6%E4%BA%A4%E6%98%93.html)（止盈止损 Tab 下子类型「时间加权策略」；底部数据区「策略」Tab）

#### **下单入口：**

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=ZGUxOTNkNjVmZDQ2ODA3ODEwNWM1YmVlNmZiNjBlMWZfYjJkZjg1YTc4ZDY0Y2VhMWQ1YjhiMjYyNDYyNTdjNzNfSUQ6NzcyMzE3MjEyNjc2ODc2MjYwM18xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 左侧订单区 Tab「止盈止损」新增一个子类型下拉：**时间加权策略**

- 策略下单字段分组：**价格区间**（下单模式、吃单价优于盘口、吃单限制价）→ **订单的时间间隔** → **挂单数量**（单笔委托量、委托总量）。

- 下单检查与报错样式：

    |    **字段 ID**|    **规则**|    **输入框底部错误提示（示例）**|
    |---|---|---|
    |    **吃单价优于盘口**|    （首先输入框要根据价格精度和最新步进限制）<br>    不可为空|    请输入吃单价优于盘口|
    |    **吃单限制价**|    （首先输入框要根据价格精度和最新步进限制）<br>    不可为空|    请输入吃单价限制价|
    |    **订单时间间隔**|    **固定 5 \~ 120**（含边界）|    时间间隔的范围应为 5 \~ 120 秒|
    |    **单笔委托量**|    **基础币种精度 \* 2 \~ 1,000,000**（含边界）|    单笔数量的范围 0.02 BTC \~ 1,000,000 BTC|
    |    **委托总量**|    **基础币种精度 \* 2 \~ 1,000,000**（含边界）|    单笔数量的范围 0.02 BTC \~ 1,000,000 BTC|



**特殊交互要求：**

- 选择比例，吃单价优于盘口提示 推荐 0.5% 文案

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NjIwN2VlOTA5YTQ2MGU5MGU0ZGU0NGRkMzliM2FkMGVfM2UxMmVjNDFiMjE4Mzk2ZjQ4Mzc0NWIyMzQwYzQxZTBfSUQ6NzcyMzE3MjYyMzgyMzE3OTUzM18xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 虚线字段都需要按照原型浮窗提示文案：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NTEwM2VhNzI0ZDE5NDJmNDc1ZTU1MGJhNjAwNjU0MTdfNzdiOWVjNjExMDQ0OGJiMDFkZmNjZDViMGYwZWUyNTFfSUQ6NzcyMzE3MzA4ODM3MTY3NDg1OV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 下单按钮底部不显示：预估爆仓价

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=Zjk3OTE4MjFjMGI1MWYwNjRkODU0MzhkOTA4Njg2NmZfMGExY2Q4OWQ1YmMxZTFkMjUxZGY5NTgzYzYxOGQxNTJfSUQ6NzcyMzE3MzIxODU2Mjg3MTA0NV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)





#### 策略管理：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=MDA0ZWRjZWM5MThjYWE2ZDQyYjBkZWM3Y2E1NWIyNzVfMjY3NGUzOTU5YzFlYTk5MDRiYTdkNjM4ZGM0MTFhM2FfSUQ6NzcyMzE3NjY1NjE3MjUxOTE4OV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NGUxYWE5YjUyOTQzYjg4OTRlNWJlZTRiMzY2NTBmZDVfNWY4MmZlMzgzOTNiYzRjYTM2M2Y2ZDNkMzQxNWU4YjhfSUQ6NzcyMzE4MTQ5OTIzMDUyMzE0MF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 主 Tab **策略 (N)**，N 显示当前策略合计数量；右上角支持筛选：**正在运行** / **已停止**；

- 字段表头：

    |    **字段**|    **说明**|
    |---|---|
    |    策略名称|    拼接：交易对名称 + “时间加权策略”固定文案 + 杠杆模式 与 杠杆 的标记|
    |    委托总量|    策略设置值|
    |    单笔委托量|    策略设置值|
    |    平均成交价格|    该策略累计成交的平均成交价格|
    |    成交额|    该策略累计成交的基础币种数量总和|
    |    吃单价优于盘口|    策略设置值|
    |    吃单限制价|    策略设置值|
    |    时间间隔|    策略设置值|
    |    策略状态|    - 运行中显示：运行时长，格式为 运行时长 N 分<br>    - 已结束显示：已结束状态的子状态|
    |    运行时长|    仅已结束有该字段，显示：开始时间准确到分 至 结束时间精确到分<br>    YYYY-MM-DD HH:mm-YYYY-MM-DD HH:mm|
    |    操作|    - 运行中支持：停止、详情<br>    - 已结束支持：详情|

- 筛选：

    - **正在运行**：支持 隐藏其他合约 筛选；

    - **已停止：**支持筛选栏（周期、日期、合约、方向）



#### **策略详情：**

- 样式：以右侧抽屉展示交互

正在运行原型参考：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=MjM5NTI1Njg5OGRjZTY3MzljNDlhOTk5YWQ0MDQ0NzJfMWVmNTQzMjNkNmNhMjA0M2U0YmM3NGZiZGQyMjljNDFfSUQ6NzcyMzE4MTE2Nzc5NDAzMjQwNV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

已停止原型参考：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NDFkMTFiODE3NzE0MTk3ZmI1MjI1ZjIyYjg3ODNkZGNfMTNhNDUyZWNiMzkxZTUzNGQ2NjE0YzJlYTE4NTg0YjRfSUQ6NzcyMzE4OTAyODc1Mjc1NjUwMV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)



- 顶栏：交易对、类型标签「时间加权策略」、运行时长/停止态、方向与杠杆；

    - 按钮仅运行中可见可操作：**停止（点击后策略停止运转）**、**修改参数（点击弹出修改弹窗）**

- **策略详情：**

    |    **字段**|    **说明**|
    |---|---|
    |    委托时间|    创建加权委托的时间，格式：YYYY-MM-DD HH:mm:ss|
    |    吃单价优于盘口|    策略设置值|
    |    吃单限制价|    策略设置值|
    |    时间间隔|    策略设置值|
    |    单笔数量|    策略设置值|
    |    已成交|    该策略累计成交的基础币种数量总和|
    |    委托总量|    策略设置值|
    |    平均成交价格|    该策略累计成交的平均成交价格|
    |    策略状态|    - 运行中显示：部分生效中<br>    - 已结束显示：对应已结束状态的子状态|
    |    策略ID|    策略ID（支持复制，以及显示复制图标）|
    |    创建时间|    创建加权委托的时间，格式：YYYY-MM-DD HH:mm:ss|
    |    停止时间|    策略停止的时间，格式：YYYY-MM-DD HH:mm:ss（仅在已停止详情中展示）|

- **相关持仓：仅在运行中展示相关持仓**

    字段：交易对名称、持仓模式、持仓量、可平量、开仓均价、盈亏、ROE%、保证金、维持保证金率

- **成交记录：对应策略下单的IOC委托订单**

    - 字段：委托时间、成交均价、委托价格、已成交、委托总量、手续费

    - 详情：展示交易成交流水（成交时间、数量、价格、成交金额、角色、手续费）



#### **修改参数：**

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NTVlNzQ5Y2UxYjQ2NmY3YWQ4YzJkMzFlOGRjYjhmYWVfZDJkNGIxOTAwNGE2OWM2M2FjYzU5ODBkMWQwMmJlZjVfSUQ6NzcyMzE5MzYzNTg4OTUxNjMwMV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 样式按照弹窗展示

- 弹窗內输入框按照当前数值默认填入

- 字段以及检查，都与下单一致

- 底部显示可用金额与对应方向的可开数量

    

### 3.2 App 下单与策略管理

**App 原型（合约交易）**：[链接](https://dashuaibizzy.github.io/prototype/perp_dex/app/%E5%90%88%E7%BA%A6%E4%BA%A4%E6%98%93.html)（委托类型「时间加权策略」→ 全屏下单页；仓位区「策略」Tab）

#### **下单入口：**

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=MjM1M2E2MjE5ODMxODI0MjlhMGRjMTc1YWI5OTE5MDBfODIxOWQ1ZDc2ZGRhYThhZWM2OTU5M2E5NzQ4ZGI0ODBfSUQ6NzcyMzIwNDMxNzI2MzQ0OTg2NF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 委托类型选择 **时间加权策略** → 进入全屏子页面。

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NjI0ZGUxNjY4Y2U1N2E0MjJjMDExYTZmOTdjMTUzZTRfMzQxZWJjYjk2NjQwZDQwMTM3M2E5OTMyODE1ZjViMWJfSUQ6NzcyMzIwNDY5MDc2NjIwNDY1MV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- **标题：**时间加权策略 + 策略说明（三步底部弹层，静态页面见原型）。

- **K线区：**展示交易对名称、最新成交价、折叠按钮、K线周期选择、小屏K线

- **下单区：**

    - 开平仓选择

    - 保证金模式选择：点击弹出保证金模式设置弹窗

    - 杠杆选择：点击弹出杠杆配置弹窗

    - 策略下单字段分组：**价格区间**（下单模式、吃单价优于盘口、吃单限制价）→ **订单的时间间隔** → **挂单数量**（单笔委托量、委托总量）。

    - 下单检查与报错样式：

        |        **字段 ID**|        **规则**|        **输入框底部错误提示（示例）**|
        |---|---|---|
        |        **吃单价优于盘口**|        （首先输入框要根据价格精度和最新步进限制）<br>        不可为空|        请输入吃单价优于盘口|
        |        **吃单限制价**|        （首先输入框要根据价格精度和最新步进限制）<br>        不可为空|        请输入吃单价限制价|
        |        **订单时间间隔**|        **固定 5 \~ 120**（含边界）|        时间间隔的范围应为 5 \~ 120 秒|
        |        **单笔委托量**|        **基础币种精度 \* 2 \~ 1,000,000**（含边界）|        单笔数量的范围 0.02 BTC \~ 1,000,000 BTC|
        |        **委托总量**|        **基础币种精度 \* 2 \~ 1,000,000**（含边界）|        单笔数量的范围 0.02 BTC \~ 1,000,000 BTC|

    - 按钮底部显示：可用金额、开多仓最大可开数量、开空仓最大可开数量



#### **运行中管理 · 仓位区「策略」：**

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=OWNkZDRjODNhNGZjMzJjNWFhMDQ0MjlmN2ZjY2Y0ZDFfZDczOTA3ZWEwYjFjNWU3YmUyZDljOWFkMDEyZGEyZjFfSUQ6NzcyMzIwODMxNDk4ODgwOTk5N18xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 当前委托右侧新增一个新的 Tab：「策略」

- 策略卡片字段：标题「\{币对\} 时间加权策略」、全仓/方向/杠杆、绿色 **已运行 …**、参数摘要、**已成交/委托总量**。

    |    **字段**|    **说明**|
    |---|---|
    |    策略名称|    拼接：交易对名称 + “时间加权策略”固定文案 + 杠杆模式标记 + 交易方向标记 + 杠杆标记|
    |    运行时长|    格式为 运行时长 N 分|
    |    优于盘口价差(USDC)|    策略设置值；且如何为价距，标题后面新增 (USDC)：优于盘口价差 (USDC)|
    |    吃单限制价|    策略设置值|
    |    时间间隔(秒)|    策略设置值|
    |    单笔委托量|    策略设置值|
    |    已成交|    该策略累计成交的基础币种数量总和|
    |    委托总量|    策略设置值|
    |    操作|    - 停止：点击停止策略运转<br>    - 修改：点击弹出修改弹窗<br>    - 详情：点击进入策略详情子页|



#### **修改参数：**

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=OTEwMWUzNDY4OWRhOGY5OTQxYjY4MDZkY2U2ZmI1N2FfOTRjMDZjNGNjMjUwNWJjMTUyZTRiNWRkZDEwNzAzNGZfSUQ6NzcyMzIxMzMzMzA3NTA3MDczNV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

- 样式按照底部弹窗展示

- 弹窗內输入框按照当前数值默认填入

- 字段以及检查，都与下单一致；

- 底部显示可用金额与对应方向的可开数量



#### **策略详情：**

运行中详情原型：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NTQ3Yjg4MmJkYmYxYmFkNGNkOTZhZTVhYTVmNDk0NjdfOWNmNGViMzYxYTM0Zjk3MmE5N2FjMGE2OGVlNjU0MDVfSUQ6NzcyMzI1NjczMDQzMTI3ODg1NV8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NzVjM2EyYTMzY2Q2ZWI0Y2Q4ZWNhNzZjZTdlZjJjNzNfNDhkNzJjNDk3NjMwZTJjMTY2MTVjYmNlM2Y1NGM5M2NfSUQ6NzcyMzI2MDI2ODkwNjMzNjAxM18xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=MWY5MmIzNjU3ZmNlNzgzN2RjMDA1YTIxNDZjMzU1OTdfNDk3ZGJkYzVmZjUyYjMzOGRhMTMwOTE1NmM5ZmQ0N2VfSUQ6NzcyMzIzODM2MjU4MDAxMjgyMl8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

已结束详情原型：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=YjBjMjE5MzAxZjI5OGQ2ZTE4NzAxYmM2MWI3YTE3MGRfMTBiOWM5M2U1ODRhYjhhOTgyN2M5MWEwYmYwYzg2MzlfSUQ6NzcyNDE4MDUyOTM4OTU1NTQ4Ml8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NTRhOWJmYTU3ZmVkNDk1NmE1MjcwMTY5MDFiNTQ1NThfMWU0Yjg3NGJjNTVhNmZiYTZiYjM2ZTI4OWVmNWYwMTBfSUQ6NzcyNDE4MTIyMzA3NzEwNTQzMF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=YTljNzY4MTEyZmM5MzZiNGRjZjc5YmNmZWRmNjAzNDlfMjZiMzA3MDk3ZGExY2I1M2VhMTljNTZiZThlMmIyNDdfSUQ6NzcyNDIwMTAxNjI3NDQ3MjcxMl8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)



- 结构：顶部基础信息 + 三个Tab（策略信息、仓位、成交纪录）

- **顶部基础信息：**

    |    **字段**|    **说明**|
    |---|---|
    |    策略名称|    拼接：交易对名称 + “时间加权策略”固定文案 + 杠杆模式标记 + 交易方向标记 + 杠杆标记|
    |    状态标记|    - 运行中显示：运行中<br>    - 已结束显示：对应已结束状态的子状态|
    |    运行时长|    格式为：运行时长 N 分|
    |    创建时间|    格式为：创建于 YYYY-MM-DD HH:mm:ss|

- **策略信息：**

    |    **字段**|    **说明**|
    |---|---|
    |    吃单价优于盘口|    策略设置值|
    |    吃单限制价|    策略设置值|
    |    时间间隔|    策略设置值|
    |    单笔数量|    策略设置值|
    |    平均成交价格|    该策略累计成交的平均成交价格|
    |    已成交量|    该策略累计成交的基础币种数量总和|
    |    委托总量|    策略设置值|
    |    策略状态|    - 运行中显示：运行中<br>    - 已结束显示：对应已结束状态的子状态|

- **仓位：仅在运行中展示相关持仓**

    字段：持仓量、可平量、开仓均价、盈亏、ROE%、保证金、维持保证金率

- **成交记录：对应策略下单的IOC委托订单**

    - 字段：委托时间、成交均价、委托价格、已成交、委托总量、手续费



### 3.3 App 交易流水

**App 原型（交易流水）**：[链接](https://dashuaibizzy.github.io/prototype/perp_dex/app/%E4%BA%A4%E6%98%93%E6%B5%81%E6%B0%B4%E9%A0%81%E9%9D%A2.html)（「当前策略」「历史策略」）

#### 新增策略、历史策略 Tab：

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=YmFkNWI0YWY5OGE3NzY0ZTY2NTcyZjY4ZGM1NDFiYTVfMDA1NjQ0YjgyZTY4MjVmZTZjYjI4YmFlNTkzY2FjYzdfSUQ6NzcyNDIwMzc1NzMwNjY3OTA2NF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

|Tab|内容|
|---|---|
|**当前策略**|与合约页策略卡片同构；停止/修改/详情|
|**历史策略**|参看下方|



#### 历史策略卡片内容：

|**字段**|**说明**|
|---|---|
|策略名称|拼接：交易对名称 + “时间加权策略”固定文案 + 杠杆模式标记 + 交易方向标记 + 杠杆标记|
|已结束子状态|对应已结束状态的子状态|
|优于盘口价差|策略设置值；且如何为价距，标题后面新增 (USDC)：优于盘口价差 (USDC)|
|吃单限制价|策略设置值|
|时间间隔(秒)|策略设置值|
|单笔委托量|策略设置值|
|已成交|该策略累计成交的基础币种数量总和|
|委托总量|策略设置值|
|停止时间|格式为：停止时间 YYYY-MM-DD HH:mm:ss|
|操作|- 详情：点击进入策略详情子页|



#### **策略详情：**

内容直接参考 3.2 策略详情即可



### 3.5 用户旅程（端到端）

1. **下单**：选择币对 → 设置全仓/杠杆、开仓或平仓 → 填写价距/比例、限制价、间隔与数量 → 通过校验 → 二次确认 → 策略出现在「策略」列表。

2. **查看运行**：Web 策略 Tab / App 策略 Tab 或交易流水「当前策略」→ 查看已成交/委托总量与运行时长 → 进入详情看重成交均价、持仓与逐笔成交。

3. **修改参数**：仅 **运行中**（Web 抽屉/App 详情或卡片）→ 修改价距模式与各数值 → 确认（原型部分为演示态）。

4. **停止**：列表或详情点「停止」→ 未成交撤单、策略进入历史 → 已成交仓位保留。

5. **历史与复盘**：Web 策略 Tab 切「已停止」+ 筛选；App「历史策略」→ 详情查看终态、停止时间与成交记录。

---



## 4. 后台用户中心-详情

在用户中心详情页內新增「策略」Tab 数据。

- 显示策略ID

- 不支持停止操作

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NmFjOTI5NTNlYjE1NjY5ZGNmMjUzMWI4YWJiNGNlMDdfYzhmZGQ0Mzk3YThlNGQzODlmZWRhNDc4MWVjNzUyOWFfSUQ6NzcyNDI5MzcwMDYyMTc4MjgxMF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)

![Image](https://internal-api-drive-stream-sg.larksuite.com/space/api/box/stream/download/authcode/?code=NjhkMzY3NGQ3NDE5YjU3ODBmOGQzNmFkZjU0NjM2MjVfZTBmMTc4MzJmMWI5MzRmNDIzMjU2ZTY1YmY2OGZjYjBfSUQ6NzcyNDI5Mzc1MzQxODA1OTUyNF8xNzk4Njg4NzAzOjE3OTg3NzUxMDNfVjM)



