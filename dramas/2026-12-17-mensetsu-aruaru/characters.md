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

## 2026-12-17 顔の基準（本人が選んだ）
| 人物 | 番号 | ジョブID | ファイル |
|---|---|---|---|
| 黒田 | 4 | f2cee401-c492-4efe-91f7-057c84a2806b | `media/kuroda_face_01_master.jpg` |
| 森 | 5 | 74317cf9-16f2-4796-a846-6adfb983540d | `media/mori_face_01_master.jpg` |
| ミナミ | 11 | ad3c9aab-5184-4bee-a581-8de6fd5cb660 | `media/minami_face_01_master.jpg` |
派生はすべてこのジョブIDの元画像を参照する（編集した画像を次の参照にしない）。

## 次：人物シート（案。生成前に了承をもらう）
- GPT Image 2、16:9、2k、medium、顔の基準を参照、1人2枚。見積もり：1人4クレジット、3人で12クレジット

### 黒田
```text
Use the attached portrait as the IDENTITY reference for the same fictional adult: preserve facial proportions, eye shape, nose width, lip outline, complexion, hairline and all distinctive marks exactly. Create a photorealistic character reference sheet, 16:9, on a plain light grey seamless studio background. Top row, five panels of the same person: full-body front view, full-body left profile, full-body back view, head-and-shoulders close-up straight-on, and a three-quarter head-and-shoulders close-up. Full-body panels look like an 85mm lens at f/8, close-ups like a 100mm lens at f/5.6, all at eye level with identical white balance. One large softbox from the front-left, soft natural shadows. Bottom row, seven small labelled swatch boxes in a simple sans-serif font: HAIR, JACKET, TIE, ACCESSORY, SKIN TEXTURE, EYE COLOUR, COLOUR PALETTE. Outfit: a tailored charcoal three-piece wool flannel suit with matching trousers, a crisp white shirt, a dark navy knit tie, a folded white linen pocket square, tortoiseshell reading glasses tucked into the breast pocket, and dark brown leather oxford shoes. Neutral standing pose, arms relaxed, calm expression. Realistic irregular pores and natural skin texture, no beauty filter, no waxy smoothing, no extra people, no logos, no other text.
```

### 森
```text
Use the attached portrait as the IDENTITY reference for the same fictional adult: preserve facial proportions, eye shape, nose width, lip outline, complexion, hairline and all distinctive marks exactly. Create a photorealistic character reference sheet, 16:9, on a plain light grey seamless studio background. Top row, five panels of the same person: full-body front view, full-body left profile, full-body back view, head-and-shoulders close-up straight-on, and a three-quarter head-and-shoulders close-up. Full-body panels look like an 85mm lens at f/8, close-ups like a 100mm lens at f/5.6, all at eye level with identical white balance. One large softbox from the front-left, soft natural shadows. Bottom row, seven small labelled swatch boxes in a simple sans-serif font: HAIR, SHIRT, LANYARD, ACCESSORY, SKIN TEXTURE, EYE COLOUR, COLOUR PALETTE. Outfit: a slightly oversized white cotton oxford shirt with the sleeves rolled to the forearm, a navy lanyard with a plain blank ID card with no text, navy cotton chino trousers and plain white leather sneakers. Neutral standing pose, arms relaxed, calm expression. Realistic irregular pores and natural skin texture, no beauty filter, no waxy smoothing, no extra people, no logos, no other text.
```

### ミナミ
```text
Use the attached portrait as the IDENTITY reference for the same fictional adult: preserve facial proportions, eye shape, nose width, lip outline, complexion, hairline and all distinctive marks exactly. Create a photorealistic character reference sheet, 16:9, on a plain light grey seamless studio background. Top row, five panels of the same person: full-body front view, full-body left profile, full-body back view, head-and-shoulders close-up straight-on, and a three-quarter head-and-shoulders close-up. Full-body panels look like an 85mm lens at f/8, close-ups like a 100mm lens at f/5.6, all at eye level with identical white balance. One large softbox from the front-left, soft natural shadows. Bottom row, seven small labelled swatch boxes in a simple sans-serif font: HAIR, JACKET, TOP, ACCESSORY, SKIN TEXTURE, EYE COLOUR, COLOUR PALETTE. Outfit: a tailored indigo-dyed denim collarless jacket over a fitted black fine-knit top with a modest scoop neckline, black tailored wide-leg trousers, small plain gold hoop earrings and black pointed low-heel pumps. Neutral standing pose, arms relaxed, calm expression. Realistic irregular pores and natural skin texture, no beauty filter, no waxy smoothing, no extra people, no logos, no other text.
```

## 2026-12-17 人物シート（Higgsfield GPT Image 2、16:9、2k、medium、顔の基準を参照、計6枚・見積もり12クレジット）
| 番号 | 人物 | ジョブID | ファイル |
|---|---|---|---|
| 1 | 黒田 | 4708b39f-4b52-4f95-b2d8-70a101c5353a | `media/sheets/kuroda_sheet_1.jpg` |
| 2 | 黒田 | 076a2fec-eeae-434e-8ef9-f0352b3eb01a | `media/sheets/kuroda_sheet_2.jpg` |
| 3 | 森 | 47820745-38a2-43cc-a015-117b1b60433d | `media/sheets/mori_sheet_3.jpg` |
| 4 | 森 | 8334bac5-a743-4c81-b745-fa49a98867db | `media/sheets/mori_sheet_4.jpg` |
| 5 | ミナミ | a0a02173-68d2-4823-91fe-6bc8e6ae4e1d | `media/sheets/minami_sheet_5.jpg` |
| 6 | ミナミ | 812194e1-9196-4937-b949-79e2483fadde | `media/sheets/minami_sheet_6.jpg` |
実寸 2688×1520。JPGは横1920の共有用。

## 2026-12-17 人物シート v2（よりファッショナブルな服。本人の指示。プロンプトは `media/sheet_prompt_*_v2.txt`）
| 番号 | 人物 | ジョブID | ファイル |
|---|---|---|---|
| 1 | 黒田 | 0200e9bb-1c87-4ef3-8390-830c173db765 | `media/sheets/kuroda_v2_sheet_1.jpg` |
| 2 | 黒田 | 67e98fdd-5232-43c2-ab0b-727022c05795 | `media/sheets/kuroda_v2_sheet_2.jpg` |
| 3 | 森 | 30b3b16b-b502-4381-91f4-e7f603ebdc7b | `media/sheets/mori_v2_sheet_3.jpg` |
| 4 | 森 | 6a2de9dd-3432-469f-b7b8-8c860a273dcc | `media/sheets/mori_v2_sheet_4.jpg` |
| 5 | ミナミ | c2f5189d-7417-492e-9315-4aaa0fcdc9ee | `media/sheets/minami_v2_sheet_5.jpg` |
| 6 | ミナミ | 29e0da5c-74bf-43fe-951d-133aff0db019 | `media/sheets/minami_v2_sheet_6.jpg` |
見積もり12クレジット。

## 決定（2026-12-17、本人）
人物シートは 黒田＝v2の1番（0200e9bb-1c87-4ef3-8390-830c173db765）、森＝v2の4番（6a2de9dd-3432-469f-b7b8-8c860a273dcc）、ミナミ＝v2の5番（c2f5189d-7417-492e-9315-4aaa0fcdc9ee）。動画ではこの3枚を人物の参照にする。

## 2026-12-17 会議室の場所の画像（GPT Image 2、16:9、2k、medium、2枚・見積もり4クレジット。プロンプトは `media/location_prompt_v1.txt`）
| 番号 | ジョブID | ファイル |
|---|---|---|
| 1 | 37875cac-74a8-4245-b4a0-38d5682dc2cd | `media/location/location_1.jpg` |
| 2 | f3a2b989-730f-467e-8944-f05c9f376290 | `media/location/location_2.jpg` |
確認：2枚とも、応募者の椅子が面接官の向かい側ではなく、机の端の横に置かれている。
