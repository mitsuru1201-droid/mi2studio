#!/usr/bin/env bash
# out/ のレンダー結果から納品ファイルを作る（音量 -16 LUFS に整える・メール版を 10MB 以下に）
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p nobgm
norm() { ffmpeg -hide_banner -loglevel error -y -i "$1" -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"; }
norm out/main.mp4 857-proposal-video-main.mp4
norm out/vertical.mp4 857-proposal-video-vertical.mp4
norm out/main-nobgm.mp4 nobgm/857-proposal-video-main-nobgm.mp4
norm out/vertical-nobgm.mp4 nobgm/857-proposal-video-vertical-nobgm.mp4
# メール版：2 パス 900kbps（70 秒で約 8.5MB）
P=out/x264pass
ffmpeg -hide_banner -loglevel error -y -i 857-proposal-video-main.mp4 -c:v libx264 -preset slow -b:v 900k -pass 1 -passlogfile $P -an -f mp4 /dev/null
ffmpeg -hide_banner -loglevel error -y -i 857-proposal-video-main.mp4 -c:v libx264 -preset slow -b:v 900k -pass 2 -passlogfile $P -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart 857-proposal-video-mail.mp4
ls -la 857-proposal-video-* nobgm/
