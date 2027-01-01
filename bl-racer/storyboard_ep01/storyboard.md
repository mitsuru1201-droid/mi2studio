# 第1話「引退の条件」絵コンテ

## 結果

- 採用：キーカット5枚（01・07・10・12・13）＋車の参照画像1枚
- 未採用：CUT 15（3回とも親指がボタンの横。一番近いのはv2で、絵コンテには仮置き）
- 生成12枚（初回7、作り直し5）／消費6クレジット（残高861.84→855.84）。承認上限12枚・6クレジットに到達
- モデル：GPT Image 2（`gpt_image_2`）、quality low、1k、9:16、1枚0.5クレジット
- 正本はマスター画像と車の参照画像。キーカットは正本にしない

## 選定表

| CUT | 秒 | 場所 | セリフ・音 | カメラ | 選定理由 | 画像 |
|---|---|---|---|---|---|---|
| 01 | 4秒 | コース・昼／車内 | 律（無線）「隼さん、聞こえますか」 隼「黙れ」→無音 | 手元アップ。ドライバー目線 | フック。「声を拒む男」が1枚で分かる | `keycut_ep01_cut01_final.png` |
| 07 | 6秒 | ガレージ・夕方 | （セリフなし）布の音が止まる | 手元の寄り。真上寄り | 転換。隼の嘘が物で露呈する | `keycut_ep01_cut07_final.png` |
| 10 | 6秒 | ガレージ・夜 | （セリフなし）荒い息だけ | 引き。目線より少し高め | 構図リスク。人・車・ハンドルの位置 | `keycut_ep01_cut10_final.png` |
| 12 | 6秒 | ガレージ・夜 | 隼「見なかったことにしろ」 | 隼アップ。肩越し、やや低め | クライマックス。決め台詞の拒絶 | `keycut_ep01_cut12_final.png` |
| 13 | 6秒 | ガレージ・夜 | 律「黙ってます」 | 2人・縦構図。低めの引き | 構図リスク。上が白、下が紺の関係 | `keycut_ep01_cut13_final.png` |
| 15 | 5秒 | ガレージ・夜 | （完全な無音で終わる） | 手元アップ。CUT 01と対 | 締め。押さない親指が次話への引き | `keycut_ep01_cut15_v2.png`（仮） |

## 検品と作り直し

| 画像 | 判定 | 内容 | job_id |
|---|---|---|---|
| `carref_v1.png` | 合格 | 車の形・色、左だけ摩耗したハンドル、左上の赤ボタン、無人 | `f6e59bc0-cb56-4705-9a88-aaffc1002d58` |
| `keycut_ep01_cut01_v1.png` | 合格 | 左親指がボタンを押す。注意：ボタン横に小さな赤い点（編集で消せる） | `c86db85d-7a5f-4c23-b03f-e3500e5de150` |
| `keycut_ep01_cut07_v1.png` | 合格 | 左右の握りの差、紺の袖、止まった布 | `41471b04-1ae8-46f4-b004-2a53c3f2c905` |
| `keycut_ep01_cut10_v1.png` | 不合格 | 押さえた肩が逆（左肩） | `19ffc786-4180-40d4-ba89-a723d90f0228` |
| `keycut_ep01_cut10_v2.png` | 合格 | 左手で右肩。注意：車の脇ではなく前寄りにいる。全体に暗い | `fbb45f9a-a2af-4abd-9d11-f78514bbd9d5` |
| `keycut_ep01_cut12_v1.png` | 不合格 | 視線がカメラ向き | `7b518abc-2e4b-4751-a249-b947eb511c0b` |
| `keycut_ep01_cut12_v2.png` | 合格 | 視線が右下の律へ。左目尻のほくろあり、口は閉じている | `93ac6344-d7c7-44e7-a714-3ae559343baf` |
| `keycut_ep01_cut13_v1.png` | 不合格 | 隼が目をそらさず、律の側を見ている | `1b464789-d45e-4949-a40d-18fe3620f6f9` |
| `keycut_ep01_cut13_v2.png` | 合格 | 隼は左の外へ目をそらし、律が見上げる。接触なし。注意：手前の前輪が無い、ハンドルの形が少し崩れている | `9e2f1fde-3634-4bb3-a621-91809d953a22` |
| `keycut_ep01_cut15_v1.png` | 不合格 | 背景の車の向きが破綻、親指はボタンの横 | `45e3c31c-72c2-47e4-b5f7-ca4fd5d33b03` |
| `keycut_ep01_cut15_v2.png` | 不合格（一番近い） | 背景は直った。親指はボタンの上ではなく、すぐ左横 | `3c1da2a3-da8f-4fe8-967d-3a88bf005703` |
| `keycut_ep01_cut15_v3.png` | 不合格 | 親指がボタンの横で、v2より遠い | `a27eaf9a-8597-43c2-b709-036308dae4b3` |

作り直し回数：CUT 10＝1、12＝1、13＝1、15＝2、ほかは0（計5）

## 次工程の対応表

| 動画カット | 使う静止画 | 使い方 |
|---|---|---|
| 01 | `keycut_ep01_cut01_final.png` | 開始フレーム |
| 07 | `keycut_ep01_cut07_final.png` | 終わりの状態（手が止まった瞬間） |
| 10 | `keycut_ep01_cut10_final.png` | 開始フレーム |
| 12 | `keycut_ep01_cut12_final.png` | 終わりの状態（振り返って静止） |
| 13 | `keycut_ep01_cut13_final.png` | 終わりの状態（ハンドルを置いた直後）。前輪は映らない寄りにするか、作り直してから使う |
| 15 | `keycut_ep01_cut15_v2.png` | まだ使わない（親指の位置が未解決） |
| 02 | `carref_final.png` | 車の形と色の参照 |
| 03・06 | 隼マスター | 顔・髪・衣装の参照 |
| 04・05 | 隼マスター、律マスター、車の参照 | 役割を分けて参照 |
| 08・09・11・14 | 律マスター | 顔・髪・衣装の参照 |

## 生成に使ったプロンプト全文

### `carref_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Natural daylight. Reference photograph of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side, parked in a clean, empty race garage with a plain grey floor. Three-quarter front view from standing eye level, whole car visible in the upper two thirds of the frame. In the foreground, lying flat on a low plain grey stand and clearly visible from above, a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip. Its left grip is worn smooth and shiny, its right grip is crisp and unworn. The steering wheel is removed from the car. Even, soft light, everything in focus. Nobody in the picture.
```

### `keycut_ep01_cut01_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Natural daylight. Use the CAR reference only for the shape and colour of the car and steering wheel. Driver's-eye close-up inside the moving cockpit of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side, looking down at a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, now mounted in the car. The driver's gloved left hand, in a plain white glove and white sleeve with a red panel, holds the left grip at the left of the frame, and the thumb presses the red button all the way down. The gloved right hand only rests lightly on the right grip. Beyond the wheel, the track surface rushes toward the camera in strong motion blur; the hand and button stay sharp. Hard sun from camera right. Only the hands and forearms are visible, no face, no helmet.
```

### `keycut_ep01_cut07_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the CAR reference, image 2 is the RITSU reference. Late afternoon, low orange sunlight entering the garage from camera left. Use the CAR reference only for the shape and colour of the car and steering wheel. Use the RITSU reference only for the navy sleeves. High close-up looking down at a workbench. A black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip lies facing the camera, upright as the driver would see it. Its left grip, at the left of the frame, is worn smooth and shiny; its right grip, at the right of the frame, is crisp and unworn, and the difference is obvious at a glance. Two bare male hands in navy sleeves: one steadies the lower rim, the other has stopped mid-wipe with a grey cloth just beside the right grip, leaving both grips uncovered. Only hands and forearms are visible, no face.
```

### `keycut_ep01_cut10_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference, image 2 is the CAR reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Wide shot from slightly above eye level. A single-seat open-wheel Formula 3 car, plain white with one red stripe along each side fills the upper half of the frame. In the lower half, in the shadow beside the car, the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, crouches alone on one knee with his back against the sidepod, his bare left hand clamped over his right shoulder and his right arm hanging limp. His head is bowed, brow tight, jaw clenched, eyes on the floor. The black racing steering wheel lies on the concrete an arm's length in front of him. Large empty dark floor around him. No blood, no second person.
```

### `keycut_ep01_cut10_v2.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference, image 2 is the CAR reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Wide shot from slightly above eye level. A single-seat open-wheel Formula 3 car, plain white with one red stripe along each side fills the upper half of the frame. In the lower half, in the shadow beside the car, the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, crouches alone on one knee facing the camera with his back against the sidepod. He is clutching his own RIGHT shoulder, which is the shoulder nearer the LEFT edge of the picture. The bare hand gripping it is his LEFT hand: that arm starts from the side nearer the RIGHT edge of the picture and crosses his chest toward the left edge. His right arm, on the left side of the picture, hangs limp straight down. His head is bowed, brow tight, jaw clenched, eyes on the floor. The black racing steering wheel lies on the concrete an arm's length in front of him. Large empty dark floor around him. No blood, no second person.
```

### `keycut_ep01_cut12_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Close-up, head and shoulders, camera slightly below his eye level. The same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, stands with his body angled away toward the left of the frame, his shoulder between him and the viewer, and has turned only his face back to the camera, so both eyes and the mole are visible. His eyes cut down to the lower right, toward someone out of frame. Lips closed and pressed thin, eyes hard and unblinking, a trace of sweat at the temple, completely still. The lamp lights the edge of his cheek; the background is nearly black with empty space at the right of the frame.
```

### `keycut_ep01_cut13_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference, image 2 is the RITSU reference, image 3 is the CAR reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the RITSU reference only for face, hair and coveralls; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Low wide two-shot staged in depth, exactly two men, clearly separated and not touching. Upper left, behind the nose of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side: the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, standing full height, right arm hanging still, face turned away to the left, avoiding the other man's eyes. Lower right foreground, on the near side of the car nose: the same man as in the RITSU reference (fictional Japanese man, 23, clearly an adult, medium-length brown hair with long bangs, soft jawline), wearing the same plain navy coveralls and black tool belt, clean face, kneeling on one knee in profile facing left, placing the black racing steering wheel on top of the car nose with both hands, chin raised, looking up at the standing man. The white suit stays in the upper half of the frame and the navy coveralls in the lower half; the car nose lies between them. Both mouths closed.
```

### `keycut_ep01_cut15_v1.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the CAR reference, image 2 is the HAYATO reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the CAR reference only for the shape and colour of the car and steering wheel. Use the HAYATO reference only for the white and red sleeve. Close-up with the same downward driver's-eye framing as a cockpit view, but still and quiet. A man's bare left hand, in a white sleeve with a red panel, holds the left grip of a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, at the left of the frame. The thumb hovers about one centimetre above the red button, clearly not touching it, with a visible gap and its shadow falling on the button. No right hand in the frame. The lamp rims the thumb and the button; the rest is dark. Only the hand and forearm are visible, no face.
```

### `keycut_ep01_cut15_v2.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the CAR reference, image 2 is the HAYATO reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the CAR reference only for the shape and colour of the steering wheel; the car itself is not in the picture. Use the HAYATO reference only for the white and red sleeve. Close-up looking down at the steering wheel from the eyes of the man holding it, still and quiet, with only the dark, out-of-focus concrete garage floor behind it. A man's bare left hand, in a white sleeve with a red panel, holds the left grip of a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, at the left of the frame. The thumb hovers about one centimetre above the red button, clearly not touching it, with a visible gap and its shadow falling on the button. No right hand in the frame. The lamp rims the thumb and the button; the rest is dark. Only the hand and forearm are visible, no face.
```

### `keycut_ep01_cut12_v2.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Close-up, head and shoulders, camera slightly below his eye level. The same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, stands with his body angled away toward the left of the frame, his shoulder between him and the viewer, and has turned his face back over the shoulder in three-quarter view toward the right of the frame, so both eyes and the mole are visible. He is NOT looking at the camera: his gaze goes down and to the right, past the lower right edge of the picture, at someone kneeling on the floor out of frame. Both irises sit low and at the right-hand corners of the eyes, upper eyelids lowered, white of the eye visible on the left side of each iris. Lips closed and pressed thin, eyes hard and unblinking, a trace of sweat at the temple, completely still. The lamp lights the edge of his cheek; the background is nearly black with empty space at the right of the frame.
```

### `keycut_ep01_cut13_v2.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the HAYATO reference, image 2 is the RITSU reference, image 3 is the CAR reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the RITSU reference only for face, hair and coveralls; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Low wide two-shot staged in depth, exactly two men, clearly separated and not touching. Upper left, behind the nose of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side: the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, standing full height, right arm hanging still. His head is turned toward the LEFT edge of the picture, nose and chin pointing left, and his eyes look out past the left edge into the dark, in the opposite direction from the kneeling man; the left side of his face with the mole is toward the camera. Lower right foreground, on the near side of the car nose: the same man as in the RITSU reference (fictional Japanese man, 23, clearly an adult, medium-length brown hair with long bangs, soft jawline), wearing the same plain navy coveralls and black tool belt, clean face, kneeling on one knee in profile facing left, placing the black racing steering wheel on top of the car nose with both hands, chin raised, looking up at the standing man. The white suit stays in the upper half of the frame and the navy coveralls in the lower half; the car nose lies between them. Both mouths closed.
```

### `keycut_ep01_cut15_v3.png`

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Image 1 is the CAR reference, image 2 is the HAYATO reference. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the CAR reference only for the shape and colour of the steering wheel; the car itself is not in the picture. Use the HAYATO reference only for the white and red sleeve. Close-up looking down at the steering wheel from the eyes of the man holding it, still and quiet, with only the dark, out-of-focus concrete garage floor behind it. A man's bare left hand, in a white sleeve with a red panel, holds the left grip of a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, at the left of the frame. Four fingers wrap the grip, but the thumb is lifted off it and raised toward the camera, bent at the joint, its tip stretched out over the red button and covering the lower half of it from our view. The thumb floats in the air about one centimetre above the button without touching it; the upper half of the red button stays visible and the thumb casts a soft shadow across it. No right hand in the frame. The lamp rims the thumb and the button; the rest is dark. Only the hand and forearm are visible, no face.
```
