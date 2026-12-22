# creative-skills

Claude Creative Skill Library Vol.3 から取り込んだスキル4件（Motion Design は導入済みのため対象外）。
各フォルダの中身は配布 zip のまま無改変で取り込んでいる（macOS のメタデータ `__MACOSX/` と Python のキャッシュ `__pycache__/*.pyc` のみ除外）。

> **使い方の注意:** 各スキルの `.claude/` はそのフォルダ内にあるため、リポジトリのルートで Claude Code を開いてもコマンドは読み込まれない。
> 各フォルダ（例: `creative-skills/commercial-pipeline/`）を **単独のプロジェクトとして Claude Code で開いて** 使う（各スキルの CLAUDE.md / README の推奨どおり）。

## 一覧

| スキル | フォルダ | コマンド | 定義ファイル | 用途 | 必要条件 | 出典 Notion ページ |
|---|---|---|---|---|---|---|
| Animated Short Films | `animated-short-film/` | `/animated-short-film <アイデア>` | `.claude/commands/animate.md` → `.claude/skills/animated-short-film/SKILL.md` | 1文のアイデアから絵画調のシネマティック短編を作る。ストーリー、キャラ・ロケ・小物シートの画像プロンプト、タイムスタンプ付きのマスター動画プロンプト（スタイルロック付き） | 画像生成ツール（Nano Banana / GPT Image / Midjourney / Firefly 等）と、複数の参照画像を受け付ける動画モデル（Seedance / Kling 等）。スキル自体は生成しない | （未記入：URL を追記） |
| Fashion Campaign Director | `fashion-campaign-director/` | `/campaign <ブリーフ>` | `.claude/commands/campaign.md` → `.claude/skills/fashion-campaign-director/SKILL.md` | ロケーション・モデル・雰囲気の短いブリーフから、エディトリアルキャンペーン一式（コンセプト、スタイリング、ビジュアルシステム、ヒーロー1枚＋サポート2〜3枚の画像プロンプト）を作る。成果物は `campaigns/<名前>/campaign.md` に保存 | 任意の画像生成ツール（推奨: Nano Banana 2.1、安価な選択肢: GPT Image 2.5、他に Midjourney / Flux / Imagen）。MCP・API・アカウント不要 | （未記入：URL を追記） |
| Commercial Pipeline | `commercial-pipeline/` | `/commercial-pipeline` | `.claude/skills/commercial-pipeline/SKILL.md`（スキル名 `commercial-pipeline` がそのままコマンドになる。コマンドファイルはない） | 30秒のAI CMを3段階で作る：①参照アセットの画像プロンプト ②参照を組み立てる長尺の動画プロンプト ③失敗した生成の診断と修正 | 動画は **Seedance 2.5**（30秒、16:9 が既定）。画像生成ツールはユーザー指定、指定がなければ Nano Banana Pro。インストール不要 | （未記入：URL を追記） |
| 3D Animated Videos | `animation/` | `/3d-animation`（または「let's make a video」と話しかける） | `.claude/skills/3d-animation/SKILL.md`（スキル名 `3d-animation` がそのままコマンドになる。コマンドファイルはない） | ナレーション付き3Dアニメの「通説を覆す」系ショート（約30秒、9:16）。台本、シーン計画、アセットとシーンのプロンプト、ローカルでのナレーション生成と最終編集（ズームイン・画面揺れ） | 参照画像を受け付ける画像・動画モデル（Seedream と Gemini Omni の組み合わせで実績あり。Veo / Kling 等も可）。ローカルツール：`ffmpeg`、`ffprobe`、`python3`、`edge-tts`（`pip3 install edge-tts`） | （未記入：URL を追記） |

## 同梱スクリプト（`animation/.claude/skills/3d-animation/scripts/`）

| ファイル | 内容 | 外部通信 | 認証情報 | 書き込み先 |
|---|---|---|---|---|
| `assemble.sh` | ffmpeg でクリップの連結、ズームと揺れ、ナレーションとSFXのミックス、ラウドネス正規化を行い `final.mp4` を出力 | なし | なし | 指定したプロジェクトフォルダ内だけ（作業用の `.assemble_work/` は終了時に削除） |
| `edit.py` | ズームと揺れの ffmpeg フィルタ式を作る（または ffmpeg を直接実行） | なし | なし | `--out` で指定したファイル |
| `voice.py` | edge-tts でナレーションの mp3 と単語タイムスタンプ（`words.json`）を生成 | **あり**：edge-tts は Microsoft の音声合成サービスに接続する（APIキー不要） | なし | `--out` で指定したファイルとその隣の `words.json` |

## サンプル

`animation/projects/trojan-horse/` は同梱の作例（pack.md、script.txt、edit_map.json）。配布物にある空の `sheets/`、`clips/`、`voice/` フォルダは、git が空フォルダを扱わないため、リポジトリには含まれない（スキル実行時に作られる）。
