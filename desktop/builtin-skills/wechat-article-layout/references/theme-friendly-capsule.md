# Friendly Capsule Recipe

用于教程、学习方法、职场技能、亲和型干货。主色 `#1E293B`，正文 `#334155`，辅助 `#7C8797`，强调 `#F97316`，浅底 `#FFF7ED`，高亮 `#FED7AA`，边框 `#FDE3C8`。亲和感来自胶囊标题和高亮笔，不来自 emoji 和满屏色块。

## 根容器

```html
<section style="margin:0 auto;padding:8px 4px;background:#FFFFFF;color:#334155;font-size:16px;line-height:1.95;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.03em;">{{CONTENT}}</section>
```

## 组件

引言：

```html
<section style="margin:4px 0 28px;padding:16px 18px;background:#FFF7ED;border-left:5px solid #F97316;border-radius:0 16px 16px 0;"><p style="margin:0;"><span leaf="" style="color:#3B4656;font-size:16px;line-height:1.9;">{{LEAD}}</span></p></section>
```

章节标题（实心胶囊，居左）：

```html
<section style="margin:36px 0 18px;"><p style="margin:0;"><span leaf="" style="display:inline-block;padding:5px 16px;background:#F97316;border-radius:999px;color:#FFFFFF;font-size:17px;line-height:1.5;font-weight:700;">{{INDEX}} {{HEADING}}</span></p></section>
```

`{{INDEX}}` 用 `01`、`02`；标题超过 14 字时去掉编号或缩短，胶囊不要折成两行。

正文：`<p style="margin:0 0 18px;"><span leaf="" style="color:#334155;">{{TEXT}}</span></p>`

强调（高亮笔）：`<span leaf="" style="color:#1E293B;font-weight:700;background:linear-gradient(transparent 60%,#FED7AA 0);">{{TEXT}}</span>`

引用：`<section style="margin:24px 0;padding:14px 16px;background:#F8FAFC;border-left:5px solid #CBD5E1;border-radius:0 16px 16px 0;"><p style="margin:0;"><span leaf="" style="color:#475569;font-size:15px;line-height:1.85;">{{QUOTE}}</span></p></section>`

列表使用 `ul/ol`，`margin:8px 0 20px;padding-left:1.4em;`；步骤类内容优先用组件库的“步骤”组件。

图片：`<section style="margin:26px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border-radius:14px;"/><p style="margin:8px 0 0;text-align:center;"><span leaf="" style="color:#7C8797;font-size:12px;line-height:1.5;">{{CAPTION}}</span></p></section>`

分隔：`<section style="margin:32px auto;width:48px;border-top:4px solid #FDBA74;border-radius:4px;"><br/></section>`

结尾：可用组件库的“小结卡”收住要点；不追加关注引导。
