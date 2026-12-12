"""Synthesize the teaser's trailer score + SFX (all made here, no third-party audio).

Writes 48 kHz stereo WAVs to public/audio/:
  score.wav  - full-length trailer bed (taiko, braams, drone, risers, temple bell),
               every hit placed on the edit's frame numbers (30 fps) from src/edl.json
Run: python3 scripts/make-score.py
"""
import json
import os

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
FPS = 30
ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "public", "audio")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(857)
EDL = json.load(open(os.path.join(ROOT, "src", "edl.json")))
TOTAL = EDL["total"]
N = int(TOTAL / FPS * SR) + SR
mix = np.zeros((N, 2))


def t_of(n):
    return np.arange(n) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def place(sig, frame, gain=1.0, pan=0.0):
    """Add mono or stereo sig at a frame number."""
    i = int(frame / FPS * SR)
    if sig.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        sig = np.stack([sig * l, sig * r], 1) * 1.41
    end = min(N, i + len(sig))
    mix[i:end] += sig[: end - i] * gain


# --- a small stereo reverb (decaying noise IR) for a "big hall" taiko ---
def reverb(x, secs=2.2, wet=0.28):
    n = int(SR * secs)
    tt = t_of(n)
    irs = []
    for s in (1, 2):
        ir = np.random.default_rng(s).standard_normal(n) * np.exp(-tt * 3.2)
        irs.append(lp(ir, 6000))
    out = []
    for ir in irs:
        y = fftconvolve(x, ir)[: len(x) + n]
        y = np.pad(y, (0, len(x) + n - len(y)))
        y = y / (np.max(np.abs(y)) + 1e-9)
        out.append(y)
    dry = np.concatenate([x, np.zeros(n)])
    dry = dry / (np.max(np.abs(dry)) + 1e-9)
    return np.stack([dry * (1 - wet) + out[0] * wet, dry * (1 - wet) + out[1] * wet], 1)


def taiko(big=1.0):
    n = int(SR * 1.4)
    tt = t_of(n)
    f = 52 + 70 * np.exp(-tt * 22)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (4.0 / big))
    over = np.sin(2 * np.pi * np.cumsum(f * 2.31) / SR) * np.exp(-tt * 14) * 0.35
    slap = lp(rng.standard_normal(n), 2200) * np.exp(-tt * 60) * 0.9
    x = np.tanh((body + over + slap) * 1.6)
    return reverb(x, 2.4 if big > 1 else 1.6, 0.3)


def shime():  # small high drum for the groove off-beats
    n = int(SR * 0.25)
    tt = t_of(n)
    x = np.sin(2 * np.pi * 330 * tt) * np.exp(-tt * 30) + bp(rng.standard_normal(n), 800, 4000) * np.exp(-tt * 45) * 0.6
    return reverb(x, 0.8, 0.2)


def braam(secs=3.0, root=55.0):
    n = int(SR * secs)
    tt = t_of(n)
    x = np.zeros(n)
    for k, det in enumerate((1.0, 1.006, 0.994, 2.0, 1.5)):
        ph = 2 * np.pi * root * det * tt
        saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
        x += saw * (0.5 if k < 3 else 0.25)
    att = np.minimum(1, tt / 0.04)
    env = att * np.exp(-tt * (1.2 / secs))
    # opening then closing filter: the brass "bwaaa"
    a = lp(x, 900) * env
    b = lp(x, 260) * env
    w = np.clip(1 - tt / (secs * 0.6), 0, 1)
    y = np.tanh((a * w + b * (1 - w)) * 1.8)
    return reverb(y, 3.0, 0.35)


def riser(secs):
    n = int(SR * secs)
    tt = t_of(n)
    nz = rng.standard_normal(n)
    p = tt / secs
    out = lp(nz, 700) * (1 - p) + bp(nz, 1500, 6000) * np.sin(np.pi * p) + hp(nz, 6000) * p
    sweep = np.sin(2 * np.pi * np.cumsum(110 + 440 * (tt / secs) ** 2) / SR) * 0.25
    env = (tt / secs) ** 2.2
    return (out * 0.9 + sweep) * env


def whoosh(secs=0.5):
    n = int(SR * secs)
    tt = t_of(n)
    x = bp(rng.standard_normal(n), 400, 3000) * np.sin(np.pi * tt / secs) ** 2
    return x * 0.7


def drone(secs, root=41.2):
    n = int(SR * secs)
    tt = t_of(n)
    x = np.sin(2 * np.pi * root * tt) + 0.5 * np.sin(2 * np.pi * root * 1.5 * tt + 0.3)
    x += lp(rng.standard_normal(n), 180) * 3.0
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.18 * tt) ** 2
    fade = np.minimum(1, np.minimum(tt / 1.5, (secs - tt) / 1.2))
    return np.tanh(x * 0.7) * fade


def bell(secs=5.0, f0=196.0):  # temple-bell-like inharmonic partials
    n = int(SR * secs)
    tt = t_of(n)
    x = np.zeros(n)
    for ratio, amp, dec in ((0.5, 0.6, 0.6), (1.0, 1.0, 0.9), (1.19, 0.5, 1.3), (1.56, 0.4, 1.8), (2.0, 0.3, 2.4), (2.74, 0.25, 3.2), (3.76, 0.15, 4.5)):
        x += amp * np.sin(2 * np.pi * f0 * ratio * tt) * np.exp(-tt * dec)
    x *= 1 + 0.12 * np.sin(2 * np.pi * 3.1 * tt)  # beating
    x += lp(rng.standard_normal(n), 3000) * np.exp(-tt * 80) * 0.4
    return reverb(x, 3.0, 0.3)


def ink_swell(secs):  # airy, reversed-cymbal-like swell under the ink transitions
    n = int(SR * secs)
    tt = t_of(n)
    x = hp(rng.standard_normal(n), 3000) * (tt / secs) ** 3
    x += np.sin(2 * np.pi * 523.25 * tt) * 0.15 * (tt / secs) ** 2
    return x * 0.6


ev = EDL["audio"]
T, BT, SH = taiko(1.0), taiko(1.6), shime()
for e in ev:
    k, f = e["k"], e["f"]
    g = e.get("g", 1.0)
    if k == "taiko":
        place(T, f, 0.8 * g)
    elif k == "bigtaiko":
        place(BT, f, 1.0 * g)
    elif k == "shime":
        place(SH, f, 0.35 * g, pan=e.get("pan", 0.0))
    elif k == "braam":
        place(braam(e.get("len", 3.0), e.get("root", 55.0)), f, 0.55 * g)
    elif k == "riser":
        place(riser(e["len"]), f, 0.35 * g)
    elif k == "whoosh":
        place(whoosh(e.get("len", 0.45)), f, 0.45 * g, pan=e.get("pan", 0.0))
    elif k == "drone":
        place(drone(e["len"], e.get("root", 41.2)), f, 0.35 * g)
    elif k == "bell":
        place(bell(), f, 0.5 * g)
    elif k == "swell":
        place(ink_swell(e["len"]), f, 0.4 * g)

# silences: hard-mute the score in pure-black beats
for a, b in EDL["silence"]:
    i0, i1 = int(a / FPS * SR), int(b / FPS * SR)
    mix[i0:i1] *= 0.0

mix = mix[: int(TOTAL / FPS * SR)]
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
pcm = (mix * 32767).astype("<i2")
import wave

with wave.open(os.path.join(OUT, "score.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("score.wav", round(len(mix) / SR, 2), "s")
