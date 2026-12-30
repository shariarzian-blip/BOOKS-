# कथन की एक लंबी फ़ाइल में हर पंक्ति की शुरुआत और अंत खोजना: ख़ामोशियाँ + पंक्तियों की लंबाई (dynamic programming)।
import sys, wave, json, numpy as np
def rd(p):
    w = wave.open(p); sr = w.getframerate(); ch = w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return (a.reshape(-1, ch).mean(1) if ch > 1 else a), sr
def silences(a, sr, least=.15):
    k = int(sr * .01); n = len(a) // k; e = np.sqrt((a[:n * k].reshape(n, k) ** 2).mean(1)); th = max(.0035, np.percentile(e, 95) * .035); q = e < th; out = []; i = 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * .01 >= least: out.append((i * .01, j * .01))
            i = j
        else: i += 1
    return out, n * .01
def weight(t):
    import unicodedata as U
    w = 0
    for c in t:
        g = U.category(c); o = ord(c)
        if g[0] == 'L': w += 2.6 if 0x4E00 <= o <= 0x9FFF else 1.9 if 0x3040 <= o <= 0x30FF or 0xAC00 <= o <= 0xD7AF else 1
        elif g in ('Mc', 'Mn'): w += .45
        elif g == 'Nd': w += 2.4
        elif c in ',،、,;:：؛': w += 2.0
        elif c in '.。।?!…？！۔؟—–': w += 2.5
    return w + 2.5
def align(a, sr, lines):
    sil, dur = silences(a, sr); s0 = sil[0][1] if sil and sil[0][0] < .05 else 0; s1 = sil[-1][0] if sil and sil[-1][1] > dur - .05 else dur
    mid = [s for s in sil if s[0] > s0 + .15 and s[1] < s1 - .15]; W = [weight(t) for t in lines]; N = len(lines); M = len(mid)
    if M < N - 1: raise SystemExit(f'केवल {M} ख़ामोशियाँ, {N} पंक्तियाँ')
    pace = (s1 - s0 - sum(sorted((b - a for a, b in mid), reverse=True)[:N - 1])) / sum(W); INF = 1e9
    def seg(i, st, en): d = en - st; return (np.log(max(d, .05) / (W[i] * pace))) ** 2 * (2.2 if W[i] > 12 else 1.1)
    best = np.full((N, M + 1), INF); back = np.zeros((N, M + 1), int)
    for m in range(M): best[0][m] = seg(0, s0, mid[m][0]) - 1.35 * min(mid[m][1] - mid[m][0], 1.3)
    for i in range(1, N - 1):
        for m in range(i, M):
            c = [best[i - 1][p] + seg(i, mid[p][1], mid[m][0]) for p in range(i - 1, m)]; j = int(np.argmin(c)); best[i][m] = c[j] - 1.35 * min(mid[m][1] - mid[m][0], 1.3); back[i][m] = j + i - 1
    if N == 1: return [[s0, s1]], pace
    c = [best[N - 2][p] + seg(N - 1, mid[p][1], s1) for p in range(N - 2, M)]; m = int(np.argmin(c)) + N - 2; cut = [m]
    for i in range(N - 2, 0, -1): m = back[i][m]; cut.append(m)
    cut = cut[::-1]; st = [s0] + [mid[c][1] for c in cut]; en = [mid[c][0] for c in cut] + [s1]; return [[round(float(x), 3), round(float(y), 3)] for x, y in zip(st, en)], pace
if __name__ == '__main__':
    a, sr = rd(sys.argv[1]); lines = json.load(open(sys.argv[2], encoding='utf-8')); r, p = align(a, sr, lines)
    for (s, e), t in zip(r, lines): print(f'{s:7.2f} {e:7.2f} {e - s:5.2f}s  x{(e - s) / (weight(t) * p):.2f}  {t[:60]}')
