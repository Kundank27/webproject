// Finds and downloads 3D models from Poly Haven (https://polyhaven.com). No account needed.
//   node tools/3d/polyhaven.js search "vase"          any of the words; no words lists the categories
//   node tools/3d/polyhaven.js get <id> <site folder>/models/<name>.glb [1k|2k|4k]
// Everything there is CC0: business use is fine and no credit is needed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addCredit, fileName, load, makeSheet, shrink } from './lib.js';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', 'polyhaven');
const agent = { 'User-Agent': '3d-model-finder/1.0' }; // their terms ask for a name on every request

async function api(what) {
  const [r, body] = await load(`https://api.polyhaven.com/${what}`, 'json', 25000, agent);
  if (!r.ok) throw new Error(`Poly Haven answered ${r.status} for ${what}`);
  return body;
}

async function search(q = '') {
  const all = Object.entries(await api('assets?t=models'));
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    const n = {};
    for (const [, m] of all) for (const c of m.categories) if (!c.startsWith('collection')) n[c] = (n[c] || 0) + 1;
    return console.log(Object.entries(n).sort((a, b) => b[1] - a[1]).map(([c, k]) => `${c} ${k}`).join(', '));
  }
  // a word in the name counts more than one in the tags
  const score = ([id, m]) => words.reduce((s, w) => s + (`${id} ${m.name}`.toLowerCase().includes(w) ? 3 : 0) + ([...m.tags, ...m.categories].some(t => t.toLowerCase().includes(w)) ? 1 : 0), 0);
  const list = all.map(x => [score(x), ...x]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || b[2].download_count - a[2].download_count).slice(0, 20);
  if (!list.length) return console.log('Nothing found. Run search without words to see the categories.');
  const sheet = await makeSheet(path.join(out, fileName(q)), list.map(([, id]) => `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=320&height=200`));
  list.forEach(([, id, m], i) => console.log(`${i + 1}. ${id}  ${m.name} (${Object.keys(m.authors).join(', ')})`));
  console.log(`Pictures: ${sheet}`);
}

async function get(id, file, size = '2k') {
  if (!/^[A-Za-z0-9_]+$/.test(id || '') || !file?.endsWith('.glb')) throw new Error('Use: get <id> <folder>/<name>.glb [1k|2k|4k]');
  const [info, files] = await Promise.all([api(`info/${id}`), api(`files/${id}`)]);
  const g = files.gltf?.[size]?.gltf;
  if (!g) throw new Error(`"${id}" has no ${size} glTF file. Sizes: ${Object.keys(files.gltf || {}).join(', ') || 'none'}`);
  const work = path.join(out, id);
  fs.rmSync(work, { recursive: true, force: true });
  const raw = path.join(work, 'scene.gltf');
  await Promise.all([['scene.gltf', g.url], ...Object.entries(g.include || {}).map(([name, f]) => [name, f.url])].map(async ([name, url]) => {
    const to = path.resolve(work, name);
    if (!to.startsWith(path.resolve(work) + path.sep)) throw new Error(`Unexpected file name: ${name}`);
    const [r, data] = await load(url, 'arrayBuffer', 120000, agent);
    if (!r.ok) throw new Error(`The download answered ${r.status} for ${name}`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, Buffer.from(data));
  }));
  shrink(raw, file, String(parseInt(size) * 1024));
  addCredit(file, `"${info.name}" by ${Object.keys(info.authors).join(', ')}, https://polyhaven.com/a/${id}, CC0, from Poly Haven.`);
}

const [cmd, ...a] = process.argv.slice(2);
try {
  if (cmd === 'search') await search(...a);
  else if (cmd === 'get') await get(...a);
  else console.log('Use: search "words" | get <id> <file.glb> [1k|2k|4k]');
} catch (e) { console.error(e.message); process.exitCode = 1; }
