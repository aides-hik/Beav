# 自定义主题契约

自定义主题用于单篇品牌化排版，不创建新的宿主实体。根据用户给出的品牌色、参考风格或文字描述，在生成 HTML 前一次性确定下列 token；`themeId` 使用 `custom-<ascii-slug>` 并随 variant 保存。

## 必需 token

| token | 约束 |
|---|---|
| `background` | 正文根背景，通常白色或极浅色 |
| `text` | 正文主色，与背景保持清晰对比 |
| `muted` | 图片说明、编号、辅助文字 |
| `accent` | 主强调色，仅用于标题、线条、关键词 |
| `accentSoft` | 引言/提示的浅背景 |
| `border` | 卡片与分隔线颜色 |
| `bodySize` | 15–17px |
| `bodyLineHeight` | 1.7–2.0 |
| `radius` | 0–16px；同篇保持一致 |
| `sectionMarker` | 两位数字、短词或简单符号；不要 emoji 堆叠 |

## 组件契约

必须定义：根容器、开头引言、章节标题、正文段落、强调、引用、列表、图片/说明、分隔线、结尾。可以从最接近的内置 recipe 借结构，但颜色、边框、圆角、字重和留白必须统一来自同一组 token。

根容器基线：

```html
<section style="margin:0 auto;padding:8px 4px;background:{{background}};color:{{text}};font-size:{{bodySize}};line-height:{{bodyLineHeight}};font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.02em;">
  {{CONTENT}}
</section>
```

所有可见文字都改成 `<span leaf="">文字</span>`。不要把 token 名或 `{{...}}` 留在最终 HTML。

## 风格推导

用户给的是参考文章链接或截图时，先按 [从参考学排版](style-learning.md) 写证据卡，再回到这里定 token。

- 极简：低饱和、无阴影、细边框或无边框、较大留白。
- 杂志：高对比标题、较小圆角、强分隔；正文仍保持简洁。
- 科技：冷色、等宽只用于代码/编号、避免全篇荧光和黑底。
- 人文：暖色、细线、柔和背景、较松行距，避免仿旧纹理图片依赖。
- 品牌：以品牌主色为 accent，并生成足够浅的 accentSoft；不要让正文大面积使用品牌饱和色。

## 自检

确认没有跨主题组件、没有第三个点缀色、没有每段卡片化、没有低对比正文、没有外部 CSS/字体、没有未替换占位符，并满足公众号 HTML 禁用项。
