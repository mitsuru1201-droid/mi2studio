# CLAUDE.md

## スキル対応表（作業開始前に必ず確認）

作業を始める前に、依頼内容が下の表のどの場面に当たるか確認し、該当スキルがあれば「このタイプなので〇〇スキルを使います」と宣言してから始めること。

- 該当スキルが無い場面、または「未統合」「未構築」の行に当たる場合は、その旨と追加候補を報告して止まる。スキルを勝手に追加・導入しない。
- Notion Run経由の依頼では、使うスキルの提案をRun本文に書き、Needs approvalで止まる。
- 追加が決まったら、Notionの「Claude Code Skills台帳」（正本）とこの表を更新する。

### 動画の編集・仕上げ（いちばん使う。必ずここから選ぶ）

#### 1. エンジンを先に決める（1本の動画で混ぜない）
| エンジン | スキル | 向いているもの |
|---|---|---|
| HyperFrames（HTML→動画） | hyperframes（最初に読む）＋media-use、hyperframes-cli、hyperframes-registry、reverse-any-video、style-sampling、remotion-to-hyperframes、slideshow | 実写・AI生成クリップの編集、字幕、テロップ、音、色。**既定はこれ** |
| Remotion（React→動画） | video-shotcraft | Webサービス・アプリの宣伝動画、派手な単発の動き（クラッシュズーム、文字マスクなど） |
| three.js（独自） | motion-design | 8〜20秒・4Kの高級感あるプロダクト／ロゴアニメ。素材生成なし |

#### 2. 依頼タイプ別リコメンド
| 依頼タイプ | 使うスキル | 注意 |
|---|---|---|
| トーキングヘッド・インタビュー・講座のカット＋字幕 | hyperframes＋media-use（文字起こし→`transcript-cut.mjs`で無音・言い直しカット→字幕） | 字幕スタイルは hyperframes-registry の caption-style から選ぶ |
| 店舗・車販売店の実写リール（在庫紹介、派手なテロップ） | video-shotcraft の単発ショットカード（クラッシュズーム、文字マスク、スキャン枠など） | 2026-12-07のJeepリールで採用された型。昼間の素材に暗いWaviboyグレードは使わない |
| Webサービス・アプリ・LPの宣伝動画（実画面を使う） | video-shotcraft（完全版。モードを選ばせてから） | 実画面のキャプチャが前提。会社で使う場合はRemotionのライセンスを確認 |
| ロゴ・ブランドの短尺アニメ、提案動画／PVの文字演出 | 8〜20秒なら motion-design、それより長い・字幕もあるなら hyperframes＋registry | motion-designはプロジェクトフォルダをスキルの隣に作るので、作業フォルダを先に決める |
| AI生成クリップ（Higgsfield・Seedance等）をつないだドラマ・CMの仕上げ | hyperframes＋media-use（並べる、効果音、BGM、色） | 企画とプロンプトは waviboy-drama／commercial-pipeline |
| 参考動画どおりに作る・既存動画の作り直し | reverse-any-video | HyperFrames Proが必要（有料） |
| 音だけ直す（BGM差し替え、効果音、音量） | media-use（BGMを声の下に沈める、`normalize-audio`）。完成した宣伝動画の効果音探しだけなら video-shotcraft の効果音モード | SNSは −14 LUFS、ポッドキャストは −16 LUFS |
| 色だけ直す（暗い、のっぺり、857ルック） | media-use の `media-treatment`／grading | CSSフィルターで済ませない |
| 16:9→9:16 の縦型化 | media-use（ffmpegの中央クロップ） | **顔を追うリフレームは無い**。人物が端にいる素材は報告して止まる |
| Remotionや他ツールの作品をHyperFramesへ移す | remotion-to-hyperframes | |
| 実績ある型で新しい1本（解説動画など） | style-sampling | テンプレートは英語と中国語のみ・Pro必要。日本語案件ではほぼ使わない |
| ライブ発表用（動画書き出しではない） | slideshow | |
| 自分のクリップに既製エフェクトをのせる | HyperFrames by HeyGen（コネクタ） | |

#### 3. 仕上げの工程と担当
| 工程 | 担当 | 足りないもの |
|---|---|---|
| カット | media-use（文字起こしカット、無音カット）／HyperFramesのクリップ範囲指定 | |
| 字幕 | media-use の文字起こし → hyperframes の字幕 | 日本語の禁則・自動改行は無い（手で区切る） |
| 音 | media-use（BGM、効果音、BGMを声の下に沈める、音量） | |
| 色 | media-use（LUT、grading） | |
| 縦型化 | media-use（中央クロップ） | 顔を追うリフレーム |
| 書き出し | hyperframes-cli（`render --quality draft／looks／delivery`） | メール添付用・SNS別の書き出しプリセット |
| 検品 | `hyperframes check`＋`snapshot --review`（制作中のファイル） | 完成MP4の黒フレーム・はみ出し・音ズレの検出 |

「足りないもの」に当たる依頼は、追加候補を報告して止まる（候補：claude-video-editing-skills。日本語字幕を1本で試してから採用を決める）。

#### 4. 日本語の必須ルール
- 文字起こしは `--model small --language ja` 以上を必ず指定する。既定の `small.en` は日本語を**英語に翻訳してしまう**
- 日本語は1文がまるごと1語として返ってくるので、文節で区切り、文字数で時間を割り振る。1枚11字以内、単語の途中で切らない
- 同梱フォントに日本語は無い。日本語フォントを `assets/fonts/` に置いて `@font-face` で読み込む
- reverse-any-video・style-sampling はHyperFrames Pro（有料）。HeyGenの音声・映像生成はクレジットを使うので、使う前に伝える

### 動画の企画・量産

| 場面 | 使うスキル | 場所・起動 |
|---|---|---|
| 動画の作り方を選ぶ、AI動画モデル（Veo・Kling・Seedance等）の比較 | video | `.claude/skills/video` |
| 週7本の縦型アニメ動画の量産 | AIcreative24hours | `AIcreative24hours/SKILL.md` を読む（パスは `AIcreative24hours/` 起点） |
| 縦型15〜30秒のAIショートドラマ | waviboy-drama | `.claude/skills/waviboy-drama`（`waviboy/waviboy.md`、`studio857/STYLE.md`、`.agents/product-marketing.md` を参照） |
| Instagramリール企画、フック採点 | ig-reel | `.claude/skills/ig-reel` |
| 30秒CM・商品PR動画の企画とプロンプト | Commercial Pipeline | `creative-skills/commercial-pipeline/` で開く、`/commercial-pipeline` |
| アニメーション短編・参照画像で一貫性を保つ短編 | Animated Short Films | `creative-skills/animated-short-film/` で開く、`/animate` |
| ナレーション付き3Dアニメ短編 | 3D Animated Videos | `creative-skills/animation/` で開く、`/3d-animation` |
| ファッションキャンペーン・ルック撮影の企画とプロンプト | Fashion Campaign Director | `creative-skills/fashion-campaign-director/` で開く、`/campaign` |

### その他

| 場面 | 使うもの | 場所・状態 |
|---|---|---|
| デザインのテイスト判断 | Waviboy taste kit | `waviboy/waviboy.md`。店舗リールの昼間の素材には暗いWaviboyグレードを使わない |
| 台本制作全般の前提数字・構成判断 | Mayaデータ | `maya-data.md`（無ければ報告） |
| 台本・投稿の型（ループ構造・反復） | seo.bros／artgrowthclub ノウハウ | 適用先は産後セラピスト向けと857向けのみ |
| 3D資産（人物・車・商品の固定） | Blender（MCP） | 接続できない場合は報告して止まる |
| 営業先選定・打診文・提案資料・コピー・集客設計 | Marketing Skills（53スキル） | 未統合（`claude/857-studio-marketing-setup-za4l10` ブランチの `marketing/`）。報告して止まる |
| Instagram運用（ig-reel以外の12スキル） | Instagramエージェントスキル | 大場さんのPCの個人用スキル。このリポジトリには未統合 |
| ミニチュア人形3Dアニメのテイスト | ミニチュア人形リアリズム テイストキット | 未統合（`claude/gifted-johnson-kgo7s6` ブランチの `taste/miniature-doll-3d/`） |
| 冒頭フックの型 | Hook Library | 未作成。当面は `.claude/skills/ig-reel/hooks.json` を使う |
| トーキングヘッド動画をReels化 | ghost-editor | 未構築・出どころ未確定。報告して止まる |
| Seedance映像生成（量産レーン） | BytePlusパイプライン | 未構築。プロンプトだけなら Commercial Pipeline |

### 運用ルール
- 冒頭フックはカテゴリを変えて3案出す。同じカテゴリの言い換えは出さない
- 警告・煽り系フックは産後・医療寄りの文脈では使わない
- 数字・成果の約束は実測値・裏付けがある場合のみ。保証・最上級表現は禁止
- 講座ドラマは感情優先・間を活かす落ち着いた演出。アクロバティックなスピード演出は提案動画・PVのみ
- 完了報告には、使用したスキル名を必ず含める
