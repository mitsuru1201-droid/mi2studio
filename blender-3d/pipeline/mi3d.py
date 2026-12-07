"""mi3d — Blender (bpy) helpers for the mi2studio 3D pipeline (route A: headless).

Everything here is plain bpy so it runs either as the PyPI `bpy` module
(`python render_shot.py ...`) or inside a Blender binary
(`blender -b -P render_shot.py -- ...`).

Design rule: an asset is *fixed* (identity is locked) because it is a real 3D
file. Shots only change camera / light / background / motion around it.
"""
from __future__ import annotations

import math
import os
import shutil
import subprocess
from pathlib import Path

import bpy
from mathutils import Vector

# ---------------------------------------------------------------- scene / render


def reset_scene() -> bpy.types.Scene:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    if scene.world is None:
        scene.world = bpy.data.worlds.new("World")
    scene.world.use_nodes = True
    return scene


def setup_render(scene, *, resolution=(1920, 1080), fps=24, duration_sec=10.0,
                 engine="CYCLES", samples=64, denoise=True, transparent=False,
                 preview=False, view_transform="AgX", look=None):
    r = scene.render
    r.resolution_x, r.resolution_y = int(resolution[0]), int(resolution[1])
    r.resolution_percentage = 25 if preview else 100
    r.fps = int(fps)
    scene.frame_start = 1
    scene.frame_end = max(1, int(round(duration_sec * fps)))
    r.film_transparent = bool(transparent)
    r.engine = engine
    if engine == "CYCLES":
        c = scene.cycles
        c.device = "CPU"
        c.samples = 4 if preview else int(samples)
        c.use_denoising = bool(denoise)
        c.use_adaptive_sampling = True
        c.max_bounces = 8
    scene.view_settings.view_transform = view_transform
    if look:
        try:
            scene.view_settings.look = look
        except TypeError:
            pass
    img = r.image_settings
    if hasattr(img, "media_type"):  # Blender 5.x
        img.media_type = "IMAGE"
    img.file_format = "PNG"
    img.color_mode = "RGBA" if transparent else "RGB"
    return scene


# ---------------------------------------------------------------- assets


def import_asset(path: str | os.PathLike) -> list[bpy.types.Object]:
    """Import glb/gltf/fbx/obj/blend and return the new top-level objects."""
    path = str(path)
    before = set(bpy.data.objects)
    ext = Path(path).suffix.lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=True)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".blend":
        with bpy.data.libraries.load(path, link=False) as (src, dst):
            dst.objects = src.objects
        for ob in dst.objects:
            if ob is not None:
                bpy.context.scene.collection.objects.link(ob)
    else:
        raise ValueError(f"unsupported asset format: {ext}")
    new = [o for o in bpy.data.objects if o not in before]
    return [o for o in new if o.parent is None or o.parent not in new]


def world_bbox(objs) -> tuple[Vector, Vector]:
    lo = Vector((math.inf,) * 3)
    hi = Vector((-math.inf,) * 3)
    deps = bpy.context.evaluated_depsgraph_get()
    stack = list(objs)
    seen = set()
    while stack:
        o = stack.pop()
        if o in seen:
            continue
        seen.add(o)
        stack.extend(o.children)
        if o.type not in {"MESH", "CURVE", "SURFACE", "FONT"}:
            continue
        ev = o.evaluated_get(deps)
        for c in ev.bound_box:
            w = ev.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    if lo.x == math.inf:
        raise RuntimeError("asset has no geometry")
    return lo, hi


def normalize_asset(roots, *, target_size=None, axis="height", ground=True, center=True):
    """Scale so `axis` (height|length|max) == target_size metres, sit on z=0, center XY.

    Returns a pivot Empty that parents the roots (rotate it for turntables)."""
    pivot = bpy.data.objects.new("ASSET_PIVOT", None)
    bpy.context.scene.collection.objects.link(pivot)
    for r in roots:
        mw = r.matrix_world.copy()
        r.parent = pivot
        r.matrix_world = mw
    bpy.context.view_layer.update()
    lo, hi = world_bbox(roots)
    size = hi - lo
    if target_size:
        cur = {"height": size.z, "length": max(size.x, size.y), "max": max(size)}[axis]
        if cur > 0:
            pivot.scale = (target_size / cur,) * 3
            bpy.context.view_layer.update()
            lo, hi = world_bbox(roots)
    off = Vector((0, 0, 0))
    if center:
        c = (lo + hi) / 2
        off.x, off.y = -c.x, -c.y
    if ground:
        off.z = -lo.z
    pivot.location += off
    bpy.context.view_layer.update()
    return pivot


def find_armature(objs):
    stack = list(objs)
    while stack:
        o = stack.pop()
        if o.type == "ARMATURE":
            return o
        stack.extend(o.children)
    return None


def find_root_bone(arm):
    names = [b.name for b in arm.data.bones]
    for key in ("hips", "pelvis", "root", "mixamorig:hips"):
        for n in names:
            if key in n.lower():
                return n
    roots = [b.name for b in arm.data.bones if b.parent is None]
    return roots[0] if roots else None


def list_actions():
    return [a.name for a in bpy.data.actions]


def apply_motion(arm, action_name: str | None, duration_frames: int, *, loop=True):
    """Play one action on the armature, looped over the shot via an NLA strip."""
    if arm is None:
        return None
    ad = arm.animation_data or arm.animation_data_create()
    if not bpy.data.actions:
        return None
    act = None
    if action_name:
        key = action_name.lower()
        act = next((a for a in bpy.data.actions if a.name.lower() == key), None) or \
            next((a for a in bpy.data.actions if key in a.name.lower()), None)
        if act is None:
            raise KeyError(f"motion '{action_name}' not found; available: {list_actions()}")
    else:
        act = ad.action or bpy.data.actions[0]
    for t in list(ad.nla_tracks):
        ad.nla_tracks.remove(t)
    ad.action = None
    track = ad.nla_tracks.new()
    track.name = f"shot_{act.name}"
    f0, f1 = act.frame_range
    strip = track.strips.new(act.name, 1, act)
    if hasattr(strip, "action_slot") and getattr(act, "slots", None) and strip.action_slot is None:
        strip.action_slot = act.slots[0]
    length = max(1.0, f1 - f0)
    if loop:
        strip.repeat = max(1.0, math.ceil(duration_frames / length))
    return act


# ---------------------------------------------------------------- materials


def principled(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emission=None, strength=0.0,
               coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if emission is not None:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


# ---------------------------------------------------------------- backgrounds


def _world_color(scene, color, strength=1.0):
    nt = scene.world.node_tree
    bg = nt.nodes.get("Background") or nt.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    out = nt.nodes.get("World Output") or nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs[0], out.inputs[0])


def _cyclorama(size=40.0, color=(0.82, 0.82, 0.82), rough=0.6, name="BG_CYC"):
    """Infinite-curve backdrop: floor that bends up into a wall behind the subject."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, 0))
    p = bpy.context.object
    p.name = name
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for e in p.data.edges:
        v = [p.data.vertices[i].co for i in e.vertices]
        e.select = all(c.y > 0 for c in v)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.extrude_region_move(TRANSFORM_OT_translate={"value": (0, 0, size / 2)})
    bpy.ops.object.mode_set(mode="OBJECT")
    bev = p.modifiers.new("curve", "BEVEL")
    bev.width = size * 0.15
    bev.segments = 16
    bev.limit_method = "ANGLE"
    p.modifiers.new("sub", "SUBSURF").levels = 1
    bpy.ops.object.shade_smooth()
    p.data.materials.append(principled(f"{name}_mat", color, rough))
    return p


def setup_background(scene, spec: dict | None, subject_size: float = 2.0):
    spec = spec or {"type": "studio_cyc"}
    kind = spec.get("type", "studio_cyc")
    if kind == "studio_cyc":
        col = tuple(spec.get("color", (0.82, 0.82, 0.82)))
        _cyclorama(size=max(40.0, subject_size * 16), color=col)
        # world matches the backdrop so a wide lens never sees a hard edge
        _world_color(scene, tuple(c * 0.6 for c in col), 0.4)
    elif kind == "night_floor":
        bpy.ops.mesh.primitive_plane_add(size=80)
        f = bpy.context.object
        f.name = "BG_WET_FLOOR"
        f.data.materials.append(principled("wet_asphalt", (0.02, 0.02, 0.025), rough=0.12))
        _world_color(scene, tuple(spec.get("sky", (0.004, 0.006, 0.015))), 1.0)
        # distant light strips = city bokeh / reflections on paint
        for i, (x, col) in enumerate([(-9, (1.0, 0.15, 0.55)), (9, (0.1, 0.7, 1.0)),
                                      (0, (1.0, 0.55, 0.15))]):
            bpy.ops.mesh.primitive_plane_add(size=1, location=(x, 14, 3 + i))
            s = bpy.context.object
            s.name = f"BG_SIGN_{i}"
            s.scale = (4, 1, 0.6)
            s.rotation_euler = (math.radians(90), 0, 0)
            s.data.materials.append(principled(f"sign_{i}", (0, 0, 0), emission=col, strength=12))
    elif kind == "hdri":
        nt = scene.world.node_tree
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(spec["path"]))
        bg = nt.nodes.get("Background")
        bg.inputs[1].default_value = spec.get("strength", 1.0)
        nt.links.new(env.outputs[0], bg.inputs[0])
        if spec.get("rotation_deg"):
            mapn = nt.nodes.new("ShaderNodeMapping")
            coord = nt.nodes.new("ShaderNodeTexCoord")
            mapn.inputs["Rotation"].default_value[2] = math.radians(spec["rotation_deg"])
            nt.links.new(coord.outputs["Generated"], mapn.inputs[0])
            nt.links.new(mapn.outputs[0], env.inputs[0])
        if spec.get("shadow_catcher", True):
            bpy.ops.mesh.primitive_plane_add(size=60)
            bpy.context.object.is_shadow_catcher = True
    elif kind == "plate":
        # real photo composited behind: render transparent + shadow catcher,
        # the plate is laid under the frames at encode time (see encode()).
        scene.render.film_transparent = True
        scene.render.image_settings.color_mode = "RGBA"
        bpy.ops.mesh.primitive_plane_add(size=60)
        bpy.context.object.is_shadow_catcher = True
        _world_color(scene, tuple(spec.get("ambient", (0.6, 0.6, 0.6))), spec.get("strength", 0.6))
    else:
        raise ValueError(f"unknown background type {kind}")
    return kind


# ---------------------------------------------------------------- lighting


def _area(name, loc, size, energy, color=(1, 1, 1), target=(0, 0, 1), shape="RECTANGLE", size_y=None):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = energy
    d.color = color
    d.shape = shape
    d.size = size
    if size_y:
        d.size_y = size_y
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    direction = Vector(target) - Vector(loc)
    o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return o


LIGHTING_PRESETS = ("studio_soft", "showroom", "night_neon", "product_hard", "product_tent")


def setup_lighting(preset: str, subject_size: float = 1.8, center=(0, 0, 0.9)):
    """Light rig scaled to the subject so the same preset works for a watch or a car."""
    s = max(subject_size, 0.05)
    c = Vector(center)
    k = s * s  # area-light energy scales with distance^2
    if preset == "studio_soft":
        _area("KEY", c + Vector((-1.6, -2.0, 1.2)) * s, 1.2 * s, 350 * k, target=c)
        _area("FILL", c + Vector((2.0, -1.4, 0.4)) * s, 1.5 * s, 90 * k, target=c)
        _area("RIM", c + Vector((0.6, 2.2, 1.4)) * s, 0.8 * s, 300 * k, target=c)
    elif preset == "showroom":
        # long overhead softbox + side strips: clean reflection lines on paint
        _area("TOP", c + Vector((0, 0, 1.6)) * s, 1.4 * s, 300 * k, target=c, size_y=0.5 * s)
        _area("STRIP_L", c + Vector((-1.6, 0, 0.5)) * s, 1.6 * s, 90 * k, target=c, size_y=0.12 * s)
        _area("STRIP_R", c + Vector((1.6, 0, 0.5)) * s, 1.6 * s, 90 * k, target=c, size_y=0.12 * s)
        _area("FRONT", c + Vector((0, -2.2, 0.6)) * s, 1.0 * s, 40 * k, target=c)
    elif preset == "night_neon":
        _area("RIM_MAGENTA", c + Vector((-1.8, 1.2, 0.6)) * s, 0.6 * s, 420 * k, (1, 0.2, 0.6), target=c)
        _area("RIM_CYAN", c + Vector((1.8, 1.2, 0.6)) * s, 0.6 * s, 420 * k, (0.2, 0.75, 1), target=c)
        _area("TOP_SODIUM", c + Vector((0, -0.6, 1.6)) * s, 0.8 * s, 160 * k, (1, 0.62, 0.3), target=c)
    elif preset == "product_hard":
        # contrasty key + two rims: metal edges and engraved detail read well
        _area("KEY", c + Vector((-1.4, -1.6, 1.4)) * s, 0.35 * s, 260 * k, target=c)
        _area("RIM_L", c + Vector((-1.8, 1.4, 0.4)) * s, 0.25 * s, 340 * k, target=c)
        _area("RIM_R", c + Vector((1.8, 1.4, 0.4)) * s, 0.25 * s, 340 * k, target=c)
    elif preset == "product_tent":
        # soft light-tent: even, low-contrast catalogue look (cloth, leather)
        for i, a in enumerate((0, 90, 180, 270)):
            r = math.radians(a)
            _area(f"TENT_{i}", c + Vector((math.cos(r) * 1.8, math.sin(r) * 1.8, 0.8)) * s,
                  1.8 * s, 110 * k, target=c)
        _area("TENT_TOP", c + Vector((0, 0, 2.0)) * s, 2.0 * s, 160 * k, target=c)
    else:
        raise ValueError(f"unknown lighting preset {preset}; choose from {LIGHTING_PRESETS}")


# ---------------------------------------------------------------- cameras

CAMERA_MOVES = ("static", "orbit", "push_in", "pull_out", "crane_up", "follow")


def _look_at(cam_obj, target):
    d = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def add_camera_segment(scene, idx, seg, *, frame_start, frame_end, center, radius, arm=None):
    """One camera per segment; timeline markers switch between them."""
    name = f"CAM_{idx:02d}_{seg.get('move', 'static')}"
    cd = bpy.data.cameras.new(name)
    cd.lens = seg.get("lens", 50)
    cd.sensor_width = 36
    if seg.get("dof"):
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = seg["dof"]
    cam = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(cam)

    move = seg.get("move", "static")
    c = Vector(center)
    aim = c + Vector((0, 0, seg.get("aim_offset_z", 0.0) * radius))
    if seg.get("focus") == "face" and arm is not None:
        aim = c + Vector((0, 0, 0.42 * radius))  # roughly head height for a standing figure
    # distance that frames the subject at this focal length (+ user zoom factor)
    fov = 2 * math.atan(18 / cd.lens)
    dist = radius / math.tan(fov / 2) * seg.get("distance", 1.15)
    height = seg.get("height", 0.15)  # elevation as fraction of distance
    az0 = math.radians(seg.get("azimuth", -30))
    az1 = math.radians(seg.get("azimuth_end", seg.get("azimuth", -30) + seg.get("orbit_deg", 0)))

    def place(az, d, h):
        return c + Vector((math.sin(az) * d, -math.cos(az) * d, h * d))

    keys = []
    if move == "static":
        keys = [(frame_start, place(az0, dist, height))]
    elif move == "orbit":
        if "orbit_deg" not in seg and "azimuth_end" not in seg:
            az1 = az0 + math.radians(120)
        n = 8
        keys = [(frame_start + (frame_end - frame_start) * i / n,
                 place(az0 + (az1 - az0) * i / n, dist, height)) for i in range(n + 1)]
    elif move == "push_in":
        keys = [(frame_start, place(az0, dist * seg.get("from", 1.6), height)),
                (frame_end, place(az0, dist * seg.get("to", 0.7), height))]
    elif move == "pull_out":
        keys = [(frame_start, place(az0, dist * seg.get("from", 0.6), height)),
                (frame_end, place(az0, dist * seg.get("to", 1.5), height))]
    elif move == "crane_up":
        keys = [(frame_start, place(az0, dist, seg.get("from_h", -0.05))),
                (frame_end, place(az0, dist, seg.get("to_h", 0.6)))]
    elif move == "follow":
        # camera rides an empty that tracks the character's hips in XY
        rig = bpy.data.objects.new(f"{name}_RIG", None)
        scene.collection.objects.link(rig)
        rig.location = (0, 0, 0)
        if arm is not None:
            bone = find_root_bone(arm)
            con = rig.constraints.new("COPY_LOCATION")
            con.target = arm
            if bone:
                con.subtarget = bone
            con.use_z = False
        cam.parent = rig
        cam.location = place(az0, dist, height) - Vector((c.x, c.y, 0))  # relative to rig
        tgt = bpy.data.objects.new(f"{name}_AIM", None)
        scene.collection.objects.link(tgt)
        tgt.parent = rig
        tgt.location = (0, 0, aim.z)
        if cd.dof.use_dof:
            cd.dof.focus_object = tgt
        tr = cam.constraints.new("TRACK_TO")
        tr.target = tgt
        tr.track_axis = "TRACK_NEGATIVE_Z"
        tr.up_axis = "UP_Y"
    else:
        raise ValueError(f"unknown camera move {move}; choose from {CAMERA_MOVES}")

    if keys:
        aim_obj = bpy.data.objects.new(f"{name}_AIM", None)
        scene.collection.objects.link(aim_obj)
        aim_obj.location = aim
        if cd.dof.use_dof:
            cd.dof.focus_object = aim_obj
        tr = cam.constraints.new("TRACK_TO")
        tr.target = aim_obj
        tr.track_axis = "TRACK_NEGATIVE_Z"
        tr.up_axis = "UP_Y"
        for f, loc in keys:
            cam.location = loc
            cam.keyframe_insert("location", frame=f)
        if len(keys) > 1:
            _ease(cam, seg.get("ease", "smooth"))
    m = scene.timeline_markers.new(name, frame=frame_start)
    m.camera = cam
    if idx == 0:
        scene.camera = cam
    return cam


def _ease(obj, mode):
    ad = obj.animation_data
    if not ad or not ad.action:
        return
    curves = []
    act = ad.action
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        curves = list(act.fcurves)
    else:  # slotted actions (Blender 4.4+/5.x)
        for layer in getattr(act, "layers", []):
            for strip in layer.strips:
                for cb in strip.channelbags:
                    curves.extend(cb.fcurves)
    for fc in curves:
        for kp in fc.keyframe_points:
            if mode == "linear":
                kp.interpolation = "LINEAR"
            else:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"


# ---------------------------------------------------------------- render / encode


def render_frames(scene, out_dir: Path) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("frame_*.png"):
        old.unlink()
    scene.render.filepath = str(out_dir / "frame_")
    bpy.ops.render.render(animation=True)
    return out_dir


def encode(frames_dir: Path, out_mp4: Path, fps: int, plate: str | None = None, crf: int = 18):
    ff = shutil.which("ffmpeg")
    if not ff:
        raise RuntimeError("ffmpeg not found on PATH")
    pattern = str(frames_dir / "frame_%04d.png")
    if plate:
        cmd = [ff, "-y", "-loop", "1", "-i", str(plate), "-framerate", str(fps), "-i", pattern,
               "-filter_complex",
               "[0:v][1:v]scale2ref=w=iw:h=ih[bg][fg];[bg][fg]overlay=shortest=1,format=yuv420p",
               "-r", str(fps), "-c:v", "libx264", "-crf", str(crf), str(out_mp4)]
    else:
        cmd = [ff, "-y", "-framerate", str(fps), "-i", pattern, "-c:v", "libx264",
               "-pix_fmt", "yuv420p", "-crf", str(crf), str(out_mp4)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return out_mp4


def contact_sheet(frames_dir: Path, out_png: Path, n=6):
    """Evenly spaced stills in one image — used for the 固定度 (consistency) QC check."""
    ff = shutil.which("ffmpeg")
    frames = sorted(frames_dir.glob("frame_*.png"))
    if not ff or not frames:
        return None
    pick = [frames[round(i * (len(frames) - 1) / max(1, n - 1))] for i in range(n)]
    args = [ff, "-y"]
    for p in pick:
        args += ["-i", str(p)]
    args += ["-filter_complex", "".join(f"[{i}:v]" for i in range(len(pick))) +
             f"hstack=inputs={len(pick)}", str(out_png)]
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return out_png
