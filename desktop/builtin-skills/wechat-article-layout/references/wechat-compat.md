# 公众号编辑器兼容要点

粘贴到公众号后台或走草稿接口时，下列写法会被删掉或在手机上不生效。生成 HTML 前对照一遍。

## 会丢失或无效

- 只有内联 `style` 有效：`<style>`、class、id、伪元素 `::before/::after`、伪类、`@media`、动画全部无效。需要的装饰（编号、色条、小圆点）写成真实的 `<span>` 或 `<section>`。
- 包含 `calc()` 的整条声明会被删；`text-decoration-thickness`、`text-underline-offset` 会被删；`float`、`filter` 在手机上不生效。用固定数值、`border-bottom` 或 `linear-gradient` 底纹代替。
- 定位布局（`position`）、`grid` 不可用；`flex` 在网页编辑器粘贴时可能被清洗，多列排布用 `table` 或 `inline-block`。
- 中文 `font-family` 在手机微信里无效，只有西文和等宽字体生效；层级用字号、字重（中文 100–700 有效）、颜色和留白建立，不要指望字体区分主题。
- 纯黑 `#000` 可能被编辑器改写，深色文字用 `#111827`、`#1A1A1A` 这类近黑色；每个 `<p>` 内的 `span` 都写明颜色。
- `img` 的 `width` 属性会被删，宽度写进 `style`（`width:100%;height:auto;`）。
- SVG 里的 `id` 会被删，依赖 `url(#…)` 的渐变、`<use>`、`marker`、`clipPath` 全部失效；需要图示时用生成图片。
- 正文两侧有固定边距，做不到满版贴边；按约 335px 的手机正文宽设计。

## 列表和代码

- 列表不要嵌套；需要二级条目时改成带“•”或“1.”文字前缀的段落。不要把 `list-style` 设成 `none`。
- 有序列表超过 9 条时，改成段落里手写 `10.` 编号，或拆成两组。
- 代码块：换行用 `<br/>`，行首空格用 `&nbsp;`；`pre` 加 `white-space:pre-wrap;overflow-wrap:anywhere;`，代码保持原样不改写。

## 行内强调和链接

- 行内底色不要加 `padding`（会撑高行距），用 `background:linear-gradient(transparent 60%,{{颜色}} 0);`。
- 加粗和链接用不同手法：加粗用字重/高亮，链接用强调色加下边框。外部链接在微信里不能点击，统一放到文末“参考资料”。

## 体积

- 草稿接口要求正文少于 2 万字符（包含 HTML 标签和内联样式）且小于 1MB。长文时把公共的 `color/font-size/line-height` 放在根容器和 `p` 上，`span` 只写必须的颜色和字重，不要在每个 `span` 重复整串样式；不要为了装饰嵌套多层空 `section`。
