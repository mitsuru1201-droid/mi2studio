# GEO定点観測の記録 v1

2026-12-19作成。MVPの2番目。AIの回答を記録用紙（CSV）に書き、そこからレポートと週次の推移を出す。Pythonの標準機能だけで動く（追加のインストールは要らない）。

## 流れ

```
make_sheet.py   → 記録用紙（質問文は差し込み済み）
   ↓ 人がAIに聞いて書き込む（Googleスプレッドシートで開いてよい。CSVで書き出して戻す）
build_report.py → 無料診断のレポート（HTML。印刷でPDF）＋改善策の下書き
weekly.py       → 契約後の週次の推移と4週平均
```

実際の顧客のファイルは `geo/clients/<店名>/` に置く。このフォルダはGitに入らない（`geo/.gitignore`）。

## 1. 記録用紙を作る

```
# 無料診断（10問×4モデル＝40行）
python3 geo/tracking/make_sheet.py --industry 歯科医院 --shop "さくら歯科" --area "〇〇駅" \
  --mode free --date 2026-12-22 --out geo/clients/sakura/2026-12-22_free.csv

# 週次（コア30問＋対照2問×4モデル＝128行）。競合Aは無料診断で決めた店に固定
python3 geo/tracking/make_sheet.py --industry 歯科医院 --shop "さくら歯科" --area "〇〇駅" \
  --rival "A歯科" --mode weekly --date 2026-12-28 --out geo/clients/sakura/2026-12-28_weekly.csv
```

- 無料診断の初回で競合Aが分からないときは `--rival` を省く。最初の質問（例：DEN-01）の回答で1位に推された店名で、用紙の【競合A…】を置き換えてから残りを聞く
- 不動産で扱っていない業態の質問は `--skip RE-04,RE-05` のように外す
- 1モデルに複数回聞くときは `--runs 3`
- 無料診断の10問は、お店が扱っていないメニューの質問を `--skip` で外し、扱っているメニューのコアの質問を `--add` で足して10問にそろえる（例：痩身・脱毛をしないエステ → `--skip EST-05,EST-06 --add EST-07,EST-12`）。差し替えた質問はレポートの質問一覧にそのまま出る

## 2. AIに聞いて書き込む

### 聞き方（毎回同じにする）

| モデル | 聞く場所 | 設定 |
|---|---|---|
| ChatGPT | chatgpt.com | 一時チャット（履歴とメモリを使わない）。検索がオンになっていること |
| Gemini | gemini.google.com | 新しいチャット。Gemとカスタム指示は使わない |
| Perplexity | perplexity.ai | 新しいスレッド。既定の検索のまま |
| Claude | claude.ai | 新しいチャット。ウェブ検索をオン |

- 1問ごとに新しいチャットにする。前の質問の答えに引きずられるため
- 曜日と時間帯をそろえる（週次は月曜の午前など）。聞く場所（自宅・事務所）もそろえる。GeminiとChatGPTは位置情報で答えが変わることがある
- 質問文は用紙のとおりに貼る。言い換えない

### 書き方

| 列 | 書くこと |
|---|---|
| 検索 | 回答が検索結果を使っていれば「あり」（出典が付いているかで判断） |
| 自店順位 | AIが推薦したお店の並びの中で、自店が何番目か。番号付きの一覧でも表でも、上からの順番。推薦されていなければ空欄 |
| 自店言及 | 推薦の一覧には無いが、本文のどこかで名前が出たら「はい」。出なければ「いいえ」 |
| 推薦店 | 推薦されたお店を、上から順に `;` で区切って全部書く。自店は用紙の「顧客」と同じ表記にする |
| 引用元 | 回答に付いた出典のURLを `;` で区切って貼る。ドメインへのまとめは自動 |
| 判定 | 正確性の質問だけ。事実と合っていれば「正」、違えば「誤」、答えなければ「不明」 |
| メモ | 正確性の質問で、どう答えたかを一言（「土曜を休診と回答」など）。レポートにそのまま載る |
| 回答全文 | 回答をそのまま貼る。あとで判定を見直すため |

対照の質問（`-C1`、`-C2`）は「自店言及」だけ書く。

### かかる時間の目安

1回の質問と記録で1〜2分として、無料診断（40回）は1店で約1時間、週次（128回）は1店で約3〜4時間。週次を手作業で続けるのは2〜3店が限度なので、契約が増えたら聞く作業をAPIで自動にする（下の「次の段階」）。

### APIで自動で聞く（Claude・Gemini、2027-01-01追加）

ChatGPTとPerplexityは今まで通り手で聞く。ClaudeとGeminiは、次のスクリプトで記録用紙の空欄を埋められる。

```
pip install -r tracking/requirements.txt
python tracking/ask_claude.py --in clients/店/日付_free.csv --city 鎌倉 --alias Sereina --dry-run   # 聞く質問の確認（無料）
python tracking/ask_claude.py --in clients/店/日付_free.csv --city 鎌倉 --alias Sereina --limit 1  # 1問だけ試す
python tracking/ask_gemini.py --in clients/店/日付_free.csv --alias Sereina
```

- 認証：Claudeは `ant auth login`（ブラウザでサインイン）か環境変数 `ANTHROPIC_API_KEY`。ant CLI：https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart 。Geminiは Google AI Studio で作ったキーを `GEMINI_API_KEY` に入れる
- 聞き方：Claudeは `claude-opus-5-6`（考える深さ medium）にウェブ検索をつけ、位置を日本（`--city` があればその市）にする。Geminiは `gemini-flash-latest` にGoogle検索をつける。どちらも `--model` で変えられる。Claudeが回答を断ったときは、別のClaudeモデルが代わりに答える設定にしてあり、答えたモデルはメモ欄に残る
- 書き込むもの：回答全文、検索、引用元、推薦店、自店順位、自店言及。推薦店・順位・言及はClaudeが回答から抜き出した**下書き**で、メモ欄に「API自動・抜き出しは下書き」と入る。正確性の質問の「判定」は人が入れる
- 競合A：【競合A…】の入った質問は後回しにし、最初の推薦の質問で1位に推された店（自店以外）を自動で差し込んでから聞く
- 途中で止まっても、1問ごとに保存しているので、もう一度実行すれば空欄の続きから聞く
- 費用：`記録用紙.csv.cost.csv` に1問ごとの推定費用（USD）を記録する。Claudeは公開価格（`geo_extract.py` の料金表）とトークン数・検索回数から計算する。Geminiはトークン数だけをメモ欄に残す
- **APIの答えは画面の答えと同じにはならない**（検索の仕方・位置情報・モデルの版が違う）。最初の数週は、手で聞いた結果と並べて差を確かめ、レポートにも「API経由で計測」と書く
- 記入していない行（例：まだ手で聞いていないChatGPT）は、レポートと週次の集計から外す。0点としては数えない

## 3. 無料診断のレポートを作る

店ごとに `client.json` を1つ作る（見本：`example/client.json`）。

```json
{
  "sample": false,
  "honorific": "貴院",
  "issuer": "857 GEO診断",
  "facts": { "DEN-22": "Googleの評価4.6（210件）…", "DEN-26": "平日9:30〜19:00…" },
  "listings": { "google.com/maps": {"name": "Googleマップ", "listed": true},
                "epark.jp": {"name": "EPARK歯科", "listed": false} },
  "fixes": []
}
```

- `facts`：正確性の質問の正しい答え。聞く前に、公式サイトとGoogleビジネスプロフィールで確かめて書く
- `listings`：引用元のサイトに自店が載っているか。実際にそのサイトで店名を検索して確かめる。足りないドメインはスクリプトが教えてくれる
- `honorific`：省くと業種から決まる（歯科・美容医療＝貴院、不動産＝貴社、ほか＝貴店）

```
python3 geo/tracking/build_report.py --records geo/clients/sakura/2026-12-22_free.csv \
  --client geo/clients/sakura/client.json --out geo/clients/sakura/report_2026-12-22.html
```

`fixes` が空なら、改善策の下書き3つを `report_2026-12-22.fixes.json` に出す。優先順は、①AIの誤り、②載っていない引用元、③どのAIにも推されなかった質問、④推されている強み。**下書きは必ず読んで直し**（業種ごとの表現の注意は `geo/questions/README.md`）、`client.json` の `fixes` に入れてからもう一度作る。

見本：`example/` に、架空の歯科医院の記録・client.json・出来上がったレポートがある。

## 4. 週次の推移を見る

```
python3 geo/tracking/weekly.py geo/clients/sakura/*_weekly.csv --out geo/clients/sakura/trend.csv
```

- 週ごとのスコア、4週平均、モデル別、推薦された回数、正確性の誤り、対照の異常を表で出す
- 対照の質問がおかしかった週（必ず出るはずの住所が出ない等）は、4週平均から外して表に印を付ける
- 週によって質問が違うときは、全部の週にある質問だけで比べる
- お客様への報告は4週平均で話す。1週の上下では話さない

## 次の段階（まだ作っていない）

- **聞く作業の自動化（残り）**：ChatGPT（OpenAI）とPerplexityのAPI。ClaudeとGeminiは上の「APIで自動で聞く」で済み
- **Googleスプレッドシート連携**：今はCSVで書き出して戻す
