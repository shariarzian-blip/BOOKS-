// पर्दा: धरती से बेहद तक एक ही अटूट चाल। हर फ़्रेम केवल दी गई अवस्था (state) से बनता है,
// इसलिए वही समय दो तो वही चित्र मिलता है; इसी से वीडियो भी बनता है।
import * as SH from './shaders.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a, b, t) => a + (b - a) * t;

// पड़ावों के बीच पैमाने की छलाँग (लघुगणक में)। u: 1 धरती, 2 ब्रह्माण्ड, 3 महा ब्रह्माण्ड, 4 परम महा ब्रह्माण्ड, 5 मल्टीवर्स, 6 पीढ़ियाँ, 7 बेहद
const K = [0, 5.0, 5.4, 5.0, 2.45, 3.2, 3.2];
const cum = [0]; for (let i = 0; i < K.length; i++) cum.push(cum[i] + K[i]);
const logAt = (u) => { u = clamp(u, 0, K.length); const i = Math.min(Math.floor(u), K.length - 1); return cum[i] + K[i] * (u - i); };
const scaleOf = (j, u) => Math.exp(logAt(j + 1) - logAt(u));

function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(TAU * r());

// 3x3 (कॉलम-क्रम)
const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
const mul = (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
const app = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const tr = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export const geo = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

// ग्रह: कक्षा की दूरी दिखाने के लिए सिकोड़ी गई है; कोण आज की असली स्थिति का है (माध्य देशांतर)
const PLANETS = [
  ['mercury', .125, .0100, [.62, .58, .54], [.42, .40, .38], 0, 252.25, 4.09233445],
  ['venus', .185, .0165, [.98, .92, .78], [.86, .78, .62], .5, 181.98, 1.60213034],
  ['earth', .255, .0175, [.30, .48, .80], [.85, .92, 1.], 0, 100.46, .9856091],
  ['mars', .330, .0128, [.86, .46, .28], [.62, .32, .22], 0, 355.45, .52402068],
  ['jupiter', .500, .0480, [.93, .84, .72], [.70, .52, .40], 1.6, 34.40, .08308529],
  ['saturn', .650, .0400, [.95, .87, .70], [.78, .68, .52], 1.2, 49.94, .03344414],
  ['uranus', .800, .0270, [.66, .88, .92], [.56, .80, .88], .3, 313.23, .01172834],
  ['neptune', .930, .0262, [.32, .48, .95], [.22, .34, .82], .6, 304.88, .00598103],
];

// बापूजी के मल्टीवर्स चित्र के रंग, उसी क्रम में, काले पर्दे के लिए उजले किए हुए
const AKHAJ = [23.95, 72.39]; // बापूजी का गाँव
const CHART = [[1, .86, .25], [.36, .46, .95], [.35, .82, .42], [.72, .50, .36], [.80, .42, .86], [.36, .66, 1], [1, .42, .40], [.30, .62, .70]];

// बड़ा गोला पर्दे पर कहाँ और कितना बड़ा रहे: ऊपर नाम (space.top) और नीचे कथन (space.bottom) की जगह छोड़कर
export function place(w, h, space) {
  const portrait = w < h; let Rp = portrait ? Math.min(.445 * w, .285 * h) : Math.min(.33 * h, .205 * w), y = h * (portrait ? .445 : .435);
  if (space) { const a = space.top, b = h - space.bottom; Rp = Math.min(Rp, Math.max(60, (b - a) / 2.2)); y = clamp(y, a + 1.1 * Rp, Math.max(a + 1.1 * Rp, b - 1.1 * Rp)); }
  return { portrait, Rp, y };
}

export async function createStage(canvas, { quality = 'high', days = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5, base = '', after = null } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  const low = quality === 'low';
  const progs = {};
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  function program(name, vs, fs) {
    const p = gl.createProgram(), a = compile(gl.VERTEX_SHADER, vs), b = compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + (gl.getProgramInfoLog(p) || ''));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i); u[f.name] = [gl.getUniformLocation(p, f.name), f.type]; }
    progs[name] = { p, u };
  }
  for (const [n, v, f] of [['back', SH.FULL_VS, SH.BACK_FS], ['pts', SH.PTS_VS, SH.PTS_FS], ['glow', SH.GLOW_VS, SH.GLOW_FS], ['ball', SH.GLOW_VS, SH.BALL_FS], ['earth', SH.FULL_VS, SH.EARTH_FS],
    ['galtex', SH.FULL_VS, SH.GALTEX_FS], ['disc', SH.DISC_VS, SH.DISC_FS], ['chalk', SH.CHALK_VS, SH.CHALK_FS], ['bub', SH.BUB_VS, SH.BUB_FS], ['veil', SH.FULL_VS, SH.VEIL_FS], ['dust', SH.DUST_VS, SH.DUST_FS], ['soul', SH.SOUL_VS, SH.SOUL_FS]]) program(n, v, f);

  let cur = null;
  function use(name, vals) {
    const P = progs[name]; if (cur !== P) { gl.useProgram(P.p); cur = P; }
    for (const k in vals) {
      const e = P.u[k]; if (!e) continue; const [loc, t] = e, v = vals[k];
      if (t === gl.FLOAT) gl.uniform1f(loc, v); else if (t === gl.FLOAT_VEC2) gl.uniform2f(loc, v[0], v[1]); else if (t === gl.FLOAT_VEC3) gl.uniform3f(loc, v[0], v[1], v[2]);
      else if (t === gl.FLOAT_VEC4) gl.uniform4f(loc, v[0], v[1], v[2], v[3]); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, v); else gl.uniform1i(loc, v);
    }
  }
  function vao(...attrs) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    attrs.forEach(([data, size], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0); });
    gl.bindVertexArray(null); return v;
  }
  const empty = gl.createVertexArray();
  const blend = (m) => { if (m === 'none') gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, m === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); } };

  // ---- तारे (आकाशगंगा के भीतर से) ----
  const skyN = low ? 4200 : 8200; { const r = rng(7); const P = new Float32Array(skyN * 3), C = new Float32Array(skyN * 4);
    for (let i = 0; i < skyN; i++) { const band = i > skyN * .34; let z = r() * 2 - 1; const a = r() * TAU; if (band) z = clamp(gauss(r) * (.085 + .10 * Math.pow(.5 + .5 * Math.cos(a - 1.2), 2)), -1, 1);
      const q = Math.sqrt(1 - z * z), w = r(), v = [q * Math.cos(a), z, q * Math.sin(a)], m = app(mul(rz(.95), rx(.5)), v); P.set(m, i * 3); const g = band ? .55 : 1; C.set([(.80 + .2 * w) * g, (.87 + .1 * w) * g, 1 * g, r() * (band ? .93 : 1)], i * 4); }
    var sky = vao([P, 3], [C, 4]); }

  // ---- आकाशगंगा के सूर्य ----
  const galN = low ? 34000 : 72000; let youG; { const r = rng(21); const P = new Float32Array(galN * 3), C = new Float32Array(galN * 4);
    const armA = (rad, k) => k * Math.PI - .15 - Math.log(rad + .03) * 3.55;
    for (let i = 0; i < galN; i++) {
      const kind = r(); let x, y, z, c, s = r();
      if (kind < .17) { const q = Math.pow(r(), 1.7) * .17, a = r() * TAU, el = (r() - .5) * Math.PI; x = q * Math.cos(a) * Math.cos(el) * 1.25; z = q * Math.sin(a) * Math.cos(el); y = q * Math.sin(el) * .62; c = [1, .97, .93]; }
      else {
        const rad = clamp(-Math.log(1 - r() * .955) / 3.0, .03, 1.03); let a;
        if (kind < .74) a = armA(rad, r() < .5 ? 0 : 1) + gauss(r) * (.11 + .10 / (rad + .25)); else a = r() * TAU;
        x = rad * Math.cos(a) + gauss(r) * .012; z = rad * Math.sin(a) + gauss(r) * .012; y = gauss(r) * (.010 + .012 * Math.exp(-rad * 4));
        const h = r(); c = kind < .74 ? (h < .06 ? [1, .55, .66] : h < .62 ? [.66, .78, 1] : [.92, .95, 1]) : [.86, .88, .96]; s = s * (kind < .74 ? 1 : .8);
      }
      P.set([x, y, z], i * 3); C.set([...c, s], i * 4);
    }
    const yr = .54, ya = armA(yr, 1) + .16; youG = [yr * Math.cos(ya), 0, yr * Math.sin(ya)];
    var gal = vao([P, 3], [C, 4]); }

  // ---- यूनिवर्स: आकाशगंगाओं का जाल ----
  const webN = low ? 42000 : 96000; let youW; { const r = rng(99); const nodes = [];
    let guard = 0; const ball = () => { const l = Math.cbrt(r()), z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [l * q * Math.cos(a), l * z, l * q * Math.sin(a)]; };
    while (nodes.length < 430 && guard++ < 60000) { const p = ball(); if (nodes.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > .118)) nodes.push(p); }
    const edges = [], seen = new Set(); nodes.forEach((p, i) => { nodes.map((q, k) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), k]).sort((a, b) => a[0] - b[0]).slice(1, 5).forEach(([d, k], n) => { const id = Math.min(i, k) + '_' + Math.max(i, k); if (n > 1 + r() * 2.4 || seen.has(id)) return; seen.add(id); edges.push([i, k, d, (r() - .5) * .42, (r() - .5) * .42, (r() - .5) * .42, .35 + r() * r() * 1.8]); }); });
    const cumE = []; let te = 0; edges.forEach((e) => { te += e[2] * e[6]; cumE.push(te); }); const cumN = []; let tn = 0; nodes.forEach(() => { tn += .12 + Math.pow(r(), 5) * 3; cumN.push(tn); });
    const pick = (cu, tot) => { const t = r() * tot; let lo = 0, hi = cu.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cu[m] < t) lo = m + 1; else hi = m; } return lo; };
    const P = new Float32Array(webN * 3), C = new Float32Array(webN * 4);
    for (let i = 0; i < webN; i++) {
      const kind = r(); let p, c, sd = r();
      if (kind < .15) { const n = nodes[pick(cumN, tn)], s = .006 + .020 * r() * r(); p = [n[0] + gauss(r) * s, n[1] + gauss(r) * s, n[2] + gauss(r) * s]; c = [.95, .93, 1]; }
      else if (kind < .93) { const e = edges[pick(cumE, te)], a = nodes[e[0]], b = nodes[e[1]]; const t = r(), bow = Math.sin(t * Math.PI) * e[2], s = .0035 + .013 * r() * r();
        p = [0, 1, 2].map((k) => lerp(a[k], b[k], t) + bow * e[3 + k] + gauss(r) * s); const m = Math.abs(t - .5) * 2; c = [lerp(.50, .86, m * m), lerp(.55, .86, m * m), 1]; }
      else { p = ball(); c = [.42, .40, .82]; }
      P.set(p, i * 3); C.set([...c, sd], i * 4);
    }
    youW = nodes.slice().sort((a, b) => Math.hypot(a[0] - .42, a[1] + .22, a[2] - .3) - Math.hypot(b[0] - .42, b[1] + .22, b[2] - .3))[0];
    var web = vao([P, 3], [C, 4]); }

  // ---- मल्टीवर्स: सत्रह परतें ----
  const RINGS = 17; const ringR = (k) => .150 + k * .0500; let bubN = 0; { const r = rng(5), P = [], C = [];
    for (let k = 1; k <= RINGS; k++) { const n = 4 + Math.round(k * .82), c = k === 1 ? [.92, .94, 1] : CHART[(k - 2) % 8], o = r() * TAU; for (let i = 0; i < n; i++) { P.push(ringR(k), o + i / n * TAU + (r() - .5) * .12, .0165 + .00125 * k, r()); C.push(...c, k - 1); bubN++; } }
    var bub = vao([new Float32Array(P), 4], [new Float32Array(C), 4]); }

  // ---- चॉक की पट्टी, धूल, सामूहिक रोशनियाँ ----
  const SEG = 420; { const T = new Float32Array((SEG + 1) * 4); for (let i = 0; i <= SEG; i++) T.set([i / SEG, -1, i / SEG, 1], i * 4); var ribbon = vao([T, 2]); }
  const dustN = low ? 1100 : 2000; { const r = rng(31), D = new Float32Array(dustN * 4); for (let i = 0; i < dustN; i++) D.set([r(), r(), r(), r()], i * 4); var dust = vao([D, 4]); }
  let souls = null, soulN = 0;

  // ---- चकती एक बार बनाओ ----
  const TS = low ? 640 : 1024; const galTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, galTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TS, TS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  { const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, galTex, 0); gl.viewport(0, 0, TS, TS); blend('none');
    gl.bindVertexArray(empty); use('galtex', { uRes: [TS, TS] }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, galTex); gl.generateMipmap(gl.TEXTURE_2D); }

  // ---- धरती की तस्वीरें: पहले छोटी, फिर बड़ी ----
  const tex = {}; const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  for (const n of ['day', 'lights', 'clouds']) { tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); }
  let earthReady = 0;
  async function load(n, file) {
    const res = await fetch(base + 'img/' + file); if (!res.ok) throw new Error(file); const blob = await res.blob(); let im;
    try { im = await createImageBitmap(blob); } catch { im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(blob); }); }
    gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    if (n === 'lights' && !soulN) seedSouls(im);
  }
  function seedSouls(im) { // जहाँ सचमुच बस्तियाँ हैं, वहीं रोशनियाँ जलेंगी
    const w = 720, h = 360, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, r = rng(77), out = []; let tries = 0;
    while (out.length < 1500 * 4 && tries++ < 400000) { const px = (r() * w) | 0, py = (Math.acos(1 - 2 * r()) / Math.PI * h) | 0, v = d[(py * w + px) * 4] / 255; if (r() < v * 1.6) out.push(...geo(90 - (py + r()) / h * 180, (px + r()) / w * 360 - 180), r()); }
    soulN = out.length / 4; souls = vao([new Float32Array(out), 4]);
  }
  const textures = (async () => {
    const get = (n, f, k = 1) => load(n, f).catch(() => k < 5 && new Promise((r) => setTimeout(r, 1500 * k)).then(() => get(n, f, k + 1))); const more = [get('lights', 'lights2k.webp'), get('clouds', 'clouds1k.webp')]; await get('day', 'day2k.webp'); earthReady = 1; await Promise.all(more);
    if (!low) { await after; await Promise.all([load('day', 'day4k.webp'), load('lights', 'lights4k.webp'), load('clouds', 'clouds2k.webp')]).catch(() => {}); }
  })();

  // ---- नाप ----
  let W = 1, H = 1, dpr = 1, asp = 1, Rpx = 100, cp = [0, 0], V = 1; const D = 3.6, F = 1 / Math.tan(19 * RAD); let shift = [0, 0], portrait = true;
  function resize(w, h, ratio, space) {
    dpr = ratio; W = Math.round(w * ratio); H = Math.round(h * ratio); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    asp = W / H; const q = place(w, h, space); portrait = q.portrait; Rpx = q.Rp * W / w; cp = [W * .5, H - q.y * H / h];
    V = Rpx / (F / D * H * .5); shift = [cp[0] / W * 2 - 1, cp[1] / H * 2 - 1];
  }
  const project = (C) => { const x = C[0] * V, y = C[1] * V, z = D - C[2] * V; return [(x * F / asp / z + shift[0]) * .5 * W + .5 * W, (y * F / z + shift[1]) * .5 * H + .5 * H, D / z, z]; };

  const planetAt = (i) => { const p = PLANETS[i], L = (p[6] + p[7] * days) * RAD; return [p[1] * Math.cos(L), 0, -p[1] * Math.sin(L)]; };

  // “हर सूर्य, एक ब्रह्माण्ड”: पास के कुछ तारे, जिनके चारों ओर छोटे चॉक के गोले बनते हैं
  const SUNS = (() => { const r = rng(12), o = []; let g = 0; while (o.length < 15 && g++ < 900) { const a = r() * TAU, q = .010 + .046 * Math.sqrt(r()), v = [Math.cos(a) * q, (r() - .5) * .02, Math.sin(a) * q]; if (o.every((w) => Math.hypot(w[0] - v[0], w[2] - v[2]) > .0115)) o.push([...v, r()]); } return o; })();
  // और भी मल्टीवर्स, चारों ओर: कोई किसी से टकराए नहीं
  const MANY = (() => { const r = rng(31), o = []; let g = 0; while (o.length < 90 && g++ < 6000) { const q = 1.32 + 6.2 * Math.pow(r(), .8), a = r() * TAU, k = .11 + .44 * Math.pow(r(), 1.7); if (q - k < 1.16) continue; const x = Math.cos(a) * q, y = Math.sin(a) * q; if (o.every((p) => Math.hypot(p[0] - x, p[1] - y) > p[2] + k + .10)) o.push([x, y, k]); } return o.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); })();
  let info = {};
  function draw(s) {
    const t = s.t || 0, u = s.u ?? 0; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); cur = null;
    const you = s.you || { lat: 23.03, lon: 72.58 };
    // झुकाव और धीमा घूमना
    const R1 = mul(rx(lerp(34, 40, smooth(1.4, 2.2, u)) * RAD), ry(.35 + t * .004)), R2 = mul(rz(-.16), mul(rx(lerp(30, 57, smooth(2.35, 3.0, u)) * RAD), ry(1.05 + t * .0065))), R3 = mul(rx(.22), ry(t * .018 + .4)), R4 = mul(rx(lerp(66, 54, smooth(4.2, 5.2, u)) * RAD), ry(0));
    const S = [0, 1, 2, 3, 4].map((j) => scaleOf(j, u)); const Y = [null, planetAt(2), youG, youW, [0, 0, 0]], R = [null, R1, R2, R3, R4];
    // केंद्र: आगे वाला पड़ाव जहाँ खुलता है, पिछला वहीं बिंदु बनकर टिका रहता है
    const j = clamp(Math.floor(u), 1, 4), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
    if (u > 1) { const e = smoother((u - j - .10) / .86), y = app(R[j], Y[j]); if (u < 5) { C[j - 1] = y.map((v) => v * e); C[j] = C[j - 1].map((v, k) => v - S[j] * y[k]); } else { C[4] = [0, 0, 0]; C[3] = [0, 0, 0]; }
      const top = u < 5 ? j - 1 : 4; for (let k = top - 1; k >= 0; k--) { const yy = app(R[k + 1], Y[k + 1]); C[k] = C[k + 1].map((v, q) => v + S[k + 1] * yy[q]); } }
    const gone = s.veil && (s.veil.white >= 1 || s.veil.irisOn >= 1);

    // पंक्ति का घेरा (CSS पिक्सेल: केंद्र, आधी चौड़ाई, आधी ऊँचाई): चॉक की रेखाएँ यहाँ से हट जाती हैं
    const gp = s.gap && s.gap.a > 0 ? s.gap : null, gap = { uGap: gp ? [gp.x * dpr, H - gp.y * dpr, gp.w * dpr, gp.h * dpr] : [0, 0, 1, 1], uGapA: gp ? gp.a : 0, uGapLum: gp ? gp.lum || 0 : 0 }; use('chalk', gap); use('veil', gap);

    // ---- पृष्ठभूमि ----
    gl.bindVertexArray(empty); blend('none'); use('back', { uRes: [W, H], uBoard: s.board || 0, uT: t, uDpr: dpr }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const P = { uV: V, uD: D, uF: F, uAsp: asp, uDpr: dpr, uShift: shift, uBreath: 1, uHue: 0, uHueMix: 0, uMax: 9, uT: t, uTwk: 0, uSize: 1 };
    if (!gone || s.earthAlpha > 0) {
      const skyA = (1 - smooth(2.35, 2.95, u)) * (s.sky ?? 1);
      if (skyA > .003) { blend('add'); gl.bindVertexArray(sky); use('pts', { ...P, uR: mul(rx(.3), ry(t * .0025 + u * .05)), uS: 7, uC: [0, 0, 0], uGain: .62 * skyA, uSize: 1.05, uTwk: .35, uMax: 4 }); gl.drawArrays(gl.POINTS, 0, skyN); }
    }
    if (!gone) {
      const dim = s.dim || 0, g = 1 - .80 * dim;
      // ---- यूनिवर्स का जाल ----
      if (u > 3.02 && u < 6) { const b = s.breath || { r: 1, hue: 0, mix: 0, flash: 0 }; const a = smooth(3.05, 3.6, u) * (1 - smooth(5.02, 5.2, u)) * g; const near = clamp(1 / Math.pow(S[3], .20), .2, 1.6);
        const small = clamp(Rpx / dpr / 165, .42, 1); blend('add'); gl.bindVertexArray(web); use('pts', { ...P, uR: R3, uS: S[3], uC: C[3], uGain: lerp(small * small, 1, smooth(1.5, 6, S[3])) * (1 - .42 * (b.mix || 0)) * (.40 + 1.5 * (1 - near) + (b.flash || 0) * .5) * a * lerp(.16, 1, smooth(.06, .6, S[3])), uSize: lerp(.7, .92, smooth(.1, .6, S[3])) * lerp(1, 1.9, smooth(1.5, 14, S[3])), uBreath: b.r, uHue: b.hue, uHueMix: b.mix, uMax: 11 }); gl.drawArrays(gl.POINTS, 0, webN);
        const c = project(C[3]); if (S[3] < 3) { use('glow', { uPos: [c[0], c[1]], uRes: [W, H], uR: Rpx * 1.25 * S[3] * Math.max(.25, b.r), uCol: b.mix > 0 ? hue(b.hue) : [.42, .46, .95], uGain: .20 * a * (1 + 2.2 * (b.flash || 0)), uCore: 0.001 }); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      // ---- आकाशगंगा ----
      if (u > 2.02 && u < 4.4) { const a = smooth(2.02, 2.3, u) * (1 - smooth(3.75, 4.2, u)) * g, k = S[2]; const far = smooth(26, 2.2, k);
        blend('add'); if (far > .01 && k > .012) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, galTex); gl.bindVertexArray(empty); use('disc', { uR: R2, uS: k, uV: V, uD: D, uF: F, uAsp: asp, uExt: 1.12, uC: C[2], uShift: shift, uTex: 0, uGain: lerp(.62, .92, smooth(5, 1.2, k)) * a * far }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.bindVertexArray(gal); use('pts', { ...P, uR: R2, uS: k, uC: C[2], uGain: lerp(1.0, .30, smooth(9, 1.1, k)) * a * (k < .3 ? lerp(.25, 1, smooth(.01, .3, k)) : 1), uSize: lerp(1.35, .95, far), uMax: 10 }); gl.drawArrays(gl.POINTS, 0, galN);
        if (k < .06) { const c = project(C[2]); use('glow', { uPos: [c[0], c[1]], uRes: [W, H], uR: 9 * dpr, uCol: [1, 1, 1], uGain: a * smooth(.06, .02, k) * (s.breath ? s.breath.r : 1), uCore: .2 }); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      if (s.suns > 0 && u > 2.05 && u < 3.2) { blend('add'); const fade = (1 - smooth(2.62, 2.9, u)) * smooth(2.08, 2.3, u);
        SUNS.forEach((v, i) => { const w = app(R2, [Y[2][0] + v[0], v[1], Y[2][2] + v[2]]), c = project(C[2].map((k, n) => k + w[n] * S[2])); if (c[3] < .4) return; const on = smoother(s.suns * (SUNS.length + 5) - i > 0 ? (s.suns * (SUNS.length + 5) - i) / 5 : 0), sz = (1 + v[3] * .8) * c[2];
          gl.bindVertexArray(empty); use('glow', { uPos: [c[0], c[1]], uRes: [W, H], uR: 15 * dpr * sz, uCol: [lerp(.82, 1, v[3]), lerp(.9, .97, v[3]), 1], uGain: fade * .95, uCore: .15 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (on > 0) { gl.bindVertexArray(ribbon); use('chalk', { uRes: [W, H], uMode: 0, uCp: [c[0], c[1]], uRp: 13.5 * dpr * sz * (portrait ? 1 : 1.25), uW: 2.1 * dpr, uDraw: on, uSeed: i * .31, uCol: [.95, .97, 1], uAlpha: fade * .92, uDpr: dpr, uWob: 1.6 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } }); }
      // ---- सौर मंडल: बापूजी की भाषा में एक ब्रह्माण्ड ----
      if (u > 1.04 && u < 3.3) { const a = smooth(1.04, 1.5, u) * (1 - smooth(2.5, 2.9, u)), k = S[1], c = project(C[1]);
        blend('add'); gl.bindVertexArray(ribbon);
        PLANETS.forEach((p, i) => { const vis = a * lerp(.62, .95, dim) * smooth(.012, .09, k) * smooth(60, 7, k * p[1]); if (vis > .004) { use('chalk', { uRes: [W, H], uMode: 1, uOrb: p[1], uR: R1, uS: k, uC: C[1], uV: V, uD: D, uF: F, uAsp: asp, uShift: shift, uRp: Rpx, uW: 2.3 * dpr, uDraw: 1, uSeed: i * .37 + .1, uCol: [.86, .90, .95], uAlpha: vis * .62, uDpr: dpr, uWob: 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } });
        const rs = Math.max(Rpx * .058 * k * c[2], 1.2 * dpr); gl.bindVertexArray(empty);
        use('glow', { uPos: [c[0], c[1]], uRes: [W, H], uR: Math.min(rs * 9, W * 3), uCol: [1, .985, .96], uGain: a * lerp(1, .30, dim) * (k < .05 ? .5 : 1), uCore: .115 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        blend('over'); PLANETS.forEach((p, i) => { if (i === 2) return; const w = app(R1, planetAt(i)), q = project(C[1].map((v, n) => v + w[n] * k)), pr = p[2] * k * Rpx * q[2] * 1.05; if (q[3] < .1 || pr < .5 || pr > H * 3) return; const ring = p[0] === 'saturn' ? 1 : 0, r = Math.max(pr, 1.1 * dpr) * (ring ? 2.35 : 1.08);
          use('ball', { uPos: [q[0], q[1]], uRes: [W, H], uR: r, uCol: p[3], uCol2: p[4], uBand: p[5], uSeed: i * 3.1, uSun: norm(w.map((v) => -v)), uAlpha: a * lerp(1, .55, dim) * smooth(.4, 1.6, pr), uRing: ring, uPx: pr }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); }
      // ---- मल्टीवर्स ----
      if (u > 4.02 && u < 6.4) { const show = s.rings17 ?? 0, a = (1 - smooth(5.03, 5.24, u)); const k = S[4];
        if (show > 0 && a > .003) { blend('add'); gl.bindVertexArray(ribbon);
          for (let n = 1; n <= RINGS; n++) { const on = smooth(0, 1, show - n + 1); if (on <= 0) continue; const c = n === 1 ? [.92, .94, 1] : CHART[(n - 2) % 8]; use('chalk', { uRes: [W, H], uMode: 1, uOrb: ringR(n), uR: R4, uS: k, uC: C[4], uV: V, uD: D, uF: F, uAsp: asp, uShift: shift, uRp: Rpx, uW: 1.9 * dpr, uDraw: on, uSeed: n * .29, uCol: c.map((v) => lerp(v, 1, .35)), uAlpha: .46 * a * lerp(1, .8, dim), uDpr: dpr, uWob: 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); }
          blend('over'); gl.bindVertexArray(bub); use('bub', { uR: R4, uS: k, uV: V, uD: D, uF: F, uAsp: asp, uT: t, uShow: show, uRpx: Rpx, uAlpha: a * lerp(1, .62, dim), uC: C[4], uShift: shift }); gl.drawArrays(gl.POINTS, 0, bubN); } }
    }

    // ---- धरती ----
    const E = s.earth || {}; const ea = s.earthAlpha ?? (1 - smooth(3.0, 3.3, u)); let ec = [cp[0], cp[1]], er = 0, M = null;
    if (ea > .002) {
      const fit = Rpx * .84; let e0; const h = E.hero ?? (1 - smoother(clamp(u, 0, 1)));
      const hr = (portrait ? Math.max(.86 * W, .40 * H) : Math.max(.60 * W, .95 * H)) * (E.zoom || 1), hc = [W * .5, Math.min((portrait ? .455 : .385) * H, s.heroTop ? H - s.heroTop * dpr : 1e9) - hr];
      e0 = [lerp(cp[0], hc[0], h), lerp(cp[1], hc[1], h) + (s.raise || 0) * H]; er = Math.exp(lerp(Math.log(fit), Math.log(hr), h));
      if (u > 1) { const q = project(C[0]); e0 = [q[0], q[1]]; er = Math.max(fit * S[0] * q[2] * Math.pow(PLANETS[2][2] * Math.exp(K[1]) / .84, smooth(1.08, 1.95, u)), 1.3 * dpr); }
      ec = e0; const bk = E.boy ? E.boy.turn : 0, turn = (((AKHAJ[1] - you.lon) % 360) + 540) % 360 - 180; const la = (E.lat ?? lerp(you.lat, AKHAJ[0], bk)) * RAD, lo = (E.lon ?? you.lon + turn * bk) * RAD; // देखने वाले की जगह सामने; बालक की बात पर आखज गाँव सामने
      const up = E.tiltUp ?? lerp(.10, portrait ? .62 : lerp(.62, 1.02, bk), h); const G = mul(rx(-up), mul(rx(la * lerp(1, .55, h)), ry(-lo - t * .0016 * (E.spin ?? 1)))); M = tr(G);
      const sun = norm(E.sun || (u > 1.1 ? app(R1, planetAt(2)).map((v) => -v) : [-.72, .30, .10])); const mixS = smooth(1.05, 1.7, u); const sv = norm((E.sun || [-.80, .34, .16]).map((v, i) => lerp(v, sun[i], mixS)));
      if (er > 9 * dpr) { ['day', 'lights', 'clouds'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); }); blend('over'); gl.bindVertexArray(empty);
        gl.enable(gl.SCISSOR_TEST); const m = er * 1.42; const x0 = clamp(Math.floor(ec[0] - m), 0, W), y0 = clamp(Math.floor(ec[1] - m), 0, H); gl.scissor(x0, y0, Math.max(0, clamp(Math.ceil(ec[0] + m), 0, W) - x0), Math.max(0, clamp(Math.ceil(ec[1] + m), 0, H) - y0));
        use('earth', { uRes: [W, H], uDay: 0, uLights: 1, uClouds: 2, uC: ec, uRad: er, uAlpha: ea, uT: t, uReady: earthReady, uNight: E.night || 0, uDpr: dpr, uM: M, uSun: sv, uYou: geo(you.lat, you.lon), uWave: E.wave || 0, uWaveAmp: E.waveAmp || 0, uLift: E.lift || 0 }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
        if (E.souls > 0 && soulN) { blend('add'); gl.bindVertexArray(souls); use('soul', { uMi: G, uC: ec, uRes: [W, H], uRad: er, uWave: E.soulWave || 0, uDpr: dpr, uAlpha: E.souls * ea, uT: t, uYou: geo(you.lat, you.lon) }); gl.drawArrays(gl.POINTS, 0, soulN); }
      } else { blend('over'); gl.bindVertexArray(empty); use('ball', { uPos: ec, uRes: [W, H], uR: Math.max(er, 1.3 * dpr) * 1.08, uCol: PLANETS[2][3], uCol2: PLANETS[2][4], uBand: 0, uSeed: 2, uSun: sv, uAlpha: ea, uRing: 0, uPx: Math.max(er, 1.3 * dpr) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (E.boy && E.boy.a > 0) { const b = app(G, geo(AKHAJ[0], AKHAJ[1])); if (b[2] > .1) { blend('add'); gl.bindVertexArray(empty); use('glow', { uPos: [ec[0] + b[0] * er, ec[1] + b[1] * er], uRes: [W, H], uR: 30 * dpr, uCol: [1, 1, 1], uGain: E.boy.a, uCore: .15 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      var youN = app(G, geo(you.lat, you.lon));
    }

    // ---- चॉक के गोले: हर हद एक गोला ----
    const circ = []; if (!gone && s.circles) { blend('add'); gl.bindVertexArray(ribbon);
      for (const q of s.circles) { const c = q.j === 0 ? [ec[0], ec[1], 1] : project(C[q.j]); const raw = (q.j === 0 ? er * 1.13 : Rpx * 1.075 * S[q.j]) * (q.m || 1); const min = (q.m || 1) > 1 || q.j === 4 ? 0 : 11 * dpr; const r = Math.max(raw, min); if (r > Math.hypot(W, H) * 1.2) continue;
        const old = (q.j === 4 ? 1 : 1 - smooth(q.j + 2.15 - (q.j === 3 ? .1 : 0), q.j + 2.6 - (q.j === 3 ? .4 : 0), u)) * ((q.m || 1) > 1 ? smooth(14 * dpr, 60 * dpr, r) : 1), a = q.a * old; circ[q.j] = { x: c[0], y: c[1], r, a }; if (a <= .003 || q.d <= 0) continue; const wide = lerp(2.0, 4.3, smooth(12 * dpr, 90 * dpr, r)) * dpr * (portrait ? 1 : 1.15);
        use('chalk', { uRes: [W, H], uMode: 0, uCp: [c[0], c[1]], uRp: r, uW: wide, uDraw: q.d, uSeed: .13 + q.j * .41 + ((q.m || 1) - 1) * 1.7, uCol: [.95, .97, 1], uAlpha: a, uDpr: dpr, uWob: smooth(10 * dpr, 60 * dpr, r) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } }
    if (s.many > 0) { blend('add'); gl.bindVertexArray(ribbon); const r0 = Rpx * 1.075 * S[4]; MANY.forEach(([x, y, k], n) => { const px = cp[0] + x * r0, py = cp[1] + y * r0, r = k * r0; if (px < -r || px > W + r || py < -r || py > H + r) return; const d = smooth(n * .006, n * .006 + .5, s.many), a = Math.min(1, s.many * 1.4); if (d <= 0) return;
        use('chalk', { uRes: [W, H], uMode: 0, uCp: [px, py], uRp: r, uW: lerp(1.6, 2.8, k / .55) * dpr, uDraw: d, uSeed: n * .29, uCol: [.95, .97, 1], uAlpha: a * lerp(.42, .85, k / .55), uDpr: dpr, uWob: 1 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
        if (r > 9 * dpr) for (const [q, m] of [[.62, 0], [.34, 3]]) { use('chalk', { uRes: [W, H], uMode: 0, uCp: [px, py], uRp: r * q, uW: 1.3 * dpr, uDraw: d, uSeed: n * .41 + q, uCol: CHART[(n + m) % 8].map((c) => lerp(c, 1, .25)), uAlpha: a * .42, uDpr: dpr, uWob: 1 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } }); }
    if (s.dust && s.dust.a > 0) { blend('add'); gl.bindVertexArray(dust); use('dust', { uRes: [W, H], uCp: ec, uRp: er * 1.13, uTd: s.dust.t, uDrawT: s.dust.draw, uDpr: dpr, uAlpha: s.dust.a, uScale: s.dust.scale || 1 }); gl.drawArrays(gl.POINTS, 0, dustN); }

    // ---- पीढ़ियाँ, बेहद, बिंदु ----
    const v = s.veil; if (v && (v.rings > 0 || v.white > 0 || v.irisOn > 0 || v.dot > 0)) { blend('over'); gl.bindVertexArray(empty); const dc = v.at || [cp[0], cp[1] + (s.raise || 0) * H];
      use('veil', { uRes: [W, H], uCp: dc, uRp: Rpx, uA: v.A || 11.7, uRm: 1.075 * S[4], uShow: v.show || 0, uRings: v.rings || 0, uWhite: v.white || 0, uIris: v.iris || 0, uIrisOn: v.irisOn || 0, uDot: v.dot || 0, uPulse: v.pulse || 0, uT: t, uDpr: dpr, uHalo: v.halo ?? 1 }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindVertexArray(null);
    // किसी दूरी पर पृष्ठभूमि कितनी उजली है: उसी से अक्षर काले या सफ़ेद होते हैं
    const lum = (rt) => { let b = 0; if (v) { if (v.rings > 0) { const n = Math.floor(Math.max(0, Math.log(rt / Math.max(1e-5, 1.075 * S[4])) * (v.A || 11.7))); b = Math.pow(clamp((n + 1) / 21), 1.5) * smooth(n + .05, n + .95, v.show || 0) * v.rings; } b = Math.max(b, v.white || 0); if (v.irisOn > 0) b = v.iris > rt ? 1 : 0; } return b; };
    const far = gp ? Math.hypot(gp.w * dpr, (gp.y + gp.h) * dpr - (H - cp[1])) / Rpx : portrait ? 2.02 : 1.7, bg = lum(Math.max(.6, far)), top = lum(Math.hypot(W * .5 - 70 * dpr, H - cp[1] - 38 * dpr) / Rpx);
    const css = (x, y) => [x / dpr, (H - y) / dpr];
    const yp = youN ? [ec[0] + youN[0] * er, ec[1] + youN[1] * er, youN[2]] : [ec[0], ec[1], 1];
    const deep = u > 1.25; const c0 = u >= 2 ? project(C[Math.min(Math.floor(u), 4) - 1]) : null;
    info = { bg, top, u, rm: 1.075 * S[4] * Rpx / dpr, you: [...css(...(deep && !E.fixed ? (u < 2 ? ec : u < 5 ? project(C[0]) : cp) : yp)), yp[2]], mark: c0 ? css(c0[0], c0[1]) : null, centre: css(cp[0], cp[1]), Rp: Rpx / dpr, circles: circ.map((c) => c && { p: css(c.x, c.y), r: c.r / dpr, a: c.a }), youGl: yp, portrait };
    return info;
  }
  const hue = (h) => [0, .33, .67].map((o) => .5 + .5 * Math.cos(TAU * (h + o)));
  return { gl, draw, resize, textures, get info() { return info; }, get size() { return { W, H, dpr, Rpx, cp, portrait }; }, lost: () => gl.isContextLost() };
}
