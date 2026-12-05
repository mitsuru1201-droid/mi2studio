#!/usr/bin/env bash
# Turn an AI clip into a finished 857 Reel: 9:16, 24fps, look applied, seamless loop.
#
#   reel.sh <look> <input_clip> <output.mp4> [fade_seconds=0.6]
#
# Loop trick: the clip's first `fade` seconds are cross-faded onto its end, and the output
# starts right after them, so the last frame flows into the first one. Output = length - fade.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
LOOK="$1"; IN="$2"; OUT="$3"; FADE="${4:-0.6}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

if [ "$FADE" = "0" ]; then   # clip already loops (start_image = end_image): grade only
  "$HERE/grade.sh" "$LOOK" "$IN" "$OUT" reel; exit 0
fi
"$HERE/grade.sh" "$LOOK" "$IN" "$TMP/graded.mp4" reel >/dev/null
DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP/graded.mp4")"
OFF="$(python3 -c "print(round($DUR - 2*$FADE, 3))")"

ffmpeg -v error -y -i "$TMP/graded.mp4" -filter_complex \
  "[0:v]split[x][y];[x]trim=start=${FADE},setpts=PTS-STARTPTS[body];[y]trim=0:${FADE},setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=${FADE}:offset=${OFF},format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -preset medium -crf 19 -tune grain -movflags +faststart "$OUT"
echo "$OUT"
