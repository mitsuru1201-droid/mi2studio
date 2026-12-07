#!/usr/bin/env bash
# ルートA（クラウド／ヘッドレス）の環境構築。Blender本体の代わりに PyPI の bpy を使う。
# 2026-12-07 確認：bpy 5.3.0 / Python 3.13 / Cycles(CPU) で動作。EEVEE は GPU なしだと 1枚50秒超で実用外。
set -euo pipefail
VENV="${VENV:-$HOME/.venv-blender}"
python3 -m venv "$VENV"
"$VENV/bin/pip" install -q --upgrade pip
"$VENV/bin/pip" install -q bpy
command -v ffmpeg >/dev/null || { echo "ffmpeg が必要です（apt-get install -y ffmpeg）"; exit 1; }
"$VENV/bin/python" -c "import bpy; print('bpy', bpy.app.version_string)"
echo "OK: $VENV/bin/python pipeline/render_shot.py shots/smoke.json --preview"
