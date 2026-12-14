# 3Dアニメ テイストキット「ミニチュア人形リアリズム」

元ネタ：cellimure_korea（韓国コスメCellimure、AIコンテンツ、いいね67.6万）
※ 特定ブランド（Cellimure）の商品・ロゴ・キャラクターそのものはコピーしない。テイストの型だけを移植する。

## テイストの正体
実写でもアニメでもない「精巧なミニチュア人形が実在の場所で動く」質感。
可愛さと不気味さの間にある違和感がスクロールを止める。

## キャラクター
- 頭が大きく体が小さい人形プロポーション（約4〜5頭身）。顔は丸く、頬が張り、唇が厚く赤い。
- 肌は陶器／粘土のようなマットな質感。毛穴ではなく、彫刻のようなシワの溝で老いを表現する。
- 髪は一本一本ではなく、彫刻のように束で固まった造形（係員の渦巻き髪が典型）。
- 目は小さく、まぶたが重い。表情は大げさにせず、口元と眉のわずかな動きで感情を見せる。
- 手は大きく指が太い。人形らしい関節の硬さがある。

## 質感・光・カメラ
- 背景は実写寄りのリアルな空間（空港の大きな窓、夕方の逆光）。人物だけ人形、という落差が核。
- 温かい夕景の光、浅い被写界深度、背景は大きくボケる。
- カメラはゆっくり寄る／固定に近い。手ブレなし。映画的な35mm感。
- 商品カットは極端なクローズアップ。ラベル文字まで読める解像感、液体の雫・クリームの質感を主役にする。

## 物語の型（約19秒）
1. フック（0〜2秒）：パスポート写真の美しい顔と、実物の老けた顔のギャップを一画面で見せる。説明なしで「何が起きてる？」を作る。
2. 困りごと（2〜5秒）：本人が困った顔でバッグを開ける。言葉なし、表情と動作だけ。
3. 商品登場（5〜10秒）：美容液のドロッパー、雫のクローズアップ。使用場面がクライマックス（Mayaデータの商品使用場面1.4倍と一致）。
4. 変化（10〜19秒）：顔に塗る→肌が艶めき、シワが薄れる過程を顔の超クローズアップで見せる。ビフォーアフターを言葉でなく質感の変化で語る。

> 登録済みキャラ（Higgsfield Element ID つき）は `characters.md` を参照。

## スタイルロック（生成プロンプト用・英語）
```
miniature doll-like 3D character with a large round head and small body, sculpted clay-and-porcelain skin texture, carved wrinkle grooves, thick red lips, heavy eyelids, hair sculpted in solid carved strands, oversized hands with thick fingers, photorealistic miniature diorama, real-world location background with warm sunset window light, shallow depth of field, cinematic 35mm lens, slow push-in camera, vertical 9:16, no text, no logos, no watermark
```

## ネガティブ（避けるもの）
```
photorealistic human, anime, cartoon flat shading, glossy plastic toy, perfect smooth skin, large sparkling eyes, fast camera movement, handheld shake
```

## 857への転用
- 美容・コスメ・講座の「変化」を扱う題材と相性が最良。老い・疲れ・悩みを彫刻的シワで誇張し、変化を質感で見せる。
- 産後セラピスト：疲れ切った顔の人形→ケアで艶が戻る、という無言の変化劇。
- 講座ドラマ：主人公の「今の自分」と「なりたい自分」のギャップを1画面で見せるフックに使える。
- 注意：特定ブランド（Cellimure）の商品・ロゴ・キャラクターそのものはコピーしない。テイストの型だけを移植する。

## サンプル（2026-12-14、GPT Image 2 / 9:16 / 2k / high）
- `samples/woman_30s.png`：日本人30代女性。夕景のマンションの窓辺、ボブ髪、ベージュのカーディガン。
- `samples/man_30s.png`：日本人30代男性。夕方の駅ホーム、紺スーツ、革の鞄。

### オシャレ寄りバリエーション（2026-12-14）
「疲れ・シワ」を弱め、服・場所・光をファッション誌寄りにした版。変化劇ではなく、キャラ紹介やブランドの世界観カットに使う。
- `samples/woman_30s_chic.png`：ミニマルなコンクリートのカフェ、クリームのウールコート、低めのまとめ髪、金のフープピアス。
- `samples/man_30s_chic.png`：代官山の並木道、チャコールのコート＋黒タートル、べっ甲の丸メガネ。
- 追加したプロンプト要素：`fashion editorial portrait`、`muted beige/ivory/charcoal palette`、`Kodak Portra 400 film look, gentle highlight bloom, fine grain`、`50mm lens, magazine cover composition`、表情は `quiet confident half-smile`。
