// Shared by sketchfab.js and polyhaven.js.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));

// The connection sometimes drops, so a failed request is tried again. Returns [response, body].
export async function load(url, read, ms = 20000, headers = {}) {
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

export const fileName = q => q.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';

// One picture with every result, numbered like the printed list.
export async function makeSheet(file, urls) {
  const W = 320, H = 200, cols = 5;
  const tiles = await Promise.all(urls.map(async (url, i) => {
    const pic = await load(url, 'arrayBuffer').then(x => x[1]).catch(() => null);
    const label = Buffer.from(`<svg width="${W}" height="${H}"><rect width="44" height="30"/><text x="22" y="21" fill="#fff" font-family="Arial" font-size="17" text-anchor="middle">${i + 1}</text></svg>`);
    const base = pic ? sharp(Buffer.from(pic)).resize(W, H, { fit: 'contain', background: '#ddd' }).flatten({ background: '#ddd' }) : sharp({ create: { width: W, height: H, channels: 3, background: '#555' } });
    return { input: await base.composite([{ input: label }]).png().toBuffer(), left: (i % cols) * W, top: Math.floor(i / cols) * H };
  }));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp({ create: { width: W * cols, height: H * Math.ceil(urls.length / cols), channels: 3, background: '#222' } }).composite(tiles).png().toFile(file);
  return file;
}

export function addCredit(file, text) {
  const credits = path.join(path.dirname(file), 'CREDITS.md');
  const line = `- \`${path.basename(file)}\`: ${text} Changed: compressed for the web.\n`;
  const old = fs.existsSync(credits) ? fs.readFileSync(credits, 'utf8') : '# 3D models\n\n';
  if (!old.includes(line)) fs.writeFileSync(credits, old + line);
}

export function shrink(raw, file, size) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // simplify, flatten, join and palette stay off: they change the shape or lose part names needed for animation
  execFileSync(process.execPath, [path.join(here, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js'), 'optimize', raw, file,
    '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', size,
    '--simplify', 'false', '--flatten', 'false', '--join', 'false', '--palette', 'false'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const mb = bytes => (bytes / 1048576).toFixed(2) + ' MB';
  const folder = path.dirname(raw); // a .gltf keeps its pictures in separate files next to it
  const before = raw.endsWith('.gltf') ? fs.readdirSync(folder, { recursive: true }).filter(f => !f.endsWith('.zip')).reduce((n, f) => n + fs.statSync(path.join(folder, f)).size, 0) : fs.statSync(raw).size;
  console.log(`${file}: ${mb(before)} -> ${mb(fs.statSync(file).size)}`);
}
