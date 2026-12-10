#!/usr/bin/env bash
# out/ のレンダー結果から納品ファイルを作る（音量を -14 LUFS に整える・メール版を 10MB 以下に）
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p nobgm
norm() { ffmpeg -hide_banner -loglevel error -y -i "$1" -c:v copy -af "loudnorm=I=-14:TP=-1.0:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"; }
norm out/main.mp4 akane-pv-main.mp4
norm out/vertical.mp4 akane-pv-vertical.mp4
norm out/main-nobgm.mp4 nobgm/akane-pv-main-nobgm.mp4
norm out/vertical-nobgm.mp4 nobgm/akane-pv-vertical-nobgm.mp4
# メール版：2 パス 1500kbps（45.5 秒で約 9MB）
P=out/x264pass
ffmpeg -hide_banner -loglevel error -y -i akane-pv-main.mp4 -c:v libx264 -preset slow -b:v 1500k -pass 1 -passlogfile $P -an -f mp4 /dev/null
ffmpeg -hide_banner -loglevel error -y -i akane-pv-main.mp4 -c:v libx264 -preset slow -b:v 1500k -pass 2 -passlogfile $P -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart akane-pv-mail.mp4
ls -la akane-pv-* nobgm/
