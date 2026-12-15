#!/usr/bin/env bash
# 仕上げ：santa_rough_v2.mp4 に効果音＋BGMを重ね、-14 LUFS にそろえて santa_final_v1.mp4 を作る
# 効果音は Epidemic Sound（Higgsfield経由でダウンロード）。sfx/ と bgm.mp3 はライセンス素材なのでリポジトリに入れない
set -euo pipefail
cd "$(dirname "$0")"
# 使い方: bash finish/mix.sh [入力=santa_rough_v2.mp4] [出力=santa_final_v1.mp4]（このドラマのフォルダ基準）
V=../${1:-santa_rough_v2.mp4}
OUT=../${2:-santa_final_v1.mp4}
S=sfx
# 書式: 入力ファイル  素材の開始秒  長さ  タイムライン上の秒  音量  追加フィルタ
CUES=(
"$S/hum.mp3    10.0 15.0 0.0  0.10 lowpass=f=900,afade=t=in:d=0.8,afade=t=out:st=14.0:d=1.0"
"$S/train.mp3   6.0 15.0 0.0  0.07 lowpass=f=1500,afade=t=in:d=2,afade=t=out:st=12.5:d=2.5"
"$S/coin.mp3    0.2  1.0 1.7  0.50 afade=t=out:st=0.8:d=0.2"
"$S/knock.mp3   0.0  0.5 3.0  0.60 afade=t=out:st=0.4:d=0.1"
"$S/vend.mp3   10.2  1.0 4.3  0.55 afade=t=out:st=0.7:d=0.3"
"$S/magic.mp3   0.2  2.2 4.6  0.45 afade=t=out:st=1.7:d=0.5"
"$S/bell.mp3    0.0  0.9 5.9  0.32 afade=t=out:st=0.6:d=0.3"
"$S/cloth.mp3   0.2  1.0 7.0  0.25 afade=t=out:st=0.8:d=0.2"
"$S/bell.mp3    2.3  0.9 8.5  0.12 highpass=f=1500,aecho=0.6:0.5:120:0.3,afade=t=out:st=0.6:d=0.3"
"$S/cloth.mp3   0.2  1.5 9.6  0.40 afade=t=out:st=1.2:d=0.3"
"$S/steps.mp3   2.0  2.6 11.5 0.30 afade=t=in:d=0.3,afade=t=out:st=1.8:d=0.8"
"$S/hooves.mp3  1.0  3.0 11.6 0.22 lowpass=f=4000,afade=t=in:d=0.3,afade=t=out:st=1.8:d=1.2"
)
ARGS=(-i "$V"); FC=""; MIX=""; n=1
for c in "${CUES[@]}"; do
  read -r f ss dur at vol extra <<<"$c"
  ARGS+=(-ss "$ss" -t "$dur" -i "$f")
  ms=$(awk -v a="$at" 'BEGIN{printf "%d", a*1000}')
  FC+="[$n:a]aformat=sample_rates=48000:channel_layouts=stereo,$extra,volume=$vol,adelay=${ms}|${ms}[a$n];"
  MIX+="[a$n]"; n=$((n+1))
done
# BGM：9秒まで無音→12秒で最大→最後の和音で終わる
ARGS+=(-i bgm.mp3)
FC+="[$n:a]aformat=sample_rates=48000:channel_layouts=stereo,volume='if(lt(t,9),0,if(lt(t,12),0.55*(t-9)/3,0.55))':eval=frame,atrim=0:15[a$n];"
MIX+="[a$n]"; n=$((n+1))
FC+="${MIX}amix=inputs=$((n-1)):normalize=0:duration=longest,atrim=0:15[aout]"
TMP=$(mktemp -d)
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "$FC" -map "[aout]" -c:a pcm_s24le "$TMP/premix.wav"
# 2パスのラウドネス正規化（SNS向け -14 LUFS / -1.5 dBTP）
J=$(ffmpeg -hide_banner -i "$TMP/premix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
# 一瞬の大きい音（ノック・缶）で上げ幅が止まらないよう、ゲイン→リミッターの順にする
GAIN=$(python3 -c "print(round(-14-float('$(g input_i)')+2.3,2))")
LN="volume=${GAIN}dB,alimiter=limit=0.72:attack=1:release=60:level=disabled"
ffmpeg -v error -y -i "$V" -i "$TMP/premix.wav" -map 0:v -map 1:a -af "$LN" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
rm -rf "$TMP"
echo done
