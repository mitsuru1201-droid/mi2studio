"""Build stand-in assets so the whole pipeline can be tested before real 3D files exist.

    python pipeline/build_smoke_assets.py

Writes assets/_smoke/{mannequin,car_proxy,watch_proxy}.glb.
 - mannequin.glb : skinned armature with two actions, "walk" and "dance"
   (same role as a Tripo/Meshy auto-rigged GLB with preset motions)
 - car_proxy.glb : simple car body with paint/glass/tyre materials
 - watch_proxy.glb : watch case/dial/strap with metal materials
These are placeholders for the pipeline check only, not test subjects.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))

import bpy  # noqa: E402
import mi3d  # noqa: E402

OUT = ROOT / "assets" / "_smoke"

BONES = {  # name: (head, tail, parent)
    "Hips": ((0, 0, 0.95), (0, 0, 1.05), None),
    "Spine": ((0, 0, 1.05), (0, 0, 1.45), "Hips"),
    "Head": ((0, 0, 1.47), (0, 0, 1.75), "Spine"),
    "UpperArm.L": ((0.21, 0, 1.42), (0.23, 0, 1.13), "Spine"),
    "LowerArm.L": ((0.23, 0, 1.13), (0.24, 0, 0.86), "UpperArm.L"),
    "UpperArm.R": ((-0.21, 0, 1.42), (-0.23, 0, 1.13), "Spine"),
    "LowerArm.R": ((-0.23, 0, 1.13), (-0.24, 0, 0.86), "UpperArm.R"),
    "UpperLeg.L": ((0.1, 0, 0.95), (0.1, 0, 0.52), "Hips"),
    "LowerLeg.L": ((0.1, 0, 0.52), (0.1, 0, 0.07), "UpperLeg.L"),
    "UpperLeg.R": ((-0.1, 0, 0.95), (-0.1, 0, 0.52), "Hips"),
    "LowerLeg.R": ((-0.1, 0, 0.52), (-0.1, 0, 0.07), "UpperLeg.R"),
}


def _part(kind, loc, scale, bone, mat, rot=(0, 0, 0)):
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=loc)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, location=loc)
    o = bpy.context.object
    o.scale = scale
    o.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    vg = o.vertex_groups.new(name=bone)
    vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o


def _mid(a, b):
    return tuple((x + y) / 2 for x, y in zip(a, b))


def build_mannequin():
    mi3d.reset_scene()
    skin = mi3d.principled("skin", (0.75, 0.55, 0.45), 0.45)
    cloth = mi3d.principled("jacket", (0.08, 0.12, 0.35), 0.7)
    pants = mi3d.principled("pants", (0.05, 0.05, 0.06), 0.8)
    hair = mi3d.principled("hair", (0.45, 0.06, 0.08), 0.35)
    eye = mi3d.principled("eye", (0.02, 0.02, 0.02), 0.2)

    ad = bpy.data.armatures.new("RIG")
    arm = bpy.data.objects.new("RIG", ad)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (h, t, p) in BONES.items():
        b = ad.edit_bones.new(name)
        b.head, b.tail = h, t
        if p:
            b.parent = ad.edit_bones[p]
            b.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")

    parts = []
    for name, (h, t, _p) in BONES.items():
        length = math.dist(h, t)
        if name == "Head":
            parts.append(_part("sphere", (0, 0, 1.6), (0.11, 0.12, 0.13), name, skin))
            parts.append(_part("sphere", (0, 0.01, 1.66), (0.118, 0.125, 0.11), name, hair))
            for x in (0.04, -0.04):
                parts.append(_part("sphere", (x, -0.105, 1.61), (0.016, 0.01, 0.016), name, eye))
            continue
        r = {"Hips": 0.15, "Spine": 0.16}.get(name, 0.05 if "Arm" in name else 0.07)
        mat = cloth if name in ("Spine", "Hips") or "Arm" in name else pants
        if name.startswith("LowerArm"):
            mat = skin
        parts.append(_part("cyl", _mid(h, t), (r, r * 0.8, length / 2 + 0.02), name, mat))
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.object
    body.name = "BODY"
    body.parent = arm
    body.modifiers.new("Armature", "ARMATURE").object = arm

    arm.animation_data_create()
    pb = arm.pose.bones
    for b in pb:
        b.rotation_mode = "XYZ"

    def key(action_name, frames, fn):
        act = bpy.data.actions.new(action_name)
        act.use_fake_user = True
        arm.animation_data.action = act
        for f in frames:
            fn(f)
            for b in pb:
                b.keyframe_insert("rotation_euler", frame=f)
                b.keyframe_insert("location", frame=f)
        tr = arm.animation_data.nla_tracks.new()
        tr.name = action_name
        tr.strips.new(action_name, 1, act)
        arm.animation_data.action = None

    def walk(f):
        ph = 2 * math.pi * (f - 1) / 24
        s = math.sin(ph)
        pb["UpperLeg.L"].rotation_euler.x = 0.45 * s
        pb["UpperLeg.R"].rotation_euler.x = -0.45 * s
        pb["LowerLeg.L"].rotation_euler.x = -0.5 * max(0, -math.cos(ph))
        pb["LowerLeg.R"].rotation_euler.x = -0.5 * max(0, math.cos(ph))
        pb["UpperArm.L"].rotation_euler.x = -0.35 * s
        pb["UpperArm.R"].rotation_euler.x = 0.35 * s
        pb["LowerArm.L"].rotation_euler.x = pb["LowerArm.R"].rotation_euler.x = 0.25
        pb["Hips"].location.y = 0.02 * abs(math.cos(ph))  # bob (bone Y = world Z)
        pb["Spine"].rotation_euler.y = 0.08 * s
        pb["Head"].rotation_euler.y = -0.06 * s

    def dance(f):
        ph = 2 * math.pi * (f - 1) / 48
        s, c = math.sin(ph), math.cos(2 * ph)
        pb["Hips"].location.x = 0.06 * s
        pb["Hips"].rotation_euler.y = 0.12 * s
        pb["Spine"].rotation_euler.y = -0.18 * s
        pb["Head"].rotation_euler.z = 0.25 * s
        pb["UpperArm.L"].rotation_euler.y = 1.9 + 0.5 * c
        pb["UpperArm.R"].rotation_euler.y = -1.9 - 0.5 * c
        pb["LowerArm.L"].rotation_euler.x = pb["LowerArm.R"].rotation_euler.x = 0.9 + 0.4 * s
        pb["UpperLeg.L"].rotation_euler.x = 0.25 * max(0, s)
        pb["UpperLeg.R"].rotation_euler.x = 0.25 * max(0, -s)
        pb["LowerLeg.L"].rotation_euler.x = -0.4 * max(0, s)
        pb["LowerLeg.R"].rotation_euler.x = -0.4 * max(0, -s)

    key("walk", range(1, 26, 2), walk)
    for b in pb:
        b.rotation_euler = (0, 0, 0)
        b.location = (0, 0, 0)
    key("dance", range(1, 50, 4), dance)
    _export("mannequin.glb", animations=True)


def build_car():
    mi3d.reset_scene()
    paint = mi3d.principled("paint_red", (0.45, 0.02, 0.03), 0.25, metal=0.4, coat=1.0)
    glass = mi3d.principled("glass", (0.02, 0.025, 0.03), 0.05)
    tyre = mi3d.principled("tyre", (0.015, 0.015, 0.015), 0.85)
    rim = mi3d.principled("rim", (0.8, 0.8, 0.82), 0.2, metal=1.0)
    lamp = mi3d.principled("lamp", (1, 1, 1), 0.1, emission=(1, 0.95, 0.85), strength=6)
    objs = []

    def box(loc, dims, mat, bevel=0.08):
        bpy.ops.mesh.primitive_cube_add(location=loc)
        o = bpy.context.object
        o.scale = [d / 2 for d in dims]
        bpy.ops.object.transform_apply(scale=True)
        m = o.modifiers.new("b", "BEVEL")
        m.width, m.segments = bevel, 4
        o.data.materials.append(mat)
        bpy.ops.object.shade_smooth()
        objs.append(o)
        return o

    box((0, 0, 0.62), (1.85, 4.5, 0.62), paint, 0.14)
    box((0, 0.25, 1.15), (1.6, 2.3, 0.5), glass, 0.18)
    for x in (-0.93, 0.93):
        for y in (-1.4, 1.45):
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.36, depth=0.28,
                                                location=(x, y, 0.36), rotation=(0, math.pi / 2, 0))
            t = bpy.context.object
            t.data.materials.append(tyre)
            bpy.ops.object.shade_smooth()
            objs.append(t)
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.22, depth=0.3,
                                                location=(x, y, 0.36), rotation=(0, math.pi / 2, 0))
            w = bpy.context.object
            w.data.materials.append(rim)
            objs.append(w)
    for x in (-0.65, 0.65):
        box((x, -2.24, 0.72), (0.38, 0.05, 0.12), lamp, 0.02)
    _join(objs, "CAR")
    _export("car_proxy.glb")


def build_watch():
    mi3d.reset_scene()
    steel = mi3d.principled("steel", (0.85, 0.85, 0.87), 0.12, metal=1.0)
    dial = mi3d.principled("dial", (0.03, 0.06, 0.18), 0.3, metal=0.3)
    hand = mi3d.principled("hand", (0.95, 0.95, 0.95), 0.2, metal=1.0)
    leather = mi3d.principled("leather", (0.22, 0.11, 0.05), 0.55)
    objs = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.02, depth=0.011, location=(0, 0, 0.0055))
    objs.append(bpy.context.object)
    objs[-1].data.materials.append(steel)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.0175, depth=0.001, location=(0, 0, 0.0115))
    objs.append(bpy.context.object)
    objs[-1].data.materials.append(dial)
    for i in range(12):
        a = 2 * math.pi * i / 12
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0145 * math.sin(a), 0.0145 * math.cos(a), 0.0121),
                                        rotation=(0, 0, -a))
        o = bpy.context.object
        o.scale = (0.0007, 0.0028 if i % 3 == 0 else 0.0016, 0.0004)
        o.data.materials.append(hand)
        objs.append(o)
    for ang, ln in ((0.6, 0.011), (2.4, 0.015)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.5 * ln * math.sin(ang), 0.5 * ln * math.cos(ang), 0.0126),
                                        rotation=(0, 0, -ang))
        o = bpy.context.object
        o.scale = (0.0009, ln, 0.0004)
        o.data.materials.append(hand)
        objs.append(o)
    for y in (0.035, -0.035):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0.004))
        o = bpy.context.object
        o.scale = (0.02, 0.035, 0.0035)
        o.data.materials.append(leather)
        objs.append(o)
    for o in objs:
        o.select_set(True)
    _join(objs, "WATCH")
    _export("watch_proxy.glb")


def _join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    bpy.context.object.name = name


def _export(fname, animations=False):
    OUT.mkdir(parents=True, exist_ok=True)
    kw = dict(filepath=str(OUT / fname), export_format="GLB", export_apply=True,
              export_animations=animations)
    if animations:
        kw["export_animation_mode"] = "NLA_TRACKS"
    bpy.ops.export_scene.gltf(**kw)
    print("wrote", OUT / fname)


if __name__ == "__main__":
    build_mannequin()
    build_car()
    build_watch()
