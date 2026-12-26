// Finds free 3D models on Sketchfab and brings them into a site, small enough for the web.
//   node tools/3d/sketchfab.js search "perfume bottle" [maxFaces]
//   node tools/3d/sketchfab.js get <uid or link> <site folder>/models/<name>.glb [textureSize]
//   node tools/3d/sketchfab.js check
// Only licences that allow business use and changes: CC0, CC BY, CC BY-SA.
// "get" needs SKETCHFAB_TOKEN in tools/3d/.env (never committed).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, '..', 'out', 'sketchfab');
const api = 'https://api.sketchfab.com/v3';
const allowed = ['cc0', 'by', 'by-sa'];
const envFile = path.join(here, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

// The connection sometimes drops, so a failed request is tried again. Returns [response, body].
async function load(url, read, ms = 20000, headers = {}) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(ms) });
      return [r, r.ok ? await r[read]() : null];
    } catch (e) {
      if (n === 4) throw new Error(`No connection to ${new URL(url).host} (${e.cause?.code || e.message}). Check the internet and run it again.`);
      await new Promise(ok => setTimeout(ok, n * 1500));
    }
  }
}

async function call(url, auth) {
  const headers = {};
  if (auth) {
    const token = (process.env.SKETCHFAB_TOKEN || '').trim();
    if (!token) throw new Error('No Sketchfab token. Copy it from https://sketchfab.com/settings/password into tools/3d/.env as SKETCHFAB_TOKEN=...');
    headers.Authorization = `Token ${token}`;
  }
  const [r, body] = await load(url, 'json', 20000, headers);
  if (r.status === 401) throw new Error('Sketchfab did not accept the token in tools/3d/.env');
  if (!r.ok) throw new Error(`Sketchfab answered ${r.status} for ${url}`);
  return body;
}

async function licences() {
  const { results } = await call(`${api}/licenses`);
  return Object.fromEntries(results.map(l => [l.uri.split('/').pop(), l]));
}
const licenceOf = (model, map) => map[model.license?.uid || (model.license?.uri || '').split('/').pop()] || model.license || {};

async function search(q, maxFaces = '300000') {
  const { default: sharp } = await import('sharp');
  const map = await licences();
  const pages = await Promise.all(allowed.map(license => call(`${api}/search?` + new URLSearchParams({
    type: 'models', q, downloadable: 'true', license, max_face_count: maxFaces, count: '12' }))));
  const seen = new Set();
  const list = pages.flatMap(p => p.results).filter(m => allowed.includes(licenceOf(m, map).slug) && !seen.has(m.uid) && seen.add(m.uid))
    .sort((a, b) => b.likeCount - a.likeCount).slice(0, 20);
  if (!list.length) return console.log('Nothing found.');
  const W = 320, H = 200, cols = 5;
  const tiles = await Promise.all(list.map(async (m, i) => {
    const t = m.thumbnails.images.filter(x => x.width >= W).sort((a, b) => a.width - b.width)[0] || m.thumbnails.images[0];
    const pic = await load(t.url, 'arrayBuffer').then(x => x[1]).catch(() => null);
    const label = Buffer.from(`<svg width="${W}" height="${H}"><rect width="44" height="30"/><text x="22" y="21" fill="#fff" font-family="Arial" font-size="17" text-anchor="middle">${i + 1}</text></svg>`);
    const base = pic ? sharp(Buffer.from(pic)).resize(W, H, { fit: 'cover' }) : sharp({ create: { width: W, height: H, channels: 3, background: '#555' } });
    return { input: await base.composite([{ input: label }]).png().toBuffer(), left: (i % cols) * W, top: Math.floor(i / cols) * H };
  }));
  fs.mkdirSync(out, { recursive: true });
  const sheet = path.join(out, q.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png');
  await sharp({ create: { width: W * cols, height: H * Math.ceil(list.length / cols), channels: 3, background: '#222' } }).composite(tiles).png().toFile(sheet);
  list.forEach((m, i) => console.log(`${i + 1}. ${m.uid}  ${licenceOf(m, map).slug}  ${m.faceCount} faces  ${m.likeCount} likes  ${m.name} (${m.user.displayName})`));
  console.log(`Pictures: ${sheet}`);
}

async function get(ref, file, size = '2048') {
  const uid = (ref || '').match(/[0-9a-f]{32}/)?.[0];
  if (!uid || !file?.endsWith('.glb')) throw new Error('Use: get <uid or link> <folder>/<name>.glb');
  const [m, map] = await Promise.all([call(`${api}/models/${uid}`), licences()]);
  const licence = licenceOf(m, map), slug = licence.slug;
  if (!allowed.includes(slug)) throw new Error(`"${m.name}" has the licence "${licence.label || 'none'}", which we do not use on client sites.`);
  const links = await call(`${api}/models/${uid}/download`, true);
  const kind = links.glb ? 'glb' : 'gltf';
  if (!links[kind]) throw new Error('Sketchfab gave no glb or gltf file for this model.');
  const work = path.join(out, uid);
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  const [r, data] = await load(links[kind].url, 'arrayBuffer', 280000);
  if (!r.ok) throw new Error(`The download answered ${r.status}`);
  let raw = path.join(work, kind === 'glb' ? 'raw.glb' : 'raw.zip');
  fs.writeFileSync(raw, Buffer.from(data));
  if (kind === 'gltf') {
    execFileSync(path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe'), ['-xf', raw, '-C', work]);
    raw = path.join(work, 'scene.gltf');
  }
  shrink(raw, file, size);
  const credits = path.join(path.dirname(file), 'CREDITS.md');
  const line = `- \`${path.basename(file)}\`: "${m.name}" by ${m.user.displayName} (${m.user.profileUrl}), ${m.viewerUrl}, ${licence.label} (${licence.url}), from Sketchfab. Changed: compressed for the web.\n`;
  const old = fs.existsSync(credits) ? fs.readFileSync(credits, 'utf8') : '# 3D models\n\n';
  if (!old.includes(line)) fs.writeFileSync(credits, old + line);
  console.log(slug === 'cc0' ? 'Credit is optional.' : 'This licence needs a visible credit on the page: author, link and licence.');
}

function shrink(raw, file, size) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // simplify, flatten, join and palette stay off: they change the shape or lose part names needed for animation
  execFileSync(process.execPath, [path.join(here, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js'), 'optimize', raw, file,
    '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', size,
    '--simplify', 'false', '--flatten', 'false', '--join', 'false', '--palette', 'false'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const mb = f => (fs.statSync(f).size / 1048576).toFixed(2) + ' MB';
  console.log(`${file}: ${mb(raw)} -> ${mb(file)}`);
}

const [cmd, ...a] = process.argv.slice(2);
try {
  if (cmd === 'search' && a[0]) await search(...a);
  else if (cmd === 'get') await get(...a);
  else if (cmd === 'shrink' && a[1]) shrink(a[0], a[1], a[2] || '2048');
  else if (cmd === 'check') console.log('Connected to Sketchfab as ' + (await call(`${api}/me`, true)).username);
  else console.log('Use: search "words" [maxFaces] | get <uid or link> <file.glb> [textureSize] | shrink <in> <out.glb> [textureSize] | check');
} catch (e) { console.error(e.message); process.exitCode = 1; }
