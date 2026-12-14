# 3D漫画「B面 ／ Side B」キーフレーム・プロンプト

857 Midnight Mixtape（drive）× 3DCGアニメの質感。縦型リール20秒、ループ。作成：cinematic-director（2026-12-14）。

## 前提
- 画像ツール：Higgsfieldの画像モデル。プロンプトは英語。
- 生成はコマの形の比率で直接行う（切り抜かない）。細い横長コマ＝21:9、2コマ・4コマ＝1:1、全面＝9:16。
- 顔は描かない（後ろ姿、手、首から下）。吹き出しと文字は画像に入れず、hyperframes で足す。
- 下の「固定ブロック」は、該当するすべてのプロンプトに**一字一句そのまま**貼る。言い換えると別人・別の街になる。

## 固定ブロック

**CHAR-hana（人物）** 47語。顔を映さないので、目印は右手の甲のほくろにした（手元のコマで確認できる）
```text
HANA, 22, a slim Japanese woman of medium height, narrow sloping shoulders, a small dark mole on the back of her right hand below the knuckles, black hair in a shoulder-length layered cut with a soft outward flip, in an oversized cream wool cardigan with large tortoiseshell buttons
```

**服（WARD-hana）**
```text
Under the cardigan a white blouse with a rounded collar, a navy pleated knee-length skirt, white socks, brown leather penny loafers.
```

**小道具（PROP-walkman）**
```text
A silver-and-black 1980s portable cassette player with no visible brand, a clear cassette with blank white labels inside, thin orange foam headphones on a metal band around her neck.
```

**質感（LOOK-857drive）** すべてのプロンプトの最後に置く
```text
Stylized 3D CG animation still with soft rounded forms and simplified materials, rendered like a feature-film frame, seen through a vintage spherical lens wide open: teal-blue shadows, amber highlights, lifted blacks with no pure black, rolled-off whites, red-orange halation around every light, soft mist-filter bloom, fine film grain, slightly soft focus.
```

**禁止（NEG-1986）**
```text
No smartphones, no LED headlights, no modern car shapes, no printed logos, no readable text or signs, no watermark.
```

**場所（LOC-footbridge）** 光は「場所の向き」で決める：彼女は北の街を向いている。自販機は橋の**東の端**にある。北を向いて撮るコマでは、自販機の光は画面の**右**から来る
```text
A 1986 steel pedestrian footbridge over a wide six-lane avenue in west Shinjuku at night after rain, green-painted steel railings with rust at the joints, a wet concrete deck, an elevated expressway curving behind the avenue, office towers and low buildings beyond, a lit drink vending machine at the east end of the bridge.
```

**場所（LOC-platform）**
```text
A 1986 Japanese commuter rail platform at night, concrete edge with a strip of yellow tactile paving, cream-painted steel roof pillars, overhead fluorescent tubes, an empty track receding into the dark.
```

---

## 生成の順番
1. 人物シート → 2. 場所の下絵2枚 → 3. コマ（下絵と人物シートを参照画像にする） → 4. 対になるコマ（3b〜3d、4B）は、承認した1枚を「指示で編集」して作る。一から書き直さない

## 0. 準備

**SHEET-hana（人物シート、16:9）**
```text
Character sheet, CHAR-hana. Four views of the same person, evenly spaced left to right: back view, three-quarter back left, full profile left with hair covering the face, close-up of the right hand palm down. [CHAR-hana] [WARD-hana] [PROP-walkman] Relaxed pose, arms at sides. Flat even lighting, no shadow direction. Plain mid-grey seamless background. Each view stands on the same ground line and fills 80% of the canvas height. [LOOK-857drive] 16:9. No text, no labels, no watermark, no extra people.
```

**PLATE-footbridge（場所の下絵・人なし、9:16）**
```text
PLATE-footbridge. Wide shot from the middle of the footbridge deck looking north along the railing, 28mm equivalent, eye level. [LOC-footbridge] No people. Light: the vending machine at the east end glows white from camera-right, sodium street lamps below the bridge, a sea of out-of-focus city lights beyond; the wet deck doubles every light. Vertical composition, the railing leading from bottom-right into the upper third. [LOOK-857drive] 9:16. [NEG-1986]
```

**PLATE-platform（場所の下絵・人なし、21:9）**
```text
PLATE-platform. Wide shot along the platform edge toward the track mouth, 35mm equivalent, low angle. [LOC-platform] No people, no train. Light: the overhead fluorescent tubes give a cool flat wash, the dark beyond the platform end is unlit. [LOOK-857drive] 21:9. [NEG-1986]
```

## 1. フック（細い横長コマ×3、各21:9）

**P1a　仕事：今まさに終わった動き**
```text
P1a. Wide shot from the platform edge, 35mm equivalent, eye level, using PLATE-platform. The last train has just pulled away: two red tail lights are already small, 40 metres down the track and receding into the dark, the platform empty. Light: red tail lights and the overhead fluorescent wash only. Composition: the tail lights sit in the right third on the horizon line, the empty platform edge leads to them from the left. [LOOK-857drive] 21:9. [NEG-1986]
```

**P1b　仕事：手がかり**
```text
P1b. Insert, 50mm equivalent, slightly low angle. A round white station clock with no numerals and plain black stick hands hangs from a cream steel roof pillar; the minute hand is a hair past the twelve, the hour hand on twelve. Light: overhead fluorescent tube just above the clock, a soft halo on its glass. Composition: the clock in the left third, out-of-focus fluorescent tubes receding to the right. [LOOK-857drive] 21:9. [NEG-1986]
```

**P1c　仕事：これから始まる動き**
```text
P1c. Close shot of feet, 35mm equivalent, low angle at platform level. [CHAR-hana] Only her lower legs are in frame: white socks and brown leather penny loafers stopped on the yellow tactile strip, the left heel already lifted off the concrete as she turns away from the track. Light: overhead fluorescent wash, faint red spill from the track. Composition: the feet in the left third, the empty track edge running out of frame to the right. [LOOK-857drive] 21:9. [NEG-1986]
```

## 2. 状況（2コマ、各1:1）

**P2a　仕事：これから始まる動き**
```text
P2a. Full-body back view, 35mm equivalent, eye level, 4 metres behind her, using PLATE-footbridge. [CHAR-hana] Both forearms rest on the green railing, weight on her right foot, the left knee slightly bent, her head tilted down toward her hands; the hair at the left side lifts a little in the wind. [WARD-hana] [PROP-walkman] [LOC-footbridge] Light: the vending machine glows white from camera-right and rims her right shoulder; the city lights ahead backlight her hair. Composition: her figure centered in the lower two thirds, the city bokeh filling the top third above her head. [LOOK-857drive] 1:1. [NEG-1986]
```

**P2b　仕事：これから始まる動き**
```text
P2b. Close-up over her right shoulder, looking down at her hands, 50mm equivalent. [CHAR-hana] Her right hand holds the cassette player flat on the railing, thumb resting beside the stop key; through the clear window the cassette's tape is fully wound onto the left reel and the right reel is empty. The mole on the back of the right hand is visible. [PROP-walkman] Light: vending-machine white from camera-right, warm sodium bounce from below the railing. Composition: the player in the center, the wet rail and blurred avenue lights behind. [LOOK-857drive] 1:1. [NEG-1986]
```

## 3. 変化①（手元の4コマ、各1:1。同じ構図で、手だけが動く）

**P3a（一から生成）　仕事：これから始まる動き**
```text
P3a. Close-up from above her right shoulder, looking down at her hands, 50mm equivalent, locked framing. [CHAR-hana] Her left thumb has just pressed the eject key: the cassette door stands open at 30 degrees and the cassette has risen halfway out. Her right hand holds the player flat, the mole on the back of the right hand visible. [PROP-walkman] Light: vending-machine white from camera-right, warm sodium bounce from below. Composition: the player centered, both hands entering from the bottom edge, nothing above the rail. [LOOK-857drive] 1:1. [NEG-1986]
```

**P3b（P3aを指示で編集）**
```text
Keep everything identical: same hands, same mole, same player, same framing, same light, same grain and colour. Change only this: her left thumb and forefinger now hold the cassette by its edges, lifted 3 cm above the open door and turned halfway over, its blank labels facing her. Do not change the framing, the background or the lighting.
```

**P3c（P3bを指示で編集）**
```text
Keep everything identical: same hands, same mole, same player, same framing, same light, same grain and colour. Change only this: the cassette is flipped completely and seated back in the open door, her left forefinger pressing the door closed, the door 10 degrees from shut. Do not change the framing, the background or the lighting.
```

**P3d（P3cを指示で編集）**
```text
Keep everything identical: same hands, same mole, same player, same framing, same light, same grain and colour. Change only this: the door is shut and her right thumb is pressing the play key fully down; the left hand has moved off the player to rest on the rail. Do not change the framing, the background or the lighting.
```

## 4. 変化②（全面9:16の対。コマ割りは編集でかぶせる）

**P4A（一から生成）　仕事：これから始まる動き**
```text
P4A. High-angle wide shot from the footbridge looking north down the six-lane avenue, 28mm equivalent, tilted down 25 degrees, using PLATE-footbridge. [LOC-footbridge] The city has gone dark: street lamps, signs and the expressway lights are all off, the wet avenue reflecting only a dim teal sky; only the vending machine at the bottom-right corner still glows. Light: the single vending machine, camera-right, and a faint teal sky. Composition: the avenue as a strong vertical line from the bottom center to the vanishing point in the upper third. [LOOK-857drive] 9:16. [NEG-1986]
```

**P4B（P4Aを指示で編集）**
```text
Keep everything identical: same avenue, same buildings, same expressway, same framing, same grain and colour. Change only this: every street lamp, the expressway lights, the shop signs and the office windows are now lit, warm amber close to camera and cooler toward the vanishing point, each doubled in the wet asphalt. Do not change the framing or the geometry.
```

## 5. 決め（枠なし全面、9:16）

**P5　仕事：明かし**
```text
P5. Wide shot from the avenue below, looking up at the footbridge, 28mm equivalent, low angle. [CHAR-hana] She is a small back-lit silhouette at the railing in the upper third, head turned down toward the street. [LOC-footbridge] The avenue is fully lit, every lamp doubled in the wet asphalt; an empty lane runs under the bridge from the right edge of frame, waiting for the taxi to enter. Light: amber street lamps, red-orange halation on every source, the vending machine glowing at the east end, camera-right. Composition: the bridge as a horizontal band across the upper third, the empty wet lane in the lower half. [LOOK-857drive] 9:16. [NEG-1986]
```

## 6. ループ（細い横長コマ、21:9）

**P6　仕事：これから始まる動き**
```text
P6. Back view from the top of the footbridge stairs, 35mm equivalent, high angle looking down the steps. [CHAR-hana] She is two steps down, mid-stride, the rear loafer at toe-off, the cardigan hem swung behind her; the orange headphones are now on her ears. [WARD-hana] Light: the vending machine glows white from the right edge of frame, amber street light rising from the bottom of the stairs. Composition: her head and shoulders in the left third, the stairs falling away to the lower right. [LOOK-857drive] 21:9. [NEG-1986]
```

---

## 生成前の検品（1枚ごと。どれかが×なら動画にせず、静止画を直す）
- [ ] 人物ブロックがそのまま入っている。手が映るコマでは、右手の甲のほくろが正しい位置にある
- [ ] 服・Walkman・ヘッドホン（P6だけ耳にかけている）が合っている
- [ ] 自販機の光が、北を向いたコマでは右から、影が左に落ちている
- [ ] 指の本数、手とカセットの接触（すり抜けていない）
- [ ] 画像の中に読める文字・ロゴ・スマホ・LEDライトが無い（看板や映り込みも含む）
- [ ] コマの比率で直接生成している（切り抜いていない）
- [ ] 対のコマ（P3a→d、P4A→B）は、2枚を切り替えて見たとき、変えたところ以外が同じ
- [ ] 顔が描かれていない

いちばん崩れやすいのは P3a〜d（手と小さな機械）。最初にこの4枚だけ作って確かめる。

---

## 試し生成の記録（P3a〜P3d、2026-12-14）

結果：4枚とも合格（検品のうち、P3dの「押したキーが沈んでいる」だけは弱い。動画にするとき動きで見せる）。合計 約8.5クレジット（P3a 2回×2、編集3回×1.5）。一覧は `test-p3/grid_P3.jpg`。

| コマ | モデル | Higgsfieldのジョブ | 参照にした画像 |
|---|---|---|---|
| P3a 1回目（不合格） | GPT Image 2.6、high、2k | 2dcd11e6-0ac2-44fd-8927-48064ec57bfc | なし |
| P3a（採用） | GPT Image 2.6、high、2k | 6d222ab9-e158-44c5-8346-e7d7a82e160b | なし |
| P3b | Seedream 5.5、2k | 240da680-1ccd-4680-a359-b387703b3b29 | P3a |
| P3c | Seedream 5.5、2k | bb26219c-8810-4f0b-a5b2-e41618212f6f | P3b |
| P3d | Seedream 5.5、2k | cf550e88-761c-48dd-b4bb-70feff6c17e8 | P3c |

**1回目が不合格だった理由と直し方**（他のコマにも当てはまる）
- 夕方の歩道になり、手すりも夜の光も無かった → プロンプトの頭に `Night, 1 a.m.` を置き、背景（手すりの下の夜の大通り）と光源（右の自販機の白い光、それ以外は暗い夜）を具体的に書いた。禁止に `no daylight, no autumn leaves` を足した
- 右手の甲のほくろが見えなかった → 「手の甲をカメラに向けて、プレーヤーの上に平らに置く」と姿勢で指定した
- 編集（P3b〜P3d）はSeedream 5.5で、直前の1枚だけを参照にすると、背景・光・服・ほくろがほぼ変わらなかった。この作り方を他の対のコマ（P4A→P4B）にも使う

**採用したP3aのプロンプト**（上のP3aと置き換える）
```text
P3a. Night, 1 a.m. Close-up from above her right shoulder, looking down at her hands resting on a green-painted steel footbridge railing, 50mm equivalent, locked framing. [CHAR-hana] Her right hand lies flat on top of the cassette player with the back of the hand facing the camera, so the mole below the knuckles is clearly visible. Her left thumb has just pressed the eject key: the cassette door stands open at 30 degrees and the cassette has risen halfway out. [PROP-walkman] Below the railing, far down, a wet night avenue is a blur of amber street lamps and red tail lights. Light: a drink vending machine just off frame camera-right throws cold white light across the hands; warm sodium bounce from below the railing; everything else is dark teal night. Composition: the player centered on the rail, both hands entering from the bottom edge. [LOOK-857drive] 1:1. No daylight, no autumn leaves, no smartphones, no printed logos, no readable text or signs, no watermark.
```
