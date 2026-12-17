# 人物シート（第1話「逆質問」から全話共通）― 2026-12-17

使ったスキル：character-master-portrait（型1：マスター生成）
決めたこと（本人の「1、2、3を実行して」を受けて、提示した既定で進めた）：
- 顔は生活感のある実在の顔（waviboy.md 2026-12-07 の決定どおり）
- 台詞の量はこのシリーズだけ「3行以内」の例外にする
- 方向性は現代の昼の高層オフィス（857版のバブル面接は番外）

モデル：Higgsfield GPT Image 2（`gpt_image_2`）、9:16、2k、品質 high、1人4枚の試し。架空の成人のみ。
承認されたら1人1枚を `face_01_master` として `media/` に保存し、以後の派生はすべてその元画像を参照する。

## 共通の場所と光（3人とも同じ文を入れて、カメラの高さと光をそろえる）
```text
A high-floor office meeting room in Tokyo behind, recognizable but gently out of focus: a large window with soft, slightly overexposed milky daylight, and a cool blue-grey frosted glass partition at one side. Soft daylight from the large window at camera-left, controlled highlights, natural cool shadow colour, skin kept warm against the cool surroundings.
```

## 1. 人事部長・黒田（52）
```text
Create a photorealistic candid portrait, vertical 9:16, of a fictional 52-year-old Japanese man with light-medium skin, dark brown eyes, short salt-and-pepper hair neatly parted on the left, and one distinctive detail: thin reading glasses pushed up onto his forehead. Faint smile lines and a small mole below his left eye. He wears a charcoal three-piece wool suit, a plain white shirt and a dark navy knit tie. Tight head-and-upper-chest framing, face centered, eyes roughly 40 percent down the image, slight headroom. Eye-level smartphone main-camera perspective, straight-on head and square shoulders. Calm direct eye contact, relaxed closed lips. A high-floor office meeting room in Tokyo behind, recognizable but gently out of focus: a large window with soft, slightly overexposed milky daylight, and a cool blue-grey frosted glass partition at one side. Soft daylight from the large window at camera-left, controlled highlights, natural cool shadow colour, skin kept warm against the cool surroundings. Realistic irregular pores, fine facial hairs, subtle asymmetry and natural tonal variation. Sharp eyes, gradual falloff in focus. No beauty filter, waxy smoothing, embossed skin texture, text, logos or collage.
```

## 2. 若手人事・森（24）
```text
Create a photorealistic candid portrait, vertical 9:16, of a fictional 24-year-old Japanese man with light skin, dark eyes, slightly messy short black hair, and one distinctive detail: a cowlick sticking up at the crown. A few faint old acne marks on his cheeks, slim build. He wears a white cotton oxford shirt with the sleeves rolled to the forearm, and a navy lanyard with a plain blank ID card with no text. Tight head-and-upper-chest framing, face centered, eyes roughly 40 percent down the image, slight headroom. Eye-level smartphone main-camera perspective, straight-on head and square shoulders. Calm direct eye contact, relaxed closed lips. A high-floor office meeting room in Tokyo behind, recognizable but gently out of focus: a large window with soft, slightly overexposed milky daylight, and a cool blue-grey frosted glass partition at one side. Soft daylight from the large window at camera-left, controlled highlights, natural cool shadow colour, skin kept warm against the cool surroundings. Realistic irregular pores, fine facial hairs, subtle asymmetry and natural tonal variation. Sharp eyes, gradual falloff in focus. No beauty filter, waxy smoothing, embossed skin texture, text, logos or collage.
```

## 3. 応募者・ミナミ（29）
```text
Create a photorealistic candid portrait, vertical 9:16, of a fictional 29-year-old Japanese woman with light-medium skin, dark brown eyes, shoulder-length straight black hair tucked behind her right ear with a few flyaway strands, and one distinctive detail: faint freckles across the bridge of her nose. Natural light makeup, one small plain silver stud earring. She wears an indigo-dyed denim collarless jacket over an off-white fine-knit top. Tight head-and-upper-chest framing, face centered, eyes roughly 40 percent down the image, slight headroom. Eye-level smartphone main-camera perspective, straight-on head and square shoulders. Calm direct eye contact, relaxed closed lips. A high-floor office meeting room in Tokyo behind, recognizable but gently out of focus: a large window with soft, slightly overexposed milky daylight, and a cool blue-grey frosted glass partition at one side. Soft daylight from the large window at camera-left, controlled highlights, natural cool shadow colour, skin kept warm against the cool surroundings. Realistic irregular pores, fine facial hairs, subtle asymmetry and natural tonal variation. Sharp eyes, gradual falloff in focus. No beauty filter, waxy smoothing, embossed skin texture, text, logos or collage.
```

## 見積もり（2026-12-17 時点）
| 内容 | クレジット |
|---|---|
| 1人4枚（2k・high） | 28 |
| 3人分 | 84 |
| 参考：品質 medium なら1人4枚 | 8（3人で24） |
残高 3,921.99（ultra プラン）

## 2026-12-17 試し生成（本人の指示：品質 medium、黒田＝ダンディー、ミナミ＝セクシー、森＝可愛い）
- 雰囲気の指示に合わせて人物の書き方を変えた。実際に送ったプロンプトは `media/test/prompt_*.txt`
  - 黒田：後ろへ流した白髪まじり、短く整えたひげ、べっ甲の老眼鏡を胸ポケットに、白いリネンのポケットチーフ
  - 森：丸く大きな目、ふわっとした黒髪と頭頂の寝ぐせ、少し大きめの白シャツ、照れた小さな笑み
  - ミナミ：ゆるいウェーブの黒髪、控えめなアイライン、赤い唇（＝差し色の赤）、金の小さなフープピアス、黒のニット
- GPT Image 2、9:16、2k、medium、計12枚、見積もり24クレジット。実寸 1520×2688
- 一覧：`media/contact_test.jpg`（番号1〜4 黒田、5〜8 森、9〜12 ミナミ）。各JPGは共有用の縮小版（横1080）。元のPNGはHiggsfieldに残っている（ジョブID）
| 番号 | ジョブID |
|---|---|
| 1 | f97fdff4-61fa-4a51-b385-682165e63cff |
| 2 | 80e261a9-c476-4cf1-9fbe-8325d06dae7b |
| 3 | dc881494-745f-4451-b744-df00a13f4c74 |
| 4 | f2cee401-c492-4efe-91f7-057c84a2806b |
| 5 | 74317cf9-16f2-4796-a846-6adfb983540d |
| 6 | 4e3ca80a-80ba-438d-966d-83d7abf28e4a |
| 7 | f446d216-5e17-4f38-bac6-96f4d3075237 |
| 8 | d6b4a754-b1f7-4eb1-9b49-30d6f7114c05 |
| 9 | eece5939-ac38-4be2-b1f6-e8f9d667ad85 |
| 10 | 7bf0b9cd-b327-469c-9afe-a47cc3032831 |
| 11 | ad3c9aab-5184-4bee-a581-8de6fd5cb660 |
| 12 | 8be2e778-b9ef-435b-abad-84cf4e97da30 |
