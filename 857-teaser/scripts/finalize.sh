#!/usr/bin/env bash
# out/ のレンダー結果から納品ファイルを作る（-14 LUFS に整え、Instagram 向けに H.264 CRF18 で再エンコード）
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p nobgm
enc() { ffmpeg -hide_banner -loglevel error -y -i "$1" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"; }
enc out/main.mp4 857-musashinosuke-teaser.mp4
enc out/main-nobgm.mp4 nobgm/857-musashinosuke-teaser-nobgm.mp4
ls -la 857-musashinosuke-teaser.mp4 nobgm/
