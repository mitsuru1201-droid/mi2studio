# KAIROS 公式サイト

Next.js 16（App Router）/ TypeScript / Tailwind CSS 4 / Framer Motion。
リポジトリ直下の別プロジェクト（REAL JAPAN NOW）とは独立しています。

```bash
cd kairos
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

## 公開前に必要なもの

| 項目 | どこを変えるか |
|---|---|
| 本番URL | 環境変数 `NEXT_PUBLIC_SITE_URL`（canonical・sitemap・OG画像に使う） |
| お問い合わせの送信先 | 環境変数 `CONTACT_WEBHOOK_URL`（JSONをPOSTで受け取るURL）。必要なら `CONTACT_WEBHOOK_TOKEN` |
| 本人のポートレート | `src/content/site.ts` の `founder.portrait`（手順はコメントにあり） |
| Instagram / LinkedIn | `src/content/site.ts` の `social[].href` |
| プライバシーポリシー | 未作成。フォームで個人情報を受け取るため、運営者情報を決めて追加する |

環境変数を変えたら再ビルド（再デプロイ）します。Vercelに置く場合は Root Directory を `kairos` にします。

`CONTACT_WEBHOOK_URL` が空の間、フォームは「送信先の接続前」と表示し、送っても「送信されていません」と出ます。「送信しました」は、送信先が成功を返した時だけ出ます。
公開後に迷惑送信が増えたら、ホスティング側の回数制限かCAPTCHAを足してください（今は隠し欄と入力チェックのみ）。

## 中身の編集

- 文章（4言語）：`src/i18n/ja.ts`・`en.ts`・`ko.ts`・`zh.ts`。日本語を足すと、ほかの言語に足りない所が型エラーで分かる
- ビジネスパートナー：`src/content/partners.ts`（本人の許可を得た人だけ。0人の間は欄ごと非表示。空の枠を確認するときは `NEXT_PUBLIC_PARTNER_SLOTS=1`）
- ナビ・SNS・創業者の写真：`src/content/site.ts`
- 事業領域の画像と並び：`src/content/services.ts`
- プロジェクト領域と事例：`src/content/projects.ts`。`cases` に追加すると各領域のページに出る。**確認できていない企業名・売上・成果は書かない**

CMSに移す時は、`src/content/` の配列をCMSの取得処理に置き換えます。

## デザインの決まり

- 色：黒 `#080808`、炭色 `#121315`、白 `#ffffff`、銀 `#c3c8d0`。ほかの色は使わない。「熱狂を。」だけは銀の文字（`.heat`）
- 書体：見出しは Archivo の幅125%・700。和文は Zen Kaku Gothic New 500 / 700。どちらもサイト内に同梱（SIL OFL）
- 地は `tone-ink`（黒）/ `tone-coal`（炭色）/ `tone-silver`（磨いた銀）の3種。黒を主役に、銀は差し込みで使う
- ロゴ：`src/components/Logo.tsx`。支給画像から起こしたベクター。正式なデータがあれば差し替える

## 画像と動き

- 銀の光：`src/lib/silver.ts` の1つの式から、トップの動く背景（`Silver.tsx`、WebGL）と `src/assets/img/` の画像を作っている。写真や素材は使っていない
- 伸び縮みするロゴ：`src/components/LogoStretch.tsx`。開いた時に1回動き、文字に触れるとその文字が伸びる
- 端末で「視差効果を減らす」を選んでいる人には、動かさずに見せる

画像を作り直す時（Playwright と esbuild が要る）：

```bash
node tools/silver.mjs                       # すべて
node tools/silver.mjs src/assets/img sales  # 1枚だけ
```
