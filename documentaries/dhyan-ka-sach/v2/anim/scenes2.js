// संस्करण 2 के दृश्य-ग्राफ़िक्स: फ़ुटेज के ऊपर टाइपोग्राफ़ी, कार्ड, श्लोक, आँकड़े।
// हर फ़ंक्शन: (X, lt, D, b). b.marks = वाक्यों के आरंभ (कथन का अनुपात), b.vo = कथन की अवधि, b.tf = "सच:" का अनुपात।
const S2 = {};
const CX = W / 2, CY = H / 2;
const GOLD = '#E8C27A', INK = '#F4EFE4', MUTE = 'rgba(244,239,228,.72)', RED = '#E2725B', GREEN = '#9FD3AE';
// कथन में k-वें वाक्य का समय
const M = (b, k) => (b.marks[Math.min(k, b.marks.length - 1)] || 0) * b.vo;
const at2 = (b, f) => f * b.vo;

function scrim(X, side = 'left', a = .75, w = .62) {
  let g;
  if (side === 'left') { g = X.createLinearGradient(0, 0, W * w, 0); }
  else if (side === 'right') { g = X.createLinearGradient(W, 0, W * (1 - w), 0); }
  else if (side === 'bottom') { g = X.createLinearGradient(0, H, 0, H * (1 - w)); }
  else { g = X.createLinearGradient(0, 0, 0, H * w); }
  g.addColorStop(0, `rgba(3,4,9,${a})`); g.addColorStop(1, 'rgba(3,4,9,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
}
function full(X, a) { X.fillStyle = `rgba(3,4,9,${a})`; X.fillRect(0, 0, W, H); }
function glass(X, x, y, w, h, k = 1, o = {}) {
  if (k <= 0) return;
  X.save(); X.globalAlpha *= ease(clamp(k));
  rrect(X, x, y + (1 - eo(clamp(k))) * 24, w, h, o.r || 18);
  X.fillStyle = o.fill || 'rgba(8,10,20,.62)'; X.fill();
  X.strokeStyle = o.stroke || 'rgba(255,255,255,.14)'; X.lineWidth = 1.5; X.stroke();
  if (o.accent) { X.fillStyle = o.accent; X.fillRect(x, y + (1 - eo(clamp(k))) * 24 + 18, 4, h - 36); }
  X.restore();
}
function label(X, s, x, y, k, col = GOLD, size = 24) {
  txt(X, s, x, y, size, { align: 'left', weight: 600, color: col, k });
}
function kicker(X, s, x, y, k, col = GOLD) {
  if (k <= 0) return;
  X.save(); X.globalAlpha *= ease(clamp(k));
  X.fillStyle = col; X.fillRect(x, y - 2, 46 * eo(clamp(k)), 3);
  X.restore();
  txt(X, s, x + 60, y, 24, { align: 'left', weight: 600, color: col, k });
}
function wrapLeft(X, s, x, y, size, k, o = {}) { txt(X, s, x, y, size, { align: 'left', max: o.max || 760, lh: o.lh || 1.3, vcenter: false, ...o, k }); }
function stamp(X, s, x, y, k, col = RED) {
  if (k <= 0) return;
  const e = eo(clamp(k)), sc = 1.6 - .6 * e;
  X.save(); X.translate(x, y); X.rotate(-.12); X.scale(sc, sc); X.globalAlpha *= clamp(k * 1.5);
  X.strokeStyle = col; X.lineWidth = 5; rrect(X, -110, -44, 220, 88, 10); X.stroke();
  txt(X, s, 0, 2, 52, { color: col, weight: 700 });
  X.restore();
}
function strike(X, x, y, w, k, col = RED) { if (k <= 0) return; line(X, x, y, x + w * eo(clamp(k)), y, { color: col, w: 5 }); }

// ऊपर-बाएँ अध्याय-निशान, नीचे-बाएँ स्रोत
function overlay2(X, b, lt, D) {
  if (b.v === 'chapter' || b.ch === 0 || b.v === 'practice' || b.v === 'outro') return;
  X.save(); X.globalAlpha = .8 * clamp(lt / .8) * clamp((D - lt) / .5);
  txt(X, `${toDev(b.ch)}  ${TL.chapters[b.ch]}`, 72, 66, 24, { align: 'left', color: MUTE, weight: 600 });
  X.restore();
  if (b.src) {
    const k = seg(lt, 1, 1.8) * clamp((D - lt) / .5);
    X.save(); X.globalAlpha = k;
    X.fillStyle = 'rgba(3,4,9,.55)'; const w = measure(X, b.src, 22) + 64; rrect(X, 56, 984, w, 44, 22); X.fill();
    dot(X, 82, 1006, 5, GOLD);
    txt(X, b.src, 100, 1006, 22, { align: 'left', color: INK });
    X.restore();
  }
}
S2._missing = (X, lt, D, b) => txt(X, b.v, CX, CY, 60, { color: RED });

// अध्याय-कार्ड: धुँधली पृष्ठभूमि पर
S2.chapter = (X, lt, D, b) => {
  full(X, .25);
  const k = seg(lt, .15, .8);
  txt(X, 'अध्याय ' + toDev(b.ch), CX, 430, 28, { color: GOLD, weight: 600, k });
  line(X, CX - 140 * eo(k), 478, CX + 140 * eo(k), 478, { color: 'rgba(232,194,122,.7)', w: 2 });
  txt(X, b.title, CX, 570, 104, { fam: 'Rozha One', k: seg(lt, .35, 1.1) });
};

// ० शुरुआत
S2.feed = (X, lt, D, b) => {
  scrim(X, 'right', .55, .55);
  const ads = [['तीसरी आँख खोलें', '₹ 4,999'], ['कुंडलिनी जागरण · लेवल 3', '₹ 25,000'], ['मिड-ब्रेन एक्टिवेशन', '₹ 12,000'], ['ध्यान से उड़ना सीखें', 'अभी बुक करें']];
  ads.forEach(([a, p], i) => {
    const k = seg(lt, M(b, i + 1) - .2, M(b, i + 1) + .6);
    const y = 170 + i * 150 - lt * 6, x = 1180 + (i % 2) * 70;
    glass(X, x, y, 560, 112, k, { accent: RED });
    txt(X, a, x + 36, y + 42 + (1 - eo(k)) * 24, 34, { align: 'left', weight: 600, k });
    txt(X, p, x + 36, y + 84 + (1 - eo(k)) * 24, 26, { align: 'left', color: GOLD, k });
  });
  txt(X, 'प्रतीकात्मक विज्ञापन', 1700, 1030, 20, { color: MUTE, k: seg(lt, 2, 3) });
};
S2.seeker = (X, lt, D, b) => {
  scrim(X, 'bottom', .7, .5);
  txt(X, 'किस पर भरोसा करें?', CX, 900, 72, { fam: 'Rozha One', k: seg(lt, M(b, 1), M(b, 1) + .8) });
};
S2.three = (X, lt, D, b) => {
  full(X, .2);
  const imgs = ['s18', 's12', 's09'];
  b.items.forEach(([h, s], i) => {
    const k = seg(lt, M(b, 1) + i * .7, M(b, 1) + i * .7 + .8);
    const x = 210 + i * 520, y = 230;
    const im = CACHE_IMG(imgs[i]);
    X.save(); X.globalAlpha *= ease(k); rrect(X, x, y + (1 - eo(k)) * 30, 460, 520, 18); X.clip();
    if (im) { const s = 520 / im.height * 1.05; X.drawImage(im, x + 230 - im.width * s / 2, y - 10, im.width * s, im.height * s); }
    const g = X.createLinearGradient(0, y + 260, 0, y + 520); g.addColorStop(0, 'rgba(3,4,9,0)'); g.addColorStop(1, 'rgba(3,4,9,.9)'); X.fillStyle = g; X.fillRect(x, y, 460, 540);
    X.restore();
    txt(X, h, x + 230, y + 420, 56, { fam: 'Rozha One', k });
    txt(X, s, x + 230, y + 478, 28, { color: GOLD, k });
  });
  txt(X, 'बापूजी दशरथभाई पटेल का परमशांति योग', CX, 880, 40, { weight: 600, k: seg(lt, M(b, 2), M(b, 2) + .8) });
};
S2.title2 = (X, lt, D, b) => {
  scrim(X, 'top', .55, .6);
  const k = seg(lt, .2, 1.6);
  txt(X, 'परमशांति', CX, 330, 190, { fam: 'Rozha One', k });
  line(X, CX - 220 * eo(seg(lt, 1, 2)), 460, CX + 220 * eo(seg(lt, 1, 2)), 460, { color: 'rgba(232,194,122,.8)', w: 2 });
  txt(X, 'भ्रम से सत्य तक', CX, 530, 54, { color: GOLD, weight: 400, k: seg(lt, 1.2, 2.2) });
};

// १ भ्रम
S2.myth = (X, lt, D, b) => {
  scrim(X, 'left', .88, .7);
  const x = 120, tT = (b.tf || .45) * b.vo;
  kicker(X, `भ्रम  ${toDev(b.n)} / ६`, x, 230, seg(lt, .2, .9), RED);
  const k1 = seg(lt, .5, 1.3);
  wrapLeft(X, b.claim, x, 330, 58, k1, { fam: 'Rozha One', max: 820, color: INK });
  const lines = measure(X, b.claim, 58, 400, 'Rozha One') > 820 ? 2 : 1;
  for (let i = 0; i < lines; i++) strike(X, x, 335 + i * 75, Math.min(820, measure(X, b.claim, 58, 400, 'Rozha One') / lines + 40), seg(lt, tT - 1.4 + i * .2, tT - .6 + i * .2));
  stamp(X, 'भ्रम', x + 900, 200, seg(lt, tT - 1.2, tT - .7));
  const k2 = seg(lt, tT, tT + .8), y2 = 440 + lines * 75;
  glass(X, x - 24, y2 - 10, 900, 230, k2, { accent: GREEN, fill: 'rgba(6,14,10,.6)' });
  label(X, 'सच', x + 10, y2 + 40, k2, GREEN, 28);
  wrapLeft(X, b.truth, x + 10, y2 + 110, 44, k2, { max: 840, weight: 600 });
};
S2.ladder = (X, lt, D, b) => {
  scrim(X, 'bottom', .75, .55);
  const steps = ['लेवल 1 · मुफ़्त', 'लेवल 2 · ₹ 15,000', 'लेवल 3 · ₹ 60,000', 'लेवल 4 · "गुप्त तकनीक"'];
  steps.forEach((s, i) => { const k = seg(lt, M(b, 1) + i * .6, M(b, 1) + i * .6 + .6); glass(X, 140 + i * 420, 800 - i * 70, 380, 84, k, { accent: i ? GOLD : GREEN }); txt(X, s, 330 + i * 420, 842 - i * 70 + (1 - eo(k)) * 24, 30, { weight: 600, k }); });
  txt(X, 'ऊँची फ़ीस = गहरा ध्यान?  प्रमाण: कोई नहीं', CX, 1000, 40, { weight: 700, color: RED, k: seg(lt, M(b, 2), M(b, 2) + .8) });
};

// २ विज्ञान
S2.funnel = (X, lt, D, b) => {
  full(X, .25);
  const k = ease(seg(lt, at2(b, .45), at2(b, .8)));
  const N = 1900;
  for (let i = 0; i < N; i++) {
    if (i % 404 === 0) continue;
    const gx = 160 + (i % 70) * 17, gy = 230 + Math.floor(i / 70) * 17;
    const show = seg(lt, .2 + (i / N) * 2.5, .5 + (i / N) * 2.5);
    if (k < 1 && show > 0) dot(X, gx, gy, 3.6, `rgba(244,239,228,${.5 * show * (1 - k)})`);
  }
  for (let j = 0; j < 47; j++) {
    const i = (j * 40) % N, gx = 160 + (i % 70) * 17, gy = 230 + Math.floor(i / 70) * 17;
    const tx = 1500 + (j % 7) * 30, ty = 520 + Math.floor(j / 7) * 30;
    dot(X, lerp(gx, tx, k), lerp(gy, ty, k), 5 + 2 * k, GOLD);
  }
  const n = k < .03 ? 19000 : Math.round(lerp(19000, 47, k));
  txt(X, n.toLocaleString('en-IN'), 1600, 330, 120, { weight: 700, color: k > .95 ? GOLD : INK, k: seg(lt, .3, 1) });
  txt(X, k > .95 ? 'अच्छी गुणवत्ता के परीक्षण' : 'शोध-पत्र छाने गए', 1600, 420, 32, { color: MUTE, k: seg(lt, .3, 1) });
  glass(X, 1240, 800, 620, 150, seg(lt, at2(b, .78), at2(b, .78) + .7), { accent: GREEN });
  txt(X, 'चिंता · अवसाद · दर्द: मध्यम सुधार', 1550, 875, 34, { weight: 600, k: seg(lt, at2(b, .78), at2(b, .78) + .7) });
};
S2.dmn = (X, lt, D, b) => {
  scrim(X, 'right', .7, .6);
  const quiet = ease(seg(lt, M(b, 3), M(b, 3) + 2.5));
  brain(X, 640, 560, 1.4, { regions: { dmn: 1 - .85 * quiet }, fill: 'rgba(127,167,217,.12)' });
  kicker(X, 'डिफ़ॉल्ट मोड नेटवर्क', 1180, 300, seg(lt, .4, 1.2));
  ['मैं', 'मेरा', 'मुझे'].forEach((w, i) => { const k = seg(lt, M(b, 1) + i * .35, M(b, 1) + i * .35 + .4); glass(X, 1180 + i * 200, 380, 170, 96, k * (1 - .6 * quiet)); txt(X, w, 1265 + i * 200, 428, 44, { weight: 600, k, alpha: 1 - .6 * quiet }); });
  wrapLeft(X, 'चिंता और उधेड़बुन का बड़ा स्रोत', 1180, 580, 38, seg(lt, M(b, 2), M(b, 2) + .7), { max: 640 });
  wrapLeft(X, 'ध्यान में: शांत', 1180, 690, 52, seg(lt, M(b, 3), M(b, 3) + .7), { fam: 'Rozha One', color: GREEN });
};
S2.risk = (X, lt, D, b) => {
  full(X, .3);
  txt(X, 'लगभग 8%', 420, 330, 140, { weight: 700, color: RED, k: seg(lt, M(b, 1), M(b, 1) + .7) });
  txt(X, 'साधकों में कोई दुष्प्रभाव', 420, 430, 34, { color: MUTE, k: seg(lt, M(b, 1), M(b, 1) + .7) });
  const cols = [['जोखिम ज़्यादा', ['लंबे सत्र', 'अकेले', 'गहन रिट्रीट', 'ज़ोर लगाने वाले अभ्यास'], RED, 2], ['जोखिम कम', ['छोटे सत्र', 'समूह में', 'कोमल अभ्यास', 'मार्गदर्शन'], GREEN, 4]];
  cols.forEach(([h, items, col, mk], c) => {
    const k = seg(lt, M(b, mk) - .3, M(b, mk) + .5), x = 860 + c * 520;
    glass(X, x, 220, 470, 560, k, { accent: col });
    txt(X, h, x + 40, 290, 38, { align: 'left', weight: 700, color: col, k });
    items.forEach((s, i) => txt(X, '·  ' + s, x + 40, 380 + i * 90, 36, { align: 'left', k: seg(lt, M(b, mk) + i * .3, M(b, mk) + i * .3 + .5) }));
  });
};
S2.criteria = (X, lt, D, b) => {
  full(X, .2);
  txt(X, 'सही कसौटी', CX, 230, 84, { fam: 'Rozha One', k: seg(lt, .2, 1) });
  ['सरल', 'सुरक्षित', 'खुली', 'मुफ़्त', 'अनुभव से परखी'].forEach((s, i) => {
    const k = seg(lt, at2(b, .12 + i * .1), at2(b, .12 + i * .1) + .5), x = 200 + i * 310;
    glass(X, x, 420, 280, 220, k);
    tick(X, x + 140, 490 + (1 - eo(k)) * 24, 60, GREEN, k);
    txt(X, s, x + 140, 590 + (1 - eo(k)) * 24, 34, { weight: 600, k });
  });
  txt(X, 'अब इसी कसौटी पर, एक विधि', CX, 820, 42, { color: GOLD, k: seg(lt, M(b, 1), M(b, 1) + .7) });
};

// ३ बापूजी
S2.bapuji = (X, lt, D, b) => {
  scrim(X, 'right', .85, .6);
  const im = window.BAPU, k = seg(lt, .3, 1.3);
  if (im) {
    X.save(); X.globalAlpha *= ease(k);
    const z = 1 + .05 * lt / D, s = 640 / im.height * z;
    rrect(X, 180, 200, 600, 660, 14); X.fillStyle = '#F4EFE4'; X.fill();
    X.beginPath(); rrect(X, 196, 216, 568, 628, 8); X.clip();
    X.drawImage(im, 480 - im.width * s / 2, 530 - im.height * s / 2, im.width * s, im.height * s);
    X.restore();
    txt(X, 'असली तस्वीर · युवावस्था', 480, 900, 22, { color: MUTE, k });
  }
  kicker(X, 'बापूजी', 1060, 300, seg(lt, .6, 1.3));
  txt(X, 'दशरथभाई पटेल', 1060, 390, 82, { align: 'left', fam: 'Rozha One', k: seg(lt, .8, 1.6) });
  txt(X, 'जन्म 1956 · अखज, उत्तर गुजरात', 1060, 480, 34, { align: 'left', color: MUTE, k: seg(lt, M(b, 0) + 2, M(b, 0) + 2.7) });
  txt(X, 'पेशा: इनकम टैक्स वकील', 1060, 535, 34, { align: 'left', color: MUTE, k: seg(lt, M(b, 0) + 3.5, M(b, 0) + 4.2) });
  txt(X, 'जीवन का उद्देश्य क्या है?', 1060, 680, 54, { align: 'left', fam: 'Rozha One', color: GOLD, k: seg(lt, M(b, 2), M(b, 2) + .8) });
};
S2.discipline2 = (X, lt, D, b) => {
  scrim(X, 'bottom', .8, .45);
  const rows = [['1987', 'आत्म-स्मृति का ध्यान, कई बार 12-12 घंटे', 0], ['1997', 'विश्व परिवर्तक ईश्वरीय विद्यालय', 1], ['आज', '400+ निःशुल्क पुस्तकें · रोज़ लाइव ध्यान · 2 करोड़+', 2]];
  rows.forEach(([y, s, mk], i) => {
    const k = seg(lt, M(b, mk) + .2, M(b, mk) + 1), x = 120 + i * 590;
    glass(X, x, 820, 560, 150, k, { accent: GOLD });
    txt(X, y, x + 36, 868 + (1 - eo(k)) * 24, 44, { align: 'left', fam: 'Rozha One', color: GOLD, k });
    txt(X, s, x + 36, 925 + (1 - eo(k)) * 24, 26, { align: 'left', k, max: 500 });
  });
};
S2.yoga2 = (X, lt, D, b) => {
  scrim(X, 'top', .7, .5);
  txt(X, 'शरीर का योग', 600, 170, 52, { fam: 'Rozha One', k: seg(lt, .4, 1.1) });
  txt(X, 'पहली सीढ़ी', 600, 235, 30, { color: MUTE, k: seg(lt, .6, 1.3) });
  arrow(X, 830, 180, 1060, 180, { color: GOLD, w: 3, k: seg(lt, M(b, 1) - .5, M(b, 1)) });
  txt(X, 'आत्मा का योग', 1320, 170, 52, { fam: 'Rozha One', color: GOLD, k: seg(lt, M(b, 1), M(b, 1) + .7) });
  txt(X, 'आत्मा + परमात्मा · असली मंज़िल', 1320, 235, 30, { color: MUTE, k: seg(lt, M(b, 1) + .3, M(b, 1) + 1) });
};
S2.four = (X, lt, D, b) => {
  scrim(X, 'left', .8, .55);
  kicker(X, 'परमशांति महामंत्र', 120, 220, seg(lt, .3, 1));
  ['शब्द: "परमशांति" बोलना', 'मौन: मन ही मन याद', 'आत्मस्वरूप: मैं प्रकाश-बिंदु', 'बेहद: शांति का फैलाव'].forEach((s, i) => {
    const k = seg(lt, M(b, 2) + i * .9, M(b, 2) + i * .9 + .6), y = 330 + i * 140;
    glass(X, 110, y, 680, 110, k, { accent: GOLD });
    txt(X, toDev(i + 1), 170, y + 56 + (1 - eo(k)) * 24, 52, { fam: 'Rozha One', color: GOLD, k });
    txt(X, s, 230, y + 56 + (1 - eo(k)) * 24, 34, { align: 'left', weight: 600, k });
  });
};

// ४ शास्त्र
const STEPN = ['', 'पहली सीढ़ी · शब्द', 'दूसरी सीढ़ी · मौन', 'तीसरी सीढ़ी · आत्मस्वरूप', 'चौथी सीढ़ी · बेहद'];
S2.verse = (X, lt, D, b) => {
  scrim(X, b.lamp ? 'left' : 'left', .85, .72);
  const x = 120;
  kicker(X, b.step ? STEPN[b.step] : (b.source ? 'शक्ति का स्रोत' : 'लक्ष्य'), x, 200, seg(lt, .2, .9));
  b.skt.forEach((s, i) => {
    if (!s) return;
    const t0 = i === 0 ? M(b, 1) - .6 : at2(b, .55);
    const k = seg(lt, Math.max(.4, t0), Math.max(.4, t0) + 1.2);
    typeTxt(X, s, x, 310 + i * 150, s.length > 24 ? 50 : 64, k, { align: 'left', fam: 'Tiro Devanagari Sanskrit', color: i ? INK : GOLD });
    if (b.ref[i]) txt(X, '— ' + b.ref[i], x, 370 + i * 150, 26, { align: 'left', color: MUTE, k });
  });
  const km = seg(lt, at2(b, .35), at2(b, .35) + .8);
  glass(X, x - 24, 700, 860, 150, km, { accent: GOLD });
  wrapLeft(X, b.mean, x + 10, 750, 36, km, { max: 800, weight: 600 });
  if (b.expand) { const f = seg(lt, at2(b, .5), D); for (let i = 0; i < 4; i++) ring(X, 1450, 540, 30 + i * 110 * eo(f), 'rgba(232,194,122,.6)', 2, f * (1 - i * .2)); glow(X, 1450, 540, 60, '255,236,190', .9); }
};
S2.bow = (X, lt, D, b) => {
  scrim(X, 'bottom', .85, .5);
  typeTxt(X, 'प्रणवो धनुः शरो ह्यात्मा ब्रह्म तल्लक्ष्यमुच्यते', CX, 780, 54, seg(lt, .5, 3), { fam: 'Tiro Devanagari Sanskrit', color: GOLD });
  txt(X, '— मुण्डक उपनिषद २.२.४', CX, 840, 26, { color: MUTE, k: seg(lt, 2, 3) });
  [['मंत्र', 'धनुष'], ['आत्मा', 'तीर'], ['परमात्मा', 'लक्ष्य']].forEach(([a, c], i) => {
    const k = seg(lt, M(b, 1) + i * .8, M(b, 1) + i * .8 + .6), x = 560 + i * 400;
    txt(X, `${a} = ${c}`, x, 935, 40, { weight: 700, k, color: i === 2 ? GOLD : INK });
  });
  txt(X, 'सबसे पुराना मार्ग, सबसे सरल रूप में', CX, 1020, 34, { color: GOLD, k: seg(lt, M(b, 3), M(b, 3) + .8) });
};

// ५ विज्ञान, हर सीढ़ी पर
S2.study = (X, lt, D, b) => {
  scrim(X, 'left', .85, .65);
  kicker(X, 'सीढ़ी १ · मंत्र', 120, 220, seg(lt, .2, .9));
  txt(X, '2015 · वाइज़मैन संस्थान, इज़राइल', 120, 300, 34, { align: 'left', color: MUTE, k: seg(lt, M(b, 2), M(b, 2) + .7) });
  txt(X, 'कभी ध्यान न करने वाले 23 लोग', 120, 360, 34, { align: 'left', color: MUTE, k: seg(lt, M(b, 2) + .8, M(b, 2) + 1.5) });
  const quiet = ease(seg(lt, M(b, 3), M(b, 3) + 2.5));
  brain(X, 480, 640, .95, { regions: { dmn: 1 - .85 * quiet }, fill: 'rgba(127,167,217,.12)' });
  const beat = (lt % 1.2) / 1.2;
  if (lt > M(b, 2)) txt(X, '"एक … एक … एक"', 900, 640, 44, { fam: 'Rozha One', color: GOLD, alpha: .4 + .6 * (1 - beat) });
  txt(X, 'मंत्र प्रभाव', 120, 930, 72, { align: 'left', fam: 'Rozha One', color: GREEN, k: seg(lt, M(b, 4), M(b, 4) + .8) });
};
S2.evidence = (X, lt, D, b) => {
  scrim(X, 'left', .88, .7);
  kicker(X, 'सीढ़ी ' + toDev(b.step), 120, 210, seg(lt, .2, .9));
  wrapLeft(X, b.head, 120, 290, 40, seg(lt, .5, 1.3), { weight: 600, max: 820 });
  const k0 = seg(lt, at2(b, .4), at2(b, .4) + 1.4), mx = b.max || 100;
  b.bars.forEach(([n, v, c], i) => {
    const y = 430 + i * 150, col = c === 'g' ? GOLD : 'rgba(244,239,228,.45)', w = 640 * v / (b.fmt === 'x' ? 2 : mx) * eo(k0);
    txt(X, n, 120, y, 30, { align: 'left', color: MUTE, k: k0 });
    rrect(X, 120, y + 30, 640, 56, 10); X.fillStyle = 'rgba(244,239,228,.08)'; X.fill();
    if (w > 2) { rrect(X, 120, y + 30, w, 56, 10); X.fillStyle = col; X.fill(); }
    const lbl = b.fmt === 'x' ? (v === 2 ? '≈ 2 गुना' : '1') : (mx === 10 ? (v * eo(k0)).toFixed(1) : Math.round(v * eo(k0)) + '%');
    txt(X, lbl, 140 + Math.max(w, 0), y + 58, 34, { align: 'left', weight: 700, color: INK, k: k0 });
  });
  txt(X, b.unit, 120, 760, 28, { align: 'left', color: MUTE, k: k0 });
};
S2.witness = (X, lt, D, b) => {
  scrim(X, 'left', .8, .62);
  kicker(X, 'सीढ़ी ३ · साक्षी-भाव', 120, 230, seg(lt, .2, .9));
  wrapLeft(X, 'अपने अनुभव को दूरी से, साक्षी की तरह देखना', 120, 320, 46, seg(lt, M(b, 1), M(b, 1) + .8), { fam: 'Rozha One', max: 780 });
  ['ग़ुस्सा ↓', 'दुख ↓', 'उधेड़बुन ↓'].forEach((s, i) => { const k = seg(lt, M(b, 1) + 2 + i * .5, M(b, 1) + 2.6 + i * .5); glass(X, 120 + i * 260, 520, 230, 90, k); txt(X, s, 235 + i * 260, 565 + (1 - eo(k)) * 24, 36, { weight: 600, k, color: GREEN }); });
  wrapLeft(X, 'शरीर की सीमा का भाव घटा → ख़ुशी बढ़ी, चिंता घटी', 120, 720, 34, seg(lt, M(b, 2), M(b, 2) + .8), { max: 780, color: INK });
};
S2.radiate = (X, lt, D, b) => {
  scrim(X, 'top', .75, .5);
  kicker(X, 'सीढ़ी ४ · शांति फैलाना', 120, 140, seg(lt, .2, .9));
  txt(X, '24 अध्ययन · 1,759 लोग', 120, 220, 38, { align: 'left', weight: 600, k: seg(lt, M(b, 1), M(b, 1) + .7) });
  txt(X, 'सकारात्मक भावनाएँ ↑   ·   दूसरों से जुड़ाव ↑', 120, 290, 38, { align: 'left', color: GREEN, weight: 600, k: seg(lt, M(b, 2), M(b, 2) + .7) });
};
S2.safe = (X, lt, D, b) => {
  full(X, .2);
  txt(X, 'सुरक्षा', CX, 220, 84, { fam: 'Rozha One', k: seg(lt, .2, 1) });
  [['तेज़ साँस', false], ['साँस रोकना', false], ['घंटों की ज़बरदस्ती', false], ['समूह में', true], ['मार्गदर्शन के साथ', true]].forEach(([s, ok], i) => {
    const k = seg(lt, at2(b, .1 + i * .12), at2(b, .1 + i * .12) + .5), x = 200 + i * 310;
    glass(X, x, 400, 280, 230, k, { accent: ok ? GREEN : RED });
    if (ok) tick(X, x + 140, 480 + (1 - eo(k)) * 24, 60, GREEN, k); else cross(X, x + 140, 480 + (1 - eo(k)) * 24, 56, RED, k);
    txt(X, (ok ? '' : 'न ') + s, x + 140, 580 + (1 - eo(k)) * 24, 32, { weight: 600, k });
  });
};
S2.daily = (X, lt, D, b) => {
  scrim(X, 'left', .8, .6);
  kicker(X, 'रोज़ का अभ्यास', 120, 220, seg(lt, .2, .9));
  [['सुबह 5:30', 'लाइव ध्यान'], ['रात 10:00', 'लाइव ध्यान'], ['10–15 मिनट', 'से शुरुआत']].forEach(([a, c], i) => {
    const k = seg(lt, M(b, 1) + i * 1.2, M(b, 1) + i * 1.2 + .6), y = 300 + i * 160;
    glass(X, 110, y, 560, 130, k, { accent: GOLD });
    txt(X, a, 150, y + 52 + (1 - eo(k)) * 24, 50, { align: 'left', fam: 'Rozha One', color: GOLD, k });
    txt(X, c, 150, y + 102 + (1 - eo(k)) * 24, 28, { align: 'left', k });
  });
  txt(X, 'निःशुल्क · कहीं से भी', 120, 820, 40, { align: 'left', weight: 700, color: GREEN, k: seg(lt, M(b, 2), M(b, 2) + .8) });
};
S2.honest = (X, lt, D, b) => {
  full(X, .25);
  [[460, 'विज्ञान नापता है', 'मन और शरीर पर असर', INK, 1], [1460, 'अनुभव परखता है', 'आत्मा · परमात्मा · परमधाम', GOLD, 2]].forEach(([x, a, s, col, mk]) => {
    const k = seg(lt, M(b, mk), M(b, mk) + .8);
    glass(X, x - 380, 330, 760, 380, k, { accent: col });
    txt(X, a, x, 430 + (1 - eo(k)) * 24, 40, { color: MUTE, weight: 600, k });
    txt(X, s, x, 540 + (1 - eo(k)) * 24, 52, { fam: 'Rozha One', color: col, k });
  });
  txt(X, 'इन्हें परखने का रास्ता: अपना अनुभव', CX, 860, 46, { weight: 700, k: seg(lt, M(b, 3), M(b, 3) + .8) });
};

// ६ मंज़िलें
const LV = [['पहली मंज़िल', 'शांत मन · नींद · एकाग्रता · चिंता में कमी', 'विज्ञान से मेल'], ['दूसरी मंज़िल', 'आत्मस्वरूप · साक्षी-भाव · स्पष्टता', 'ज्ञान का नेत्र'], ['तीसरी मंज़िल', 'दिव्य दृष्टि · बापूजी का अनुभव-कथन', 'पहले अनुभव, फिर विश्वास']];
S2.levels = (X, lt, D, b) => {
  scrim(X, 'left', .85, .7);
  LV.forEach(([h, s, t3], i) => {
    const on = i + 1 === b.n, done = i + 1 < b.n, y = 760 - i * 210;
    const k = on ? seg(lt, .4, 1.2) : (done ? 1 : 0);
    X.save(); X.globalAlpha *= on ? 1 : done ? .5 : .22;
    glass(X, 110 + i * 60, y, 760, 170, 1, { accent: on ? GOLD : 'rgba(255,255,255,.3)' });
    txt(X, h, 150 + i * 60, y + 50, 30, { align: 'left', color: GOLD, weight: 700 });
    txt(X, s, 150 + i * 60, y + 100, 32, { align: 'left', weight: 600 });
    txt(X, t3, 150 + i * 60, y + 145, 26, { align: 'left', color: MUTE });
    X.restore();
  });
};
S2.cosmos = (X, lt, D, b) => {
  scrim(X, 'bottom', .8, .5);
  kicker(X, 'तीसरी मंज़िल', 120, 150, seg(lt, .2, .9));
  txt(X, 'दिव्य दृष्टि', 120, 240, 80, { align: 'left', fam: 'Rozha One', color: GOLD, k: seg(lt, .5, 1.3) });
  txt(X, 'बापूजी का अनुभव-कथन: 1998 से ब्रह्मांड, 2012 से मल्टीवर्स', 120, 320, 32, { align: 'left', k: seg(lt, M(b, 1), M(b, 1) + .8) });
  typeTxt(X, 'दिव्यं ददामि ते चक्षुः', CX, 820, 62, seg(lt, M(b, 2), M(b, 2) + 1.5), { fam: 'Tiro Devanagari Sanskrit', color: GOLD });
  txt(X, '— गीता ११.८', CX, 880, 26, { color: MUTE, k: seg(lt, M(b, 2) + 1, M(b, 2) + 2) });
  txt(X, 'पहले अनुभव, फिर विश्वास', CX, 990, 50, { fam: 'Rozha One', k: seg(lt, M(b, 4), M(b, 4) + .8) });
};

// ७ आमने-सामने
S2.compare = (X, lt, D, b) => {
  full(X, .25);
  const rows = [['फ़ीस दो', 'ज्ञान दान, महा दान'], ['गुप्त तकनीक', 'खुली किताबों में महामंत्र'], ['चमत्कार का वादा', 'शांति का अनुभव'], ['तेज़ साँस, ज़ोर', 'सहज बैठना'], ['विश्वास करो', 'पहले अनुभव करो'], ['गुरु पर निर्भरता', 'उद्धरेदात्मनात्मानं']];
  txt(X, 'बाज़ार', 620, 150, 44, { fam: 'Rozha One', color: RED, k: seg(lt, .3, 1) });
  txt(X, 'बापूजी का योग', 1300, 150, 44, { fam: 'Rozha One', color: GOLD, k: seg(lt, .3, 1) });
  rows.forEach(([a, c], i) => {
    const k = seg(lt, M(b, 1 + i * 2) - .2, M(b, 1 + i * 2) + .5), k2 = seg(lt, M(b, 2 + i * 2) - .2, M(b, 2 + i * 2) + .5), y = 230 + i * 128;
    glass(X, 300, y, 640, 104, k, { accent: RED, fill: 'rgba(20,6,6,.6)' });
    txt(X, a, 620, y + 52 + (1 - eo(k)) * 24, 36, { weight: 600, k, color: 'rgba(244,239,228,.85)' });
    glass(X, 980, y, 640, 104, k2, { accent: GOLD });
    txt(X, c, 1300, y + 52 + (1 - eo(k2)) * 24, 36, { weight: 700, k: k2, fam: i === 5 ? 'Tiro Devanagari Sanskrit' : 'Mukta' });
  });
};
S2.doctor = (X, lt, D, b) => {
  const k = seg(lt, .3, 1);
  glass(X, 460, 330, 1000, 380, k, { accent: GREEN });
  X.save(); X.globalAlpha *= ease(k); X.fillStyle = GREEN; X.fillRect(CX - 16, 390, 32, 96); X.fillRect(CX - 48, 422, 96, 32); X.restore();
  txt(X, 'ध्यान दवा का विकल्प नहीं', CX, 560, 64, { fam: 'Rozha One', k: seg(lt, .5, 1.2) });
  txt(X, 'गंभीर तकलीफ़ में डॉक्टर से ज़रूर मिलिए', CX, 640, 36, { color: MUTE, k: seg(lt, 1.5, 2.2) });
};

// ८ अभ्यास और अंत
S2.practice = (X, lt, D, b) => {
  full(X, .35);
  const br = .5 + .5 * Math.sin((b.start + lt) * 2 * Math.PI / 8 - Math.PI / 2);
  glow(X, CX, CY, 120 + 200 * br, '255,232,190', .35 + .25 * br);
  dot(X, CX, CY, 5 + 3 * br, '#FFF8E8');
  const word = b.id === 'a40' ? 'परमशांति' : b.id === 'a41' ? 'मैं प्रकाश-बिंदु हूँ' : 'यही अनुभव, आपकी कसौटी';
  txt(X, word, CX, CY + 300, 50, { fam: 'Rozha One', color: GOLD, k: seg(lt, 2, 3.5), alpha: .85 });
};
S2.outro = (X, lt, D, b) => {
  if (b.id === 'a43') {
    scrim(X, 'left', .85, .65);
    txt(X, 'शांति ख़रीदी नहीं जाती', 120, 220, 72, { align: 'left', fam: 'Rozha One', k: seg(lt, .3, 1.1) });
    txt(X, 'वह भीतर पहले से है; बस याद करना है', 120, 300, 36, { align: 'left', color: MUTE, k: seg(lt, M(b, 1), M(b, 1) + .7) });
    [['१० दिन का बेहद ज्ञान कोर्स', 'निःशुल्क · paramshantiblogs.org'], ['रोज़ लाइव ध्यान', 'सुबह 5:30 · रात 10:00'], ['400+ पुस्तकें', 'निःशुल्क'], ['YouTube', 'Bapuji Dashrathbhai Patel']].forEach(([a, s], i) => {
      const k = seg(lt, M(b, 2) + i * .5, M(b, 2) + i * .5 + .6), y = 400 + i * 130;
      glass(X, 110, y, 820, 108, k, { accent: GOLD });
      txt(X, a, 150, y + 42 + (1 - eo(k)) * 24, 34, { align: 'left', weight: 700, color: GOLD, k });
      txt(X, s, 150, y + 84 + (1 - eo(k)) * 24, 26, { align: 'left', k });
    });
    txt(X, 'पहले अनुभव कीजिए, फिर विश्वास', 120, 980, 44, { align: 'left', fam: 'Rozha One', k: seg(lt, M(b, 4), M(b, 4) + .8) });
  } else {
    full(X, .35);
    const k = seg(lt, .1, 1.5);
    glow(X, CX, 450, 260, '255,226,160', .45 * k);
    txt(X, 'परमशांति', CX, 450, 170, { fam: 'Rozha One', k });
    txt(X, 'बापूजी दशरथभाई पटेल · विश्व परिवर्तक ईश्वरीय विद्यालय, अहमदाबाद', CX, 650, 30, { color: MUTE, k: seg(lt, 1.2, 2.2) });
    txt(X, 'बापूजी के आध्यात्मिक अनुभव उनके अपने कथन के रूप में रखे गए हैं · वैज्ञानिक तथ्य स्रोतों सहित', CX, 980, 22, { color: 'rgba(244,239,228,.5)', k: seg(lt, 1.6, 2.6) });
  }
};

// तीन-पैनल दृश्य के लिए पहले से लोड चित्र
const _imgs = {};
function CACHE_IMG(s) { if (!_imgs[s]) { _imgs[s] = new Image(); _imgs[s].src = `../media/imgs/${s}.jpg`; } return _imgs[s].complete ? _imgs[s] : null; }
['s18', 's12', 's09'].forEach(CACHE_IMG);
