# p5.brush（単体版）

鉛筆・木炭・マーカーの線、水彩の塗り、ハッチング、流れに沿って曲がる線を描くJavaScriptライブラリ。HyperFramesの動画で手描き・水彩の表現に使う。

## 出どころ
- リポジトリ: https://github.com/acamposuribe/p5.brush
- コミット: df7e4a47e3b969fbcc357c8076808de919f6f06b（2026-11-30）
- バージョン: 3.3.2
- ライセンス: MIT（`LICENSE.md`。著作権表示を消さない）
- 入れた日: 2026-12-14

## 入っているもの
| ファイル | 中身 |
|---|---|
| `brush.js` | 単体版（`<script>` で読むと `brush` がグローバルに入る） |
| `brush.esm.js` | 単体版のESM（`import * as brush from "./brush.esm.js"`） |
| `llms.txt` | AI向けのAPI説明（作者が用意したもの）。書く前にこれを読む |
| `example-hyperframes.html` | HyperFramesの時間指定（`hf-seek`）で描く見本 |

## 単体版だけを入れた理由
- 単体版はp5.jsが要らず、WebGL2が動くブラウザだけで動く。外への通信も無い（2026-12-14に確認）
- p5版はp5.js 2.x（LGPL-2.1、約1MB）が必要。p5.js 2.4.0は起動時に、エラーメッセージの翻訳ファイルを `cdn.jsdelivr.net` へ取りに行く。レンダリングが外のサーバーに頼ることになり、クラウド環境ではそのホストも許可されていないため入れていない
- p5版が必要になったら、元のリポジトリの `dist/p5.brush.js` と、npmの `p5@2` にある `lib/p5.min.js` を入れ直す

## HyperFramesで使うときの決まり
- 1フレームごとに、時刻 `t` だけから絵を作る。毎回 `brush.clear()` から描き直し、最後に `brush.render()` を呼ぶ（呼ばないと何も出ない）
- 線ごとに `brush.seed(n)` を固定する。固定しないと、フレームが変わるたびに線の揺れが変わる
- `brush.scaleBrushes()` は最初に1回だけ呼ぶ（呼ぶたびに倍率が掛け算で増える）
- `requestAnimationFrame` やタイマーを時計にしない。`hf-seek` イベントの `e.detail.time` で描く
- HTMLに `<meta charset="utf-8">` を必ず入れる（無いとブラウザが文字コードを誤読し、ライブラリが動かない）
- ルートの要素に `data-duration` を付ける

## 更新するとき
元のリポジトリの `dist/brush.js`、`dist/brush.esm.js`、`llms.txt`、`LICENSE.md` を入れ直し、この表のコミットを書き換える。
