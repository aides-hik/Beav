# 动作复刻提示词模板

来自 Remake Your Meme 线上模板（网关 `rumpelstiltskin.policy.ts`）实测过的写法。尖括号里的内容按这条视频填，其余照抄。编号规则：参考视频是 Video 1，照片按人物顺序是 Image 1、Image 2……，空场景图排在照片后面，原声是 Audio 1。

## 原片直传（一到两个人、镜头少）

```
Character replacement edit of Video 1.
Keep Video 1's <场景，如 kitchen at night>, lighting, camera angles, cuts, timing, choreography, costumes and film look unchanged.
Replace <角色描述，如 the dancer in the red jacket> with the person in Image 1: use Image 1's face, hairstyle, hair colour, facial hair and skin tone in every shot, including the close-ups.
Replace <第二个角色> with the person in Image 2: use Image 2's face, hairstyle, hair colour, glasses or no glasses, and skin tone in every shot.
The original actors must not appear anywhere; everyone else in Video 1 stays as they are. Same poses, gestures and expressions as Video 1.
No text, no watermark.
```

- 一定要写成“替换编辑”。只写“recreate the clip”时模型会照抄原演员。
- 角色描述只写位置和衣服（“左边穿红外套的人”），不写长相：长相只从照片来。
- 用户要连衣服一起换时，把 `costumes` 从第二句删掉，并写 “They wear the clothes from Image N.”
- 宠物：`Replace <角色> with the pet in Image 1: use Image 1's species, breed, fur colour, markings and eye colour in every shot, including the close-ups.` 宠物在长片段里不稳定（会消失或多出一个人），先试 5 秒。

### 多人时加上（防止中途换脸）

```
There are <N> people to replace, each with exactly one image.
Person 1 (Image 1 only) is <角色1>: use Image 1's face, hairstyle, hair colour, facial hair and skin tone in every shot from the first frame to the last, including the close-ups.
Person 1 is always Image 1; never give Person 1 the face from Image 2 or Image 3.
Person 2 (Image 2 only) is <角色2>: ...
Each image is used for one person only.
```

## 深度视频（多人、多镜头、脸会漂回原演员）

```
This is a <performance music video / dance video / chase scene>, not a dialogue scene. Video 1 is a greyscale depth map: preserve camera timing, cuts, positions, choreography and gestures only; it is never a source of facial identity.
Do not output greyscale: render full colour, photoreal live action.
Image <N+1> is the EMPTY original room: <场景描述>. Match its architecture, lighting, colours and film look. It is environment only, never a source of facial identity.
PERSON 1 = Image 1 only: <位置和衣服>. They are in every shot: <主角出现的镜头>. Their face is the person in Image 1, with the same face, hairstyle, facial hair or none, and skin tone in every shot, including every close-up.
PERSON 2 = Image 2 only: <位置和衣服>. Their face is the person in Image 2, ...
Never mix faces: Image 1 is only Person 1, Image 2 is only Person 2. Each image is used for one person only.
Use each photo for that person's face, hairstyle, hair colour, facial hair, glasses or no glasses, cap or no cap, and skin tone throughout. Ignore screenshot UI, text and other people in the photos. Keep the referenced people separate from the empty room; do not merge the reference images into one picture.
Every shot from the first frame to the last takes place in the room of Image <N+1>. Never cut to a reference photo, its background or any other place, and never show a reference image as a shot.
<原片里没给照片的人：> All other people are freely created <群演描述>, following the remaining positions, poses and moves from Video 1 without copying the referenced faces.
How to read Video 1: brightness is distance only. White is close to the camera and black is far away; black is never a colour. Wherever Video 1 is dark, show the <背景，如 sunny street / orange studio wall> in its real colours.
No text, no watermark.
```

- 户外、亮色背景一定要加 “How to read Video 1” 那一段，并写出背景应该是什么颜色。
- 原片里镜头多时，可以加一段按 Video 1 时间写的分镜：`SHOTS on Video 1's timing:` 下面每行一个镜头（“0–3 s: wide shot, all three dancers walk toward the camera”）。

## 有原声要对口型时加上

```
Audio 1 is the original song, synchronized with Video 1 from time 0. The foreground lead sings along with Audio 1: synchronize lip movements to its audible lyrics and phrasing, and gestures and dancing to its beat. Do not substitute another song.
```

只在模型能接收参考音频时加。不能接收音频的模型（Kling O3 类）不加这段，出片后再铺原声。

## 纯提示词（原片本身是 AI 模板，或深度路线背景一直发黑）

原片不发给模型，只发照片、空场景图（可选）和原声（可选）：

```
<一句话说明整条片子：类型、画面质感、情绪>.
Image 1 is <人物1的身份、位置、穿着>; Image 2 is <人物2>. Use each photo for that person's face, hairstyle and skin tone in every shot. No face features in this description come from anywhere else.
Image <N+1> is the set: <场景、光线、反复出现的细节>.
Shots:
- 0–2 s: <镜头1>
- 2–5 s: <镜头2>
- ...
<结尾规则：声音怎么处理、哪些事绝对不能出现>.
No text, no watermark.
```

- 分镜按原片的真实时间写，每个镜头一行，写清景别、谁在画面里、在做什么。
- 背景颜色容易出错时，每个镜头都写一次背景颜色（Hotel Lobby 的橙色墙就是这样保住的）。

## 照片质量不够时

照片是截图、背景很乱或光线差时，先用 `image.generate` 以这张照片为参考，生成一张灰色纯背景的高清人物参考照（同一张脸、发型、衣服），再用新照片做视频，并在提示词里加：

```
Image 1 is a character reference photo on a plain grey background: take only the person, their face, hair and clothes; the grey background never appears in the video.
```
