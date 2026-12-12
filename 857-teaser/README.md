# 857「墨児武蔵之助」ティザー（浮世絵版 × 実写版）

同じ物語を描いた 2 本（`public/clips/ukiyo.mp4` 浮世絵版 24.4s／`public/clips/live.mp4` 実写版 18.8s）を、
映画の告知ティザーとして 1 本に再編集したもの。video-shotcraft スキル（自主自由創作モード）で制作。

- 本編: `857-musashinosuke-teaser.mp4`（1080×1920 / 30fps / 36s / -14 LUFS）
- スコアなし版（素材の効果音のみ）: `nobgm/857-musashinosuke-teaser-nobgm.mp4`

## 構成（30fps のフレーム番号）

| フレーム | 内容 | 使ったカード |
|---|---|---|
| 0–27 | 速剪フック：実写の竜→浮世絵の竜の口→実写の斬撃（各 9f） | trailer-grammar-moves / trailer-bumper |
| 27–33 | 黒場の静寂（音も無音） | 同上 |
| 33–93 | 857 STUDIO presents | blur-slide |
| 93–207 | 浮世絵で導入「それは、一枚の浮世絵から始まった。」 | — |
| 207–260 | 浮世絵から墨が滲んで実写へ「その絵は、／現実になった。」 | print-texture-transitions / ink-bleed-reveal |
| 260–425 | 実写の町人・寺の竜、浮世絵の炎⇄実写の炎上（対句カット） | — |
| 425–490 | 黒場カード「ひとりの忍が、立ち上がる。」 | paper-title-card 系 |
| 490–588 | 主人公：浮世絵→実写のマッチカット（題字の短冊入り） | — |
| 588–798 | 太鼓の拍（15f）に乗せた浮世絵/実写の交互モンタージュ、竜の口へクラッシュズーム | beat-cut / crash-zoom-punch |
| 798–818 | 白閃→黒場の静寂 | — |
| 818–908 | 題字「浮世忍 墨児武蔵之助 MUSASHINOSUKE」＋朱の角印 | type-assembly 系 |
| 908–1080 | 浮世絵エンドカード→墨滲みで実写エンドカード→「近日公開 COMING SOON」 | ink-bleed-reveal |

画面全体への衝撃（速剪フック・クラッシュズーム・白閃）は 3 箇所まで（aesthetic-rules R4）。
墨滲み転場は 2 回まで（カードの上限）。

## 音

`scripts/make-score.py` で全部ここで合成（太鼓・締太鼓・ブラーム・ドローン・ライザー・鐘・墨の膨らみ）。
第三者の音源なし。素材動画の効果音（咆哮・炎など）はショットごとに音量を調整して残している。

## 作り直し

```bash
npm install
python3 scripts/make-score.py          # src/edl.json の audio からスコアを作る
npx remotion render src/index.ts Teaser out/main.mp4
npx remotion render src/index.ts Teaser out/main-nobgm.mp4 --props='{"bgm":false}'
./scripts/finalize.sh                  # -14 LUFS に整えて納品ファイルを書き出す
```

カットの差し替えや尺の調整は `src/edl.json` だけで行える（segments = 映像、texts = 文字、audio = 太鼓などの位置）。
