# Editorial Clean Recipe

用于默认通用长文。主色 `#1F2937`，正文 `#2F343B`，辅助 `#7A828D`，浅底 `#F5F7F8`，边框 `#E2E7EA`，强调 `#2563EB`。

## 根容器

```html
<section style="margin:0 auto;padding:8px 4px;background:#FFFFFF;color:#2F343B;font-size:16px;line-height:1.86;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.02em;">{{CONTENT}}</section>
```

## 组件

引言：

```html
<section style="margin:4px 0 28px;padding:18px 18px 16px;background:#F5F7F8;border-left:3px solid #2563EB;border-radius:0 10px 10px 0;"><p style="margin:0;"><span leaf="" style="color:#374151;font-size:16px;line-height:1.8;font-weight:500;">{{LEAD}}</span></p></section>
```

章节标题：

```html
<section style="margin:34px 0 18px;padding:0 0 10px;border-bottom:1px solid #E2E7EA;"><p style="margin:0 0 3px;"><span leaf="" style="color:#2563EB;font-size:12px;letter-spacing:0.14em;font-weight:700;">{{INDEX}}</span></p><p style="margin:0;"><span leaf="" style="color:#1F2937;font-size:21px;line-height:1.45;font-weight:750;">{{HEADING}}</span></p></section>
```

正文：`<p style="margin:0 0 18px;"><span leaf="" style="color:#2F343B;">{{TEXT}}</span></p>`

强调：`<span leaf="" style="color:#1F2937;font-weight:700;border-bottom:2px solid #BFDBFE;">{{TEXT}}</span>`

引用：`<blockquote style="margin:24px 0;padding:2px 0 2px 16px;border-left:3px solid #CBD5E1;"><p style="margin:0;"><span leaf="" style="color:#4B5563;font-size:15px;line-height:1.8;">{{QUOTE}}</span></p></blockquote>`

列表使用 `ul/ol`，`margin:8px 0 20px;padding-left:1.4em;`；每个 `li` 内只放 `<span leaf="" style="color:#2F343B;">…</span>`。

图片：`<section style="margin:26px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border-radius:10px;"/><p style="margin:8px 0 0;text-align:center;"><span leaf="" style="color:#7A828D;font-size:12px;line-height:1.5;">{{CAPTION}}</span></p></section>`；无说明时删掉 caption `p`。

分隔：`<section style="margin:30px auto;width:36px;border-top:2px solid #D8DEE3;"><br/></section>`

结尾：使用普通正文或一条短引用，不追加固定作者签名、关注引导或口号。
