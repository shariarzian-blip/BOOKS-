// पढ़ने योग्य पटकथा (script.md) और हिंदी उपशीर्षक (dhyan-ka-sach.hi.srt) बनाती है।
// चलाना: node docs.mjs   (timeline.json पहले बन चुका हो)
import { beats, chapters } from './script.mjs';
import { en } from './en.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const TL = JSON.parse(readFileSync('timeline.json', 'utf8'));
const at = Object.fromEntries(TL.items.filter(i => i.id).map(i => [i.id, i]));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const clean = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const SOURCES = [
  'Goyal M. et al. Meditation programs for psychological stress and well-being: a systematic review and meta-analysis. JAMA Internal Medicine, 2014.',
  'Kuyken W. et al. Efficacy of mindfulness-based cognitive therapy in prevention of depressive relapse. JAMA Psychiatry, 2016.',
  'Lazar S. et al. Meditation experience is associated with increased cortical thickness. NeuroReport, 2005.',
  'Kral T. et al. Absence of structural brain changes from mindfulness-based stress reduction: two combined randomized controlled trials. Science Advances, 2022.',
  'Lindahl J. et al. The varieties of contemplative experience. PLOS ONE, 2017.',
  'Farias M. et al. Adverse events in meditation practices and meditation-based therapies: a systematic review. Acta Psychiatrica Scandinavica, 2020.',
  'Van Dam N. et al. Mind the Hype: a critical evaluation and prescriptive agenda for research on mindfulness and meditation. Perspectives on Psychological Science, 2018.',
  'Newberg A. et al. The measurement of regional cerebral blood flow during the complex cognitive task of meditation. Psychiatry Research: Neuroimaging, 2001; और ननों पर 2003 का अध्ययन।',
  'Brewer J. et al. Meditation experience is associated with differences in default mode network activity and connectivity. PNAS, 2011.',
  'Carhart-Harris R. et al. Neural correlates of the psychedelic state as determined by fMRI studies with psilocybin. PNAS, 2012.',
  'Berkovich-Ohana A. et al. Repetitive speech elicits widespread deactivation in the human cortex: the "Mantra" effect? Brain and Behavior, 2015.',
  'No detectable electroencephalographic activity after clinical declaration of death among Tibetan Buddhist meditation practitioners in apparent thukdam. Frontiers in Psychology, 2021.',
  'Kozhevnikov M. et al. Neurocognitive and somatic components of temperature increases during g-tummo meditation. PLOS ONE, 2013.',
  'Benson H. et al. Body temperature changes during the practice of g Tum-mo yoga. Nature, 1982.',
  'Kox M. et al. Voluntary activation of the sympathetic nervous system and attenuation of the innate immune response in humans. PNAS, 2014.',
  'Wenger M., Bagchi B. Studies of autonomic functions in practitioners of Yoga in India. Behavioral Science, 1961.',
  'Guinness World Records: Longest time breath held voluntarily underwater (male), Vitomir Maričić, 14 जून 2025, ऑक्सीजन के साथ 29 मिनट 3 सेकंड।',
  'Kropinski v. Maharishi Mahesh Yogi et al., U.S. District Court, District of Columbia, 1987; Washington Post, 14 जनवरी 1987 (जूरी का फ़ैसला $137,890)।',
  'Ig Nobel Peace Prize, 1994 (वॉशिंगटन 1993 का प्रयोग)।',
  'Woodroffe J. (Arthur Avalon). The Serpent Power, 1919. Gopi Krishna. Kundalini: The Evolutionary Energy in Man, 1967.',
  'Purser R. McMindfulness: How Mindfulness Became the New Capitalist Spirituality, 2019.',
  'पतंजलि योगसूत्र 1.2, 2.29, 3.4, 3.16–3.42, व्यास भाष्य।',
  'बापूजी दशरथभाई पटेल: paramshantiblogs.org (परिचय, "True Yoga: The Union of the Soul with the Supreme", "The Paramshanti Maha Mantra", 10 दिन का बेहद ज्ञान कोर्स); और इसी रिपॉज़िटरी की "लौकिक · अलौकिक" पटकथा।',
];

let md = `# ध्यान का सच · 15 मिनट की एनिमेशन फ़िल्म

**विषय:** ध्यान से जुड़े दावे, विज्ञान की कसौटी, और बापूजी दशरथभाई पटेल का योग (परमशांति महामंत्र)
**अवधि:** ${mmss(TL.total)} · **भाषा:** हिंदी · **प्रारूप:** 1920×1080, 24 fps, मोशन-ग्राफ़िक्स एनिमेशन
**आवाज़:** Google Gemini TTS (Charon), वही आवाज़ जो "लौकिक · अलौकिक" में है

## संपादकीय नियम

- हर वैज्ञानिक दावा स्रोत के साथ, स्क्रीन के कोने में।
- बापूजी के आध्यात्मिक अनुभव (तीसरा नेत्र, दिव्य दृष्टि) उनके अपने कथन के रूप में रखे गए हैं: "बापूजी बताते हैं", "उनके अनुसार"। फ़िल्म इन्हें विज्ञान से प्रमाणित नहीं कहती; यही बात अंत-पट्टी पर लिखी है। जिस कसौटी पर बाक़ी दावे परखे गए, बापूजी का योग उन्हीं पाँच सवालों पर परखा गया है: पैसा, गुप्त तकनीक, चमत्कार का वादा, अंधा विश्वास, सुरक्षा।
- किसी जीवित गुरु का नाम लेकर आरोप नहीं। नाम केवल वहाँ, जहाँ अदालत या प्रकाशित स्रोत है (TM, 1987 का मुक़दमा)।
- बापूजी का चेहरा AI से नहीं बनाया गया; केवल उनकी असली तस्वीर।
- ध्यान को दवा का विकल्प नहीं बताया गया; तेज़ साँस वाली तकनीकों पर चेतावनी है।

## पटकथा
`;
let lastCh = -1;
for (const b of beats) {
  if (b.ch !== lastCh) { md += `\n### ${b.ch} · ${chapters[b.ch]}\n`; lastCh = b.ch; }
  const t = at[b.id];
  const head = b.cut ? `**${b.id}** · *(15 मिनट की कटाई में हटाया गया)*` : `**${b.id}** · ${mmss(t.start)} · दृश्य: \`${b.v}\``;
  md += `\n${head}\n\n> ${clean(b.vo)}\n`;
  if (b.src) md += `\n<sub>स्रोत: ${b.src}</sub>\n`;
}
md += `\n## स्रोत\n\n${SOURCES.map(s => '- ' + s).join('\n')}\n`;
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
writeFileSync('dhyan-ka-sach.hi.srt', srt);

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
writeFileSync('dhyan-ka-sach.en.srt', srtEn);
console.log('script.md, hi.srt', n - 1, 'cues, en.srt', m - 1, 'cues');
