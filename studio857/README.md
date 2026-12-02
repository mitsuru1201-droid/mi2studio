# 857 studio — Instagram production kit

Semi-automatic production of one Instagram post a day (a Reel **or** a carousel) in the
**857 Midnight Mixtape** look. Claude makes the post; a human reviews and posts it.

```
plan (theme, look, prompts)  →  AI generation (Higgsfield)  →  857 grade + texture (ffmpeg)
  →  reel loop / carousel layout  →  Google Drive "857 drafts"  →  human posts in the Instagram app
  →  weekly numbers → log/posts.csv → next plans favour what worked
```

| Path | What |
|---|---|
| `STYLE.md` | the look: texture rules, four colour looks, lighting, props, text, originality rules |
| `looks/looks.sh` | ffmpeg filter graph per look (`drive`, `miami`, `fog`, `cel`) |
| `bin/grade.sh` | grade an image or video and crop to `reel` (1080×1920) or `feed` (1080×1350) |
| `bin/reel.sh` | grade + 24fps + seamless cross-fade loop for Reels |
| `bin/carousel.py` | grade slides and set the cover / caption / end text |
| `prompts/templates.md` | prompt building blocks |
| `ideas/themes.md` | theme bank the daily run picks from |
| `plans/` | one JSON plan per day (committed) |
| `log/posts.csv` | every post, its cost and its 7-day numbers |
| `out/` | generated media (git-ignored; delivered via Google Drive) |
| `../.claude/skills/857-post/SKILL.md` | the daily procedure Claude follows (`/857-post`) |

## Manual use
```bash
studio857/bin/grade.sh drive in.png out.jpg feed
studio857/bin/reel.sh fog clip.mp4 reel.mp4
python3 studio857/bin/carousel.py plan.json out_dir
```
Needs ffmpeg (with zscale for iPhone HDR sources) and Python 3 with Pillow.

## Costs (Higgsfield credits, quoted Dec 2026)
| Item | Credits |
|---|---|
| still, `soul_cinematic` 2k | ~0.1–1 |
| still, `gpt_image_2_6` high 2k | 2 |
| 5 s video, `cinematic_studio_video_v2` std | 5 |
| 5 s video, `seedance_2_0` fast 720p | 12.5 |
| 5 s video, `seedance_2_5` 720p | 35 |
| **15 s video, `minimax_h3` 2K (house model for Reels)** | **30** |
| 15 s video, `minimax_h3_max` 768p | 37.5 |

Reels are 15-second loops from MiniMax H3 with the key still as both first and last frame.
Caps per post: carousel ≤ 12, reel ≤ 35.

Fonts in `assets/fonts` are from Google Fonts under the SIL Open Font License (`assets/fonts/OFL.txt`).
