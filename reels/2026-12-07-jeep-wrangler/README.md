# Jeep ラングラー アンリミテッド サハラ｜お店のリール（15秒）

- 作り方：video-shotcraft（Remotion）＋ waviboy のテイスト
- 書き出し：`npm install` → `npx remotion render src/index.ts JeepReel out/jeep-reel.mp4 --browser-executable=<chrome-headless-shell>`
- 素材（git には入れない）：`public/clips/walk1.mp4`（IMG_5366）、`walk2.mp4`（IMG_5367）、`public/photos/*.jpg`（6枚）
- 店名・価格は `src/JeepReel.tsx` の上の方（STORE / PRICE_*）を書き換える

## 構成（BGM cat-walk 129BPM、ドロップ＝1.5秒）
| 秒 | 絵 | 演出 |
|---|---|---|
| 0–1.5 | 暗いグリル（映画の横長 2.39:1） | 光の帯、最後に急速に寄る |
| 1.5–2.4 | 正面の全体 | 黒帯が一気に開く＋衝撃の揺れ＋光のフラッシュ |
| 2.4–5.2 | ヘッドライト → SAHARAのバッジ → ホイール | 拍ごとに切り替え |
| 5.2–8.9 | 横からの回り込み（動画） | 速く→ゆっくり |
| 8.9–11.7 | 後ろ姿 → 赤いテールランプへ急速に寄る | 2回目の衝撃 |
| 11.7–15 | 車名＋支払総額 420.0万円（数字が回って止まる） | ［店舗名］ お問い合わせはDMへ |

## Waviboy の守ったこと
- 画面は冷たい青と黒。暖色はアンバーの1本線とテールランプだけ
- 空と家並みは上下の黒帯と暗い重ねで沈めた。撮影者の影が映る区間は使っていない
- 大きな文字は最後の価格だけ

## v2（2026-12-07）：文字と演出を追加（`src/Fx.tsx`）
| 秒 | 文字 | 演出 |
|---|---|---|
| 1.5 | WRANGLER（1文字ずつ叩きつける） | — |
| 2.4 | 丸目のヘッドライト | ヘッドライトから横に光の筋 |
| 3.4 | SAHARA（字間が広がる） | — |
| 4.3 | 4WD 四輪駆動 | ホイールに回る輪 |
| 5.2 / 7.1 | — | 横から叩き込むように切り替え（ぶれ付き） |
| 7.1 | — | 横に流れる速度の線 |
| 8.0 | UNLIMITED 4ドア・5人乗り | — |
| 8.9 | SKY ONE-TOUCH POWER TOP ボタンひとつで開く屋根 | — |
- 書き出し：`out/jeep-reel-v2.mp4`
- 本人の依頼で文字を増やしたため、waviboy の「大きく出す文字は1か所だけ」からは外れる（WRANGLER と 4WD も大きい）

## v3（2026-12-07）：video-shotcraft のレシピで作り直し（`src/Shotcraft.tsx`）
| 秒 | レシピ | 中身 |
|---|---|---|
| 0–1.5 | opening/text-as-mask | 「WRANGLER」（Anton）の文字の形の窓から車が見え、息を吸うように縮んでから L の縦画を中心に46倍へ膨らみ、ドロップで正面が全画面になる |
| 2.4–3.4 | effects/scan-bracket-sweep | ヘッドライトに四隅の括弧が落ち、光の線が3往復する |
| 4.3–5.2 | effects/scan-bracket-sweep | ホイールに同じ括弧と光の線 |
| 5.0–5.4 | transition/tear-streak-transitions（A glitch-displace） | 16本の横の帯がずれて震える中で、ホイール→横の映像へ切り替え（ノイズの音付き） |
- v2 の WRANGLER の叩きつけ、光の筋、回る輪、横から叩き込む切り替えは外した（同じ役目の演出が重なるため）
- 書き出し：`out/jeep-reel-v3.mp4`

## Waviboy 版（2026-12-07、`src/WaviboyCut.tsx`、コンポジション `JeepWaviboy`）
v3 と同じ素材を、waviboy/waviboy.md のルールだけで組み直した比較用。
- 全編 2.39:1 の横長の窓。露出を落とした冷たい青。暖色はテールランプの赤だけ
- 揺れ・フラッシュ・文字アニメなし。スロー（0.5〜0.7倍）と、拍に合わせた素の切り替え5カット
- ハレーション（明るい所が赤くにじむ）、霞、粒子、フィルムのわずかな揺れ
- 字幕は明朝（Noto Serif JP）の小さな2段。大きく出す文字は最後の価格だけ
- BGM：g-eazy-nba-type（6秒目から）。静かに始まり、9秒目のテールランプで拍が入る
- 書き出し：`npx remotion render src/index.ts JeepWaviboy out/jeep-reel-waviboy.mp4 ...`
