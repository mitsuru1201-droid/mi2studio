#!/usr/bin/env bash
# Apply an 857 look to an image or a video, cropped to an Instagram format.
#
#   grade.sh <look> <input> <output> [reel|feed]
#     reel = 1080x1920 (9:16, Reels / Stories)   feed = 1080x1350 (4:5, carousel / feed)
#
# Videos come out at 24fps, H.264, audio dropped (music is added in the Instagram app).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
LOOK="$1"; IN="$2"; OUT="$3"; FMT="${4:-reel}"
case "$FMT" in reel) W=1080; H=1920 ;; feed) W=1080; H=1350 ;; *) echo "format: reel|feed" >&2; exit 1 ;; esac

FIT="scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},setsar=1"
GRAPH="$("$HERE/../looks/looks.sh" "$LOOK")"
GRAPH="${GRAPH/\[0:v\]/[0:v]${FIT},}"

mkdir -p "$(dirname "$OUT")"
case "${OUT,,}" in
  *.png|*.jpg|*.jpeg)
    ffmpeg -v error -y -i "$IN" -filter_complex "$GRAPH" -map "[v]" -frames:v 1 -q:v 2 "$OUT" ;;
  *)
    ffmpeg -v error -y -i "$IN" -filter_complex "${GRAPH/\[0:v\]/[0:v]fps=24,}" -map "[v]" -an \
      -c:v libx264 -preset medium -crf 19 -tune grain -pix_fmt yuv420p -movflags +faststart "$OUT" ;;
esac
echo "$OUT"
