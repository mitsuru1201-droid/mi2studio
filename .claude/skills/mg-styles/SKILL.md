---
name: mg-styles
description: 15種類のモーショングラフィック（MG）の型から1つを選び、コードだけで10秒の動画を作る。各型に完成見本のソース、そのまま使えるプロンプト、採点基準（rubric）がある。扁平ベクター、線画、アイソメトリック、3D、手描き線ゆれ、コラージュ、液体、形状モーフ、バウハウス、シンセウェーブ、オーロラ／ガラス、バラエティ番組風テロップ（花字・9:16）、ステッカー解説、ピクセル、サイバーパンクHUD。提案動画・PVの文字やグラフが動く演出、SNS向けの派手なテロップの型を探すときに使う。
argument-hint: "[型の名前か番号] [内容・ブランド名・尺・縦横]"
---

# mg-styles（15 Motion Design Styles）

出どころは Vincentwei1021/mg-styles-15（MIT）。詳しくは `VENDOR.md`。原文は `README.md`（英語）と `README.zh-CN.md`。

## いつ使うか（ほかのスキルとの使い分け）
- 文字・グラフ・図形が動く10秒前後のMG、提案動画／PVの一場面 → **これ**
- 8〜20秒・4Kの高級感あるロゴ／プロダクトアニメ → motion-design
- 字幕つきで長い・実写や素材をつなぐ → hyperframes（＋hyperframes-registry）
- 1本まるごと手描き風のアニメ → animate

## 手順
1. 型を選ぶ。下の表から最大3案を出して1つを推す。見本は https://vincentwei1021.github.io/mg-styles-15/ （ブラウザで見られる人向け）。
2. `prompts/<番号>-<名前>.md` の「提示词」ブロックを読む。変えてよいのは `Creative seed`（話・ブランド名・コピー・色）と `Output`（尺・縦横）だけ。`Signature features` は型の芯なので消さない。
3. 作業フォルダはリポジトリの外かプロジェクト用フォルダに作る（このスキルのフォルダの中に作らない）。描画は `harness/render.mjs` を使う（下記）。音は `lib/audio`（mgaudio）を使えるが、音源サンプルは同梱していない（`VENDOR.md` の取り方を見る）。
4. 完成したら `rubric.md` で別の目（サブエージェントなど）に採点させ、直してもう1回。原作は2回まわしている。
5. 検品は qc-skill（完成MP4）＋ ffmpeg-skill の `look.py` の静止画を目で見る。

| # | 型 | 向くもの |
|---|---|---|
| 01 | Flat Vector（扁平ベクター） | サービス紹介、アイコン的な説明 |
| 02 | Line Art（線画） | 上品なブランド、1本の線でつなぐ |
| 03 | Isometric 2.5D | 街・仕組み・業務フローの図解 |
| 04 | 3D Render（C4D風） | 柔らかい3Dロゴ。**Blender必須** |
| 05 | Cel Boil（手描き線ゆれ） | 手作り感、温かい告知 |
| 06 | Collage（切り貼り） | 雑誌風、カルチャー系 |
| 07 | Liquid（液体） | 飲料・コスメ、流れるロゴ |
| 08 | Shape Morph（形状モーフ） | 1つの形が次々変わるロゴ演出 |
| 09 | Bauhaus（幾何） | 拍に合わせた幾何、硬派なブランド |
| 10 | Synthwave／VHS | 80年代・レトロ、夜の雰囲気 |
| 12 | Aurora & Glass | SaaS・アプリのUI風 |
| 18 | Hanazi（バラエティ番組風テロップ） | **9:16の縦型SNS**、ペット・グルメ・日常vlog |
| 19 | Sticker Explainer（太線ステッカー解説） | 科学・知識系の解説 |
| 20 | Pixel Art | ゲーム風、ドット絵 |
| 22 | Cyberpunk HUD | テック・セキュリティ、近未来 |

## 描画スクリプトの準備（この環境）
作業フォルダに `harness/`、`package.json`（と使うなら `lib/audio`、`requirements.txt`）を写してから:

```bash
npm install
export MG_CHROME=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome
export MG_GPU_ARGS="--no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader"
node harness/render.mjs demos/<名前> --stills 1,5,9   # 静止画で確認
node harness/render.mjs demos/<名前>                  # 本番（--noaudio で音なし）
```
- ページは `window.DEMO = {width,height,fps,duration}` と `window.renderAt(t)` を定義し、準備ができたら `window.__ready = true` にする。
- サーバーは作業フォルダ直下を `/` として配信する。`/assets/fonts/...` `/node_modules/...` のように絶対パスで書く。
- Macなど別のPCでは `MG_CHROME` をそのPCのChromeに、`MG_GPU_ARGS` は外してよい。

## 日本語のルール
- フォントは同梱していない（`assets/fonts/README.md` の一覧は中国語・英語のフォント）。日本語は `assets/fonts/` に置いて `@font-face` で読むか、この環境なら `IPAGothic`／`IPAPGothic` を `font-family` に書けば表示できる（2026-12-20に確認）。
- **`document.fonts.load()` で読む指定のフォントが無いと、ページの準備が終わらず描画が止まる**（エラー表示なしで5分待って失敗する）。フォントを置くか、その行を日本語フォントに書き換える。
- 原作のプロンプトの中の中国語のコピー・例文は日本語に置き換える。花字（18）の装飾文字は日本のバラエティ番組のテロップに読み替える。
- 焼き込む文字が字幕扱いのときは subtitle-skill の `generate`（`language: "ja"`）を通す。

## 課金・外部通信
- 外部APIキー・有料サービスは不要。描画は自分のPC内（127.0.0.1）だけで動く。
- 04（3D）だけBlenderが必要。
