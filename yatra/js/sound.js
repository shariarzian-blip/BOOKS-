// ध्वनि: तानपूरा, हर पड़ाव पर एक नया स्वर, चॉक, घंटी और कथन।
// realtime() पेज में चलता है; schedule() वही सब पहले से समय पर रखता है, जिससे वीडियो की ध्वनि बनती है।
const FILES = ['tanpura', 'bell', 'bowl', 'chalk1', 'chalk2', 'chalk3', 'tick', 'swell', 'breath'];
const SA = 130.81, LOOP = 46, XF = 3;
// स्वर-परतें: एक ही षड्ज के शुद्ध गुणज, इसलिए सब एक साथ घुल जाते हैं
const PADS = [[1, 2], [1.5, 3], [2, 4], [2.5, 5], [3, 6], [1, 1.5, 2, 3, 4]];

export class Sound {
  constructor(base = '') { this.base = base; this.buf = {}; this.live = new Set(); this.muted = false; this.voiceOn = true; this.ready = null; }
  fetchBuf(ctx, url) { return fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => { const p = ctx.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); })); }
  graph(ctx) {
    const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .35; comp.connect(ctx.destination);
    const master = g(.84, comp), duck = g(1, master), G = { ctx, master, duck, drone: g(0, duck), pad: g(1, duck), fx: g(1, duck), voice: g(1, master), pads: [], rise: null };
    // हल्की गूँज
    const len = Math.floor(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, len, ctx.sampleRate); let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len; lp += (rnd() - lp) * (.55 - .45 * k); d[i] = lp * Math.pow(1 - k, 2.6); } }
    const rev = ctx.createConvolver(); rev.buffer = ir; const wet = g(.30, duck); rev.connect(wet); G.rev = rev; G.fx.connect(rev); G.pad.connect(rev); const vs = g(.10, rev); G.voice.connect(vs);
    return G;
  }
  pads(G, at = 0) {
    const { ctx } = G;
    PADS.forEach((ratios, i) => { const out = ctx.createGain(); out.gain.value = 0; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900 + i * 260; lp.Q.value = .3; lp.connect(out); out.connect(G.pad);
      const l = ctx.createOscillator(); l.frequency.value = .05 + .021 * i; l.start(at); // हर परत की एक ही धीमी लहर: फ़ोन पर कम काम
      ratios.forEach((r, k) => [-1, 1].forEach((s) => { const o = ctx.createOscillator(), a = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; o.type = k ? 'sine' : 'triangle'; o.frequency.value = SA * r; o.detune.value = s * (3.5 + i); a.gain.value = .092 / ratios.length / (1 + k * .7); const lg = ctx.createGain(); lg.gain.value = a.gain.value * .45 * s * (k % 2 ? -1 : 1); l.connect(lg); lg.connect(a.gain); o.connect(a); if (p) { p.pan.value = s * (.25 + .1 * i); a.connect(p); p.connect(lp); } else a.connect(lp); o.start(at); })); G.pads.push(out); });
    // चढ़ता हुआ स्वर, जो कहीं पहुँचता नहीं
    const out = ctx.createGain(); out.gain.value = 0; out.connect(G.pad); G.rise = out;
  }
  // पीढ़ियों वाला अंश: शेपर्ड स्वर
  riseVoices(G, when, dur) { const { ctx } = G, N = 7, n = 48; for (let k = 0; k < N; k++) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine'; const f0 = 55 * 2 ** k, fc = new Float32Array(n), gc = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1), q = (k + x * 1.6) / N; fc[i] = f0 * 2 ** (x * 1.6); gc[i] = Math.pow(Math.sin(Math.PI * Math.min(1, q)), 2) * .05; } o.frequency.setValueCurveAtTime(fc, when, dur); a.gain.setValueCurveAtTime(gc, when, dur); o.connect(a); a.connect(G.rise); o.start(when); o.stop(when + dur + .05); this.live.add(o); o.onended = () => this.live.delete(o); } }
  loop(G, when, n) { // तानपूरे का बिना जोड़ का चक्र
    const b = this.buf.tanpura; if (!b) return; const { ctx } = G; for (let i = 0; i < n; i++) { const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; const t = when + i * LOOP; a.gain.setValueAtTime(i ? 0 : 1, Math.max(0, t)); if (i) a.gain.linearRampToValueAtTime(1, t + XF); a.gain.setValueAtTime(1, t + LOOP); a.gain.linearRampToValueAtTime(0, t + LOOP + XF); s.connect(a); a.connect(G.drone); s.start(t); } }
  one(G, name, gain, when, rate = 1) { const b = this.buf[name]; if (!b) return; const s = G.ctx.createBufferSource(), a = G.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; a.gain.value = gain; s.connect(a); a.connect(G.fx); s.start(when); this.live.add(s); s.onended = () => this.live.delete(s); }
  say(G, seg, when, late = 0) { if (!this.voice) return; const s = G.ctx.createBufferSource(), a = G.ctx.createGain(); s.buffer = this.voice; const d = seg[1] - seg[0]; if (late > d - .15) return; s.connect(a); a.connect(G.voice); const pad = .04; a.gain.setValueAtTime(0, when); a.gain.linearRampToValueAtTime(1, when + .02); s.start(when, Math.max(0, seg[0] - pad + late), d + pad * 2 - late); this.live.add(s); s.onended = () => this.live.delete(s);
    G.duck.gain.cancelScheduledValues(when); G.duck.gain.setTargetAtTime(.33, when, .10); G.duck.gain.setTargetAtTime(1, when + d - late, .45); }

  // ---- पेज में ----
  // आवाज़ की फ़ाइल पहले से मँगा लेना, ताकि बटन छूते ही पहली पंक्ति सुनाई दे
  prefetch(url) { this.voiceUrl = url; if (!url || this.G) return this.loadVoice(url); if (this.pre?.url !== url) this.pre = { url, bytes: fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }) }; this.pre.bytes.catch(() => { if (this.pre?.url === url) this.pre = null; }); }
  // एक नन्हा मौन वीडियो साथ चलता है: फ़ोन की स्क्रीन बीच में नहीं सोती, और आईफ़ोन का साइलेंट बटन यात्रा की ध्वनि बंद नहीं करता
  session() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* पुराना ब्राउज़र */ } if (this.keep) return; try { const v = this.keep = document.createElement('video'); v.src = this.base + 'sound/still.mp4'; v.loop = true; v.playsInline = true; v.disableRemotePlayback = true; v.tabIndex = -1; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(v); v.play().catch(() => {}); } catch { /* इसके बिना भी यात्रा चलती है */ } }
  async start() {
    this.session(); if (this.G) { await this.G.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const ctx = new C({ latencyHint: 'playback' }); this.G = this.graph(ctx); this.G.master.gain.value = this.muted ? 0 : .84; this.pads(this.G, 0); ctx.resume();
    const first = (this.pre?.bytes || Promise.resolve()).catch(() => {}); // धीमे नेटवर्क पर सबसे पहले कथन की आवाज़ आए
    this.ready = first.then(() => Promise.all(FILES.map((f) => this.fetchBuf(ctx, `${this.base}sound/${f}.mp3`).then((b) => { this.buf[f] = b; if (f === 'tanpura') { this.loop(this.G, ctx.currentTime + .05, 60); } }).catch(() => {}))));
    if (this.voiceUrl) await this.loadVoice(this.voiceUrl);
  }
  async loadVoice(url) { this.voiceUrl = url; this.voice = null; this.failed = false; if (!this.G || !url) return; try { const pre = this.pre?.url === url ? this.pre.bytes : null; this.pre = null; const b = pre ? await pre.then((x) => new Promise((ok, no) => { const p = this.G.ctx.decodeAudioData(x, ok, no); if (p && p.catch) p.catch(no); })).catch(() => this.fetchBuf(this.G.ctx, url)) : await this.fetchBuf(this.G.ctx, url); if (this.voiceUrl === url) this.voice = b; } catch { if (this.voiceUrl === url) { this.failed = true; setTimeout(() => { if (this.voiceUrl === url && !this.voice) this.loadVoice(url); }, 5000); } /* आवाज़ न मिले तो पंक्तियाँ फिर भी चलती हैं */ } }
  setMuted(m) { this.muted = m; if (this.G) this.G.master.gain.setTargetAtTime(m ? 0 : .84, this.G.ctx.currentTime, .08); }
  hush() { for (const s of this.live) try { s.stop(); } catch { /* पहले ही रुक चुका */ } this.live.clear(); if (this.G) { const n = this.G.ctx.currentTime; this.G.duck.gain.cancelScheduledValues(n); this.G.duck.gain.setTargetAtTime(1, n, .1); } this.rising = false; }
  pause(p) { if (!this.G) return; p ? this.G.ctx.suspend() : this.G.ctx.resume(); if (this.keep) p ? this.keep.pause() : this.keep.play().catch(() => {}); }
  level(lv, film, t) { const G = this.G; if (!G) return; const n = G.ctx.currentTime; G.drone.gain.setTargetAtTime(lv.drone, n, .12); lv.pads.forEach((v, i) => { const o = G.pads[i]; if (!o) return; if (v > .001) { o.q = 0; if (!o.on) { o.on = 1; o.connect(G.pad); } } else if (o.on !== 0 && (o.q = (o.q || 0) + 1) > 20) { o.on = 0; o.disconnect(); } o.gain.setTargetAtTime(v, n, .25); }); // चुप परतें अलग कर दी जाती हैं: सस्ते फ़ोन पर ध्वनि न टूटे
    G.rise.gain.setTargetAtTime(lv.rise, n, lv.rise ? .4 : .02);
    if (lv.rise > 0 && !this.rising && film) { const P = film.beats.peedhi; this.rising = true; this.riseVoices(G, n + .02, Math.max(1, P.t1 - t + .2)); } if (!lv.rise) this.rising = false; }
  fire(c, late = 0) { const G = this.G; if (!G) return; const w = G.ctx.currentTime + .01; if (c.k === 'voice') { if (this.voiceOn) this.say(G, c.v, w, late); } else if (late < .4) this.one(G, c.k, c.v, w, c.rate || 1); }

  // ---- वीडियो के लिए: पूरी ध्वनि एक बार में ----
  async render(film, T, { sampleRate = 48000, voiceUrl, only } = {}) {
    const ctx = new OfflineAudioContext(2, Math.ceil(T * sampleRate), sampleRate); const G = this.graph(ctx); this.pads(G, 0);
    await Promise.all(FILES.map((f) => this.fetchBuf(ctx, `${this.base}sound/${f}.mp3`).then((b) => { this.buf[f] = b; }))); if (voiceUrl) this.voice = await this.fetchBuf(ctx, voiceUrl);
    this.loop(G, 0, Math.ceil(T / LOOP) + 1); const P = film.beats.peedhi; if (P.t0 < T) this.riseVoices(G, P.t0 + .5, P.t1 - P.t0);
    for (let t = 0; t < T; t += .1) { const lv = film.levels(t); G.drone.gain.setTargetAtTime(lv.drone, t, .12); lv.pads.forEach((v, i) => G.pads[i].gain.setTargetAtTime(v, t, .25)); G.rise.gain.setTargetAtTime(lv.rise, t, lv.rise ? .4 : .02); }
    if (only === 'voice') { G.drone.disconnect(); G.pad.disconnect(); G.fx.disconnect(); } if (only === 'music') G.voice.disconnect();
    for (const c of film.cues) if (c.t < T) { if (c.k === 'voice') this.say(G, c.v, c.t); else this.one(G, c.k, c.v, c.t, c.rate || 1); }
    return ctx.startRendering();
  }
}
