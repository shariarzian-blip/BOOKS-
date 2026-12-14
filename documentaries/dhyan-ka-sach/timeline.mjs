// कथन की फ़ाइलों से समय-रेखा बनाती है: हर अंश कब शुरू, कब ख़त्म।
// चलाना: node timeline.mjs <vo-फ़ोल्डर>   (vo-फ़ोल्डर में b01.wav ... ; tempo लग चुका हो)
// लिखती है: anim/timeline.js (पन्ने के लिए) और timeline.json (ध्वनि-मिक्स के लिए)
import { beats, chapters } from './script.mjs';
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const voDir = process.argv[2] || 'vo';
const GAP = 0.4;         // दो अंशों के बीच
const CH_CARD = 2.0;     // अध्याय-कार्ड, बिना कथन
const LEAD = 1.0;        // फ़िल्म की शुरुआत में
const TAIL = 3.0;        // अंत में काला पर्दा

const items = [];
let t = LEAD, lastCh = 0;
for (const b of beats) {
  if (b.cut) continue;
  if (b.ch !== lastCh) {
    items.push({ v: 'chapter', ch: b.ch, title: chapters[b.ch], start: t, end: t + CH_CARD });
    t += CH_CARD; lastCh = b.ch;
  }
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${voDir}/${b.id}.wav`).toString());
  const vis = d + GAP + (b.hold || 0);
  items.push({ id: b.id, v: b.v, ch: b.ch, n: b.n, src: b.src, start: t, at: t, vo: d, end: t + vis });
  t += vis;
}
// पहला दृश्य शून्य से दिखे; उसका कथन LEAD के बाद (at)
items[0].start = 0;
const total = t + TAIL;
items[items.length - 1].end = total;
writeFileSync('anim/timeline.js', `window.TL=${JSON.stringify({ total, chapters, items })};\n`);
writeFileSync('timeline.json', JSON.stringify({ total, items }, null, 1));
console.log('items', items.length, 'total', total.toFixed(1), 's =', (total / 60).toFixed(2), 'min');
