G="$(FINISH=1 GRAIN_FINISH=8 ./looks.sh drive)"; I=""; for n in L1 L1 L2 L2_f L3 L3_f; do I="$I -loop 1 -framerate 24 -t 5.5 -i $n.png"; done
F="$G"
F="$F;[4]fade=in:st=2.08:d=0.06:alpha=1[b2];[5]fade=in:st=2.04:d=0.05:alpha=1,fade=out:st=2.16:d=0.5:alpha=1[f2]"
F="$F;[6]fade=in:st=2.40:d=0.06:alpha=1[b3];[7]fade=in:st=2.36:d=0.05:alpha=1,fade=out:st=2.48:d=0.45:alpha=1[f3]"
p=v;k=0;for l in 2 b2 f2 b3 f3;do k=$((k+1));F="$F;[$p][$l]overlay=format=auto[o$k]";p=o$k;done
ffmpeg -v error -y -i raw.mp4 -i p.wav $I -filter_complex "$F" -map "[$p]" -map 1:a -af loudnorm=I=-14:TP=-1.5 -t 5.5 -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -ar 48000 -b:a 192k -movflags +faststart opening_v2.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 opening_v2.mp4
ffmpeg -v error -y -i opening_v2.mp4 -vf "select='eq(n,0)+eq(n,8)+eq(n,20)+eq(n,34)+eq(n,51)+eq(n,58)+eq(n,72)+eq(n,130)',scale=320:-2,tile=8x1" -frames:v 1 -fps_mode vfr ps.jpg
ffmpeg -v error -y -ss 3.3 -i opening_v2.mp4 -frames:v 1 big.png
