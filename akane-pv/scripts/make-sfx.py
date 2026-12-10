"""Synthesize the project's own sound effects (no third-party audio, so no licence to track).

Outputs 48 kHz mono WAV files into public/audio/sfx/:
  whoosh.wav  - band-swept noise rise for crash zooms and whip cuts
  impact.wav  - low thump + short noise burst for slams
  tick.wav    - short click for digit rolls and text hits
  glitch.wav  - stuttered digital noise for the tear transition
  riser.wav   - 0.8 s rising noise before the big number
Run: python3 scripts/make-sfx.py
"""
import math
import os
import random
import struct
import wave

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio", "sfx")
os.makedirs(OUT, exist_ok=True)
rng = random.Random(857)


def write(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    gain = 0.89 / peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * gain)) * 32767)) for s in samples))


def onepole(x, a):
    y, out = 0.0, []
    for s in x:
        y = y + a * (s - y)
        out.append(y)
    return out


def noise(n):
    return [rng.uniform(-1, 1) for _ in range(n)]


# whoosh: noise through a moving one-pole low-pass, swelling then dying
n = int(SR * 0.45)
src = noise(n)
y, out = 0.0, []
for i, s in enumerate(src):
    t = i / n
    a = 0.02 + 0.35 * math.sin(math.pi * min(1, t * 1.2)) ** 2
    y = y + a * (s - y)
    env = math.sin(math.pi * t) ** 1.5
    out.append(y * env)
hp = onepole(out, 0.05)
write("whoosh.wav", [o - h for o, h in zip(out, hp)])

# impact: pitched-down sine thump + click + noise tail
n = int(SR * 0.7)
out = []
ph = 0.0
nz = onepole(noise(n), 0.15)
for i in range(n):
    t = i / SR
    f = 38 + 90 * math.exp(-t * 28)
    ph += 2 * math.pi * f / SR
    body = math.sin(ph) * math.exp(-t * 6.5)
    crack = nz[i] * math.exp(-t * 30) * 0.6
    out.append(body + crack)
write("impact.wav", out)

# tick: very short filtered click
n = int(SR * 0.05)
nz = noise(n)
write("tick.wav", [nz[i] * math.exp(-i / SR * 160) + 0.5 * math.sin(2 * math.pi * 2400 * i / SR) * math.exp(-i / SR * 120) for i in range(n)])

# glitch: bit-crushed stutter bursts
n = int(SR * 0.5)
out = []
hold = 0.0
for i in range(n):
    t = i / n
    if i % 37 == 0:
        hold = rng.uniform(-1, 1)
    gate = 1.0 if (int(t * 22) % 3) != 1 else 0.15
    out.append(hold * gate * (1 - t) ** 0.6 + 0.3 * math.sin(2 * math.pi * 180 * i / SR) * gate * (1 - t))
write("glitch.wav", out)

# riser: noise with rising brightness and level
n = int(SR * 0.8)
src = noise(n)
y, out = 0.0, []
for i, s in enumerate(src):
    t = i / n
    a = 0.01 + 0.5 * t ** 2
    y = y + a * (s - y)
    out.append(y * t ** 1.6)
write("riser.wav", out)
print("ok")
