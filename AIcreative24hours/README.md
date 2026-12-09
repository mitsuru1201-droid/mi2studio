# AIcreative24hours（週間アニメーション動画スキル）

ニッチを1つ渡すと、7本の縦型アニメーション動画（日本語ナレーション＋日本語字幕、9:16）を
「題材→台本→カレンダー→サンプル1本→承認キュー」まで作ります。**投稿は自動で行いません。**

スキル本体（マスタープロンプト）は [`SKILL.md`](SKILL.md)。

## 今週（ニッチA：AI映像制作 / @857studio_jp）の成果物

| ファイル | 中身 |
|---|---|
| [`calendar.md`](calendar.md) | 2026-12-14（月）〜12-20（日）の7本の並び |
| [`scripts/`](scripts/) | 台本7本（タイトル／フック／ナレーション／字幕の文節区切り／画面指示／尺／CTA／素材指定） |
| [`sample.mp4`](sample.mp4) | 1本目のサンプル v2（1080×1920、37.6秒、30fps、H.264＋AAC、ナレーション・効果音あり、音楽なし） |
| [`queue.md`](queue.md) | 承認キュー（状態は `queue.json`） |
| [`content/week_2026-12-14.json`](content/week_2026-12-14.json) | 7本の台本データ（ここを直して `make_week.py` を再実行） |

## ナレーション（音声合成）

- **方法**：**Fish Audio**（MCP の `text_to_speech`）、モデル **`s3-pro`**、`language: ja`
- **声**：**「信ボイスver1.0」**（voice id `92c556e1a13e4ac7add3d1a8665c3cb8`、落ち着いた男性の声）、速度 **1.08**
  - 比較用に聞いた3声は [`voice_previews/`](voice_previews/)（A 信ボイス／B 士道／C 落ち着いた女性）。B・C に替える場合は voice id を差し替えて9文を作り直すだけです
- **作り方**：1文ずつ生成して `hf/assets/voice/v01〜v09.mp3`。1文ずつにすることで、句読点の間（ま）と抑揚が文ごとに自然に入り、配置も文単位で調整できます
- **料金**：1バイト＝1クレジット。1本目の9文で約770クレジット（無料枠、残り 4,244）。1回の上限は500バイト
- ダウンロード元 `platform.r2.fish.audio` を環境の通信許可に追加しています
- 旧方式（ローカル Kokoro-82M／jf_alpha、`tools/ja_tts.py`）は、外部サービスが使えないときの予備として残しています

## 映像素材

- **静止画**：Higgsfield `gpt_image_2_6`（9:16、2k、高品質）。857 のルック（ティールの影＋アンバーのハイライト、ハレーション）で、店でスマホを構える手元・美容室の手元・料理の取り分け・士業の相談・置き撮りのマグ・撮影中の手元の6枚
- **動き**：静止画を始点に **MiniMax H3**（5秒、9:16、2K）で5本。`ffmpeg` で 1080×1920・30fps・無音に整えて `hf/assets/clips/c1〜c6.mp4`
- **料金**：Higgsfield 合計 82 クレジット（静止画と動画、作り直しを含む）
- 実在の人物・店舗・ロゴ・他人の映像は使っていません（すべて新規生成）
- **効果音**：`ffmpeg` の lavfi で自作合成（`hf/assets/sfx/`：whoosh／impact／tick／shutter／chime）。権利の問題なし
- **音楽**：入れていません

## HyperFrames との接続

- 導入：`npx skills add heygen-com/hyperframes`（リポジトリの `.claude/skills/hyperframes*` に入っています）。CLI は 0.10.25。
- 実行は `node <repo>/.claude/skills/hyperframes/scripts/plugin-cli.mjs <command>`（以下 `HF`）。
- 動画プロジェクトは [`hf/`](hf/)。`index.html`（1080×1920 のルート構成）は `tools/build_day1.py` が生成します。
- 構成の中身：
  - 実写風カットの上に、場面ごとのテロップ層（ファインダー枠と REC、文字の中に映像が見える「使用場面」、データ HUD とカウントアップ、✕スタンプ、CASE カット、進行バー、REC タイマー、CTA ボタン）
  - トランジション：クラッシュズーム＋白フラッシュ、文字マスクの拡大抜け、白コマカット
  - 字幕：声の間（`silencedetect`）に合わせて切り替え、意味の切れ目で区切り（1枚11字以内）、強調語はアンバー
- チェック：`HF check` → ok: true（lint エラー0、レイアウトエラー0）。`HF snapshot` で全場面を目視し、豆腐（□）・はみ出し・文字の重なりがないことを確認済み。
- フォントは HyperFrames 同梱の **Noto Sans JP**／JetBrains Mono。

1本目の作り直し：

```bash
cd AIcreative24hours
python3 tools/build_day1.py          # 声の配置 VO・字幕 CAPS・映像 VIDS を直してから
cd hf && HF check && HF snapshot --at 1.5,6,14,17,19,26,32 && HF render --quality delivery -o ../sample.mp4
```

2〜7本目を描画するときは、承認後に `build_day1.py` を写し、台本の画面指示どおりに静止画→動画を生成、ナレーションを Fish Audio で作り、`VO`／`CAPS`／`VIDS`／場面レイヤーを差し替えます。

## 承認キューの使い方

```bash
python3 -I tools/queue.py show          # 一覧（queue.md を更新）
python3 -I tools/queue.py approve 1     # ユーザーが「1本目を承認」と言ったときだけ
python3 -I tools/queue.py video 2 day2.mp4   # 承認後に描画した動画を登録
python3 -I tools/queue.py posted 1      # 手動で投稿したあと
python3 -I tools/queue.py filled 6      # 6本目の【】を実測値で埋めたあと
```

- 状態：（要記入 →）未承認 → 承認済み → 投稿済み
- 「✅ 投稿可」は承認済み かつ 描画済みの本だけ。【】が残る台本は承認できません。

## 今週の注意点

- **6本目（自社IPの実績）**：数字が【】のまま（実測値の記入待ち）。実測値以外は入れないでください。
- **3本目（27倍）**：比較の対象（単独運用との比較か）を Mayaデータ原典で確認してから承認してください。
- 1本目は「投稿データ（Mayaデータ）」を出典ラベルとして画面に出しています。
- 音楽は入っていません（権利のある音源を使う場合は投稿時に別途）。

## ツール一覧

| ファイル | 役割 |
|---|---|
| `tools/ja_tts.py` | 予備の日本語ナレーション合成（ローカル Kokoro jf_alpha＋pyopenjtalk 読み） |
| `tools/bunsetsu.py` | 字幕用の文節区切り（`make_week.py` が読点で分けてから均等に詰める） |
| `tools/make_week.py` | 台本データ → scripts/・calendar.md・queue |
| `tools/build_day1.py` | 1本目の HyperFrames 構成（hf/index.html）を生成 |
| `tools/queue.py` | 承認キュー |
