# アカネ AI動画制作 PV

株式会社アカネソリューションズの「AI動画制作」を紹介する PV です。空 → 海 → 宇宙 → 車 → いろいろな世界、と止まらずに渡るモンタージュ。
Remotion（React）で組み、文字はすべて編集で載せています。生成映像には文字を描かせていません。

## 納品ファイル

| ファイル | 内容 |
|---|---|
| `akane-pv-main.mp4` | 本編 16:9 / 1920×1080 / H.264 / 45.5 秒 |
| `akane-pv-mail.mp4` | 本編と同内容のメール添付版（10MB 以下に再圧縮） |
| `akane-pv-vertical.mp4` | 縦 9:16 / 1080×1920 / 30.2 秒（本編の見せ場の再編集） |
| `akane-pv-thumb.png` | サムネイル 16:9（タイトル文字は編集で追加） |
| `nobgm/` | BGM なし版（効果音は残す。後から別の音楽を当てる用） |

## プレースホルダ

| 表示 | 場所 | 差し替え方 |
|---|---|---|
| 点線の枠に「LOGO」 | 本編・縦版の最後（社名の上） | ロゴ画像を `public/logo.png` に置き、`src/config.ts` の `LOGO_FILE` を `'logo.png'` にして再レンダリング |

## 構成（本編・拍＝0.4616 秒）

| 拍 | 秒 | 画面 | テロップ |
|---|---|---|---|
| 0–7 | 0–3.2 | 雲を突き抜けて上昇（音楽のドロップで開始） | なし |
| 7–22 | 3.2–10.2 | 雲海 → 急降下 → 海面へ突入 → サンゴ礁・魚群 → 回転しながら光の水面へ | 空も。→ 海も。 |
| 22–39 | 10.2–18.0 | 白い閃光で星の流れへ → 星雲 → 環のある惑星 → 無重力の浮遊 → 大気圏へ急降下 | 宇宙も。 |
| 39–62 | 18.0–28.6 | 海岸線の道（ドローン追走）→ 並走 → 車内 → 夜の街のドリフト | 車も。 |
| 62–64 | 28.6–29.5 | 音楽の切れ目：「ぜんぶ、」の文字の中で世界が切り替わる | （ぜんぶ、） |
| 64–83 | 29.5–38.3 | 2 回目のドロップ：街・工場・料理・人の表情・桜・雪→紅葉・職人 | ぜんぶ、映像にできる。 |
| 83–92 | 38.3–42.5 | 全世界のコラージュ → 中心へ吸い込み | 撮影では届かない映像を。 |
| 92– | 42.5–45.5 | 最後のキックで白閃 → ロゴ＋社名 | 株式会社アカネソリューションズ |

カットの表は `src/Main.tsx` の `MAIN_SHOTS`（本編）と `VERT_SHOTS`（縦版）。拍で書いてあるので、音楽に合ったまま並べ替えられます。

## レンダリング

```bash
npm install
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell   # 環境に合わせて
npx remotion render src/index.ts Main out/main.mp4 --browser-executable=$B
npx remotion render src/index.ts Vertical out/vertical.mp4 --browser-executable=$B
npx remotion render src/index.ts Main out/main-nobgm.mp4 --props='{"bgm":false}' --browser-executable=$B
npx remotion render src/index.ts Vertical out/vertical-nobgm.mp4 --props='{"bgm":false}' --browser-executable=$B
npx remotion still  src/index.ts Thumb akane-pv-thumb.png --browser-executable=$B
bash scripts/finalize.sh   # 音量を整えて納品名で保存し、メール版（10MB 以下）を作る
```

## 素材と権利

| 素材 | 出典 |
|---|---|
| 実写風映像（`public/clips/c*.mp4`） | Higgsfield / Seedance 2.5 で生成（text-to-video、720p、4 秒、音声なし）。プロンプトに「文字・ロゴ・エンブレムなし」を指定し、全カットを目視で確認 |
| BGM | "Cat Walk" Arulo / Mixkit（Mixkit Stock Music Free License）https://assets.mixkit.co/music/371/371.mp3 。video-shotcraft スキル同梱の BGM 候補から。2 つのドロップをつなぎ、曲本来の最後のキックで終わるよう編集（`public/audio/bgm.wav`、縦版は `bgm-vertical.wav`） |
| 効果音 | `scripts/make-sfx.py` で合成した自作音（第三者の権利なし） |
| 書体 | Noto Sans JP（SIL Open Font License） |

## 使ったスキル

- **video-shotcraft**（演出の中心）：shot-transitions（whip-pan 甩镜・flash-cut）、crash-zoom-punch、beat-cut-moves、
  text-as-mask（「ぜんぶ、」の文字窓）、slam-entrance-moves（テロップの一字ずつの砸ち込み）、panel-grid-moves / wall-reveal（コラージュ）、
  white-flash-logo-simplify-cut（ロゴの立ち上がり）、music-beat-sync（拍の網の実測と、全カットの拍への固定）、aesthetic-rules（自己点検）
- **video**：AI 映像生成のプロンプト設計と、生成＋プログラム編集の組み立て
- **media-use**：音量の整え（loudnorm）と書き出しの手順
- **hyperframes**：参照のみ（今回は前作と同じ Remotion で組んだため不使用）

## 制作メモ（判断の記録）

- 「アクロバット」は、アクロバティックでスピード感のある動画という意味（依頼者確認済み）。カメラの動きを止めないよう、
  前のカットの最後の 4 フレームと次のカットの最初の 7 フレームを同じ方向に動かし、その間だけ動きの方向に沿ったブラーをかけています
  （甩り・突入・回転・閃光の 4 式）。生成映像そのものにも急上昇・急降下・ロールの動きを指定しています。
- aesthetic-rules の R3（「ゆっくり寄り」）には意図して反しています。依頼が前作以上のスピードのため、カットは 1〜3 拍（0.46〜1.4 秒）。
  その代わりテロップは 1.4〜4 秒、一字ずつ打ち込んで読める長さを残しています。
- 宇宙飛行士の生成は 3 回目で採用（c22・逆光のシルエット）。1 回目は国旗のワッペン、2 回目は胸のパネルに文字らしき模様が出たため不採用。
- 最終チェック（別の目による通し確認）で、最初の車 3 カットが実在車に見えると判明（赤い車の前フェンダーに実在ブランドの盾形エンブレム、黒い車と銀の車も形が実在車種に近い）。
  3 カットとも「実在しない一品物のコンセプトカー」として作り直し（c23・c24・c25）、全カットを差し替えました。
  赤い車（c23）の鼻先には、どの実在ブランドとも違う小さな三角の印があります（1080p で 12px ほど）。
- 職人のカットは、顔が実在の俳優に似て見えたため、手元だけのカット（c26・鉋がけ）に作り直しました。
- 海面のカット（c3）は途中で撮影ドローンが写り込むため、写らない区間だけを使っています（0–1.7 秒・2.2 秒以降）。
- サムネイルには表題のほかにサービス名「AI動画制作」の札を入れています（本編のテロップには入れていません）。不要なら `src/Thumb.tsx` で消せます。
