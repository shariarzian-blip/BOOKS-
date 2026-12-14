# ध्वनि-मिक्स: कथन + कोड से बना तानपुरा-जैसा स्वर + अध्याय-कार्ड पर कटोरी-घंटी।
# कोई बाहरी संगीत नहीं, इसलिए लाइसेंस का झंझट नहीं।
# चलाना: python3 mix.py <vo-फ़ोल्डर> <out.wav>
import sys, json, wave, numpy as np

SR = 48000
vo_dir, out = sys.argv[1], sys.argv[2]
TL = json.load(open('timeline.json'))
N = int(TL['total'] * SR) + SR
rng = np.random.default_rng(7)

def rd(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if w.getnchannels() > 1: a = a.reshape(-1, w.getnchannels()).mean(1)
    assert w.getframerate() == SR, p
    return a

# --- कथन ---
vo = np.zeros(N, np.float32)
for it in TL['items']:
    if 'id' not in it: continue
    a = rd(f"{vo_dir}/{it['id']}.wav"); s = int(it.get('at', it['start']) * SR)
    vo[s:s + len(a)] += a[:N - s]
vo *= 0.9 / (np.abs(vo).max() + 1e-9)

# --- तानपुरा: पा, सा, सा, नीचा सा; हर चक्र ~4.4 सेकंड ---
SA = 130.81  # C3
def pluck(f, dur, amp):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.zeros(n, np.float32)
    for k in range(1, 16):
        # जवारी: ऊँचे हार्मोनिक धीरे-धीरे उभरते और ढलते
        env = np.exp(-t / (3.2 / (1 + .08 * k))) * (1 - np.exp(-t * 40))
        bloom = 1 + .9 * np.sin(np.pi * np.clip(t / (1.2 + .12 * k), 0, 1)) * (k > 4)
        y += (amp / k ** .9) * env * bloom * np.sin(2 * np.pi * f * k * t * (1 + .0004 * rng.standard_normal()))
    return y
_cache = {}
def pl(f):
    if f not in _cache: _cache[f] = pluck(f, 6.0, .22)
    return _cache[f]
def movavg(x, n):
    c = np.cumsum(np.concatenate([[0], x.astype(np.float64)]))
    y = (c[n:] - c[:-n]) / n
    pad = n // 2
    return np.concatenate([np.full(pad, y[0]), y, np.full(len(x) - len(y) - pad, y[-1])]).astype(np.float32)
cycle = 4.4
notes = [(SA * 3 / 4, 0.0), (SA, 1.1), (SA, 2.2), (SA / 2, 3.3)]
drone = np.zeros(N, np.float32)
t0 = 0.0
while t0 < TL['total']:
    for f, off in notes:
        s = int((t0 + off) * SR); y = pl(f)
        e = min(N, s + len(y)); drone[s:e] += y[:e - s]
    t0 += cycle
# धीमा पैड (गहरी नींव)
tt = np.arange(N) / SR
drone += .05 * np.sin(2 * np.pi * SA / 2 * tt) * (0.7 + 0.3 * np.sin(2 * np.pi * tt / 11))
# सरल गूँज: कुछ विलंब
rev = drone.copy()
for d, g in [(0.031, .35), (0.047, .3), (0.083, .25), (0.127, .2), (0.211, .15)]:
    k = int(d * SR); rev[k:] += g * drone[:-k]
drone = rev / (np.abs(rev).max() + 1e-9)

# --- कटोरी-घंटी: अध्याय-कार्ड और शीर्षक ---
def bowl(f=SA * 2, dur=7.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n, np.float32)
    for r, a, d in [(1, 1, 5.5), (2.71, .55, 3.5), (5.15, .25, 2.0), (8.3, .1, 1.2)]:
        y += a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t + .3 * np.sin(2 * np.pi * 3.1 * t))
    return y * (1 - np.exp(-t * 200)) / 1.9
fx = np.zeros(N, np.float32)
for it in TL['items']:
    if it['v'] in ('chapter',) or it.get('id') in ('b04', 'b60', 'b71', 'b75'):
        s = int((it['start'] + (0.05 if it['v'] == 'chapter' else 0.0)) * SR); y = bowl()
        e = min(N, s + len(y)); fx[s:e] += y[:e - s] * (.5 if it['v'] == 'chapter' else .4)

# --- डकिंग: कथन के नीचे संगीत दबे ---
win = int(.05 * SR)
env = np.sqrt(movavg(vo ** 2, win))
gate = (env > .01).astype(np.float32)
sm = int(.35 * SR); gate = movavg(gate, sm)
music_gain = .16 - .09 * gate
# अभ्यास वाले हिस्से में संगीत थोड़ा ऊपर, शुरू-अंत में फ़ेड
for it in TL['items']:
    if it.get('id') in ('b71', 'b72', 'b73'):
        s, e = int(it['start'] * SR), int(it['end'] * SR); music_gain[s:e] *= 1.35
fade = np.ones(N, np.float32); f = int(2.5 * SR); fade[:f] = np.linspace(0, 1, f)
endS = int((TL['total'] - 4) * SR); fade[endS:] = np.linspace(1, 0, N - endS)
mix = vo + drone * music_gain * fade + fx * .22 * fade
mix = mix[:int(TL['total'] * SR)]
mix *= .95 / np.abs(mix).max()
st = np.stack([mix, mix], 1)
w = wave.open(out, 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print(out, round(len(mix) / SR, 1), 's')
