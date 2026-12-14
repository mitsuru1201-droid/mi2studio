# CLAUDE.md

## スキル対応表（作業開始前に必ず確認）

作業を始める前に、依頼内容が下の表のどの場面に当たるか確認し、該当スキルがあれば「このタイプなので〇〇スキルを使います」と宣言してから始めること。

- 該当スキルが無い場面、または「未統合」「未構築」の行に当たる場合は、その旨と追加候補を報告して止まる。スキルを勝手に追加・導入しない。
- Notion Run経由の依頼では、使うスキルの提案をRun本文に書き、Needs approvalで止まる。
- 追加が決まったら、Notionの「Claude Code Skills台帳」（正本）とこの表を更新する。

### 動画の編集・仕上げ

| 場面 | 使うスキル | 場所・起動 |
|---|---|---|
| 実写・トーキングヘッドのカット、字幕、テロップ | hyperframes＋media-use | `.claude/skills/hyperframes`（最初に読む）、`.claude/skills/media-use` |
| 文字起こし、ナレーション（TTS）、BGM・効果音、音量、LUT | media-use | `.claude/skills/media-use` |
| 派手なプロモ動画・店舗／車販売店のリール、効果音合わせ | video-shotcraft | `.claude/skills/video-shotcraft` |
| HyperFramesの雛形作成・プレビュー・書き出し | hyperframes-cli | `.claude/skills/hyperframes-cli` |
| トランジション、キネティックタイポ、グラフなど既製ブロック | hyperframes-registry | `.claude/skills/hyperframes-registry` |
| 既存の動画を再現する | reverse-any-video | `.claude/skills/reverse-any-video` |
| 実績のある型で新しい1本を作る | style-sampling | `.claude/skills/style-sampling` |
| Remotion・Lottie・AEなどの作品をHyperFramesへ移す | remotion-to-hyperframes | `.claude/skills/remotion-to-hyperframes` |
| ライブ発表用のスライドショー | slideshow | `.claude/skills/slideshow` |
| モーショングラフィックス・キネティックタイポ・提案動画/PVの文字演出 | motion-design | `.claude/skills/motion-design`、`start motion design` |
| 自分のクリップに既製エフェクトをのせる | HyperFrames by HeyGen（コネクタ） | MCP |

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
