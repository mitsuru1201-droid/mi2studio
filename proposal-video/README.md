# 857 STUDIO 提案動画

講座・資格スクール運営法人向けの営業メールに添付する提案動画です。Remotion（React）で組んでおり、
文字・数字・図はすべて編集で載せています。生成映像には文字を描かせていません。

## 納品ファイル

| ファイル | 内容 |
|---|---|
| `857-proposal-video-main.mp4` | 本編 16:9 / 1920×1080 / H.264 / 約70秒 |
| `857-proposal-video-mail.mp4` | 本編と同内容のメール添付版（10MB以下に再圧縮） |
| `857-proposal-video-vertical.mp4` | 縦 9:16 / 1080×1920 / 約30秒（フック＋実績＋CTA） |
| `857-proposal-video-thumb.png` | サムネイル 16:9（タイトル文字は編集で追加） |
| `nobgm/857-proposal-video-main-nobgm.mp4` ほか | BGM なし版（ナレーションと効果音は残す。後から別の音楽を当てる用） |

## プレースホルダー（未確定のため仮表示）

| 表示 | 場所 | 差し替え方 |
|---|---|---|
| `[連絡先をここに入力]` | 本編・縦版の最後（CTA の 857 STUDIO ロゴの下） | `src/config.ts` の `CONTACT` を書き換えて再レンダリング |
| LINE URL | 画面には出していません | 載せる場合は `src/sections/Cta.tsx` の連絡先ボックスに行を追加 |

## カットの差し替え（カット1・カット4 は独立）

- カット1（フック 0–5秒）: `src/sections/Hook.tsx`
- カット4（実績 40–58秒）: `src/sections/Results.tsx`。数字は冒頭の `FACTS` に集めています。
- 各セクションの開始フレームと長さ: `src/config.ts` の `MAIN`（本編）と `VERT`（縦版）
- ナレーションの位置: `src/config.ts` の `VO_OFFSET` / `VO_LEN`、字幕の時刻: `src/captions.ts`

ナレーションを録り直す場合は `public/audio/vo/c1.mp3`〜`c5.mp3` を差し替え、`src/captions.ts` の時刻を合わせてください。

## 数字のルール（確定済み・変更しない）

根拠の数字は次の3つだけです（2026年12月6日実測、自社IP）。

- 90日で再生 10,624,646 回 → 画面では「再生1,000万回超」と DigitRoll で 10,624,646
- Accounts reached 3,125,004 → 画面では「312万アカウントに到達」
- フォロワー 3,761 人

自社IPのアカウント名は出していません（「自社IP」とのみ表記）。スクリーンショットは使っていません。

## レンダリング

```bash
npm install
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell   # 環境に合わせて
npx remotion render src/index.ts Main out/main.mp4 --browser-executable=$B
npx remotion render src/index.ts Vertical out/vertical.mp4 --browser-executable=$B
npx remotion render src/index.ts Main out/main-nobgm.mp4 --props='{"bgm":false}' --browser-executable=$B
npx remotion render src/index.ts Vertical out/vertical-nobgm.mp4 --props='{"bgm":false}' --browser-executable=$B
npx remotion still  src/index.ts Thumb 857-proposal-video-thumb.png --browser-executable=$B
# 音量を -16 LUFS に整えて納品名で保存し、メール版（2パス 900kbps、10MB以下）を作る
bash scripts/finalize.sh
# 字幕＝台本の一致・禁止表現のチェック
node scripts/qc-text.mjs
```

効果音は `python3 scripts/make-sfx.py` で再生成できます。

## 素材と権利

| 素材 | 出典 |
|---|---|
| 実写風映像（`public/clips/c1–c10.mp4`） | Higgsfield / Seedance 2.5 で生成（text-to-video、720p、4秒、音声なし）。プロンプトに「文字・看板・ロゴなし」を指定し、全カットを目視で確認済み |
| ナレーション | ElevenLabs（eleven_v4）。声：Yusuke - Calm Japanese Business Narration |
| BGM | "House Vibez" Lily J / Mixkit（Mixkit Stock Music Free License）https://mixkit.co/free-stock-music/ |
| 効果音 | `scripts/make-sfx.py` で合成した自作音（第三者の権利なし） |
| 書体 | Noto Sans JP、Anton（いずれも SIL Open Font License） |

## 制作メモ（判断の記録）

- 演出は video-shotcraft スキルのショットカードを使用：text-as-mask（冒頭「受講生」の文字マスク）、
  slam-entrance A/B（問いかけカードのスナップ、「集客」「撮影不要」「再生1,000万回超」の打ち込み）、
  crash-zoom-punch（2回）、tear-streak（セクション間のグリッチ転換）、DigitRoll（数字のカウントアップ）。
- スピード優先の指示に合わせ、フックは 1〜2 秒刻みで切り替えています。スキルの「ゆっくり」寄りの指針より速いですが、
  重要な文字（問いかけ・数字・価格・CTA）は 1 秒以上止めて読めるようにしています。画面全体の揺れは 3 回、クラッシュズームは 2 回までに抑えています。
- 「857 STUDIO」の読みはナレーションで「ハチゴーナナ スタジオ」としています（要確認。違う場合は c3.mp3 を録り直し）。
- 「LINE」は台本と導線図の指定どおり文字でのみ表記し、ロゴやブランドカラーは使っていません。
- 縦版（30秒）は台本どおり「フック＋実績＋CTA」。実績は再生数と運用事例までで、3 枚の数字カード（本編 52–58 秒）は入れていません。
- 再生数のカウントアップは、回転中の途中の数字が読めないようぼかしをかけ、止まった 10,624,646 だけがはっきり見えるようにしています。
- 独立レビュー（別エージェントによる終検）で出た指摘を反映済み：冒頭「受講生」の可読性、0 が並ぶ静止の排除、縦版の文字の重なり、注記の文字サイズ、（税別）の表示時間、静止カットへの緩い寄り。
