# 通用组件库

这些组件可以搭配任何主题使用。`{{accent}}`、`{{accentSoft}}`、`{{text}}`、`{{muted}}`、`{{border}}`、`{{radius}}` 一律换成当前主题 recipe 的实际颜色和圆角，不要把占位符留在 HTML 里。组件是节奏工具，不是装饰：只在内容本身就是这种形态时使用，全篇通常 2–5 个，同一种组件不连续出现。

## 要点卡（开头 TL;DR）

正文较长、读者需要先知道“这篇讲什么、能得到什么”时，放在引言之后。3–4 条，每条一句话，来自正文已有结论。

```html
<section style="margin:0 0 30px;padding:16px 18px;background:{{accentSoft}};border-radius:{{radius}};"><p style="margin:0 0 8px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:700;letter-spacing:0.1em;">本文要点</span></p><p style="margin:0 0 6px;"><span leaf="" style="color:{{text}};font-size:15px;line-height:1.8;">1. {{POINT}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:15px;line-height:1.8;">2. {{POINT}}</span></p></section>
```

## 金句卡

整篇最值得被截图转发的一句判断，全篇最多两处，放在论证完成之后而不是之前。

```html
<section style="margin:30px 6px;padding:20px 18px;border-top:1px solid {{border}};border-bottom:1px solid {{border}};text-align:center;"><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:18px;line-height:1.7;font-weight:700;">{{SENTENCE}}</span></p></section>
```

## 数据大字

一个关键数字决定读者判断时使用，数字必须是正文已有的真实数据，全篇不超过三处。

```html
<section style="margin:26px 0;text-align:center;"><p style="margin:0;"><span leaf="" style="color:{{accent}};font-size:40px;line-height:1.2;font-weight:800;letter-spacing:0;">{{NUMBER}}</span></p><p style="margin:4px 0 0;"><span leaf="" style="color:{{muted}};font-size:13px;line-height:1.6;">{{WHAT_IT_MEANS}}</span></p></section>
```

## 步骤

教程类的操作步骤。每一步一个动作；步骤超过 9 个时拆成两组小节。

```html
<section style="margin:0 0 16px;padding:0 0 0 14px;border-left:2px solid {{border}};"><p style="margin:0 0 4px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:800;letter-spacing:0.08em;">STEP {{N}}</span></p><p style="margin:0 0 4px;"><span leaf="" style="color:{{text}};font-size:16px;font-weight:700;">{{ACTION}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:15px;line-height:1.8;">{{DETAIL}}</span></p></section>
```

## 对比表

两三种方案按同一组维度对比时使用。用 `table`，不要用 flex 或 grid；列数不超过 3，单元格文字短。

```html
<table style="width:100%;margin:20px 0;border-collapse:collapse;font-size:14px;line-height:1.6;"><tbody><tr><td style="padding:8px 6px;border-bottom:2px solid {{text}};"><span leaf="" style="color:{{muted}};font-weight:700;">{{DIMENSION}}</span></td><td style="padding:8px 6px;border-bottom:2px solid {{text}};"><span leaf="" style="color:{{text}};font-weight:700;">{{OPTION_A}}</span></td><td style="padding:8px 6px;border-bottom:2px solid {{text}};"><span leaf="" style="color:{{text}};font-weight:700;">{{OPTION_B}}</span></td></tr><tr><td style="padding:8px 6px;border-bottom:1px solid {{border}};"><span leaf="" style="color:{{muted}};">{{ROW}}</span></td><td style="padding:8px 6px;border-bottom:1px solid {{border}};"><span leaf="" style="color:{{text}};">{{A}}</span></td><td style="padding:8px 6px;border-bottom:1px solid {{border}};"><span leaf="" style="color:{{text}};">{{B}}</span></td></tr></tbody></table>
```

有空间关系的对比（前后变化、结构差异）交给配图，不做成表。

## 小结卡

方法论或教程的结尾，用一句话或三条以内要点收住；叙事文、随笔不用。

```html
<section style="margin:34px 0 10px;padding:16px 18px;border:1px solid {{border}};border-radius:{{radius}};"><p style="margin:0 0 6px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:700;">一句话总结</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:15.5px;line-height:1.8;">{{SUMMARY}}</span></p></section>
```

## 参考资料

正文里外部链接在微信里不能点击，统一在文末编号列出；正文对应位置写 `[1]`。

```html
<section style="margin:36px 0 0;padding:12px 0 0;border-top:1px solid {{border}};"><p style="margin:0 0 6px;"><span leaf="" style="color:{{muted}};font-size:13px;font-weight:700;">参考资料</span></p><p style="margin:0 0 4px;"><span leaf="" style="color:{{muted}};font-size:12px;line-height:1.6;overflow-wrap:anywhere;">[1] {{TITLE}}：{{URL}}</span></p></section>
```

`mp.weixin.qq.com` 的文章链接可以保留为正文链接。

## 两图并排

两张同比例的小图需要对照看时使用（例如前后对比的两张实证截图）。

```html
<section style="margin:24px 0;text-align:center;font-size:0;"><img src="{{SRC_A}}" alt="{{ALT_A}}" style="display:inline-block;width:49%;height:auto;margin-right:2%;vertical-align:top;border-radius:{{radius}};"/><img src="{{SRC_B}}" alt="{{ALT_B}}" style="display:inline-block;width:49%;height:auto;vertical-align:top;border-radius:{{radius}};"/></section>
```

## 时间线

人物经历、项目进展、事件经过需要按时间看清先后时使用。3–8 个节点，每个节点只写改变了后续的事；时间写到材料能证实的精度。整组放在一个外层 `section` 里，节点之间不留间距，左侧细线连成一条。

```html
<section style="margin:22px 0;"><section style="padding:0 0 14px 16px;border-left:2px solid {{border}};"><p style="margin:0 0 4px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:800;letter-spacing:0.04em;">{{TIME}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:15px;line-height:1.8;">{{EVENT}}</span></p></section><section style="padding:0 0 4px 16px;border-left:2px solid {{border}};"><p style="margin:0 0 4px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:800;letter-spacing:0.04em;">{{TIME}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:15px;line-height:1.8;">{{EVENT}}</span></p></section></section>
```

步骤讲“怎么做”，时间线讲“发生了什么”；同一节不要两种都用。

## 工具卡

资源合集、实测和产品介绍里，逐个介绍工具、产品或服务时使用。名称后的短标签可省略；“适合”“限制”按正文已有信息写，没有的行直接删掉，不编参数。链接按“参考资料”编号，卡里写 `[1]`。

```html
<section style="margin:20px 0;padding:14px 16px;border:1px solid {{border}};border-radius:{{radius}};"><p style="margin:0 0 6px;"><span leaf="" style="color:{{text}};font-size:16px;font-weight:700;">{{NAME}}</span><span leaf="" style="margin-left:8px;color:{{accent}};font-size:12px;font-weight:700;">{{TAG}}</span></p><p style="margin:0 0 6px;"><span leaf="" style="color:{{muted}};font-size:13.5px;line-height:1.7;">{{ONE_LINE}}</span></p><p style="margin:0 0 4px;"><span leaf="" style="color:{{text}};font-size:14.5px;line-height:1.8;">适合：{{FIT}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:14.5px;line-height:1.8;">限制：{{LIMIT}}</span></p></section>
```

合集类可以连续出现多张工具卡，但每张之间保留至少一句正文说明，或用小标题分组。

## 提示框

正文里需要单独拎出的注意事项、前置条件或容易踩坑的点。标签写“注意”“前提”“容易踩坑”之类的短词，用文字区分语气，不新增红、黄等第三种颜色。全篇通常不超过 3 处。当前 recipe 已定义提示样式时，优先用 recipe 的。

```html
<section style="margin:22px 0;padding:12px 16px;background:{{accentSoft}};border-left:3px solid {{accent}};border-radius:0 {{radius}} {{radius}} 0;"><p style="margin:0 0 4px;"><span leaf="" style="color:{{accent}};font-size:13px;font-weight:700;">{{LABEL}}</span></p><p style="margin:0;"><span leaf="" style="color:{{text}};font-size:14.5px;line-height:1.8;">{{TIP}}</span></p></section>
```

## 命令块

原稿里有读者需要原样复制的命令、提示词或配置时使用。内容一字不改；换行用 `<br/>`，行首空格用 `&nbsp;`（见兼容要点）。标签写“命令”“提示词”“配置”之类。当前 recipe 已定义代码块（如 technical-signal）时沿用其样式，只在上方加标签行。

```html
<section style="margin:20px 0;"><p style="margin:0 0 6px;"><span leaf="" style="color:{{muted}};font-size:12px;font-weight:700;letter-spacing:0.06em;">{{LABEL}}</span></p><pre style="margin:0;padding:14px 16px;white-space:pre-wrap;overflow-wrap:anywhere;background:{{accentSoft}};border:1px solid {{border}};border-radius:{{radius}};"><code style="color:{{text}};font-size:13px;line-height:1.65;font-family:Menlo,Consolas,monospace;"><span leaf="">{{CODE}}</span></code></pre></section>
```

## 引语块

访谈、人物稿里引用某个人的原话时使用，带署名。金句卡放作者自己的判断，引语块放别人的原话；普通的资料引用仍用 recipe 的引用样式。全篇通常 2–4 处，引语保持原话。

```html
<section style="margin:26px 0;padding:4px 0 4px 16px;border-left:3px solid {{accent}};"><p style="margin:0 0 8px;"><span leaf="" style="color:{{text}};font-size:16.5px;line-height:1.8;font-weight:600;">“{{QUOTE}}”</span></p><p style="margin:0;"><span leaf="" style="color:{{muted}};font-size:13px;line-height:1.6;">—— {{SPEAKER}}，{{ROLE}}</span></p></section>
```

## 标签胶囊

在合集分组或工具卡上方标出适用场景、平台、价格区间这类短标签。每组不超过 5 个，每个 2–6 个字；单独占一行，不夹在正文句子里（行内底色加内边距会撑高行距）。

```html
<p style="margin:0 0 16px;"><span leaf="" style="display:inline-block;margin:0 6px 6px 0;padding:2px 10px;border:1px solid {{border}};border-radius:999px;color:{{muted}};font-size:12px;line-height:1.6;">{{TAG}}</span><span leaf="" style="display:inline-block;margin:0 6px 6px 0;padding:2px 10px;border:1px solid {{border}};border-radius:999px;color:{{muted}};font-size:12px;line-height:1.6;">{{TAG}}</span></p>
```

## 来源说明

时间线、工具卡、提示框、命令块、引语块和标签胶囊为本项目按现有组件写法自写，选用哪些组件的思路参考 isjiamu/gzh-design-skill（AGPL-3.0，只借思路，未使用其代码），见 [按文章类型选组件](type-recipes.md)。
