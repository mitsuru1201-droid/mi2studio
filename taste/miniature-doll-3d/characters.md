# ミニチュア人形3D キャラクター台帳

4人ともHiggsfieldの Element（参照キャラ）に登録済み。生成プロンプトに `<<<Element ID>>>` を入れると、同じ顔・服で呼び出せる。

| キャラ | 画像 | Higgsfield Element ID | 元の生成ジョブID | 用途 |
|---|---|---|---|---|
| 30代女性（オシャレ）★標準 | `samples/woman_30s_chic.png` | `fe64c1d1-8e74-4a02-9607-aed203be75df` | `5fdf0d3e-4599-4876-9f0b-804c89a43092` | キャラ紹介・世界観カット・アフター |
| 30代男性（オシャレ）★標準 | `samples/man_30s_chic.png` | `986ca924-99f9-49b9-8f1d-cd4c762a3b37` | `7c718bc8-070a-456e-b3c5-a56182e10919` | キャラ紹介・世界観カット・アフター |
| 30代女性（疲れ顔） | `samples/woman_30s.png` | `21929d8b-3ce8-4e85-aa2b-cdd3c6261230` | `a1aff2e9-18d9-4b21-8e40-e453fd9aa310` | 変化劇のビフォー |
| 30代男性（疲れ顔） | `samples/man_30s.png` | `403dc2a4-f1dc-4481-ad52-4416224762fe` | `260d48d0-f0f5-42ea-b4d9-1d6be12e8d37` | 変化劇のビフォー |

## 外見メモ（顔や服を変えないための固定条件）
- **30代女性（オシャレ）**：低いまとめ髪の黒髪、金のフープピアス、クリームのウールコート＋ニットのタートル＋トープのワイドパンツ、レンガ色の唇、落ち着いた微笑み。
- **30代男性（オシャレ）**：サイドパートの短い黒髪、べっ甲の丸メガネ、チャコールのウールコート＋黒タートル＋グレーのプリーツパンツ＋黒ローファー。
- **30代女性（疲れ顔）**：黒のボブ、ベージュのカーディガン＋白ブラウス＋黒パンツ、赤い厚い唇、眉が下がった疲れ顔、目の下のシワ。
- **30代男性（疲れ顔）**：渦を巻くように固まった短い黒髪、ゆるめた紺スーツ＋白シャツ＋紺ネクタイ、革の鞄、眉を寄せた疲れ顔。

## 使える場所
- 画像：GPT Image 2 / 2.6、Nano Banana 2 / Pro、Seedream 4.5 / 5 lite、Cinema Studio Image 2.5
- 動画：Seedance 2.0、Cinema Studio Video 2 / 3、Kling 3.0（Kling は開始画像が別に必要）
- Soul V2 / Soul Cinema では使えない。

## 呼び出し例
```
<<<fe64c1d1-8e74-4a02-9607-aed203be75df>>> sitting at a window seat of a minimalist Tokyo cafe, reading a book, late-afternoon sunlight, Kodak Portra 400 film look, 50mm, vertical 9:16, no text, no logos
```
```
<<<fe64c1d1-8e74-4a02-9607-aed203be75df>>> and <<<986ca924-99f9-49b9-8f1d-cd4c762a3b37>>> walking side by side on a tree-lined Daikanyama street at golden hour, miniature doll diorama, 35mm, slow push-in
```
変化劇：ビフォーに疲れ顔のIDを、アフターにオシャレ版のIDを使う。
