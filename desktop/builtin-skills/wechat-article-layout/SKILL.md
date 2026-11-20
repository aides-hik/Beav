---
name: wechat-article-layout
description: Typeset a completed WeChat Official Account Markdown article into editor-compatible, inline-styled HTML with a registered or custom theme. Use when a WeChat package needs formattedHtml or the user asks for 公众号排版; not for rewriting facts, covers or publishing.
allowedRuntimeModes: [wander, redclaw, chatroom]
hookMode: inline
autoActivate: false
activationScope: turn
activationHint: 仅在公众号平台包的 requiredSkills 中被激活，或用户要求给公众号文章排版时使用（公众号语境下的「排版」「继续排版」指生成可粘贴到公众号编辑器的 formattedHtml，不是在 Markdown 里逐段加空行）；原稿内容改版应先使用 wechat-article-rewriter。
contextNote: 只负责从完成的公众号 Markdown 生成 formattedHtml 和 themeId，交回公众号素材包编排 Skill 统一 build。主题由资源索引选择或按主题契约临时定义；不得改变事实、补写正文或自行保存内部 Variant。
maxPromptChars: 8000
---
# 公众号文章排版

把完成稿排成可复制、可构建、可发布的公众号正文 HTML。排版判断由本 Skill 完成，平台安全与最终终态由外层素材包 build 保证。

## 固定流程

1. 必须先读 [references/theme-index.md](references/theme-index.md)。用户或原稿已给风格/品牌色时优先采用；否则按主导类型和题材选择（[references/type-recipes.md](references/type-recipes.md) 有各类型的主题建议），无法判断时用 `editorial-clean`，不要为默认选择额外打断 package workflow。
2. 读取所选主题的 recipe。用户要求现有主题以外的风格时，再读 [references/theme-contract.md](references/theme-contract.md)，先确定完整 token，再装配 HTML；不要边写边随机换风格。
3. 解析 Markdown 的小节、段落、列表、引用、强调、链接和图片。微信编辑器已有独立标题栏，`formattedHtml` 不重复渲染 H1 主标题。
4. 按 recipe 的根容器、引言、章节标题、正文、强调、引用、列表、图片说明、分隔与结尾组件装配。沿用改写阶段判定的主导类型（单独排版时从正文结构判断），读 [references/type-recipes.md](references/type-recipes.md) 定下核心组件和不超过 3 种点缀组件。需要要点卡、金句卡、数据大字、步骤、对比表、小结卡、参考资料、两图并排、时间线、工具卡、提示框、命令块、引语块或标签胶囊时读 [references/components.md](references/components.md)，用当前主题的 token 填色。每节最多一个主视觉组件，正文主要靠字号、行距、颜色和留白建立层级，不要把每段都装进卡片。
5. 节奏：手机上约每 3–5 个正文段落出现一个视觉落点（小标题、配图、引用、列表或组件之一），避免长段连续无停顿，也避免落点挤在一起。开头先给引言（较长文章可再接要点卡），第一屏不要放大图。图片紧跟它解释的段落，信息图和实证图带图注，节奏图不带。
6. 生成纯 `<section>…</section>` 正文 fragment，并满足：
   - 所有样式内联；所有可见文字位于 `<span leaf="">` 内。
   - 不使用 `script/style/div/class/id`、CSS 变量、`calc()`、伪元素、外部字体、定位布局或 grid；多列用 `table` 或 `inline-block`。
   - 正文字号通常 `15–17px`、行高 `1.75–2.0`；正文颜色保证对比度，不用纯黑 `#000`。
   - 列表不嵌套、有序列表不超过 9 条；外部链接改成文末“参考资料”编号。
   - 图片使用原 Markdown 的 `src`，保持在相关段落附近；构建器负责物化、压缩与替换。
   - 同一篇只使用一套 theme token；点缀色不超过两个，卡片/边框不超过正文区块的三分之一。
   - 整段 HTML 少于 2 万字符：公共样式放根容器和 `p`，`span` 不重复整串样式。
   - 交付前对照 [references/wechat-compat.md](references/wechat-compat.md) 自查一遍会被编辑器删掉的写法。
7. 把完整 HTML 作为 `formattedHtml`，把 recipe id 或 `custom-<slug>` 作为 `themeId`，交回外层公众号素材包 Skill；本 Skill 不调用保存、绑定或构建工具。

## 资源路由

- 通用深度文章：读 [references/theme-editorial-clean.md](references/theme-editorial-clean.md)。
- 新闻、数据、强观点：读 [references/theme-magazine-bold.md](references/theme-magazine-bold.md)。
- 教程、工具、工程：读 [references/theme-technical-signal.md](references/theme-technical-signal.md)。
- 人物、文化、生活、随笔：读 [references/theme-humanist-paper.md](references/theme-humanist-paper.md)。
- 学习方法、职场技能、新手教程：读 [references/theme-friendly-capsule.md](references/theme-friendly-capsule.md)。
- 书评、历史、文化长文、文学性随笔：读 [references/theme-literary-classic.md](references/theme-literary-classic.md)。
- 快讯、周报、发布解读、行业新闻：读 [references/theme-news-wire.md](references/theme-news-wire.md)。
- 按文章类型选组件与视觉层级：读 [references/type-recipes.md](references/type-recipes.md)。
- 通用组件（要点卡、金句卡、数据大字、步骤、对比表、小结卡、参考资料、两图并排、时间线、工具卡、提示框、命令块、引语块、标签胶囊）：读 [references/components.md](references/components.md)。
- 编辑器兼容自查：读 [references/wechat-compat.md](references/wechat-compat.md)。
- 用户给了品牌色、参考风格或自定义要求：读 [references/theme-contract.md](references/theme-contract.md)，可借用最接近 recipe 的结构，但必须整体替换 token。给的是参考文章链接或截图、想排成那样时，先读 [references/style-learning.md](references/style-learning.md)。

## 禁止

- 不在排版阶段扩写、删改结论或修正文中事实。
- 不跨主题拼组件，不让每节使用不同标题样式；通用组件库用当前主题 token 填色，不算跨主题。
- 不生成完整网页外壳或预览按钮；`发布.html` 由构建器生成。
- 不用 shell、workspace write 或手写文件链接冒充 variant/package 成功。
