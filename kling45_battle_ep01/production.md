# 歌舞伎町 格闘アニメ ep01 制作記録

状態：台本 v5（20秒・ボスと一騎打ち・場所が変わる高速版）**確定**。マスター5枚承認済み。20秒Draftは1回目で合格。**1080p本番も1回目で完成**（`final_1080p.mp4`、大場さんの視聴確認待ち）。旧版は `production_v3.md`（手下戦・36秒）と `production_v4.md`（一騎打ち・36秒）。

- モデル：Kling 4.5 Preview（Higgsfield、Precision、9:16、20秒）
- 手下3人は今回出ない

## 芯になる仕掛け

路地裏 → 大通り → ビルの壁 → 屋上 → 落下 → 大通り、と止まらずに場所が変わる。止まるのはShot 13の1回だけ。缶を潰された左手が、ボスの拳を止める。

## 続きものの引き

最後に謎の人物 STRANGER を黒い影だけで出す。髪に主人公と同じ赤い筋が1本ある。立っているのは、さっきまで2人が戦っていた屋上。缶を落としたのもこの人物。冒頭で瞬きもしなかった主人公が、初めて動揺して終わる。正体は決めていない。顔を出す回までにマスター画像を作る。「つづく」の文字は生成せず、編集で載せる。

## ショットリスト

| # | 秒 | 場所 | 動き | カメラ |
|---|---|---|---|---|
| 1 | 0.0–1.1 | 路地裏 | ボスの拳が顔のすぐ横の自販機を潰す。主人公は瞬きもしない | 固定 |
| 2 | 1.1–1.8 | 路地裏 | 飛び出した白い缶を、左手でつかむ | 固定 |
| 3 | 1.8–2.8 | 路地裏 | ボスの高速連打。下がりながら全部かわす。缶は水平のまま | 高速で並走 |
| 4 | 2.8–3.8 | 路地裏→大通り | ボスの体当たり。シャッターを突き破り、2人とも大通りへ飛び出す | 固定 |
| 5 | 3.8–4.9 | 大通り | ボスが無地の立て看板を引き抜き、横なぎに振る | 一気に寄る |
| 6 | 4.9–5.9 | 大通り | その看板に飛び乗り、上を3歩走ってボスへ突っ込む | 並走・傾いた画 |
| 7 | 5.9–6.8 | 大通り | 回転かかと蹴りが顎に入る。ボスは倒れない | 蹴りに合わせて振る |
| 8 | 6.8–7.8 | 大通り→壁 | ボスが足首をつかみ、ビルに沿って真上へ放り投げる | 見上げて追う |
| 9 | 7.8–8.9 | ビルの壁 | 主人公が壁を駆け上がり、ボスが窓を踏み割りながら真後ろを追う | 壁に沿って並走 |
| 10 | 8.9–9.9 | 屋上 | 満月の屋上。ボスが空から降ってきて、床が円形に割れる | 固定 |
| 11 | 9.9–10.7 | 屋上 | ボスが左手の缶を奪い、一握りで潰す | 固定 |
| 12 | 10.7–11.4 | 屋上 | 拳が画面いっぱいに迫る | 固定・主観 |
| 13 | 11.4–12.6 | 屋上 | この動画で唯一の静止。缶を持っていた左の掌で、拳が止まる | 固定・静止 |
| 14 | 12.6–13.7 | 屋上 | その腕のまま背負い投げ。巨体が満月を横切り、屋上の外へ | 弧に沿って回り込む |
| 15 | 13.7–14.8 | 落下 | 主人公も飛び降りる。ネオンの間を真っ逆さまに落ちながら打ち合う | 一緒に落ちる |
| 16 | 14.8–15.8 | 落下 | かかとを胸に叩き込む。ボスがはるか下の道路へ撃ち出される | 見下ろし・固定 |
| 17 | 15.8–16.7 | 大通り | 道路に激突。ネオン色の水が輪になって跳ね上がる | 固定 |
| 18 | 16.7–17.8 | 大通り | 急に静か。立つ主人公の左手に、はるか上から新しい白い缶が落ちてくる | 固定 |
| 19 | 17.8–19.0 | 屋上 | さっきまで戦っていた屋上に、黒い影だけの謎の人物。髪に、主人公と同じ赤い筋が1本 | 見上げ・固定 |
| 20 | 19.0–20.0 | 大通り | 主人公が初めて目を見開く。黒い墨が閉じ、画面の外で缶が落ちる音 | 固定 |

## 参照画像

| 番号 | 内容 | 状態 |
|---|---|---|
| image_1 | FIGHTER `4f20ec8c-27a7-4c5d-994e-c7d2de78a56b` | マスター承認済み |
| image_2 | BOSS `d1c32f1b-67c0-4cde-9ff0-36353da20143` | マスター承認済み |
| image_3 | 路地裏 `2992e1c8-32af-4468-80ee-81584c18f3dd` | マスター承認済み |
| image_4 | 大通り `595b6718-c9a0-4ad7-9d61-11c5d9910350` | マスター承認済み（1K下書きをそのまま採用） |
| image_5 | 屋上 `d43c5667-ff4c-4d05-8de0-30083a8659ab` | マスター承認済み（1K下書きをそのまま採用） |

## 本編プロンプト（20秒）

```text
Style: Japanese fashion-illustration manga, 2D animation, vertical 9:16. Bold black ink outlines, solid ink masses, flat colour, no gradients. Kabukicho at night, wet asphalt, deep navy sky, magenta and amber neon as blank colour shapes, always darker and less saturated than the characters. Sound effects only. Very fast pace, hard cuts, strong speed lines.

<<<image_1>>> = FIGHTER: silver bob hair, one red streak on her own right side, turquoise and cobalt blouson, black trousers.
<<<image_2>>> = BOSS: slicked black hair, scarred cheek, vermilion double-breasted suit, black shirt.
<<<image_3>>> = ALLEY: narrow Kabukicho back alley, one plain vending machine, one steel shutter.
<<<image_4>>> = STREET: wide empty Kabukicho street between tall buildings, blank neon signs.
<<<image_5>>> = ROOFTOP: flat concrete rooftop above the same street, huge full moon.

RULES: Exactly two people, one FIGHTER and one BOSS, no crowd, no cars. STRANGER appears only in Shot 19, always as a solid black silhouette. BOSS is much taller and wider than FIGHTER in every shot. The white can stays in FIGHTER's LEFT hand from Shot 2 to Shot 10. Shot 11 destroys it. A new can appears only in Shot 18. Bodies fly in the direction they were hit. Costume colours never swap. No dialogue, no lip movement, no blood, no text, no logo, no music.

Shot 1 (0.0-1.1s): ALLEY. Medium shot, front. <<<image_2>>> BOSS (vermilion suit)'s fist smashes into the vending machine right beside <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s head. She does not blink. Camera locked. Sound: one huge metal crunch.
Shot 2 (1.1-1.8s): ALLEY. Close-up insert. One plain white can shoots out of the broken machine and <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s LEFT hand catches it. Camera locked. Sound: a can slapped into a palm.
Shot 3 (1.8-2.8s): ALLEY. Medium side view. <<<image_2>>> BOSS (vermilion suit) throws a rapid flurry of punches. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) slips every one while stepping backwards, white can level in her left hand. Fast tracking with them. Sound: rapid air cuts.
Shot 4 (2.8-3.8s): STREET. Wide from outside the alley. The closed steel shutter bursts outwards as <<<image_2>>> BOSS (vermilion suit) tackles <<<image_1>>> FIGHTER (turquoise and cobalt blouson) through it and out onto the wide street. Camera locked. Sound: shutter explosion.
Shot 5 (3.8-4.9s): STREET. Medium shot, front. <<<image_2>>> BOSS (vermilion suit) rips a tall blank signboard out of the pavement and swings it sideways, edge toward the camera. Fast push-in toward him. Sound: heavy air cut.
Shot 6 (4.9-5.9s): STREET. Side wide, tilted horizon. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) leaps onto the swinging signboard and runs three steps along it toward <<<image_2>>> BOSS (vermilion suit), white can in her left hand. Tracking at her speed. Sound: three fast boot steps.
Shot 7 (5.9-6.8s): STREET. Low angle. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) lands one spinning heel kick across <<<image_2>>> BOSS (vermilion suit)'s jaw. He stays on his feet. Whip pan with the kick. Sound: one clean crack.
Shot 8 (6.8-7.8s): STREET. Worm's-eye, straight up. <<<image_2>>> BOSS (vermilion suit) catches <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s ankle and hurls her straight up along the face of a tall building. Camera tilts up with her. Sound: rising rush of air.
Shot 9 (7.8-8.9s): BUILDING FACE. View turned sideways so the wall looks like the ground. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) runs up the vertical building face and <<<image_2>>> BOSS (vermilion suit) sprints up right behind her, windows cracking under his shoes. Fast tracking along the wall. Sound: pounding steps, cracking glass.
Shot 10 (8.9-9.9s): ROOFTOP. Wide, huge full moon behind. <<<image_2>>> BOSS (vermilion suit) drops out of the sky and lands in front of <<<image_1>>> FIGHTER (turquoise and cobalt blouson), the concrete cracking in a ring around him. Camera locked. Sound: concrete blast.
Shot 11 (9.9-10.7s): ROOFTOP. Extreme close-up. <<<image_2>>> BOSS (vermilion suit)'s hand snatches the white can from <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s left hand and crushes it flat. Camera locked. Sound: can crushed in one squeeze.
Shot 12 (10.7-11.4s): ROOFTOP. POV of the fighter. <<<image_2>>> BOSS (vermilion suit)'s fist rockets straight at the camera until it covers the frame. Camera locked. Sound: rushing air.
Shot 13 (11.4-12.6s): ROOFTOP. Medium shot. Complete stillness. The fist is stopped dead in <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s open LEFT palm, the hand that held the can. A ring of ink drops hangs in the air. Camera locked. Sound: single deep impact, then silence.
Shot 14 (12.6-13.7s): ROOFTOP. Low angle. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) throws <<<image_2>>> BOSS (vermilion suit) over her shoulder by the held arm, off the edge of the roof. His huge body arcs across the full moon. Orbit following the arc. Sound: cloth whip, rushing air.
Shot 15 (13.7-14.8s): MID-AIR between two buildings. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) dives after <<<image_2>>> BOSS (vermilion suit). Both plunge headfirst between blank neon signs, trading fast blows. Camera falls with them. Sound: roaring wind, rapid hits.
Shot 16 (14.8-15.8s): MID-AIR. High angle looking down. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) drives one heel straight down into <<<image_2>>> BOSS (vermilion suit)'s chest. He shoots away from her toward the street far below. Camera locked. Sound: one cannon-like hit.
Shot 17 (15.8-16.7s): STREET. Wide. <<<image_2>>> BOSS (vermilion suit) hits the street on his back. The wet asphalt bursts into a ring of water, flat magenta and amber. He stays down. Camera locked. Sound: ground-shaking boom.
Shot 18 (16.7-17.8s): STREET. Medium shot. Sudden quiet. <<<image_1>>> FIGHTER (turquoise and cobalt blouson) stands still in falling water drops. One new plain white can drops from high above into her open LEFT hand. Camera locked. Sound: a can slapped into a palm, then silence.
Shot 19 (17.8-19.0s): Worm's-eye wide, looking up from the street. STRANGER stands on the rooftop edge in front of the full moon: a slim, solid black silhouette with long loose hair moving in the wind and one single red streak. No face visible. Camera locked. Sound: wind, one low hum.
Shot 20 (19.0-20.0s): Extreme close-up. <<<image_1>>> FIGHTER (turquoise and cobalt blouson)'s eyes widen for the first time. Solid black brush ink closes in from all four edges until the frame is fully black. Camera locked. Sound: a can hits wet asphalt off screen, then silence.

Total duration 20 seconds.
```

## 背景プロンプト（参照画像は路地裏マスター）

```text
大通り：Redraw in exactly the drawing style of the reference image: Japanese manga background, clean flat cel colour, every surface one flat tone plus one hard-edged shadow shape, bold black ink outlines, solid black shadow masses, no gradients, no glow, no texture. Same palette: flat slate blue-grey buildings, grey-violet wet ground, deep navy sky, plain cream full moon, blank neon signs in flat magenta, pink, amber and cream. Empty location, no people, no cars. No text, no letters, no symbols, no logo, no turquoise, no red. New location: a wide empty Kabukicho street in Shinjuku, Tokyo, at night. Eye-level one-point perspective down the middle of the street, tall narrow buildings on both sides densely covered with many blank vertical neon signboards, a closed steel shutter at the left, one tall freestanding blank signboard on the right pavement, wide open wet asphalt in the foreground with simple flat angular neon reflections.

屋上：Redraw in exactly the drawing style of the reference image: Japanese manga background, clean flat cel colour, every surface one flat tone plus one hard-edged shadow shape, bold black ink outlines, solid black shadow masses, no gradients, no glow, no texture. Same palette: flat slate blue-grey buildings, grey-violet wet ground, deep navy sky, plain cream full moon, blank neon signs in flat magenta, pink, amber and cream. Empty location, no people, no cars. No text, no letters, no symbols, no logo, no turquoise, no red. New location: the flat concrete rooftop of a tall building in Kabukicho, Shinjuku, Tokyo, at night. Low eye-level view across a wide open empty roof floor to a low parapet edge, a very large full moon filling the sky behind, one water tank and a few air conditioner units at the far left, tops of neighbouring buildings with blank neon signs glowing in flat colour below the edge.
```

## 生成記録

| 版 | 変更点 | 検品結果 | クレジット |
|---|---|---|---|
| 色の下書き 敵A `628cf340` | くすんだ配色 | 顔・体型・線は原本どおり。紫が暗く夜景に沈みそう | 0.5 |
| 色の下書き 敵B `ee656d12` | 鮮やかな配色 | 顔・体型・線は原本どおり。推奨 | 0.5 |
| 色の下書き 路地A `ef2c55c0` | 目線の高さ | 配置は指定どおり。グラデーションが入り、全体が暗い | 0.5 |
| 色の下書き 路地B `7ce2cd13` | 低い位置＋満月 | 提灯が赤くボスの色とぶつかる。自販機が傾き中身が空 | 0.5 |
| 清書 敵 `e5a3d955` | 原本の線画＋下書きBの色、2K・中画質 | 合格。顔・体型・服の線は原本どおり、色も指定どおり | 2 |
| 清書 路地 `2992e1c8` | ベタ塗り化、明るく、満月を追加 | ほぼ合格。看板の数は下書きからほとんど増えていない | 2 |
| G1 1回目 `8eda4c86`（draft_g1_v1.mp4） | 10秒・480p Draft、参照3枚 | 投げ・人物・服の色・缶は合格。壁ではなく、振られた板の上を走った（7.6〜8.3秒）。10秒指定で実尺11.04秒。倒れた敵は起きず、文字・血なし | 10 |
| 背景の下書き 大通り `595b6718` | 路地裏マスターを参照、1K・低画質 | 合格。画風・色が路地裏と一致。人・文字なし、立て看板とシャッターあり | 0.5 |
| 背景の下書き 屋上 `d43c5667` | 同上 | 合格。満月と広い床。人・文字なし | 0.5 |
| G2 1回目 `876fd8a1`（draft_g2_v1.mp4） | 20秒・480p Draft、参照5枚、G1は省略 | 20カットすべて台本どおり。6基準合格。実尺21.04秒（最後の約0.8秒は黒）。軽微：2.0秒で拳が頭に重なる、11.5〜12.5秒で墨の粒が顔にかかる、7.8〜8.7秒は缶がほぼ見えない | 20 |
| 本番 1回目 `66ae30af`（final_1080p.mp4） | Draft `876fd8a1` から1080pに仕上げ（プロンプト・参照・設定は同じ） | 1080×1920、24fps、21.04秒。0.5秒ごとにDraftと比較し、カット・動き・人物は同じ。音量も同じ（−18.9 LUFS）。Draftの軽微な点はそのまま残る | 52.5 |
