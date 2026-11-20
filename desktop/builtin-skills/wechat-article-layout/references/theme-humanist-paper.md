# Humanist Paper Recipe

用于人物、文化、生活与叙事随笔。主色 `#3D332C`，正文 `#50453E`，辅助 `#8A7B70`，强调 `#A45F3D`，浅底 `#F8F3EC`，边框 `#E8DDD1`。保持温暖和呼吸感，不模拟纸张纹理或手账贴纸。

## 根容器

```html
<section style="margin:0 auto;padding:10px 5px;background:#FFFEFC;color:#50453E;font-size:16px;line-height:1.95;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.025em;">{{CONTENT}}</section>
```

## 组件

引言：

```html
<section style="margin:6px 0 32px;padding:18px 18px;background:#F8F3EC;border-radius:12px;"><p style="margin:0;"><span leaf="" style="color:#5B4B41;font-size:16px;line-height:1.9;font-weight:500;">{{LEAD}}</span></p></section>
```

章节标题：

```html
<section style="margin:38px 0 20px;text-align:center;"><p style="margin:0 0 5px;"><span leaf="" style="color:#A45F3D;font-size:12px;letter-spacing:0.18em;">{{INDEX}}</span></p><p style="margin:0;"><span leaf="" style="color:#3D332C;font-size:20px;line-height:1.5;font-weight:700;">{{HEADING}}</span></p><p style="margin:8px auto 0;width:34px;border-top:1px solid #CDAF9C;"><br/></p></section>
```

正文：`<p style="margin:0 0 19px;"><span leaf="" style="color:#50453E;">{{TEXT}}</span></p>`

强调：`<span leaf="" style="color:#3D332C;font-weight:700;background:linear-gradient(transparent 68%,#F1D8C8 0);">{{TEXT}}</span>`

引用：`<blockquote style="margin:26px 8px;padding:0 0 0 15px;border-left:2px solid #CDAF9C;"><p style="margin:0;"><span leaf="" style="color:#6A5B51;font-size:15.5px;font-style:italic;line-height:1.9;">{{QUOTE}}</span></p></blockquote>`

列表使用 `ul/ol`，`margin:10px 0 22px;padding-left:1.4em;`；每个条目保持普通正文气质，不添加标签胶囊。

图片：`<section style="margin:28px 0;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;border-radius:12px;"/><p style="margin:9px 0 0;text-align:center;"><span leaf="" style="color:#8A7B70;font-size:12px;line-height:1.5;">{{CAPTION}}</span></p></section>`。

分隔：`<section style="margin:34px auto;text-align:center;"><span leaf="" style="color:#B8937B;font-size:13px;letter-spacing:0.35em;">· · ·</span></section>`

结尾自然收束；只有原稿已有作者信息时才排作者，不自动添加“关注我”或固定签名卡。
