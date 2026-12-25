// Opens a site at five screen sizes, scrolls through it and reports problems. Pictures go to tools/check/shots/.
//   node tools/check/check.js wedding/gulmohar          all sizes
//   node tools/check/check.js wedding/gulmohar phone    one size: desk, laptop, tablet, phone or calm (reduced motion)
const http = require('http'), fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '../..'), site = (process.argv[2] || '').replace(/^[\\/]+|[\\/]+$/g, ''), only = process.argv[3];
const SIZES = { desk: [1440, 810], laptop: [1180, 680], tablet: [820, 1180], phone: [390, 844], calm: [1440, 810] };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(fs.existsSync);
if (!fs.existsSync(path.join(ROOT, site, 'index.html'))) { console.error(`No index.html in "${site}"`); process.exit(2); }
if (only && !SIZES[only]) { console.error(`Unknown size "${only}". Use: ${Object.keys(SIZES).join(', ')}`); process.exit(2); }
if (!browser) { console.error('Chrome or Edge was not found'); process.exit(2); }

const server = http.createServer((q, s) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) { s.writeHead(403); return s.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  const size = fs.statSync(f).size, r = /bytes=(\d*)-(\d*)/.exec(q.headers.range || ''), a = r ? +r[1] || 0 : 0, b = r && r[2] ? Math.min(+r[2], size - 1) : size - 1;
  s.writeHead(r ? 206 : 200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': Math.max(0, b - a + 1), ...(r && { 'Content-Range': `bytes ${a}-${b}/${size}` }) });
  if (!size) return s.end(); fs.createReadStream(f, { start: a, end: b }).on('error', () => s.destroy()).pipe(s);
});
const wait = (t) => new Promise((ok) => setTimeout(ok, t));
server.listen(0, '127.0.0.1', async () => {
  const shots = path.join(__dirname, 'shots'), name = site.replace(/[\\/]/g, '-') || 'hub'; fs.mkdirSync(shots, { recursive: true }); let bad = 0;
  const b = await puppeteer.launch({ executablePath: browser, headless: true, args: ['--ignore-gpu-blocklist', '--hide-scrollbars'] });
  try {
    for (const [k, [w, h]] of Object.entries(SIZES)) {
      if (only && k !== only) continue; const found = new Set(), touch = k === 'phone' || k === 'tablet', p = await b.newPage();
      await p.setViewport({ width: w, height: h, isMobile: touch, hasTouch: touch }); if (k === 'calm') await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      p.on('pageerror', (e) => found.add('script error: ' + e.message)); p.on('response', (r) => { if (r.status() >= 400) found.add(`${r.status()} ${r.url()}`); });
      await p.goto(`http://127.0.0.1:${server.address().port}/${site ? site + '/' : ''}?open`, { waitUntil: 'load', timeout: 45000 }); await wait(3500);
      for (let i = 0; i < 6; i++) { await p.evaluate((f) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f, behavior: 'instant' }), i / 5); await wait(700); await p.screenshot({ path: path.join(shots, `${name}-${k}-${i}.jpg`), type: 'jpeg', quality: 80 }); }
      const end = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter((i) => i.complete && i.getAttribute('src') && !i.naturalWidth).map((i) => i.src) }));
      if (end.wide > 0) found.add(`page is ${end.wide}px too wide`); end.broken.forEach((s) => found.add('broken picture: ' + s));
      console.log(found.size ? `PROBLEM ${k}\n  ${[...found].join('\n  ')}` : `ok      ${k}`); bad += found.size; await p.close();
    }
  } finally { await b.close(); server.close(); }
  console.log(`Pictures: ${shots}`); process.exit(bad ? 1 : 0);
});
