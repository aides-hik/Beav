# News Wire Recipe

用于资讯快讯、行业周报、产品发布解读、AI/科技新闻。主色 `#111827`，正文 `#1F2937`，辅助 `#6B7280`，强调 `#1D4ED8`，浅底 `#F4F5F7`，发丝线 `#E5E7EB`。信息密度高、装饰极少，层级靠字重和发丝线。

## 根容器

```html
<section style="margin:0 auto;padding:6px 4px;background:#FFFFFF;color:#1F2937;font-size:16.5px;line-height:1.95;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.04em;">{{CONTENT}}</section>
```

## 组件

引言（导语，灰底圆角）：

```html
<section style="margin:2px 0 26px;padding:16px 16px;background:#F4F5F7;border-radius:12px;"><p style="margin:0;"><span leaf="" style="color:#111827;font-size:16px;line-height:1.85;font-weight:600;">{{LEAD}}</span></p></section>
```

章节标题（粗字重 + 发丝线）：

```html
<section style="margin:32px 0 16px;padding:0 0 8px;border-bottom:1px solid #E5E7EB;"><p style="margin:0;"><span leaf="" style="color:#1D4ED8;font-size:21px;line-height:1.4;font-weight:800;">{{INDEX}}</span><span leaf="" style="color:#111827;font-size:21px;line-height:1.4;font-weight:800;"> {{HEADING}}</span></p></section>
```

`{{INDEX}}` 用 `1`、`2` 等阿拉伯数字；快讯合集可以把每条新闻作为一节。

正文：`<p style="margin:0 0 16px;"><span leaf="" style="color:#1F2937;">{{TEXT}}</span></p>`

强调：整句关键结论用 `<span leaf="" style="color:#1D4ED8;font-weight:700;">{{TEXT}}</span>`；数字可单独用组件库“数据大字”。

引用（原话/官方表述）：`<section style="margin:20px 0;padding:14px 16px;background:#F4F5F7;border-radius:12px;"><p style="margin:0;"><span leaf="" style="color:#374151;font-size:15px;line-height:1.85;">{{QUOTE}}</span></p></section>`

列表使用 `ul/ol`，`margin:6px 0 18px;padding-left:1.4em;`，每条一句话。

图片：`<section style="margin:22px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border-radius:8px;"/><p style="margin:6px 0 0;"><span leaf="" style="color:#6B7280;font-size:12px;">{{CAPTION}}</span></p></section>`；实证截图的图注写来源。

分隔：`<section style="margin:26px 0;border-top:1px solid #E5E7EB;"><br/></section>`

结尾：可加组件库“参考资料”列出信源；不加口号。
