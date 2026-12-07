"""Image -> 3D (+ auto-rig + preset motion) via Tripo / Meshy / Rodin. Stdlib only.

STATUS: 未検証。2026-12-07 時点、このクラウド環境からは api.tripo3d.ai /
api.meshy.ai / hyperhuman.deemos.com がネットワーク設定で遮断されており、APIキーも
未登録のため一度も疎通していない。エンドポイント・パラメータ名は各社の公開ドキュメント
の記憶に基づく。初回実行時に各社ドキュメントと突き合わせて直すこと。

Keys come from env vars (never commit them): TRIPO_API_KEY, MESHY_API_KEY, RODIN_API_KEY.

    python pipeline/convert_3d.py tripo  model  assets/person/ref_front.png  -o assets/person/model.glb
    python pipeline/convert_3d.py tripo  rig    --task <model_task_id>        -o assets/person/rigged.glb
    python pipeline/convert_3d.py tripo  motion --task <rig_task_id> --preset preset:walk -o assets/person/walk.glb
    python pipeline/convert_3d.py meshy  model  front.png [side.png back.png]  -o assets/person/model.glb
    python pipeline/convert_3d.py meshy  rig    --task <model_task_id>        -o assets/person/rigged.glb
    python pipeline/convert_3d.py rodin  model  a.jpg b.jpg c.jpg d.jpg e.jpg -o assets/product/watch.glb

Every call appends a line to assets/convert_log.jsonl (tool, task id, inputs, cost note)
so report.md can cite exactly which generation produced which asset.
"""
from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import os
import sys
import time
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "assets" / "convert_log.jsonl"


# ---------------------------------------------------------------- http


def _req(method, url, key, body=None, headers=None, raw=None):
    h = {"Authorization": f"Bearer {key}"}
    h.update(headers or {})
    data = raw
    if body is not None:
        data = json.dumps(body).encode()
        h["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, method=method, headers=h)
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode())


def _multipart(fields: list[tuple[str, str | Path]]):
    boundary = uuid.uuid4().hex
    out = bytearray()
    for name, val in fields:
        out += f"--{boundary}\r\n".encode()
        if isinstance(val, Path):
            ctype = mimetypes.guess_type(val.name)[0] or "application/octet-stream"
            out += (f'Content-Disposition: form-data; name="{name}"; filename="{val.name}"\r\n'
                    f"Content-Type: {ctype}\r\n\r\n").encode()
            out += val.read_bytes()
        else:
            out += f'Content-Disposition: form-data; name="{name}"\r\n\r\n{val}'.encode()
        out += b"\r\n"
    out += f"--{boundary}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={boundary}"


def _download(url, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(url, timeout=600) as r:
        dest.write_bytes(r.read())
    print("saved", dest)
    return dest


def _data_uri(p: Path):
    ctype = mimetypes.guess_type(p.name)[0] or "image/png"
    return f"data:{ctype};base64," + base64.b64encode(p.read_bytes()).decode()


def _log(**kw):
    LOG.parent.mkdir(parents=True, exist_ok=True)
    kw["at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    with LOG.open("a") as f:
        f.write(json.dumps(kw, ensure_ascii=False) + "\n")


def _key(env):
    k = os.environ.get(env)
    if not k:
        sys.exit(f"{env} is not set")
    return k


# ---------------------------------------------------------------- Tripo

TRIPO = "https://api.tripo3d.ai/v2/openapi"


def tripo_task(key, body, poll=10):
    tid = _req("POST", f"{TRIPO}/task", key, body)["data"]["task_id"]
    print("tripo task", tid, body.get("type"))
    while True:
        d = _req("GET", f"{TRIPO}/task/{tid}", key)["data"]
        st = d.get("status")
        if st == "success":
            return tid, d
        if st in ("failed", "cancelled", "banned", "expired"):
            raise RuntimeError(f"tripo {tid}: {st} {d}")
        time.sleep(poll)


def tripo_model_url(d):
    out = d.get("output", {})
    return out.get("pbr_model") or out.get("model") or out.get("base_model")


def tripo(args):
    key = _key("TRIPO_API_KEY")
    if args.step == "model":
        files = []
        for p in map(Path, args.images):
            body, ctype = _multipart([("file", p)])
            tok = _req("POST", f"{TRIPO}/upload", key, raw=body,
                       headers={"Content-Type": ctype})["data"]["image_token"]
            files.append({"type": p.suffix.lstrip(".").replace("jpeg", "jpg"), "file_token": tok})
        if len(files) == 1:
            body = {"type": "image_to_model", "file": files[0], "texture": True, "pbr": True}
        else:  # order: front, left, back, right
            body = {"type": "multiview_to_model", "files": files, "texture": True, "pbr": True}
    elif args.step == "rig":
        body = {"type": "animate_rig", "original_model_task_id": args.task, "out_format": "glb"}
    elif args.step == "motion":
        body = {"type": "animate_retarget", "original_model_task_id": args.task,
                "animation": args.preset, "out_format": "glb"}
    tid, d = tripo_task(key, body)
    _download(tripo_model_url(d), Path(args.out))
    _log(tool="tripo", step=args.step, task_id=tid, inputs=args.images or args.task,
         preset=args.preset, out=args.out)


# ---------------------------------------------------------------- Meshy

MESHY = "https://api.meshy.ai/openapi/v1"


def meshy_wait(key, path, tid, poll=10):
    while True:
        d = _req("GET", f"{MESHY}/{path}/{tid}", key)
        st = d.get("status")
        if st == "SUCCEEDED":
            return d
        if st in ("FAILED", "CANCELED", "EXPIRED"):
            raise RuntimeError(f"meshy {tid}: {st} {d.get('task_error')}")
        time.sleep(poll)


def meshy(args):
    key = _key("MESHY_API_KEY")
    if args.step == "model":
        imgs = [_data_uri(Path(p)) for p in args.images]
        if len(imgs) == 1:
            path, body = "image-to-3d", {"image_url": imgs[0], "enable_pbr": True, "should_texture": True}
        else:
            path, body = "multi-image-to-3d", {"image_urls": imgs[:4], "enable_pbr": True,
                                               "should_texture": True}
        tid = _req("POST", f"{MESHY}/{path}", key, body)["result"]
        d = meshy_wait(key, path, tid)
        url = d["model_urls"]["glb"]
    elif args.step == "rig":
        path = "rigging"
        tid = _req("POST", f"{MESHY}/{path}", key,
                   {"input_task_id": args.task, "height_meters": args.height})["result"]
        d = meshy_wait(key, path, tid)
        res = d.get("result", {})
        url = res.get("rigged_character_glb_url")
        # Meshy also returns basic walking/running clips with the rig
        for name, u in (res.get("basic_animations") or {}).items():
            if isinstance(u, str) and u.endswith(".glb"):
                _download(u, Path(args.out).with_name(f"{Path(args.out).stem}_{name}.glb"))
    elif args.step == "motion":
        path = "animations"
        tid = _req("POST", f"{MESHY}/{path}", key,
                   {"rig_task_id": args.task, "action_id": int(args.preset)})["result"]
        d = meshy_wait(key, path, tid)
        url = d.get("result", {}).get("animation_glb_url")
    _download(url, Path(args.out))
    _log(tool="meshy", step=args.step, task_id=tid, inputs=args.images or args.task,
         preset=args.preset, out=args.out)


# ---------------------------------------------------------------- Rodin (Hyper3D)

RODIN = "https://hyperhuman.deemos.com/api/v2"


def rodin(args):
    key = _key("RODIN_API_KEY")
    if args.step != "model":
        sys.exit("rodin: only 'model' (rig with Mixamo/AccuRIG or Tripo afterwards)")
    fields = [("images", Path(p)) for p in args.images[:5]]
    fields += [("geometry_file_format", "glb"), ("material", "PBR"), ("quality", "high")]
    body, ctype = _multipart(fields)
    r = _req("POST", f"{RODIN}/rodin", key, raw=body, headers={"Content-Type": ctype})
    tid, sub_key = r["uuid"], r["jobs"]["subscription_key"]
    while True:
        jobs = _req("POST", f"{RODIN}/status", key, {"subscription_key": sub_key})["jobs"]
        sts = {j["status"] for j in jobs}
        if sts <= {"Done"}:
            break
        if "Failed" in sts:
            raise RuntimeError(f"rodin {tid} failed")
        time.sleep(10)
    items = _req("POST", f"{RODIN}/download", key, {"task_uuid": tid})["list"]
    glb = next(i for i in items if i["name"].endswith(".glb"))
    _download(glb["url"], Path(args.out))
    _log(tool="rodin", step="model", task_id=tid, inputs=args.images, out=args.out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tool", choices=["tripo", "meshy", "rodin"])
    ap.add_argument("step", choices=["model", "rig", "motion"])
    ap.add_argument("images", nargs="*")
    ap.add_argument("--task", help="previous task id (rig: model task, motion: rig task)")
    ap.add_argument("--preset", help="tripo: e.g. preset:walk / meshy: action_id")
    ap.add_argument("--height", type=float, default=1.65, help="meshy rig: character height (m)")
    ap.add_argument("-o", "--out", required=True)
    args = ap.parse_args()
    {"tripo": tripo, "meshy": meshy, "rodin": rodin}[args.tool](args)


if __name__ == "__main__":
    main()
