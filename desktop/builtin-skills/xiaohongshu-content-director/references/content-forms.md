# 小红书内容形式（contentForm）

用于判断一篇小红书主要属于哪种内容形式、什么情况下改判，以及几种形式混在一起时由谁决定页序。本文件汇编外部已公开的创作方法，证据等级记为 `external-method-backed`，与只收真实样本的 [模式卡](pattern-cards.md) 分开：这里的说法不能代替样本，也不能用来新增或提升模式卡。

形式是对“读者主要拿走什么”的归纳，不是关键词路由，也不是模板。用户本次要求、账号风格和手里的真实材料始终优先。

## 判断顺序

1. 用户点名了形式或参考结构，照办。
2. 看平台形式：单图短文、实拍组图、图文接力、截图图解还是视频，即 `deliveryShape`。
3. 材料是硬约束：没有亲自使用不写实测，没有真实经历不写故事，没有现场照片不写探店现场，没有前后素材不写改造对比。缺什么就在方案里写明，或换成材料撑得住的形式。
4. 看动机：分享、涨粉、到店、卖货、获客、商单或机构通知。动机改变证明方式和结尾入口，不单独决定形式。
5. 选读者最主要的任务对应的形式作为主导形式。

不确定、且两种理解会明显改变成品（叙述者、证明方式、所需素材或制作成本）时，只问一次，给 2–4 个自然语言选项并推荐一个。其余情况直接写，交付时用一句话说明按哪种写法做的，例如“按好物合集来写”。

## 形式一览

“常见说法”只帮助理解用户意图，不按词判断；以材料和读者任务为准。母类型 id 是跨平台共用的类型编号，供账号学习和风格模块复用。

| contentForm | 母类型 id | 读者拿走什么 | 靠什么成立 | 常见说法 | 改判信号 |
| --- | --- | --- | --- | --- | --- |
| `opinion_short` | opinion | 一个说中自己的判断，想讨论 | 明确立场和支撑 | 我觉得、吐槽、说个暴论、大字报 | 情绪大于立场改 `emotional_resonance`；有可复现步骤改 `operational_guidance` |
| `emotional_resonance` | essay | 被理解、被安慰 | 一个具体处境和一句准确的话 | emo、治愈、写给……、深夜文案 | 要说服读者接受立场改 `opinion_short` |
| `evidence_review` | hands-on-review | 这件东西在真实使用中适不适合我 | 亲自使用的场景、动作、尺度、细节 | 种草、安利、回购、用了一个月 | 多件并列改 `collection_list`；横向比较改 `decision_comparison`；没有亲自使用就不写实测 |
| `sensory_experience` | experience | 想去、想吃、想看，值不值得去 | 现场照片和亲身感受 | 探店、打卡、这家店、人均 | 多家店并列改 `collection_list`；以路线和预算为主改 `operational_guidance` |
| `life_record` | life-record | 感受和向往 | 一组生活实拍 | plog、记录一下、周末、出片 | 有明确前后变化改 `narrative_sequence` |
| `narrative_sequence` | story、process-log | 一段经历或变化是怎样发生的 | 按时间顺序的真实经历或过程素材 | 我的经历、复盘、改造、前后对比 | 读者主要为方法而来时，主导改 `operational_guidance`，经历只做开头 |
| `collection_list` | roundup、method-list | 一次看全，存起来备用 | 多个并列对象或要点，每项有依据 | 清单、合集、盘点、N 个推荐、书单 | 只有一个对象改 `evidence_review`；要选出一个改 `decision_comparison`；条目有先后依赖改 `operational_guidance` |
| `decision_comparison` | comparison | 选哪个，别踩哪个坑 | 能一一对应的比较维度，或真实踩坑 | 对比、哪个好、值不值、避坑、别买 | 只测一件改 `evidence_review` |
| `operational_guidance` | tutorial | 照着做能得到结果 | 可复现的步骤、前提和失败边界 | 教程、怎么做、保姆级、攻略 | 没有可复现步骤时按经验或观点写 |
| `knowledge_explainer` | explainer、case-review | 理解一个概念、框架或案例为什么成立 | 准确的概念、关系或案例材料 | 科普、什么是、一张图看懂、拆解 | 读者要动手操作改 `operational_guidance`；只想表达判断改 `opinion_short` |
| `proof_led_commercial` | product-promo | 交付方是否真实可靠，怎样联系 | 现场、资质、过程、成品或交付证据 | 推一下我的店、卖资料、获客、商单 | 只是个人使用体验且没有合作，改 `evidence_review` |
| `emerging` | — | 以上都解释不了的新结构 | 当前材料 | — | 有两个独立样本重复出现后，再按模式卡规则考虑成卡 |

旧值 `visual_essay` 按 `life_record` 理解。

## 子型

子型只写在规划说明里，不新增字段：

- `narrative_sequence`：改造或前后对比（process-log），个人故事或经历复盘（story）。
- `decision_comparison`：避坑排雷。结构是错误做法、后果、正确做法，读者任务仍是“做决定”。
- `knowledge_explainer`：案例拆解（case-review），常做成固定栏目。
- `collection_list`：对象合集（roundup，如好物、店、App、书），要点清单（method-list，如方法、习惯、误区并列）。
- `proof_led_commercial`：商家实力证明、资料或虚拟品、合作植入。仍是 emerging，只有一个样本。

## 横切维度

这些维度修饰形式，不是形式本身：

- **品类**：同一形式在不同品类里的能力边界不同。美食成品、妆效、上身效果、现场环境属于真实证据，不用生成图冒充。
- **选题时机**：热点、节日、热榜问题是时机，不是形式。热点解读（news-explainer）在小红书通常落到 `opinion_short` 或 `knowledge_explainer`。热榜问题按 SKILL.md 的原题规则处理。
- **价值类型**：情绪、实用、新知。外部经验是情绪内容带流量但不太带关注，实用内容更容易稳定涨粉。这只作选题参考，不改变本篇形式。
- **动机**：到店、卖货、获客留资、课程发售、商单、机构通知时，结尾才写一句平台允许方式的行动入口，写法见 xiaohongshu-image-post 的 `references/writing.md`。

## 混合规则

- 一篇只有一个主导形式，它决定页序和封面承诺；其他形式只影响局部写法。
- 探店合集：页序按 `collection_list`，每一项按 `sensory_experience` 写。
- 测评里带避坑：主导 `decision_comparison`，避坑作为其中一页或一节。
- 故事里带方法：看读者主要为什么而来。为方法而来就主导 `operational_guidance`，经历只做开头。
- 用户只说“推荐一下”时，“推荐”不是形式。先看手里是一件、多件，还是要比较；看不出来且会改变成品时问一次。

## 来源与许可

本文件是 2026-10 内容类型调研的汇编，全部用自己的话重写，不含原句。

- 改写借用（MIT）：
  - baoyu-xhs-images：JimLiu/baoyu-skills，作者宝玉（dotey）
  - xhs-visual-director-skill：ziguishian/xhs-visual-director-skill
  - xhs-notes-skill：azlll/xhs-notes-skill，作者程小朱
  - create-xhs-notes：lindaifeng/xhs-notes-skill
  - xiaohongshu-operator-skill：awesomefrankge-AI/xiaohongshu-operator-skill
  - xhs-account-teardown：chenjin-cmd/xhs-account-teardown
- 只借思路：
  - guizang-social-card-skill：op7418/guizang-social-card-skill，作者歸藏，AGPL-3.0。借用了能力圈的做法，以及“推荐要先问底层类型”。
  - dbskill：dontbesilent2025/dbskill，CC BY-NC 4.0
  - RedInk：HisMax/RedInk，CC BY-NC-SA 4.0
  - 未声明许可证的仓库：Xiangyu-CAS/xiaohongshu-ops-skill、vivy-yi/xiaohongshu-skills、adjfks/corner-skills
  - X 帖：dontbesilent、向阳乔木转述的陈言经验、yanliudreamer、OscarGrowth、黄小木
  - 千瓜、人人都是产品经理等平台上的文章
