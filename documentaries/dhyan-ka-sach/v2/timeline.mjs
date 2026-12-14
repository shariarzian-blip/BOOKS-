// संस्करण 2 की समय-रेखा: node timeline.mjs  (कथन media/vo/ में)
import { beats, chapters } from './script.mjs';
import { shots } from './shots.mjs';
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const GAP = 0.5, CH_CARD = 2.4, LEAD = 1.2, TAIL = 3.0;
const items = []; let t = LEAD, lastCh = 0;
for (const b of beats) {
  if (b.ch !== lastCh) { items.push({ v: 'chapter', ch: b.ch, title: chapters[b.ch], start: t, end: t + CH_CARD, bg: shots[b.id].slice(0, 1).map(x => ({ ...x, dim: .75 })) }); t += CH_CARD; lastCh = b.ch; }
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 media/vo/${b.id}.wav`).toString());
  const vis = d + GAP + (b.hold || 0);
  const { vo, ...rest } = b;
  // वाक्यों के आरंभ, कथन के अनुपात में (दृश्य के तत्व इन्हीं पर खुलते हैं)
  const txt = vo.replace(/<[^>]+>/g, ''); const marks = [0]; const re = /[।?;:]\s*/g; let m;
  while ((m = re.exec(txt))) if (m.index + m[0].length < txt.length - 2) marks.push((m.index + m[0].length) / txt.length);
  const tf = txt.indexOf('सच:') >= 0 ? txt.indexOf('सच:') / txt.length : null;
  items.push({ ...rest, start: t, at: t, vo: d, end: t + vis, bg: shots[b.id], marks, tf });
  t += vis;
}
items[0].start = 0;
const total = t + TAIL; items[items.length - 1].end = total;
writeFileSync('anim/timeline.js', `window.TL=${JSON.stringify({ total, chapters, items })};\n`);
writeFileSync('timeline.json', JSON.stringify({ total, items }, null, 1));
console.log('items', items.length, 'total', (total / 60).toFixed(2), 'min');
