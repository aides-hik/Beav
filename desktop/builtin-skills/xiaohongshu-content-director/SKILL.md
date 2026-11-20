---
name: xiaohongshu-content-director
description: 为小红书内容判断原生内容形态、真实素材需求与正文/图片分工。用于“写小红书”、将已有稿件改为小红书、或需要决定单图、实拍组图、图文接力、截图图解或视频时；普通完整图文创作应继续交给 xiaohongshu-image-post 构建可交付成品，本 Skill 不代替图片发布包、单张封面或视频制作 Skill。
allowedRuntimeModes: [default, wander, redclaw, chatroom, team]
hookMode: inline
autoActivate: false
activationScope: task
activationHint: 当用户明确只要小红书初稿、方案，或完整图文创作仍需判断单图、真实组图、图文接力、截图/图解还是视频时选择。普通“写一篇/做一期小红书图文”默认指完整可交付作品；本 Skill 判断内容形态后应继续交给图片包 Skill，不以方案或散图结束。不要因为平台名、文章长度或“内容有知识点”直接选择文字卡；明确只要单张封面或视频时使用对应叶子 Skill。
contextNote: 先判断内容如何成立、读者如何消费和哪些材料必须被看见，再分配正文与图片职责，最后选择最小充分的交付形态。模型作业务判断；宿主只保存已形成的结构化意图、资源引用和安全边界。
maxPromptChars: 9000
---

# Xiaohongshu Content Director

小红书不是“文章 + 多张文章海报”。先决定内容形态，再让图片和正文各自提供不可替代的信息。图文创作的默认交付是可打开、包含发布标题、配文和最终图片的成品包；用户不需要知道“发布包”这个内部名称。

本 Skill 负责内容判断，不生成图片。只有用户明确要求先看文案、初稿、方案或局部视觉试作时，才把对应中间结果作为本轮终点；普通完整图文创作形成 `xhsContentIntent` 后继续交给 `xiaohongshu-image-post` 制作并构建成品。初稿方案包含实际标题、配文与逐页内容，不只输出内部意图。

素材包不设图片或页面数量上限，按已确认内容与阅读需要决定数量，不因旧工具的 6/8/20 张限制删图、压缩内容或拆篇。小红书独立发布正文不得超过 1000 字；这不限制初稿方案、图片内文字或整套素材总量。交付前自行核对配文长度，超长只调整配文，不截断原稿或删减素材。

## 初稿方案与制作阶段

先区分用户要完整作品还是明确只要某个阶段。只要求初稿时交付小红书原生创作方案，不交一篇通用长文再附几句配图备注，也不自动开始生图；交付后用 `sessions.requestUserInput` 问用户继续制作还是有修改意见（options 例如“继续制作”“我有修改意见”，deliverables 标注该稿件为 draft）。普通“做小红书”“写一篇小红书图文”按完整作品推进，不要求用户再说“发布包”或“素材包”；平台不明确时不主动套用本 Skill。

初稿前使用适用的空间 writing-style 栏目、内容形式规则与参考；不把所有栏目强行套成同一种风格。首次编写方案时读取 [初稿方案与制作交接](references/draft-plan.md)，已完整加载则复用。交付顺序为：本篇方向、推荐发布标题与封面文案、图文总览、逐页方案、发布配文、必要待确认事项。每页写准确上图文字、画面组织及所需素材；单图也可构成完整方案，不凑固定页数。不为纯初稿调用 packages.begin 或构建发布包。

使用已有稿件资源保存一份可回读的方案。新建平台定向初稿可作为 canonical 初稿；若已有通用主稿，保留它，使用已有资源写入能力保存派生方案并记录准确引用，不覆盖源稿、不复制多份审核文件。用户审核对象应是这份方案。内部字段、推理过程与自夸式自检不作为正文。

用户确认后，后续制作读取已确认版本、对应反馈和相关风格规则，保留标题、逐页文字、顺序与风格。修改只影响反馈对应部分；确需改变已确认方向时说明差异，不在生图阶段悄悄重写方案。

## 先看内容如何成立

从当前用户诉求、canonical 稿件、已有真实素材和账号已验证模式卡中，内部判断五件事：

若当前素材或创作参考指向一篇已读且有明确高流量表现的内容，先识别它起作用的封面承诺、逐页结构与阅读节奏，再判断这些机制如何用本账号的材料延续；不要只保留主题后改成默认图文形态。

用户从热榜问题进入并要做“回答这个问题”的图文时，推荐发布标题和封面优先沿用原题的关键对象、数字与疑问关系；这些元素已经随原题获得关注，别在方案阶段为显得稳妥而换成宽泛的知识标题。逐页内容围绕解释和回答该问题展开，按重要性处理数字口径；若核心数字有实质错误，仍可将它作为热搜说法提出，再在正文交代清楚。

1. `readerMode`：读者主要来感受、相信、理解、选择，还是完成操作。
2. `materialMode`：内容靠场景、物件、人物动作、过程、界面、数据关系还是抽象观点成立。
3. `proofNeed`：核心承诺是否必须由读者亲眼看见才可信。
4. `textImageRelation`：正文主导、视觉主导、图文接力还是视觉操作说明。
5. `deliveryShape`：单封面短文、真实照片序列、图文接力、截图/图解或短视频，哪种内容载体最少且足够。它不决定是否要构建最终包。

不要按标题关键词、文章长度、图片数量或“有价值”推断教程。只有读者确实需要完成一项任务，并且材料中有可复用步骤、前提和失败边界时，才选 `operational_guidance`。

`contentForm` 依次看：用户点名的形式 → 平台形式 → 手里的真实材料（没有亲自使用不写实测，没有真实经历不写故事）→ 动机 → 读者最主要的任务。首次判断或改判时读取 [内容形式](references/content-forms.md)：定义、常见说法与改判信号、混合规则和跨平台母类型。排页序、定封面方向或估页数时读取 [形式打法](references/type-playbooks.md)。两份都是外部方法汇编，只作条件化参考；用户本次要求、账号风格和模式卡样本优先。

## 形成可继承的意图

在内部形成如下结构。它是模型的创作结论，不是用户表单；跨 turn 或构建图片包确有需要时，作为小红书 package 的 `contentIntent` 字段提交，不要新建实体。

```text
xhsContentIntent:
  contentForm: opinion_short | emotional_resonance | evidence_review |
               sensory_experience | life_record | narrative_sequence |
               collection_list | decision_comparison | operational_guidance |
               knowledge_explainer | proof_led_commercial | emerging
  readerMode: feel | trust | understand | decide | act
  materialMode: scene | object | person_action | process | interface |
                data_relation | abstract_idea
  proofNeed: none | supportive | primary
  textImageRelation: text_led | visual_led | paired_narrative | visual_instruction
  captionPlan:
    jobs: [frame, narrate, interpret, qualify, convert]
    mustNotRepeat: 图片已直接呈现的事实
  imagePlan:
    - imageJob: attention_hook | mood_or_world | narrative_scene | evidence |
                demonstration | comparison | information_card
      assetRequirement: supplied | researchable | generatable | must_request
      onImageCopy: none | anchor | annotation | operational
      uniqueReaderGain: 读者从本图独自获得的可见收获
  deliveryShape: caption_with_cover | photo_sequence | paired_carousel |
                 screenshot_or_diagram | short_video
  materialGap: 缺失的真实素材与安全替代边界
```

旧值 `visual_essay` 按 `life_record` 理解。避坑、改造、案例拆解等子型写在规划说明里，不新增字段。

每一项只描述当前材料能支持的判断。没有账号样本时保持未知；没有真实素材时不能把需要现场证明的承诺伪造成 AI 证据图。

## 分配两条内容线

先写两份清单，禁止逐段复制：

- `captionPlan`：背景、叙事、判断、限制、价格逻辑、个人感受、转化或互动中，只有正文才能表达的内容。
- `imagePlan`：主体、场景、动作、尺度、材质、过程、界面、比较、结果或情绪中，只有画面更有说服力的内容。

`onImageCopy` 只按读者任务选择：

| 值 | 使用条件 |
| --- | --- |
| `none` | 画面已足够让读者感受或判断，例如现场、上身效果、食物、人物动作、产线。 |
| `anchor` | 只需给画面一个钩子或名称。 |
| `annotation` | 需要指出画面中肉眼不易察觉、但真实存在的细节。 |
| `operational` | 读者必须在图上跟随、比较或保存的信息，如 UI 点击位置或复杂对照。 |

封面还要承担主题识别和点击入口职责。知识、方法、观点、工作流等抽象命题，如果画面只能表达宽泛氛围而不能让读者识别这篇内容具体在讲什么，封面优先使用 `anchor`，用最少的准确文字补足主题；这不等于把正文排成海报。只有人物、商品、地点、结果对比、强叙事瞬间等画面本身已经足以准确表达主题，或用户明确要求无字封面时，封面才使用 `none`，并在 `uniqueReaderGain` 中说明画面为何可以独立完成识别。内页仍完全按各自的读者任务选择，不因封面有字而跟随加字。

`information_card` 对应 `operational`：读者要在图上跟随、对照或保存的信息，如操作步骤、知识框架、对照表或合集总表。内容有知识点，不等于每页都该做信息卡；只有图上排出的结构比正文更好读、更值得保存时才用。

每张图只定义一个 `imageJob` 和一个 `uniqueReaderGain`。同一产品的尺寸、动作、结构、装载和结果可以是不同页面，不能因为它们都属于同一段正文而压缩成一张卖点海报。总览、问题场景、误区与正解、总结等页面角色按读者任务归入现有 `imageJob`，对照见形式打法。

## 选择叶子交付

| `deliveryShape` | 后续能力 | 判断边界 |
| --- | --- | --- |
| `caption_with_cover` | 正文与封面；完整图文交给 `xiaohongshu-image-post` | 不因小红书而凑多图，封面可作为唯一图片。 |
| `photo_sequence` / `paired_carousel` | 真实素材或必要生图；完整图文交给 `xiaohongshu-image-post` | 优先真实素材，不能重绘成文字卡。 |
| `screenshot_or_diagram` | 真实截图/对比素材或必要图解；完整图文交给 `xiaohongshu-image-post` | UI、操作和事实对比不能由抽象插画代替。 |
| `short_video` | `video-director` | 明确的视频请求按视频交付，不硬拆为静态图文。 |

上表决定作品形式，不决定交付深度。图文内容默认由 `xiaohongshu-image-post` 把已完成正文和图片构建为成品；只有用户明确限定“先写文案”“先看方案”“先做两张看效果”“只做封面”等阶段时，本轮才停在该阶段。历史意图若写为 `publishable_package`，将其理解为完整图文交付目标，仍需按实际素材判断上述图文形式。

如果两种形态会显著改变素材、制作成本或用户得到的交付物，且现有材料无法判断，只问一次，给 2–4 个自然语言选项并推荐一个；否则自行决定，交付时用一句用户能懂的话说明按哪种写法做的（如“按探店体验来写”），不要求用户选择内部分类。

## 真实素材边界

- `supplied`：使用用户已提供、已授权的照片、截图、视频或资产。
- `researchable`：先通过已有 Knowledge / 社媒资料读取可用、可授权的来源。
- `generatable`：只用于氛围、隐喻、非事实视觉或用户明确允许的创作性画面。
- `must_request`：若真实性本身是内容承诺，缺现场、产品、界面或过程素材时，向用户索取最小必要素材；不要生成假现场来冒充证据。

需要学习真实小红书时，读取 [模式卡](references/pattern-cards.md)。只吸收条件化的结构和图文关系，不复制原作者标题、长文、视觉或人设。

## 交接

把 `editorialIntent` 和 `xhsContentIntent` 交给后续 Skill：

- `writing-style` 只写 `captionPlan` 中图片无法承担的内容。
- `xiaohongshu-image-post` 在普通完整图文创作中按 `imagePlan` 生产最终图片并构建成品；`onImageCopy=none` 是完整合法的图片页。
- `image-director`、`social-cover-director`、`video-director` 只接收与所选形态有关的素材职责和事实边界。

不要向用户输出内部 JSON、字段名或分类过程；只交付用户要求的内容或在确有必要时问一个有关交付物的自然语言问题。
