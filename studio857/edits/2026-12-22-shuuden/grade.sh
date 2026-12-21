#!/usr/bin/env bash
# grade.sh <in> <ss> <dur> <pre-filter> <out>
set -euo pipefail
G="$(FINISH=1 GRAIN_FINISH=8 "$(dirname "$0")/looks.sh" drive)"
G="${G/\[0:v\]/[0:v]$4,scale=1080:1920:flags=lanczos,setsar=1,}"
ffmpeg -v error -y -ss "$2" -t "$3" -i "$1" -filter_complex "$G" -map "[v]" -map 0:a -r 24 -c:v libx264 -preset medium -crf 15 -g 12 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 "$5"
