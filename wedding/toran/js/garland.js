// Flower garlands with real rope physics. Every strand is a chain of points; the pointer and the scroll push them.
const CELL = { orange: [0, 3], yellow: [2, 5], red: [1], blush: [4], ivory: [6], pink: [7], mogra: [8], leaf: [9] };
const isPhone = matchMedia('(max-width: 760px)').matches;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let sheet, sprites = new Map();
export const flowersReady = new Promise((ok) => { sheet = new Image(); sheet.onload = () => ok(); sheet.onerror = () => ok(); sheet.src = 'img/garland.webp'; });

// One flower, pre-drawn at the size it is used, with a soft shade so overlapping blooms separate
function sprite(cell, px) {
  const key = cell + '_' + px; if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement('canvas'), pad = Math.ceil(px * .08); c.width = c.height = px + pad * 2;
  const g = c.getContext('2d'), w = sheet.width / 4, h = sheet.height / 3;
  g.shadowColor = 'rgba(50,8,0,.55)'; g.shadowBlur = px * .07; g.shadowOffsetY = px * .03;
  if (sheet.width) g.drawImage(sheet, (cell % 4) * w, Math.floor(cell / 4) * h, w, h, pad, pad, px, px);
  sprites.set(key, c); return c;
}

const all = new Set(); let raf = 0, last = 0;
const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0 };
addEventListener('pointermove', (e) => {
  const now = performance.now(), dt = Math.max(8, now - pointer.t);
  if (dt < 120) { pointer.vx = (e.clientX - pointer.x) / dt * 16; pointer.vy = (e.clientY - pointer.y) / dt * 16; }
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = now;
}, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (e.pointerType !== 'mouse') pointer.x = pointer.y = -9999; });
let sy = scrollY, scrollV = 0;
addEventListener('scroll', () => { scrollV += (scrollY - sy); sy = scrollY; }, { passive: true });

function loop(now) {
  raf = 0; let live = false;
  const dt = Math.min(34, now - last || 16); last = now;
  for (const g of all) if (g.on) { g.step(dt, now); g.draw(); live = true; }
  pointer.vx *= .8; pointer.vy *= .8; scrollV *= .82;
  if (live) raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

export class Garlands {
  /* plan(w, h) returns ropes: { x, y, len, kinds, size, x2, y2, tail }.
     With x2 the rope is a swag fixed at both ends; tail adds a red bud at the tip. */
  constructor(canvas, plan, opt = {}) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.plan = plan; this.on = false; this.opt = opt;
    this.resize(); let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w || !isPhone) { w = innerWidth; this.resize(); } });
    all.add(this);
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting && !this.off; if (this.on) wake(); }, { rootMargin: '80px' }).observe(canvas);
  }
  resize() {
    const r = this.c.getBoundingClientRect(); this.w = this.c.offsetWidth || r.width; this.h = this.c.offsetHeight || r.height;
    this.dpr = Math.min(devicePixelRatio || 1, isPhone ? 2 : 1.6);
    this.c.width = this.w * this.dpr; this.c.height = this.h * this.dpr;
    this.ropes = this.plan(this.w, this.h).map((o) => this.rope(o));
    for (let i = 0; i < 90; i++) this.step(16, i * 16, true);
    this.draw(); if (this.on) wake();
  }
  rope(o) {
    const gap = o.size * .56, n = Math.max(3, Math.round(o.len / gap)), p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = o.x2 === undefined ? o.x : o.x + (o.x2 - o.x) * t, y = o.x2 === undefined ? o.y + gap * i : o.y + (o.y2 - o.y) * t + Math.sin(t * Math.PI) * o.len * .2;
      p.push({ x, y, px: x, py: y });
    }
    const f = p.map((_, i) => {
      const end = o.tail && i >= n - 1, k = end ? (i === n ? 'red' : 'mogra') : o.kinds[Math.floor(i / (o.run || 1)) % o.kinds.length], cells = CELL[k];
      return { cell: cells[(i * 7 + Math.round(o.x)) % cells.length], a: (i * 2.4 + o.x) % 6.28, s: Math.round(o.size * (k === 'mogra' ? .92 : k === 'leaf' ? 1.2 : 1) * (1.22 + ((i * 37) % 10) / 60) * this.dpr / 2) * 2 };
    });
    return { ...o, gap, n, p, f, ax: o.x, ph: (o.x * .013) % 6.28 };
  }
  step(dt, now, quiet) {
    const box = quiet || still ? null : this.c.getBoundingClientRect(), k = this.c.offsetWidth ? (box ? box.width / this.w : 1) : 1;
    const mx = box ? (pointer.x - box.left) / k : -9999, my = box ? (pointer.y - box.top) / k : -9999, R = this.opt.reach || 90;
    const wind = still ? 0 : Math.sin(now * .0006) * .035 * (this.opt.wind ?? 1);
    for (const r of this.ropes) {
      const p = r.p, fixed = r.x2 !== undefined;
      p[0].x = r.ax; p[0].y = r.y; if (fixed) { p[r.n].x = r.x2; p[r.n].y = r.y2; }
      for (let i = 1; i <= r.n; i++) {
        if (fixed && i === r.n) break;
        const a = p[i]; let vx = (a.x - a.px) * .982, vy = (a.y - a.py) * .982;
        if (box) {
          vx += wind + Math.sin(now * .0011 + r.ph + i * .12) * .02;
          vy -= Math.max(-3, Math.min(3, scrollV * .012));
          const dx = a.x - mx, dy = a.y - my, d = dx * dx + dy * dy;
          if (d < R * R) { const q = 1 - Math.sqrt(d) / R; vx += (pointer.vx * .34 + Math.sign(dx || 1) * 1.1) * q; vy += pointer.vy * .12 * q; }
        }
        a.px = a.x; a.py = a.y; a.x += vx; a.y += vy + .62;
      }
      for (let it = 0; it < 7; it++) for (let i = 0; i < r.n; i++) {
        const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, off = (d - r.gap) / d;
        const pa = i === 0 ? 0 : fixed && i + 1 === r.n ? 1 : .5, pb = fixed && i + 1 === r.n ? 0 : 1 - pa;
        a.x += dx * off * pa; a.y += dy * off * pa; b.x -= dx * off * pb; b.y -= dy * off * pb;
      }
    }
  }
  draw() {
    const g = this.g, s = this.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height);
    for (const r of this.ropes) {
      if (r.ax < -r.size * 2.5 || r.ax > this.w + r.size * 2.5) continue;
      for (let i = 0; i <= r.n; i++) {
        const q = r.p[i], f = r.f[i], y = q.y * s; if (y < -f.s || y > this.c.height + f.s) continue;
        const n = r.p[Math.min(r.n, i + 1)], m = r.p[Math.max(0, i - 1)], a = f.a + Math.atan2(n.x - m.x, n.y - m.y) * -1, img = sprite(f.cell, f.s), co = Math.cos(a), si = Math.sin(a);
        g.setTransform(co, si, -si, co, q.x * s, y); g.drawImage(img, -img.width / 2, -img.height / 2);
      }
    }
  }
  // Pulls every hanging rope towards its nearer side; keep(rope, i) returns the x where it should rest
  part(keep, ms = 2600) {
    const t0 = performance.now(), from = this.ropes.map((r) => r.ax), to = this.ropes.map(keep), mid = this.w / 2;
    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    return new Promise((done) => {
      const run = () => {
        const t = still ? 1 : (performance.now() - t0) / ms;
        this.ropes.forEach((r, i) => { if (r.x2 !== undefined) return; const d = Math.abs(from[i] - mid) / mid * .28, u = Math.min(1, Math.max(0, (t - (.28 - d)) / .72)); r.ax = from[i] + (to[i] - from[i]) * ease(u); });
        t < 1 ? requestAnimationFrame(run) : done();
      }; run(); this.on = true; wake();
    });
  }
  stop() { this.off = true; this.on = false; }
  start() { if (this.off) { this.off = false; this.on = true; wake(); } }
}

// A door toran: one swag along the top edge with short strands hanging from it
export function toran(kinds, o = {}) {
  return (w) => {
    const size = isPhone ? 24 : (o.size || 32), n = isPhone ? 2 : (o.swags || 4), out = [], step = w / n;
    const hang = isPhone ? 7 : (o.hang || 19);
    for (let i = 0; i <= hang; i++) {
      const t = i / hang, long = .5 + .5 * Math.cos(t * Math.PI * 2 * n / 2 * 2);
      out.push({ x: t * w, y: -size * .4, len: (isPhone ? 46 : 66) + long * (isPhone ? 62 : 110), kinds: kinds.drop || kinds, run: kinds.run || 3, size: size * .82, tail: true });
    }
    for (let i = 0; i < n; i++) out.push({ x: i * step, y: -4, x2: (i + 1) * step, y2: -4, len: step * 1.13, kinds: kinds.swag || kinds, run: 4, size });
    return out;
  };
}
