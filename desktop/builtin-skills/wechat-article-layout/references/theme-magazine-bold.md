# Magazine Bold Recipe

用于新闻、数据与强观点。主色 `#161616`，正文 `#2B2B2B`，辅助 `#767676`，强调 `#E63B2E`，浅底 `#FFF3F0`，边框 `#202020`。高对比只用于标题与关键数字。

## 根容器

```html
<section style="margin:0 auto;padding:6px 3px;background:#FFFFFF;color:#2B2B2B;font-size:16px;line-height:1.82;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.015em;">{{CONTENT}}</section>
```

## 组件

引言：

```html
<section style="margin:2px 0 30px;padding:18px 17px;background:#FFF3F0;border-top:4px solid #E63B2E;border-bottom:1px solid #F2C8C2;"><p style="margin:0;"><span leaf="" style="color:#2B2B2B;font-size:17px;line-height:1.72;font-weight:650;">{{LEAD}}</span></p></section>
```

章节标题：

```html
<section style="margin:36px 0 18px;padding:0 0 9px;border-bottom:3px solid #161616;"><p style="margin:0 0 2px;"><span leaf="" style="color:#E63B2E;font-size:13px;font-weight:800;letter-spacing:0.12em;">{{INDEX}} / FOCUS</span></p><p style="margin:0;"><span leaf="" style="color:#161616;font-size:23px;line-height:1.35;font-weight:800;">{{HEADING}}</span></p></section>
```

正文：`<p style="margin:0 0 17px;"><span leaf="" style="color:#2B2B2B;">{{TEXT}}</span></p>`

强调：`<span leaf="" style="color:#E63B2E;font-weight:800;">{{TEXT}}</span>`；关键数字可单独成段，但整篇不超过三处。

引用：`<section style="margin:24px 0;padding:16px 17px;border:1px solid #202020;"><p style="margin:0;"><span leaf="" style="color:#161616;font-size:16px;line-height:1.72;font-weight:650;">{{QUOTE}}</span></p></section>`

列表使用 `ol/ul`，`margin:10px 0 22px;padding-left:1.4em;`；每个 `li` 下边距 `8px`，文字用 `<span leaf>`。

图片：`<section style="margin:27px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border-radius:2px;"/><p style="margin:7px 0 0;padding-top:6px;border-top:1px solid #D8D8D8;"><span leaf="" style="color:#767676;font-size:12px;">{{CAPTION}}</span></p></section>`。

分隔：`<section style="margin:30px 0;border-top:1px solid #202020;"><br/></section>`

禁止把每段做成黑框，禁止大面积红底或连续三个强标题。
