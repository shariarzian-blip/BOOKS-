// साझा औज़ार: समय-वक्र, अक्षर, पृष्ठभूमि, आकृतियाँ।
const W = 1920, H = 1080;
const C = {
  bg: '#0A0B14', ink: '#F1ECDD', gold: '#E3B552', mute: '#A9A492', dim: '#5E6070',
  red: '#E07A5F', green: '#8CC7A1', blue: '#7FA7D9', line: 'rgba(241,236,221,.18)'
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eo = k => 1 - Math.pow(1 - k, 3);
// t के दौरान [a,b] खिड़की में 0→1
const seg = (t, a, b) => clamp((t - a) / (b - a));
// अंश की अवधि के अनुपात में समय: at(D, .3) = 30% पर
const at = (D, f) => D * f;
// दोहराने योग्य छद्म-यादृच्छिक संख्या
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

const SEG = new Intl.Segmenter('hi', { granularity: 'grapheme' });
const graphemes = s => [...SEG.segment(s)].map(g => g.segment);

function font(size, weight = 400, fam = 'Mukta') { return `${weight} ${size}px "${fam}"`; }

// अक्षर: o = {color, weight, fam, align, alpha, base, k (0..1 प्रकट), max}
function txt(X, s, x, y, size, o = {}) {
  const k = o.k === undefined ? 1 : clamp(o.k);
  if (k <= 0) return;
  X.save();
  X.font = font(size, o.weight || 400, o.fam || 'Mukta');
  X.textAlign = o.align || 'center';
  X.textBaseline = o.base || 'middle';
  X.fillStyle = o.color || C.ink;
  X.globalAlpha *= (o.alpha === undefined ? 1 : o.alpha) * ease(k);
  const dy = (1 - eo(k)) * size * 0.35;
  if (o.max) {
    // पंक्तियों में तोड़ना
    const words = s.split(' '); let line = '', yy = y + dy; const lh = size * (o.lh || 1.35);
    const lines = [];
    for (const w of words) { const tl = line ? line + ' ' + w : w; if (X.measureText(tl).width > o.max && line) { lines.push(line); line = w; } else line = tl; }
    lines.push(line);
    yy -= (lines.length - 1) * lh / 2 * (o.vcenter === false ? 0 : 1);
    for (const l of lines) { X.fillText(l, x, yy); yy += lh; }
  } else X.fillText(s, x, y + dy);
  X.restore();
}
// अक्षर-दर-अक्षर टाइप
function typeTxt(X, s, x, y, size, k, o = {}) {
  const g = graphemes(s); const n = Math.floor(g.length * clamp(k));
  txt(X, g.slice(0, n).join(''), x, y, size, { ...o, k: n ? 1 : 0 });
}
function measure(X, s, size, weight = 400, fam = 'Mukta') { X.save(); X.font = font(size, weight, fam); const w = X.measureText(s).width; X.restore(); return w; }

function rrect(X, x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function card(X, x, y, w, h, o = {}) {
  X.save(); rrect(X, x, y, w, h, o.r || 22);
  X.fillStyle = o.fill || 'rgba(241,236,221,.055)'; X.fill();
  X.strokeStyle = o.stroke || 'rgba(241,236,221,.16)'; X.lineWidth = o.lw || 2; X.stroke(); X.restore();
}
function line(X, x1, y1, x2, y2, o = {}) {
  X.save(); X.strokeStyle = o.color || C.line; X.lineWidth = o.w || 2; X.lineCap = 'round';
  if (o.dash) X.setLineDash(o.dash);
  const k = o.k === undefined ? 1 : clamp(o.k);
  X.beginPath(); X.moveTo(x1, y1); X.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); X.stroke(); X.restore();
}
function arrow(X, x1, y1, x2, y2, o = {}) {
  const k = o.k === undefined ? 1 : clamp(o.k); if (k <= 0) return;
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k);
  line(X, x1, y1, ex, ey, o);
  const a = Math.atan2(y2 - y1, x2 - x1), s = o.head || 16;
  X.save(); X.fillStyle = o.color || C.line; X.beginPath();
  X.moveTo(ex, ey); X.lineTo(ex - s * Math.cos(a - .45), ey - s * Math.sin(a - .45)); X.lineTo(ex - s * Math.cos(a + .45), ey - s * Math.sin(a + .45));
  X.closePath(); X.fill(); X.restore();
}
function glow(X, x, y, r, color = '255,236,190', a = 1) {
  const g = X.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(.25, `rgba(${color},${a * .45})`); g.addColorStop(1, `rgba(${color},0)`);
  X.save(); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore();
}
function dot(X, x, y, r, color) { X.save(); X.fillStyle = color; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore(); }
function ring(X, x, y, r, color, w = 2, a = 1) { X.save(); X.globalAlpha *= a; X.strokeStyle = color; X.lineWidth = w; X.beginPath(); X.arc(x, y, r, 0, 7); X.stroke(); X.restore(); }
function tick(X, x, y, s, color = C.green, k = 1) {
  X.save(); X.strokeStyle = color; X.lineWidth = s * .16; X.lineCap = 'round'; X.lineJoin = 'round';
  X.beginPath(); const p = [[x - s * .45, y], [x - s * .1, y + s * .35], [x + s * .5, y - s * .4]];
  const kk = clamp(k) * 2; X.moveTo(...p[0]);
  if (kk < 1) X.lineTo(lerp(p[0][0], p[1][0], kk), lerp(p[0][1], p[1][1], kk));
  else { X.lineTo(...p[1]); X.lineTo(lerp(p[1][0], p[2][0], kk - 1), lerp(p[1][1], p[2][1], kk - 1)); }
  X.stroke(); X.restore();
}
function cross(X, x, y, s, color = C.red, k = 1) {
  X.save(); X.strokeStyle = color; X.lineWidth = s * .15; X.lineCap = 'round';
  const a = clamp(k * 2), b = clamp(k * 2 - 1);
  X.beginPath(); X.moveTo(x - s / 2, y - s / 2); X.lineTo(x - s / 2 + s * a, y - s / 2 + s * a);
  if (b > 0) { X.moveTo(x + s / 2, y - s / 2); X.lineTo(x + s / 2 - s * b, y - s / 2 + s * b); }
  X.stroke(); X.restore();
}

// पृष्ठभूमि: गहरा नील-काला, धीमे बहते तारे; अध्याय के साथ रंगत
function background(X, t, ch) {
  const warm = ch >= 10 ? 1 : 0;
  const g = X.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, warm ? '#14110C' : '#0B0D19'); g.addColorStop(1, warm ? '#07060A' : '#05060B');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save();
  for (let i = 0; i < 140; i++) {
    const x = (rnd(i) * W + t * (4 + rnd(i + 9) * 8)) % W, y = rnd(i + 3) * H;
    const tw = .25 + .35 * Math.sin(t * (.4 + rnd(i + 5)) + i);
    X.globalAlpha = tw * (.35 + rnd(i + 7) * .5);
    X.fillStyle = warm && i % 3 === 0 ? '#F3D9A0' : '#DCE3F5';
    X.fillRect(x, y, 1.6 + rnd(i + 2) * 1.6, 1.6 + rnd(i + 2) * 1.6);
  }
  X.restore();
  // हल्की धुंध
  glow(X, 1460, 300, 900, warm ? '120,90,40' : '40,60,120', .10);
}
function vignette(X) {
  const g = X.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
}
// ऊपर-बाएँ अध्याय, नीचे-बाएँ स्रोत
function overlay(X, t, b, lt, D, a) {
  if (b.v === 'chapter' || b.v === 'title' || b.v === 'practice' || b.ch === 0) return;
  const name = TL.chapters[b.ch];
  X.save(); X.globalAlpha = .75;
  txt(X, `${toDev(b.ch)} · ${name}`, 70, 62, 26, { align: 'left', color: C.mute, weight: 400 });
  X.restore();
  if (b.src) {
    const k = seg(lt, .8, 1.6) * clamp((D - lt) / .5);
    X.save(); X.globalAlpha = .8 * k;
    line(X, 70, 1006, 100, 1006, { color: C.gold, w: 2 });
    txt(X, b.src, 112, 1006, 23, { align: 'left', color: C.mute });
    X.restore();
  }
}
const DEV = '०१२३४५६७८९';
const toDev = n => String(n).replace(/\d/g, d => DEV[d]);

// बैठी हुई ध्यान-मुद्रा की आकृति (सिल्हूट); मूल-बिंदु = बैठक का तल, सिर लगभग -236 पर। o = {fill, glow, alpha, stroke}
const MED = (() => {
  const head = new Path2D(); head.arc(0, -238, 27, 0, Math.PI * 2);
  const body = new Path2D();
  body.moveTo(-9, -212); body.lineTo(-9, -204);
  body.bezierCurveTo(-30, -200, -56, -196, -64, -178);           // बायाँ कंधा
  body.bezierCurveTo(-74, -150, -80, -118, -86, -88);            // बाँह ऊपर
  body.bezierCurveTo(-90, -66, -100, -50, -112, -40);            // कोहनी से घुटने तक
  body.bezierCurveTo(-150, -34, -168, -14, -158, 0);             // बायाँ घुटना
  body.bezierCurveTo(-150, 10, -110, 12, -60, 10);
  body.lineTo(60, 10);
  body.bezierCurveTo(110, 12, 150, 10, 158, 0);
  body.bezierCurveTo(168, -14, 150, -34, 112, -40);              // दायाँ घुटना
  body.bezierCurveTo(100, -50, 90, -66, 86, -88);
  body.bezierCurveTo(80, -118, 74, -150, 64, -178);
  body.bezierCurveTo(56, -196, 30, -200, 9, -204);
  body.lineTo(9, -212); body.closePath();
  // बाँह और धड़ के बीच की हल्की रेखा
  const inner = new Path2D();
  inner.moveTo(-52, -160); inner.bezierCurveTo(-54, -120, -50, -90, -40, -60);
  inner.moveTo(52, -160); inner.bezierCurveTo(54, -120, 50, -90, 40, -60);
  inner.moveTo(-120, -22); inner.bezierCurveTo(-60, -8, 60, -8, 120, -22);
  return { head, body, inner };
})();
function meditator(X, x, y, s, o = {}) {
  X.save(); X.translate(x, y); X.scale(s, s); X.globalAlpha *= (o.alpha === undefined ? 1 : o.alpha);
  if (o.glow) glow(X, 0, -120, 260 * (o.glowR || 1), o.glowC || '255,226,160', o.glow);
  X.fillStyle = o.fill || 'rgba(241,236,221,.92)';
  X.fill(MED.head); X.fill(MED.body);
  X.strokeStyle = 'rgba(10,11,20,.28)'; X.lineWidth = 3; X.stroke(MED.inner);
  if (o.stroke) { X.strokeStyle = o.stroke; X.lineWidth = 3 / s; X.stroke(MED.head); X.stroke(MED.body); }
  X.restore();
}
// खड़ी आकृति
function person(X, x, y, s, color = C.ink, alpha = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.globalAlpha *= alpha; X.fillStyle = color;
  X.beginPath(); X.arc(0, -150, 18, 0, 7); X.fill();
  rrect(X, -24, -128, 48, 78, 18); X.fill();
  rrect(X, -22, -60, 18, 60, 8); X.fill(); rrect(X, 4, -60, 18, 60, 8); X.fill();
  X.restore();
}
// दिमाग़ का पार्श्व चित्र; regions: {parietal, frontal, dmn} = 0..1 चमक
function brain(X, x, y, s, o = {}) {
  X.save(); X.translate(x, y); X.scale(s, s);
  const p = new Path2D();
  p.moveTo(-200, 40);
  p.bezierCurveTo(-230, -40, -190, -150, -90, -170);
  p.bezierCurveTo(-20, -195, 90, -190, 160, -130);
  p.bezierCurveTo(220, -80, 230, 10, 190, 60);
  p.bezierCurveTo(160, 95, 110, 90, 80, 80);
  p.bezierCurveTo(60, 120, 30, 150, 10, 170);
  p.lineTo(-10, 160); p.bezierCurveTo(0, 130, 10, 100, -20, 90);
  p.bezierCurveTo(-90, 110, -170, 100, -200, 40); p.closePath();
  X.fillStyle = o.fill || 'rgba(127,167,217,.10)'; X.fill(p);
  X.strokeStyle = o.stroke || 'rgba(220,230,250,.55)'; X.lineWidth = 3; X.stroke(p);
  // सिलवटें
  X.save(); X.clip(p); X.strokeStyle = 'rgba(220,230,250,.18)'; X.lineWidth = 2.5;
  for (let i = 0; i < 9; i++) {
    X.beginPath(); const yy = -150 + i * 30;
    X.moveTo(-220, yy); for (let xx = -220; xx < 230; xx += 30) X.quadraticCurveTo(xx + 15, yy + (i % 2 ? 14 : -14), xx + 30, yy);
    X.stroke();
  }
  X.restore();
  const R = o.regions || {};
  if (R.parietal !== undefined) { glow(X, 70, -150, 120, R.pc || '227,181,82', R.parietal); }
  if (R.dmn !== undefined) {
    const nodes = [[-150, -60], [-60, -150], [80, -150], [120, -40], [20, -20]];
    X.save(); X.strokeStyle = `rgba(227,181,82,${.25 + .6 * R.dmn})`; X.lineWidth = 3;
    X.beginPath(); nodes.forEach((n, i) => i ? X.lineTo(...n) : X.moveTo(...n)); X.closePath(); X.stroke(); X.restore();
    for (const n of nodes) { glow(X, n[0], n[1], 70, '227,181,82', .2 + .8 * R.dmn); dot(X, n[0], n[1], 9, `rgba(255,230,170,${.35 + .65 * R.dmn})`); }
  }
  X.restore();
}
// पट्टी बँधा चेहरा (सामने से)
function blindFace(X, x, y, s, o = {}) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = 'rgba(241,236,221,.9)';
  X.beginPath(); X.ellipse(0, 0, 120, 150, 0, 0, 7); X.fill();
  // नाक
  X.strokeStyle = 'rgba(10,11,20,.5)'; X.lineWidth = 5; X.beginPath(); X.moveTo(0, -10); X.lineTo(-12, 45); X.lineTo(8, 50); X.stroke();
  X.beginPath(); X.moveTo(-40, 90); X.quadraticCurveTo(0, 105, 40, 90); X.stroke();
  // पट्टी
  X.fillStyle = '#2A2C3C'; X.beginPath();
  X.moveTo(-128, -50); X.lineTo(128, -50); X.lineTo(128, 0); X.lineTo(26, 0);
  X.quadraticCurveTo(0, 8 + (o.gap || 0) * -30, -26, 0); X.lineTo(-128, 0); X.closePath(); X.fill();
  if (o.tape) { X.fillStyle = `rgba(227,181,82,${o.tape})`; X.fillRect(-46, -2, 92, 34); }
  X.restore();
}
