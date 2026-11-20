# Technical Signal Recipe

用于教程、工具测评和工程拆解。主色 `#18212B`，正文 `#34404C`，辅助 `#778390`，强调 `#0F766E`，浅底 `#F0F7F6`，边框 `#D5E4E1`。技术感来自编号、细线与信息层级，不依赖黑底或赛博装饰。

## 根容器

```html
<section style="margin:0 auto;padding:8px 4px;background:#FFFFFF;color:#34404C;font-size:15.8px;line-height:1.88;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.015em;">{{CONTENT}}</section>
```

## 组件

引言：

```html
<section style="margin:4px 0 28px;padding:16px 17px;background:#F0F7F6;border:1px solid #D5E4E1;border-radius:8px;"><p style="margin:0 0 5px;"><span leaf="" style="color:#0F766E;font-size:11px;font-weight:800;letter-spacing:0.14em;">CONTEXT</span></p><p style="margin:0;"><span leaf="" style="color:#263540;font-size:15.8px;line-height:1.8;">{{LEAD}}</span></p></section>
```

章节标题：

```html
<section style="margin:34px 0 17px;padding:0 0 9px;border-bottom:1px solid #D5E4E1;"><p style="margin:0;"><span leaf="" style="display:inline-block;margin-right:9px;color:#FFFFFF;background:#0F766E;padding:2px 7px;border-radius:4px;font-size:12px;font-weight:800;">{{INDEX}}</span><span leaf="" style="color:#18212B;font-size:20px;line-height:1.45;font-weight:750;">{{HEADING}}</span></p></section>
```

正文：`<p style="margin:0 0 17px;"><span leaf="" style="color:#34404C;">{{TEXT}}</span></p>`

强调：`<span leaf="" style="color:#0F766E;font-weight:750;border-bottom:2px solid #A7D8D1;">{{TEXT}}</span>`

提示/引用：`<section style="margin:22px 0;padding:14px 16px;background:#F7FAFA;border-left:3px solid #0F766E;"><p style="margin:0;"><span leaf="" style="color:#40505C;font-size:14.8px;line-height:1.78;">{{QUOTE}}</span></p></section>`

列表使用 `ol/ul`，`margin:8px 0 20px;padding-left:1.45em;`；步骤标题可加粗，但不要为每一步再套卡片。

代码块仅在原稿确有代码时使用：`<pre style="margin:22px 0;padding:15px 16px;overflow-wrap:anywhere;white-space:pre-wrap;background:#18212B;border-radius:8px;"><code style="color:#E6EDF3;font-size:13px;line-height:1.65;font-family:Menlo,Consolas,monospace;"><span leaf="">{{CODE}}</span></code></pre>`。

图片：`<section style="margin:25px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border:1px solid #D5E4E1;border-radius:8px;"/><p style="margin:7px 0 0;text-align:center;"><span leaf="" style="color:#778390;font-size:12px;">{{CAPTION}}</span></p></section>`。

分隔：`<section style="margin:28px 0;border-top:1px dashed #BFCFCC;"><br/></section>`
