"""Synthesize a gentle piano + pad + rain score for the 25.2s 'shinsetsu' video.
Scene cuts: 0, 5.04, 10.08, 15.13, 20.17, end 25.21.
"""
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import wave, sys

SR = 48000
DUR = 25.25
N = int(SR * DUR)
rng = np.random.default_rng(7)

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
NOTE = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(s):  # 'F#4' -> midi
    return NOTE[s[:-1]] + 12 * (int(s[-1]) + 1)

def env_ar(n, a, sr=SR):
    e = np.ones(n); k = max(1, int(a*sr)); e[:k] = np.linspace(0, 1, k); return e

def piano(freq, dur, vel=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    B = 0.0004  # inharmonicity
    for h in range(1, 9):
        f = freq * h * np.sqrt(1 + B * h * h)
        if f > SR / 2.2: break
        amp = (1.0 / h ** 1.35) * (0.6 + 0.4 * vel)
        decay = 0.9 + 0.35 * h + freq / 600.0
        out += amp * np.sin(2*np.pi*f*t + rng.uniform(0, 6.28)) * np.exp(-decay * t)
    # slow second-stage decay keeps the body ringing
    out *= 0.75 + 0.25 * np.exp(-0.25 * t)
    out *= env_ar(n, 0.004)
    rel = int(0.25 * SR); out[-rel:] *= np.linspace(1, 0, rel)
    return out * vel

def pad(freqs, dur, att=1.2, rel=1.5, amp=0.06):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            # soft saw-ish: few harmonics
            for h in range(1, 5):
                out += (1 / h ** 1.6) * np.sin(2*np.pi*ff*h*t + rng.uniform(0, 6.28))
    e = np.ones(n)
    a = int(att*SR); r = int(rel*SR)
    e[:a] = np.linspace(0, 1, a) ** 2
    e[-r:] *= np.linspace(1, 0, r) ** 1.5
    trem = 1 + 0.08 * np.sin(2*np.pi*0.25*t)
    return out * e * trem * amp / len(freqs)

mix_p = np.zeros(N); mix_pad = np.zeros(N)
def put(buf, sig, t0):
    i = int(t0 * SR); j = min(N, i + len(sig)); buf[i:j] += sig[:j-i]

# ---- piano arpeggios & melody -------------------------------------------
# (start, chord tones for arpeggio, bass)
S = [0.0, 5.04, 10.08, 15.13, 20.17]
beat = 60 / 72  # 0.833s

def arp(t0, notes, count, step, vel=0.32, ring=3.5):
    for k in range(count):
        put(mix_p, piano(midi(m(notes[k % len(notes)])), ring, vel * (0.9 + 0.2*rng.random())), t0 + k*step)

# Scene 1 – lonely, sparse (Bm add9 -> Gmaj7)
put(mix_p, piano(midi(m('B1')), 5.0, 0.42), 0.15)
arp(0.6,  ['F#3','B3','C#4','D4'], 3, beat*0.95, 0.24)
put(mix_p, piano(midi(m('G1')), 5.0, 0.40), 2.6)
arp(3.0,  ['D3','F#3','B3','D4'], 3, beat*0.95, 0.24)

# Scene 2 – invitation (Em9 -> A sus4 -> A)
put(mix_p, piano(midi(m('E2')), 5.0, 0.42), S[1])
arp(S[1]+0.35, ['G3','B3','D4','F#4'], 3, beat*0.9, 0.27)
put(mix_p, piano(midi(m('A1')), 5.0, 0.42), S[1]+2.5)
arp(S[1]+2.8,  ['D4','E4','A3','C#4'], 3, beat*0.9, 0.27)

# Scene 3 – warmth (Dmaj9 -> F#m7) + melody
put(mix_p, piano(midi(m('D2')), 5.0, 0.48), S[2])
arp(S[2]+0.2, ['A3','D4','E4','F#4'], 6, beat*0.5, 0.2, 2.5)
put(mix_p, piano(midi(m('F#1')), 5.0, 0.45), S[2]+2.5)
arp(S[2]+2.7, ['A3','C#4','E4','F#4'], 5, beat*0.5, 0.2, 2.5)
mel3 = [('F#5',0.4,1.0),('E5',1.25,0.6),('D5',1.7,0.9),('A4',2.6,0.9),('C#5',3.4,0.6),('E5',3.9,1.0)]
for n_, dt, d in mel3: put(mix_p, piano(midi(m(n_)), 3.0, 0.36), S[2]+dt)

# Scene 4 – eating, heart loosens (Gmaj7 -> A6 -> Bm7)
put(mix_p, piano(midi(m('G1')), 5.0, 0.48), S[3])
arp(S[3]+0.2, ['B3','D4','F#4','A4'], 6, beat*0.5, 0.2, 2.5)
put(mix_p, piano(midi(m('A1')), 5.0, 0.46), S[3]+2.5)
arp(S[3]+2.7, ['C#4','E4','F#4','A4'], 5, beat*0.5, 0.2, 2.5)
mel4 = [('D5',0.35,0.8),('E5',0.85,0.6),('F#5',1.3,0.9),('A5',2.1,0.9),('G5',2.8,0.5),('F#5',3.3,0.6),('E5',3.8,0.6),('C#5',4.3,0.6)]
for n_, dt, d in mel4: put(mix_p, piano(midi(m(n_)), 3.0, 0.36), S[3]+dt)

# Scene 5 – gratitude, resolve (Bm7 -> Gmaj7 -> Dadd9 ringing out)
put(mix_p, piano(midi(m('B1')), 4.0, 0.44), S[4])
arp(S[4]+0.2, ['F#3','A3','D4','F#4'], 3, beat*0.6, 0.22)
for n_, dt in [('D5',0.3),('C#5',0.9)]: put(mix_p, piano(midi(m(n_)), 2.5, 0.32), S[4]+dt)
put(mix_p, piano(midi(m('G1')), 4.0, 0.42), S[4]+1.6)
arp(S[4]+1.8, ['B3','D4','F#4'], 3, beat*0.6, 0.22)
put(mix_p, piano(midi(m('B4')), 2.5, 0.3), S[4]+2.0)
# final chord (Dadd9) at the title card, rolled
t_end = S[4] + 2.75
for k, n_ in enumerate(['D2','A2','D3','F#3','A3','E4','F#4','A4','D5']):
    put(mix_p, piano(midi(m(n_)), DUR - t_end - 0.02*k, 0.30 if k else 0.45), t_end + 0.045*k)

# ---- pads -----------------------------------------------------------------
P = lambda *ns: [midi(m(x)) for x in ns]
put(mix_pad, pad(P('D3','F#3','A3','B3'), 5.6, 2.0, 1.4, 0.035), S[1]-0.3)
put(mix_pad, pad(P('D3','F#3','A3','E4'), 2.9, 0.8, 1.2, 0.06), S[2])
put(mix_pad, pad(P('C#3','E3','A3','F#4'), 2.9, 0.8, 1.2, 0.06), S[2]+2.4)
put(mix_pad, pad(P('D3','G3','B3','F#4'), 2.9, 0.8, 1.2, 0.065), S[3])
put(mix_pad, pad(P('C#3','E3','A3','F#4'), 2.9, 0.8, 1.2, 0.065), S[3]+2.4)
put(mix_pad, pad(P('D3','F#3','A3','B3'), 3.2, 0.8, 1.4, 0.05), S[4])
put(mix_pad, pad(P('D3','F#3','A3','E4'), DUR - t_end + 0.2, 1.0, 2.0, 0.055), t_end - 0.2)

# ---- reverb ---------------------------------------------------------------
def reverb(x, secs=2.6, wet=0.32):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-3.2 * t / secs * 2)
    sos = butter(2, 5000, 'low', fs=SR, output='sos'); ir = sosfilt(sos, ir)
    ir /= np.sqrt(np.sum(ir**2))
    y = fftconvolve(x, ir)[:len(x)]
    return (1 - wet) * x + wet * y * 0.9

music = reverb(mix_p, 2.8, 0.35) + reverb(mix_pad, 3.5, 0.5)
sos = butter(2, 9000, 'low', fs=SR, output='sos'); music = sosfilt(sos, music)

# ---- rain ambience (stereo-ish, louder outside, muffled inside) ----------
def rain_layer(seed):
    r = np.random.default_rng(seed)
    noise = r.standard_normal(N)
    hiss = sosfilt(butter(2, [700, 7000], 'band', fs=SR, output='sos'), noise)
    # droplets
    drops = np.zeros(N)
    idx = r.integers(0, N - 2000, 2600)
    for i in idx:
        L = r.integers(200, 900); a = r.uniform(0.05, 0.4)
        drops[i:i+L] += a * r.standard_normal(L) * np.exp(-np.arange(L) / (L/5))
    drops = sosfilt(butter(2, [1500, 9000], 'band', fs=SR, output='sos'), drops)
    rain = hiss * 0.5 + drops * 0.9
    muffled = sosfilt(butter(4, 600, 'low', fs=SR, output='sos'), noise) * 0.9 \
        + sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), drops) * 0.6
    return rain, muffled

t = np.arange(N) / SR
def ramp(points):  # piecewise-linear automation [(time, value)]
    ts, vs = zip(*points); return np.interp(t, ts, vs)
outside = ramp([(0,1),(4.6,1),(5.3,0.75),(9.6,0.75),(10.3,0.0),(19.8,0.0),(20.4,1),(22.5,0.8),(25.25,0.5)])
inside  = ramp([(0,0),(9.6,0),(10.3,1),(19.8,1),(20.4,0),(25.25,0)])
music_gain = ramp([(0,0.85),(5,0.9),(10,1.0),(20,1.0),(25.25,1.0)])

chans = []
for ch, seed in enumerate((11, 23)):
    rain, muff = rain_layer(seed)
    amb = rain / np.max(np.abs(rain)) * 0.16 * outside + muff / np.max(np.abs(muff)) * 0.10 * inside
    # slight stereo widening of the music via short delay on one side
    mus = music if ch == 0 else np.concatenate([np.zeros(int(0.011*SR)), music])[:N]
    chans.append(mus * music_gain / np.max(np.abs(music)) * 0.62 + amb)
st = np.stack(chans, 1)

# fades
fi = int(0.4*SR); fo = int(1.6*SR)
st[:fi] *= np.linspace(0, 1, fi)[:, None]
st[-fo:] *= (np.linspace(1, 0, fo) ** 1.5)[:, None]
st /= np.max(np.abs(st)) / 0.89

out = sys.argv[1]
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', out)
