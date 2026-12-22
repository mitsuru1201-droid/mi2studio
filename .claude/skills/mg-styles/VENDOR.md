# mg-styles（mg-styles-15）

15種類のモーショングラフィックの型。各10秒の見本のソース、プロンプト、採点基準、描画スクリプト、音づくりのライブラリ。

## 出どころ
- リポジトリ: https://github.com/Vincentwei1021/mg-styles-15
- コミット: d3b1e16f0a450c3d265ff8d583aabbeff8cc3908（2026-12-14）
- ライセンス: MIT（`LICENSE` を写した。著作権表示を消さない）
- 入れた日: 2026-12-20（「動画制作GitHub 7件の特定・検証・導入提案」で承認）

## 入れた部分
- `prompts/`、`rubric.md`、`template.md`、`harness/`（render.mjs、preview.html）、`package.json`、`requirements.txt`、`README.md`、`README.zh-CN.md`
- `lib/audio/`（mgaudio。`samples/` は `index.json` だけ）
- `demos/` はソースだけ（html、js、mjs、py、json、md、css、txt）。画像・音・3Dメッシュ・`out/` は入れていない
- `assets/fonts/` は `README.md` と `fonts.css` だけ（原作もフォント本体は入れていない）

## 入れていない部分（全体1.2GBのため）
- `videos/`（完成動画421MB）、`docs/`、`site/`、`index.html`、`assets/hdri`、`assets/textures`、作者の支援用画像
- `lib/audio/samples/` の音源（CC0のVCSLサンプル、約56MB・133ファイル）
- `demos/*/assets/` の画像・効果音・メッシュ（約60MB）

見本をそのまま動かす、または mgaudio で音を作るときは、作業フォルダに原作を同じコミットで取り込む:
```bash
git clone --filter=blob:none https://github.com/Vincentwei1021/mg-styles-15 <作業フォルダ>/mg-styles-15
cd <作業フォルダ>/mg-styles-15 && git checkout d3b1e16f0a450c3d265ff8d583aabbeff8cc3908
```

## 書き換え・追加
- 原作の中身は書き換えていない
- 追加したのは `SKILL.md`（日本語の使い方。原作はプロンプト集でSKILL.mdが無い）とこの `VENDOR.md`

## 必要なもの
- Node.js 22.12以上（この環境は22.23）、Chrome／Chromium、ffmpeg
- 音を作るときだけ Python 3.11以上と `requirements.txt` の部品
- 04（3D）だけBlender
- 外への通信・APIキー・課金なし（2026-12-20に確認。コード中の通信先は127.0.0.1／localhostだけ。インストール時に勝手に走る処理なし）

## 動作確認（2026-12-20、クラウド環境）
- 作業フォルダに写して `npm install` → `harness/render.mjs` で日本語テロップの最小ページ（1080×1920・30fps・3秒）を静止画と動画に書き出せた（90フレーム・約9秒）。IPAゴシックで日本語が表示された
- 原作の見本 `22-hud` は、フォントのファイルが無いので準備待ちのまま止まった（`document.fonts.load()` が失敗する）。原作の仕様どおり（フォントは各自で置く）
- mgaudio（音）は音源とPython部品を入れていないので試していない
