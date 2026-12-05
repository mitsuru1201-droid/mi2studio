#!/usr/bin/env python3
"""Build an 857 carousel (1080x1350 slides) from a plan file.

    python3 studio857/bin/carousel.py <plan.json> <out_dir>

Plan:
{
  "look": "drive",                      # drive | miami | fog | cel  (one look per carousel)
  "slides": [
    {"image": "raw/01.png", "kicker": "P O V", "title": "Back in Town", "sub": "1986"},
    {"image": "raw/02.png"},
    {"image": "raw/03.png", "line": "the city hums below"},
    {"image": "raw/09.png", "end": "Save this for the drive home."}
  ]
}
Image paths are relative to the plan file. Each image is graded with grade.sh (feed format),
then the text is set on top with a soft glow. Output: 01.jpg, 02.jpg, ... in out_dir.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"
W, H = 1080, 1350
INK = (246, 238, 222)          # cream white, never pure white


def font(name, size, weight=None):
    f = ImageFont.truetype(str(FONTS / name), size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


def spaced(text):
    """'1986' -> '- 1 9 8 6 -' style letter spacing for kickers and years."""
    return " ".join(text.replace(" ", ""))


def draw_text_layer(size, items):
    """items: (text, font, center_y). Returns RGBA layer with text + glow."""
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for text, f, cy in items:
        w = d.textlength(text, font=f)
        bbox = d.textbbox((0, 0), text, font=f)
        h = bbox[3] - bbox[1]
        d.text(((size[0] - w) / 2, cy - h / 2 - bbox[1]), text, font=f, fill=INK + (255,))
    alpha = layer.split()[3]
    out = Image.new("RGBA", size, (0, 0, 0, 0))
    # dark halo for legibility, then a warm glow (like light bleeding on film), then the letters
    halo = Image.new("RGBA", size, (8, 10, 14, 0))
    halo.putalpha(alpha.filter(ImageFilter.GaussianBlur(22)).point(lambda a: int(a * 0.5)))
    out.alpha_composite(halo)
    glow = Image.new("RGBA", size, (255, 196, 150, 0))
    glow.putalpha(alpha.filter(ImageFilter.GaussianBlur(10)).point(lambda a: int(a * 0.6)))
    out.alpha_composite(glow)
    out.alpha_composite(layer)
    return out


def text_items(slide):
    items = []
    if slide.get("title"):
        if slide.get("kicker"):
            items.append((spaced(slide["kicker"]), font("Montserrat[wght].ttf", 34, 600), 300))
        items.append((slide["title"], font("GreatVibes-Regular.ttf", 150), 430))
        if slide.get("sub"):
            items.append((f"- {spaced(slide['sub'])} -", font("CormorantGaramond[wght].ttf", 46, 500), 560))
    if slide.get("line"):
        items.append((slide["line"], font("CormorantGaramond[wght].ttf", 50, 500), H - 210))
    if slide.get("end"):
        items.append((slide["end"], font("CormorantGaramond[wght].ttf", 58, 500), H / 2))
        items.append((spaced("857"), font("Montserrat[wght].ttf", 30, 600), H / 2 + 110))
    return items


def main():
    plan_path = Path(sys.argv[1]).resolve()
    out_dir = Path(sys.argv[2]).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    plan = json.loads(plan_path.read_text())
    look = plan.get("look", "drive")
    with tempfile.TemporaryDirectory() as tmp:
        for i, slide in enumerate(plan["slides"], 1):
            src = (plan_path.parent / slide["image"]).resolve()
            graded = Path(tmp) / f"{i:02d}.png"
            subprocess.run([str(ROOT / "bin" / "grade.sh"), look, str(src), str(graded), "feed"],
                           check=True, stdout=subprocess.DEVNULL)
            img = Image.open(graded).convert("RGBA")
            items = text_items(slide)
            if items:
                img.alpha_composite(draw_text_layer(img.size, items))
            dst = out_dir / f"{i:02d}.jpg"
            img.convert("RGB").save(dst, quality=93, subsampling=0)
            print(dst)


if __name__ == "__main__":
    main()
