// The stage is one number: pos. 0 is the first flavour, 1 the second, up to the last. It moves in two ways: the page scroll carries the bars
// upward, a sideways drag, the arrows or the Slide button carry them sideways. `axis` says which way things travel right now (0 up, 1 sideways).
// Colours, word, ice bar, milk, flying fruit and the fruit storm are all worked out from it, so the scroll can stop anywhere and run back.
const $ = (s, r = document) => r.querySelector(s), TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 5; const rnd = (a = 1, b) => { seed = seed * 16807 % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };

import { createMilk, rgb } from './milk.js';
export async function createStage(root, bits, FN, C) {
  const N = FN.length, mod = (v) => ((v % N) + N) % N, near = (i, p) => mod(i - p + N / 2) - N / 2;     // the last flavour is next to the first
  const skies = $('.skies', root), words = $('.words', root), things = $('.things', root), copy = $('.copy', root), names = $('.names', root);
  const S = FN.map((f, i) => {
    const sky = document.createElement('div'); sky.style.cssText = `--a:${f.a};--b:${f.b};--d:${f.d}`; skies.append(sky);
    const word = document.createElement('div'); word.className = 'word'; word.innerHTML = [...f.word].map((c) => `<span><i>${c}</i></span>`).join(''); words.append(word);
    const thing = document.createElement('div'); thing.className = 'thing'; thing.innerHTML = `<img src="img/bar-${f.id}.webp" alt="${f.name} ice bar" draggable="false">`; things.append(thing);
    const text = document.createElement('div'); text.innerHTML = `<div class="l"><h2>${f.name}</h2><p>${f.line}</p></div><div class="r"><ul>${f.inside.map((d) => `<li>${d}</li>`).join('')}</ul><div class="buy"><b>${C.currency}${f.price}</b><button class="btn" type="button" data-more="${i}" data-say="Add to box">Add to box</button></div></div>`; copy.append(text);
    const dot = document.createElement('button'); dot.setAttribute('aria-label', f.name); dot.onclick = () => pick(i); names.append(dot);
    return { f, sky, word, letters: [...word.querySelectorAll('i')], thing, img: thing.firstChild, text, dot };
  });

  /* the small things: cut-out pictures, each also kept in two blurred sizes for depth */
  const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const pre = (im, px, blur) => { const k = px / Math.max(im.width, im.height), c = document.createElement('canvas'), p = blur * 3; c.width = im.width * k + p * 2; c.height = im.height * k + p * 2; const g = c.getContext('2d'); if (blur) g.filter = `blur(${blur}px)`; g.drawImage(im, p, p, im.width * k, im.height * k); return c; };
  const art = FN.map(() => []);
  const rest = () => new Promise((ok) => setTimeout(ok, 12));      // the pictures are prepared one at a time, so the page never stops for them
  const loadArt = async (i) => { if (art[i].length || art[i].busy) return; art[i].busy = 1; const list = (await Promise.all(bits[FN[i].id].map((n) => load(`img/${n}.webp`)))).filter(Boolean); const made = []; for (const im of list) { const o = {}; for (const [k, px, blur] of [['s', 220, 0], ['m', 170, 5], ['l', 260, 13]]) { o[k] = await createImageBitmap(pre(im, px, blur)); await rest(); } made.push(o); } art[i] = made; };

  // where the pieces float when a flavour is centre stage: a loose ring, some behind the object, some in front of it
  const FLOAT = FN.map((_, i) => Array.from({ length: 17 }, (_, k) => { const a = k / 17 * TAU + rnd(.3), big = k % 6 === 0; return { a, r: big ? rnd(.95, 1.15) : rnd(.62, 1), size: big ? rnd(.2, .28) : rnd(.055, .115), z: big ? 'l' : k % 4 === 1 ? 'm' : 's', front: big || k % 3 === 0, spin: rnd(-.25, .25), rot: rnd(TAU), ph: rnd(TAU), par: big ? 46 : rnd(8, 24), k }; }));
  const STORM = Array.from({ length: 84 }, (_, k) => ({ y: rnd(-.1, 1.1), o: rnd(-.42, .42), size: k % 7 === 0 ? rnd(.22, .4) : rnd(.05, .15), z: k % 7 === 0 ? 'l' : k % 3 === 0 ? 'm' : 's', w: rnd(.03, .16), ph: rnd(TAU), spin: rnd(-7, 7), k }));

  const back = $('#back', root), front = $('#front', root), gb = back.getContext('2d'), gf = front.getContext('2d');
  let W, H, dpr, phone, cx, cy, box, milk = null, pool = 0, born = -9, was = -1; const MILK = FN.map((f) => f.milk.map(rgb));
  createMilk([$('#milk', root), $('#milk2', root)], 'img/milk.webp').then((m) => { milk = m; root.classList.add('milky'); W = 0; size(); }).catch(() => {});   // without WebGL the page simply has no milk
  const size = () => {
    const w = root.clientWidth, h = root.clientHeight; if (w === W && Math.abs(h - H) < 90 && w < 800) return; W = w; H = h; phone = W < 800; dpr = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.5);
    for (const c of [back, front]) { c.width = W * dpr; c.height = H * dpr; }
    box = S[0].thing.offsetWidth; cx = W / 2; cy = S[0].thing.offsetTop + box / 2;
    for (const s of S) { s.word.style.fontSize = '100px'; const w100 = s.letters.reduce((a, l) => a + l.parentNode.getBoundingClientRect().width, 0); s.word.style.fontSize = Math.min(100 * W * (phone ? .9 : .9) / w100, H * (phone ? .26 : .52)) + 'px'; }
    if (milk) { milk.size(W * dpr, H * dpr); pool = phone || W < H ? Math.min(...S.map((s) => s.text.offsetTop)) - 26 : H * .925; }
  };

  let pos = 0, goal = 0, axis = 0, slide = false, side = false, held = false, idle = 0, on = true, px = 0, py = 0, tx = 0, ty = 0, now = -1, intro = still ? 1 : 0;
  const CALM = 4, film = root.parentNode, room = () => film.offsetHeight - root.offsetHeight;
  const place = (i, behavior) => scrollTo({ top: film.getBoundingClientRect().top + scrollY + room() * i / (N - 1), behavior }), pinned = () => slide || film.getBoundingClientRect().bottom >= root.offsetHeight - 2;
  // sideways to flavour p. In Scroll the page is put at that flavour's place too, so scrolling carries on from there
  const go = (p) => { goal = p; side = true; idle = 0; if (Number.isInteger(pos)) axis = 1; for (const k of [0, 1, -1]) loadArt(mod(p + k)); if (!slide) place(mod(p), 'instant'); };
  const pick = (i) => { if (slide) go(goal + Math.round(near(i, goal))); else place(i, still ? 'instant' : 'smooth'); };
  const ways = [...root.querySelectorAll('[data-way]')];
  const setWay = (s) => { if (s === slide) return; const i = mod(Math.round(goal)); slide = s; film.classList.toggle('slide', s); ways.forEach((b) => b.setAttribute('aria-pressed', (b.dataset.way === 'slide') === s)); if (s) goal = Math.round(goal); else side = true; idle = 0; place(i, 'instant'); };
  ways.forEach((b) => { b.onclick = () => setWay(b.dataset.way === 'slide'); });
  // each flavour rests for a while, then the scroll carries the next one in
  const read = () => { const v = clamp(-film.getBoundingClientRect().top / Math.max(1, room())) * (N - 1), k = Math.min(N - 2, Math.floor(v)); goal = k + smooth(clamp((v - k - .2) / .6)); const n = Math.round(goal); loadArt(n); loadArt(mod(n + 1)); if (n) loadArt(n - 1); };

  function layout(t) {
    const lo = Math.floor(pos), f = pos - lo, A = mod(lo), B = mod(lo + 1), c = Math.round(pos);
    S.forEach((s, i) => {
      s.sky.style.display = i === A ? '' : 'none';
      // word: letters roll away through their own windows, one after another
      const d = near(i, pos), seen = Math.abs(d) < .62; s.word.style.visibility = seen ? '' : 'hidden';
      if (seen) s.letters.forEach((l, k) => { const q = clamp(Math.abs(d) * 2.6 - k * .06, 0, 1.15); l.style.transform = `translate${axis ? 'X' : 'Y'}(${(Math.sign(d) * smooth(clamp(q)) * 112).toFixed(1)}%)`; });
      // ice bar: comes up out of the milk and leaves through the top, or is thrown across in a low arc
      const e = i === 0 && pos === 0 ? intro : 1, k = 1 - clamp(Math.abs(d)), fit = s.f.fit || 1, bob = still ? 0 : Math.sin(t * .9 + i * 2) * 7 * k;
      s.thing.style.visibility = Math.abs(d) < .98 ? '' : 'hidden';
      const sx = axis * d * (W + box) * .56, sy = axis ? -Math.sin(Math.min(1, Math.abs(d)) * Math.PI) * H * .1 : d * H * 1.12;
      s.thing.style.transform = `translate3d(${sx.toFixed(1)}px,${(sy + bob - (1 - fit) * box * .3 + (1 - e) * H * .9).toFixed(1)}px,0) perspective(1100px) rotateY(${(tx * 11 + d * (axis ? -26 : 30)).toFixed(2)}deg) rotateX(${(-ty * 7).toFixed(2)}deg) rotate(${(d * (axis ? 20 : -16) + (still ? 0 : Math.sin(t * .7 + i) * 1.6)).toFixed(2)}deg) scale(${(mix(.86, 1, smooth(k)) * fit).toFixed(4)})`;
      s.thing.style.zIndex = d > 0 ? 1 : 2;
      const w = clamp(1 - Math.abs(d) * 3.2); s.text.style.opacity = w * e; s.text.style.transform = `translate${axis ? 'X' : 'Y'}(${(d * (axis ? 120 : 46)).toFixed(1)}px)`; s.text.style.visibility = w > 0 ? '' : 'hidden';
    });
    if (mod(c) !== now) { now = mod(c); S.forEach((s, i) => { s.dot.setAttribute('aria-current', i === now); s.text.setAttribute('aria-hidden', i !== now); }); document.querySelector('meta[name=theme-color]').content = FN[now].b; }
  }
  function stamp(g, im, x, y, px, rot, al = 1) { const k = px / Math.max(im.width, im.height) * dpr, c = Math.cos(rot) * k, s = Math.sin(rot) * k; g.globalAlpha = al; g.setTransform(c, s, -s, c, x * dpr, y * dpr); g.drawImage(im, -im.width / 2, -im.height / 2); }
  let warm = 0;
  function world(n, r) { gb.setTransform(dpr, 0, 0, dpr, 0, 0); gb.globalAlpha = 1; const y = H * .52, g = gb.createRadialGradient(W / 2, y, 0, W / 2, y, Math.hypot(W / 2, y) * 1.05); g.addColorStop(0, n.a); g.addColorStop(.381, n.b); g.addColorStop(1, n.d); gb.fillStyle = g; gb.beginPath(); gb.arc(W / 2, H * .56, r * Math.hypot(W, H) / Math.SQRT2, 0, TAU); gb.fill(); }
  function draw(t) {
    for (const g of [gb, gf]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * dpr, H * dpr); }
    // colour: the next world opens as a circle from behind the bar. Drawn here, because an animated clip-path stops the page when it starts
    { const l = Math.floor(pos), q = pos - l, n = FN[mod(l + 1)]; if (q > .03) world(n, smooth(clamp(q * 1.15)) * 1.2); else if (warm < 16) world(FN[mod(l)], .003 * 1.5 ** warm++); }   // drawn once in the colour that is already there while the page opens: the first time costs the graphics card a third of a second
    const u = Math.min(W * (phone ? 1.25 : .62), H * .95), lo = Math.floor(pos), f = pos - lo;
    for (const i of [mod(lo), mod(lo + 1)]) {
      const A = art[i]; if (!A.length) continue; const d = near(i, pos), out = Math.abs(d); if (out > .75) continue;
      const burst = smooth(clamp(out * 1.7)), al = clamp(1.7 - out * 3), e = i === 0 && pos === 0 ? intro : 1; if (al <= 0) continue;
      for (const p of FLOAT[i]) {                 // pieces blow outward as their flavour leaves, and gather in as it arrives
        const a = p.a + burst * .7 * Math.sign(d) + (still ? 0 : Math.sin(t * .13 + p.ph) * .07), r = p.r * mix(.25, 1, smooth(e)) * (1 + burst * 1.5) * u * .62;
        const x = cx + Math.cos(a) * r * (phone ? .82 : 1.22) + tx * p.par * -1, y = cy + Math.sin(a) * r * (phone ? 1 : .74) + ty * p.par * -1 + (still ? 0 : Math.sin(t * .8 + p.ph) * 9);
        const low = phone ? clamp((y - H * .7) / (H * .06)) : clamp((y - H * .64) / (H * .08)) * clamp((Math.abs(x - cx) - W * .17) / (W * .05));   // keep the writing clear
        const im = A[p.k % A.length][p.z]; stamp(p.front ? gf : gb, im, x, y, p.size * u * (1 + burst * .8), p.rot + t * p.spin * (still ? 0 : 1) + burst * 3, al * clamp(e * 2) * (1 - low * (1 - burst)));
      }
    }
    if (f > .015 && f < .985 && !still) {         // the storm that carries one flavour into the next
      const A = art[mod(lo)], B = art[mod(lo + 1)];
      for (const p of STORM) { const q = f * 1.5 - .25 + p.o * .5; if (q < -.2 || q > 1.2) continue; const L = p.k % 5 < 2 ? A : B; if (!L.length) continue; const wave = Math.sin(q * 6 + p.ph) * p.w, x = axis ? mix(W * 1.2, -W * .2, q) : p.y * W + wave * W * .5, y = axis ? p.y * H + wave * H - (q - .5) * H * .16 : mix(H * 1.2, -H * .2, q); stamp(gf, L[p.k % L.length][p.z], x, y, p.size * u, p.ph + q * p.spin, 1); }
    }
  }
  function pour(t) {                             // the splash belongs to the flavour nearest the middle: up when it arrives, down before it leaves
    const lo = Math.floor(pos), f = pos - lo, i = mod(Math.round(pos)), out = Math.abs(near(i, pos)); if (i !== was) { was = i; born = t; }
    const age = still ? 9 : t - born, jump = 1 - Math.exp(-age * 3.1) * Math.cos(age * 4.6), up = jump * smooth(clamp((.5 - out) / .34)) * (i === 0 && pos === 0 ? clamp(intro * 1.1) : 1);
    const A = MILK[mod(lo)], B = MILK[mod(lo + 1)], q = smooth(clamp((f - .3) / .4)), two = (k) => A[k].map((v, j) => mix(v, B[k][j], q));
    milk.draw({ at: [(cx + tx * -10) * dpr, pool * dpr, (phone || W < H ? Math.min(W * 1.12, H * .62) : Math.min(W * .62, H * .86)) * dpr], lo: two(0), hi: two(1), up, t, flip: i % 2 ? -1 : 1, sway: still ? 0 : 1 });
  }
  let last = performance.now(); const t0 = last;
  function frame(n) {
    if (!on) return; const dt = Math.min(.05, (n - last) / 1000); last = n; const t = (n - t0) / 1000;
    if (intro < 1 && art[0].length) intro = Math.min(1, intro + dt / 1.5);
    if (!held) {
      const own = slide || side; if (!own) read(); const v = goal - pos; pos += v * (1 - Math.exp(-dt * (still ? 60 : own ? 4.6 : 9)));
      if (Math.abs(v) < (own ? .003 : .0012)) { pos = goal; if (own) { pos = goal = mod(goal); side = false; } axis = slide ? 1 : 0; }
      if (slide && !still && intro === 1 && pos === goal && !copy.matches(':hover') && !root.querySelector(':focus-visible')) { idle += dt; if (idle > CALM) go(goal + 1); }   // in Slide it turns by itself, but not under a pointer on the button
    }
    tx += (px - tx) * (1 - Math.exp(-dt * 5)); ty += (py - ty) * (1 - Math.exp(-dt * 5));
    const e = intro; intro = 1 - Math.pow(1 - e, 3); layout(t); draw(t); if (milk) pour(t); intro = e; requestAnimationFrame(frame);
  }
  /* hands: a sideways drag works in both ways of moving, an up or down one is left to the page */
  let drag = '', sx = 0, sy = 0, sp = 0, vx = 0, lx = 0, lt = 0;
  root.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button || e.target.closest('button, a') || !pinned()) return; drag = '?'; sx = lx = e.clientX; sy = e.clientY; vx = 0; lt = e.timeStamp; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } if (!drag || !e.isPrimary) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (drag === '?') { if (Math.hypot(dx, dy) < 7) return; if (Math.abs(dy) > Math.abs(dx) || (!axis && !Number.isInteger(pos))) { drag = ''; return; } drag = 'on'; held = true; axis = 1; sp = pos; sx = e.clientX; root.classList.add('held'); for (const k of [1, -1]) loadArt(mod(Math.round(pos) + k)); return; }
    vx = mix(vx, (e.clientX - lx) / Math.max(4, e.timeStamp - lt), .5); lx = e.clientX; lt = e.timeStamp; pos = sp - dx / (W * (phone ? .8 : .5));
  }, { passive: true });
  const drop = () => { if (drag === 'on') { const p = pos - vx / (W * (phone ? .8 : .5)) * 180, a = Math.round(sp), most = Math.max(1, Math.round(Math.abs(pos - sp))); held = false; go(clamp(Math.round(p + Math.sign(pos - sp) * .3), a - most, a + most)); } drag = ''; root.classList.remove('held'); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  const turn = (k) => { if (!held && pinned()) go(Math.round(goal) + k); };
  root.querySelectorAll('[data-turn]').forEach((b) => { b.onclick = () => turn(+b.dataset.turn); });
  addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && on && !e.altKey && !e.ctrlKey && !e.metaKey) turn(k); });
  new ResizeObserver(size).observe(root); document.fonts.ready.then(() => { W = 0; size(); }); size();
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(root);
  loadArt(0).then(async () => { for (let i = 1; i < N; i++) { await S[i].img.decode().catch(() => {}); await loadArt(i); } }); requestAnimationFrame(frame);
  return { go: pick, get pos() { return pos; } };
}
