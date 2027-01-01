# ボス戦 構成とプロンプト（H3用）

## 設定
- モデル：MiniMax H3／9:16／2K
- 参照画像（この順番で添付）：1＝主人公のシート、2＝ボスのシート、3＝店
- 長さ：①打ち合い 8秒（16クレジット）、②蹴り上げの結末 6秒（12クレジット）

## ① 打ち合い（8秒）
| 秒 | カメラ | 動き |
|---|---|---|
| 0–1.2 | 主人公の目線 | ボスの拳が飛んでくるのを左右に避ける |
| 1.2–2.3 | ボスの肩越しに回り込む | 主人公のパンチがボスの腕を押し込む |
| 2.3–3.4 | 床から見上げる、傾き | ボスの回し蹴りが頭上を横切る |
| 3.4–4.9 | 2人の周りを半周 | 拳の連打 |
| 4.9–5.8 | 天井から真下、回転 | 蹴りと蹴りが激突 |
| 5.8–6.8 | 床すれすれを後退 | 前蹴りで主人公が画面側へ滑る |
| 6.8–8.0 | 低く追いかけ、真下へ | 机を踏み台に飛び蹴り |

```text
Japanese fashion-illustration manga, 2D animation, vertical 9:16. Bold black ink outlines, solid ink masses, flat colour in hard-edged facets, no gradients. Wild, constantly flying anime action camera with extreme perspective: it orbits, dives, tilts and swoops around the bodies, and each shot is seen from a completely different angle. Never a flat side view, never a locked camera. Full speed, no slow motion, hard cuts on motion.
@Image 1 is the FIGHTER: identity and outfit only. @Image 2 is the BOSS: identity and outfit only. @Image 3 is the LOCATION: the same bar, but inverted, solid black with thin cream line drawing, so lamps, tables, bar counter and floorboards rush past the camera. Ignore sheet layouts.
Same faces, hair and outfits in every shot. Her single red hair streak is on her own right side. Only these two people appear, each once per shot, each with two arms and two legs. Both bodies keep a clean cream outline. Only her turquoise and cobalt blouson, her red streak and his vermilion suit have colour. Every blow pushes the body in the direction it was hit. No weapons, no dialogue, no lip movement, no blood, no text, no logo. Sound effects only, no music.
[00:00-00:01.2] Shot 1: first-person view through the fighter's eyes: the boss's huge fists fly at the lens left and right, the view jerks aside to dodge each one.
[00:01.2-00:02.3] Shot 2: camera whips around behind the boss's shoulder; her straight punch comes at the lens, hits his crossed forearms and shoves him back toward the camera.
[00:02.3-00:03.4] Shot 3: worm's-eye view from the floor, tilted. His roundhouse kick sweeps across the ceiling lamps above the lens as she drops low under it.
[00:03.4-00:04.9] Shot 4: fast half-circle orbit around both of them at chest height while they trade a storm of punches, fists and forearms colliding, cream sparks, the bar spinning past behind them.
[00:04.9-00:05.8] Shot 5: top-down view from the ceiling, rotating; both kick at once and their shins collide in the centre, a ring of cream speed lines bursting outward.
[00:05.8-00:06.8] Shot 6: camera rushes backward along the floor in front of her as his front kick drives her toward the lens, boots carving two cream lines.
[00:06.8-00:08] Shot 7: camera chases low behind her as she sprints, leaps off a table and flies over the lens; it swings up under her flying kick as it lands on his raised forearm and pushes him back.
```

## ② 蹴り上げの結末（6秒）
| 秒 | カメラ | 動き |
|---|---|---|
| 0–1.0 | 拳の周りを回る接写 | 止めた拳を握り込む |
| 1.0–1.8 | 傾いた見下ろし | 腕を引き下ろし、主人公が下へ沈む |
| 1.8–2.5 | 床から真上 | あごへ蹴り上げ |
| 2.5–3.8 | ボスと一緒に急上昇 | 床と主人公が小さくなる |
| 3.8–4.8 | はるか下から見上げる | 天井を突き破り、月に小さな影 |
| 4.8–6.0 | 低い位置から半周 | 足を下ろす → 真っ黒 |

```text
Japanese fashion-illustration manga, 2D animation, vertical 9:16. Bold black ink outlines, solid ink masses, flat colour in hard-edged facets, no gradients. Wild, constantly flying anime action camera with extreme perspective: it dives to the floor, then shoots upward with the body. Never a flat side view, never a locked camera. Full speed, no slow motion, hard cuts on motion.
@Image 1 is the FIGHTER: identity and outfit only. @Image 2 is the BOSS: identity and outfit only. @Image 3 is the LOCATION: the same bar, but inverted, solid black with thin cream line drawing, so lamps, tables, bar counter and floorboards rush past the camera. Ignore sheet layouts.
Same faces, hair and outfits in every shot. Her single red hair streak is on her own right side. Only these two people appear, each once per shot, each with two arms and two legs. Both bodies keep a clean cream outline. Only her turquoise and cobalt blouson, her red streak and his vermilion suit have colour. Every blow pushes the body in the direction it was hit. No weapons, no dialogue, no lip movement, no blood, no text, no logo. Sound effects only, no music.
The direction of the finishing kick is straight up, so he flies straight up.
[00:00-00:01.0] Shot 1: extreme close-up circling fast around his fist held still in her open palm, from his knuckles to her calm eyes. Her fingers close on his fist.
[00:01.0-00:01.8] Shot 2: tilted high angle looking down; she yanks his arm downward, his body folds forward and she drops into a low crouch beneath him.
[00:01.8-00:02.5] Shot 3: floor-level view straight up between them; her boot rockets upward toward his chin, impact frame with radiating cream speed lines.
[00:02.5-00:03.8] Shot 4: the camera shoots straight up with him; the boss is launched vertically off the ground, arms and jacket trailing below him, past the hanging lamps, the floor and the fighter shrinking far below.
[00:03.8-00:04.8] Shot 5: from far below, he smashes up through the ceiling like paper and becomes a tiny black silhouette against a huge round cream moon; torn cream paper scraps rain down.
[00:04.8-00:06] Shot 6: low heroic angle sweeping half around the fighter, her leg still raised high in the finished kick, paper scraps falling; she lowers her leg and the frame is swallowed by plain solid black ink.
```

## 編集で足すもの
- ①と②の間に、既存の「拳がカメラへ → 手のひらで止める」を入れる
- 最後の黒に、筆文字風の「完」を編集で載せる（AIには描かせない）
