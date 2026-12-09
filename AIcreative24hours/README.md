# AIcreative24hours（週間アニメーション動画スキル）

ニッチを1つ渡すと、7本の縦型アニメーション動画（日本語ナレーション＋日本語字幕、9:16）を
「題材→台本→カレンダー→サンプル1本→承認キュー」まで作ります。**投稿は自動で行いません。**

スキル本体（マスタープロンプト）は [`SKILL.md`](SKILL.md)。

## 今週（ニッチA：AI映像制作 / @857studio_jp）の成果物

| ファイル | 中身 |
|---|---|
| [`calendar.md`](calendar.md) | 2026-12-14（月）〜12-20（日）の7本の並び |
| [`scripts/`](scripts/) | 台本7本（タイトル／フック／ナレーション／字幕の文節区切り／画面指示／尺／CTA／素材指定） |
| [`sample.mp4`](sample.mp4) | 1本目のサンプル（1080×1920、47.3秒、H.264＋AAC、ナレーションあり） |
| [`queue.md`](queue.md) | 承認キュー（状態は `queue.json`） |
| [`content/week_2026-12-14.json`](content/week_2026-12-14.json) | 7本の台本データ（ここを直して `make_week.py` を再実行） |

## ナレーション（音声合成）

- **方法**：ローカルの **Kokoro-82M**（HyperFrames の `tts` が使うモデル、kokoro-onnx で実行）
- **声**：**`jf_alpha`**（Kokoro の日本語女性音声）、速度 1.0
- **日本語の読み**：Kokoro 標準の espeak 日本語読みは漢字を「Chinese letter」と読んでしまうため、
  `tools/ja_tts.py` で **pyopenjtalk（辞書つき）で読みを出し、misaki の日本語表で音素化**してから Kokoro に渡しています。
  小数（1.4倍）は「いってんよんばい」と読むよう前処理しています。
- **確認できたこと**：全行の読み（音素列）を目で確認し、誤読なし。動画の音声は平均 −20.2 dB / 最大 −4.5 dB。
- **確認できていないこと**：この環境から音声認識モデルを取得できず、**聞き取りの機械チェックはしていません**。`sample.mp4` を一度耳で確認してください。
- 外部サービス（ElevenLabs など）は使っていません。料金は発生していません。

セットアップ：

```bash
pip install kokoro-onnx soundfile pyopenjtalk-plus misaki jaconv mojimoji
# モデルは HyperFrames の tts を一度実行すると ~/.cache/hyperframes/tts/ に入る
node ../.claude/skills/hyperframes/scripts/plugin-cli.mjs tts "テスト" --voice jf_alpha -o /tmp/t.wav
```

## HyperFrames との接続

- 導入：`npx skills add heygen-com/hyperframes`（リポジトリの `.claude/skills/hyperframes*` に入っています）。CLI は 0.10.25。
- 実行は `node <repo>/.claude/skills/hyperframes/scripts/plugin-cli.mjs <command>`（以下 `HF`）。
- 動画プロジェクトは [`hf/`](hf/)（`index.html` が 1080×1920 のルート構成、`assets/voice/` にナレーション）。
- 9:16 のテスト描画：`hf/` で `HF check`（ok: true、エラー0）→ `HF snapshot` → `HF render --quality delivery -o ../sample.mp4` が通っています。
- フォントは HyperFrames 同梱の **Noto Sans JP**（日本語グリフはレンダラーが取得・キャッシュ）。スナップショットで豆腐（□）・文字化けがないことを目視確認済み。

1本目の作り直し：

```bash
cd AIcreative24hours
python3 -I tools/ja_tts.py <(python3 -c "import json;print(json.dumps([{'id':l['id'],'text':l['text'].replace('/','')} for l in json.load(open('hf/day1_lines.json'))],ensure_ascii=False))") hf/assets/voice
python3 tools/build_day1.py
cd hf && HF check && HF render --quality delivery -o ../sample.mp4
```

2〜7本目を描画するときは、承認後に `build_day1.py` を写して `SC`（シーンの中身）と行データを台本の画面指示どおりに差し替えます。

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
| `tools/ja_tts.py` | 日本語ナレーション合成（Kokoro jf_alpha＋pyopenjtalk 読み） |
| `tools/bunsetsu.py` | 字幕用の文節区切り |
| `tools/make_week.py` | 台本データ → scripts/・calendar.md・queue |
| `tools/build_day1.py` | 1本目の HyperFrames 構成（hf/index.html）を生成 |
| `tools/queue.py` | 承認キュー |
