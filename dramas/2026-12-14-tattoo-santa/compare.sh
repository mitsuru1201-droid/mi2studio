#!/usr/bin/env bash
# 比較動画：MAGI-2 版と Seedance 2.0 fast 版を左右に並べた縦型 1080x1920・15秒（音なし）
# 先に bash assemble.sh（MAGI-2）と bash assemble.sh seedance20fast santa_rough_seedance.mp4 を作っておく
# 音は bash finish/mix.sh santa_compare_silent.mp4 santa_compare_v1.mp4 で重ねる
set -euo pipefail
cd "$(dirname "$0")"
A=santa_rough_v2.mp4          # MAGI-2
B=santa_rough_seedance.mp4    # Seedance 2.0 fast
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
FL=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
BG=0x0d1117
ffmpeg -v error -y -i "$A" -i "$B" -filter_complex "
color=c=$BG:s=1080x1920:r=25:d=15[bg];
[0:v]scale=528:939,setsar=1[a];
[1:v]scale=528:939,setsar=1[b];
[bg][a]overlay=8:470[t1];
[t1][b]overlay=544:470,
drawtext=fontfile=$F:text='MAGI-2  vs  Seedance 2.0 fast':fontsize=58:fontcolor=white:x=(w-tw)/2:y=250,
drawtext=fontfile=$FL:text='same keyframes / same prompts / same edit':fontsize=30:fontcolor=0xb0b8c4:x=(w-tw)/2:y=340,
drawbox=x=8:y=1425:w=528:h=4:color=0xd93a2b:t=fill,
drawbox=x=544:y=1425:w=528:h=4:color=0x6fa8dc:t=fill,
drawtext=fontfile=$F:text='MAGI-2':fontsize=46:fontcolor=white:x=8+(528-tw)/2:y=1455,
drawtext=fontfile=$FL:text='1080p / 4s / 10 credits':fontsize=26:fontcolor=0xb0b8c4:x=8+(528-tw)/2:y=1520,
drawtext=fontfile=$F:text='Seedance 2.0 fast':fontsize=46:fontcolor=white:x=544+(528-tw)/2:y=1455,
drawtext=fontfile=$FL:text='720p / 4s / 10 credits':fontsize=26:fontcolor=0xb0b8c4:x=544+(528-tw)/2:y=1520,
format=yuv420p[v]" -map "[v]" -t 15 -c:v libx264 -crf 18 -movflags +faststart santa_compare_silent.mp4
echo done
