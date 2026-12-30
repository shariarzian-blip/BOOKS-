# यात्रा की ध्वनियाँ, गणित से बनी हुई: तानपूरा, घंटी, चॉक, साँस। कोई रिकॉर्डिंग या AI-ध्वनि नहीं।
# चलाना: python3 make_sound.py ../sound   (numpy और ffmpeg चाहिए)
import sys, os, subprocess, numpy as np
SR = 32000; OUT = sys.argv[1] if len(sys.argv) > 1 else '../sound'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(3); TAU = 2 * np.pi
SA = 130.81                                                   # षड्ज
def save(name, x, kb=64):
    x = np.atleast_2d(x); x = x if x.shape[0] in (1, 2) else x.T
    raw = (np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', str(x.shape[0]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-joint_stereo', '1', f'{OUT}/{name}.mp3'], input=raw, check=True)
    print(name, round(x.shape[1] / SR, 2), 's', os.path.getsize(f'{OUT}/{name}.mp3') // 1024, 'KB')

# ---- तानपूरा: जवारी, यानी छेड़ने के बाद ऊपर के स्वर खिलते हैं और धीरे-धीरे नीचे उतरते हैं ----
def pluck(f, dur, amp, seed):
    r = np.random.default_rng(seed); t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    c = 1.0 + 2.75 * (1 - np.exp(-t / .16)) * np.exp(-t / 2.6) + .55 * np.exp(-t / .05)      # चमक का केंद्र (सप्तक में)
    g = (1 - np.exp(-t / .004)) * (.62 * np.exp(-t / 3.4) + .38 * np.exp(-t / 1.1))
    for n in range(1, 44):
        fn = f * n * np.sqrt(1 + 1.1e-5 * n * n)
        if fn > SR * .45: break
        a = np.exp(-((np.log2(n) - c) ** 2) / (2 * .80 ** 2)) * n ** -.42 * np.exp(-t * (.05 + .012 * n)) + (.20 if n == 1 else .10 if n == 2 else 0)
        wob = 1 + .10 * np.sin(TAU * (.35 + .07 * n) * t + r.uniform(0, TAU))
        y += a * wob * np.sin(TAU * fn * t + r.uniform(0, TAU))
    return y * g * amp
CYC, NC, XF = 4.6, 10, 3.0; L = CYC * NC; N = int(L * SR); loop = np.zeros((2, N))
for k in range(NC):
    for (dt, f, a, pan) in ((0, SA * .75, .82, -.35), (1.12, SA, 1.0, .10), (2.02, SA * 1.0009, .96, -.08), (2.95, SA / 2, 1.08, .32)):
        y = pluck(f, 9.0, a * rng.uniform(.93, 1.05), int(rng.integers(1e9))); i0 = int((k * CYC + dt + rng.uniform(-.015, .015)) * SR)
        idx = (i0 + np.arange(len(y))) % N; np.add.at(loop[0], idx, y * np.sqrt((1 - pan) / 2)); np.add.at(loop[1], idx, y * np.sqrt((1 + pan) / 2))
def fftfilt(x, fn):
    X = np.fft.rfft(x, axis=-1); f = np.fft.rfftfreq(x.shape[-1], 1 / SR); return np.fft.irfft(X * fn(f), x.shape[-1], axis=-1)
body = lambda f: (1 / (1 + (45 / np.maximum(f, 1)) ** 4)) * (1 + .55 * np.exp(-((f - 260) / 140) ** 2) + .35 * np.exp(-((f - 720) / 260) ** 2)) / (1 + (f / 5200) ** 2)
loop = fftfilt(loop, body); loop *= .55 / np.abs(loop).max()
save('tanpura', np.concatenate([loop[:, -int(XF * SR):], loop], 1), 64)                      # पहले 3 सेकंड = आख़िरी 3 सेकंड, ताकि जोड़ सुनाई न दे

# ---- राम-नाम की घंटी, और गहरा घंटा ----
def bell(f0, parts, dur, seed):
    r = np.random.default_rng(seed); t = np.arange(int(dur * SR)) / SR; y = np.zeros((2, len(t)))
    for ratio, a, d in parts:
        for ch in (0, 1): y[ch] += a * np.exp(-t / d) * (np.sin(TAU * f0 * ratio * t + r.uniform(0, 6)) + .7 * np.sin(TAU * f0 * ratio * (1.0011 + .0004 * ch) * t + r.uniform(0, 6)))
    y *= 1 - np.exp(-t / .0015); y[:, -SR // 5:] *= np.linspace(1, 0, SR // 5); return y / np.abs(y).max()
save('bell', .5 * bell(SA * 8, [(1, 1, 2.6), (2.01, .45, 1.5), (2.76, .5, 1.1), (4.07, .28, .7), (5.42, .22, .5), (8.2, .1, .22)], 6, 1), 64)
save('bowl', .6 * bell(SA, [(1, 1, 5.5), (2.0, .30, 4.2), (2.71, .52, 3.4), (5.15, .26, 1.9), (8.1, .10, .9)], 11, 2), 64)

# ---- चॉक: बोर्ड पर खिंचता गोला ----
def chalk(dur, seed):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; w = r.standard_normal(n)
    band = fftfilt(w, lambda f: np.exp(-((f - 2600) / 1500) ** 2) + .55 * np.exp(-((f - 6200) / 1900) ** 2) + .16 * np.exp(-((f - 700) / 350) ** 2))
    grit = np.abs(fftfilt(r.standard_normal(n), lambda f: (f < 95) * (f > 9.0))); grit /= grit.max(); slow = np.interp(t, np.linspace(0, dur, 9), r.uniform(.62, 1, 9))
    e = np.clip(t / .03, 0, 1) * np.clip((dur - t) / .12, 0, 1) * slow; y = band * (.30 + .95 * grit) * e
    tap = np.exp(-t / .012) * fftfilt(r.standard_normal(n), lambda f: np.exp(-((f - 1500) / 900) ** 2)); y = y / np.abs(y).max() + .8 * tap / np.abs(tap).max(); return y / np.abs(y).max()
for i, d in enumerate((1.7, 1.45, 1.6)): save(f'chalk{i + 1}', .5 * chalk(d, 40 + i), 56)
save('tick', .45 * chalk(.42, 60), 56)

# ---- पड़ाव से पड़ाव की चाल: हवा जैसी लहर ----
def swell(dur, seed):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros((2, n)); x = t / dur; e = np.sin(np.pi * np.clip(x, 0, 1) ** .8) ** 2.2
    for ch in (0, 1):
        w = r.standard_normal(n); lo = fftfilt(w, lambda f: np.exp(-(np.log2(np.maximum(f, 1) / 180) / .8) ** 2)); hi = fftfilt(w, lambda f: np.exp(-(np.log2(np.maximum(f, 1) / 760) / .7) ** 2))
        y[ch] = lo / np.abs(lo).max() * e + .5 * hi / np.abs(hi).max() * e ** 2
    return y / np.abs(y).max()
save('swell', .55 * swell(6.0, 7), 56)
# ---- सृजन और विसर्जन: एक साँस भीतर, एक बाहर ----
def breath(seed):
    d = 1.0; n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed); w = r.standard_normal(n)
    a = fftfilt(w, lambda f: np.exp(-(np.log2(np.maximum(f, 1) / 900) / .8) ** 2)); b = fftfilt(w, lambda f: np.exp(-(np.log2(np.maximum(f, 1) / 420) / .8) ** 2))
    e1 = np.sin(np.pi * np.clip(t / .5, 0, 1)) ** 2; e2 = np.sin(np.pi * np.clip((t - .45) / .55, 0, 1)) ** 2
    y = a / np.abs(a).max() * e1 * .8 + b / np.abs(b).max() * e2 + .5 * np.sin(TAU * (70 + 40 * t) * t) * e1; return y / np.abs(y).max()
save('breath', .5 * breath(9), 56)
