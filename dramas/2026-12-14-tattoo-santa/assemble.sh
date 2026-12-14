#!/usr/bin/env bash
# 仮編集：8カット＋エンドカードを15秒につなぐ（音なし）。media/video で実行
set -euo pipefail
cd "$(dirname "$0")/media/video"
# ファイル 開始秒 長さ
CUTS=(
"cut01_magi2.mp4 0.3 1.5"
"cut02_magi2.mp4 0.0 1.2"
"cut03_magi2.mp4 1.0 1.5"
"cut035_magi2.mp4 0.6 2.5"
"cut04_magi2.mp4 1.7 1.3"
"cut05_magi2.mp4 0.5 1.5"
"cut06_magi2.mp4 1.0 2.0"
"cut07_magi2.mp4 0.5 2.5"
)
rm -f list.txt
i=0
for c in "${CUTS[@]}"; do set -- $c; i=$((i+1))
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$1" -vf "scale=1080:1920,fps=25,format=yuv420p" -an -c:v libx264 -crf 18 seg$i.mp4
  echo "file seg$i.mp4" >> list.txt
done
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy body.mp4
# 最後のカットからエンドカードへ0.5秒でクロスフェード（本編13.5秒＋エンド2秒−0.5秒＝15秒）
ffmpeg -v error -y -i body.mp4 -loop 1 -t 2 -i ../real/endcard.png -filter_complex \
 "[0:v]fps=25,settb=1/25[b];[1:v]scale=1080:1920,format=yuv420p,fps=25,settb=1/25[e];[b][e]xfade=transition=fade:duration=0.5:offset=13.0,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -crf 18 -movflags +faststart ../../santa_rough_v2.mp4
rm -f seg*.mp4 list.txt body.mp4
