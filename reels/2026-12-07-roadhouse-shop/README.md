# roadhouse｜お店紹介リール（28秒）

- 作り方：video-shotcraft（Remotion）＋ waviboy。Jeep のリールと同じシリーズの形（黒帯、章番号、BGM cat-walk）
- 書き出し：`npm install` → `npx remotion render src/index.ts ShopReel out/shop-reel.mp4 --browser-executable=<chrome-headless-shell>`
- 素材（git には入れない）：`public/clips/shop.mp4`（IMG_4614）、`public/photos/*.jpg`（13枚）
- 住所・営業時間は `src/ShopReel.tsx` 上の ADDRESS / HOURS を書き換える

## 構成（ドロップ＝1.5秒）
| 秒 | 絵 | レシピ |
|---|---|---|
| 0–1.5 | ROADHOUSE の文字の窓から店 | opening/text-as-mask |
| 1.5–3.4 | 店の正面＋「SUV & TRUCK CUSTOM SHOP」 | 衝撃の揺れ、フラッシュ |
| 3.4–5.2 | ホイールの棚（動画）＋「WHEEL & TIRE」 | — |
| 5.2–8.0 | パーツ4マス（フェンダー、給油口、ステップ、ルーフラック） | rhythm/quad-split-parallel-scenes |
| 8.0–9.9 | カスタムしたデリカの正面＋「KADDIS」 | camera/crash-zoom-punch、effects/scan-bracket-sweep |
| 9.9 | 展示車の列へ | transition/tear-streak-transitions |
| 9.9–14.5 | 展示車の列（動画→写真）＋「DELICA」 | light-play-moves（光の帯） |
| 14.5–16.4 | はしご → 窓のステッカーへ急に寄る | camera/crash-zoom-punch |
| 16.4–19.1 | 側面の KADDIS ＋輪郭の字が点く | typography/outline-word-fill |
| 19.1–23.3 | ポスター、逆光の展示車 | — |
| 23.3–28 | ROADHOUSE ／ お問い合わせはDMへ ／ ［住所］［営業時間］ | — |
