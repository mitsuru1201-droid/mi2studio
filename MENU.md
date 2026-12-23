# メニュー ― 頼み方の一覧

**コマンドは覚えなくて大丈夫です。** 下の「こう言えばOK」の言い方で普通に頼めば、Claude が合う道具を自動で選びます。
迷ったら「メニュー」とだけ送ってください。この一覧が出ます。

---

## テイスト（見た目の基準）

雰囲気を見せる制作では、最初に `waviboy/waviboy.md`（Waviboyファイル）が読まれます。お店の宣伝や商品紹介のように情報を伝える制作では、下の「使い分け」に従って video-shotcraft が主役になります。

### 使い分け（waviboy と video-shotcraft）

| | waviboy | video-shotcraft |
|---|---|---|
| 目的 | 雰囲気・世界観・ブランドのセンスを見せる | 商品やお店の情報を、目を止めさせて伝える |
| 向く投稿 | ショートドラマ、857の投稿、ブランドイメージ、キービジュアル | 在庫紹介、お店紹介、商品・サービスの紹介、HPの紹介動画 |
| 動き | ゆっくり。カットは少なく、静かに切り替える | 速い。急に寄る、揺れ、文字が飛んでくる、フラッシュ |
| 文字 | 大きな文字は1か所だけ | 文字をたくさん出して情報を伝える |
| 素材の条件 | 夜・夕方・室内の灯りなど、画面の中に光がある素材。昼の素材を暗くしても成り立たない | 昼の素材でも大丈夫 |

- 迷ったら「見た人に**何を覚えて帰ってほしいか**」で決めます。車種や値段、場所なら video-shotcraft、空気感なら waviboy。
- 店舗・車販売店のリールは video-shotcraft が基本です（2026-12-07、Jeep のリールで waviboy 版は不採用）。
- video-shotcraft で作る時も、waviboy.md の禁止事項（AIっぽい質感、意味のない虹色など）は守ります。色の付け方や速さは video-shotcraft に合わせます。

| テイスト | どんな見た目 | こう言えばOK |
|---|---|---|
| **waviboy 基本** | 1画面1アイデア、余白、実在の素材と書体、AIっぽさ禁止 | （自動。何も言わなくても適用） |
| **857 drive** | 夜の運転席。ティールの影、アンバーの光（CineStill 800T） | 「857のdriveで」 |
| **857 miami** | ネオンの街。ピンク〜マゼンタ、紫の影（Portra 800） | 「857のmiamiで」 |
| **857 fog** | バイクの帰り道。緑がかったグレー、テールランプだけ赤（期限切れSuperia） | 「857のfogで」 |
| **857 cel** | 90年代セル画アニメ。藍色の夜空と街の灯（VHS再生） | 「857のcelで」 |
| **ミニチュア人形3D** | 精巧な人形が実在の場所にいる。陶器のような肌、夕方の光（`taste/miniature-doll-3d/`） | 「ミニチュア人形のテイストで」 |

857 の世界観は「1984〜1992年の日本（首都高、新宿の雨上がり、自販機、踏切）」です。詳しくは `studio857/STYLE.md`。

---

## 作る

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| ショートドラマを1本（Waviboyのテイスト） | 「美容クリニック向けのドラマを作って」「Waviboyでドラマ」 | waviboy-drama |
| 857の投稿を1本 | 「857の投稿を作って」「857でリールを1本」 | 857-post |
| 1文から完成動画まで通しで（フックが決まるまで生成しない） | 「Studio-liteで〇〇の動画を作って」 | studio-lite |
| リールの台本・フック | 「〇〇でリールの台本を作って」 | ig-reel |
| カルーセル（スワイプ投稿） | 「これをカルーセルにして」 | ig-carousel |
| キャプション・ハッシュタグ | 「この投稿のキャプションを書いて」 | ig-caption |
| ストーリーズ | 「今日のストーリーズを考えて」 | ig-story |
| 長い素材を使い回す | 「この動画（文字起こし）をリールにして」 | ig-repurpose |
| HP・LP・キービジュアル | 「このLPのキービジュアル案を出して」 | waviboy |
| 動画・画像の生成プロンプト | 「この台本のHiggsfield用プロンプトを書いて」 | waviboy |
| HP・サービスの紹介動画（画面の動き・文字アニメ・効果音つき） | 「857のHPの紹介動画を作って」「文字が飛んでくる動きを作って」 | video-shotcraft |
| お店・在庫の紹介リール（派手めな演出） | 「この車のリールを作って」「お店の紹介動画を作って」 | video-shotcraft |

## 計画する・調べる

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| 1週間の投稿計画 | 「今週の投稿計画を立てて」 | ig-plan |
| 今伸びているリールを探す | 「今バズってるリールを探して」 | ig-viral |
| 投稿の振り返り | 「インサイトを読んで、何が当たってる？」 | ig-audit |
| プロフィールの採点 | 「プロフィールを採点して」 | ig-profile |

## 人とやりとりする

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| コメントへの返信 | 「このコメントに返信して」 | ig-reply |
| 他の人の投稿へのコメント | 「この投稿にコメントしたい」 | ig-comment |
| DM・営業メッセージ | 「この人にDMしたい」 | ig-dm |
| AIっぽさを消す | 「AIっぽさを消して」（文章は出す前に自動でも使われます） | ig-human |

---

## テイストを育てる（週1回・10分）

| やること | こう言えばOK |
|---|---|
| 今週の収集先を決める | 「今週のリファレンス収集先を1つ選んで」（`waviboy/sources.md` から） |
| 好きな画像を貯める | 画像を `waviboy/references/` に入れる |
| 嫌いな画像を貯める | 画像を `waviboy/anti/` に入れる |
| Waviboyファイルを更新（月1回） | 「waviboy.md を更新して」（`waviboy/prompts.md` の4プロンプトを順に実行） |

---

## 売る（マーケティング・営業）

857 STUDIO の仕事を取るための道具です。どれも最初に `.agents/product-marketing.md`（事業ファイル）を読みます。よく使うものを先に載せています。

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| 事業ファイルを作る・直す | 「事業ファイルを更新して」 | product-marketing |
| 営業先を探す・絞る | 「営業先の候補を出して」 | prospecting |
| 初めての相手への営業文 | 「新規の営業文を作って」 | cold-email |
| 申込みたくなる中身（無料診断・特典・保証） | 「オファーを見直して」 | offers |
| 無料で渡すもの | 「無料特典を考えて」 | lead-magnets |
| 営業資料・反論への答え方 | 「営業資料を作って」「この断り文句にどう返す？」 | sales-enablement |
| 値段・プランの決め方 | 「料金を見直して」 | pricing |
| 競合を調べる | 「競合を調べて」 | competitor-profiling |
| 意見がほしい・迷っている | 「マーケ会議にかけて」 | marketing-council |
| HP・LPの文章 | 「LPの文章を書いて」 | copywriting / copy-editing |
| HPから問い合わせが来ない | 「なぜ問い合わせが来ない？」 | cro |
| 広告 | 「広告を出すべき？」 | ads / ad-creative |
| 全体の計画 | 「マーケの計画を立てて」 | marketing-plan |

### そのほかのマーケティング

| やりたいこと | 中で動く道具 |
|---|---|
| 検索・AI検索で見つけてもらう | seo-audit / ai-seo / schema / programmatic-seo / site-architecture / link-building / directory-submissions / aso |
| 計測する・効果を確かめる | analytics / conversion-tracking / attribution / ab-testing |
| 登録・継続を増やす | signup / onboarding / popups / paywalls / churn-prevention / revops |
| メール・SMSを送る | emails / sms |
| 広める・組む | launch / events / public-relations / influencer-marketing / co-marketing / referrals / community-marketing / free-tools |
| お客さん・競合を調べる、案を出す | customer-research / competitors / reverse-engineer-marketing / content-strategy / social / marketing-ideas / marketing-psychology / marketing-loops |

---

## 動画をもっと作り込む

どれを使うかは `CLAUDE.md` のスキル対応表で決まります。

### 企画・プロンプト

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| 作り方やAI動画モデルを選ぶ | 「この動画、どのモデルで作るのがいい？」 | video |
| リールの構成を直す・離脱の原因を見る | 「リールの終盤で離脱される。どこを直す？」 | robert |
| 台本からショットリスト・絵コンテ | 「この台本を絵コンテにして」 | cinematic-director |
| Muse Video 2 用のプロンプト | 「Museで動画を作りたい」 | cinematic-video-master |
| AI人物を作る・顔を固定する | 「架空の人物を作って顔を固定して」 | character-master-portrait |

### コードで描く（素材の生成なし）

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| 文字・グラフが動く10秒前後の動画 | 「モーショングラフィックを作って」 | mg-styles |
| 手描き風・切り絵風の短編アニメ | 「切り絵風のアニメを作って」 | animate |
| 高級感のあるロゴ・商品アニメ | 「ロゴアニメを作って」 | motion-design |
| 3Dの情景カット | 「雨の夜の街の3D映像を作って」 | code-to-video-cpp |

### 編集・仕上げ

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| カット・字幕・テロップ・音・色の編集 | 「この動画を編集して字幕を付けて」 | hyperframes / hyperframes-cli / hyperframes-registry / media-use |
| 文字起こし | 「この動画を文字起こしして」 | transcription-skill |
| 日本語字幕の確認・焼き込み | 「字幕の区切りを確認して」 | subtitle-skill |
| 音量・ノイズを整える | 「音を聞きやすくして」 | audio-production-skill |
| 色を整える | 「色を直して」 | color-grading-skill |
| 縦型にする・SNS別に書き出す | 「縦型にしてリール用に書き出して」 | ffmpeg-skill |
| サムネイル | 「サムネを作って」 | thumbnail-skill |
| 完成した動画の検品 | 「この動画を検品して」 | qc-skill |
| 会話しながらカット（文字起こしは有料・毎回確認） | 「video-useで編集して」 | video-use |
| 既存の動画を作り直す・型で作る（有料プランが必要） | 「この動画と同じ作りにして」 | reverse-any-video / style-sampling |
| ライブ発表・他ツールからの移行 | 「発表用スライドを作って」 | slideshow / remotion-to-hyperframes / figma |

## そのほか

| やりたいこと | こう言えばOK | 中で動く道具 |
|---|---|---|
| 人の考え方をスキルにまとめる（利用枠を大きく使うので事前に確認） | 「〇〇の考え方を蒸留して」 | nuwa-skill |
| この一覧を出す | 「メニュー」 | menu |
