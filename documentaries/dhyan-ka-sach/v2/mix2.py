# संस्करण 2 का ध्वनि-मिक्स: कथन + अध्याय के मिज़ाज वाली Lyria धुनें (कथन के नीचे दबती हुई) + अध्याय-कार्ड पर कटोरी-घंटी।
# चलाना: python3 mix2.py  (media/vo, media/music; timeline.json)
import json, subprocess, wave, numpy as np
SR = 48000
TL = json.load(open('timeline.json')); T = TL['total']; N = int(T * SR) + SR
music_map = {0: ('m1', 0), 1: ('m1', 30), 2: ('m2', 0), 3: ('m3', 0), 4: ('m3', 60), 5: ('m2', 40), 6: ('m4', 0), 7: ('m4', 70), 8: ('m5', 0), 'outro': ('m6', 0)}

def dec(path, ch):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', str(ch), '-ar', str(SR), '-'])
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return a.reshape(-1, ch)
def movavg(x, n):
    c = np.cumsum(np.concatenate([[0], x.astype(np.float64)])); y = (c[n:] - c[:-n]) / n; p = n // 2
    return np.concatenate([np.full(p, y[0]), y, np.full(len(x) - len(y) - p, y[-1])]).astype(np.float32)

# कथन
vo = np.zeros(N, np.float32)
for it in TL['items']:
    if 'id' not in it: continue
    a = dec(f"media/vo/{it['id']}.wav", 1)[:, 0]; s = int(it['at'] * SR); vo[s:s + len(a)] += a[:N - s]
vo *= 0.9 / np.abs(vo).max()

# संगीत-खंड: हर अध्याय (कार्ड से) अगले अध्याय तक; अंतिम दो अंश "outro"
segs = []
for it in TL['items']:
    key = 'outro' if it.get('id') in ('a43', 'a44') else it['ch']
    if not segs or segs[-1][0] != key: segs.append([key, it['start'], it['end']])
    else: segs[-1][2] = it['end']
cues = {k: dec(f'media/music/{k}.mp3', 2) for k in ['m1', 'm2', 'm3', 'm4', 'm5', 'm6']}
for k in cues: cues[k] *= 0.5 / (np.sqrt((cues[k] ** 2).mean()) * 4 + 1e-9)  # सबको लगभग एक स्तर पर
mus = np.zeros((N, 2), np.float32); XF = 3.0
for key, s0, s1 in segs:
    name, off = music_map[key]; c = cues[name]
    a = max(0, s0 - XF / 2); b = min(T, s1 + XF / 2); n = int((b - a) * SR)
    src = c[int(off * SR):]
    out = np.zeros((n, 2), np.float32); pos = 0
    while pos < n:  # ज़रूरत हो तो दोहराव, 2 सेकंड के घोल के साथ
        take = min(len(src), n - pos); piece = src[:take].copy()
        f = min(int(2 * SR), take // 4)
        if pos > 0: piece[:f] *= np.linspace(0, 1, f)[:, None]; out[pos - f:pos] *= np.linspace(1, 0, f)[:, None] if pos >= f else 1
        out[pos:pos + take] += piece; pos += take - (f if take == len(src) else 0)
        src = c[int(20 * SR):]  # दोहराव शुरुआत के बाद से
    fi = int(XF * SR); out[:fi] *= np.linspace(0, 1, fi)[:, None]; out[-fi:] *= np.linspace(1, 0, fi)[:, None]
    st = int(a * SR); mus[st:st + n] += out[:N - st]

# डकिंग
env = np.sqrt(movavg(vo ** 2, int(.05 * SR))); gate = movavg((env > .012).astype(np.float32), int(.5 * SR))
gain = 0.62 - 0.40 * gate
for it in TL['items']:
    if it.get('id') in ('a40', 'a41', 'a42'): s, e = int(it['start'] * SR), int(it['end'] * SR); gain[s:e] *= 1.25
    if it['v'] == 'chapter': s, e = int(it['start'] * SR), int(it['end'] * SR); gain[s:e] = np.maximum(gain[s:e], .75)

# घंटी
def bowl(f=261.6, dur=6.0):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for r, a, d in [(1, 1, 4.5), (2.71, .5, 3), (5.15, .22, 1.6)]: y += a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t)
    return (y * (1 - np.exp(-t * 200)) / 1.8).astype(np.float32)
fx = np.zeros(N, np.float32)
for it in TL['items']:
    if it['v'] == 'chapter' or it.get('id') in ('a04', 'a44'):
        s = int((it['start'] + .1) * SR); y = bowl(); fx[s:s + len(y)] += y[:N - s] * .18

mix = mus * gain[:, None] + (vo + fx)[:, None]
mix = mix[:int(T * SR)]
fade = int(2 * SR); mix[:fade] *= np.linspace(0, 1, fade)[:, None]; mix[-int(3 * SR):] *= np.linspace(1, 0, int(3 * SR))[:, None]
mix *= .95 / np.abs(mix).max()
w = wave.open('media/mix2.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('media/mix2.wav', round(len(mix) / SR, 1), 's', [s[0] for s in segs])
