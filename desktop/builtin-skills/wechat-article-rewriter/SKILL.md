---
name: wechat-article-rewriter
description: Rewrite a completed source article into a publication-ready 公众号正式稿 while preserving facts, authorship, citations and the source's view. Use for WeChat package content adaptation or an explicit request; not for HTML layout, covers, publishing or unfinished drafts.
allowedRuntimeModes: [wander, redclaw, chatroom]
hookMode: inline
autoActivate: false
activationScope: turn
activationHint: 仅在公众号平台包的 requiredSkills 中被激活，或用户明确要求把现有文章改写成公众号正式稿时使用；排版、封面和发布任务不要单独激活。
contextNote: 只负责内容层改版。先锁定原稿事实与叙述身份，再判断主导类型，选择篇幅、移动端结构和语言习惯；完成后把 Markdown 正式稿交给 wechat-article-layout，不直接生成 formattedHtml。
maxPromptChars: 7000
---
# 公众号文章改版

把已完成原稿改成适合公众号阅读的正式稿。不要研究新主题、重写原始 `content.md`、生成 HTML、配图、封面或素材包。

## 用户风格与平台适配

无论新写、改写、修订还是续作，动笔前使用当前适用的用户偏好和空间 `writing-style`；已完整注入则直接使用，缺失时通过现有 skills/profile/memory 读取能力补齐。按 `writing-style` 的优先级处理表达冲突：本次明确要求、适用的用户明确长期风格、有证据的账号习惯优先于本 Skill 的默认写法。即使原稿已经存在，也不要跳过个人风格。只补必要信息，不每次重复问用户。

本 Skill 的篇幅、结构、开头、语气和 CTA 是可覆盖的建议；事实与身份边界、工具实际格式限制保留。平台改写后检查叙述姿态、论证或叙事方式与节奏是否仍符合用户，不只模仿口头禅，不将一次临时尝试自动保存为长期风格。

## 固定流程

1. 读取 [references/adaptation-guide.md](references/adaptation-guide.md)。同时读取 begin/read 返回的 `source.referenceAppendix`，先锁定不可改变的事实、来源、人物身份、第一人称归属、证据边界、创作决策和原稿主结论；没有证据的细节不补写。附录是内部参考，不是文章章节。
   附录若说明本稿沿用一篇已验证高表现来源的开篇承诺、论证顺序或节奏，公众号改版继续兑现这条二创意图；不因平台默认篇幅而改成与来源机制无关的标准目录。
2. 按 [references/type-routing.md](references/type-routing.md) 判断平台形式、动机和主导类型，再读 [references/article-types.md](references/article-types.md) 中对应的类型卡。用户点名、适用风格模块或原稿已经说清时直接用。类型卡是可覆盖的默认值；材料决定能写哪种类型，没有亲测不写实测，没有真实经历不写故事。两种理解会明显改变成品时只问一次，给 2–4 个选项并推荐一个，其余直接写。知乎回答或社交长文另读 [references/platform-forms.md](references/platform-forms.md)。
3. 按用户要求、适用风格、材料、阅读目标和类型卡的篇幅区间决定篇幅；区间和档位仅帮助估算，不要求标准长度，不以字数作为内容门。
4. 先补信息层次，再增加文字：围绕原稿可验证内容补足必要背景、问题成因、机制拆解、具体例子、执行方法、常见误区、反方观点和适用边界；按主题选择真正有用的部分，不机械填满。若现有证据不足以支撑标准稿，返回编排流程做有界补充调研，不用同义改写、空泛过渡或重复结论凑字，也不再用“不得超过原稿两倍”限制合理扩写。
5. 在保留个人表达的前提下改善移动端阅读。是否分节、小节数量、段落长度和列表形式由当前文体、用户风格与材料决定，不强制套分节模板。
6. 改写语言：直接进入具体问题、场景、数字或冲突；使用自然中文和长短句变化。删除报告腔、空泛总结、机械排比和连续的“首先/其次/最后”。按 reference 第 5 节检查标题候选，按第 7 节清掉 AI 腔指纹。
7. 保留可信边界：第三方经历不得改成作者亲历；无法核实的数字、引语和案例删掉或标明不确定性。外部链接不适合内嵌时，改成文末编号来源。
8. 产出可排版 Markdown：只用标准标题、段落、列表、引用、加粗、链接和图片语法。标题不超过 `32` 个汉字，摘要控制在 `50–100` 字且绝不超过 `120` 字。
9. 按 reference 审阅事实、个人风格和可读性。模型判断是否仍有实质信息缺口，不能仅因字数或小节数不符默认值阻止交付；内容完成后交给排版 Skill。

## 交付给编排 Skill

提供完整可发布的 `{title,content,summary,tags}`。不得把内部来源清单复制进正文。外层公众号素材包 Skill 会把它与排版 Skill 生成的 `formattedHtml` 一起通过一次 `manuscripts.packages.build` 提交；本 Skill 不单独保存半成品。排版阶段沿用这里判定的主导类型选组件；类型是推断出来的、换一种理解会明显改变成品时，交付说明里用一行写明按哪种类型写的。

## 禁止

- 不编造第一人称经历、采访、用户反馈或精确数据来制造“人味”。
- 不把所有文章套成故事开头、三段论、固定金句结尾或统一长度。
- 不在 Markdown 里塞内联 HTML、主题 token 或排版专用协议。
- 不修改原稿事实来追求传播性；传播优化只能改表达、结构和取舍。
