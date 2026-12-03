"""Original calm score for the Service Road ad, synthesized from scratch (no samples).
python3 ad/score.py  ->  ad/out/score.wav  (48 kHz stereo, 31.1 s)
Cue times match the GSAP timeline in ad/index.html. Change a cue there, change it here."""
import numpy as np, os
from scipy.signal import butter, sosfilt, sosfilt_zi, fftconvolve
from scipy.io import wavfile

SR = 48000
DUR = 30.6
N = int(DUR * SR)
rng = np.random.default_rng(7)

# ---- beat grid: anchored so the "turn" (9.7 s) is beat 0 and the offer wipe (18.9 s) lands on beat 18
T0, B = 0.0, 0.625            # 96 bpm, bar = 2.5 s
beat = lambda n: T0 + n * B
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---- cues from ad/index.html
TILES = [3.8, 4.12, 4.44]; CHAT = [5.6, 5.72, 5.84]; GREY = 6.6; LOSS = 7.35
MSG_IN = 11.4; TYPING = (12.0, 12.7); REPLY = 12.85; CHIP = 13.2
EVENTS = [13.9, 14.85, 15.8, 16.75]; OFFER = 18.9; CARDS = [20.7, 20.9, 21.1]; CARD_ON = [21.7, 22.25, 22.8]
PRICE = 24.1; PICKS = [25.5, 25.75]; COUNT = (25.5, 1.1); END = beat(35); LOGO = 27.9; URL = 28.8

def bus(): return np.zeros((2, N))
music, drums, sfx, verb_send, delay_send = bus(), bus(), bus(), bus(), bus()

def tt(n): return np.arange(n) / SR
def place(b, sig, t, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if i >= N: return
    sig = np.asarray(sig)
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.vstack([sig * np.cos(a), sig * np.sin(a)]) * np.sqrt(2)
    n = min(sig.shape[1], N - i)
    b[:, i:i + n] += sig[:, :n] * gain

def lp(x, fc, order=2): return sosfilt(butter(order, min(fc, SR / 2.2), 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, min(hi, SR / 2.2)], 'band', fs=SR, output='sos'), x)

def sweep(x, f_of_t, kind='low', block=256):
    """Time-varying 2nd-order filter, cutoff updated per block."""
    y = np.zeros_like(x); zi = None
    for s in range(0, len(x), block):
        fc = float(np.clip(f_of_t((s + block / 2) / SR), 30, SR / 2.3))
        sos = butter(2, fc, kind, fs=SR, output='sos')
        if zi is None: zi = sosfilt_zi(sos) * 0
        y[s:s + block], zi = sosfilt(sos, x[s:s + block], zi=zi)
    return y

def env_ar(n, a, r, hold=None):
    t = tt(n); e = np.minimum(1, t / max(a, 1e-4))
    rel_start = (hold if hold is not None else n / SR - r)
    return e * np.clip(1 - (t - rel_start) / r, 0, 1)

# ---------------- instruments ----------------
def fm(f, dur, ratio=2.0, idx=2.0, decay=4.0, idx_decay=None, attack=0.002):
    t = tt(int(dur * SR))
    e = np.exp(-t * decay) * np.minimum(1, t / attack)
    ie = idx * np.exp(-t * (idx_decay or decay * 1.8))
    return np.sin(2 * np.pi * f * t + ie * np.sin(2 * np.pi * f * ratio * t)) * e

def pluck(m, dur=0.9, bright=1.0): return fm(m2f(m), dur, 2.0, 1.6 * bright, 5.5)
def bell(m, dur=1.6, g=1.0): return fm(m2f(m), dur, 3.5, 1.3, 2.6, 6) * g
def mallet(m, dur=0.6): return fm(m2f(m), dur, 4.0, 0.8, 9, 25) * 0.9 + fm(m2f(m) / 2, dur, 1.0, 0.3, 8) * 0.4

def saw(f, n, ph=0.0): return 2 * ((f * tt(n) + ph) % 1.0) - 1

def pad_chord(notes, dur, a=0.5, r=0.8, cutoff=1400, det=0.07):
    n = int((dur + r) * SR); L = np.zeros(n); R = np.zeros(n)
    for m in notes:
        f = m2f(m)
        for d, ch in ((-det, L), (det, R), (0.0, L), (0.0, R)):
            ch += saw(f * 2 ** (d / 12), n, rng.random()) * (0.6 if d == 0 else 1)
    e = env_ar(n, a, r, hold=dur)
    return np.vstack([lp(L, cutoff, 4), lp(R, cutoff, 4)]) * e / (len(notes) * 3.2)

def bass_note(m, dur):
    n = int((dur + 0.08) * SR); t = tt(n); f = m2f(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    s = np.tanh(2.2 * s) * env_ar(n, 0.006, 0.08, hold=dur)
    return hp(lp(s, 1400), 45) * 0.42

def kick(g=1.0, dur=0.42):
    t = tt(int(dur * SR)); f = 58 + 140 * np.exp(-t * 38)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13)
    click = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) * 0.45
    return np.tanh(1.2 * (s + click)) * g * 0.7

def snap(g=1.0, pitch=1.0):
    n = int(0.22 * SR); t = tt(n); nz = rng.standard_normal(n)
    e = np.zeros(n)
    for k, off in enumerate((0, 0.008, 0.017)):
        e += np.exp(-np.clip(t - off, 0, None) * (180 if k < 2 else 28)) * (t >= off) * (0.6 if k < 2 else 1)
    return bp(nz, 1100 * pitch, 5200 * pitch) * e * 0.9 * g

def hat(g=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = tt(n)
    return hp(rng.standard_normal(n), 7500, 4) * np.exp(-t * (14 if open_ else 70)) * g

def shaker(g=1.0):
    n = int(0.09 * SR); t = tt(n)
    return bp(rng.standard_normal(n), 4500, 11000) * np.minimum(1, t / 0.012) * np.exp(-t * 45) * g

def noise_sweep(dur, f0, f1, kind='band', g=1.0, shape='rise'):
    n = int(dur * SR); x = rng.standard_normal(n); t = tt(n)
    fc = lambda s: f0 * (f1 / f0) ** min(1, s / dur)
    if kind == 'band': y = sweep(sweep(x, lambda s: fc(s) * 1.6, 'low'), lambda s: fc(s) / 1.6, 'high')
    else: y = sweep(x, fc, kind)
    e = (t / dur) ** 2 if shape == 'rise' else np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return y * e * g

def whoosh(dur=0.7, g=1.0, f0=500, f1=4000):
    n = int(dur * SR); t = tt(n)
    y = noise_sweep(dur, f0, f1, 'band', 1.0, 'swell')
    return y * g

def splash(g=1.0, dur=2.2):
    n = int(dur * SR); t = tt(n)
    return hp(rng.standard_normal(n), 5000, 2) * np.exp(-t * 2.2) * np.minimum(1, t / 0.004) * g

def reverse_swell(notes, dur, g=1.0):
    p = pad_chord(notes, dur, a=dur * 0.9, r=0.02, cutoff=3000)
    return p * g

def tick(f=2600, g=1.0):
    n = int(0.03 * SR); t = tt(n)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g + hp(rng.standard_normal(n), 3000) * np.exp(-t * 500) * 0.3 * g

def buzz(g=1.0):
    """Phone on vibrate: two short motor bursts."""
    n = int(0.42 * SR); t = tt(n)
    gate = ((t < 0.15) | ((t > 0.22) & (t < 0.37))).astype(float)
    gate = lp(gate, 60)
    s = np.sign(np.sin(2 * np.pi * 172 * t)) * 0.5 + np.sin(2 * np.pi * 344 * t) * 0.3
    return lp(s, 1600) * gate * g

def blip(f0, f1, dur=0.09, g=1.0):
    t = tt(int(dur * SR)); f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * np.minimum(1, t / 0.003) * g


def keys(m, dur=2.5, g=1.0):
    """Soft electric-piano tone: low-index FM, slow decay."""
    return (fm(m2f(m), dur, 1.0, 0.9, 1.6, 4.0, 0.004) * 0.8 + fm(m2f(m), dur, 14.0, 0.25, 6, 30) * 0.06) * g

def soft_kick(g=1.0):
    t = tt(int(0.35 * SR)); f = 55 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) * np.minimum(1, t / 0.004) * g

def keys(m, dur=2.5, g=1.0):
    """Soft electric-piano tone: low-index FM, slow decay."""
    return (fm(m2f(m), dur, 1.0, 0.9, 1.6, 4.0, 0.004) * 0.8 + fm(m2f(m), dur, 14.0, 0.25, 6, 30) * 0.06) * g

def soft_kick(g=1.0):
    t = tt(int(0.35 * SR)); f = 55 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) * np.minimum(1, t / 0.004) * g


# =================== "Service Road" theme · 96 bpm, D major ===================
BAR = 4 * B
bt = lambda bar, b=0.0: (bar * 4 + b) * B          # bar index from 0
CH = {'D': [50, 57, 62, 66, 69], 'A': [49, 57, 61, 64, 69], 'Bm': [50, 54, 59, 62, 66], 'G': [50, 55, 59, 62, 67],
      'Bm7': [47, 54, 57, 62], 'Gmaj7': [43, 50, 54, 59], 'Em7': [52, 55, 59, 62], 'Asus': [52, 57, 62, 64, 69], 'Dadd9': [50, 57, 62, 64, 66, 69]}
RT = {'D': 38, 'A': 33, 'Bm': 35, 'G': 31, 'Bm7': 35, 'Gmaj7': 31, 'Em7': 40, 'Asus': 33, 'Dadd9': 38}
# chord per bar (12 bars + tail)
PROG = ['D', 'A', 'Bm7', 'Gmaj7', 'D', 'A', 'Bm', 'G', 'D', 'A', 'Em7', 'Asus', 'Dadd9']
# hook: two bars, (beat, midi, beats)
HOOK_A = [(0, 78, .5), (.5, 81, .5), (1, 83, .75), (2, 81, .5), (2.5, 78, .5), (3, 76, 1)]
HOOK_B = [(0, 78, .5), (.5, 81, .5), (1, 83, .5), (1.5, 85, .5), (2, 86, 1.25), (3.5, 85, .5)]
HOOK_END = [(0, 78, .5), (.5, 81, .5), (1, 83, .5), (1.5, 81, .5), (2, 78, .5), (2.5, 76, .5), (3, 74, 2)]

def lead(m, beats, g=1.0):
    dur = beats * B + 0.5
    s = fm(m2f(m), dur, 2.0, 1.1, 3.2, 7) * 0.7 + fm(m2f(m) * 2, dur, 1.0, 0.4, 5, 9) * 0.18
    n = len(s); e = np.clip((beats * B + 0.12 - tt(n)) / 0.12, 0, 1)   # note-off
    return lp(s * e, 6000) * g

def soft_kick(g=1.0):
    t = tt(int(0.35 * SR)); f = 55 + 80 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * np.minimum(1, t / 0.003) * g

def rim(g=1.0):
    n = int(0.08 * SR); t = tt(n)
    return (bp(rng.standard_normal(n), 1400, 5000) * np.exp(-t * 60) * 0.7 + np.sin(2 * np.pi * 1750 * t) * np.exp(-t * 90) * 0.4) * g

def play_hook(bar, notes, g, pan=0.1, verb=0.12):
    for b, m, ln in notes:
        t = bt(bar, b); x = lead(m, ln, g)
        place(music, x, t, pan=pan); place(delay_send, x, t, gain=0.35); place(verb_send, x, t, gain=verb)

# ---- chords + bass, bar by bar
for i, name in enumerate(PROG):
    t0 = bt(i); dur = BAR if i < 12 else DUR - t0 - 1.0
    if i == 3: continue                                   # bar 3 (7.5–10 s): the break
    soft = i < 2
    place(music, pad_chord(CH[name], dur, a=0.25 if not soft else 0.9, r=0.6, cutoff=1500 if soft else 2200, det=0.06), t0,
          gain=0.65 if soft else 0.75)
    if i >= 4 and i < 12:                                  # bass: root, pushes on the "and" of 2
        for b, ln, oct in ((0, 1.4, 0), (1.5, .4, 0), (2, 1.4, 0), (3.5, .4, 12)):
            place(music, bass_note(RT[name] + oct, ln * B), bt(i, b), gain=0.42)
    if i in (2,):                                          # tension bar: pulse eighths
        for k in range(8): place(music, keys(RT[name] + 24, 0.4), bt(i, k * .5), gain=0.10, pan=-0.2)

# ---- keys comping: soft offbeat stabs in the groove
for i in range(4, 12):
    tones = [m + 12 for m in CH[PROG[i]][1:4]]
    for b in (0.5, 1.5, 2.5, 3.5):
        for m in tones: place(music, keys(m, 0.5), bt(i, b), gain=0.045, pan=0.25)

# ---- the hook
play_hook(0, HOOK_A, 0.10, verb=0.25)                     # intro, quiet, far away
play_hook(1, HOOK_B, 0.10, verb=0.25)
play_hook(4, HOOK_A, 0.20); play_hook(5, HOOK_B, 0.20)    # the road: full statement
play_hook(6, HOOK_A, 0.20); play_hook(7, HOOK_END[:6], 0.20)
play_hook(8, HOOK_A, 0.17); play_hook(9, HOOK_B, 0.17)    # offer
play_hook(10, HOOK_A, 0.15)                               # price, drums thin
play_hook(11, HOOK_END, 0.21)                             # end card resolves to D

# ---- the break (bar 3): low note on "No reply", one on "No job", riser into the road
place(music, keys(38, 2.5) + keys(45, 2.5) * .6, bt(3, 0), gain=0.22)
place(music, keys(37, 2.5), bt(3, 1), gain=0.14)
place(music, noise_sweep(1.2, 300, 6000, 'band', 0.10), bt(4) - 1.2)
place(music, reverse_swell(CH['D'], 1.1, 0.35), bt(4) - 1.1)

# ---- drums: gentle
for i in range(2, 12):
    for b in np.arange(0, 4, 0.5):
        t = bt(i, b)
        if i == 2:                                        # pile-up: ticking eighths only
            place(drums, hat(0.10), t, pan=0.3); continue
        if i == 3: continue
        if i == 10:                                       # price: hats + one kick
            if b == 0: place(drums, soft_kick(0.5), t)
            if b % 1 == .5: place(drums, hat(0.10), t, pan=0.3)
            continue
        if b in (0, 2): place(drums, soft_kick(0.62), t)
        if b == 2.75 and i % 2: place(drums, soft_kick(0.35), t)
        if b in (1, 3): place(drums, rim(0.30), t, pan=-0.05); place(verb_send, rim(0.2), t)
        if b % 1 == .5: place(drums, hat(0.12), t, pan=0.3)
        place(drums, shaker(0.07), t + 0.25 * B, pan=-0.35)
place(drums, soft_kick(0.8), bt(4)); place(drums, splash(0.10, 2.0), bt(4))
place(drums, soft_kick(0.75), bt(12)); place(drums, splash(0.10, 2.5), bt(12))

# ---- three quiet cues only
place(sfx, bell(88, 1.0, 0.05), 11.25, pan=-0.2)          # text arrives
place(sfx, bell(93, 1.4, 0.05), 19.0)                     # paid
place(sfx, bell(98, 2.0, 0.05), 26.25)                    # logo

# ---------------- mix ----------------
def reverb_ir(rt=2.2, seed=1):
    n = int(rt * SR); t = tt(n); r = np.random.default_rng(seed)
    return lp(r.standard_normal(n) * np.exp(-t * 6.9 / rt), 6500) * 0.06
verb_send += music * 0.16 + sfx * 0.4
wet = np.vstack([fftconvolve(verb_send[0], reverb_ir(2.2, 1))[:N], fftconvolve(verb_send[1], reverb_ir(2.2, 2))[:N]])
wet = hp(wet, 250)
d = int(B * 0.75 * SR); dl = np.zeros((2, N))
for k in range(1, 5):
    ch = (k + 1) % 2; g = 0.38 ** k
    if k * d < N: dl[ch, k * d:] += delay_send[ch, :N - k * d] * g
dl = lp(hp(dl, 500), 5000)
# sidechain the pads/bass a touch under the kick
mix = music + drums * 0.9 + sfx + wet * 0.45 + dl * 0.35
mix = hp(mix, 40, 4); low = lp(mix, 110, 2); mix = mix - low * 0.3
fade = np.ones(N); fl = int(1.4 * SR); fade[-fl:] = np.linspace(1, 0, fl) ** 2; fade[:1200] = np.linspace(0, 1, 1200)
mix *= fade
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.3) / np.tanh(1.3) * 0.89
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'score.wav')
wavfile.write(out, SR, mix.T.astype(np.float32))
print('wrote', out)
