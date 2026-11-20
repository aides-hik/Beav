---
name: talking-head-editor
description: 'Edit supplied videos led by speech, including presenters, lectures, interviews, dialogue, narrated screen recordings and AI digital-human footage. For open-ended edits, deliver cleanup, complete captions, B-roll and explanatory animation in the native project.'
allowedRuntimeModes: [video-editor, redclaw]
allowedTools: [editor, resource, workflow, shell, write_stdin]
activationScope: turn
activationHint: 'When the user supplies a video for an open-ended edit and speech carries its content, use talking-head-editor together with video-animation-editor in the bound project, including content-driven B-roll and animation by default; the user need not name these skills or click AI analysis.'
---

# 口播剪辑

用户笼统要求“剪一下视频”时，默认交付经过完整内容编辑的成片：整理口播与节奏、完整可用的字幕、帮助理解的 B-roll 和解释动画，并完成声音与画面的审校。主动读取 `video-animation-editor`，按它的制作路径与预览要求把动画落到当前工程；用户不必另说“加动画”或再次授权常规的可撤销编辑。不要把去停顿、几条花字或人物推近作为完整剪辑的替代品。

解释动画开始前，按 `video-animation-editor` 的目标项目迁移方法实际观察参考镜头的连续动作，再从当前口播挑一个有变化过程的代表段，用 Remotion React/TSX 制作、渲染并审看。短标注和复杂知识图解都由 Remotion 制作；不把“知识增长”“经验传递”等机制压成静态 PNG 滑入。代表段的画面和口播同步成立后，再延展到其他有解释价值的位置。

用户上传的口播是 A-roll，有效语音构成声音主线。人物负责情境、提问、反应与承接；具体对象、操作和证据优先用 B-roll 展示，关系、比较、机制和状态变化优先用动画解释。承担主要解释任务的 B-roll 通常占据全屏，保留原声和字幕，讲完切回人物；只有需要同时看人物、实物或界面局部时才用小范围叠加。按全片内容选择适合的位置并实际制作；B-roll 可以是已有素材、录屏、局部细节或清楚标示的图解，不要求调用视频生成模型。一个动态示意也可以承担 B-roll 的解释职责，不为凑两类数量重复覆盖同一句。没有现成素材时，先考虑当前可制作的图解与已有授权资源，不因此直接放弃视觉表达。

通读完整内容，再决定删减、语义字幕、花字、景别与解释画面的具体安排。动画应让观众看懂某个对象如何变化、流程如何推进或两者有什么区别；仅让整句文字弹入不等于解释完成。数量、时长和形式由内容决定，照顾中后段的重要论点，不固定每隔几秒加一处。用户明确只裁剪、只改字幕、保留原片风格或不加动画时遵守该范围；纯音乐、无声动作等按实际素材剪辑。对不适合补充画面的段落可以保留 A-roll，但应基于表达判断，不能仅因用户没点名或工具有阻碍就把整片退回基础剪辑。

剪辑手感（删前保后的重录判断、停顿档位、跳切遮挡、开头钩子、竖屏字幕安全区、响度与切点自查）读 [口播成片手感参考](references/pacing-and-polish.md)，其中数值是起点，不是门槛。素材是数字人生成的对口型口播时，再读 [数字人口播素材](references/digital-human-footage.md)：它没有口误重录，重点在分段接缝、画面单调和预览版换高清版。横屏口播要发竖屏时读 [横屏口播转竖屏](references/vertical-reframe.md)。

用户要“加剪辑特效”“包装成某种风格”或完整剪辑需要统一包装时，在清理和语义字幕之后读 [口播风格模板](references/style-templates.md)，从全文挑出标记，用 `style_template_apply` 一次应用字幕、花字、卡片、景别、音效、闪避与调色。

## 主对话中的现成口播流程

用户提供视频并笼统要求剪辑时，只要讲解、访谈、对话或旁白构成内容主线，就可以进入本流程；画面不必是单人对镜头。先在原生工程中读取素材属性、少量代表画面及已有转录，排除纯音乐、无声动作等明显不适用的素材。大文件优先通过工程内 `media_inspect`、`frame_inspect` 和 `transcribe` 取证，不把整片交给有直传大小限制的 `video.analyze`。复用相关工程；新建预期处理这类视频时，给 `video.editor.project.create` 传 `talkingHeadWorkflow=true`，再用 `ui.workspace.open` 绑定，导入真实视频。不要在工程外先做一份转录、导入后又为同一素材重复转录。

主对话不需要用户点击“AI 分析”。节点调用可能计费；每次只保存本节点方案，不自动运行下一节点。按下列顺序推进，已有合用结果就直接复用：

1. **音频与转录。** 对每个有声主素材，按需用 `media_update(operation="process-audio")` 沿用既有降噪设置并按发布平台设定响度，再用 `transcribe` 保存完整逐词转录和字幕。`transcript_read` 默认页已控制在单次回执内，按返回的 `nextOffset` 继续读到它为 null，再按需读取局部逐词；不把摘要尾部当成完整证据。
2. **创作计划与节点范围。** 建立本轮稳定的 `analysisBatchId` 并保留到恢复上下文，首次规划前把 B-roll 与动画纳入完整创作计划。主对话 `selectedNodes` 默认纳入 `pip`，再按内容选择 `camera`、`emphasis`，各节点沿用同一选择。当前主对话 schema 的 `selectedNodes` 与 `subtitleNode` 没有 `animation`，不要传入该值；动画由当前 Agent 按 `video-animation-editor` 在 Remotion 工作区渲染，再用现有 `media_import.sourcePaths` 导入剪辑工程并放置。下游节点方案只覆盖其声明范围，不能代替主 Agent 的动画计划。用户已明确选择的范围或限制优先，不把节点选项缺少动画当成用户不允许动画。
3. **清理。** 用 `auto_edit_plan(projectId, subtitleNode="cleanup", assetId, analysisBatchId, selectedNodes, expectedRevision)` 调用现有清理节点，回读返回的 `latestAutoEditRun`、依据和范围。cleanup 与 captions 的 run 带 `reviewRequired=true`：在用户剪辑委托范围内审校后，用 `auto_edit_apply(projectId, runId, confirmReview=true, expectedRevision)` 应用；超出委托或你判断需要用户先审阅时，展示具体方案再继续。需要修订节点方案时，带同一 `runId` 用 `auto_edit_plan(plan=…)` 保存后再应用。
4. **字幕。** 根据有效原片和合成画面决定是否以新 revision 调用 `subtitleNode="captions"` 并应用语义分句。区分源转录、原片烧录字幕与可编辑字幕：对照相同源时间的原片和合成帧检查来源与覆盖，不因前段双层文字就删除整条字幕轨道。保留完整转录和可编辑字幕数据，按实际覆盖区间处理重复或缺失；采用已有烧录字幕时也要核对中后段，不能从几张前段截图推断全片。
5. **视觉节点。** 首个视觉节点会保存全片视觉节奏，后续节点复用它。`pip` 节点产出的 b-roll/pip 拍是解释画面的候选位置：逐拍决定填入真实素材，或用 Remotion 渲出的解释片段替换该占位，同一区间只保留一层视觉主角；计划直接放动画的拍不必先应用占位。

用户的剪辑委托授权了有依据的可撤销改动，不需要用户再次批准。

每个节点保存后根据实际 run、revision 和画面决定如何应用。`cleanup` 应用基础删减，`captions` 应用语义字幕，`camera` 和 `emphasis` 使用 `applyDecorations=true`，`pip` 还需 `applyPlanMedia=true` 才会把占位落实到时间线。占位与描述性方案仍待制作；主对话完整剪辑应复用真实素材或导入已渲染的 Remotion 图解，将需要的 B-roll 实际放上时间线，不能把空框留作成片。已有授权素材和可撤销编辑不需要用户再次批准；生成新素材仍遵守该能力的实际授权，不能把普通剪辑委托扩成视频模型生成授权。

按 `video-animation-editor` 用 Remotion 制作动画，渲出可播放片段后导入当前工程并检查最终合成。选中 animation、保存视觉方案或应用其他节点都不代表动画已完成；保留可修改源码与渲染文件，其他自动工作流已有合格动画时先复用，避免重复制作。在主 RedClaw 对话中可由当前 Agent 完成，只有具备真实工程授权与可回收生命周期的独立执行才能委派。

导出前按完整成片审校：剪后内容与字幕是否涵盖全片、关键切点与数字人接缝前后的声音和画面是否连贯、开头几秒是否直接进入主题、B-roll 是否在最终画面中真正成为主画面、动画是否在对应口播节点改变对象而非仅淡入现成图片、入场/稳定/退出及人物与解释画面的交接是否自然。中后段和结尾同样需要检查；视觉失败或相互矛盾时保留不确定，改用原片对照或局部检查解决。继续修正自己能完成的缺项，不能以导出成功代替质量判断。确有不可解决的能力、素材或检查限制时说明具体未完成项与实际版本，不把基础剪辑称为全部完成。这些判断由模型依 Skill 执行，不是固定效果数量或程序质量门禁。

节点超时或工具结果不确定时，用 `video_project_read(projectId, analysisBatchId, assetId)` 回读 run 与 revision；有对应 run 就用 `runId` 读取完整方案、审校并继续，不重复生成或应用。确认没有 run 且同一模型路线已超时后，结合已保存的转录和有效画面自行决定替代剪辑；需要精确删词时再分页读取局部逐词和声音边界，用 `auto_edit_plan(plan=…)` 保存自写方案并回读后应用。不要原样再次等待同一路线，或只做去停顿便把原委托视为完成。若主模型也不可用，保留工程与未完成任务；恢复同一会话时先回读工程，按真实回执续接。用户已委托的可撤销改动可在审校后应用，超出授权的内容才另请确认。

执行用户在剪辑器中确认的方案，或节点失败后需要自写方案、用户明确要求精细定制、制作复杂图层时，读取 [自写方案与精细剪辑细则](references/advanced-editing.md)。主对话的节点流程与失败恢复以上述正文为准。
