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
