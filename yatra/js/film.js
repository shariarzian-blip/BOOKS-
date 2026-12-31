// समय-क्रम: कौन-सी पंक्ति कब, कैमरा कहाँ, कौन-सा गोला कब खिंचे। सब कुछ समय t से निकलता है।
import { clamp, smooth, smoother, lerp } from './stage.js';

export const ORDER = ['earth', 'child', 'answer', 'chalk', 'brahmand', 'stars', 'maha', 'param', 'again', 'multiverse', 'had', 'peedhi', 'behad', 'light', 'you', 'rest', 'still', 'return', 'change', 'give', 'shanti'];
// हर अंश से पहले और बाद की ख़ामोशी (सेकंड)
const GAP = { earth: [1.6, .9], child: [.3, 1.1], answer: [.6, 1.3], chalk: [.7, .7], brahmand: [.7, 1.5], stars: [.4, 1.5], maha: [.4, 1.7], param: [.5, 1.3], again: [.4, 2.0], multiverse: [.6, 1.5], had: [.5, 1.6], peedhi: [.7, 2.2], behad: [2.2, 5.6], light: [.3, 1.8], you: [.5, 2.4], rest: [.3, 1.8], still: [0, 0], return: [1.4, 1.4], change: [.4, 1.6], give: [.5, 1.3], shanti: [.9, 3.2] };
const CPS = { zh: 4.4, ja: 6.2, ko: 6.6, th: 11, hi: 12, mr: 12, bn: 12, gu: 12, ta: 13, te: 12.5, ur: 12, ar: 12, fa: 12.5 };

// सृजन और विसर्जन, बार-बार, हर बार थोड़ा तेज़ (एक चक्र में एक हल्की चमक, एक सेकंड में डेढ़ से कम: आँखों के लिए सुरक्षित)। गिनती पर्दे पर नहीं आती: आश्रम की पुस्तकों में संख्या पर दो मत हैं।
const NC = 7, CYC = Array.from({ length: NC }, (_, k) => 1.34 - .46 * Math.pow(k / (NC - 1), .8)); const CYC_T = CYC.reduce((a, b) => a + b, 0), CYC_IN = .7;

export function buildTimeline(L, V, { still = 66 } = {}) {
  const cps = CPS[L.code] || 14.5, B = {}; let t = 0;
  for (const id of ORDER) {
    let post2 = 0; const text = L.beats[id] || [], [pre, post] = GAP[id], b = { id, t0: t, lines: [] }; let c = t + pre;
    text.forEach((tx, i) => {
      if (id === 'still') { const sg = V && V[id] && V[id][i], at = t + [3, 9.5, 16.5, 27, 38.5, 48, 57][i]; b.lines.push({ t: at, e: at + (sg ? sg[1] - sg[0] : 3), text: tx, seg: sg || null }); return; }
      const seg = V && V[id] && V[id][i]; let dur, gap;
      if (seg) { dur = seg[1] - seg[0]; const nx = V[id][i + 1]; gap = nx ? clamp(nx[0] - seg[1], .22, 1.1) : 0; } else { dur = Math.max(1.5, [...tx].length / cps + .5); gap = i + 1 < text.length ? .42 : 0; }
      if (id === 'again' && i === 1) { b.cyc = c - .15; post2 = Math.max(0, b.cyc + CYC_IN + CYC_T + 1.5 - (c + dur)); }
      if (id === 'peedhi' && i >= 2 && i <= 4) gap = Math.max(gap, .55); if (id === 'peedhi' && i === 5) gap = Math.max(gap, 1.3);
      if (id === 'child' && i === text.length - 1) c += .35;
      b.lines.push({ t: c, e: c + dur, text: tx, seg: seg || null }); c += dur + gap;
    });
    if (id === 'still') c = t + still;
    b.t1 = c + Math.max(post, post2); B[id] = b; t = b.t1;
  }
  return { B, total: t, still, order: ORDER };
}

const line = (b, i) => b.lines[Math.min(i, b.lines.length - 1)] || { t: b.t0, e: b.t1 };
const track = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * smoother((t - a) / (b - a)); } return keys[keys.length - 1][1]; };
const on = (t, a, b, i = .5, o = .5) => smooth(a, a + i, t) * (1 - smooth(b - o, b, t));

export function compile(T) {
  const B = T.B, l = (id, i) => line(B[id], i);
  // कैमरा
  const U = [[0, 0], [B.earth.t0 + 1, 0], [B.earth.t1, .20], [l('child', 1).t, .06], [B.child.t1 - .4, .10], [B.answer.t1 - .3, 1.0], [B.chalk.t0 + 1.8, 1.07], [l('chalk', 4).t + .1, 1.075],
    [l('brahmand', 2).t + .3, 2.0], [B.stars.t0 + .3, 2.03], [l('stars', 1).e, 2.43], [B.stars.t1 - .5, 2.475], [l('maha', 1).e + .1, 3.0], [B.param.t0 + .2, 3.03], [l('param', 1).e + .1, 4.0], [B.multiverse.t0 + .2, 4.015],
    [l('multiverse', 2).e + .3, 5.0], [B.peedhi.t0 + .2, 5.01], [l('peedhi', 2).t + .1, 5.27], [l('peedhi', 5).e, 5.36], [l('peedhi', 6).e, 5.95], [B.peedhi.t1 - .2, 6.75], [B.behad.t0 + .3, 7]];
  const C = { a: l('chalk', 1).t + .4, b: l('chalk', 2).t + .05, c: l('chalk', 2).t + Math.max(.9, (l('chalk', 2).e - l('chalk', 2).t) * .5) };
  const D = { 1: l('brahmand', 2).t + .2, 2: l('maha', 1).t + .9, 3: l('param', 1).t + 1.0, 4: l('multiverse', 4).t - .1 };
  const N = { shiv: l('brahmand', 3), mahashiv: l('maha', 2), had: l('had', 1) };
  const nameAt = { shiv: N.shiv.t + (N.shiv.e - N.shiv.t) * .45, mahashiv: N.mahashiv.t + (N.mahashiv.e - N.mahashiv.t) * .62, had: N.had.t + (N.had.e - N.had.t) * .58 };
  const lockOut = { 1: B.stars.t0 + .5, 2: B.param.t0 + .5, 3: l('again', 0).t + .3, 4: B.had.t0 + .4 };
  const P = B.peedhi, pl = (i) => l('peedhi', i);
  // पहली, दूसरी, तीसरी बोली जाती हैं; फिर गिनती इक्कीस तक दौड़ती है
  const NUM = [[pl(2).t, 1], [pl(3).t, 2], [pl(4).t, 3]]; { const a = Math.max(pl(4).e + .15, pl(5).t - .1), b = pl(5).e - .1; for (let n = 4; n <= 21; n++) NUM.push([a + (b - a) * Math.pow((n - 4) / 17, .82), n]); } const NUM_END = pl(6).t - .15; const shown = (t) => { let k = 0; for (const [q, n] of NUM) if (t >= q) k = n; if (!k) return 0; const i = NUM.findIndex(([, n]) => n === k), a = NUM[i][0], b = i + 1 < NUM.length ? NUM[i + 1][0] : a + .5; return k - 1 + smoother((t - a) / Math.min(1.1, Math.max(.05, b - a))) + 60 * smooth(pl(5).e - .1, P.t1 - .5, t); };
  const cues = []; const cue = (t, k, v) => cues.push({ t, k, v });
  // ध्वनि के संकेत
  cue(C.a, 'chalk1', .34); cue(C.b, 'chalk2', .34); cue(C.c, 'chalk3', .34); cue(D[1], 'chalk1', .30); cue(D[2], 'chalk2', .30); cue(D[3], 'chalk3', .30); cue(D[4], 'chalk1', .30);
  for (const k in nameAt) cue(nameAt[k], 'tick', .34); cue(l('stars', 2).t, 'chalk2', .16); cue(l('stars', 2).t + .7, 'chalk3', .12);
  cue(l('chalk', 4).t + .2, 'swell', .34); cue(l('stars', 0).t, 'swell', .30); cue(B.maha.t0 - .3, 'swell', .34); cue(B.param.t0 - .1, 'swell', .36); cue(B.multiverse.t0, 'swell', .34); cue(B.answer.t0 + .4, 'swell', .28);
  { let c = B.again.cyc + CYC_IN; CYC.forEach((d) => { cue(c, 'breath', .20, d); cues[cues.length - 1].rate = 1 / d; c += d; }); }
  cue(1.0, 'bell', .20); cue(B.you.t1 - 2.2, 'bowl', .22); cue(B.still.t0 + .4, 'bowl', .34); cue(B.return.t0 - .2, 'bowl', .30); cue(B.shanti.t0 + .2, 'bell', .16); cue(l('change', 0).e + .3, 'bowl', .20);
  for (const id of ORDER) B[id].lines.forEach((q) => { if (q.seg) cue(q.t, 'voice', q.seg); });
  cues.sort((a, b) => a.t - b.t);

  // तानपूरे और स्वर-परतों का स्तर
  function levels(t) {
    const hush = 1 - smooth(P.t1 - .15, P.t1 + .25, t) + smooth(B.behad.t1 - 1.2, B.light.t0 + 2.5, t) * .55; const s = B.still;
    const v = [2, 4, 6, 8, 10].map((_, i) => smooth(...[[l('brahmand', 0).t, D[1] + 1], [B.maha.t0, D[2] + 1], [B.param.t0, D[3] + 1], [B.multiverse.t0, D[4] + 1], [P.t0, P.t0 + 6]][i], t) * (1 - smooth(P.t1 - .15, P.t1 + .15, t)));
    const many = v.reduce((a, b) => a + b, 0), k = 1 / (1 + .42 * Math.max(0, many - 1)); v.forEach((x, i) => { v[i] = x * k; });
    v.push(smooth(l('change', 1).t, l('change', 2).e, t) * (1 - smooth(T.total - 3, T.total + 6, t)));
    return { drone: smooth(0, 4, t) * clamp(hush) * lerp(.42, .62, smooth(B.chalk.t0, B.brahmand.t0, t)) * (t > s.t0 && t < s.t1 ? 1.05 : 1), pads: v, rise: on(t, P.t0 + .5, P.t1, 3, .12) };
  }

  const breathAt = (t) => { const c0 = B.again.cyc; if (t < c0) return { r: 1, hue: 0, mix: 0, flash: 0, n: 0 }; let x = t - c0; if (x < CYC_IN) return { r: 1 - .985 * smoother(x / CYC_IN), hue: 0, mix: smooth(.2, CYC_IN, x), flash: smooth(.3, CYC_IN, x) * .42, n: 0 };
    x -= CYC_IN; for (let k = 0; k < NC; k++) { if (x < CYC[k]) { const p = x / CYC[k]; return { r: .015 + .985 * Math.pow(Math.sin(Math.PI * Math.pow(p, .82)), .9), hue: .02 + k * .104, mix: 1, flash: Math.exp(-Math.pow(p / .26, 2)) * .42, n: k + 1 }; } x -= CYC[k]; }
    const p = clamp(x / 2.2); return { r: .015 + .985 * (1 - Math.pow(1 - p, 3)), hue: .62, mix: 1 - smooth(0, .5, p), flash: Math.exp(-Math.pow(p / .26, 2)) * .5, n: 99 }; };

  function frame(t, wall = t) {
    const s = { t: wall }, ui = {}; const Y = B.you, RT = B.return, CH = B.change;
    const back = t >= RT.t0; s.u = back ? 1 : track(U, t);
    s.board = on(t, B.chalk.t0 - .2, l('chalk', 4).e, 1.6, 1.4) * .95;
    // गोले
    const draw = (a, d = 1.6) => { const x = clamp((t - a) / d); return x * x * (3 - 2 * x) * .55 + x * .45; }; const shaded = 1 - smooth(l('chalk', 4).t + .6, l('chalk', 4).t + 3.2, t); s.circles = [];
    if (!back) { if (t > C.a) s.circles.push({ j: 0, d: draw(C.a), a: .95 }, { j: 0, m: 1.22, d: draw(C.b, 1.35), a: .92 * shaded }, { j: 0, m: 1.45, d: draw(C.c, 1.5), a: .90 * shaded });
      for (const j of [1, 2, 3, 4]) if (t > D[j]) { let a = .95; if (j === 2) a *= breathAt(t).r; if (j === 3) { const b = breathAt(t); a *= b.n > 0 && b.n < 99 ? .30 : 1; if (b.n === 99) a = .95 * smooth(0, .4, b.r); } if (j === 4) a *= 1 - smooth(pl(4).e, pl(5).e, t); s.circles.push({ j, d: draw(D[j], 1.7), a }); } }
    if (t > C.a && t < l('chalk', 4).t + 1.7) s.dust = { t: t - C.a, draw: 1.6, a: 1 - smooth(l('chalk', 4).t - .5, l('chalk', 4).t + 1.7, t), scale: 1 };
    s.suns = clamp((t - l('stars', 1).t - .6) / Math.max(2, l('stars', 2).e - l('stars', 1).t - .4)); if (t > B.param.t0 || t < B.stars.t0) s.suns = 0;
    s.dim = Math.max(on(t, nameAt.shiv - .5, B.stars.t0 + .9, .9, 1.0), on(t, nameAt.mahashiv - .5, B.param.t0 + .7, .9, 1.0), on(t, nameAt.had - .4, P.t0 + .9, .9, 1.0) * .82);
    s.breath = breathAt(t); s.many = on(t, pl(0).t + .7, pl(2).t + .25, 2.2, .8);
    // बालक: उसके गाँव की जगह एक श्वेत बिंदु
    if (!back && t < B.chalk.t0 + 1.6) { const c0 = l('child', 0), a0 = l('answer', 0), a1 = l('answer', 1); s.earth = { zoom: 1 + .20 * smooth(c0.t - .5, l('child', 2).e, t), boy: { turn: smoother(clamp((t - c0.t + .8) / 3.6)) * (1 - smoother(clamp((t - a1.t) / (B.chalk.t0 + 1.4 - a1.t)))), a: on(t, c0.t + (c0.e - c0.t) * .42, a1.t + .2, 1.2, 1.2) * (.80 + .20 * Math.sin(t * 1.5)) } }; } s.rings17 = t > B.multiverse.t0 ? 17 * smooth(l('multiverse', 1).t - .2, l('multiverse', 3).e + .1, t) : 0;
    // पीढ़ियाँ → बेहद → बिंदु
    const v = s.veil = { rings: 0, white: 0, irisOn: 0, iris: 0, dot: 0, pulse: 0 };
    if (t > P.t0 && t < B.behad.t1 && !back) { v.rings = smooth(pl(1).e - .3, pl(2).t + .2, t); v.A = 11.7; v.show = shown(t); v.white = smooth(P.t1 - .5, P.t1 + .1, t); }
    if (t >= B.behad.t0 && t < Y.t0) v.white = 1;
    if (t >= Y.t0) { const x = clamp((t - Y.t0 - .2) / Math.max(3, l('you', 2).t + .5 - Y.t0 - .2)); v.irisOn = 1 - smooth(RT.t0 + .2, RT.t0 + 4.2, t); v.iris = t < Y.t1 + 1 ? Math.exp(lerp(Math.log(6.2), Math.log(.012), smoother(x))) * (1 - smooth(l('you', 2).t + .6, l('you', 2).t + 1.6, t)) : 0; v.dot = smooth(l('you', 2).t - .2, l('you', 2).t + 1.0, t); v.halo = 1 - .8 * smooth(RT.t0, RT.t0 + 4, t); if (back) v.dot *= lerp(1, .82, smooth(RT.t0, RT.t0 + 3, t));
      v.pulse = .22 + .10 * Math.sin(t * .37) + .55 * smooth(B.still.t0, B.still.t0 + 40, t) * (1 - smooth(RT.t0, RT.t0 + 3, t)); v.iris = v.irisOn > 0 ? v.iris : 0; }
    // लौटना
    if (back) { const w = Math.max(0, t - l('change', 1).t), sp = .36; const front = w * sp, wrap = front < 2.48 ? front : 1.86 + ((front - 1.86) % .62); // लहरें आख़िर तक उठती रहती हैं s.earthAlpha = smooth(RT.t0 + .3, RT.t0 + 4.4, t); s.sky = s.earthAlpha;
      s.earth = { night: 1, hero: 0, fixed: 1, tiltUp: 0, spin: 0, wave: wrap, waveAmp: smooth(0, 1.2, w), lift: smooth(0, 2, w), souls: smooth(.4, 2, w), soulWave: front * 1.05 }; }
    else if (t >= P.t1) s.earthAlpha = 0;

    // ---- अक्षर ----
    let cur = null; for (const id of ORDER) { const b = B[id]; if (t < b.t0 - .2 || t > b.t1 + .2) continue; b.lines.forEach((q, i) => { const nx = b.lines[i + 1]; const end = nx ? nx.t - .12 : Math.min(q.e + 1.15, b.t1 + .1); if (t >= q.t - .12 && t < end) cur = { id, i, text: q.text, a: smooth(q.t - .12, q.t + .25, t) * (1 - smooth(end - .28, end, t)) }; }); }
    ui.sub = cur;
    ui.lock = null; for (const j of [1, 2, 3, 4]) { const a = on(t, D[j] + [0, .5, 2.0, 2.6, .5][j], lockOut[j] + .7, .8, .7); if (a > 0) ui.lock = { j, a }; }
    ui.name = null; for (const [k, a, e] of [['shiv', nameAt.shiv, B.stars.t0 + .8], ['mahashiv', nameAt.mahashiv, B.param.t0 + .6], ['had', nameAt.had, P.t0 + .9]]) { const x = on(t, a, e, .15, .7); if (x > 0) ui.name = { k, a: x, w: clamp((t - a) / .95) }; }
    ui.num = null; if (t > NUM[0][0] - .05 && t < NUM_END + .5) { let k = 0; NUM.forEach(([q], i) => { if (t >= q) k = i; }); ui.num = { v: NUM[k][1], a: on(t, NUM[0][0] - .05, NUM_END + .5, .2, .5) }; }
    ui.big = t > l('behad', 0).t - .1 && t < B.light.t0 + .3 ? { a: on(t, l('behad', 0).t - .1, B.light.t0 + .3, 1.1, .9) } : null;
    ui.you = !back && t > l('answer', 1).e - .8 && t < P.t1 - .5 ? on(t, l('answer', 1).e - .8, P.t1 - .5, .8, .5) * (1 - on(t, P.t0, pl(6).t + .9, .5, .6)) * (s.breath.n > 0 && s.breath.n < 99 ? 0 : 1) * (1 - on(t, C.a - .3, l('brahmand', 1).t, .5, .8)) * (1 - on(t, B.param.t0 + .5, l('param', 1).t + 2.4, .5, .6)) : (back ? on(t, l('return', 2).t, CH.t0 + .6, .8, .8) : 0);
    ui.sci = null; for (const [k, a, e] of [['brahmand', D[1] + 1.6, B.stars.t0 + .6], ['stars', l('stars', 1).e, B.stars.t1 + .3], ['maha', D[2] + 1.4, B.param.t0 + .5], ['param', D[3] + 1.6, B.again.t0 + .3], ['again', B.again.cyc + 1.6, B.multiverse.t0 + .4], ['multiverse', D[4] + .6, B.had.t0 + .5]]) { const x = on(t, a, e, .7, .6); if (x > 0) ui.sci = { k, a: x }; }
    ui.step = t < l('brahmand', 0).t ? 0 : t < B.maha.t0 ? 1 : t < B.param.t0 ? 2 : t < B.multiverse.t0 ? 3 : t < P.t1 ? 4 : t < Y.t0 ? 5 : 6;
    ui.still = t >= B.still.t0 && t < B.still.t1 ? t - B.still.t0 : -1;
    s.ui = ui; return s;
  }
  return { frame, levels, cues, U, beats: B, total: T.total, D };
}
