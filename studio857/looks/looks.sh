#!/usr/bin/env bash
# 857 Midnight Mixtape — look filters.
# Prints an ffmpeg -filter_complex graph that reads [0:v] and writes [v].
#
#   looks.sh drive|miami|fog|cel
#
# Every look = COLOR (per look) + TEXTURE (shared): red halation, Pro-Mist bloom,
# slight softness, temporal grain, vignette. Input must be SDR (Rec.709).
#
# Tunables (env): HAL (halation opacity), MIST (bloom opacity), GRAIN, SOFT (blur sigma).
# Note: eq must run before format=gbrp (eq is YUV-only; after gbrp it turns everything magenta).
set -euo pipefail

LOOK="${1:?usage: looks.sh drive|miami|fog|cel}"
HAL="${HAL:-0.45}"; MIST="${MIST:-0.18}"; GRAIN="${GRAIN:-14}"; SOFT="${SOFT:-1.0}"; VIG="PI/5"; EXTRA=""

case "$LOOK" in
  drive) # Back in Town: teal shadows, amber highlights (CineStill 800T / Vision3 500T)
    COLOR="eq=saturation=0.78:contrast=0.95:brightness=-0.06:gamma=0.9,format=gbrp,curves=r='0/0.035 0.25/0.20 0.5/0.46 1/0.95':g='0/0.06 0.25/0.24 0.5/0.50 1/0.93':b='0/0.08 0.25/0.26 0.5/0.49 1/0.84',colorbalance=rs=-0.07:gs=0.03:bs=0.04:rm=0.02:bm=-0.03:rh=0.08:gh=0.03:bh=-0.08"
    HC="rr=1:gg=0.3:bb=0.12" ;;
  miami) # One night in Miami: pink/magenta mids, violet shadows, cream highlights (Portra 800)
    COLOR="eq=saturation=0.8:contrast=0.9:brightness=-0.03:gamma=0.95,format=gbrp,curves=r='0/0.10 0.5/0.62 1/0.98':g='0/0.05 0.5/0.44 1/0.90':b='0/0.11 0.5/0.52 1/0.90',colorbalance=rs=0.02:gs=-0.03:bs=0.05:rm=0.07:gm=-0.04:bm=0.01:rh=0.06:gh=-0.01:bh=-0.04"
    HC="rr=1:gg=0.35:bb=0.6" ;;
  fog)   # Going back home: green-grey monochrome cast, very flat (expired Superia 800)
    COLOR="eq=saturation=0.45:contrast=0.82:brightness=-0.05:gamma=0.92,format=gbrp,colorchannelmixer=rr=0.72:rg=0.2:rb=0.05:gr=0.12:gg=0.9:gb=0.08:br=0.1:bg=0.25:bb=0.6,curves=r='0/0.06 1/0.85':g='0/0.10 1/0.93':b='0/0.09 1/0.82'"
    HC="rr=1:gg=0.35:bb=0.15"; GRAIN="${GRAIN_FOG:-22}" ;;
  cel)   # 90s cel anime (for AI-generated anime frames): keep the paint, add VHS playback softness
    COLOR="eq=saturation=0.92:contrast=0.97:brightness=-0.02,format=gbrp,curves=r='0/0.03 1/0.97':g='0/0.03 1/0.96':b='0/0.06 1/0.98'"
    HC="rr=0.8:gg=0.5:bb=1"; HAL="${HAL_CEL:-0.25}"; MIST="${MIST_CEL:-0.12}"; GRAIN="${GRAIN_CEL:-7}"; SOFT="${SOFT_CEL:-0.8}"; VIG="PI/6"
    EXTRA=",rgbashift=rh=2:bh=-2" ;;
  *) echo "unknown look: $LOOK" >&2; exit 1 ;;
esac

# FINISH=1: for AI-generated sources that already carry the look in the pixels.
# The full grade would darken them twice, so only lift blacks, roll off whites, nudge the look's tint
# and add the shared texture.
if [ "${FINISH:-0}" = "1" ]; then
  case "$LOOK" in
    drive) TINT="colorbalance=rs=-0.02:bs=0.02:rh=0.03:bh=-0.03" ;;
    miami) TINT="colorbalance=rs=0.02:bs=0.03:rm=0.03:gm=-0.02" ;;
    fog)   TINT="colorchannelmixer=rr=0.85:rg=0.12:gg=0.95:gb=0.05:bb=0.8:bg=0.15" ;;
    cel)   TINT="colorbalance=bs=0.02" ;;
  esac
  COLOR="eq=saturation=0.92,format=gbrp,curves=all='0/0.035 0.5/0.52 1/0.95',${TINT}"
  HAL="${HAL_FINISH:-0.3}"; MIST="${MIST_FINISH:-0.12}"; GRAIN="${GRAIN_FINISH:-10}"; SOFT="${SOFT_FINISH:-0.6}"
fi

echo "[0:v]${COLOR},split=3[a][b][c];[b]curves=all='0/0 0.75/0 1/1',gblur=sigma=18,colorchannelmixer=${HC}[hal];[c]gblur=sigma=40[mist];[a][hal]blend=all_mode=screen:all_opacity=${HAL}[ah];[ah][mist]blend=all_mode=screen:all_opacity=${MIST}${EXTRA},format=yuv420p,gblur=sigma=${SOFT},noise=c0s=${GRAIN}:c0f=t+u,vignette=${VIG}[v]"
