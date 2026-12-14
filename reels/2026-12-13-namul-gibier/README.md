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

## v2（2026-12-14）：テロップを英語に＋音楽に合わせた演出
- テロップは全部英語（Anton）。名前は KOKOTOSHIGE / UNPAPA（ローマ字は推定。`src/Main.tsx` の NAMUL_BY / GIBIER_BY で変える）
- librosa で実測：キックは整数拍に ±1f、ハイハットは裏拍、32拍目から次のフレーズ
- 拍に合わせたもの（すべて文字・括弧・カードの層。画面全体の衝撃は3か所のまま）
  - ブレイク中：-4拍で「2026 · SUN」、-2拍で英語の副題、-1拍で吸い込み、ドロップで全画面
  - タイトル：NAMUL（0拍）→ ×（1拍）→ GIBIER（2拍）→ 名前（3拍）
  - 章扉：番号＝頭の拍、単語＝次の拍、BY ○○＝裏拍。番号の中身が裏拍のハイハットでまたたく
  - 料理・ジビエのカット：頭の拍で寄って帯、2拍目で番号札が跳ねる。括弧の光は1拍で1往復
  - カード配り：15・16・16.5・16.75拍に着地（1→½→¼拍と詰まる）、各着地にクリック音
  - 大鍋：24拍目で少し引いて溜め、25拍目のキックで寄って「HUGE!!」
  - LET'S（32拍＝新フレーズ）/ EAT!（33拍）、37拍で一時停止「CHEERS!」、38拍で日付。止まっている間も四隅が拍で脈打つ
  - 終わり：カードが 8分音符で着地、THANKS（42拍）FOR THE（43拍）FEAST（44拍）
  - 右上の拍メーター：4つの四角が拍ごとに点き、小節番号（BAR 01〜）が進む

## v4 — Elegant edit
- Whole reel restyled elegant: Cormorant Garamond italic + gold rules/frames, soft sepia grade, blur dissolves instead of tear cuts.
- Names: **Koko & Shige** (Namul) × **Unpapa** (Gibier = wild boar). Paella pan keeps the **HUGE!!** punch (the only full-frame impact).
- New elegant end card: "Thank you for the lovely meals. / Hope to see you soon !" inside a hand-drawn gold frame.
- Length ≈ 31s (58 beats after the drop). Outputs: `out/namul-gibier-1213-v4-{hq,nobgm,insta}.mp4`.

## v5 — v2 look, slower & brighter music (current)
- Back to the v2 punchy style (Anton captions, beat meter, tear cut, HUGE!! / CHEERS! freeze).
- BGM replaced with `public/audio/bright-a.mp3` — ElevenLabs Music generated instrumental, bright acoustic pop, ~96 BPM (was House Vibez ~122 BPM). Beat grid: first kick at 10.00s → frame 91, BEAT = 18.747f (librosa-measured).
- Names fixed: KOKO & SHIGE / UNPAPA; gibier labelled WILD BOAR.
- Elegant gold end card (`src/EndCard.tsx`): "Thank you for the lovely meals. / Hope to see you soon !".
- Length ≈ 37s. Outputs: `out/namul-gibier-1213-v5-{hq,nobgm,insta}.mp4`.
