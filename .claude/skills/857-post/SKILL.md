---
name: 857-post
description: Make an 857 Instagram post on request (one Reel OR one carousel) in the 857 Midnight Mixtape look, from theme pick to graded files and a Google Drive draft folder. Use when asked to make an 857 post, reel or carousel.
---

# 857 post (on request)

Everything lives in `studio857/`. Read `studio857/STYLE.md` and `studio857/prompts/templates.md` first.
Made only when the user asks, following their instructions for that post (theme, look, format). Fill in anything they leave open from this procedure. The user reviews and posts it; never post yourself.

## 0. Guard rails
- Budget per post: **carousel ≤ 12 credits, reel ≤ 35 credits** (H3 15 s = 30). Quote with `estimate_*_cost` before
  generating. If the plan is over the cap, simplify it (fewer slides, cheaper model) — never exceed it.
- Check `mcp__Higgsfield__balance` first. Below **40 credits**: make no generations, write the plan only,
  and say in the final message that credits are low.
- Never retry a generation automatically after a timeout; check the job first.
- Originality: no other account's images as references, no named anime / studio / artist.

## 1. Pick
- Read `studio857/log/posts.csv` and `studio857/ideas/themes.md`.
- Format: alternate with the previous row (reel ↔ carousel) unless the theme line says otherwise.
- Look: rotate `drive → miami → fog → cel`, but once there are ≥ 8 rows with `views_7d`,
  pick the look with the best average `saves_7d + shares_7d` twice as often.
- Theme: one not used in the last 21 days. If none is left, write 5 new theme lines first.

## 2. Plan → `studio857/plans/YYYY-MM-DD.json`
```json
{"date":"YYYY-MM-DD","format":"reel|carousel","look":"drive","theme":"…",
 "caption":"Back in town …","hashtags":["#80s","#retrowave","#citypop","#nightdrive","#filmphotography","#synthwave","#857studio"],
 "shots":[{"prompt":"…","aspect":"9:16"}], "motion":"…", "slides":[…carousel.py slides…], "credits_quoted":0}
```
Prompts = SUBJECT + LOOK modifier + BASE from `prompts/templates.md`. Hashtags: 8–12, mix of big
(#80s #retro) and niche (#citypop #nightdrive #cinestill800t).

## 3. Generate (Higgsfield)
- Carousel: 5–7 stills, `generate_image_batch`, aspect `3:4`.
  Photo looks → `soul_cinematic` (quality 2k). `cel` → `nano_banana_2`.
- Reel (**15-second loop, MiniMax H3**): 1 key still at `9:16` (same models), then `generate_video` with
  `minimax_h3` (duration 15, aspect 9:16, 2K). Two kinds of loop:
  - **Travelling shot** (default whenever there is a vehicle, a rider or a train: it must visibly MOVE):
    key still as `start_image` only. Prompt constant forward motion for the whole shot ("driving forward
    at a steady speed", road and lane markings flowing toward the viewer, street lamps passing one after
    another). Then `FINISH=1 reel.sh <look> clip.mp4 reel.mp4 0.8` — the cross-fade joins end to start.
  - **Still scene** (neon street, window view, vending machine): key still as **both `start_image` and
    `end_image`**, motion that returns to the start (rain, flicker, slow sway).
    Then `FINISH=1 reel.sh <look> clip.mp4 reel.mp4 0.3`.
  Never use start = end for a vehicle: the model then keeps the vehicle parked.
  H3 sometimes inserts a camera cut (e.g. interior → hood view). Find it with
  `ffmpeg -i clip.mp4 -vf "select='gt(scene,0.15)',showinfo" -f null -` and trim to the longest
  continuous part (≥ 10 s) before `reel.sh`.
- Drive copy: the connector takes ≤ ~7 MB per file, so also encode `reel_small.mp4` at ~3.8 Mbit/s
  for Drive; send the full-quality file to the user in the chat.
- **Always grade AI output with `FINISH=1`** (light grade + texture). The full grade is for camera
  footage; on AI output that already has the look it crushes the image twice.
- Wait with `jobs_wait`; download results with curl into `studio857/out/YYYY-MM-DD/raw/`
  (`out/` is git-ignored).

## 4. Check before finishing (look at the files with Read)
Reject and regenerate (within budget) any shot with: garbled text or signs, extra fingers / broken
hands, faces turned to camera, modern cars or LED lights, obvious AI smearing, or a look that does not
match STYLE.md. One regeneration per shot at most.

## 5. Finish
- Carousel: `python3 studio857/bin/carousel.py <plan-with-slides.json> studio857/out/DATE/final`
  (cover slide gets kicker/title/sub, last slide gets `end`).
- Reel: `studio857/bin/reel.sh <look> raw/clip.mp4 studio857/out/DATE/final/reel.mp4`
  and also a cover frame: `studio857/bin/grade.sh <look> raw/key.png final/cover.jpg reel`.
- Write `final/caption.txt`: English line, Japanese line, blank line, hashtags (add #citypop #シティポップ #昭和レトロ #東京 #tokyonight), blank line, `Made with AI · 857`. Japanese text goes only in the caption, never on the image (the slide fonts have no Japanese glyphs).
- Re-read 2–3 final frames to confirm the grade.

## 6. Deliver
- Google Drive: find or create the folder `857 drafts`, then a subfolder `YYYY-MM-DD <format> <look>`;
  upload every file in `final/` with `mcp__Google_Drive__create_file`
  (`base64Content` = `sha256:<hex>:<absolute path>`, `disableConversionToGoogleType: true`).
- Append a row to `studio857/log/posts.csv` (`status=draft`, `credits` = actual spend).
- Commit the plan and the log line (not media) and push to the working branch.
- Final message: format, look, theme, caption, credits spent, balance left, Drive folder link,
  and anything rejected.

## Weekly review (Mondays)
Ask the human for (or read, if a stats connector is connected) 7-day views / likes / saves / shares of
last week's posts, fill the `*_7d` columns, and write 3 lines into `studio857/log/insights.md`:
what worked, what to stop, what to try. Adjust `ideas/themes.md` accordingly.
