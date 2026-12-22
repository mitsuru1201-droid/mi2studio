# Muse Video 2 サンプル：深夜2時47分のキッチン（15秒）

2026-12-22、`cinematic-video-master` の動作確認で新しいセッションが出した文章をそのまま保存。**動画は未生成。** 人物は架空で、承認済みマスターは未指定。

検品メモ：①〜④は○。⑤は、指示どうしの矛盾は無いが、母親のマスターとキャラクターシートが無いため、下の自己採点は×。生成の前に用意する。

---

**使用スキル：cinematic-video-master**（人物ルールは character-master-portrait と照合）。動画は生成せず、ファイルも作っていません。

## 演出の軸
- **15秒・1カット**です。最初の4秒は完全に固定し、その後ゆっくり寄ります。
- 起きることは1つだけです。スマホに落ちていた視線が、赤ちゃんに戻ります。
- スマホはマグに立てかけ、**背面をカメラに向けます**。画面の文字崩れを防ぎ、顔に光だけが届きます。
- 時刻は映像に出さず、テロップで見せます。
- 授乳は布で覆い、姿勢と手の動きで伝えます。

## Muse Video 2用プロンプト（全文コピー用）

```text
[1. FORMAT]
15 seconds, vertical 9:16, one continuous take with no cuts. In a dark kitchen in the middle of the night, a mother quietly nurses her baby by the glow of a phone, and her eyes slowly return from the phone to her child.

[2. CHARACTER]
A fictional 32-year-old Japanese woman, slim build, soft oval face, natural black hair tied in a loose low ponytail with a few strands fallen by her left cheek, a small mole below her right eye, no makeup, faint natural under-eye creases. She wears a washed-out oatmeal cotton cardigan over a loose grey nursing top. She holds a small baby wrapped in a plain off-white muslin cloth. The cloth and cardigan fully cover her chest. The baby faces inward; only the back of the baby's head and one tiny hand are visible.

[3. LOCATION AND LIGHT]
A small, lived-in Japanese apartment kitchen, 2:47 a.m. She sits upright on a wooden chair behind a small dining table. A smartphone leans against a ceramic mug on the table, its back to the camera and its screen facing her.
Key light: only the phone screen, a small, weak, cool-white source in front of her and slightly below her face. It softly lights her chin, cheeks, eyes and the folds of the muslin, and falls off quickly into darkness.
Secondary light: very faint blue-grey night light through a thin curtain at the window behind her on frame left, just enough to separate her hair and shoulder from the background.
All room lights are off. Deep but readable shadows, natural skin colour, slight fine grain. The wall above her is plain, dark and empty.

[4. PERFORMANCE TIMELINE]
0-4s: She sits almost still, eyes lowered to the phone, not touching it. Her shoulders rise and fall with one slow breath. Her palm rests on the baby's back.
4-7s: Her thumb begins a slow, small stroke on the muslin, then stops. She blinks once, slowly. Her gaze stays on the phone but no longer follows anything.
7-10s: The baby's tiny hand opens and lightly closes on the edge of her cardigan. She notices the touch. Her eyes move first, then her chin lowers slightly toward the baby. She holds still for a full second.
10-12.5s: Looking only at the baby, barely moving her lips, she whispers once in Japanese: 「ゆっくりでいいよ」
12.5-15s: She breathes out through her nose and her shoulders drop a little. Her thumb starts stroking again. She keeps looking at the baby. No big smile, no tears. Hold the quiet until the end.

[5. CAMERA]
Eye-level camera at her seated height, directly across the table, natural 50mm-look perspective.
0-4s: completely locked-off medium shot, so the viewer first feels the stillness and size of the dark room.
4-13s: one extremely slow, smooth, straight push-in to a medium close-up, moving closer as her attention moves from the phone to her baby.
13-15s: the camera gently settles and stops, leaving time to stay with her.
Composition: throughout the shot, keep her head entirely below the top third of the frame, slightly left of centre. The top third stays dark, plain and empty. Keep the far right side and the bottom of the frame free of important details. As the camera moves in, tilt very slightly to preserve this empty upper space.
No handheld shake, no orbit, no zoom snap, no rack focus, no cuts.

[6. SOUND]
Quiet room tone, a low refrigerator hum, faint soft baby swallowing and breathing, a slight rustle of cloth at 7s, one soft exhale at 13s. The only dialogue is the single whispered Japanese line, close, soft and slightly hoarse. No music, no narration, no baby crying.

[REFERENCES]
@Image 1: the mother's identity, hair and wardrobe only. Ignore the grid, labels and studio background.
@Image 2: kitchen layout and props only. Not the first frame.

[RESTRICTIONS]
No text, subtitles, captions, clock digits, logos or watermarks. No visible phone screen. No exposed breast or nipple. No visible baby face. No additional people. No overhead or lamp light turning on, no bright moonlight beam. No exaggerated crying, no smiling at the camera, no eye contact with the lens. No beauty filter or waxy skin. No face change, extra fingers, merged hands, or changes to clothing, baby wrap or props.
```

参照画像を使わない場合は、`[REFERENCES]` の段を削除してください。

## 絵コンテ（1カットを5区間に分割）

| 区間 | 秒 | サイズと構図 | 演技 | 光 | カメラと理由 | 音 | テロップ位置 |
|---|---|---|---|---|---|---|---|
| 1-A | 0〜4 | ミディアム。机越し、人物は中央やや左、上1/3は暗い壁 | スマホに目を落とし、ゆっくり1呼吸。手は赤ちゃんの背中 | 正面やや下からスマホの白い光。左奥の窓から青灰色の弱い光 | 完全固定。部屋の静けさを先に感じさせる | 冷蔵庫の低い音 | 上1/3「午前2時47分」（0.5〜3.5秒） |
| 1-B | 4〜7 | ミディアムから寄り始め | 親指が布をなでて止まる。遅いまばたき1回 | 同じ | ごくゆっくり直進。意識が画面から離れ始める | 赤ちゃんの小さな息 | 上1/3「起きているのは、／ふたりだけ。」（4.5〜7秒） |
| 1-C | 7〜10 | 胸上へ近づく | 小さな手が服をつかむ。目、あごの順に赤ちゃんへ。1秒止まる | 同じ。頬と布のしわに光 | 寄りを継続。気づく瞬間に近づく | 布のこすれる音 | なし（演技を見せる） |
| 1-D | 10〜12.5 | 胸上。目線は赤ちゃん | ささやく「ゆっくりでいいよ」 | 同じ | 寄りを継続。小さな声を聞く距離へ | セリフのみ前に | 上1/3にセリフ字幕「ゆっくりでいいよ」 |
| 1-E | 12.5〜15 | 胸上で停止 | 鼻から息を吐き、肩が下がる。親指がまた動く | 同じ | 13秒で停止。余韻を残す | 息、冷蔵庫の音 | なし |

## テロップの余白
- **載せる場所：** 画面の上1/3。ただし最上部は投稿画面の表示と重なりやすいので、少し下げます。
- **空ける場所：** 右端と下部。アプリのボタンや説明文が重なるためです。
- **文字：** 白か生成りの細め、1行11字以内、ゆっくりフェード。正確な位置は投稿画面で目視してください。

**冒頭テロップの3案**（絵コンテは推奨のAで作成）
- **A 時刻：**「午前2時47分」
- **B 心の声：**「今日も、ここにいる。」
- **C 問いかけ：**「いま、起きていますか。」

## 出す前の確認

| 項目 | 判定 | 理由 |
|---|---|---|
| ①演技が体の動き・視線・間で書かれている | ○ | 呼吸、親指、視線の順番、1秒の静止で指定 |
| ②光源の位置と質がある | ○ | スマホは正面やや下、窓は左奥。強さと色も指定 |
| ③カメラの動きに理由がある | ○ | 固定は静けさ、寄りは意識が赤ちゃんへ戻る流れ |
| ④日本語セリフが最小限 | ○ | 「ゆっくりでいいよ」の一言だけ |
| ⑤人物マスター／型4と矛盾しない | **×** | 書き方は沿っているが、**この母親の承認済みマスターとキャラクターシートが未指定** |

**⑤を○にするには：** 既存の母親役がいれば、その画像を参照に付け、`[2. CHARACTER]` を同じ人物の記述に差し替えます。いなければ、先にマスターを作って承認を取ります。

## 生成に進む場合の注意
- 15秒は15クレジット、4秒テストは4クレジットの実測記録があります。実行前に見積もりを取り直し、承認をいただいてから進めます。
- 授乳の題材は、生成側の審査で止まる可能性があります。その場合は「布に包んだ赤ちゃんを抱く」表現に弱めます。
- 崩れやすいのは、赤ちゃんの手、上1/3の余白、ささやき声の口の動きです。声が不自然なら、セリフを外して字幕だけでも成立します。
