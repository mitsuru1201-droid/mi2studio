---
name: "character-master-portrait"
description: "Use when generating, locking, deriving or animating a fictional AI person (人物生成・顔固定・キャラ再現・UGCモデル・ドラマの顔リファレンス). One master image is the source of truth; prompt templates 0-3, multi-shot video template 4 (character sheets, Seedance reference-to-video), QC and fixes."
---

# Character Master Portrait Method

Source: Keemfinity "Realistic AI Images and Videos Guide" (PDF provided by the user), adapted for 857 STUDIO (2026-12-16).
Scope: any time an AI-generated person is created or reused — Jin (代替できませんでした), 地雷夫婦, course dramas, UGC models, product/look rebuilds in Claude Code.

**Always reply to the user in Japanese (standard Japanese, not Kansai dialect).** Image/video prompts stay in English.

## Hard rules
- Fictional adults only. Never use this to recreate a real person.
- For still images on Higgsfield, always use GPT Image 2.0.
- Never run any credit-consuming generation (including tests and retakes) without first showing the prompt, model, count and estimated credits and getting explicit approval.
- Do not decide composition, cut count, model choice etc. on your own — propose and confirm.
- For drama production, keep the existing flow intact: face reference → grey-background 3-view character sheet → wide oblique fixed location image → video generation with references. This skill is the quality standard for the face-reference step.

## Core principle
Approve face and composition first; add motion sparingly afterward. One master image is the single source of truth, and every derivative references that original. Using an edited output as the next reference compounds drift — always go back to the original.

## Process
1. **Master generation**: Define a fictional adult, a real-world location and ONE light direction. Generate a small test set. Judge face, crop and light. Save the clean pick as `face_01_master`, with its prompt and model settings saved next to it.
2. **QC and fixes**: Check both eyes, mouth, ears, hairline, accessories, garment edges. Fix one thing per pass. If the face is fundamentally wrong, regenerate instead of stacking edits.
3. **Same-person derivatives**: Attach the same master every time. Lock eye shape, nose width, lip outline, hairline, skin tone and distinctive marks. Change only pose, location or crop.
4. **Different-person series**: One master per person. Unify only composition and camera height. The same face with a new hairstyle is NOT a different person.
5. **Animation**: Use the approved master as the start image for image-to-video. Test 3 seconds first with minimal motion. Use one clean second, or show the full length slowly.

At the end of each step, show the result to the user and get approval before moving on.

## Realism criteria
- Skin: irregular pores, fine vellus hair, tonal variation, natural under-eye creases. Avoid global sharpening — it produces an embossed/stamped texture.
- Light: pick one source (open shade, window, large soft light) and state its direction. Control highlights, keep skin color in shadows. Do not lift dark skin brighter.
- Focus: sharp eyes; ears, back hair and background soften gradually. Prefer a recognizable location over extreme artificial bokeh.
- Face: slight asymmetry, natural lips, flyaway hairs. Do not pile on every imperfection.
- "85mm", "8K" etc. in prompts are look cues, not output settings. Set resolution in the generation controls and verify actual pixel size after download.

## Composition template (master / face reference only)
- Vertical 9:16 (video) or 4:5 (carousel)
- Tight head-and-upper-chest crop, face centered, eyes ~40% from the top, top of head inside frame
- Eye-level camera, straight-on, level shoulders
- Direct eye contact, relaxed closed lips

Note: drama shots must vary camera angle and location every time. Use this template only for the master, not for story cuts.

## Choosing a template
- Template 0 = texture and realism first (UGC models, lived-in feel for course dramas, scenes where skin credibility matters)
- Template 1 = base for composition and identity (master approval)
- The approved image from Template 0 or 1 becomes the master; derivatives use Template 2, animation uses Template 3
- Template 4 = multi-shot drama video from character sheets + location + product references
- Warning: maxing out texture cues causes embossed texture. Limit SKIN DETAILS to 2-3 items.

### Template 0: Documentary texture
```text
[SHOT TYPE & AGE / GENDER] portrait of [age-year-old subject, skin tone / ethnicity], captured as a realistic documentary-style photograph, focusing on KEY DETAILS: [skin, age, emotion, texture], with FOCAL AREAS: [face / hands / eyes / specific body part], against a BACKGROUND: [simple, real-world background]. Hyper-detailed realism with SKIN DETAILS: [pores, texture, wrinkles, dryness, oil, imperfections], HAIR DETAILS: [facial hair, baby hairs, stray hair, texture], and BONE / MUSCLE STRUCTURE: [jawline, cheekbones, anatomy visibility]. EXPRESSION / POSE: [neutral, smiling, relaxed, unposed].
Natural LIGHT DIRECTION: [window light / side light / ambient daylight] designed to reveal texture, not hide it. Neutral color science, realistic contrast, no artificial smoothing or beauty correction. Shot on LENS: [Iphone / 50–85mm / macro], realistic depth of field. Photographed in a CAMERA FEEL: smartphone photography, at CAMERA LEVEL: [eye level / slight up / extreme close-up], with organic sharpness, micro-contrast, slight digital grain, and natural color rendering. The image should feel real, imperfect, human, and unretouched — like a genuine smartphone photo, not AI-generated, not polished.
```

### Template 1: Master generation
```text
Create a photorealistic candid portrait, vertical 9:16, of a fictional [age]-year-old [person description: skin tone, eyes, hair, one distinctive detail], wearing [simple clothing]. Tight head-and-upper-chest framing, face centered, eyes roughly 40 percent down the image, slight headroom. Eye-level smartphone main-camera perspective, straight-on head and square shoulders. Calm direct eye contact, relaxed closed lips. [Everyday location] behind, recognizable but gently out of focus. [Light source and direction], controlled highlights, natural shadow colour. Realistic irregular pores, fine facial hairs, subtle asymmetry and natural tonal variation. Sharp eyes, gradual falloff in focus. No beauty filter, waxy smoothing, embossed skin texture, text, logos or collage.
```

### Template 2: Same-person derivative (attach master)
```text
Use the attached clean portrait as the identity reference for the same adult person. Preserve facial proportions, eye shape and colour, nose width, lip outline, complexion, hairline and all visible distinctive marks. Create a photorealistic [aspect] portrait with [only the requested pose/setting/framing change]. Keep the original clothing unless instructed otherwise. Retain natural skin texture and the original undertone. Keep the near eye sharp and let focus soften gradually with depth. No new jewellery, skin lightening, face redesign, beauty filter, text or logos.
```

### Template 3: Animation (master as start image)
```text
Animate the attached portrait as one continuous 3-second photorealistic shot. Preserve the exact face, complexion, hair, clothing, lighting and framing from the start image. The adult subject maintains direct eye contact, relaxed closed lips and square shoulders. Add only gentle breathing and a tiny natural eye adjustment. Keep the head nearly still and the camera steady. Preserve natural skin texture and stable facial anatomy throughout. No speech, smile expansion, head turn, zoom, cuts, face morphing or changes to accessories. Silent video.
```
For a handheld feel, allow at most an extremely subtle handheld sway and one natural blink. If anything warps, go back to the locked version.
Note: dialogue drama cuts are out of scope for Template 3. For dialogue and voice, follow the existing rules (lip-sync with the same Seedance voice used in earlier episodes; narration via Fish Audio).

### Template 4: Multi-shot video（マルチショット動画）
Source: LootPrompt "Ultimate Cinematic Realism Blueprint" (https://lootprompt.com/prompt/c3881b68-dd0c-4208-8e47-349adcb2d467), restructured for 857 (2026-12-16).
Use: reference-to-video (Seedance 2.5 etc.) with several cuts in one generation — main footage for 地雷夫婦, Jin and course dramas. Only after every character has an approved master and character sheet.

#### 構造（この順で書く）
1. **FORMAT**：尺、9:16、解像度、カット方式（ハードカット／スローモーションなし等）を1行で
2. **STYLE**：撮影機材感、グレード、カメラの揺れ、光源の色温度対比を段落で
3. **REFERENCES**：参照画像ごとに役割を限定して書く
   - @Image 1: LOCATION, BLOCKING AND GRADE ONLY（場所・配置・色だけ。最初のフレームではない、と明記）
   - @Image 2〜: THE [人物名]. Character sheet: 顔・髪・衣装・小物を列挙。Ignore the grid, labels and studio background
   - @Image 最後: THE [小物／商品]. 形状・表記は画像通り
   - 締めに「Use every character sheet to restore each face precisely: same bone structure, skin texture, hair and proportions in every shot」
4. **VIDEO PROMPT**：秒単位でショットを列挙（0.0 to 3.0s. 構図→動作→セリフ{ }）。1ショット1動作、セリフは短く
5. **AUDIO**：音楽なし／環境音のみ、効果音はタイミング付き（<penlight click> at 1.5s 形式）
6. **VOICES**：人物ごとに年齢・声質・話し方を1行。Each line is spoken once, by its own character, in the shot where it appears
7. **CONSISTENCY**：崩れやすい点を先回りで固定（小物は右手から離れない／メガネは外さない／順番は変わらない／場所とグレードは同一）
8. **NEGATIVE PROMPT**：字幕、顔の変化、余分な人物、透かし等を列挙

#### キャラクターシートの作り方（Template 1 マスターの発展）
- 上段5パネル：全身正面／全身横顔／全身背面／頭肩クローズアップ正面／4分の3クローズアップ
- 下段ラベル7つ：髪／衣装2点／小物／肌質感／目の色／カラーパレット
- 全身は85mm f/8、クローズアップは100mm f/5.6相当、目線の高さ、ホワイトバランス統一
- 大きなソフトボックスを前左から、薄灰色の背景
- 参照の役割分離：WARDROBE ONLY（衣装だけ、顔は使わない）／IDENTITY ONLY（顔だけ）／LAYOUT ONLY（レイアウトだけ）を明記して混線を防ぐ

#### 857用の運用ルール
- 9:16、日本語セリフは最小限（日本語リップシンクは弱い。セリフは短い一言か、テロップ＋環境音で語らせる）
- 参照画像は人物シート＋場所＋商品の3〜4枚まで（多すぎると混線する）
- 30秒一括は失敗時の再生成コストが高い。まず15秒・3〜4カットで歩留まりを見る
- 商品の使用場面をクライマックスのカットに置く（Mayaデータ）
- 地雷夫婦は最後のカットを一言ジョークで締める（感動・教訓で締めない）
- 生成前に、完成プロンプト・モデル・尺・見込みクレジットを見せて承認を取る

## 857への適用メモ
- ジン、地雷夫婦、講座ドラマ、UGCモデルの人物固定はこのマスター方式で統一する
- 商品とルックの作り直し（Claude Code）でも、モデル顔はマスター承認→派生の順を守る
- 実在人物の再現には使わない。架空人物のみ

## Troubleshooting (fix one cause at a time)
- Waxy / airbrushed skin: keep identity and light; restore pores, vellus hair and under-eye creases per area
- Coarse / repetitive texture: remove embossed texture; return to irregular pores set within smooth skin
- Skin looks pale or grey: match the master's skin tone and undertone; lower highlights
- Identity drift: restore eye shape, nose width, lips and hairline from the reference. For video, shorten and simplify motion and regenerate from the original
- Eyes or accessories shift: regenerate with a locking prompt; simplify accessories on the master
- Composition drifts: remove camera-move and head-turn instructions; locked camera, nearly still head

Every regeneration also requires approval for credit use.

## Export and final check
- Images: keep the original; make a separate copy for sharing. Working sizes: 4:5 = 1080×1350, 9:16 = 1080×1920
- Video: keep a 2160×3840 master if possible; share as 1080×1920 MP4 H.264
- Upscaling only adds pixels; it does not restore real detail. Compare with the original before using
- Final checklist:
  - Face and skin tone consistent
  - Eyes, mouth, ears, hair, garment edges plausible
  - Skin looks natural at full size and phone size
  - No unintended text, logos or black frames
  - First and last frames, audio level, actual resolution and duration

## Response pattern (every time)
1. Propose the character spec (age, look, one distinctive detail, clothing, location, light source and direction) and confirm
2. Show the chosen template (0 or 1), the completed prompt, model (GPT Image 2.0), count and estimated credits; get approval
3. Generate → report QC results → get master approval
4. For derivatives (Template 2) and animation (Template 3), show the prompt and credit cost each time before running