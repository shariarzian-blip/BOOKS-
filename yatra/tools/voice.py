# कच्चे कथन (a, b, c) से पेज की आवाज़: हर पंक्ति अलग पहचानो, साफ़ करो, बराबर आवाज़ में जोड़ो, और समय lang/<code>.json में लिखो।
# चलाना: python3 voice.py hi raw/hi-a.wav raw/hi-b.wav raw/hi-c.wav   (पाठ: --text hi, सुनने की जाँच: --listen hi <folder>)
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from align import rd, align, weight
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PATCH = os.environ.get('VOICE_PATCH', '')
PARTS = [['earth', 'child', 'answer', 'chalk', 'brahmand', 'stars', 'maha', 'param'], ['again', 'multiverse', 'had', 'peedhi', 'behad', 'light'], ['you', 'rest', 'still', 'return', 'change', 'give', 'shanti']]
def spoken(code):
    # जहाँ लिखे और बोले रूप अलग हों (जैसे साल), वहाँ बोला जाने वाला रूप: tools/say.json, और काम के दौरान VOICE_SAY
    d = dict(json.load(open(f'{ROOT}/tools/say.json', encoding='utf-8')).get(code, {})); q = os.environ.get('VOICE_SAY', '')
    if q and os.path.exists(q): d.update(json.load(open(q, encoding='utf-8')))
    return d
def text(code):
    # कथन बनवाने के लिए तीनों हिस्सों का पाठ
    L = json.load(open(f'{ROOT}/lang/{code}.json', encoding='utf-8')); say = spoken(code)
    for n, ids in zip('abc', PARTS): print(f'===== {n}'); print(' <short pause>\n'.join(say.get(f'{b}.{i}', t) for b in ids for i, t in enumerate(L['beats'][b])))
def listen(code, out):
    # सुनने की जाँच के लिए: काला वीडियो, 280 सेकंड से छोटे टुकड़े, और हर पंक्ति का समय
    L = json.load(open(f'{ROOT}/lang/{code}.json', encoding='utf-8')); V = L['voice']; rows = [(V[b][i][0], V[b][i][1], b, i, t) for ids in PARTS for b in ids for i, t in enumerate(L['beats'][b])]; end = rows[-1][1] + .6; cuts = [0]
    if end > 285: cuts.append(min((r[0] - .3 for r in rows if r[3] == 0), key=lambda x: abs(x - end / 2)))
    cuts.append(end); os.makedirs(out, exist_ok=True)
    for k in range(len(cuts) - 1):
        f = f'{out}/{code}-listen{k + 1}.mp4'; a, b = cuts[k], cuts[k + 1]
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=black:s=320x180:r=2', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', f'{ROOT}/voice/{code}.mp3', '-shortest', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', f], check=True)
        print(f'{f}  {b - a:.1f}s'); [print(f'  {r[0] - a:6.1f}  {r[2]}.{r[3]}  {r[4]}') for r in rows if a <= r[0] < b]
def pitch(x, sr):
    # पंक्ति का औसत स्वर: बीच में आवाज़ बदल जाए (पुरुष से स्त्री) तो यहीं पकड़ में आता है
    fr, hop, f0 = int(.04 * sr), int(.015 * sr), []; pk = np.sqrt((x ** 2).mean()) * .5
    for i in range(0, len(x) - fr, hop):
        w = x[i:i + fr]
        if np.sqrt((w ** 2).mean()) < pk: continue
        w = w - w.mean(); r = np.correlate(w, w, 'full')[fr - 1:]; lo, hi = int(sr / 380), int(sr / 62); z = r[lo:hi]; m = z.max()
        if m < .5 * r[0]: continue
        c = np.where((z[1:-1] >= z[:-2]) & (z[1:-1] >= z[2:]) & (z[1:-1] > .86 * m))[0]            # सबसे छोटी दोहराव-अवधि, ताकि सप्तक की भूल न हो
        f0.append(sr / (lo + (int(c[0]) + 1 if len(c) else int(np.argmax(z)))))
    return float(np.median(f0)) if len(f0) > 6 else 0
def main(code, files):
    L = json.load(open(f'{ROOT}/lang/{code}.json', encoding='utf-8')); say = spoken(code); SR = 24000; out = [np.zeros(int(.3 * SR), np.float32)]; pos = .3; cues = {}; worst = []; tone = []; fix = json.load(open(PATCH, encoding='utf-8')).get(code, {}) if os.path.exists(PATCH) else {}
    for ids, f in zip(PARTS, files):
        a, sr = rd(f); assert sr == SR, sr; keys = [(b, i) for b in ids for i in range(len(L['beats'][b]))]; lines = [say.get(f'{b}.{i}', L['beats'][b][i]) for b, i in keys]; seg, pace = align(a, sr, [fix.get(f'{b}.{i}', {}).get('was') or t for (b, i), t in zip(keys, lines)])  # was: पुरानी रिकॉर्डिंग में जो बोला गया था
        act = np.concatenate([a[int(s * SR):int(e * SR)] for s, e in seg]); g = 10 ** (-19.5 / 20) / np.sqrt((act ** 2).mean() + 1e-9)
        for n, ((b, i), (s, e), t) in enumerate(zip(keys, seg, lines)):
            src, gg = a, g
            if f'{b}.{i}' in fix:                                   # दोबारा बनाई गई पंक्ति
                q = fix[f'{b}.{i}']; src, _ = rd(q['file']); sg, _ = align(src, SR, q['lines']); s, e = sg[q['at']]; ac = np.concatenate([src[int(u * SR):int(v * SR)] for u, v in sg]); gg = 10 ** (-19.5 / 20) / np.sqrt((ac ** 2).mean() + 1e-9)
            tone.append((f'{b}.{i}', pitch(src[int(s * SR):int(e * SR)], SR), t[:40], 20 * np.log10(np.sqrt((src[int(s * SR):int(e * SR)] ** 2).mean()) * gg + 1e-9)))
            r = (e - s) / (weight(t) * pace); worst.append((abs(np.log(r)), f'{b}.{i} x{r:.2f} {e - s:.1f}s {t[:44]}'))
            x = src[max(0, int((s - .05) * SR)):min(len(src), int((e + .11) * SR))].copy() * gg; k = int(.012 * SR); x[:k] *= np.linspace(0, 1, k); k = int(.07 * SR); x[-k:] *= np.linspace(1, 0, k)
            x *= 10 ** (min(5, max(0, -22.5 - tone[-1][3])) / 20)  # बहुत धीमी पंक्ति थोड़ी ऊँची, ताकि फ़ोन पर भी सुनाई दे
            lead = .05 if s >= .05 else s; cues.setdefault(b, []).append([round(pos + lead, 3), round(pos + lead + e - s, 3)]); out.append(x); pos += len(x) / SR
            same = n + 1 < len(keys) and keys[n + 1][0] == b; gap = min(.95, max(.32, (seg[n + 1][0] - seg[n][1] if n + 1 < len(seg) else .6) - .16)) if same else .7; z = np.zeros(int(gap * SR), np.float32); out.append(z); pos += len(z) / SR
    y = np.concatenate(out); y = np.tanh(y * 1.05) / np.tanh(1.05) if np.abs(y).max() > .98 else y; y *= min(1, .89 / np.abs(y).max())
    os.makedirs(f'{ROOT}/voice', exist_ok=True); mp3 = f'{ROOT}/voice/{code}.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', mp3], input=y.astype('<f4').tobytes(), check=True)
    L['voice'] = cues; json.dump(L, open(f'{ROOT}/lang/{code}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    worst.sort(reverse=True); print(code, f'{len(y) / SR:.1f}s', f'{os.path.getsize(mp3) // 1024} KB', 'lines', sum(map(len, cues.values()))); [print('    लंबाई?', w[1]) for w in worst[:4] if w[0] > .85]
    med = np.median([x[1] for x in tone if x[1]]); print(f'    स्वर {med:.0f} Hz')
    for k, f, t, lv in tone:
        if f and (f > med * 1.45 or f < med * .62): print(f'    स्वर बदला? {k} {f:.0f} Hz  {t}')
        if lv < -29 or lv > -13: print(f'    आवाज़ का स्तर? {k} {lv:.0f} dB  {t}')
if __name__ == '__main__': text(sys.argv[2]) if sys.argv[1] == '--text' else listen(sys.argv[2], sys.argv[3]) if sys.argv[1] == '--listen' else main(sys.argv[1], sys.argv[2:])
