// पढ़ने योग्य पटकथा (script.md) और हिंदी उपशीर्षक (paramshanti-v2.hi.srt) बनाती है।
// चलाना: node docs.mjs   (timeline.json पहले बन चुका हो)
import { beats, chapters } from './script.mjs';
import { en } from './en.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const TL = JSON.parse(readFileSync('timeline.json', 'utf8'));
const at = Object.fromEntries(TL.items.filter(i => i.id).map(i => [i.id, i]));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const clean = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const SOURCES = readFileSync('research.md','utf8').split('\n').filter(l => /^\| [^-]/.test(l) || /^- [A-Z]/.test(l)).length ? [] : [];

let md = `# परमशांति: भ्रम से सत्य तक · संस्करण 2

**अवधि:** ${mmss(TL.total)} · **भाषा:** हिंदी (हिंदी और अंग्रेज़ी उपशीर्षक) · **प्रारूप:** 1920×1080, 24 fps
**दृश्य:** AI सिनेमाई फ़ुटेज (Magnific: GPT 2.6 चित्र, Kling 2.5 वीडियो) और कोड से बने मोशन-ग्राफ़िक्स · **संगीत:** Google Lyria 3 Pro · **आवाज़:** Gemini TTS (Charon)

पूरी रिसर्च और हर दावे का स्रोत: [research.md](research.md)

## संपादकीय नियम

- संरचना अपनी: बाज़ार के भ्रम → विज्ञान की कसौटी → बापूजी की विधि → हर सीढ़ी का शास्त्रीय स्रोत → हर सीढ़ी पर विज्ञान → कहाँ तक ले जाता है → आमने-सामने → अभ्यास।
- बापूजी के आध्यात्मिक अनुभव (तीसरा नेत्र, दिव्य दृष्टि) उनके अपने कथन और शास्त्र-परंपरा के साथ रखे गए हैं; विज्ञान से सिद्ध नहीं कहे गए।
- केवल असली श्लोक, क्रमांक सहित। बापूजी का चेहरा केवल असली तस्वीर से।
- किसी जीवित व्यक्ति पर बिना अदालती या आधिकारिक स्रोत के आरोप नहीं।

## पटकथा
`;
let lastCh = -1;
for (const b of beats) {
  if (b.ch !== lastCh) { md += `\n### ${b.ch} · ${chapters[b.ch]}\n`; lastCh = b.ch; }
  const t = at[b.id];
  const head = `**${b.id}** · ${mmss(t.start)} · दृश्य: \`${b.v}\``;
  md += `\n${head}\n\n> ${clean(b.vo)}\n`;
  if (b.src) md += `\n<sub>स्रोत: ${b.src}</sub>\n`;
}
md += `\n## स्रोत\n\nसभी स्रोत [research.md](research.md) में।\n`;
writeFileSync('script.md', md);

// SRT: हर अंश को दो-दो वाक्यों के टुकड़ों में, बोलने की अवधि में बराबर बाँटकर
const ts = s => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(r).padStart(3, '0')}`; };
let srt = '', n = 1;
for (const b of beats) {
  if (b.cut) continue;
  const t = at[b.id]; const parts = clean(b.vo).split(/(?<=[।?:])\s+/).filter(Boolean);
  const total = parts.reduce((a, p) => a + p.length, 0); let s = t.at ?? t.start;
  for (const p of parts) { const d = t.vo * p.length / total; srt += `${n++}\n${ts(s)} --> ${ts(s + d)}\n${p}\n\n`; s += d; }
}
writeFileSync('paramshanti-v2.hi.srt', srt);

// अंग्रेज़ी SRT: वही समय, अनुवाद को वाक्यों में बाँटकर
let srtEn = '', m = 1;
for (const b of beats) {
  if (b.cut) continue;
  if (!en[b.id]) throw new Error('English missing: ' + b.id);
  const t = at[b.id];
  // लंबे वाक्य अल्पविराम पर दो में; फिर हर सबटाइटल अधिकतम दो पंक्तियाँ (~42 अक्षर)
  const parts = en[b.id].split(/(?<=[.?!:])\s+(?=[A-Z"'])/).filter(Boolean).flatMap(p => {
    if (p.length <= 84) return [p];
    const cs = [...p.matchAll(/, /g)].map(x => x.index); if (!cs.length) return [p];
    const c = cs.reduce((a, x) => Math.abs(x - p.length / 2) < Math.abs(a - p.length / 2) ? x : a);
    return [p.slice(0, c + 1), p.slice(c + 2)];
  }).map(p => {
    if (p.length <= 42) return p;
    const sp = [...p.matchAll(/ /g)].map(x => x.index);
    const c = sp.reduce((a, x) => Math.abs(x - p.length / 2) < Math.abs(a - p.length / 2) ? x : a);
    return p.slice(0, c) + '\n' + p.slice(c + 1);
  });
  const total = parts.reduce((a, p) => a + p.length, 0); let s = t.at ?? t.start;
  for (const p of parts) { const d = t.vo * p.length / total; srtEn += `${m++}\n${ts(s)} --> ${ts(s + d)}\n${p}\n\n`; s += d; }
}
writeFileSync('paramshanti-v2.en.srt', srtEn);
console.log('script.md, hi.srt', n - 1, 'cues, en.srt', m - 1, 'cues');
