# Literary Classic Recipe

用于书评、文化、历史、人物长文、文学性随笔。主色 `#262626`，正文 `#3A3A3A`，辅助 `#8C8C8C`，强调 `#8B2E2E`（朱砂），浅底 `#F7F5F2`，边框 `#D9D4CC`。书卷气来自居中标题、细双线和疏朗行距，不依赖衬线中文字体（手机微信不加载中文字体）。

## 根容器

```html
<section style="margin:0 auto;padding:10px 8px;background:#FFFFFF;color:#3A3A3A;font-size:15.5px;line-height:2;font-family:Georgia,-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:0.04em;">{{CONTENT}}</section>
```

西文和数字会使用 Georgia，中文仍是系统字体。

## 组件

引言（居中、无框）：

```html
<section style="margin:8px 12px 34px;text-align:center;"><p style="margin:0;"><span leaf="" style="color:#5A5A5A;font-size:15px;line-height:2;">{{LEAD}}</span></p></section>
```

章节标题（上方短色条、居中）：

```html
<section style="margin:42px 0 22px;text-align:center;"><p style="margin:0 auto 12px;width:24px;border-top:2px solid #8B2E2E;"><br/></p><p style="margin:0 0 4px;"><span leaf="" style="color:#8C8C8C;font-size:12px;letter-spacing:0.3em;">{{INDEX}}</span></p><p style="margin:0;"><span leaf="" style="color:#262626;font-size:19px;line-height:1.6;font-weight:700;letter-spacing:0.08em;">{{HEADING}}</span></p></section>
```

`{{INDEX}}` 可用“壹 / 贰 / 叁”或 `I / II / III`。

正文：`<p style="margin:0 0 20px;text-align:justify;"><span leaf="" style="color:#3A3A3A;">{{TEXT}}</span></p>`

强调：`<span leaf="" style="color:#262626;font-weight:700;">{{TEXT}}</span>`；需要更轻的强调时用着重号 `text-emphasis:filled dot #8B2E2E;-webkit-text-emphasis:filled dot #8B2E2E;`，全篇不超过三处。

引用（居中诗句式）：`<section style="margin:28px 20px;text-align:center;"><p style="margin:0;"><span leaf="" style="color:#5A5A5A;font-size:15px;line-height:2;">{{QUOTE}}</span></p><p style="margin:6px 0 0;"><span leaf="" style="color:#8C8C8C;font-size:12px;">{{SOURCE}}</span></p></section>`；无出处时删掉第二个 `p`。

列表尽量改写成段落；必须用时 `margin:10px 0 22px;padding-left:1.5em;`。

图片（上下细双线）：`<section style="margin:30px 0;padding:10px 0;border-top:1px solid #D9D4CC;border-bottom:1px solid #D9D4CC;"><img src="{{SRC}}" alt="{{ALT}}" style="display:block;width:100%;height:auto;"/><p style="margin:8px 0 0;text-align:center;"><span leaf="" style="color:#8C8C8C;font-size:12px;">{{CAPTION}}</span></p></section>`

分隔：`<section style="margin:36px auto;text-align:center;"><span leaf="" style="color:#B5ADA2;font-size:14px;letter-spacing:0.6em;">◇</span></section>`

结尾：留白收束，可单独一行居中的短句；不加签名卡和关注引导。
