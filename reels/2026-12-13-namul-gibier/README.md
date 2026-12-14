# 12/13 こことしげのナムル × うんぱぱのジビエ｜思い出リール（27秒・縦 1080x1920）

- 作り方：video-shotcraft のレシピ（Remotion）。2026-12-07 Jeep リール v3 の部品を暖色に作り替えて使用
- 書き出し：`npm install` → `npx remotion render src/index.ts Reel out/namul-gibier-1213.mp4 --browser-executable=<chrome-headless-shell>`
  - BGMなし版：`--props='{"bgm":false}'`
- 素材（git には入れない）：`public/photos/*.jpg`（12枚、1440x1920 に向きを直して縮小）、`public/clips/party1.mp4` `party2.mp4`
- 名前・料理名は `src/Main.tsx` の上の方（NAMUL_BY / GIBIER_BY / NAMUL_DISHES）を書き換える

## 構成（BGM House Vibez 122BPM を 60.0秒から。ドロップ＝91f、1拍＝14.75f）
| 秒 | 中身 | レシピ |
|---|---|---|
| 0–3.0 | 「12.13」の字形の窓から長テーブル → 膨らんで全画面 | opening/text-as-mask |
| 3.0–5.0 | ナムル × ジビエ（1文字ずつ叩きつけ）＋衝撃の揺れ① | slam-entrance / crash-zoom-punch |
| 5.0–6.0 | 01 NAMUL こことしげのナムル | 章扉 |
| 6.0–9.9 | キムチ／にんじん／赤かぶ／パクチー春雨（拍ごと） | beat-cut＋scan-bracket-sweep＋テロップ |
| 9.9–11.9 | 4枚のカードが加速しながら配られ止まる | ui-entrance/deck-deal-flyin（平面版） |
| 11.9 | ナムル→ジビエ | transition/tear-streak（glitch-displace） |
| 11.9–17.8 | 02 GIBIER → うんぱぱ名札 → 仕込み → 大鍋「デカッ!!」（揺れ②）→ 切り分け → 炭火焼き → 塩胡椒で | crash-zoom-punch / scan-bracket |
| 17.8–22.6 | パーティ動画「いただきます」→ 乾杯の瞬間で一時停止「カンパイ!」 | rhythm/speed-ramp-freeze |
| 22.6–27.3 | 料理カードが四方から集まって「ごちそうさまでした 2026.12.13」 | outro/outro-group-photo-launch（簡略版） |

## ルールから外したところ
- aesthetic-rules R4：画面全体の衝撃は3か所（ドロップ・大鍋・乾杯の停止）だが、大鍋と乾杯の間は13拍（16拍未満）。停止の合図（白い閃光3f）を残すため
- 料理名「赤かぶ」「パクチー春雨」は写真からの推定
