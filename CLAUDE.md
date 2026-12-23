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
| C++（独自） | code-to-video-cpp | コードで作る3Dの短編映像（雨の夜の街、ミニチュア、版画風など）。630の見た目から選んで作り替える。素材生成なし |
| HTML Canvas（独自・MG） | mg-styles | 文字・グラフ・図形が動く10秒前後のモーショングラフィック。15の型（プロンプト・見本ソース・採点基準つき）。素材生成なし |
| HTML Canvas（独自・手描き風アニメ） | animate | 切り絵・ハッチング・リソ・スケッチブック・ピクセル等の短編アニメ。話→見た目→絵コンテの3回確認してから動画化。曲の拍に合わせたカットも可。素材生成なし |

#### 2. 依頼タイプ別リコメンド
| 依頼タイプ | 使うスキル | 注意 |
|---|---|---|
| トーキングヘッド・インタビュー・講座のカット＋字幕 | hyperframes＋media-use（文字起こし→`transcript-cut.mjs`で無音・言い直しカット→字幕） | 字幕スタイルは hyperframes-registry の caption-style から選ぶ |
| 店舗・車販売店の実写リール（在庫紹介、派手なテロップ） | video-shotcraft の単発ショットカード（クラッシュズーム、文字マスク、スキャン枠など） | 2026-12-07のJeepリールで採用された型。昼間の素材に暗いWaviboyグレードは使わない |
| Webサービス・アプリ・LPの宣伝動画（実画面を使う） | video-shotcraft（完全版。モードを選ばせてから） | 実画面のキャプチャが前提。会社で使う場合はRemotionのライセンスを確認 |
| ロゴ・ブランドの短尺アニメ、提案動画／PVの文字演出 | 8〜20秒の高級感あるロゴ・商品なら motion-design、文字・グラフが動くMGの型から選ぶなら mg-styles、それより長い・字幕もあるなら hyperframes＋registry | motion-designはプロジェクトフォルダをスキルの隣に作るので、作業フォルダを先に決める |
| AI生成クリップ（Higgsfield・Seedance等）をつないだドラマ・CMの仕上げ | hyperframes＋media-use（並べる、効果音、BGM、色） | 企画とプロンプトは waviboy-drama／commercial-pipeline |
| 参考動画どおりに作る・既存動画の作り直し | reverse-any-video | HyperFrames Proが必要（有料） |
| 音だけ直す（BGM差し替え、効果音、音量） | media-use（BGMを声の下に沈める、`normalize-audio`）。完成した宣伝動画の効果音探しだけなら video-shotcraft の効果音モード | SNSは −14 LUFS、ポッドキャストは −16 LUFS |
| 色だけ直す（暗い、のっぺり、857ルック） | media-use の `media-treatment`／grading | CSSフィルターで済ませない |
| 16:9→9:16 の縦型化 | ffmpeg-skill の `fit.py --aspect 9:16 --fit crop`（中央）。人物が端で動かないなら `look.py` の静止画で位置を決めて `--rect` | **顔を追うリフレームは無い**。人物が動く素材は報告して止まる（追加候補：Higgsfield MCPの reframe〈クレジット消費〉、MediaPipe顔検出スクリプトの自作） |
| 完成した動画をSNS別・メール添付用に書き出す | ffmpeg-skill の `export.py --preset reels／tiktok／shorts／youtube／x／linkedin／facebook`、全部まとめては `render.py --template all`、容量指定は `--max-mb 25` | プラットフォームのプリセットは音量（ラウドネス）も同時に合わせる |
| 完成MP4の検品 | qc-skill（黒フレーム、フリーズ、無音、ラウドネス、解像度、fps、長さ、容量）＋音ズレは ffmpeg-skill の `sync.py` | **字幕のはみ出しは機械検査できない**。ffmpeg-skill の `look.py` の静止画を必ず目で見る |
| 日本語字幕の検証（禁則・1行13字・読む速さ） | subtitle-skill の `generate`（`language: "ja"`）。直し案 `suggested_text` が返る | 直し案は自動では反映されない。読む速さの既定（4字/秒）はテレビ基準なので、SNSは `constraints` で緩める |
| 会話しながらのカット・グレード（英語素材や、文字起こし済みの素材） | video-use | **文字起こしはElevenLabsに音声を送り課金される。使うたびに大場さんの許可を取る。** キーは環境変数 `ELEVENLABS_API_KEY` のみ。日本語の文字起こしは transcription-skill を既定にする |
| Remotionや他ツールの作品をHyperFramesへ移す | remotion-to-hyperframes | |
| 実績ある型で新しい1本（解説動画など） | style-sampling | テンプレートは英語と中国語のみ・Pro必要。日本語案件ではほぼ使わない |
| ライブ発表用（動画書き出しではない） | slideshow | |
| 自分のクリップに既製エフェクトをのせる | HyperFrames by HeyGen（コネクタ） | |
| 雰囲気のある3Dの短編・情景カット（実写もAI生成も使わない） | code-to-video-cpp（見た目を最大3案出して1つ推す→`extract`して作り替える→動きを試す→書き出し） | `extract` は作業フォルダに出す。スキル指定の検品（GPT-6.3-Astra）はこの環境に無いので qc-skill＋`look.py` で代え、報告に書く。テロップは仕上げの層で足す |
| 手描き・水彩・鉛筆・木炭・ハッチングの絵を動画に入れる | hyperframes＋p5.brush（`assets/vendor/p5brush/`の単体版 `brush.js`。先に `llms.txt` と `VENDOR.md` を読む） | `hf-seek` の時刻だけから毎フレーム描き直し、線ごとに `brush.seed()` を固定する。p5版はp5.jsが外部CDNに通信するので入れていない |
| 1本まるごと手描き風・切り絵風のアニメ短編（解説、歴史、小さな物語、曲に合わせたリール） | animate（質問→話の確認→見た目の確認→絵コンテの確認→書き出し→`review.mjs`） | 絵コンテが承認されるまで動画化しない。ナレーションはElevenLabs（有料）なので使うたびに許可を取る。自分の声を渡せば課金なし。日本語テロップは焼き込む前に subtitle-skill を通す |

#### 3. 仕上げの工程と担当（二層：創作＝既存スキル、仕上げ＝Velisa系＋ffmpeg-skill）
HyperFrames・Remotion・three.jsで**作る**ところまでは既存スキル。できた素材やMP4を**整えて納品する**工程は下の仕上げスキルを使う。1本の中で、作る工程と仕上げる工程の担当を混ぜない。

| 工程 | 創作の層（作りながら） | 仕上げの層（完成素材・MP4に対して） | 足りないもの |
|---|---|---|---|
| 文字起こし | media-use（HyperFramesの字幕用） | transcription-skill（自分の環境で動く faster-whisper、`--language ja`、`--word-segmentation dictionary` で日本語の単語区切り） | |
| カット | media-use（文字起こしカット、無音カット）／HyperFramesのクリップ範囲指定 | ffmpeg-skill（`cut`、`silence`）、audio-production-skill（指定範囲・フィラーの除去） | |
| 字幕 | hyperframes の字幕 | subtitle-skill（検証・SRT/VTT生成・焼き込み）、ffmpeg-skill の `caption.py --srt ... --font IPAGothic` | |
| 音 | media-use（BGM、効果音、BGMを声の下に沈める） | audio-production-skill（ラウドネス、ミックス、ノイズ除去）、ffmpeg-skill（`loudness`） | |
| 色 | media-use（LUT、grading） | color-grading-skill（HDR→SDR、LUT、一次補正、カメラ合わせ） | |
| 縦型化 | | ffmpeg-skill（`fit.py`：中央か位置指定の固定切り抜き） | 顔を追うリフレーム |
| サムネイル | | thumbnail-skill（指定した静止画・秒数・文字で書き出し。日本語フォントあり） | |
| 書き出し | hyperframes-cli（`render --quality draft／looks／delivery`） | ffmpeg-skill（`export.py --preset`、`--max-mb`） | |
| 検品 | `hyperframes check`＋`snapshot --review`（制作中） | qc-skill（完成MP4）＋ ffmpeg-skill の `look.py`（目視） | 字幕はみ出しの自動検出 |

「足りないもの」に当たる依頼は、追加候補を報告して止まる。claude-video-editing-skills（95本）は重複が多いので入れない。ghost-editor は日本語テストに通るまで本番では使わない。

#### 仕上げスキルの準備（セッションの最初に1回）
- Velisa系6本はPythonパッケージ。使う前に `pip install .claude/skills/<名前>`（transcription は `".claude/skills/transcription-skill[faster-whisper]"`）。リポジトリが汚れるので `-e` は使わない
- ffmpeg-skill の場所を環境変数で教える：`AUDIO_PRODUCTION_FFMPEG_SKILL_DIR`、`COLOR_GRADING_FFMPEG_SKILL_DIR`、`SUBTITLE_SKILL_FFMPEG_SKILL_DIR`、`THUMBNAIL_SKILL_FFMPEG_SKILL_DIR`、`VIDEO_AGENT_FFMPEG_SKILL_DIR` をすべて `.claude/skills/ffmpeg-skill` の絶対パスにする
- ffmpeg-skill 自体は追加インストール不要（ffmpeg 6.1以上とPython 3.10以上で動く）。`npx ffmpeg-skill setup` は使わない（PC全体のスキルフォルダを書き換えるため）
- subtitle-skill と qc-skill の入出力は作業フォルダ（`workspace`）の中の相対パスで書く
- 文字起こしのモデルは初回にHugging Faceからダウンロードされる。クラウド環境では huggingface.co が許可されていないと動かない
- 各フォルダの `VENDOR.md` に出どころとコミットを記録してある。更新するときは元のリポジトリから入れ直す

#### 4. 日本語の必須ルール
- 文字起こしは `--model small --language ja` 以上を必ず指定する。既定の `small.en` は日本語を**英語に翻訳してしまう**
- 日本語は1文がまるごと1語として返ってくるので、文節で区切り、文字数で時間を割り振る。1枚11字以内、単語の途中で切らない
- 日本語字幕の検証は subtitle-skill に任せる（1行13字・禁則・読む速さ）。HyperFramesで手で区切る場合も、焼き込む前に subtitle-skill の `generate` を通す
- 同梱フォントに日本語は無い（HyperFrames）。日本語フォントを `assets/fonts/` に置いて `@font-face` で読み込む
- reverse-any-video・style-sampling はHyperFrames Pro（有料）。HeyGenの音声・映像生成はクレジットを使うので、使う前に伝える

### 動画の企画・量産

| 場面 | 使うスキル | 場所・起動 |
|---|---|---|
| 1文の依頼から完成動画まで、フック最優先で1本を通しで作る（進行役） | studio-lite | `.claude/skills/studio-lite`。フック5案以上→別エージェントが採点→40/50点以上の勝ち案が承認されるまで生成しない。案件は `studio-lite/cases/`、台帳はNotionの「Studio-lite 制作台帳」（90_共通資産）。実在クライアントの情報は公開リポジトリに置かない |
| 動画の作り方を選ぶ、AI動画モデル（Veo・Kling・Seedance等）の比較 | video | `.claude/skills/video` |
| 週7本の縦型アニメ動画の量産 | AIcreative24hours | `AIcreative24hours/SKILL.md` を読む（パスは `AIcreative24hours/` 起点） |
| 脚本・台本からショットリスト、絵コンテ・キーフレームのプロンプト、編集タイムラインを作る | cinematic-director | `.claude/skills/cinematic-director`。監督スタイルの見立ても使える。講座ドラマは落ち着いた演出を指定する |
| Muse Video 2で作る動画の演出、6段式プロンプト、絵コンテ | cinematic-video-master | `.claude/skills/cinematic-video-master`。先に `references/857-rules.md` を読む。生成はHiggsfieldの `muse_video_2_0`（クレジット消費）で、毎回見積もりを見せて承認を取る。モデル未定・他モデルは cinematic-director |
| 縦型15〜30秒のAIショートドラマ | waviboy-drama | `.claude/skills/waviboy-drama`（`waviboy/waviboy.md`、`studio857/STYLE.md`、`.agents/product-marketing.md` を参照） |
| Instagramリール企画、フック採点 | ig-reel | `.claude/skills/ig-reel` |
| リールの構成判断（問い、ベイトフック、見せ場の位置）、離脱位置の見立て、857の比較リール | robert | `.claude/skills/robert`（v1.0。要点は `knowhow/INDEX.md`。投稿者の経験則なので事実や成果の約束にしない）。フックの文面と採点は ig-reel、集計は ig-audit |
| AI人物の生成・顔固定・派生・動画化、ドラマ用キャラクターシート、マルチショット動画のプロンプト | character-master-portrait | `.claude/skills/character-master-portrait`（型0〜4）。架空の成人のみ。生成前にプロンプト・モデル・見込みクレジットを見せて承認を取る |
| 30秒CM・商品PR動画の企画とプロンプト | Commercial Pipeline | `creative-skills/commercial-pipeline/` で開く、`/commercial-pipeline` |
| アニメーション短編・参照画像で一貫性を保つ短編 | Animated Short Films | `creative-skills/animated-short-film/` で開く、`/animated-short-film`（`/animate` は別スキル animate が起動する） |
| ナレーション付き3Dアニメ短編 | 3D Animated Videos | `creative-skills/animation/` で開く、`/3d-animation` |
| ファッションキャンペーン・ルック撮影の企画とプロンプト | Fashion Campaign Director | `creative-skills/fashion-campaign-director/` で開く、`/campaign` |

### その他

| 場面 | 使うもの | 場所・状態 |
|---|---|---|
| デザインのテイスト判断 | Waviboy taste kit | `waviboy/waviboy.md`。店舗リールの昼間の素材には暗いWaviboyグレードを使わない |
| 台本制作全般の前提数字・構成判断 | Mayaデータ | `maya-data.md`（無ければ報告） |
| 台本・投稿の型（ループ構造・反復） | seo.bros／artgrowthclub ノウハウ | 適用先は産後セラピスト向けと857向けのみ |
| 人物の考え方を判断補助のスキルにまとめる（蒸留） | nuwa-skill（女媧） | `.claude/skills/nuwa-skill`。先に `references/857-rules.md` を読む。Claudeの利用枠を大きく使うため、対象・規模・想定消費を示して承認を取る。結果は公開リポジトリに置かず、内部利用だけ。Robertの判断は robert スキルを優先 |
| 3D資産（人物・車・商品の固定） | Blender（MCP） | 接続できない場合は報告して止まる |
| 営業先選定・打診文・提案資料・コピー・集客設計 | Marketing Skills（52スキル） | 統合済み（`.claude/skills/`、2026-12-16）。image は有料API（OpenAI／Replicate）のため除外 |
| Instagram運用（ig-reel以外の12スキル） | Instagramエージェントスキル | 統合済み（`.claude/skills/ig-*`、2026-12-16）。`~/.claude/instagram/` の voice・log・swipe・plan はPCにのみあり、無ければ読まずに進む |
| ミニチュア人形3Dアニメのテイスト | ミニチュア人形リアリズム テイストキット | `taste/miniature-doll-3d/`。先に `README.md`（質感・光・プロンプト）と `characters.md`（Higgsfield登録キャラ4人）を読む。標準はオシャレ版、疲れ顔は変化劇のビフォーだけ。生成はクレジットを使うので見積もりを見せて承認を取る |
| 冒頭フックの型 | Hook Library | 未作成。当面は `.claude/skills/ig-reel/hooks.json` を使う |
| トーキングヘッド動画をReels化 | ghost-editor | 未構築・出どころ未確定。報告して止まる |
| Seedance映像生成（量産レーン） | BytePlusパイプライン | 未構築。プロンプトだけなら Commercial Pipeline |

### 運用ルール
- 冒頭フックはカテゴリを変えて3案出す（studio-lite では5案以上）。同じカテゴリの言い換えは出さない
- 警告・煽り系フックは産後・医療寄りの文脈では使わない
- 数字・成果の約束は実測値・裏付けがある場合のみ。保証・最上級表現は禁止
- 講座ドラマは感情優先・間を活かす落ち着いた演出。アクロバティックなスピード演出は提案動画・PVのみ
- 完了報告には、使用したスキル名を必ず含める
