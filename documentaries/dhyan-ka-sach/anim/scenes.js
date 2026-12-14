// हर दृश्य: (X, lt = अंश का स्थानीय समय, D = अंश की अवधि, b = अंश, G = साझा घड़ी, t = वैश्विक समय)
const SCENES = {};
const CX = W / 2, CY = H / 2;

SCENES._missing = (X, lt, D, b) => txt(X, b.v, CX, CY, 60, { color: C.red });

// अध्याय-कार्ड
SCENES.chapter = (X, lt, D, b) => {
  const k = seg(lt, .1, .7), out = clamp((D - lt) / .5);
  X.save(); X.globalAlpha *= out;
  txt(X, 'अध्याय ' + toDev(b.ch), CX, 440, 30, { color: C.gold, weight: 600, k });
  line(X, CX - 120 * eo(k), 488, CX + 120 * eo(k), 488, { color: 'rgba(227,181,82,.6)', w: 2 });
  txt(X, b.title, CX, 570, 92, { fam: 'Rozha One', k: seg(lt, .3, 1.0) });
  X.restore();
};

// ---------- ० शुरुआत ----------
SCENES.question = (X, lt, D) => {
  const lift = ease(seg(lt, .5, D * .8)) * 70 + Math.sin(lt * 1.6) * 6 * seg(lt, 1, 2);
  const gy = 820;
  X.save(); X.globalAlpha *= .5 - .3 * seg(lt, .5, D * .8);
  X.fillStyle = 'rgba(0,0,0,.6)'; X.beginPath(); X.ellipse(CX, gy + 8, 150 - lift * .5, 16, 0, 0, 7); X.fill(); X.restore();
  meditator(X, CX, gy - lift, 1.25, { glow: .25 + .35 * seg(lt, 1, D), glowR: 1.3 });
  const qs = ['हवा में उड़ना?', 'मन की बात पढ़ना?', 'परकाया प्रवेश?'];
  qs.forEach((q, i) => {
    const x = [420, 1500, 960][i], y = [300, 300, 150][i];
    txt(X, q, x, y, 64, { k: seg(lt, D * (.12 + i * .27), D * (.12 + i * .27) + .7), weight: 600, color: i === 2 ? C.gold : C.ink });
  });
};
SCENES.claims = (X, lt, D) => {
  const cards = [['हवा में बैठे साधु', 'lev'], ['पट्टी बाँधकर पढ़ना', 'blind'], ['लाखों के कुंडलिनी कोर्स', 'money']];
  cards.forEach(([label, ic], i) => {
    const k = seg(lt, D * (.1 + i * .25), D * (.1 + i * .25) + .8);
    if (k <= 0) return;
    const x = 210 + i * 520, y = 260 + (1 - eo(k)) * 60;
    X.save(); X.globalAlpha *= ease(k);
    card(X, x, y, 460, 520);
    const ix = x + 230, iy = y + 230;
    if (ic === 'lev') { meditator(X, ix, iy + 110 - 20 * Math.sin(lt * 2), .62, { glow: .25 }); line(X, ix - 100, iy + 150, ix + 100, iy + 150, { color: C.line }); }
    if (ic === 'blind') blindFace(X, ix, iy + 20, .95);
    if (ic === 'money') { for (let j = 0; j < 5; j++) { card(X, ix - 150 + j * 60, iy + 120 - j * 55, 60, 12 + j * 55, { r: 4, fill: 'rgba(227,181,82,.18)', stroke: 'rgba(227,181,82,.5)' }); } txt(X, '₹', ix + 120, iy - 140, 90, { color: C.gold, weight: 700 }); }
    txt(X, label, ix, y + 455, 36, { weight: 600 });
    X.restore();
  });
};
SCENES.three = (X, lt, D) => {
  txt(X, 'तीन कसौटियाँ', CX, 190, 44, { color: C.gold, weight: 600, k: seg(lt, .2, .9) });
  const items = [['शास्त्र', 'क्या कहते हैं'], ['विज्ञान', 'क्या नापा गया'], ['जीवन', 'क्या बदलता है']];
  items.forEach(([h, s], i) => {
    const k = seg(lt, D * (.28 + i * .2), D * (.28 + i * .2) + .7);
    const x = 480 + i * 480, y = 560;
    X.save(); X.globalAlpha *= ease(k);
    ring(X, x, y - 60, 110, 'rgba(227,181,82,.55)', 3);
    if (i === 0) { card(X, x - 60, y - 120, 120, 120, { r: 8 }); for (let j = 0; j < 4; j++) line(X, x - 40, y - 95 + j * 22, x + 40, y - 95 + j * 22, { color: 'rgba(241,236,221,.4)' }); }
    if (i === 1) { for (let j = 0; j < 4; j++) { const hh = [40, 70, 55, 95][j]; X.fillStyle = 'rgba(127,167,217,.7)'; X.fillRect(x - 60 + j * 32, y - 10 - hh, 22, hh); } }
    if (i === 2) meditator(X, x, y + 10, .45, { glow: .3 });
    txt(X, h, x, y + 120, 52, { weight: 600 });
    txt(X, s, x, y + 178, 30, { color: C.mute });
    X.restore();
  });
};
SCENES.title = (X, lt, D) => {
  const k = seg(lt, .4, 1.6);
  glow(X, CX, 330, 260 * (.6 + .4 * k), '255,226,160', .5 * k);
  dot(X, CX, 330, 7 * k, '#FFF3D6');
  txt(X, 'ध्यान का सच', CX, 560, 168, { fam: 'Rozha One', k });
  line(X, CX - 260 * eo(seg(lt, 1, 2)), 690, CX + 260 * eo(seg(lt, 1, 2)), 690, { color: 'rgba(227,181,82,.55)' });
  txt(X, 'दावे  ·  विज्ञान  ·  और एक सरल राह', CX, 750, 40, { color: C.mute, k: seg(lt, 1.4, 2.4) });
  txt(X, 'बापूजी दशरथभाई पटेल का योग', CX, 830, 34, { color: C.gold, k: seg(lt, D * .6, D * .6 + 1) });
};

// ---------- १ जड़ें ----------
SCENES.seal = (X, lt, D) => {
  const k = seg(lt, .2, 1.2), x = 620, y = 540, s = 330;
  X.save(); X.translate(x, y); X.rotate(-.04 + .03 * Math.sin(lt * .3));
  X.globalAlpha *= ease(k);
  rrect(X, -s / 2, -s / 2, s, s, 26); X.fillStyle = '#5B4A36'; X.fill(); X.strokeStyle = '#8A7356'; X.lineWidth = 8; X.stroke();
  for (let i = 0; i < 120; i++) dot(X, (rnd(i) - .5) * s * .9, (rnd(i + 50) - .5) * s * .9, 1 + rnd(i + 9) * 2, 'rgba(30,20,10,.25)');
  meditator(X, 0, 115, .5, { fill: '#2E241A' });
  X.strokeStyle = '#2E241A'; X.lineWidth = 7; X.beginPath(); X.moveTo(-60, -140); X.quadraticCurveTo(-20, -165, 0, -130); X.quadraticCurveTo(20, -165, 60, -140); X.stroke();
  X.restore();
  txt(X, 'सिंधु घाटी की मुहर', 1320, 380, 54, { weight: 600, k: seg(lt, .8, 1.6) });
  txt(X, 'लगभग 4,000 वर्ष पुरानी', 1320, 460, 38, { color: C.gold, k: seg(lt, D * .35, D * .35 + .8) });
  txt(X, 'ध्यान-मुद्रा जैसी आकृति', 1320, 530, 34, { color: C.mute, k: seg(lt, D * .35, D * .35 + .8) });
  card(X, 1110, 620, 420, 90, { fill: 'rgba(224,122,95,.08)', stroke: 'rgba(224,122,95,.5)' });
  txt(X, 'अर्थ पर विद्वानों में मतभेद', 1320, 665, 32, { color: C.red, k: seg(lt, D * .75, D * .75 + .7) });
};
SCENES.world = (X, lt, D) => {
  const items = ['नृत्य', 'ढोल', 'मंत्र', 'उपवास', 'एक बिंदु पर दृष्टि'];
  const k0 = seg(lt, D * .35, D * .85);
  items.forEach((s, i) => {
    const ang = -Math.PI / 2 + i * Math.PI * 2 / 5, R = 360 * (1 - .15 * k0);
    const x = CX + Math.cos(ang) * R * 1.35, y = CY + 20 + Math.sin(ang) * R;
    const k = seg(lt, .3 + i * D * .08, .9 + i * D * .08);
    X.save(); X.globalAlpha *= ease(k);
    ring(X, x, y - 10, 66, 'rgba(241,236,221,.35)', 2);
    // छोटे चिह्न
    if (i === 0) person(X, x, y + 40, .4);
    if (i === 1) { X.fillStyle = 'rgba(227,181,82,.7)'; X.beginPath(); X.ellipse(x, y - 25, 40, 12, 0, 0, 7); X.fill(); X.fillRect(x - 40, y - 25, 80, 40); }
    if (i === 2) for (let j = 1; j < 4; j++) { X.strokeStyle = `rgba(241,236,221,${.8 - j * .2})`; X.lineWidth = 3; X.beginPath(); X.arc(x - 30, y - 10, j * 16, -.7, .7); X.stroke(); }
    if (i === 3) { X.strokeStyle = C.ink; X.lineWidth = 4; X.beginPath(); X.arc(x, y - 20, 34, 0, Math.PI); X.stroke(); }
    if (i === 4) { X.strokeStyle = C.ink; X.lineWidth = 3; X.beginPath(); X.ellipse(x, y - 10, 38, 20, 0, 0, 7); X.stroke(); dot(X, x, y - 10, 9, C.gold); }
    txt(X, s, x, y + 82, 32, {});
    arrow(X, x, y - 10, lerp(x, CX, .62), lerp(y - 10, CY + 10, .62), { color: 'rgba(227,181,82,.6)', k: k0, w: 2 });
    X.restore();
  });
  glow(X, CX, CY + 10, 160, '255,226,160', .6 * k0);
  txt(X, 'तलाश एक', CX, CY + 10, 46, { weight: 600, color: C.gold, k: seg(lt, D * .8, D * .8 + .6) });
};
SCENES.sutra = (X, lt, D) => {
  txt(X, 'पतंजलि योगसूत्र १.२', CX, 210, 34, { color: C.gold, k: seg(lt, .2, .9) });
  typeTxt(X, 'योगश्चित्तवृत्तिनिरोधः', CX, 380, 100, seg(lt, D * .3, D * .55), { fam: 'Tiro Devanagari Sanskrit' });
  // हलचल से शांति
  const calm = ease(seg(lt, D * .6, D * .95));
  X.save(); X.strokeStyle = `rgba(127,167,217,.8)`; X.lineWidth = 4; X.beginPath();
  for (let x = 360; x <= 1560; x += 6) {
    const a = 90 * (1 - calm) * (1 - .3 * Math.abs((x - CX) / 600));
    const y = 680 + a * Math.sin(x * .05 + lt * 6) * Math.sin(x * .013 + lt);
    x === 360 ? X.moveTo(x, y) : X.lineTo(x, y);
  }
  X.stroke(); X.restore();
  txt(X, 'मन की हलचल का शांत होना = योग', CX, 860, 44, { k: seg(lt, D * .62, D * .62 + .8) });
};
SCENES.stairs = (X, lt, D) => {
  const names = ['यम', 'नियम', 'आसन', 'प्राणायाम', 'प्रत्याहार', 'धारणा', 'ध्यान', 'समाधि'];
  const sx = 260, sy = 900, sw = 175, sh = 78;
  names.forEach((n, i) => {
    const k = seg(lt, D * (.12 + i * .06), D * (.12 + i * .06) + .5);
    const x = sx + i * sw, y = sy - (i + 1) * sh;
    X.save(); X.globalAlpha *= ease(k);
    X.fillStyle = i === 7 ? 'rgba(227,181,82,.28)' : 'rgba(241,236,221,.08)'; X.fillRect(x, y, sw - 6, (i + 1) * sh);
    X.fillStyle = i === 7 ? C.gold : 'rgba(241,236,221,.6)'; X.fillRect(x, y, sw - 6, 4);
    txt(X, n, x + (sw - 6) / 2, y - 30, 34, { weight: 600, color: i === 7 ? C.gold : C.ink });
    X.restore();
  });
  const climb = ease(seg(lt, D * .2, D * .7)) * 7.5;
  const ci = Math.floor(climb), cf = climb - ci;
  glow(X, sx + (climb + .5) * sw - 3, sy - (ci + 1) * sh - 70, 50, '255,226,160', .9);
  const kb = seg(lt, D * .72, D * .72 + .6);
  X.save(); X.globalAlpha *= kb;
  X.strokeStyle = C.green; X.lineWidth = 3; X.beginPath(); X.moveTo(sx, sy + 30); X.lineTo(sx, sy + 50); X.lineTo(sx + 2 * sw - 6, sy + 50); X.lineTo(sx + 2 * sw - 6, sy + 30); X.stroke();
  txt(X, 'शुरुआत आचरण से', sx + sw, sy + 95 - 900 + 900, 32, { color: C.green, k: kb });
  X.restore();
};

// ---------- २ समाधि ----------
SCENES.samadhi = (X, lt, D) => {
  const dis = ease(seg(lt, D * .45, D * .95));
  meditator(X, CX, 820, 1.2, { alpha: 1 - .7 * dis, glow: .3 + .5 * dis, glowR: 1.4 });
  for (let i = 0; i < 160 * dis; i++) {
    const a = rnd(i) * 7, r = 60 + rnd(i + 3) * 300 * dis;
    dot(X, CX + Math.cos(a) * r, 640 + Math.sin(a) * r * .9 - lt * 8 * rnd(i + 7), 2 + rnd(i + 1) * 2, `rgba(255,230,170,${.6 * (1 - rnd(i + 2) * .5)})`);
  }
  const L = [['समय रुकता-सा', 360, 330], ['शरीर हल्का', 1560, 330], ['भीतर प्रकाश', 360, 700], ['"मैं" घुलता', 1560, 700]];
  L.forEach(([s, x, y], i) => txt(X, s, x, y, 46, { k: seg(lt, D * (.2 + i * .17), D * (.2 + i * .17) + .6), color: i === 3 ? C.gold : C.ink }));
};
SCENES.brain = (X, lt, D) => {
  const dim = seg(lt, D * .55, D * .8);
  brain(X, 640, 560, 1.35, { regions: { parietal: .9 - .8 * dim } });
  txt(X, 'पैरिएटल लोब', 760, 260, 34, { color: C.gold, k: seg(lt, D * .3, D * .3 + .6) });
  txt(X, 'गतिविधि घटी ↓', 760, 305, 30, { color: C.mute, k: dim });
  // शरीर और दुनिया की सीमा
  const bx = 1430, by = 760;
  person(X, bx, by, 1.5, C.ink, .9);
  X.save(); X.strokeStyle = `rgba(227,181,82,${.9 - .8 * dim})`; X.lineWidth = 3; X.setLineDash([10, 10 + 30 * dim]);
  X.beginPath(); X.ellipse(bx, by - 130, 120 + 120 * dim, 170 + 100 * dim, 0, 0, 7); X.stroke(); X.restore();
  txt(X, 'मैं कहाँ ख़त्म, दुनिया कहाँ शुरू', bx, 900, 32, { k: seg(lt, D * .5, D * .5 + .7) });
};
SCENES.twoviews = (X, lt, D) => {
  [[520, 'भिक्षु', 'शून्यता', seg(lt, D * .35, D * .35 + .6)], [1400, 'नन', 'ईश्वर की उपस्थिति', seg(lt, D * .62, D * .62 + .6)]].forEach(([x, who, name, k]) => {
    meditator(X, x, 700, .9, { glow: .35 });
    txt(X, who, x, 790, 34, { color: C.mute });
    txt(X, name, x, 300, 56, { weight: 600, color: C.gold, k });
  });
  X.save(); X.strokeStyle = 'rgba(127,167,217,.8)'; X.lineWidth = 3; X.beginPath();
  for (let x = 700; x <= 1220; x += 5) { const y = 520 + 24 * Math.sin(x * .04 - lt * 2) * Math.exp(-Math.pow((x - CX) / 200, 2)); x === 700 ? X.moveTo(x, y) : X.lineTo(x, y); }
  X.stroke(); X.restore();
  txt(X, 'एक अनुभव · दो नाम', CX, 900, 44, { k: seg(lt, D * .2, D * .2 + .6) });
};
SCENES.dmn = (X, lt, D) => {
  const quiet = ease(seg(lt, D * .4, D * .75));
  brain(X, 700, 560, 1.35, { regions: { dmn: 1 - .85 * quiet } });
  txt(X, 'डिफ़ॉल्ट मोड नेटवर्क', 700, 250, 40, { color: C.gold, weight: 600, k: seg(lt, .4, 1.2) });
  ['मैं', 'मेरा', 'मुझे'].forEach((w, i) => {
    const show = seg(lt, D * (.62 + i * .08), D * (.62 + i * .08) + .4);
    const x = 1350 + (i - 1) * 160, y = 420 + (i % 2) * 120;
    card(X, x - 70, y - 40, 140, 80, { fill: `rgba(241,236,221,${.08 * show * (1 - .6 * quiet)})`, stroke: `rgba(241,236,221,${.4 * show * (1 - .5 * quiet)})` });
    txt(X, w, x, y, 42, { k: show, alpha: 1 - .5 * quiet });
  });
  txt(X, 'अनुभवी साधकों में: शांत', 1350, 760, 36, { color: C.green, k: seg(lt, D * .45, D * .45 + .6) });
};
SCENES.same = (X, lt, D) => {
  brain(X, CX, 560, .9, { regions: { dmn: .25 } });
  const src = [['ध्यान', 380, 280], ['कुछ नशीले पदार्थ', 1540, 280], ['लंबा अँधेरा', 380, 840], ['मिर्गी के कुछ दौरे', 1540, 840]];
  src.forEach(([s, x, y], i) => {
    const k = seg(lt, D * (.05 + i * .17), D * (.05 + i * .17) + .6);
    txt(X, s, x, y, 40, { k, weight: 600, color: i ? C.ink : C.gold });
    arrow(X, x + (x < CX ? 130 : -130), y + (y < CY ? 30 : -30), lerp(x, CX, .62), lerp(y, 560, .62), { k, color: 'rgba(241,236,221,.35)' });
  });
  txt(X, 'दिमाग़ में मिलता-जुलता बदलाव', CX, 980, 34, { color: C.mute, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.test = (X, lt, D) => {
  const tilt = .12 * Math.sin(lt * .8) * (1 - seg(lt, D * .6, D * .8));
  X.save(); X.translate(CX, 360); X.strokeStyle = C.ink; X.lineWidth = 5;
  X.beginPath(); X.moveTo(0, -40); X.lineTo(0, 260); X.stroke();
  X.rotate(tilt); X.beginPath(); X.moveTo(-420, 0); X.lineTo(420, 0); X.stroke();
  [[-420, 'अनुभव', 'सच्चा ✓', C.green, .15], [420, 'निष्कर्ष', 'परखना ज़रूरी', C.gold, .4]].forEach(([x, a, s, col, f]) => {
    X.save(); X.translate(x, 0); X.rotate(-tilt);
    line(X, 0, 0, -90, 120, { color: C.line }); line(X, 0, 0, 90, 120, { color: C.line });
    X.fillStyle = 'rgba(241,236,221,.08)'; X.fillRect(-120, 120, 240, 16);
    txt(X, a, 0, 200, 48, { weight: 600, k: seg(lt, D * f, D * f + .6) });
    txt(X, s, 0, 258, 34, { color: col, k: seg(lt, D * f + .5, D * f + 1.1) });
    X.restore();
  });
  X.restore();
  txt(X, 'क्या उससे जीवन बदला?', CX, 860, 60, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .72, D * .72 + .8) });
};

// ---------- ३ फ़ायदे ----------
SCENES.funnel = (X, lt, D) => {
  const k = ease(seg(lt, D * .45, D * .85));
  const N = 1900; // हर बिंदु = 10 शोध
  for (let i = 0; i < N; i++) {
    const keep = i % 404 === 0; // ~5 बिंदु = 47
    const gx = 150 + (i % 70) * 18, gy = 250 + Math.floor(i / 70) * 18;
    const show = seg(lt, .2 + (i / N) * D * .3, .4 + (i / N) * D * .3);
    if (!keep) { if (k < 1) dot(X, gx, gy, 4, `rgba(241,236,221,${.45 * show * (1 - k)})`); }
  }
  for (let j = 0; j < 47; j++) {
    const i = (j * 40) % N; const gx = 150 + (i % 70) * 18, gy = 250 + Math.floor(i / 70) * 18;
    const tx = 1620 + (j % 7) * 26 - 80, ty = 470 + Math.floor(j / 7) * 26;
    const show = seg(lt, .2 + (i / N) * D * .3, .4 + (i / N) * D * .3);
    dot(X, lerp(gx, tx, k), lerp(gy, ty, k), 5 + 2 * k, `rgba(227,181,82,${show})`);
  }
  const n = k < .05 ? 19000 : Math.round(lerp(19000, 47, k));
  txt(X, n.toLocaleString('en-IN'), 1640, 330, 96, { weight: 700, color: k > .95 ? C.gold : C.ink, k: seg(lt, .3, 1) });
  txt(X, k > .95 ? 'अच्छी गुणवत्ता के शोध' : 'शोध-पत्र', 1640, 400, 34, { color: C.mute, k: seg(lt, .3, 1) });
};
SCENES.bars = (X, lt, D) => {
  const rows = [['चिंता', .42, 1], ['अवसाद', .4, 1], ['दर्द', .36, 1], ['नींद', .12, 0], ['वज़न', .08, 0], ['एकाग्रता', .1, 0]];
  txt(X, 'ध्यान का असर (47 अच्छे शोधों में)', CX, 190, 40, { color: C.gold, k: seg(lt, .2, .9) });
  rows.forEach(([n, v, ok], i) => {
    const y = 320 + i * 105, k = seg(lt, D * (ok ? .08 + i * .08 : .55 + (i - 3) * .07), D * (ok ? .08 + i * .08 : .55 + (i - 3) * .07) + .7);
    txt(X, n, 560, y, 40, { align: 'right', k });
    X.save(); X.globalAlpha *= ease(k);
    rrect(X, 600, y - 22, 900, 44, 10); X.fillStyle = 'rgba(241,236,221,.06)'; X.fill();
    rrect(X, 600, y - 22, 900 * v * 1.6 * eo(k), 44, 10); X.fillStyle = ok ? 'rgba(227,181,82,.8)' : 'rgba(169,164,146,.35)'; X.fill();
    X.restore();
    txt(X, ok ? 'मध्यम सुधार' : 'प्रमाण कमज़ोर', 1540, y, 30, { align: 'left', color: ok ? C.gold : C.mute, k });
  });
};
SCENES.mbct = (X, lt, D) => {
  txt(X, 'दोबारा अवसाद का ख़तरा', CX, 200, 44, { weight: 600, k: seg(lt, .2, .9) });
  const k1 = eo(seg(lt, .6, 1.8)), k2 = eo(seg(lt, D * .35, D * .35 + 1.2));
  [[700, 'सामान्य इलाज', 1, k1, 'rgba(169,164,146,.5)'], [1220, 'माइंडफ़ुलनेस थेरेपी', .69, k2, 'rgba(227,181,82,.85)']].forEach(([x, n, v, k, col]) => {
    const h = 520 * v * k; X.fillStyle = col; X.fillRect(x - 110, 860 - h, 220, h);
    txt(X, n, x, 910, 34, { k: k ? 1 : 0 });
    txt(X, Math.round(100 * v * k) + '', x, 860 - h - 40, 46, { weight: 700, k: k ? 1 : 0 });
  });
  txt(X, '−31%', 1500, 470, 110, { weight: 700, color: C.gold, k: seg(lt, D * .55, D * .55 + .6) });
  txt(X, 'प्रशिक्षित विशेषज्ञ की थेरेपी', 1500, 560, 30, { color: C.mute, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.brainchange = (X, lt, D) => {
  [[500, '2005', 'छोटा अध्ययन', 'बनावट बदली?', C.ink, .05], [1420, '2022', 'बड़ा नियंत्रित परीक्षण', 'कोई बदलाव नहीं', C.gold, .5]].forEach(([x, y0, a, r, col, f], i) => {
    const k = seg(lt, D * f, D * f + .7);
    X.save(); X.globalAlpha *= ease(k);
    card(X, x - 360, 230, 720, 620);
    txt(X, y0, x, 300, 46, { weight: 700, color: col });
    txt(X, a, x, 360, 34, { color: C.mute });
    brain(X, x, 600, .8, {});
    txt(X, r, x, 790, 44, { weight: 600, color: i ? C.gold : C.ink });
    X.restore();
  });
  // दोनों के बीच प्रतीक
  txt(X, '→', CX, 540, 80, { color: C.mute, k: seg(lt, D * .45, D * .55) });
};
SCENES.adverse = (X, lt, D) => {
  const mark = seg(lt, D * .6, D * .8);
  for (let i = 0; i < 100; i++) {
    const x = 330 + (i % 20) * 64, y = 330 + Math.floor(i / 20) * 110;
    const bad = [13, 27, 38, 44, 59, 66, 81, 92].includes(i);
    const k = seg(lt, .2 + i * .01, .6 + i * .01);
    person(X, x, y + 60, .5, bad && mark > 0 ? `rgb(${lerp(241, 224, mark)},${lerp(236, 122, mark)},${lerp(221, 95, mark)})` : C.ink, .25 + .55 * k);
  }
  const L = ['घबराहट', 'डर', 'अनिद्रा', 'ख़ुद से कटे होना'];
  L.forEach((s, i) => txt(X, s, 420 + i * 360, 210, 36, { k: seg(lt, D * (.15 + i * .1), D * (.15 + i * .1) + .5), color: C.mute }));
  txt(X, 'लगभग 8% में कोई दुष्प्रभाव', CX, 930, 48, { weight: 600, color: C.red, k: mark });
};
SCENES.walk = (X, lt, D) => { // (कटाई में हटा; दृश्य सुरक्षित)
  txt(X, 'फ़ायदेमंद, पर जादू नहीं', CX, CY, 70, { fam: 'Rozha One', k: seg(lt, .2, 1) });
};

// ---------- ४ सिद्धियाँ ----------
SCENES.sanyam = (X, lt, D) => {
  txt(X, 'विभूति पाद · योगसूत्र का तीसरा अध्याय', CX, 180, 36, { color: C.gold, k: seg(lt, .2, .9) });
  const m = ease(seg(lt, D * .5, D * .8));
  [['धारणा', -1], ['ध्यान', 0], ['समाधि', 1]].forEach(([n, j], i) => {
    const k = seg(lt, D * (.35 + i * .06), D * (.35 + i * .06) + .5);
    const x = CX + j * 260 * (1 - .55 * m), y = 560 + (j === 0 ? -60 : 40) * (1 - m);
    X.save(); X.globalAlpha *= ease(k);
    X.fillStyle = ['rgba(127,167,217,.22)', 'rgba(227,181,82,.22)', 'rgba(140,199,161,.22)'][i];
    X.beginPath(); X.arc(x, y, 190, 0, 7); X.fill(); ring(X, x, y, 190, 'rgba(241,236,221,.4)', 2);
    txt(X, n, x + (j * 90) * (1 - m), y - 120 * (1 - m) * (j === 0 ? 1 : 0) + (j ? 0 : 0), 40, { alpha: 1 - .8 * m });
    X.restore();
  });
  txt(X, 'संयम', CX, 560, 80, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .75, D * .75 + .6) });
};
SCENES.siddhilist = (X, lt, D) => {
  const L = [['भूत-भविष्य का ज्ञान', '३.१६'], ['दूसरों के मन का ज्ञान', '३.१९'], ['अदृश्य होना', '३.२१'], ['हाथी का बल', '३.२४'], ['दूसरे शरीर में प्रवेश', '३.३८'], ['आकाश में गमन', '३.४२']];
  L.forEach(([s, n], i) => {
    const k = seg(lt, D * (.12 + i * .12), D * (.12 + i * .12) + .6);
    const x = 250 + (i % 3) * 540, y = 380 + Math.floor(i / 3) * 330;
    X.save(); X.globalAlpha *= ease(k);
    card(X, x - 30, y - 110, 500, 250);
    txt(X, n, x + 440, y - 70, 28, { color: C.gold, align: 'right' });
    txt(X, s, x + 220, y + 20, 42, { weight: 600 });
    X.restore();
  });
};
SCENES.obstacle = (X, lt, D) => {
  typeTxt(X, 'ते समाधावुपसर्गा व्युत्थाने सिद्धयः', CX, 230, 64, seg(lt, .3, D * .4), { fam: 'Tiro Devanagari Sanskrit', color: C.gold });
  txt(X, 'योगसूत्र ३.३७', CX, 310, 30, { color: C.mute, k: seg(lt, .6, 1.2) });
  line(X, 260, 640, 1660, 640, { color: 'rgba(241,236,221,.35)', w: 4 });
  meditator(X, 300, 640, .38, {});
  glow(X, 1640, 600, 120, '255,226,160', .7); txt(X, 'समाधि', 1640, 720, 40, { color: C.gold });
  const k = seg(lt, D * .45, D * .7);
  ['सिद्धि', 'सिद्धि', 'सिद्धि'].forEach((s, i) => {
    const x = 720 + i * 300, kk = seg(lt, D * (.45 + i * .07), D * (.45 + i * .07) + .4);
    X.save(); X.globalAlpha *= ease(kk);
    X.fillStyle = 'rgba(224,122,95,.25)'; X.fillRect(x - 18, 520, 36, 120); X.strokeStyle = C.red; X.lineWidth = 3; X.strokeRect(x - 18, 520, 36, 120);
    txt(X, s, x, 480, 30, { color: C.red });
    X.restore();
  });
  txt(X, 'सिद्धियाँ समाधि के मार्ग में बाधा हैं', CX, 860, 50, { weight: 600, k: seg(lt, D * .68, D * .68 + .7) });
};
SCENES.oceans = (X, lt, D) => {
  const names = ['शुद्ध जल', 'दूध', 'दही', 'घी', 'शराब', 'गन्ने का रस', 'नमक'];
  const cols = ['#5D86B8', '#EDEBE3', '#E3DCC8', '#E9C46A', '#8E5A7A', '#A8C66C', '#4F6C8C'];
  const k0 = seg(lt, D * .3, D * .85);
  const x = 620, y = 560;
  // सूर्य
  glow(X, 200, 200, 160, '255,200,120', .8 * seg(lt, .2, 1)); dot(X, 200, 200, 50 * seg(lt, .2, 1), '#FFD58A');
  txt(X, 'सूर्य पर संयम', 200, 300, 30, { color: C.gold, k: seg(lt, .4, 1.1) });
  for (let i = 0; i < 7; i++) {
    const k = seg(lt, D * .3 + i * D * .07, D * .3 + i * D * .07 + .5);
    if (k <= 0) continue;
    const R = 400 - i * 50;
    X.save(); X.globalAlpha *= ease(k) * .9; X.fillStyle = cols[i]; X.beginPath(); X.arc(x, y, R, 0, 7); X.fill();
    X.fillStyle = '#0B0D19'; X.beginPath(); X.arc(x, y, R - 26, 0, 7); X.fill(); X.restore();
  }
  const km = seg(lt, D * .3, D * .45);
  glow(X, x, y, 70, '255,210,120', km); X.save(); X.globalAlpha *= km; X.fillStyle = '#E3B552'; X.beginPath(); X.moveTo(x, y - 60); X.lineTo(x + 40, y + 40); X.lineTo(x - 40, y + 40); X.closePath(); X.fill(); X.restore();
  txt(X, 'सुमेरु (सोना)', x, y + 80, 28, { color: C.gold, k: km });
  // सूची
  names.slice().reverse().forEach((n, i) => {
    const ii = 6 - i, k = seg(lt, D * .3 + ii * D * .07, D * .3 + ii * D * .07 + .5);
    dot(X, 1220, 300 + i * 70, 14, cols[ii]);
    txt(X, n + ' का समुद्र', 1250, 300 + i * 70, 36, { align: 'left', k });
  });
  txt(X, 'व्यास भाष्य का भुवन', 1440, 210, 36, { color: C.gold, k: seg(lt, D * .3, D * .3 + .6) });
};
SCENES.body3 = (X, lt, D) => {
  person(X, 600, 900, 4, 'rgba(241,236,221,.12)');
  ['वात', 'पित्त', 'कफ', 'सात धातुएँ'].forEach((s, i) => txt(X, s, 600, 340 + i * 110, 46, { k: seg(lt, D * (.2 + i * .08), D * (.2 + i * .08) + .5), weight: 600 }));
  ['बैक्टीरिया', 'वायरस'].forEach((s, i) => { const k = seg(lt, D * (.5 + i * .1), D * (.5 + i * .1) + .5); txt(X, s, 1350, 420 + i * 140, 52, { k }); cross(X, 1560, 420 + i * 140, 60, C.red, k); });
};
SCENES.prize = (X, lt, D) => {
  const k = seg(lt, .4, D * .4);
  txt(X, '$' + Math.round(1000000 * eo(k)).toLocaleString('en-US'), CX, 380, 150, { weight: 700, color: C.gold, k: seg(lt, .3, .9) });
  txt(X, 'जेम्स रैंडी का इनाम · अलौकिक शक्ति दिखाओ', CX, 500, 38, { color: C.mute, k: seg(lt, .8, 1.5) });
  txt(X, 'डॉ. अब्राहम कोवूर, श्रीलंका: भी', CX, 580, 36, { color: C.mute, k: seg(lt, D * .45, D * .45 + .6) });
  txt(X, 'विजेता: 0', CX, 760, 110, { fam: 'Rozha One', k: seg(lt, D * .72, D * .72 + .6) });
};

// ---------- ५ कुंडलिनी ----------
SCENES.kundalini = (X, lt, D) => {
  const ev = [['योगसूत्र', 'कुंडलिनी ✕  चक्र ✕', C.red], ['तंत्र ग्रंथ', '8वीं–11वीं सदी', C.ink], ['हठयोग प्रदीपिका', '15वीं सदी', C.ink], ['षट्चक्र निरूपण', '16वीं सदी', C.ink], ['द सर्पेंट पावर', '1919', C.gold]];
  const k0 = seg(lt, .3, D * .9);
  line(X, 200, 560, 1720, 560, { color: 'rgba(241,236,221,.3)', w: 3, k: k0 });
  ev.forEach(([a, b2, col], i) => {
    const x = 260 + i * 350, k = seg(lt, D * (.08 + i * .15), D * (.08 + i * .15) + .6);
    dot(X, x, 560, 12 * ease(k), i ? C.gold : C.red);
    txt(X, a, x, 470 - (i % 2) * 0, 38, { weight: 600, k });
    txt(X, b2, x, 650, 32, { color: col, k });
  });
};
SCENES.chakracount = (X, lt, D) => {
  const counts = [4, 5, 6, 9, 16];
  const phase = lt / (D * .55) * counts.length;
  const final = seg(lt, D * .6, D * .75);
  const n = final > 0 ? 7 : counts[Math.min(counts.length - 1, Math.floor(phase))];
  const x = 640, top = 230, bot = 900;
  line(X, x, top, x, bot, { color: 'rgba(241,236,221,.4)', w: 6 });
  const rain = ['#C0392B', '#E67E22', '#F1C40F', '#27AE60', '#3498DB', '#3F51B5', '#8E44AD'];
  for (let i = 0; i < n; i++) {
    const y = bot - (i + .5) * (bot - top) / n;
    const col = final > 0 ? rain[i] : C.gold;
    dot(X, x, y, 20, col); if (final <= 0) glow(X, x, y, 40, '227,181,82', .4);
  }
  txt(X, n === 16 ? 'दर्जनों' : toDev(n) + ' चक्र', 1260, 380, 90, { fam: 'Rozha One', color: final > 0 ? C.ink : C.gold });
  txt(X, final > 0 ? 'आज के सात चक्र: 1919 की एक किताब से लोकप्रिय' : 'अलग-अलग ग्रंथ, अलग गिनती', 1260, 500, 34, { color: C.mute, max: 700 });
  txt(X, 'इंद्रधनुषी रंग: 20वीं सदी, पश्चिम', 1260, 640, 38, { color: C.gold, k: seg(lt, D * .78, D * .78 + .6) });
};
SCENES.metro = (X, lt, D) => {
  [4, 7, 12].forEach((n, i) => {
    const y = 340 + i * 200, k = seg(lt, D * (.1 + i * .2), D * (.1 + i * .2) + .7);
    line(X, 360, y, 1560, y, { color: ['#E07A5F', '#E3B552', '#7FA7D9'][i], w: 10, k });
    for (let j = 0; j < n; j++) { const x = 360 + j * 1200 / (n - 1); if ((x - 360) / 1200 <= eo(k)) { dot(X, x, y, 16, '#0B0D19'); ring(X, x, y, 16, C.ink, 5); } }
    txt(X, toDev(n) + ' स्टेशन', 240, y, 34, { align: 'right', k });
  });
  txt(X, 'एक ही लाइन?', CX, 960, 52, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.gopi = (X, lt, D) => { txt(X, '1967 · गोपी कृष्ण', CX, CY, 60, { k: seg(lt, .2, 1) }); };
SCENES.hyper = (X, lt, D) => {
  const fast = seg(lt, .2, D * .4);
  X.save(); X.strokeStyle = 'rgba(127,167,217,.85)'; X.lineWidth = 4; X.beginPath();
  for (let x = 200; x <= 1000; x += 4) { const y = 340 + 70 * Math.sin((x * .02) * (1 + 3 * fast) - lt * 8 * (1 + fast)); x === 200 ? X.moveTo(x, y) : X.lineTo(x, y); }
  X.stroke(); X.restore();
  txt(X, 'तेज़ साँस', 600, 220, 40, { weight: 600, k: seg(lt, .2, .8) });
  ['झनझनाहट', 'चक्कर', 'करंट जैसा'].forEach((s, i) => txt(X, s, 400 + i * 220, 520, 36, { color: C.mute, k: seg(lt, D * (.2 + i * .07), D * (.2 + i * .07) + .4) }));
  for (let i = 0; i < 30 * fast; i++) dot(X, 600 + (rnd(i + Math.floor(lt * 8)) - .5) * 700, 400 + (rnd(i + 40 + Math.floor(lt * 8)) - .5) * 160, 3, 'rgba(255,230,170,.7)');
  // गुरु का बुलबुला और डॉक्टर
  const k = seg(lt, D * .55, D * .55 + .6);
  X.save(); X.globalAlpha *= ease(k);
  card(X, 1180, 200, 560, 160, { r: 40 });
  txt(X, '"कुंडलिनी जाग रही है!"', 1460, 280, 40, { color: C.gold });
  X.restore();
  const k2 = seg(lt, D * .75, D * .75 + .6);
  X.save(); X.globalAlpha *= ease(k2);
  X.fillStyle = 'rgba(140,199,161,.25)'; X.fillRect(1400, 560, 120, 120); X.fillStyle = C.green; X.fillRect(1448, 580, 24, 80); X.fillRect(1420, 608, 80, 24);
  txt(X, 'डॉक्टर', 1460, 730, 34);
  arrow(X, 1000, 620, 1360, 620, { color: 'rgba(241,236,221,.4)', k: k2 });
  X.restore();
  cross(X, 1180, 620, 80, C.red, seg(lt, D * .85, D * .85 + .4));
};

// ---------- ६ योगिक उड़ान ----------
SCENES.tmstages = (X, lt, D) => {
  txt(X, 'TM-सिद्धि कोर्स का वादा', CX, 180, 40, { color: C.gold, k: seg(lt, D * .15, D * .15 + .6) });
  ['उछलना', 'हवा में ठहरना', 'उड़ना'].forEach((s, i) => {
    const k = seg(lt, D * (.45 + i * .13), D * (.45 + i * .13) + .5), x = 440 + i * 520;
    X.save(); X.globalAlpha *= ease(k);
    card(X, x - 220, 280, 440, 560);
    const lift = [20 * Math.abs(Math.sin(lt * 3)), 80, 160 + 20 * Math.sin(lt)][i];
    meditator(X, x, 700 - lift, .55, { glow: i ? .3 : 0 });
    line(X, x - 120, 712, x + 120, 712, { color: C.line });
    txt(X, 'चरण ' + toDev(i + 1), x, 330, 30, { color: C.mute });
    txt(X, s, x, 780, 40, { weight: 600 });
    X.restore();
  });
};
SCENES.hop = (X, lt, D) => {
  const hop = Math.max(0, Math.sin(lt * 4.2)) * 60;
  meditator(X, 600, 800 - hop, 1, {});
  line(X, 380, 812, 820, 812, { color: C.line, w: 3 });
  txt(X, 'चरण १ = मांसपेशियों से उछाल', 600, 920, 36, { color: C.mute, k: seg(lt, D * .6, D * .6 + .6) });
  txt(X, '50 वर्ष', 1380, 300, 90, { fam: 'Rozha One', k: seg(lt, .2, .9) });
  [['चरण २ का प्रमाण', '0'], ['चरण ३ का प्रमाण', '0']].forEach(([a, b2], i) => {
    const k = seg(lt, D * (.3 + i * .08), D * (.3 + i * .08) + .5);
    txt(X, a, 1300, 480 + i * 130, 40, { align: 'right', k }); txt(X, b2, 1400, 480 + i * 130, 70, { weight: 700, color: C.red, k, align: 'left' });
  });
};
SCENES.court = (X, lt, D) => {
  const sw = Math.max(0, Math.sin(Math.min(lt, 2.4) * 2.6)) * (lt < 2.4 ? 1 : 0);
  X.save(); X.translate(560, 560); X.rotate(-.5 + sw * .5);
  X.fillStyle = '#8A6A45'; X.fillRect(-20, -20, 260, 40); X.fillStyle = '#A88458'; X.fillRect(180, -70, 90, 140); X.restore();
  X.fillStyle = '#6B5236'; X.fillRect(440, 700, 300, 50);
  txt(X, '1987', 1300, 300, 80, { fam: 'Rozha One', k: seg(lt, .2, .9) });
  txt(X, 'क्रोपिंस्की बनाम महर्षि महेश योगी', 1300, 400, 38, { color: C.mute, k: seg(lt, .6, 1.3) });
  txt(X, '"उड़ना सिखाने का वादा झूठा"', 1300, 480, 40, { k: seg(lt, D * .35, D * .35 + .6) });
  txt(X, '$137,890', 1300, 640, 110, { weight: 700, color: C.gold, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.dc = (X, lt, D) => { txt(X, 'वॉशिंगटन, 1993', CX, CY, 60, { k: seg(lt, .2, 1) }); };
SCENES.trick = (X, lt, D) => {
  const rev = ease(seg(lt, D * .45, D * .65));
  const fx = 880, fy = 640;
  // पर्दा
  X.save(); X.globalAlpha *= 1 - .75 * rev;
  for (let i = 0; i < 14; i++) { X.fillStyle = i % 2 ? '#5A2E3A' : '#6A3646'; X.fillRect(560 + i * 44, 180, 44, 720); }
  X.restore();
  // लोहे की बाँह: पर्दे के पीछे से
  X.save(); X.globalAlpha *= rev;
  X.strokeStyle = C.red; X.lineWidth = 14; X.lineCap = 'round';
  X.beginPath(); X.moveTo(1400, 900); X.lineTo(1400, fy - 10); X.lineTo(fx + 40, fy - 10); X.stroke();
  X.fillStyle = C.red; X.fillRect(fx - 110, fy - 22, 220, 24);
  person(X, 1520, 900, 1.2, 'rgba(224,122,95,.8)');
  X.restore();
  meditator(X, fx, fy - 20, .95, { glow: .2 * (1 - rev) });
  line(X, 520, 900, 1440, 900, { color: C.line, w: 3 });
  txt(X, 'छिपी लोहे की बाँह', 1400, 300, 40, { color: C.red, k: seg(lt, D * .62, D * .62 + .5) });
  txt(X, 'छिपी सीट', fx, fy + 60, 34, { color: C.red, k: seg(lt, D * .7, D * .7 + .5) });
  txt(X, 'पीछे सहायक', 1520, 960, 30, { color: C.mute, k: seg(lt, D * .78, D * .78 + .5) });
};
SCENES.candles = (X, lt, D) => { txt(X, 'रोशनी हर दिशा से = परछाई ग़ायब', CX, CY, 50, { k: seg(lt, .2, 1) }); };

// ---------- ७ शरीर ----------
SCENES.turn = (X, lt, D) => {
  txt(X, 'असाधारण', CX, 440, 110, { fam: 'Rozha One', k: seg(lt, .2, 1) });
  txt(X, 'पर अलौकिक नहीं', CX, 620, 70, { color: C.gold, k: seg(lt, D * .5, D * .5 + .7) });
};
SCENES.thukdam = (X, lt, D) => {
  const draw = (y, live, label, col, k) => {
    X.save(); X.globalAlpha *= ease(k);
    card(X, 260, y - 120, 1400, 240);
    txt(X, label, 300, y - 80, 30, { align: 'left', color: C.mute });
    X.strokeStyle = col; X.lineWidth = 3; X.beginPath();
    for (let x = 300; x <= 1620; x += 3) { const ph = x * .09 - lt * 9; const yy = y + 20 + (live ? 30 * Math.sin(ph) * Math.sin(ph * .37 + 1) + 12 * Math.sin(ph * 2.3) : .8 * Math.sin(ph * 3)); x === 300 ? X.moveTo(x, yy) : X.lineTo(x, yy); }
    X.stroke(); X.restore();
  };
  txt(X, 'EEG · मस्तिष्क की गतिविधि', CX, 190, 40, { color: C.gold, k: seg(lt, .2, .9) });
  draw(420, true, 'जीवित व्यक्ति', 'rgba(127,167,217,.9)', seg(lt, D * .35, D * .35 + .6));
  draw(740, false, 'थुकदम में माने गए साधक (2021 अध्ययन)', 'rgba(224,122,95,.9)', seg(lt, D * .6, D * .6 + .6));
  txt(X, 'कोई गतिविधि नहीं मिली', CX, 960, 48, { weight: 600, color: C.red, k: seg(lt, D * .82, D * .82 + .5) });
};
SCENES.reasons = (X, lt, D) => { txt(X, 'ठंड · दुबला शरीर · चुनिंदा गिनती', CX, CY, 50, { k: seg(lt, .2, 1) }); };
SCENES.breath = (X, lt, D) => {
  const k = seg(lt, .3, D * .55), secs = Math.round(1743 * eo(k));
  ring(X, 560, 540, 260, 'rgba(241,236,221,.25)', 18);
  X.save(); X.strokeStyle = C.gold; X.lineWidth = 18; X.lineCap = 'round'; X.beginPath(); X.arc(560, 540, 260, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * eo(k) * .97); X.stroke(); X.restore();
  txt(X, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 560, 540, 120, { weight: 700 });
  txt(X, 'विटोमिर मारिचिच · 2025', 560, 880, 34, { color: C.mute, k: seg(lt, .6, 1.2) });
  const bars = [['शुद्ध ऑक्सीजन के बाद', 29.05, C.gold], ['बिना ऑक्सीजन', 11.58, C.blue]];
  bars.forEach(([n, m, col], i) => {
    const kk = seg(lt, D * (.45 + i * .2), D * (.45 + i * .2) + .8), y = 430 + i * 190;
    txt(X, n, 1000, y - 50, 34, { align: 'left', k: kk });
    X.fillStyle = col; X.fillRect(1000, y - 20, 700 * (m / 29.05) * eo(kk), 40);
    txt(X, i ? '~11:35' : '29:03', 1010 + 700 * (m / 29.05) * eo(kk), y, 34, { align: 'left', weight: 700, k: kk });
  });
  txt(X, 'खिलाड़ी, योगी नहीं', 1350, 860, 46, { fam: 'Rozha One', color: C.gold, k: seg(lt, .8, 1.6) });
};
SCENES.dive = (X, lt, D) => { txt(X, 'डाइव रिफ़्लेक्स', CX, CY, 60, { k: seg(lt, .2, 1) }); };
SCENES.ecg = (X, lt, D) => {
  const fl = seg(lt, D * .35, D * .45);
  X.save(); X.strokeStyle = fl > .5 ? C.red : C.green; X.lineWidth = 4; X.beginPath();
  for (let x = 160; x <= 1760; x += 2) {
    const ph = (x + lt * 260) % 360; let y = 520;
    if (fl < .5) { if (ph > 150 && ph < 160) y -= (ph - 150) * 16; else if (ph >= 160 && ph < 172) y += (ph - 166) * 18 - 50; else if (ph > 220 && ph < 260) y -= 22 * Math.sin((ph - 220) / 40 * Math.PI); }
    else { const p2 = (x + lt * 600) % 40; y = 520 + (p2 < 30 ? -p2 * 2 : (p2 - 30) * 6 - 60) + 30; }
    x === 160 ? X.moveTo(x, y) : X.lineTo(x, y);
  }
  X.stroke(); X.restore();
  txt(X, '1970 · "दिल रोक दिया"', CX, 220, 46, { k: seg(lt, .2, .9) });
  cross(X, 1300, 220, 50, C.red, seg(lt, D * .4, D * .5));
  txt(X, 'दिल रुका नहीं: ~300 बार प्रति मिनट फड़फड़ाहट', CX, 790, 42, { weight: 600, k: seg(lt, D * .45, D * .45 + .6) });
  txt(X, 'एट्रियल फ़्लटर · ख़तरनाक स्थिति', CX, 870, 38, { color: C.red, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.thermo = (X, lt, D) => {
  const k = eo(seg(lt, D * .3, D * .65)), temp = 37 + 1.3 * k;
  const x = 600, top = 200, bot = 820;
  rrect(X, x - 40, top, 80, bot - top, 40); X.fillStyle = 'rgba(241,236,221,.08)'; X.fill(); X.strokeStyle = 'rgba(241,236,221,.4)'; X.lineWidth = 3; X.stroke();
  dot(X, x, bot + 30, 70, C.red);
  const h = (bot - top - 60) * (.35 + .5 * k); X.fillStyle = C.red; X.fillRect(x - 20, bot - h, 40, h + 20);
  txt(X, temp.toFixed(1) + '°C', x + 260, bot - h, 80, { weight: 700, color: k > .9 ? C.red : C.ink });
  txt(X, 'तुम्मो', 1350, 280, 80, { fam: 'Rozha One', k: seg(lt, .2, .9) });
  txt(X, 'हल्का बुखार', 1350, 440, 46, { color: C.red, k: seg(lt, D * .55, D * .55 + .5) });
  txt(X, 'कारण: साँस की ख़ास तकनीक', 1350, 520, 38, { k: seg(lt, D * .65, D * .65 + .5) });
  txt(X, 'आम लोगों में भी बढ़ा ↑', 1350, 640, 38, { color: C.gold, k: seg(lt, D * .82, D * .82 + .5) });
};
SCENES.warning = (X, lt, D) => {
  const k = seg(lt, .2, .8);
  X.save(); X.globalAlpha *= ease(k); X.strokeStyle = C.gold; X.lineWidth = 12; X.lineJoin = 'round';
  X.beginPath(); X.moveTo(CX, 200); X.lineTo(CX + 170, 490); X.lineTo(CX - 170, 490); X.closePath(); X.stroke(); X.restore();
  txt(X, '!', CX, 380, 150, { weight: 700, color: C.gold, k });
  txt(X, 'तेज़ साँस + साँस रोकना = अचानक बेहोशी', CX, 640, 48, { weight: 600, k: seg(lt, D * .2, D * .2 + .6) });
  txt(X, 'पानी के पास जानलेवा', CX, 730, 44, { color: C.red, k: seg(lt, D * .45, D * .45 + .6) });
  txt(X, 'बिना निगरानी न आज़माएँ', CX, 820, 44, { k: seg(lt, D * .7, D * .7 + .6) });
};

// ---------- ८ कारोबार ----------
SCENES.money = (X, lt, D) => {
  for (let i = 0; i < 40; i++) {
    const fall = seg(lt, i * .08, i * .08 + 1.2), x = CX + (rnd(i) - .5) * 600, y = lerp(100, 760 - Math.floor(i / 8) * 26 - rnd(i + 3) * 20, eo(fall));
    if (fall <= 0) continue;
    X.save(); X.fillStyle = '#E3B552'; X.beginPath(); X.ellipse(x, y, 46, 14, 0, 0, 7); X.fill(); X.strokeStyle = '#8A6A2A'; X.lineWidth = 2; X.stroke(); X.restore();
  }
  txt(X, 'क्योंकि इनमें पैसा है', CX, 920, 60, { fam: 'Rozha One', k: seg(lt, D * .6, D * .6 + .6) });
};
SCENES.ladder = (X, lt, D) => {
  const prices = ['मुफ़्त', '₹ 2,000', '₹ 15,000', '₹ 60,000', '₹ 2,00,000', '?'];
  const goal = Math.min(5, Math.floor(seg(lt, D * .4, D) * 6));
  prices.forEach((p, i) => {
    const k = seg(lt, D * (.1 + i * .08), D * (.1 + i * .08) + .5), x = 300 + i * 240, y = 880 - i * 110;
    X.save(); X.globalAlpha *= ease(k);
    X.fillStyle = 'rgba(241,236,221,.08)'; X.fillRect(x, y, 230, 880 - y + 80 > 0 ? 960 - y : 0);
    X.fillStyle = 'rgba(241,236,221,.6)'; X.fillRect(x, y, 230, 4);
    txt(X, p, x + 115, y - 36, 34, { weight: 600, color: i ? C.gold : C.green });
    if (i > 1) { X.strokeStyle = C.mute; X.lineWidth = 4; X.strokeRect(x + 95, y + 30, 40, 32); X.beginPath(); X.arc(x + 115, y + 30, 14, Math.PI, 0); X.stroke(); }
    X.restore();
  });
  const gx = 300 + (goal + .5) * 240 + 240, gy = 880 - (goal + 1) * 110 - 40;
  if (lt > D * .4 && goal < 5) { X.fillStyle = C.gold; X.beginPath(); X.moveTo(gx, gy); X.lineTo(gx, gy - 80); X.lineTo(gx + 50, gy - 62); X.lineTo(gx, gy - 44); X.fill(); txt(X, 'मंज़िल', gx, gy + 30, 28, { color: C.gold }); }
  txt(X, 'हर लेवल पर एक "गुप्त तकनीक"', 1280, 960, 36, { color: C.mute, k: seg(lt, D * .6, D * .6 + .6) });
};
SCENES.blame = (X, lt, D) => {
  txt(X, 'अभ्यास किया', CX, 220, 46, { weight: 600, k: seg(lt, .2, .8) });
  arrow(X, CX, 270, 560, 480, { k: seg(lt, .4, 1.1), color: 'rgba(241,236,221,.4)' });
  arrow(X, CX, 270, 1360, 480, { k: seg(lt, D * .4, D * .4 + .6), color: 'rgba(241,236,221,.4)' });
  txt(X, 'फ़ायदा हुआ', 540, 540, 40, { k: seg(lt, .8, 1.4) });
  txt(X, 'गुरु की कृपा', 540, 620, 52, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .2, D * .2 + .5) });
  txt(X, 'नहीं हुआ', 1380, 540, 40, { k: seg(lt, D * .4, D * .4 + .5) });
  txt(X, 'आपकी कमी', 1380, 620, 52, { fam: 'Rozha One', color: C.red, k: seg(lt, D * .5, D * .5 + .5) });
  txt(X, 'गुरु कभी ग़लत साबित नहीं होता', CX, 880, 46, { weight: 600, k: seg(lt, D * .72, D * .72 + .6) });
};
SCENES.blindfold = (X, lt, D) => {
  const tape = seg(lt, D * .72, D * .82);
  blindFace(X, 640, 470, 1.6, { gap: 1, tape });
  const sight = seg(lt, D * .4, D * .55) * (1 - tape);
  X.save(); X.globalAlpha *= sight; X.strokeStyle = C.gold; X.lineWidth = 3; X.setLineDash([12, 10]);
  X.beginPath(); X.moveTo(620, 475); X.lineTo(560, 900); X.moveTo(660, 475); X.lineTo(760, 900); X.stroke(); X.restore();
  card(X, 480, 880, 360, 70, { r: 6 });
  txt(X, 'मिड-ब्रेन एक्टिवेशन', 1360, 300, 52, { fam: 'Rozha One', k: seg(lt, .2, .9) });
  txt(X, 'फ़ीस: हज़ारों रुपये', 1360, 390, 36, { color: C.mute, k: seg(lt, D * .15, D * .15 + .5) });
  txt(X, 'नाक के पास की झिरी से झाँकना', 1360, 560, 40, { color: C.gold, k: seg(lt, D * .45, D * .45 + .6) });
  txt(X, 'टेप लगाओ: शक्ति ग़ायब', 1360, 700, 46, { weight: 600, color: C.red, k: seg(lt, D * .82, D * .82 + .5) });
};
SCENES.burger = (X, lt, D) => { txt(X, 'मैकमाइंडफ़ुलनेस', CX, CY, 70, { k: seg(lt, .2, 1) }); };

// ---------- ९ पाँच सवाल ----------
const QS = ['पैसे की सीढ़ी?', 'गुप्त तकनीक?', 'चमत्कार का वादा?', 'अंधा विश्वास या अपना अनुभव?', 'सुरक्षित? डॉक्टर से दूर तो नहीं रखता?'];
SCENES.checklist = (X, lt, D, b, G) => {
  txt(X, 'किसी भी ध्यान-मार्ग को परखने के', CX, 150, 36, { color: C.mute, k: seg(G.t, .2, .9) });
  txt(X, 'पाँच सवाल', CX, 225, 70, { fam: 'Rozha One', color: C.gold, k: seg(G.t, .4, 1.2) });
  QS.forEach((q, i) => {
    let k = 0;
    if (G.k === 1) k = seg(lt, D * (.02 + i * .19), D * (.02 + i * .19) + .5); else if (G.k > 1) k = 1;
    const y = 360 + i * 120;
    X.save(); X.globalAlpha *= ease(k);
    card(X, 420, y - 48, 1080, 96, { r: 18 });
    txt(X, toDev(i + 1), 480, y, 44, { color: C.gold, weight: 700 });
    txt(X, q, 540, y, 42, { align: 'left' });
    X.restore();
  });
};

// ---------- १० बापूजी ----------
SCENES.bapuji = (X, lt, D) => {
  const p = ASSETS.photo, k = seg(lt, .2, 1.2);
  const z = 1 + .06 * lt / D, s = 640 / p.height * z;
  X.save(); X.globalAlpha *= ease(k);
  X.beginPath(); rrect(X, 220, 210, 600, 640, 16); X.clip();
  X.drawImage(p, 520 - p.width * s / 2, 530 - p.height * s / 2, p.width * s, p.height * s);
  X.restore();
  txt(X, 'असली तस्वीर · युवावस्था', 520, 900, 24, { color: C.mute, k });
  txt(X, 'दशरथभाई पटेल', 1330, 300, 76, { fam: 'Rozha One', k: seg(lt, .6, 1.4) });
  txt(X, 'जन्म 1956 · अखज, उत्तर गुजरात', 1330, 410, 36, { color: C.mute, k: seg(lt, D * .15, D * .15 + .6) });
  txt(X, 'पेशा: इनकम टैक्स वकील', 1330, 480, 36, { color: C.mute, k: seg(lt, D * .35, D * .35 + .6) });
  txt(X, 'जीवन का उद्देश्य क्या है?', 1330, 650, 54, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .7, D * .7 + .7) });
};
SCENES.discipline = (X, lt, D) => {
  // घड़ी 3 बजे
  const k = seg(lt, .2, .9); X.save(); X.globalAlpha *= ease(k);
  ring(X, 420, 420, 150, C.ink, 5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(X, 420 + Math.sin(a) * 130, 420 - Math.cos(a) * 130, 420 + Math.sin(a) * 145, 420 - Math.cos(a) * 145, { color: C.ink, w: 4 }); }
  line(X, 420, 420, 420, 310, { color: C.ink, w: 6 }); line(X, 420, 420, 500, 420, { color: C.gold, w: 8 });
  X.restore();
  txt(X, 'सुबह 3 बजे', 420, 640, 42, { weight: 600, k });
  // 12 घंटे का घेरा
  const k2 = seg(lt, D * .2, D * .5);
  for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI * 2; X.save(); X.strokeStyle = i / 12 < eo(k2) ? C.gold : 'rgba(241,236,221,.12)'; X.lineWidth = 26; X.beginPath(); X.arc(1000, 420, 150, a + .04, a + Math.PI / 6 - .04); X.stroke(); X.restore(); }
  txt(X, '12', 1000, 420, 70, { weight: 700, k: k2 });
  txt(X, 'हर रविवार, 12 घंटे ध्यान', 1000, 640, 42, { weight: 600, k: k2 });
  txt(X, '1997', 1560, 380, 90, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .55, D * .55 + .6) });
  txt(X, 'विश्व परिवर्तक ईश्वरीय विद्यालय', 1560, 480, 34, { k: seg(lt, D * .6, D * .6 + .6), max: 520 });
  txt(X, 'बापूजी', CX, 880, 90, { fam: 'Rozha One', k: seg(lt, D * .85, D * .85 + .6) });
};
SCENES.yoga2 = (X, lt, D) => {
  [[1, 'शरीर का योग', 'आसन · प्राणायाम', 'पहली सीढ़ी', 0], [2, 'आत्मा का योग', 'आत्मा + परमात्मा', 'असली मंज़िल', 1]].forEach(([n, h, s, tag, i]) => {
    const k = seg(lt, D * (.1 + i * .35), D * (.1 + i * .35) + .7), x = 520 + i * 880, y = 760 - i * 260;
    X.save(); X.globalAlpha *= ease(k);
    X.fillStyle = i ? 'rgba(227,181,82,.22)' : 'rgba(241,236,221,.08)'; X.fillRect(x - 300, y, 600, 1080 - y);
    X.fillStyle = i ? C.gold : 'rgba(241,236,221,.6)'; X.fillRect(x - 300, y, 600, 5);
    if (i) { glow(X, x, y - 150, 160, '255,226,160', .7); dot(X, x, y - 150, 10, '#FFF3D6'); } else meditator(X, x, y - 10, .5, {});
    txt(X, h, x, y + 70, 52, { fam: 'Rozha One', color: i ? C.gold : C.ink });
    txt(X, s, x, y + 135, 32, { color: C.mute });
    txt(X, tag, x, y + 190, 32, { weight: 600 });
    X.restore();
  });
};
SCENES.atma = (X, lt, D) => {
  const f = ease(seg(lt, D * .3, D * .8));
  meditator(X, CX, 860, 1.5, { alpha: 1 - .85 * f, glow: .2 });
  const px = CX, py = 860 - 236 * 1.5;
  glow(X, px, py, 60 + 260 * f, '255,236,190', .4 + .6 * f); dot(X, px, py, 7 + 5 * f, '#FFF8E8');
  txt(X, 'आत्मस्वरूप', 330, 300, 70, { fam: 'Rozha One', color: C.gold, k: seg(lt, .3, 1) });
  txt(X, 'देह का भान छूटे', 330, 400, 36, { color: C.mute, k: seg(lt, D * .3, D * .3 + .6) });
  txt(X, '"मैं प्रकाश-बिंदु आत्मा हूँ"', 1560, 760, 44, { k: seg(lt, D * .65, D * .65 + .6) });
};
SCENES.thirdeye = (X, lt, D) => {
  txt(X, 'बापूजी के अनुसार · लगभग 1998', CX, 150, 34, { color: C.mute, k: seg(lt, .2, .9) });
  txt(X, 'तीसरा नेत्र खुला', CX, 230, 64, { fam: 'Rozha One', color: C.gold, k: seg(lt, .5, 1.2) });
  const kL = seg(lt, D * .3, D * .3 + .6), kR = seg(lt, D * .55, D * .55 + .6);
  X.save(); X.globalAlpha *= ease(kL);
  card(X, 180, 330, 700, 600); blindFace(X, 530, 590, .9, {}); cross(X, 530, 590, 260, C.red, seg(lt, D * .42, D * .5));
  txt(X, 'पट्टी के पार पढ़ना', 530, 860, 40, { weight: 600 });
  X.restore();
  X.save(); X.globalAlpha *= ease(kR);
  card(X, 1040, 330, 700, 600, { fill: 'rgba(227,181,82,.06)', stroke: 'rgba(227,181,82,.4)' });
  meditator(X, 1390, 760, .7, { alpha: .5 });
  const ey = 760 - 236 * .7; glow(X, 1390, ey, 120 + 20 * Math.sin(lt * 2), '255,236,190', .9); dot(X, 1390, ey, 7, '#FFF8E8');
  txt(X, 'ज्ञान का नेत्र', 1390, 400, 44, { weight: 600, color: C.gold });
  txt(X, 'स्पष्टता · अनासक्ति · स्व-पहचान', 1390, 860, 32, { k: seg(lt, D * .75, D * .75 + .6) });
  X.restore();
};
SCENES.cosmos = (X, lt, D) => {
  const z = 1 + 2.5 * ease(seg(lt, 0, D * .7));
  for (let i = 0; i < 260; i++) {
    const a = rnd(i) * Math.PI * 2, r = Math.pow(rnd(i + 11), .7) * 900 / z;
    const x = CX + Math.cos(a) * r * 1.4, y = CY + Math.sin(a) * r * .55;
    dot(X, x, y, (1 + rnd(i + 4) * 2.5) / Math.sqrt(z) + .6, `rgba(${200 + rnd(i) * 55},${200 + rnd(i + 1) * 40},255,${.5 + .5 * rnd(i + 2)})`);
  }
  // सर्पिल आकाशगंगाएँ
  for (let gI = 0; gI < 6; gI++) {
    const gx = CX + (rnd(gI + 40) - .5) * 1500 / Math.sqrt(z), gy = CY + (rnd(gI + 50) - .5) * 800 / Math.sqrt(z);
    X.save(); X.translate(gx, gy); X.rotate(lt * .05 + gI); X.scale(1, .45);
    for (let j = 0; j < 120; j++) { const t2 = j / 120 * 4 * Math.PI, rr = 6 + j * 1.1 / Math.sqrt(z) * 1.6; dot(X, Math.cos(t2 + (j % 2) * Math.PI) * rr, Math.sin(t2 + (j % 2) * Math.PI) * rr, 1.8, 'rgba(230,220,255,.6)'); }
    glow(X, 0, 0, 40, '255,236,200', .8); X.restore();
  }
  txt(X, 'दिव्य दृष्टि', CX, 200, 70, { fam: 'Rozha One', color: C.gold, k: seg(lt, .3, 1) });
  txt(X, 'बापूजी का अनुभव-कथन', CX, 280, 34, { color: C.mute, k: seg(lt, .8, 1.5) });
  txt(X, '400+ पुस्तकों में लिखा', CX, 820, 42, { weight: 600, k: seg(lt, D * .4, D * .4 + .6) });
  card(X, CX - 360, 880, 720, 100, { fill: `rgba(10,11,20,${.6 * seg(lt, D * .7, D * .7 + .6)})`, stroke: `rgba(227,181,82,${.6 * seg(lt, D * .7, D * .7 + .6)})` });
  txt(X, 'पहले अनुभव, फिर विश्वास', CX, 930, 48, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .72, D * .72 + .6) });
};
SCENES.mantra = (X, lt, D) => {
  const k = seg(lt, .2, 1.4);
  for (let i = 0; i < 3; i++) ring(X, CX, 480, 160 + i * 70 + 20 * Math.sin(lt + i), 'rgba(227,181,82,.5)', 2, ease(k) * (1 - i * .25));
  glow(X, CX, 480, 200, '255,226,160', .5 * k);
  txt(X, 'परमशांति', CX, 480, 120, { fam: 'Rozha One', k });
  txt(X, 'महामंत्र', CX, 640, 54, { color: C.gold, k: seg(lt, .8, 1.8) });
  txt(X, 'बापूजी दशरथभाई पटेल की विधि', CX, 820, 34, { color: C.mute, k: seg(lt, D * .5, D * .5 + .7) });
};
const STEPS = ['सीधे बैठिए', '"परमशांति" बोलिए', 'मन ही मन याद', 'मैं प्रकाश-बिंदु हूँ', 'शांति को फैलाइए'];
SCENES.step = (X, lt, D, b) => {
  const n = b.n;
  STEPS.forEach((s, i) => {
    const on = i + 1 === n, done = i + 1 < n, y = 280 + i * 120;
    X.save(); X.globalAlpha *= on ? 1 : done ? .55 : .25;
    ring(X, 200, y, 32, on ? C.gold : C.ink, 3); txt(X, toDev(i + 1), 200, y, 34, { weight: 700, color: on ? C.gold : C.ink });
    txt(X, s, 260, y, on ? 42 : 36, { align: 'left', weight: on ? 600 : 400 });
    X.restore();
  });
  const fx = 1260, fy = 850;
  const breath = .5 + .5 * Math.sin(lt * 2 * Math.PI / 5);
  if (n === 1) { ring(X, fx, fy - 180, 260 + 30 * breath, 'rgba(127,167,217,.4)', 3); meditator(X, fx, fy, 1.1, {}); txt(X, 'साँस पर कोई ज़ोर नहीं', fx, 160, 40, { color: C.mute, k: seg(lt, D * .4, D * .4 + .6) }); }
  if (n === 2) {
    meditator(X, fx, fy, 1.1, {});
    const reps = Math.floor(lt / 1.4);
    for (let i = 0; i < 4; i++) { const ph = (lt / 1.4 - i * .25) % 1; if (ph < 0) continue; ring(X, fx, fy - 236 * 1.1, 40 + ph * 380, 'rgba(227,181,82,.7)', 3, 1 - ph); }
    txt(X, 'परमशांति', fx, 200, 70, { fam: 'Rozha One', color: C.gold, alpha: .6 + .4 * Math.sin(lt * 4.5) });
    txt(X, '× ५० – १००', fx + 340, 200, 40, { color: C.mute, k: seg(lt, D * .4, D * .4 + .5) });
  }
  if (n === 3) {
    meditator(X, fx, fy, 1.1, {});
    for (let i = 0; i < 4; i++) { const ph = 1 - ((lt / 1.6 + i * .25) % 1); ring(X, fx, fy - 236 * 1.1, 40 + ph * 300, 'rgba(227,181,82,.6)', 3, 1 - ph); }
    txt(X, '(मौन)', fx, 200, 46, { color: C.mute, k: seg(lt, .4, 1) });
  }
  if (n === 4) {
    const f = ease(seg(lt, 1, D * .7));
    meditator(X, fx, fy, 1.1, { alpha: 1 - .8 * f });
    const py = fy - 236 * 1.1; glow(X, fx, py, 80 + 200 * f, '255,236,190', .5 + .5 * f); dot(X, fx, py, 8, '#FFF8E8');
    txt(X, 'आत्मस्वरूप', fx, 160, 54, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .3, D * .3 + .6) });
  }
  if (n === 5) {
    const py = fy - 260; glow(X, fx, py, 100, '255,236,190', 1); dot(X, fx, py, 9, '#FFF8E8');
    ['घर', 'शहर', 'धरती', 'बेहद'].forEach((s, i) => {
      const k = seg(lt, D * (.08 + i * .14), D * (.08 + i * .14) + .8);
      ring(X, fx, py, 90 + i * 120 * eo(k), `rgba(227,181,82,${.7 - i * .12})`, 3, ease(k));
      txt(X, s, fx + (90 + i * 120) * .72, py - (90 + i * 120) * .72, 34, { k, color: i === 3 ? C.gold : C.ink });
    });
    txt(X, '"बेहद की परमशांति सोचो, बोलो, परमशांति मिल जाएगी।"', CX + 150, 1000, 38, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .62, D * .62 + .7) });
  }
};
const ANS = ['सब निःशुल्क · ज्ञान दान, महा दान', 'महामंत्र खुली किताबों में', 'न उड़ान, न पट्टी के पार पढ़ना', 'नियम: पहले अनुभव', 'न तेज़ साँस, न साँस रोकना'];
SCENES.pass = (X, lt, D, b, G) => {
  txt(X, 'वही पाँच सवाल', CX, 140, 40, { color: C.mute });
  txt(X, 'बापूजी का योग', CX, 210, 64, { fam: 'Rozha One', color: C.gold });
  QS.forEach((q, i) => {
    const y = 340 + i * 128;
    let k = 0;
    if (b.n === 1) k = i === 0 ? seg(lt, D * .15, D * .15 + .6) : 0;
    else k = i === 0 ? 1 : seg(lt, D * (.02 + (i - 1) * .22), D * (.02 + (i - 1) * .22) + .6);
    X.save(); X.globalAlpha *= .35 + .65 * ease(k);
    card(X, 180, y - 52, 1560, 104, { r: 18, stroke: k > .5 ? 'rgba(140,199,161,.5)' : 'rgba(241,236,221,.14)' });
    txt(X, q, 230, y, 36, { align: 'left', color: C.mute });
    txt(X, ANS[i], 1080, y, 40, { align: 'left', weight: 600, k });
    tick(X, 1680, y, 50, C.green, k);
    X.restore();
  });
};
SCENES.study = (X, lt, D) => {
  const quiet = ease(seg(lt, D * .4, D * .8));
  brain(X, 700, 560, 1.3, { regions: { dmn: 1 - .85 * quiet } });
  const beat = (lt % 1.1) / 1.1;
  txt(X, '"एक"', 1420, 400, 80, { fam: 'Rozha One', color: C.gold, alpha: lt > D * .3 ? .4 + .6 * (1 - beat) : 0 });
  txt(X, 'मन ही मन एक शब्द दोहराना', 1420, 520, 36, { k: seg(lt, D * .25, D * .25 + .6) });
  txt(X, '23 लोग · पहले कभी ध्यान नहीं किया', 1420, 600, 32, { color: C.mute, k: seg(lt, D * .3, D * .3 + .6) });
  txt(X, '"मंत्र प्रभाव"', 1420, 760, 56, { fam: 'Rozha One', color: C.green, k: seg(lt, D * .82, D * .82 + .5) });
};
SCENES.invite = (X, lt, D) => {
  [[520, 'विज्ञान नापता है', 'मन की शांति', C.blue, .05], [1400, 'साधक परखता है', 'आत्मा का अनुभव', C.gold, .3]].forEach(([x, a, s, col, f]) => {
    const k = seg(lt, D * f, D * f + .6);
    X.save(); X.globalAlpha *= ease(k); card(X, x - 360, 260, 720, 340);
    txt(X, a, x, 360, 40, { color: C.mute }); txt(X, s, x, 470, 64, { fam: 'Rozha One', color: col }); X.restore();
  });
  txt(X, '"किसी की बात मत मानो, ख़ुद बैठकर देखो।"', CX, 800, 52, { fam: 'Rozha One', k: seg(lt, D * .6, D * .6 + .7) });
  txt(X, 'बापूजी का निमंत्रण', CX, 880, 32, { color: C.gold, k: seg(lt, D * .7, D * .7 + .6) });
};
SCENES.doctor = (X, lt, D) => {
  const k = seg(lt, .2, .9);
  X.save(); X.globalAlpha *= ease(k); X.fillStyle = 'rgba(140,199,161,.2)'; rrect(X, CX - 90, 230, 180, 180, 30); X.fill();
  X.fillStyle = C.green; X.fillRect(CX - 20, 260, 40, 120); X.fillRect(CX - 60, 300, 120, 40); X.restore();
  txt(X, 'ध्यान दवा का विकल्प नहीं', CX, 560, 72, { fam: 'Rozha One', k: seg(lt, .5, 1.2) });
  txt(X, 'गंभीर तकलीफ़ हो, तो डॉक्टर से ज़रूर मिलिए', CX, 680, 42, { color: C.mute, k: seg(lt, D * .4, D * .4 + .6) });
};

// ---------- ११ अभ्यास और अंत ----------
SCENES.practice = (X, lt, D, b, G) => {
  // पूरा पर्दा और गहरा; बीच में साँस के साथ फैलता-सिकुड़ता प्रकाश
  X.save(); X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(0, 0, W, H); X.restore();
  const br = .5 + .5 * Math.sin(G.t * 2 * Math.PI / 8 - Math.PI / 2);
  glow(X, CX, CY, 160 + 220 * br, '255,230,180', .55 + .3 * br);
  dot(X, CX, CY, 6 + 3 * br, '#FFF8E8');
  if (G.k === 0) txt(X, 'परमशांति', CX, CY + 300, 54, { fam: 'Rozha One', color: C.gold, k: seg(lt, D * .5, D * .5 + 1.2), alpha: .85 });
  if (G.k === 1) {
    const f = seg(lt, D * .45, D * .7);
    for (let i = 0; i < 3; i++) ring(X, CX, CY, 220 + i * 170 * f + 40 * br, 'rgba(227,181,82,.35)', 2, f * (1 - i * .25));
  }
  if (G.k === 2) txt(X, 'यही अनुभव, आपकी कसौटी', CX, CY + 300, 46, { color: C.ink, k: seg(lt, D * .3, D * .3 + 1) });
};
SCENES.outro = (X, lt, D, b, G) => {
  if (G.k === 0) {
    txt(X, 'ध्यान का असली फ़ायदा मुफ़्त है', CX, 200, 64, { fam: 'Rozha One', k: seg(lt, .2, 1) });
    const rows = [['१० दिन का बेहद ज्ञान कोर्स', 'निःशुल्क · paramshantiblogs.org'], ['रोज़ लाइव ध्यान', 'सुबह 5:30 (सोम–शनि) · रात 10:00 (सोम–शुक्र)'], ['400+ पुस्तकें', 'निःशुल्क'], ['YouTube', 'Bapuji Dashrathbhai Patel']];
    rows.forEach(([a, s], i) => {
      const k = seg(lt, D * (.3 + i * .1), D * (.3 + i * .1) + .6), y = 380 + i * 130;
      X.save(); X.globalAlpha *= ease(k); card(X, 380, y - 52, 1160, 104, { r: 18 });
      txt(X, a, 430, y, 40, { align: 'left', weight: 600, color: C.gold }); txt(X, s, 1500, y, 32, { align: 'right', color: C.ink });
      X.restore();
    });
    txt(X, 'पहले अनुभव कीजिए, फिर विश्वास', CX, 960, 46, { fam: 'Rozha One', k: seg(lt, D * .8, D * .8 + .6) });
  } else {
    const k = seg(lt, .1, 1.4), out = clamp((D - lt - .3) / 2);
    X.save(); X.globalAlpha *= out;
    glow(X, CX, 470, 240, '255,226,160', .5 * k);
    txt(X, 'परमशांति', CX, 470, 150, { fam: 'Rozha One', k });
    txt(X, 'बापूजी दशरथभाई पटेल · विश्व परिवर्तक ईश्वरीय विद्यालय, अहमदाबाद', CX, 680, 30, { color: C.mute, k: seg(lt, 1.2, 2.2) });
    txt(X, 'इस फ़िल्म में बापूजी के आध्यात्मिक अनुभव उनके अपने कथन के रूप में रखे गए हैं; वैज्ञानिक तथ्य स्रोतों सहित।', CX, 960, 24, { color: C.dim, k: seg(lt, 1.5, 2.5) });
    X.restore();
  }
};
