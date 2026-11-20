---
name: wander-manuscript-draft
description: Create the initial independent Markdown manuscript from a Topic Center selection and its attached knowledge references. Use only when the Topic Center explicitly starts a new manuscript task with requiredSkill=wander-manuscript-draft; do not use for ordinary chat, editing an existing manuscript, or creating any platform delivery package.
allowedRuntimeModes: [wander, redclaw]
hookMode: inline
autoActivate: false
activationScope: turn
activationHint: 仅当选题中心启动新稿件任务并显式传入 requiredSkill=wander-manuscript-draft 时激活。已有稿件编辑、平台改写和发布素材包任务禁止激活。
contextNote: 本技能只完成可继续加工的 Markdown 初稿。研究、策略、标题与校验是内部工作状态，写入 Task Brief，不逐段展示给用户；保存后询问是否继续生成平台发布素材包。
completionContract:
  kind: action_result
  action: manuscripts.write
  match:
    storageStatus: stored
    readBackVerified: true
maxPromptChars: 9000
---
# 选题中心 Markdown 初稿创作

## 执行顺序

1. 读取 Task Brief 中的 typed `knowledgeReferenceCount`、`referenceImageSourceMode` 和 `visualReferencePolicy:"real_world_unknowns_only"`，随后调用 `update_plan` 提交完整的当前计划快照：至多一个步骤为 `in_progress`，其余未开始步骤为 `pending`。后续每次提交也遵守这一约束。如果本轮明确附带 Knowledge 素材，用每条 ExplicitKnowledgeReference 的精确 `resourceRef` 读取文字；不猜测工作区路径或文件名。
2. 按正文实际主张判断是否需要当前事实调研：先使用用户给定信息、已读来源和适用的已核实档案；普通教学、常识和概念解释不因提到现实品类就查当前网页。只有未知事实会实质影响具体结论时才补读，在 Task Brief 的 strategy 阶段写入 `articleStrategy`，生成并选择中性标题。事实调研与视觉调研是两件事；需要核对网页原文时可 `Read` 公开 URL，只有搜索摘要时明确标记为搜索所得，不写成已读原文。根据选题、论点、预期结构和精确来源形成有界 `ContentBrief`；若已读来源有明确高流量表现，保留其有效的开场、关键结构与节奏作为二创依据，写明本账号用什么真实材料承接，不只拿主题重新起稿。再列出实际需要的现实视觉未知项 `VisualNeedBrief`；这时不要先写完整正文。
3. 若 `VisualNeedBrief` 没有本稿后续制作确实需要的 `real_world_reference`，不要创建 Sub Agent，直接把最终参考配图状态记为 `not_needed`。若存在真实视觉未知项，立即调用一次 `agent.spawn`，不得等正文或稿件工程完成后再委派。child brief 只包含有界 `ContentBrief`、逐项 `VisualNeedBrief`、允许的结果类型、只读边界和 typed completion contract，不传完整正文，不要求 child 读取尚不存在的 `contentUri`。Knowledge 分支先从已读素材返回的 `visuals` 中按 caption、OCR、metadata 和来源关系短列最多 3 个候选，把这些精确 `knowledge://visuals/...` 放入 `inputResourceRefs` 并传 `allowResourceDiscovery:false`；Web 分支传空 `inputResourceRefs` 和 `allowResourceDiscovery:true`。`delegatedActions` 只接受父会话工具目录里的精确 action ID；不确定时省略，勿填自然语言能力描述。同时传 `consumerStep:"assemble_first_canonical_manuscript_write"`、`parentNextAction:"complete_article_body_and_create_manuscript_project"`、`forkTurns:"none"` 和 120 秒 deadline。保存精确 `executionId`，并把 `reference_images` todo 标为 `in_progress`。
4. 主 Agent 按本轮已加载的 `writing-style` 完成标题、正文、事实来源附录和 validation；尚无稿件工程时调用 `manuscripts.createProject`，显式传 `kind:"article"` 和实际标题，读取真实 `manuscriptId` 与 `contentUri`。已有 child 时继续主线工作，不得刚 spawn 就停止、返回最终答复或调用 `agent.wait`；在 join 前也不得对 `contentUri` 做第一次 canonical `Write`。
5. 若已创建 child，到“组装并首次写入完整 canonical 稿件”这个真实依赖边界时，对本轮固定 `executionId` 集合调用一次 `agent.join({"executionIds":["<精确 executionId>"],"timeoutMs":120000})`。join 在同一个逻辑父 turn 内返回 typed aggregate；不要等待 `<subagent_message>`，不要让 terminal child 重述结果，也不要因新 tool call id 重建同一 join。无 child 时直接组装稿件。
6. 若有 child，校验 aggregate 中每项的 `joinDisposition`、`lifecycleStatus`、`taskOutcome`、`resultStatus`、`resultArtifactRefs`、`missingEvidence` 与 `errorCode`。`complete` 只接受同时存在于 `resultArtifactRefs` 和 child summary 的合规候选；`partial / no_match / not_needed / failed / deadline` 按下面固定文案形成最终附录，不把 child 生命周期完成误当成业务成功。
7. 按本轮 `<formal_manuscript_authoring_contract>` 一次性组装完整标题、正文和“创作参考”附录；把整个附录放在 `<!-- redbox:reference-appendix:start -->` 与 `<!-- redbox:reference-appendix:end -->` 之间，结束标记之后不再放正文。在 `### 参考配图` 中直接写 join 终态对应的最终条目；无 child 时写 `not_needed` 文案。调用一次 `manuscripts.write`，显式传入 `manuscriptId` 和完整 Markdown，不使用 fallback 占位后再 Patch。检查返回的持久化回读凭证；只有 `storageStatus:"stored"`、`readBackVerified:true` 且 `readBack.contentRevision` 与保存结果一致，才确认正文、参考资料和最终参考配图区已真实保存。
8. 在 Task Brief 完成 validation，确认事实边界、标题、结构、语气、来源禁区和现实视觉参考结果。`task_brief_update` 只写阶段 findings、decisions、strategy、标题与 validation 字段，不能更新 todo。
9. 调用 `update_plan` 提交最终完整计划快照，把所有已经完成的步骤标为 `completed`；确认没有遗留 `pending` / `in_progress` 后再回复。最终回复只给简短结果和真实稿件链接，并询问是否继续制作公众号、小红书或视频口播稿的可发布素材包，或有什么修改意见。同时调用 `sessions.requestUserInput` 提出这个问题，options 例如“继续制作”“我有修改意见”，deliverables 标注该稿件为 draft，然后结束本轮。

## 参考配图委派

### 共同生命周期协议

- 两个分支都使用稳定 `taskName:"draft-reference-images"`、`role:"researcher"`、`forkTurns:"none"`、`consumerStep:"assemble_first_canonical_manuscript_write"`、`parentNextAction:"complete_article_body_and_create_manuscript_project"`。Knowledge 分支传 `inputResourceRefs:["<最多 3 个精确 knowledge://visuals/...>"]`、`allowResourceDiscovery:false` 和 `expectedArtifactKinds:["knowledge_visual"]`；Web 分支传 `inputResourceRefs:[]`、`allowResourceDiscovery:true` 和 `expectedArtifactKinds:["browser_media"]`。两者都传 `completionPolicy:{"requiredForParent":true,"resultStatusRequired":true,"artifactRefsRequiredOnComplete":true,"deadlineMs":120000,"onDeadline":"interrupt_and_fail"}`。`agent.spawn` 的返回只证明 child 已创建；立即保存精确 `executionId`，它才是本次 join target。
- Resume 或真正重入且尚未恢复到 join tool result 时，先用 `agent.list` 查找同一稳定 path，已存在就复用本次 execution，不重复 spawn。`agent.followup` 只用于委派新的后续工作，不得用于让 terminal child 重述旧 completion。
- child 只使用 spawn brief 中自包含的 `ContentBrief`、逐项 `VisualNeedBrief` 与 typed `inputResourceRefs`，不得依赖父 Skill、聊天历史、完整正文或尚不存在的稿件路径。Knowledge 分支禁止重新搜索、列目录或读取稿件，只验看传入的精确候选；Web 分支只围绕 brief 中已经判定的具体真实主体搜索。
- spawn 后父 Agent 立即继续完整正文、标题、工程创建和独立 validation。到首次 canonical 写入前只调用一次 `agent.join({"executionIds":["<精确 executionId>"],"timeoutMs":120000})`；多个并行 child 放进同一个数组，不为每个 child 分别等待或恢复。
- `agent.join` 的 aggregate 是唯一收口输入。child 成功、失败、取消或 deadline 都会形成 terminal item 并关闭屏障；runtime 会在同一逻辑 turn 的下一 segment 继续，不会生成新的 user message。恢复后的 segment 已携带 join tool result 时直接继续，不得再次 join 同一个 `joinId`。
- `agent.wait` 只用于低层活动诊断，不是 required dependency 的等待协议。不得以 wait timeout 推断失败，不得让 completion 自动唤醒一个新的父 turn。
- child 必须先调用 `agent.report`：`resultStatus` 只用 `complete / partial / no_match / not_needed / failed`；`complete` 的 `artifactRefs` 必须列出最终选中的稳定图片引用，`partial` 必须列缺失证据，`no_match / not_needed` 不得伪造引用。随后最终摘要写 `### 参考配图` 和最多 3 条普通 Markdown 链接；如为 partial，再列未完成项。
- 主 Agent 只接受 `taskOutcome` 与 `resultStatus` 一致的 terminal item。缺少 typed 状态、complete 但没有合规结果引用、wrong-kind 或来源无法验证时视为失败结果，写固定降级文案，不自行找图、不伪造引用。
- Task Brief 的 `reference_images` todo 只通过 `update_plan` 更新：spawn 成功后在完整计划快照中标为 `in_progress`，只在 join aggregate 已处理且最终附录已组装后标为 `completed`；判定为 `not_needed` 时不 spawn 并直接在最终快照中完成。

### 先判断，再找图

主 Agent 必须在 spawn 前根据 `ContentBrief` 把视觉需求归为以下四类，并把逐项判断写入 `VisualNeedBrief`；Sub Agent 复核 brief 后读取明确绑定的 Knowledge refs 或搜索具体真实主体，只对 `real_world_reference` 继续检索：

- `real_world_reference`：本稿确实要呈现特定真实人物、明确身份的产品或设备、特定地点或现场，且其真实外观或当前状态会影响画面所承诺的事实。具名且当前的软件、在线服务或数字产品的实际界面及专有结果图也属此类；已读材料里有足够准确的参考时直接复用，不为刷新来源重复搜索。需要外部补齐的具体视觉未知项才委派。
- `generatable`：原理图、流程图、解释图、抽象概念、教学示例、示意界面、通用人物或场景、情绪氛围图、装饰图、封面与不要求具体身份的拟真画面。即使主题涉及某类现实产品，只要画面不声称代表具名对象，就不要找真实样张，留给后续 AI 生成。只有可能被误认作具体品牌证据时才注明示意。
- `data_visualization`：需要作者根据数据新做的关系、趋势或比较图。保留真实数据与来源，后续重绘图表；不要搜索通用现成图，也不要让生图模型编造数据。若具名产品的官方发布页已经提供承载本文核心事实的专有结果图，它仍是 `real_world_reference`，可作为后续重绘的事实与版式锚点。
- `none`：该段不需要视觉。

不要因为目标画面“看起来要真实”或旧选题方向写了“找样张”就自动找图。按本稿当前画面承诺重新判断：用户明确要求真实视觉材料，或特定真实身份、外观、地点、现场状态、专有输出会影响视觉正确性，而且已有资料不足时，才有需要外部补齐的 `real_world_reference`。具名产品、服务或发布事件仅作为事实来源，不自动产生视觉委派；未声明真实对象的教学配图默认可做示意。`### 参考配图` 保存的是供后续生成或设计使用的现实锚点，不等于最终发布图片。

### 本轮有 Knowledge 参考内容

- 主 Agent 只读取本轮明确绑定的 Knowledge `resourceRef`，不得搜索其他 Knowledge 或转去 Web。逐篇 `Read` 文字与 `visuals`，先用 `ContentBrief`、caption、OCR、metadata 和来源关系短列与 `real_world_reference` 直接相关的候选；这些摘要只用于排除，不可替代 child 验图。
- 只有所有相关 Read 都明确返回 `visualsComplete:true` 才能把 Knowledge 视觉审阅报告为 complete；不能用“已看到若干 visuals”替代完整性证明。
- child 只对 `inputResourceRefs` 中的短列候选调用 `InspectImage`，以实际画面确认主体、现实细节和可用性，再按返回的 `sha256` 去重。整轮最多查看 3 张，最终最多保留 3 张；不要为满足配额查看无关原图。
- 某条 Read 返回 `visualsComplete:false` 或 `visualsError`，且该素材可能包含尚未列出的相关现实画面时，返回 partial 并指出缺口；不得宣称已完整审阅。
- 成功候选写成 `- [具体主体与可参考的现实视觉事实](knowledge://visuals/...)`，描述人物、物品或场景本身，不写文件名。

### 本轮没有 Knowledge 参考内容

- 只为已判定的 `real_world_reference` 使用当前模型请求随附的供应商原生公开网络搜索能力。查询词围绕具体主体和高视觉产出意图，例如官方照片、产品实拍或演示、地点现场、实验室或医院现场、真实部署、活动照片、特定技术输出；不要搜索“原理图”“概念图”“配图”“解释图”等可生成内容。不得寻找或调用 Beav 本地网络搜索 action；当前供应商不支持原生搜索时直接返回 `failed`。
- 页面优先级依次为：主体官方图片或新闻页、产品实拍或演示、机构现场记录、医院/实验室/田野报告、开放访问且确实展示目标输出的技术页面。只有目标本身是实验结果、扫描、医学影像或专有技术输出时才进入论文页面；摘要页、付费墙、只有文字没有目标画面的论文页应立即跳过。
- 供应商原生公开网络搜索只做页面发现。先通过 `tool_search` 加载 deferred 的 `browser.research.run`，再只对 1 个强相关、高视觉产出的公开页面调用它，固定传 `site:"web"`、`researchOperation:"content_scan"`、`downloadMedia:true`、`mediaTypes:["image"]`、`mediaLimit:3`、`minMediaWidth:320`、`minMediaHeight:180`、`ingestToKnowledge:false`、`ocr:false`、`transcribeAudio:false`；运行时只会下载正文区域内通过尺寸、语义角色和相关度筛选的少量图片，不会下载视频、头像、徽章或页面装饰。随后 `Read` 原样 manifest ref，并对短列 media 调用 `InspectImage`。
- 搜索摘要、网页标题、图库缩略图、未下载或未实际查看的图片都不能返回。排除通用科普图、库存感通用场景、AI 图、广告装饰图和与现实主体无直接关系的页面。整轮最多抓取 1 页、最多查看 3 张，最终最多 3 条 `- [具体主体与可参考的现实视觉事实](redbox://browser-runs/.../media/...)`。

### 共同失败边界

- Sub Agent 返回的 ref 必须原样来自 Read 结果，主 Agent 和 Sub Agent 都不得自行拼接 URI 或写本机路径。
- 单张图片不可读时继续其余候选，并在交付中说明审阅不完整；不要把“部分失败”表述成“已完整审阅”。
- `not_needed` 写：`- 本稿没有需要外部补齐的现实视觉信息；原理、图示与通用场景留给后续 AI 生成。`
- `no_match` 写：`- 已完成现实视觉参考检索，但没有找到合适候选。`
- `failed`、中断或没有形成可用终态时写：`- 本次现实视觉参考审阅未完成，初稿正文不受影响。`，不退回主 Agent 接管找图。
- “参考配图”只属于 canonical 附录，不生成图片、不创建绑定，也不得进入任何平台发布正文。

## 边界

- 不创建 `variants/` 或 `packages/`。
- 不生成平台封面、轮播图或公众号 HTML。
- 不把 research、strategy、title、validation 的内部字段正文式展示给用户。
- “创作参考”只存在于 canonical `content.md` 的协议标记内，供未来改版读取；它不是可发布正文，不得复制到后续 Variant 或素材包。
- 不把知识素材中第三方人物的经历、身份和主观感受改写成作者第一人称经历。
- 不使用 shell 创建稿件目录或伪造文件链接。
- 未成功保存 Markdown 时不得声称初稿完成。
