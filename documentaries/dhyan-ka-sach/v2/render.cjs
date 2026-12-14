// anim/index.html को फ़्रेम-दर-फ़्रेम चलाकर वीडियो बनाता है (Playwright + ffmpeg)।
// पूरा:     node render.cjs full <out.mp4> [workers=3] [fps=24]
// झलक:     node render.cjs stills <folder>      (हर दृश्य के 75% बिंदु पर एक PNG)
// एक समय:   node render.cjs at <sec> <out.png>
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');

// file:// पर तस्वीर कैनवस को "दूषित" कर देती है, इसलिए छोटा स्थानीय सर्वर
const http = require('http');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
let URL;
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'v2', 'timeline.json'), 'utf8'));

async function page(browser) {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('pageerror', e.message));
  await p.goto(URL); await p.evaluate(() => window.ready);
  return p;
}
async function grab(p, t) {
  const b64 = await p.evaluate(async t => { await frame(t); return document.getElementById('c').toDataURL('image/jpeg', .93).split(',')[1]; }, t);
  return Buffer.from(b64, 'base64');
}

async function chunk(browser, f0, f1, fps, out) {
  const p = await page(browser);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    const buf = await grab(p, f / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 480 === 0) console.log(path.basename(out), `${f - f0}/${f1 - f0}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close();
}

(async () => {
  await new Promise(r => server.listening ? r() : server.once('listening', r));
  URL = `http://127.0.0.1:${server.address().port}/v2/anim/index.html?render`;
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  if (mode === 'at') {
    const p = await page(browser);
    fs.writeFileSync(process.argv[4], await grab(p, parseFloat(process.argv[3])));
  } else if (mode === 'stills') {
    const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
    const p = await page(browser);
    for (const [i, it] of TL.items.entries()) {
      const t = it.start + (it.end - it.start) * .78;
      fs.writeFileSync(path.join(dir, `${String(i).padStart(2, '0')}-${it.v}.jpg`), await grab(p, t));
    }
  } else if (mode === 'full') {
    const out = process.argv[3], workers = +(process.argv[4] || 3), fps = +(process.argv[5] || 24);
    const N = Math.ceil(TL.total * fps), per = Math.ceil(N / workers), parts = [];
    const jobs = [];
    for (let w = 0; w < workers; w++) {
      const part = out.replace(/\.mp4$/, `.part${w}.mp4`); parts.push(part);
      jobs.push(chunk(browser, w * per, Math.min(N, (w + 1) * per), fps, part));
    }
    await Promise.all(jobs);
    const list = out + '.txt'; fs.writeFileSync(list, parts.map(p => `file '${path.resolve(p)}'`).join('\n'));
    execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i "${list}" -c copy "${out}"`);
    parts.forEach(p => fs.unlinkSync(p)); fs.unlinkSync(list);
    console.log('done', out);
  }
  await browser.close(); server.close();
})();
