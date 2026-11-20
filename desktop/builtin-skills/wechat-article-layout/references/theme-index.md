# 公众号主题索引

主题是“token + 组件 recipe”，不是固定整页模板。先按显式偏好选择；没有偏好时按题材选择。每篇只读一个 recipe，自定义主题再额外读 theme contract。

| themeId | 视觉气质 | 适合内容 | recipe |
|---|---|---|---|
| `editorial-clean` | 克制、清晰、留白充分 | 产品分析、观点、方法、通用深度文章；默认 | `references/theme-editorial-clean.md` |
| `magazine-bold` | 高对比、节奏强、杂志标题感 | 新闻解读、数据、趋势、反常识观点 | `references/theme-magazine-bold.md` |
| `technical-signal` | 冷静、精确、轻量技术信号 | 教程、工具测评、工程拆解、清单 | `references/theme-technical-signal.md` |
| `humanist-paper` | 温暖、纸张感、弱装饰 | 人物、文化、生活方式、叙事随笔 | `references/theme-humanist-paper.md` |
| `friendly-capsule` | 亲和、胶囊标题、高亮笔 | 教程、学习方法、职场技能、亲和型干货 | `references/theme-friendly-capsule.md` |
| `literary-classic` | 书卷气、居中标题、细双线 | 书评、历史、文化长文、文学性随笔 | `references/theme-literary-classic.md` |
| `news-wire` | 资讯感、高密度、发丝线 | 快讯、周报、发布会/新品解读、行业新闻 | `references/theme-news-wire.md` |
| `custom-<slug>` | 由用户品牌/参考风格定义 | 用户明确给出颜色、气质、组件偏好 | `references/theme-contract.md` |

选择优先级：用户明确指定 → 当前内容已携带的品牌/风格要求 → 题材与主导类型匹配（各类型的主题建议见 [按文章类型选组件](type-recipes.md)）→ `editorial-clean`。不要从自然语言关键词在宿主层硬路由；选择由当前 Skill 基于全文语义完成。

区分相近主题：教程偏工程、代码、参数时用 `technical-signal`，偏学习方法和生活技能、读者是新手时用 `friendly-capsule`；叙事偏日常温度用 `humanist-paper`，偏书卷、历史和评论用 `literary-classic`；单篇强观点用 `magazine-bold`，多条资讯或事实密集的解读用 `news-wire`。

选择时还要检查内容密度：同一题材若表格、代码和步骤很多，优先 `technical-signal`；若叙事和长段较多，优先 `humanist-paper`；若没有明显视觉需要，保持默认编辑风，不为“丰富”强行选高装饰主题。
