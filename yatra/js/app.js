// पेज: भाषा, चलाना-रोकना, अक्षर, और अंत के पन्ने।
import { createStage, clamp } from './stage.js';
import { buildTimeline, compile } from './film.js';
import { Sound } from './sound.js';
import ZONES from './zones.js';

const $ = (id) => document.getElementById(id), root = document.documentElement;
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* निजी मोड */ } } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// भाषाएँ: वही पच्चीस, जिनके पन्ने paramshantiblogs.org पर हैं
const READY = new Set(['hi', 'en']);
export const LANGS = [['hi', 'हिन्दी'], ['en', 'English'], ['gu', 'ગુજરાતી'], ['mr', 'मराठी'], ['bn', 'বাংলা'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['ur', 'اردو'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['ar', 'العربية'], ['fa', 'فارسی'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['fil', 'Filipino'], ['sw', 'Kiswahili'], ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어']].filter(([c]) => READY.has(c));
const LATIN = ['Anek Latin', 'Kalam'];
const TYPE = { hi: ['Anek Devanagari', 'Kalam'], mr: ['Anek Devanagari', 'Kalam'], gu: ['Anek Gujarati', 'Farsan'], bn: ['Anek Bangla', 'Atma'], ta: ['Anek Tamil', 'Kavivanar'], te: ['Anek Telugu', 'Gidugu'], ur: ['Noto Nastaliq Urdu', 'Gulzar'], ru: ['Onest', 'Caveat'], ar: ['IBM Plex Sans Arabic', 'Playpen Sans Arabic'], fa: ['Vazirmatn', 'Playpen Sans Arabic'], vi: ['Anek Latin', 'Patrick Hand'], th: ['Anuphan', 'Itim'], zh: ['Noto Sans SC', 'Ma Shan Zheng'], ja: ['Zen Kaku Gothic New', 'Yomogi'], ko: ['Noto Sans KR', 'Gaegu'] };
const ONE_WEIGHT = new Set(['Kalam', 'Farsan', 'Kavivanar', 'Gidugu', 'Gulzar', 'Patrick Hand', 'Itim', 'Ma Shan Zheng', 'Yomogi', 'Gaegu', 'Playpen Sans Arabic', 'Atma', 'Caveat']);
const RTL = new Set(['ar', 'fa', 'ur']), LINE = { ur: 2.05, th: 1.6, ta: 1.55, te: 1.55, zh: 1.6, ja: 1.65, ar: 1.65, fa: 1.65 };
const DIGITS = { hi: 'deva', mr: 'deva', bn: 'beng', gu: 'gujr', ar: 'arab', fa: 'arabext', ur: 'latn', ta: 'latn', te: 'latn', th: 'latn' };
const GROUPS = [['earth', 'child', 'answer'], ['chalk'], ['brahmand', 'stars'], ['maha'], ['param', 'again'], ['multiverse', 'had'], ['peedhi'], ['behad', 'light'], ['you', 'rest', 'still'], ['return', 'change', 'give', 'shanti']];
const SITE = 'https://www.paramshantiblogs.org';

let L = null, stage = null, film = null, T = null, sound = new Sound(), mode = 'hero', t = 0, playing = false, last = 0, wall = 0, ptr = 0, ratio = 1, still = 66, BOOKS = {};
const you = (() => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* पुराना ब्राउज़र */ } const p = ZONES[z]; if (p) return { lat: p[0], lon: p[1] }; const o = -new Date().getTimezoneOffset() / 60; return { lat: 20, lon: clamp(o * 15, -175, 175) }; })();

// ---------- भाषा ----------
function pick() {
  const ok = new Set(LANGS.map((l) => l[0])); const h = location.hash.slice(1).toLowerCase(); if (ok.has(h)) return h; const s = store.get('yatra-lang'); if (ok.has(s)) return s;
  // भारत में फ़ोन अक्सर अंग्रेज़ी में होता है; वहाँ पहली भाषा हिंदी रहे, जब तक फ़ोन में कोई और भारतीय भाषा न चुनी हो
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* पुराना ब्राउज़र */ } const india = /Kolkata|Calcutta/.test(tz);
  const mine = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map((n) => n.toLowerCase().split('-')[0]).map((c) => ({ tl: 'fil', in: 'id' }[c] || c));
  return mine.find((c) => ok.has(c) && !(india && c === 'en')) || (india ? 'hi' : 'en');
}
function fonts(code) {
  const [a, b] = TYPE[code] || LATIN; const fam = [`family=${a.replace(/ /g, '+')}:wght@400;600`]; if (b !== a) fam.push(`family=${b.replace(/ /g, '+')}${ONE_WEIGHT.has(b) ? '' : ':wght@400'}`); if (b !== 'Kalam') fam.push('family=Kalam');
  const id = 'f-' + code; if (!$(id)) { const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${fam.join('&')}&display=swap`; document.head.append(l); }
  root.style.setProperty('--text', `'${a}','Anek Latin',system-ui,'Noto Sans',sans-serif`); root.style.setProperty('--hand', `'${b}','Kalam','${a}',cursive`); root.style.setProperty('--lh', LINE[code] || 1.5);
}
const num = (n) => { try { return new Intl.NumberFormat(L.code === 'fil' ? 'en' : L.code, { numberingSystem: DIGITS[L.code] || 'latn' }).format(n); } catch { return String(n); } };
async function setLang(code, { save = true } = {}) {
  const first = !L; root.dataset.loading = '1'; let d; try { d = await fetch(`lang/${code}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }); } catch { if (code === 'en') throw new Error('lang'); return setLang('en', { save: false }); } finally { delete root.dataset.loading; }
  const at = film && mode === 'film' ? where() : null; L = d; root.lang = code; root.dir = RTL.has(code) ? 'rtl' : 'ltr'; fonts(code); if (save) { store.set('yatra-lang', code); try { history.replaceState(null, '', '#' + code); } catch { /* फ़्रेम में रोक हो सकती है */ } }
  document.querySelectorAll('[data-t]').forEach((e) => { const v = get(L, e.dataset.t); e.textContent = v ?? ''; e.hidden = v == null || v === ''; });
  $('title').classList.toggle('long', [...L.ui.title].length > 13); fit(); document.fonts?.ready.then(fit); $('langName').textContent = LANGS.find((l) => l[0] === code)[1]; document.title = L.ui.title; $('go').disabled = false;
  for (const [id, k] of [['bPrev', 'prev'], ['bPlay', 'pause'], ['bNext', 'next'], ['bSound', 'sound'], ['bLang', 'choose'], ['bShare', 'share']]) { const v = k === 'share' ? L.end.whatsapp.replace(/\s*WhatsApp\s*/, ' ').trim() : L.ui[k]; $(id).setAttribute('aria-label', v); $(id).title = v; } $('menuX').setAttribute('aria-label', L.ui.close);
  document.querySelectorAll('[data-code]').forEach((b) => b.setAttribute('aria-current', b.dataset.code === code)); const cur = $('langs').querySelector('[aria-current=true]'); if (cur && !first) cur.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); else if (cur) $('langs').scrollLeft = Math.max(0, cur.offsetLeft - $('langs').clientWidth / 2 + cur.offsetWidth / 2);
  $('bigT').textContent = L.behad.t; $('bigG').textContent = L.behad.g; $('still').replaceChildren(...L.beats.still.map((x) => Object.assign(document.createElement('p'), { textContent: x })));
  rebuild(); if (at) seek(film.beats[at.id].t0 + at.off * (film.beats[at.id].t1 - film.beats[at.id].t0)); ending(); shown = {}; sound.hush(); sound.prefetch(L.voice ? `voice/${code}.mp3` : null);
}
// शीर्षक: छोटा एक पंक्ति में, लंबा दो में, चाहे लिपि कोई भी हो
function fit() { const h = $('title'), long = h.classList.contains('long'); h.style.fontSize = ''; if (mode !== 'hero') return; for (let k = 0, s = parseFloat(getComputedStyle(h).fontSize); k < 14; k++) { const r = document.createRange(); r.selectNodeContents(h); const n = new Set([...r.getClientRects()].filter((q) => q.width > 2).map((q) => Math.round(q.top / 12))).size; if (n <= (long ? 2 : 1) && h.scrollWidth <= h.clientWidth + 2) break; s *= .94; h.style.fontSize = s.toFixed(1) + 'px'; } }
function rebuild() { T = buildTimeline(L, L.voice || null, { still }); film = compile(T); segs(); $('hero').querySelector('.meta').textContent = L.ui.meta.replace('{n}', Math.round(film.total / 60)); }
const where = () => { for (const id of T.order) { const b = film.beats[id]; if (t < b.t1) return { id, off: clamp((t - b.t0) / Math.max(.01, b.t1 - b.t0)) }; } return { id: 'shanti', off: 1 }; };

// ---------- ऊपर की पट्टी ----------
const G = () => GROUPS.map((g) => [film.beats[g[0]].t0, film.beats[g[g.length - 1]].t1]);
function segs() { $('segs').replaceChildren(...G().map(([a, b]) => { const i = document.createElement('i'); i.style.setProperty('--n', Math.max(6, b - a).toFixed(1)); return i; })); }
function step(d) { const g = G(); let k = g.findIndex(([a, b]) => t < b); if (k < 0) k = g.length - 1; if (d > 0) { if (k + 1 >= g.length) return finish(); seek(g[k + 1][0]); } else seek(t - g[k][0] > 3 || k === 0 ? g[k][0] : g[k - 1][0]); }
function seek(x) { t = clamp(x, 0, film.total); sound.hush(); ptr = film.cues.findIndex((c) => c.t >= t - .02); if (ptr < 0) ptr = film.cues.length; shown = {}; dirty = true; if (!playing && mode === 'film') play(true); }
function play(p) { if (mode !== 'film') return; playing = p; root.classList.toggle('paused', !p); sound.pause(!p); $('bPlay').setAttribute('aria-label', L.ui[p ? 'pause' : 'play']); $('bPlay').querySelector('path').setAttribute('d', p ? 'M8.5 5v14M15.5 5v14' : 'M8 5l11 7-11 7z'); wake(p); }
let lock = null; async function wake(on) { try { if (on && navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { lock.release(); lock = null; } } catch { /* अनुमति न हो तो भी चलता है */ } }

// ---------- शुरू और अंत ----------
async function begin() {
  if (mode !== 'hero' || !film) return; $('go').setAttribute('aria-busy', 'true'); // धीमे नेटवर्क पर आवाज़ के लिए कुछ सेकंड रुकना; फिर भी न आए तो पंक्तियाँ अपने समय से चलती हैं
  try { await Promise.race([sound.start(), new Promise((r) => setTimeout(r, 7000))]); } catch { /* बिना ध्वनि के भी चले */ } $('go').removeAttribute('aria-busy');
  mode = root.dataset.stage = 'film'; t = 0; ptr = 0; shown = {}; play(true); $('bPlay').focus({ preventScroll: true });
}
function finish() { if (mode === 'end') return; t = Math.max(t, film.beats.change.lines[2].e + 6); sound.hush(); mode = root.dataset.stage = 'end'; root.classList.remove('white', 'paused'); $('stay').hidden = true; $('num').hidden = true; $('name').style.visibility = 'hidden'; $('name')._o = null; $('end').scrollTop = 0; $('end').focus({ preventScroll: true }); wake(false); }
function again() { root.classList.remove('scrolled'); mode = root.dataset.stage = 'film'; still = 66; rebuild(); seek(0); play(true); }

// ---------- अक्षरों को पर्दे पर रखना ----------
// चौड़े पर्दे पर नाम बाईं ओर और विज्ञान दाईं ओर रहता है; खिंचता हुआ गोला जब तक उनके ऊपर हो, वे रुके रहते हैं
let lockOf = null;
function room(info, id) {
  if (info.portrait !== false || !info.circles.length) return 1; if (!lockOf) { lockOf = {}; for (const [k, sel] of [['lock', '#lock p'], ['sci', '#sci span']]) { const r = document.createRange(); let a = 1e9, b = -1e9; document.querySelectorAll(sel).forEach((e) => { r.selectNodeContents(e); const q = r.getBoundingClientRect(); if (q.width) { a = Math.min(a, q.left); b = Math.max(b, q.right); } }); lockOf[k] = [a, b]; } }
  const [cx] = info.centre, [a, b] = lockOf[id]; if (b < a) return 1; const free = b < cx ? cx - b : a - cx; let v = 1; for (const c of info.circles) if (c && c.a > .05) v = Math.min(v, clamp((free - c.r) / 26 + 1)); return v;
}
let gapOf = null, gapA = 0; // पंक्ति कहाँ लिखी है: चॉक की रेखाएँ वहाँ जगह छोड़ती हैं
function gap() { if (gapA <= 0) return null; if (!gapOf) { const r = document.createRange(); r.selectNodeContents($('sub').firstElementChild); const b = r.getBoundingClientRect(); gapOf = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width / 2 + 2, h: b.height / 2 - 4 }; } return { ...gapOf, a: gapA }; }
let shown = {}, dirty = true; const set = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } }; const op = (e, a) => { const v = a <= .004 ? '0' : a >= .996 ? '1' : a.toFixed(3); if (e._o !== v) { e._o = v; e.style.opacity = v; e.style.visibility = v === '0' ? 'hidden' : 'visible'; } };
function paint(ui, info) {
  const Rp = info.Rp, [cx, cy] = info.centre, rtl = root.dir === 'rtl';
  set('white', info.bg > (shown.white ? .40 : .55), (v) => root.classList.toggle('white', v));
  const s = ui.sub && ui.sub.id !== 'behad' && ui.sub.id !== 'still' ? ui.sub : null; set('sub', s ? s.id + s.i : '', () => { if (s) { $('sub').firstElementChild.textContent = s.text; $('say').textContent = s.text; } gapOf = null; }); op($('sub'), s ? s.a : 0); gapA = s ? s.a : 0;
  set('lock', ui.lock ? ui.lock.j : 0, (j) => { lockOf = null; if (j) { const q = L.terms[j]; $('lockT').textContent = q.t; $('lockG').textContent = q.g; } }); op($('lock'), ui.lock ? ui.lock.a * room(info, 'lock') : 0);
  set('sci', ui.sci ? ui.sci.k : '', (k) => { lockOf = null; if (k) $('sci').firstElementChild.textContent = `${L.ui.science} ${L.sci[k]}`; }); op($('sci'), ui.sci && L.sci[ui.sci.k] ? ui.sci.a * room(info, 'sci') : 0);
  const nm = $('name'); if (ui.name) { const tx = L.names[ui.name.k]; set('name', ui.name.k, () => { nm.textContent = tx; nm.style.fontSize = '100px'; nm._w = Math.max(40, nm.offsetWidth - 28) / 100; }); const size = Math.min(Rp * .66, Rp * 1.5 / nm._w); nm.style.fontSize = size.toFixed(1) + 'px'; nm.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) translate(-50%,-50%) rotate(-2deg)`; const cut = ((1 - ui.name.w) * 100).toFixed(1); nm.style.clipPath = rtl ? `inset(-20% -5% -20% ${cut}%)` : `inset(-20% ${cut}% -20% -5%)`; }
  op(nm, ui.name ? ui.name.a : 0);
  const mk = $('mark'); if (ui.you > 0) { set('mark', L.code, () => { mk.textContent = L.ui.you; }); const c = info.circles.filter(Boolean).filter((q) => Math.hypot(q.p[0] - info.you[0], q.p[1] - info.you[1]) < 30).sort((a, b) => a.r - b.r)[0]; const r = c && c.r < 60 ? c.r : 9; const w = mk.offsetWidth || 70, right = info.you[0] + r + 8 + w < innerWidth - 12; mk.style.transform = `translate(${(right ? info.you[0] + r + 8 : info.you[0] - r - 8 - w).toFixed(1)}px,${(info.you[1] - 12).toFixed(1)}px)`; } op(mk, (ui.you || 0) * (1 - (ui.name ? ui.name.a : 0)));
  const nu = $('num'); nu.hidden = !ui.num; if (ui.num) { set('num', ui.num.v, (v) => { nu.textContent = num(v); }); nu.style.fontSize = Math.max(20, info.rm * (ui.num.v > 9 ? .92 : 1.12)).toFixed(1) + 'px'; nu.style.transform = `translateY(calc(${cy.toFixed(0)}px - 50%))`; nu.style.opacity = ui.num.a; }
  const bg = $('big'); bg.hidden = !ui.big; if (ui.big) bg.style.opacity = ui.big.a;
  const st = $('still'); st.hidden = ui.still < 0; $('stay').hidden = ui.still < 0; if (ui.still >= 0) { const b = film.beats.still; let k = -1; b.lines.forEach((q, i) => { if (t >= q.t - .1) k = i; }); if (k >= 0 && t > b.lines[k].e + 4.5) k = -1; set('still', k, (v) => [...st.children].forEach((p, i) => p.classList.toggle('on', i === v))); $('stay').style.opacity = ui.still < 4 || ui.still > still - 3 ? 1 : .55; }
}
function bars() { G().forEach(([a, b], i) => { const e = $('segs').children[i]; if (e) e.style.setProperty('--p', clamp((t - a) / (b - a)).toFixed(3)); }); }

// ---------- हर फ़्रेम ----------
let slow = 0, nF = 0, lvT = 0;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (document.hidden) return; wall += dt; if (!film) return;
  if (mode === 'film' && playing) { t += dt; while (ptr < film.cues.length && film.cues[ptr].t <= t) { const c = film.cues[ptr++]; sound.fire(c, t - c.t); } if (t >= film.total) finish(); }
  if (mode === 'end') t += dt; if (now - lvT > 110) { lvT = now; sound.level(mode === 'hero' ? { drone: 0, pads: [0, 0, 0, 0, 0, 0], rise: 0 } : mode === 'end' ? { ...film.levels(film.total - 1), drone: .34 } : film.levels(t), film, t); if (mode === 'film') bars(); }
  if (mode === 'end' && $('end').scrollTop > innerHeight * .8) return;
  const f = mode === 'hero' ? { u: 0, t: wall, ui: {} } : film.frame(t, wall); f.you = you; if (mode === 'film') f.gap = gap(); if (reduced.matches && mode === 'film') calm(f);
  if (stage) { const a = performance.now(); const info = stage.draw(f); if (mode === 'film') paint(f.ui, info); adapt(dt, performance.now() - a); } else if (mode === 'film') paint(f.ui, flat());
}
// कम हलचल चाहने वालों के लिए: लगातार ज़ूम नहीं, ठहरे हुए पड़ाव
function calm(f) { const k = Math.round(f.u); const d = Math.abs(f.u - k); f.u = k; $('sky').style.opacity = clamp(1 - Math.max(0, d - .3) * 5); }
const flat = () => { const p = innerWidth < innerHeight * .85, Rp = p ? Math.min(.445 * innerWidth, .285 * innerHeight) : Math.min(.33 * innerHeight, .3 * innerWidth); return { Rp, centre: [innerWidth / 2, innerHeight * (p ? .445 : .435)], you: [innerWidth / 2, innerHeight * .44], circles: [], bg: 0, rm: Rp * .4 }; };
function adapt(dt) { if (dt <= 0 || dt > .09) return; nF++; slow += dt; if (nF >= 50) { const m = slow / nF; nF = slow = 0; if (m > .030 && ratio > .8) { ratio = Math.max(.75, ratio * .82); size(); } } }
function size() { if (stage) stage.resize(innerWidth, innerHeight, ratio); dirty = true; gapOf = null; lockOf = null; }

// ---------- अंत के पन्ने ----------
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
// claude.ai पर पेज एक फ़्रेम में चलता है, इसलिए वहाँ का पक्का पता यहाँ लिखा है; अपनी वेबसाइट पर रखने पर पता अपने आप वहीं का हो जाता है
const SHARE = 'https://claude.ai/artifact/Fc8HPoRKtDnKpy5iq7DL5G';
const link = () => { const h = location.hostname; const base = !h || /claude|localhost|127\.0/.test(h) ? SHARE : location.origin + location.pathname; return base ? `${base}#${L.code}` : ''; };
function ending() {
  const E = L.end, u = link(); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${E.share}${u ? '\n' + u : ''}`); $('copy').hidden = !u;
  const B = (BOOKS[L.code] || []).slice(0, 1); $('books').replaceChildren(...B.map((b) => { const im = b.cover ? el('img', { src: b.cover, alt: '', loading: 'lazy' }) : el('div', { className: 'cover', textContent: b.t }); if (b.cover) im.onerror = () => im.replaceWith(el('div', { className: 'cover', textContent: b.t })); return el('a', { className: 'book', href: b.u, target: '_blank', rel: 'noopener' }, im, el('div', {}, el('b', { textContent: b.t }), el('span', { textContent: E.bookNote + (b.en ? ` · ${E.bookEn}` : '') }), el('u', { textContent: E.openBook }))); }));
  const way = (href, a, b) => el('li', {}, el('a', { href, target: '_blank', rel: 'noopener' }, el('b', { textContent: a }), el('span', { textContent: b }))); const w = [];
  w.push(way(`${SITE}/${PAGE[L.code] || ''}`, E.site, E.siteNote)); w.push(way('https://www.youtube.com/@bapujidashrathbhaipatel/streams', E.night, localTime(22, 0))); w.push(way('https://www.youtube.com/@paramshantimeditation/streams', E.morning, localTime(5, 30))); w.push(way(`${SITE}/10-day-behad-gyan-course`, E.course, E.courseNote + hindi())); $('ways').replaceChildren(...w);
  const ring = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 50 50'); s.setAttribute('aria-hidden', 'true'); for (let i = 0; i < n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', 25); c.setAttribute('cy', 25); c.setAttribute('r', n === 6 ? 23 : 4 + i * 5); if (n === 6) c.setAttribute('fill', '#fff'); s.append(c); } return s; };
  $('levels').replaceChildren(...L.end.levels.map(([a, b, c], i) => el('li', {}, ring(i + 1), el('div', {}, el('b', { textContent: a }), el('span', { textContent: b })), el('span', { textContent: c || '' }))));
  $('full').lastElementChild.replaceChildren(...T.order.flatMap((id) => (L.beats[id] && L.beats[id].length ? [el('p', { textContent: L.beats[id].join(' ') })] : []))); if (BOOKS.photo) { const p = $('photo'); p.onerror = () => { p.hidden = true; p.parentElement.classList.remove('pic'); }; p.src = BOOKS.photo; p.alt = E.photo || ''; p.hidden = false; p.parentElement.classList.add('pic'); }
}
const PAGE = { hi: 'hindi', gu: 'gujarati', mr: 'marathi', bn: 'bengali', ta: 'tamil', te: 'telugu', ur: 'urdu', es: 'espanol', pt: 'portuguese', fr: 'french-1', de: 'german', it: 'italian', ru: 'russian', ar: 'arabic', fa: 'persian', tr: 'turkish', id: 'indonesian', vi: 'vietnamese', th: 'thai', fil: 'filipino', sw: 'swahili', zh: 'chinese', ja: 'japanese', ko: 'korean', en: 'books-library' };
// भारत के समय को देखने वाले के अपने समय में
function localTime(h, m) { const d = new Date(); d.setUTCHours(h - 5, m - 30, 0, 0); try { const f = { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' }; const o = L.code === 'hi' ? new Intl.DateTimeFormat('hi', { ...f, hour12: true, dayPeriod: 'short' }).format(d) + ' बजे' : new Intl.DateTimeFormat(L.code, f).format(d); const away = new Date().getTimezoneOffset() !== -330; return L.end.localTime.replace('{t}', o) + (away ? ` · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} IST` : ''); } catch { return ''; } }
// "हिंदी" का नाम देखने वाले की भाषा में
const hindi = () => { if (L.code === 'hi') return ''; try { return ' · ' + new Intl.DisplayNames([L.code], { type: 'language' }).of('hi'); } catch { return ' · Hindi'; } };

// ---------- जोड़ना ----------
function wire() {
  const mk = (c, n) => { const b = el('button', { type: 'button', textContent: n, lang: c }); b.dataset.code = c; b.onclick = () => { menu(false); if (c !== L?.code) setLang(c); }; return b; };
  $('langs').replaceChildren(...LANGS.map(([c, n]) => mk(c, n))); $('menuL').replaceChildren(...LANGS.map(([c, n]) => el('li', {}, mk(c, n))));
  $('go').onclick = begin; $('bLang').onclick = () => menu(true); $('menuX').onclick = () => menu(false); $('bPrev').onclick = () => step(-1); $('bNext').onclick = () => step(1); $('bPlay').onclick = () => play(!playing); $('again').onclick = again;
  $('end').addEventListener('scroll', () => root.classList.toggle('scrolled', mode === 'end' && $('end').scrollTop > 60), { passive: true }); $('bSound').onclick = () => { sound.setMuted(!sound.muted); mute(); }; $('bOn').onclick = () => seek(film.beats.return.t0); $('bLonger').onclick = () => { const b = film.beats.still, into = t - b.t0; still += 240; rebuild(); t = film.beats.still.t0 + into; ptr = film.cues.findIndex((c) => c.t >= t); };
  $('copy').onclick = async () => { const u = link(); try { await navigator.clipboard.writeText(u); $('copy').textContent = L.end.copied; } catch { $('copy').textContent = u; } setTimeout(() => { $('copy').textContent = L.end.copy; }, 2600); };
  // व्हाट्सऐप स्टेटस जैसा: दाएँ छुएँ तो आगे, बाएँ छुएँ तो पीछे, दबाए रखें तो रुके
  let down = 0, held = false, tm = 0; const pad = $('touch'); pad.addEventListener('pointerdown', () => { if (mode !== 'film') return; down = performance.now(); held = false; tm = setTimeout(() => { if (playing) { held = true; play(false); } }, 260); });
  const up = (e) => { clearTimeout(tm); if (mode !== 'film' || !down) return; const q = performance.now() - down; down = 0; if (held) { held = false; return play(true); } if (e.type === 'pointercancel') return; if (!playing) return play(true); if (q < 420 && e.pointerType !== 'mouse') step((e.clientX / innerWidth > .30) !== (root.dir === 'rtl') ? 1 : -1); else if (e.pointerType === 'mouse') play(false); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (!$('menu').hidden) { if (e.key === 'Escape') menu(false); return; } if (e.metaKey || e.ctrlKey || e.altKey) return; if (mode === 'film') { const f = root.dir === 'rtl' ? -1 : 1; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(!playing); } else if (e.key === 'ArrowRight') step(f); else if (e.key === 'ArrowLeft') step(-f); } if (e.key === 'm') $('bSound').click(); });
  addEventListener('resize', () => { base(); size(); fit(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && playing) play(false); }); addEventListener('hashchange', () => { const h = location.hash.slice(1); if (LANGS.some((l) => l[0] === h) && h !== L.code) setLang(h); });
}
function mute() { const b = $('bSound'); b.setAttribute('aria-pressed', sound.muted); b.querySelector('.w').style.display = sound.muted ? 'none' : ''; b.querySelector('.m').style.display = sound.muted ? '' : 'none'; }
let back = null; function menu(o) { $('menu').hidden = !o; if (o) { back = document.activeElement; if (playing) { play(false); menu.was = true; } ($('menuL').querySelector('[aria-current=true]') || $('menuX')).focus(); } else { if (menu.was) { menu.was = false; play(true); } if (back) back.focus(); } }
const base = () => { ratio = Math.min(devicePixelRatio || 1, innerWidth * innerHeight > 9e5 ? 1.5 : 2); };
function grain() { // चॉक के अक्षरों की परत: महीन दाने, और खिंचाव की दिशा में हल्की रेखाएँ
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); let s = 5; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9000; i++) { x.globalAlpha = .12 + r() * .55; const q = .5 + r() * r() * 1.5; x.beginPath(); x.arc(r() * n, r() * n, q, 0, 7); x.fill(); }
  x.lineCap = 'round'; for (let i = 0; i < 620; i++) { x.globalAlpha = .06 + r() * .30; x.lineWidth = .5 + r() * 1.3; const a = r() * n, b = r() * n, l = 10 + r() * 46; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l * .93, b - l * .36); x.stroke(); }
  root.style.setProperty('--chalk', `url(${c.toDataURL('image/png')})`); }

(async () => {
  root.dataset.stage = 'hero'; try { grain(); } catch { /* सादे अक्षर */ } wire(); mute(); base(); const langReady = setLang(pick(), { save: false });
  fetch('data/books.json').then((r) => (r.ok ? r.json() : {})).then((b) => { BOOKS = b; if (L) ending(); }).catch(() => {});
  try { stage = await createStage($('sky'), { quality: (navigator.deviceMemory && navigator.deviceMemory <= 3) ? 'low' : 'high' }); size(); } catch (e) { console.warn(e); stage = null; }
  await langReady; requestAnimationFrame(tick); root.dataset.ready = '1';
  window.yatra = { get film() { return film; }, get stage() { return stage; }, sound, you, seek, play, begin, finish, setLang, get t() { return t; }, set t(v) { t = v; }, frameAt(x) { t = x; const f = film.frame(x, x); f.you = you; f.gap = gap(); const i = stage.draw(f); paint(f.ui, i); bars(); return f.ui; }, mode(m) { mode = root.dataset.stage = m; } };
})();
