# 从当前语音证据定位动作 cue

已有实际配音或保留音轨，且画面变化需要跟随具体词句时使用。先沿用当前转录；缺少时用可用转录能力请求 JSON 与词级时间。普通 `media.transcribe` 支持 `format: "json"`、`options: {"wordTimings": true}`，但最终是否返回 `words` 取决于供应商。编辑工程内也可读取实际词级转录。段落时间、TTS input-segment 时间和波形不能冒充词级时间。

随包 `scripts/locate-cues.mjs` 是确定性文本定位器：将实际朗读稿与带词时间的转录做有序字符对齐，处理分词差异，返回模型指定词句的语音证据窗口。它不调用模型、不读取音频、不强制声学对齐、不猜测缺失词时间，也不修改工程。实际使用前确认当前转录回执属于这条音轨。

## 输入与执行

把本次需要的转录 JSON 保存在当前授权工作区，格式为 `words: [{word, start, end}]`，时间单位秒、源音轨时钟。沿用 `media.transcribe` JSON 的原字段和时间，不把识别文本改成定稿。使用 `Read` 取得当前回执的内容，再用 `Write` 保存需要的工作副本；不得猜测或绕过不可读的资源。

另存输入文件，例如：

```json
{
  "audioRef": "替换为当前实际音轨的精确引用",
  "timeDomain": "source",
  "transcriptPath": "work/voice-transcript.json",
  "script": "这里放实际应朗读的完整段落。",
  "cues": [
    {"id": "result-reveal", "phrase": "完整段落", "occurrence": 1}
  ]
}
```

`script` 和 `phrase` 使用实际朗读形式。屏幕展示 `2026`、朗读“二零二六”时，用后者定位，展示文字继续留在原稿／字幕设计中。`occurrence` 是词句在定稿中的第几次出现；多次出现而未指定时，脚本报告歧义。cue 名称由本作品的语义决定，不按字幕条数分配镜头。

通过现有工具运行，不猜安装目录或用 shell 绕过包路径：

```json
{"name":"video-animation-editor","path":"scripts/locate-cues.mjs","args":["work/cue-input.json","work/cues-v1.json"],"timeoutMs":30000}
```

以上为 `skills.runScript` 的参数。需要可用的 Node；输入、转录与新输出均在当前工作区，输出父目录应已存在，脚本拒绝覆盖已有文件。超出有界对齐容量时，按当前表达段选取定稿和对应转录片段重做输入，保留转录原始时间，不将各片段重置为零。若工具或 Node 不可用，可按现有真实听音／转录定位方法继续，并明确依据。

## 如何消费结果

- `located`：返回识别词的 `startMs/endMs`。`precision=containing-word-window` 表示触发词只占识别词的一部分，不能精确到子词；需要更细时回听或取得更细证据。
- `partial`：只给出已匹配字符的 `observedWindow`，没有补造缺失词的触发时间。模型据此回看、回听或修正自己的输入。
- `ambiguous-*`、`unmatched`、`word-timing-unavailable` 等：本次材料不足以确定该 cue。缩小有依据的区间、确认重复出现位置或使用实际听音；不要把零秒或平均分配当作测得时间。

脚本保留定稿、输入文件和转录文件摘要，以及调用者提供的音轨引用；这不证明引用和实际声音一致，仍需转录回执支持。它只提供证据，不判断朗读正确、作品完整或是否该重新生成音频。

将采用的窗口与对象事件写回原有分镜／cue 数据。源音轨时间、剪后时间轴和场景本地时间分别换算；有裁剪、变速、移动或多轨时使用工程的实际映射，不能直接把 `startMs` 作为最终画面帧。更换音轨后重新定位受影响的 cue，字幕、图解和音效共享同一采用依据。最后检查实际声音、揭晓及前后交接。
