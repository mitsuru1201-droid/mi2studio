set -e
python3 pv.py v.mp4 ${1:-844:1500:180:140}
G="$(FINISH=1 GRAIN_FINISH=8 ./looks.sh drive)"; ffmpeg -v error -y -i raw.mp4 -i p.wav -i t290.png -loop 1 -t 6 -framerate 24 -i t410.png -loop 1 -t 6 -framerate 24 -i t530.png -filter_complex "$G;[3]fade=in:st=2.08:d=0.15:alpha=1[l2];[4]fade=in:st=2.08:d=0.15:alpha=1[l3];[v][2]overlay=format=auto[x];[x][l2]overlay=format=auto[y];[y][l3]overlay=format=auto[z]" -map "[z]" -shortest -map 1:a -af loudnorm=I=-14:TP=-1.5 -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -ar 48000 -b:a 192k -movflags +faststart opening_v1.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 opening_v1.mp4
ffmpeg -v error -y -i opening_v1.mp4 -vf "select='eq(n,0)+eq(n,8)+eq(n,20)+eq(n,34)+eq(n,49)+eq(n,56)+eq(n,90)+eq(n,130)',scale=320:-2,tile=8x1" -frames:v 1 -fps_mode vfr ps.jpg
