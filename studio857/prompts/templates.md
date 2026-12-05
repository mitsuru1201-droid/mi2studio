# Prompt templates

Build every prompt as: **SUBJECT** + **LOOK MODIFIER** + **BASE**.
Keep the AI image fairly neutral; the house grade (`bin/grade.sh`) adds the final 857 look,
so all posts match even when the model drifts.

## BASE (every photo-real prompt)
```
Tokyo, Japan, late 1980s Showa era, 1980s night photograph, 35mm film still, Japanese street details,
any neon kanji signs out of focus and unreadable, vintage spherical lens wide open, soft round bokeh city lights,
practical light sources only, faces not visible, cinematic, quiet and nostalgic, no text, no logos
```

## LOOK modifiers
- **drive**: `tungsten film under sodium street lights, teal shadows and warm amber lights, red halation around lights, wet asphalt reflections`
- **miami**: `pink and cyan neon, art deco architecture, palm trees, warm humid night, soft pastel glow`
- **fog**: `hazy night air, green-grey color cast, low contrast, smog over the skyline, single red tail light`
- **cel**: (replace BASE) `1990s Japanese cel anime screenshot, Tokyo setting, hand-painted background art, clean black line art, flat colors with one shadow tone, indigo and violet night sky with soft clouds, city lights below as blue-white dots, VHS softness, no text`

## Negative / avoid
```
modern cars, LED headlights, smartphones in focus, HDR, oversharpened, 4K crisp, crushed blacks,
clipped highlights, anamorphic flare, oval bokeh, oversaturated, faces looking at camera, text, watermark
```

## Video motion (image-to-video)
```
slow steady dolly forward, subtle handheld sway, [one gentle action: car drives away / lights pass overhead /
neon flickers / hair moves in the wind], dust floating, 24fps, seamless loop, no cuts, no new objects appear
```

## Subject patterns that work
1. Driver's-seat POV: hand on the wheel, amber gauges, road down into a glittering city.
2. Back view following a rider / walker toward the skyline.
3. Ground-level object shot: an era object on wet asphalt, tail lights and city bokeh behind.
4. Neon building at street level with a parked 80s coupe.
5. Window view: someone at a desk / in a train, city at night outside.
