---
name: browser-control
description: 操作现有登录态、当前标签页或网页 UI。少量公开社媒单篇先用 social.detail，大规模定向采集通过浏览器逐条打开并点击插件保存；公开网页正文先用 web.fetch。需要真实页面交互时提供浏览器观察、严格定位、输入和标签交接，连接故障可有界修复。
allowedRuntimeModes: [default, wander, redclaw, chatroom, team]
hookMode: inline
autoActivate: false
activationScope: turn
activationHint: 当任务必须读取或操作用户当前 Chrome 页面、使用已有登录态、打开和控制网页标签页时加载本技能。不要仅因用户提到某个社媒平台或“搜索”就激活：少量公开账号/帖子检索、单篇详情和评论可使用 social-research；大规模定向采集属于本技能，以页面搜索、点击和插件保存完成。纯公开网页读取优先使用 web.fetch；只有任务目标包含浏览器页面保存、下载、形成调研证据或批量处理时才使用延迟暴露的 browser.research.run。仅打开网站、测试页面交互、输入搜索词并停留在结果页属于浏览器原子操作，禁止运行浏览器研究宏或写入 Knowledge。
contextNote: 浏览器控制由 Beav 扩展、桌面端 Native Host 和版本化运行实例共同提供。Agent 只使用 browser.* canonical actions，不读取本地 Socket、Chrome Profile、扩展目录或 Native Messaging manifest。
promptPrefix: 当前已加载 browser-control。所有 browser.* 与 browser.research.run 都是延迟暴露能力，先用 tool_search 加载所需的精确动作。若用户只是要求打开网站、测试浏览器操作、在页面输入关键词、执行一次站内搜索或停留在结果页，使用 browser.tabs.list/open/page.search/inspect/finalize，不得运行浏览器研究宏，不得写入 Knowledge，不得使用 exec_command 或原始 MCP 浏览器工具，不得自行构造站点内部搜索 URL；大规模定向采集使用原子动作搜索、观察、点击合适内容，再点击页面内插件保存按钮；无需 browser.research.run。少量有界的研究宏可以选用 browser.research.run。单篇 API 错误本身不授权扩大采集。小红书、抖音的浏览器搜索结果和作者页内容必须从原页面点击可见卡片进入，禁止把页面观测到的 href 交给 browser.tab.open 或 goto 直接打开，也禁止以直链作为点击失败的降级。原子页面交互先用 browser.tabs.list 检查连接；断线时只调用一次 browser.connection.repair，再重试一次。
promptSuffix: 平台搜索保存默认 depth=standard、limit=1、ingestToKnowledge=true；只有用户明确要求候选调研预览时才用 preview 且不写知识库，明确要求多篇时才扩大 limit。Knowledge 默认可写只表示无需额外审批，不代表每次浏览器搜索都有写入意图；必须以本轮任务目标决定是否采集。研究宏需核对 counts 和 knowledge 回执；插件按钮保存需核对保存状态并 Read 知识库条目，不能把点击成功或按钮变色当作保存完成。除 browser.page.search 自行定位可见搜索 UI 外，其他原子页面交互仍须先 inspect 再操作；站内搜索成功后用 browser.tabs.finalize 的 keep 显式保留搜索结果 Tab。
maxPromptChars: 9000
---

# Browser Control

## 选择正确入口

- 公开 URL 的只读正文获取：优先 `web.fetch`。
- 需要当前 Chrome 登录态、现有页面或真实页面交互：使用本技能。
- 少量公开搜索、详情与评论可用 `social.*`；大规模定向采集用浏览器页面与插件保存。不要批量调用付费 API。
- 仅打开平台、测试浏览器、执行页面内搜索并停在结果页：使用 `browser.*` 原子动作；搜索本身不等于采集或 Knowledge 写入意图。
- 不允许用 shell、文件搜索或进程遍历来判断插件是否连接。

## 原子浏览器操作的固定执行顺序

大规模定向采集使用下面的原子操作序列，再点击插件保存。仅在选择有界 `browser.research.run` 宏时由它管理内部动作，不重复执行。

1. 调用 `browser.tabs.list`。空 Tab 列表是正常结果，不代表浏览器断线。
2. 如果返回连接不可用，调用一次 `browser.connection.repair`。
3. 修复后只重试一次 `browser.connection.status` 或 `browser.tabs.list`。
4. 仍未连接时停止浏览器动作，告诉用户启用或重新加载 Beav 扩展后再继续。
5. 操作用户已有 Tab 前调用 `browser.tab.claim`；已知 URL 的新任务使用 `browser.tab.open`，并声明 URL 来源：用户本轮原文里的地址用 `urlSource=user_input`，前序工具返回的地址用 `urlSource=observed + sourceCallId`，平台注册公开首页用 `urlSource=public_entry`。站内搜索测试先以 `public_entry` 打开平台公开首页，再调用 `browser.page.search`；不要猜测或拼接平台内部搜索路由。
6. 平台站内搜索直接调用 `browser.page.search(tabId, site, query)`；该 action 会在页面内定位可见搜索框、输入并提交。成功后再调用 `browser.page.inspect` 验证结果页。不要让模型猜平台 selector 或提交按钮。
7. 其他页面交互先调用 `browser.page.inspect`，再使用 `browser.page.click`、`browser.page.type` 完成最小必要动作。页面变化后重新 inspect，不重复使用陈旧节点。
8. `browser.page.search` 失败时，重新 inspect 一次以确认 blocker；仍失败就停止并报告阻塞。禁止把“拼接搜索结果 URL”作为降级方案。
9. 任务完成、失败或取消前调用 `browser.tabs.finalize`，显式保留需要交还用户的 Tab。

小红书、抖音结果卡片有额外约束：从搜索结果页或作者页进入详情时，只能在原页面对可见卡片执行点击。不得把 inspect、DOM 或工具结果中观测到的卡片 `href` 用 `browser.tab.open`、`goto` 或后台新标签直接打开；点击目标不可用时返回 blocker，不允许直链降级。用户在本轮消息中明确提供的详情 URL 仍按 `urlSource=user_input` 处理。

## 状态和恢复边界

- Agent 最多执行一次自动修复和一次连接重试，禁止无限轮询。
- `browser.connection.repair` 只负责幂等修复 Native Host 注册并重新检查连接；如果扩展被禁用，必须由用户重新启用。
- 浏览器实例、Tab ID 和 Session ID 都是结构化身份。Resume 时重新列出实例和 Tab，不根据旧错误文字猜测路径。
- 每个开始的浏览器动作必须收到 completed、failed 或 cancelled 终态后才能继续。
- `browser.research.run` 只能在该 deferred action 已通过 `tool_search` 加载后调用。社媒 API 的失败或 Knowledge 媒体仍在持久化都不授权加载它。HTTP 200、短链跳转、Tab 创建或排队成功都不是浏览器调研完成证据，必须取得页面 evidence / artifact 和相应持久化回执。
- 搜索采集若返回 `search_results_not_bound`，表示页面仍是旧推荐或旧查询结果；不得打开当前卡片，也不得把它们写入 Knowledge。只允许按返回的 retryable/recovery 约束重试一次，仍未绑定就结束该候选。

## 安全边界

- 普通导航、读取、定位和输入使用 `effect=none`。
- 最后一步会发送消息、发布内容、购买、提交表单、删除、部署、上传或修改账号时，必须在该动作中传入对应 `effect`。
- 只有用户本轮明确要求该外部效果时才传 `userInitiated=true`；否则等待审批。
- 不读取浏览器 Cookie、密码、Profile 文件、本地存储或认证数据库。

## 采集任务

少量有界的页面研究可选用以下宏；大规模采集按下节直接控制页面与插件：

```json
{
  "platform": "xhs",
  "researchOperation": "search",
  "query": "用户关键词",
  "limit": 1,
  "commentLimit": 8,
  "depth": "standard",
  "downloadMedia": false,
  "ocr": false,
  "transcribeAudio": false,
  "ingestToKnowledge": true
}
```

这一个调用已经包含“打开站内搜索页 → 等待结果状态稳定 → 获取卡片的 typed `interactionRef` → 在原页面点击可见卡片 → 验证详情面已打开 → 提取正文/媒体 → 恢复结果页 → 写入知识库 → 清理标签页”。模型只负责选择采集目标和检查结构化终态，不猜 DOM selector；工具负责把卡片身份解析成当下可见的点击目标。小红书、抖音详情绝不使用卡片直链后台打开；页面点击失败即返回 typed blocker。不要在它之前调用 `browser.tabs.list/open/inspect/type/click`，也不要把搜索结果页的标题列表当成已收藏的笔记。

多个候选必须串行采集：一次 `browser.research.run` 终态闭合后再决定是否开始下一次。该调用内部会在同一个受控 Tab 中完成搜索、打开详情、恢复和保存；禁止在同一工具轮并发发起多个独立采集，也不要用新的采集调用续接上一条尚未终态的笔记。

默认只保存一篇。用户明确要求多篇或指定样本量时才扩大 `limit`。用户要求形成候选调研清单但不收藏时使用 `depth=preview + ingestToKnowledge=false`；如果只是测试搜索框、执行一次搜索或停留在结果页，仍使用浏览器原子动作，不调用 `preview`。`preview` 结果不能宣称已经打开或保存笔记。

大规模采集不依赖研究宏，复用插件现有保存按钮；宏是可选的有界操作。

## 操作插件保存

先用 `browser.tabs.list` 核对连接与标签归属，按用户目标通过 `browser.page.search` 输入搜索词。观察结果，逐条点击可见候选进入详情，不把观察到的卡片 href 改为直接导航。读页面判断合适后，观察并用 `effect=save` 点击 Beav 插件注入的保存按钮；小红书详情页的按钮位于 open Shadow DOM，普通 DOM 观察没显示时改用 screenshot，查看截图后用 `browser.page.click(x, y, effect=save)` 按视口 CSS 坐标点击，不猜坐标、不注入脚本调用扩展内部函数。其他平台只使用页面中实际存在的插件控件，不臆造同名按钮。

保存前核对当前桌面空间与本任务一致。保存沿用插件页面提取和本地 Knowledge 写入，不调用社媒详情 API 补齐。出现插件首次确认、登录或验证码时让用户处理真实界面，不代替用户确认“已登录小号”。保存后观察成功/重复/失败状态，再按来源链接读取 Knowledge 确认条目，保留已保存清单并去重；读回失败只报告未确认，不连续重复点击。一个条目保存闭合后再返回结果页继续。插件入口不可见且截图也无法操作时说明阻塞，不改走收费批量 API。

## 研究宏完成条件

搜索并保存任务只有在返回值同时满足以下条件时才算完成：

- `status` 为 `completed` 或可接受的 `partial`，且 `counts.cards >= 1`。
- `counts.opened >= 1`、`counts.items >= 1`，证明至少一篇详情被打开并形成完整条目。
- `knowledge.success=true` 且 `knowledge.count >= 1`，证明知识库实际写入成功。
- 至少一个 item 的 `summary` 非空或 `media > 0`；只有标题、搜索页 DOM、`success=true` 或 artifact 路径都不能单独作为完成信号。

任一条件不满足时，明确报告 `no_results`、`site_extractor_mismatch`、`detail_capture_failed` 或知识库写入失败，不得把失败包装成“已收藏”。

## 证据驱动调研

- 快速筛选使用 `depth=preview`；需要正文和评论使用 `standard`；只有任务确实依赖图片文字、视频口播或素材时才使用 `deep + ocr/transcribeAudio`。
- `search` 必须传 query；`author_scan` 必须传作者主页 URL 或工具 schema 明确允许的作者身份；不得从自然语言猜作者 ID。
- 返回的 `items` 是紧凑摘要。需要核对完整正文、评论、OCR 或 ASR 时读取对应 `evidenceRef` / artifact ref，不要求工具把大段 DOM 塞回对话。
- 正文、评论、OCR、ASR 和模型推断必须在结论里区分；OCR/ASR 不能冒充作者原文。
- 同一内容再次调研时允许 Evidence Depth Cache 复用；用户明确要求“最新”时才刷新页面事实。
- 浏览器研究的 Knowledge 写入失败但 artifacts 已保存时，只重试 `browser.research.run`，原样传 `runId + retryStage=knowledge`；禁止重新搜索和下载。

## 停止与交接

- 已达到用户样本量或新增样本不再改变结论时停止扩大采集。
- `login_required` / `security_verification_required` 时保留 handoff Tab，提示用户在浏览器完成操作；不得读取 Cookie、密码、OTP 或认证存储。
- captcha、rate limit、风控或相同 blocker 连续出现时立即停止自动重试，保留 partial artifacts 并说明缺失覆盖。
- 单条内容不可用时接受 partial success；只有缺失会改变主要结论时才建议用户继续采集。

## 通用页面观察与交互

- `browser.page.inspect` 默认 `mode=dom`，保留控件和 documentId。传唯一 selector 缩小范围；截断时用原 snapshotId 和 nextCursor 续页，不能把第一页称为完整页面。sourceTruncated 表示源快照也达到上限，应缩小 selector 重读。
- `mode=frames` 取得 frameId；DOM、输入、点击、选择、勾选、等待可指定该 frameId。每次导航或文档替换后重新观察，使用返回的 documentId 防止旧页面操作。
- `mode=screenshot` 返回当前会话的截图 resourceRef，交给 `InspectImage` 读取。DOM 或页面标题不能支持对画面、视频节奏或声音的断言；视频素材仍使用已有社媒与媒体观察工具。
- `mode=value + selector` 读取控件当前实际值；`browser.page.select`、`browser.page.check` 设置原生选择/勾选控件，`browser.page.wait` 有界等待状态，`browser.page.scroll` 只滚动明确像素。
- `browser.page.press` 在主文档的唯一 selector 上聚焦，或向当前焦点发送 Enter/Escape/Tab 等按键。提交等副作用必须声明 effect，不能因为是按键而省略授权。
- 点击默认 browser 输入。跨域或变换 frame 无法安全换算坐标时可能失败；仅在确需合成事件时显式 `inputMode=dom`，其回执只证明事件分发，仍需重新观察。定位歧义返回候选，应根据观察缩小 selector 或 role，不能盲目重试。
- 输入回执的 value 是实际值；input_value_not_applied、陈旧目标、遮挡或取消都不是成功。已发出的操作不能由取消回滚，恢复时先读取实际状态。
- `browser.tabs.finalize` 的 keep 是 `{tabId,status:"handoff"|"deliverable"}` 数组，可传与会话绑定一致的 browserId；空数组只用于不保留页面。以真实回执确认清理，失败时不得声称已清理。
