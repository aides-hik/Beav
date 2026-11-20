# 按文章类型选组件

同一类文章用相近的组件组合，排出来的气质才稳定。沿用改写阶段判定的主导类型；单独排版、没有类型判断时，从正文结构判断：步骤和命令多偏教程，并列条目多偏清单或合集，引语和人物经历多偏人物，数字和前后对比多偏复盘，论证多偏观点。用户指定的主题和组件偏好优先于本表。

## 怎么用

- 先定核心组件：它们构成全篇的排版主线。再按内容出现的位置加点缀组件，一篇点缀不超过 3 种；留白多的主题（humanist-paper、literary-classic）不超过 2 种。
- 表里的组件是候选，不是必须用齐。内容本身不是这种形态（没有步骤、没有原话、没有可比的参数）就不用。
- 主题建议只在用户和原稿没有偏好时参考，最终按 [主题索引](theme-index.md) 的优先级选。
- 组件的 HTML 见 [组件库](components.md)，一律用当前主题的 token 填色。

## 配方表

| 类型 | 核心组件 | 可选点缀 | 主题建议 | 章节标记 |
|---|---|---|---|---|
| 教程/操作 `tutorial` | 步骤；命令块（有可复制内容时） | 提示框、要点卡、小结卡 | technical-signal；面向新手或生活技能用 friendly-capsule | 编号 |
| 清单/方法 `method-list` | 编号小节、要点卡 | 金句卡、小结卡 | friendly-capsule 或 editorial-clean | 编号 |
| 资源合集 `roundup` | 工具卡、标签胶囊 | 对比表、参考资料 | technical-signal；周报合集用 news-wire | 按分组编号 |
| 实测/测评 `hands-on-review` | 工具卡或对比表、两图并排 | 提示框、数据大字 | technical-signal | 编号或短词 |
| 比较/选型/避坑 `comparison` | 对比表 | 提示框、小结卡 | editorial-clean 或 technical-signal | 编号 |
| 解释/科普 `explainer` | 要点卡、金句卡（一句话定义） | 引用、对比表（相近概念） | editorial-clean | 少量小标题 |
| 观点 `opinion` | 正文、金句卡、引用 | 分隔、数据大字 | 单篇强观点用 magazine-bold，其余 editorial-clean | 少用或不用小标题 |
| 热点/资讯解读 `news-explainer` | 数据大字、参考资料 | 时间线、引用 | news-wire；强观点解读用 magazine-bold | 短标题 |
| 人物/访谈 `profile` | 引语块、时间线 | 金句卡、分隔 | humanist-paper 或 literary-classic | 少量小标题 |
| 案例复盘 `case-review` | 数据大字、对比表、时间线 | 提示框、小结卡 | editorial-clean 或 magazine-bold | 编号 |
| 过程/实验/日志 `process-log` | 时间线或步骤 | 提示框、两图并排 | humanist-paper 或 technical-signal | 按阶段 |
| 个人故事 `story` | 正文、金句卡、分隔 | 引语块 | humanist-paper | 少用小标题 |
| 情绪/随笔 `essay` | 正文、分隔 | 金句卡（最多一处） | literary-classic 或 humanist-paper | 不用或极少 |
| 产品/项目介绍 `product-promo` | 工具卡、步骤 | 标签胶囊、参考资料、提示框 | technical-signal 或 editorial-clean | 编号或短词 |

## 视觉层级

把页面上的元素分成三层，每层各自克制：

- 锚点层：章节标题之外最抢眼的元素，如金句卡、数据大字、要点卡。全篇大约 5 处以内，彼此隔开。
- 标记层：行内强调。只标核心结论、关键数据和必要术语，同一段通常不超过两处，全篇用同一种强调手法。
- 容器层：卡片、表格、提示框、工具卡。合计不超过正文区块的三分之一；合集类工具卡较多时，用正文说明把卡片隔开。

其他习惯：

- 教程、清单、合集、复盘用编号小标题；观点、故事、随笔少用小标题，用分隔或留白换节。
- 表格在手机上超过 3 列会挤，改成每项一张工具卡。
- 结尾签名或固定栏目语只在文末出现一次，不在中途重复。

## 来源与许可

只借思路，文字和组件 HTML 均为本项目自写：

- isjiamu/gzh-design-skill（AGPL-3.0，甲木 × 摸鱼小李）：先判定文章类型再按配方选组件、点缀组件种类上限、锚点/标记/容器三层视觉层级、按正文结构信号判定类型。
