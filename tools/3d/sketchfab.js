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
import { addCredit, fileName, load, makeSheet, shrink } from './lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, '..', 'out', 'sketchfab');
const api = 'https://api.sketchfab.com/v3';
const allowed = ['cc0', 'by', 'by-sa'];
const envFile = path.join(here, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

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
  const map = await licences();
  const pages = await Promise.all(allowed.map(license => call(`${api}/search?` + new URLSearchParams({
    type: 'models', q, downloadable: 'true', license, max_face_count: maxFaces, count: '12' }))));
  const seen = new Set();
  const list = pages.flatMap(p => p.results).filter(m => allowed.includes(licenceOf(m, map).slug) && !seen.has(m.uid) && seen.add(m.uid))
    .sort((a, b) => b.likeCount - a.likeCount).slice(0, 20);
  if (!list.length) return console.log('Nothing found.');
  const sheet = await makeSheet(path.join(out, fileName(q)), list.map(m =>
    (m.thumbnails.images.filter(x => x.width >= 320).sort((a, b) => a.width - b.width)[0] || m.thumbnails.images[0]).url));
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
  addCredit(file, `"${m.name}" by ${m.user.displayName} (${m.user.profileUrl}), ${m.viewerUrl}, ${licence.label} (${licence.url}), from Sketchfab.`);
  console.log(slug === 'cc0' ? 'Credit is optional.' : 'This licence needs a visible credit on the page: author, link and licence.');
}

const [cmd, ...a] = process.argv.slice(2);
try {
  if (cmd === 'search' && a[0]) await search(...a);
  else if (cmd === 'get') await get(...a);
  else if (cmd === 'shrink' && a[1]) shrink(a[0], a[1], a[2] || '2048');
  else if (cmd === 'check') console.log('Connected to Sketchfab as ' + (await call(`${api}/me`, true)).username);
  else console.log('Use: search "words" [maxFaces] | get <uid or link> <file.glb> [textureSize] | shrink <in> <out.glb> [textureSize] | check');
} catch (e) { console.error(e.message); process.exitCode = 1; }
