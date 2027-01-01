# 第1話 絵コンテ（生成前・プロンプト承認待ち）

- モデル：GPT Image 2（`gpt_image_2`）、quality low、1k、9:16、1枚0.5クレジット
- 7枚で3.5クレジット。作り直しは1カット3回まで、全体で12枚・6クレジットまで
- 参照は原本だけ（HAYATO＝隼マスター、RITSU＝律マスター、CAR＝下の参照画像）。キーカットを次の参照にしない
- CUT 01・15はドライバー目線の手元アップで画角を揃える。01は手袋あり、15は素手

## プロンプト全文

### 車・ハンドルの参照画像（`carref_v1.png`）

参照：なし／見せたいもの：形と色

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Natural daylight. Reference photograph of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side, parked in a clean, empty race garage with a plain grey floor. Three-quarter front view from standing eye level, whole car visible in the upper two thirds of the frame. In the foreground, lying flat on a low plain grey stand and clearly visible from above, a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip. Its left grip is worn smooth and shiny, its right grip is crisp and unworn. The steering wheel is removed from the car. Even, soft light, everything in focus. Nobody in the picture.
```

### CUT 01 フック（`keycut_ep01_cut01_v1.png`）

参照：車／見せたいもの：拒絶

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Natural daylight. Use the CAR reference only for the shape and colour of the car and steering wheel. Driver's-eye close-up inside the moving cockpit of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side, looking down at a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, now mounted in the car. The driver's gloved left hand, in a plain white glove and white sleeve with a red panel, holds the left grip at the left of the frame, and the thumb presses the red button all the way down. The gloved right hand only rests lightly on the right grip. Beyond the wheel, the track surface rushes toward the camera in strong motion blur; the hand and button stay sharp. Hard sun from camera right. Only the hands and forearms are visible, no face, no helmet.
```

### CUT 07 転換（`keycut_ep01_cut07_v1.png`）

参照：車・律／見せたいもの：気づき

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Late afternoon, low orange sunlight entering the garage from camera left. Use the CAR reference only for the shape and colour of the car and steering wheel. Use the RITSU reference only for the navy sleeves. High close-up looking down at a workbench. A black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip lies facing the camera, upright as the driver would see it. Its left grip, at the left of the frame, is worn smooth and shiny; its right grip, at the right of the frame, is crisp and unworn, and the difference is obvious at a glance. Two bare male hands in navy sleeves: one steadies the lower rim, the other has stopped mid-wipe with a grey cloth just beside the right grip, leaving both grips uncovered. Only hands and forearms are visible, no face.
```

### CUT 10 構図リスク（`keycut_ep01_cut10_v1.png`）

参照：隼・車／見せたいもの：隠していた弱さ

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Wide shot from slightly above eye level. A single-seat open-wheel Formula 3 car, plain white with one red stripe along each side fills the upper half of the frame. In the lower half, in the shadow beside the car, the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, crouches alone on one knee with his back against the sidepod, his bare left hand clamped over his right shoulder and his right arm hanging limp. His head is bowed, brow tight, jaw clenched, eyes on the floor. The black racing steering wheel lies on the concrete an arm's length in front of him. Large empty dark floor around him. No blood, no second person.
```

### CUT 12 クライマックス（`keycut_ep01_cut12_v1.png`）

参照：隼／見せたいもの：拒絶

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Close-up, head and shoulders, camera slightly below his eye level. The same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, stands with his body angled away toward the left of the frame, his shoulder between him and the viewer, and has turned only his face back to the camera, so both eyes and the mole are visible. His eyes cut down to the lower right, toward someone out of frame. Lips closed and pressed thin, eyes hard and unblinking, a trace of sweat at the temple, completely still. The lamp lights the edge of his cheek; the background is nearly black with empty space at the right of the frame.
```

### CUT 13 構図リスク（`keycut_ep01_cut13_v1.png`）

参照：隼・律・車／見せたいもの：届かない距離

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the HAYATO reference only for face, hair and suit; ignore its background. Use the RITSU reference only for face, hair and coveralls; ignore its background. Use the CAR reference only for the shape and colour of the car and steering wheel. Low wide two-shot staged in depth, exactly two men, clearly separated and not touching. Upper left, behind the nose of a single-seat open-wheel Formula 3 car, plain white with one red stripe along each side: the same man as in the HAYATO reference (fictional Japanese man, 29, short black hair falling slightly on the forehead, sharp eyes, lean face, small mole below the outer corner of his own left eye), wearing the same plain white racing suit with red panels, standing full height, right arm hanging still, face turned away to the left, avoiding the other man's eyes. Lower right foreground, on the near side of the car nose: the same man as in the RITSU reference (fictional Japanese man, 23, clearly an adult, medium-length brown hair with long bangs, soft jawline), wearing the same plain navy coveralls and black tool belt, clean face, kneeling on one knee in profile facing left, placing the black racing steering wheel on top of the car nose with both hands, chin raised, looking up at the standing man. The white suit stays in the upper half of the frame and the navy coveralls in the lower half; the car nose lies between them. Both mouths closed.
```

### CUT 15 締め（`keycut_ep01_cut15_v1.png`）

参照：車・隼／見せたいもの：迷い

```text
Vertical 9:16, photorealistic live-action film still, natural skin and material texture. No subtitles, text, letters, numbers, logos, sponsor decals or license plates. No people other than those specified. Night in the race garage: one work lamp high at camera left is the only light, everything else falls into darkness. Use the CAR reference only for the shape and colour of the car and steering wheel. Use the HAYATO reference only for the white and red sleeve. Close-up with the same downward driver's-eye framing as a cockpit view, but still and quiet. A man's bare left hand, in a white sleeve with a red panel, holds the left grip of a black butterfly-shaped racing steering wheel with two side grips and one unlabelled red radio button at the upper left, beside the left grip, at the left of the frame. The thumb hovers about one centimetre above the red button, clearly not touching it, with a visible gap and its shadow falling on the button. No right hand in the frame. The lamp rims the thumb and the button; the rest is dark. Only the hand and forearm are visible, no face.
```
