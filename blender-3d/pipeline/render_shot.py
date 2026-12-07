"""Render one or more shots from a JSON spec, headless.

    python pipeline/render_shot.py shots/test2_car.json            # full quality
    python pipeline/render_shot.py shots/test2_car.json --preview  # 25% res, 4 spp
    python pipeline/render_shot.py shots/test1_person.json --only walk_follow

A spec file holds {"defaults": {...}, "shots": [{...}, ...]}; each shot is merged
over the defaults. Paths are relative to the blender-3d/ folder.
Outputs go to renders/<spec>/<shot>/ : frames, <shot>.mp4, <shot>_sheet.png, shot.blend.
"""
from __future__ import annotations

import argparse
import copy
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))

import bpy  # noqa: E402
import mi3d  # noqa: E402


def deep_merge(a, b):
    out = copy.deepcopy(a)
    for k, v in b.items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def resolve(p):
    if p is None:
        return None
    p = Path(p)
    return p if p.is_absolute() else ROOT / p


def render_shot(shot: dict, spec_name: str, preview: bool) -> dict:
    t0 = time.time()
    scene = mi3d.reset_scene()
    fps = shot.get("fps", 24)
    dur = shot.get("duration_sec", 10)
    r = shot.get("render", {})
    bg = shot.get("background", {"type": "studio_cyc"})
    mi3d.setup_render(scene, resolution=shot.get("resolution", (1920, 1080)), fps=fps,
                      duration_sec=dur, engine=r.get("engine", "CYCLES"),
                      samples=r.get("samples", 64), denoise=r.get("denoise", True),
                      preview=preview, look=r.get("look"))

    a = shot["asset"]
    asset_path = resolve(a["path"])
    if not asset_path.exists():
        raise FileNotFoundError(f"asset not found: {asset_path}  (see assets/README.md)")
    roots = mi3d.import_asset(asset_path)
    pivot = mi3d.normalize_asset(roots, target_size=a.get("target_size"), axis=a.get("axis", "height"))
    if a.get("rotate_deg"):
        import math
        pivot.rotation_euler.z = math.radians(a["rotate_deg"])

    asset_actions = mi3d.list_actions()
    arm = mi3d.find_armature(roots)
    nframes = scene.frame_end
    motion = shot.get("motion")
    used_action = None
    if arm is not None:
        used_action = mi3d.apply_motion(arm, motion, nframes, loop=shot.get("loop_motion", True))
    elif motion:
        raise RuntimeError(f"shot asks for motion '{motion}' but the asset has no armature")

    turntable = shot.get("turntable_deg")
    if turntable:
        import math
        pivot.keyframe_insert("rotation_euler", index=2, frame=1)
        pivot.rotation_euler.z += math.radians(turntable)
        pivot.keyframe_insert("rotation_euler", index=2, frame=nframes)
        mi3d._ease(pivot, "linear")

    bpy.context.view_layer.update()
    lo, hi = mi3d.world_bbox(roots)
    size = hi - lo
    center = (lo + hi) / 2
    radius = max(size) / 2

    mi3d.setup_background(scene, bg, subject_size=max(size))
    mi3d.setup_lighting(shot.get("lighting", "studio_soft"), subject_size=max(size), center=center)

    segs = shot.get("cameras") or [shot.get("camera", {"move": "static"})]
    total = sum(s.get("duration_sec", dur / len(segs)) for s in segs)
    f = 1
    for i, seg in enumerate(segs):
        d = seg.get("duration_sec", dur / len(segs)) * dur / total
        f_end = min(nframes, int(round(f + d * fps)) - 1) if i < len(segs) - 1 else nframes
        mi3d.add_camera_segment(scene, i, seg, frame_start=f, frame_end=f_end,
                                center=center, radius=radius, arm=arm)
        f = f_end + 1

    out = ROOT / "renders" / spec_name / shot["name"]
    out.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "shot.blend"))
    frames = mi3d.render_frames(scene, out / "frames")
    plate = resolve(bg.get("path")) if bg.get("type") == "plate" else None
    mp4 = mi3d.encode(frames, out / f"{shot['name']}.mp4", fps, plate=str(plate) if plate else None)
    sheet = mi3d.contact_sheet(frames, out / f"{shot['name']}_sheet.png")
    info = {
        "shot": shot["name"], "mp4": str(mp4.relative_to(ROOT)),
        "sheet": str(sheet.relative_to(ROOT)) if sheet else None,
        "frames": nframes, "fps": fps, "preview": preview,
        "motion": used_action.name if used_action else None,
        "actions_in_asset": asset_actions,
        "cameras": [s.get("move", "static") for s in segs],
        "seconds": round(time.time() - t0, 1),
    }
    (out / "render_info.json").write_text(json.dumps(info, indent=2, ensure_ascii=False))
    return info


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--preview", action="store_true", help="25%% resolution, 4 samples")
    ap.add_argument("--only", nargs="*", help="shot names to render")
    ap.add_argument("--list-actions", action="store_true",
                    help="import each shot's asset and print its animation names, no render")
    args = ap.parse_args(argv)
    spec_path = Path(args.spec)
    if not spec_path.is_absolute():
        spec_path = (Path.cwd() / spec_path) if (Path.cwd() / spec_path).exists() else ROOT / spec_path
    spec = json.loads(spec_path.read_text())
    defaults = spec.get("defaults", {})
    results = []
    for raw in spec["shots"]:
        shot = deep_merge(defaults, raw)
        if args.only and shot["name"] not in args.only:
            continue
        if args.list_actions:
            mi3d.reset_scene()
            mi3d.import_asset(resolve(shot["asset"]["path"]))
            print(shot["name"], "->", mi3d.list_actions())
            continue
        print(f"[render] {spec_path.stem}/{shot['name']} ...", flush=True)
        info = render_shot(shot, spec_path.stem, args.preview)
        print(f"[done]   {info['mp4']}  ({info['seconds']}s)", flush=True)
        results.append(info)
    return results


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    main(argv)
