# GEO改善アセットの雛形 v1

2026-12-19作成。MVPの4番目（後半）。店舗の情報を `store.json` に1回書くと、改善アセットの下書きがまとめて出る。ライトプランの「改善アセットの生成」と、スタンダードプランの「設置代行」で使う。

## 使い方

```
python3 geo/assets/make_assets.py geo/clients/sakura/store.json --out geo/clients/sakura/assets
```

見本：`example/store.json`（架空の歯科医院）と、そこから出した `example/out/`。

## 出るもの

| ファイル | 中身 | 置き場所 |
|---|---|---|
| `schema.jsonld` | 業種に合う店舗の構造化データ（住所・電話・営業時間・メニュー・sameAs）＋FAQPage | トップかアクセスのページの `<head>` |
| `faq.html` | よくある質問の本文と、同じ内容の FAQPage | FAQのページ |
| `llms.txt` | 店舗の要約・基本情報・メニュー・スタッフ・主なページ | ドメイン直下（`/llms.txt`） |
| `gbp-description.txt` | Googleビジネスプロフィールの説明文（750字を超えたら教える） | ビジネスプロフィールの管理画面 |
| `todo.txt` | 答えがまだ無いFAQ、表現の点検結果、設置前の確認 | 作業メモ |

全部、表現の点検（`geo/audit/check_expressions.py`）を通してから出る。どれも下書きなので、お客様に全文を確認してもらってから置く。

## FAQは「質問セットの答え」として作る

`faq-templates.csv` に、5業種×12問のFAQがある。1問ごとに、定点観測のどの質問に答えるものかが `対応する質問ID` に書いてある（例：FAQ-DEN-01「土曜日・日曜日も診療していますか？」は DEN-03「土日も診療している歯医者は？」に答える）。週次の観測で負けている質問があれば、対応するFAQから直す。

- 営業時間・土日・行き方・駐車場・予約・免許番号は、`store.json` の基本情報から**自動で答えを作る**
- ほかの答えは `store.json` の `faq` に、FAQ_IDごとに書く。書き方の注意は `書き方` 列（「痛くない」と言い切らない、自由診療は費用・リスク・副作用、など）
- 扱っていないもの（マウスピース矯正をしない等）は `faq_skip` に入れる
- 雛形に無い質問は `faq_extra` に `{"q": "…", "a": "…"}` で足す
- 答えは最初の1文で質問に答え、そのあとに条件や補足を書く

## store.json の主な項目

| 項目 | 例 |
|---|---|
| `industry` | 歯科医院／美容室／エステ／美容医療クリニック／不動産 |
| `name`、`url`、`telephone`、`address` | Googleビジネスプロフィールと同じ表記 |
| `hours` | `[{"days": ["月","火"], "opens": "09:30", "closes": "19:00"}]`。休みの曜日は自動で出る。祝日休みは `holidays_closed: true` |
| `access` | `station`、`exit`、`walk_min`、`landmark`、`parking`、`barrier_free` |
| `booking.text` | 予約の方法を1〜2文で |
| `services` | メニュー。`price`（数字・税込）か `price_text`（「1本 380,000円〜（税込・自由診療）」など） |
| `staff` | 名前・役職・経歴（医療は資格を正確に） |
| `license` | 不動産の免許番号 |
| `description` | 強みを2〜3文。llms.txt とGoogleの説明文の書き出しに使う |
| `same_as` | Googleマップ、SNS、予約サイトのURL |

## まだ作っていないもの

- サイトに直接設置する作業の自動化（WordPressなど、お客様のサイトの仕組みによって違う）
- 料金ページ・スタッフ紹介ページの文章の雛形
