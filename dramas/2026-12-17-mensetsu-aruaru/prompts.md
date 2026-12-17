# 第1話「逆質問」動画プロンプトとモデル比較（2026-12-17）

使ったスキル：video（モデルの選び方）、character-master-portrait（型4：参照つきマルチショット動画）、waviboy-drama（カット割りとルック）

## 参照画像（全ブロック共通、4枚）

| 番号 | 中身 | ジョブID | 使い方 |
|---|---|---|---|
| @Image 1 | 会議室 #2 | f3a2b989-730f-467e-8944-f05c9f376290 | 場所・色・光だけ。1フレーム目にはしない |
| @Image 2 | 黒田 シート v2 #1 | 0200e9bb-1c87-4ef3-8390-830c173db765 | 顔と服 |
| @Image 3 | 森 シート v2 #4 | 6a2de9dd-3432-469f-b7b8-8c860a273dcc | 顔と服 |
| @Image 4 | ミナミ シート v2 #5 | c2f5189d-7417-492e-9315-4aaa0fcdc9ee | 顔と服 |

会議室 #2 は応募者のいすが机の端の横にある。動画では立ち位置をプロンプトで決め直す：**面接官2人は窓を背にした奥の側、応募者は手前の側の中央に1人で座って面接官と向き合う**。

## ブロック分け（台本の21カット → 3本＋仕上げ）

| ブロック | 台本のカット | 長さ | 中身 |
|---|---|---|---|
| A | 1〜8 | 12秒 | 逆質問3つ（離職率 → 行き先 → 何年目 → なぜ辞めない） |
| B | 9〜15 | 12秒 | 間 → 黒田「私も聞きたい」→ 罠 → 逆転 → 立ち上がって判子を取る |
| C | 16〜20 | 8秒 | 判子 → 「ご連絡します」→ 森「連れてって」→ 黒田が固まる |
| 仕上げ | 21 | 1.2秒 | エンドカードは HyperFrames で作る（生成しない） |

台本どおりの秒数でブロックの境目を切ると約31秒になる。カットの細かい秒は編集で詰める。

**最初のテスト：ブロックAだけ**を1本。顔の固定、立ち位置、日本語の口の動きの3点を見てから、BとCに進む。

---

## ブロックA（12秒）

```
FORMAT: Vertical 9:16 frame containing a letterboxed widescreen picture (black bars top and bottom). 12 seconds, 8 shots, hard cuts. Live-action cinematic drama, no music.

STYLE: Shot on Kodak Vision3 250D, spherical lenses, soft halation on highlights (1/4 Black Pro-Mist). Daylight only from a large high-rise window, blown-out white city outside. Cold palette: ultramarine wool carpet, bluish frosted-glass partitions, white terrazzo table. The only warm accent is a small vermilion inkpad and hanko case on the table edge. Dry, deadpan corporate comedy. Locked-off camera at seated eye level except one whip pan.

REFERENCES:
@Image 1 = LOCATION, BLOCKING AND GRADE ONLY, not the first frame. Keep the room, window, table and colours. Re-block it: the two interviewers sit side by side on the FAR side of the terrazzo table with the window behind them; the applicant sits alone on the NEAR side, centred, facing them.
@Image 2 = KURODA, 52, HR director (left interviewer). Midnight-navy double-breasted suit, black turtleneck, salt-and-pepper swept-back hair, trimmed beard, mole under left eye.
@Image 3 = MORI, 24, junior HR (right interviewer). Oversized sky-blue striped shirt buttoned to the top, cream cable-knit vest, navy lanyard, round eyes, cowlick.
@Image 4 = MINAMI, 29, applicant. Oversized black blazer open, black knit top, cobalt satin midi skirt, gold hoops, loose waves, winged liner, red lips, freckles.
Ignore the grid layout and text labels on the character sheets.
Use every character sheet to restore each face precisely in every shot, at every angle and distance.

VIDEO PROMPT:
[0.0–1.5s] Shot 1: Frontal symmetrical close-up of MINAMI, 85mm, perfectly centred, calm and expressionless. She says: {質問を3つだけ。}
[1.5–3.0s] Shot 2: Same framing, she continues: {御社の3年離職率は？} — then a fast whip pan to the right.
[3.0–4.3s] Shot 3: The whip lands on MORI, three-quarter close-up, 85mm. He blinks, caught off guard: {…3割くらいです}
[4.3–5.6s] Shot 4: MINAMI in profile, medium-wide 35mm, KURODA's shoulder soft in the foreground. {辞めた3割は、どこへ？}
[5.6–7.0s] Shot 5: KURODA, three-quarter medium, 50mm, a slight tightening of the jaw. {…同業他社に}
[7.0–8.4s] Shot 6: MINAMI close-up, 100mm, a white teacup soft in the foreground. {森さんは何年目ですか}
[8.4–9.6s] Shot 7: MORI close-up, straightening slightly. {2年目です}
[9.6–12.0s] Shot 8: Frontal symmetrical wide, 35mm, MINAMI small and centred on the near side, both interviewers across the table. She asks evenly: {なぜ、まだ辞めないんですか？}

AUDIO: Quiet room tone, faint air-conditioning hum, distant city. A soft whoosh on the whip pan. No music.

VOICES:
MINAMI: calm, low, polite standard Japanese, never raises her voice.
MORI: young male, soft, slightly unsure.
KURODA: deep, measured, mature male, clipped.

CONSISTENCY: Same faces, hair and outfits in every shot. Interviewers always on the far side with the window behind them, applicant always on the near side. Only one teacup, the vermilion inkpad stays on the table edge.

NEGATIVE PROMPT: no music, no on-screen text, no subtitles, no logos, no extra people, no face drift, no outfit changes, no warm golden grade, no handheld shake, no slow motion.
```

## ブロックB（12秒）

```
FORMAT: Vertical 9:16 frame containing a letterboxed widescreen picture. 12 seconds, 7 shots, hard cuts. No music.

STYLE: (same as Block A)

REFERENCES: (same four images and notes as Block A)

VIDEO PROMPT:
[0.0–1.6s] Shot 1: MORI close-up, silent. His eyes flick sideways toward KURODA and back.
[1.6–3.2s] Shot 2: KURODA frontal medium, a long beat, then quietly: {…それは、私も聞きたい}
[3.2–4.8s] Shot 3: Two-shot of the interviewers, 35mm. MORI slowly turns his head to stare at KURODA. Silence.
[4.8–6.6s] Shot 4: KURODA three-quarter close-up, 85mm, regaining control, firm: {面接しているのは、こちらだ}
[6.6–8.4s] Shot 5: MINAMI frontal close-up, unbothered, a tiny nod: {はい。なので結果は…}
[8.4–9.8s] Shot 6: Wide 24mm from low behind the table end. MINAMI stands up for the first time, smoothing her blazer.
[9.8–12.0s] Shot 7: Same wide. She reaches to the table edge, picks up the vermilion inkpad and a small hanko, and slides KURODA's evaluation sheet toward herself.

AUDIO: Room tone, chair creak when she stands, the small click of the hanko case opening. No music.

VOICES: (same as Block A)

CONSISTENCY: (same as Block A). The evaluation sheet is a plain white A4 sheet in front of KURODA.

NEGATIVE PROMPT: (same as Block A), no readable writing on the paper.
```

## ブロックC（8秒）

```
FORMAT: Vertical 9:16 frame containing a letterboxed widescreen picture. 8 seconds, 5 shots, hard cuts. No music.

STYLE: (same as Block A)

REFERENCES: (same four images and notes as Block A)

VIDEO PROMPT:
[0.0–1.0s] Shot 1: Top-down insert close-up: a vermilion hanko presses firmly onto the blank white sheet and lifts, leaving a round red mark with no legible characters.
[1.0–3.2s] Shot 2: MINAMI frontal close-up, standing, KURODA's dark silhouette soft in the foreground. Politely: {1週間以内に、こちらからご連絡します}
[3.2–4.4s] Shot 3: Wide. She gives a small bow and walks toward the door.
[4.4–6.6s] Shot 4: MORI close-up. He slowly raises his hand, serious: {…僕も連れてってください}
[6.6–8.0s] Shot 5: KURODA close-up, completely frozen, eyes fixed on the red mark. Silence.

AUDIO: A crisp hanko thud on Shot 1, footsteps on carpet, the door handle. No music.

VOICES: (same as Block A)

CONSISTENCY: (same as Block A)

NEGATIVE PROMPT: (same as Block A), no characters or kanji inside the red stamp mark.
```

- 印影の文字、字幕、エンドカードは仕上げ（HyperFrames）で重ねる
- 送るときは「(same as Block A)」の所をブロックAの文に置き換えた全文にする

---

## モデル比較（Higgsfield、2026-12-17 時点）

見積もりは同じ条件：参照画像4枚、9:16、15秒。

| モデル | 参照画像 | 音声・台詞 | 長さ | 画質 | 15秒の見積もり | この企画への向き |
|---|---|---|---|---|---|---|
| **Seedance 2.5**（既定） | ○ 複数枚、キャラ固定・マルチショット向き | ○ 音声つき生成 | 4〜30秒 | 480p／720p／1080p／4K | 480p 45／720p 105／1080p 240 | **推し**。複数人の顔固定とカット割りが一番得意 |
| Seedance 2.5 Flash | ○ | ○ | 4〜30秒 | 480p／720p | 720p 75 | 安い版。下書き向き |
| Seedance 2.0 | ○ | ○ | 4〜15秒 | 〜4K | 720p 67.5 | 一世代前。15秒まで |
| Cinema Studio 4.0 | ○ | ○ | 4〜30秒 | 〜1080p | 720p 105 | カメラや光を自動で演出する。台本どおりのカット割りから外れやすいおそれ |
| MAGI-2 | ○（1フレーム目とは併用不可） | ○ | 4〜30秒 | 1080p固定 | 37.5 | 安くて1080p。描写が遅い。比較用に1本試す価値あり |
| MiniMax H3 | ○ | ○ | 4〜15秒 | 2K | 30 | いちばん安い。表情に強いが15秒まで |
| Kling 4.5 Preview | × 参照画像つきの依頼には使わない（Higgsfieldの指定） | — | 3〜45秒 | 〜1080p | — | 今回は対象外 |
| Veo | Higgsfieldの一覧に無い | — | — | — | — | 今回は使えない |

### 日本語の口の動き
- AI動画は日本語のリップシンクが弱い（857の決まりごと）。台詞は短く切ってある
- 口が合わなかったときの直し方：声を別に作る（Fish Audio など）→ **Sync Lipsync 3**（Higgsfield の `sync_so`）で口だけ合わせ直す。費用は別にかかるので、その時に見積もる

### 推奨の進め方
1. **ブロックAを Seedance 2.5、480p の下書き**で1本（12秒・480pの見積もり **36クレジット**）
2. 顔・立ち位置・口の動きが良ければ、同じプロンプトを720pか1080pで本番生成
3. 比較したい場合だけ、MAGI-2（37.5）か MiniMax H3（30）で同じブロックAを1本
4. B・Cは、Aで決めたモデルと画質で生成

残高 3,921.99 クレジット（前回確認時）。
