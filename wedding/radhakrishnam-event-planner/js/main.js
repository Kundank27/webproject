(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t) => (t = cl(t), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let seed = 7; const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); };
  const lenis = still ? null : new Lenis({ lerp: .1 }); if (lenis) { const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView(); });

  /* ---------- functions ---------- */
  [['Haldi', 'haldi1', '#e59a00', '#ffdf4f', '50% 14%', 'Marigolds, turmeric and a courtyard nobody leaves clean.', '27vw'], ['Mehendi', 'mehndi3', '#14532f', '#b9e36b', '50% 74%', 'Low seats, good artists, and someone to hold your chai.', '20vw'], ['Baraat', 'r-baraat', '#8a2a0c', '#ffb14a', '50% 40%', 'The horse, the band, and a safa tied for every last cousin.', '24vw'], ['Phere', 'r-phere', '#7d0a22', '#ff8f7a', '50% 12%', 'Fire, flowers and a pandit who keeps to the muhurat.', '27vw'], ['Reception', 'h-couple', '#1c1f6b', '#9fc4ff', '45% 40%', 'A thousand small lights, hot dinner, and one last dance.', '17.5vw']].forEach(([n, img, c, h, at, t, fit]) => $('#rasm').insertAdjacentHTML('beforeend', `<article class="f" style="--c:${c};--i:#fff;--h:${h};--at:${at};--fit:${fit}"><div><div class="ph"><img src="assets/img/${img}.jpg" alt="${n}" loading="lazy"></div><h2>${n}</h2><p>${t}</p></div></article>`));

  /* ---------- decor ---------- */
  [['mandap', 'The mandap', 'Four pillars, fresh flowers on every side.', 7, '7/6', '88%', '#f39ab8', '#b3164f'], ['jhula', 'The jhula', 'For haldi photos, and for dadi all day.', 5, '5/6', '80%', '#ffd36b', '#d57b06'], ['peacock', 'The mor', 'Two of them, life size, at the gate.', 4, '4/5', '74%', '#7fd6c8', '#117a78'], ['lamp', 'Deep stambh', 'Brass, six tiers, real flame.', 4, '4/5', '80%', '#ff9d6b', '#a72416'], ['cow', 'The gau', 'Painted by hand, in the Nathdwara way.', 4, '4/5', '66%', '#a9b8ff', '#373c9c'], ['urli', 'Lotus urli', 'Water, lotus and floating diyas.', 5, '5/4', '86%', '#bfe08a', '#3d7a2c'], ['arch', 'The phool gate', 'Where everyone stops for a photo.', 7, '7/5', '92%', '#ffc2a8', '#d4553c']].forEach(([id, n, t, s, r, z, a, b]) => $('.niches').insertAdjacentHTML('beforeend', `<figure style="--s:${s};--r:${r};--z:${z};--a:${a};--b:${b}"><div class="in"><img src="img/${id}${s > 5 ? '' : '-s'}.webp" alt="${n}" loading="lazy"></div><figcaption><b>${n}</b>${t}</figcaption></figure>`));

  /* ---------- photos ---------- */
  [['g-carshoot', 'A bridal shoot with an old car, Jaipur', 7, '7/5'], ['g-varmala', 'Varmala', 5, '5/5.1'], ['haldi4', 'Haldi under yellow cloth', 4, '4/5'], ['g-sindoor', 'Sindoor', 8, '8/4.96'], ['g-rangoli', 'A peacock in rangoli', 6, '3/2'], ['r-kanyadaan', 'Kanyadaan', 6, '3/2'], ['mehndi2', 'Bridal mehendi', 4, '1'], ['g-lotus', 'Lotus buds and jasmine', 4, '1'], ['diya2', 'Diyas around a flower rangoli', 4, '1'], ['h-bride', 'The bride, just before', 12, '12/5.6']].forEach(([id, n, s, r]) => $('.wall').insertAdjacentHTML('beforeend', `<button style="--s:${s};--r:${r}" aria-label="Look closer: ${n}"><img src="assets/img/${id}.jpg" alt="${n}" loading="lazy"></button>`));
  const look = $('#look'); $('.wall').onclick = (e) => { const i = $('img', e.target.closest('button') || document.createElement('i')); if (!i) return; $('img', look).src = i.src; $('img', look).alt = $('p', look).textContent = i.alt; look.showModal(); }; look.onclick = (e) => { if (e.target.tagName !== 'IMG') look.close(); };

  /* ---------- date ---------- */
  const now = new Date(); let month = ''; $('.months').innerHTML = Array.from({ length: 12 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() + 1 + i, 1); return `<button type="button" aria-pressed="false" data-m="${d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}">${d.toLocaleDateString('en-IN', { month: 'short' })} ${String(d.getFullYear()).slice(2)}</button>`; }).join('');
  $('.months').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; month = b.dataset.m; $$('.months button').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
  $('form').onsubmit = (e) => { e.preventDefault(); $('.sent').textContent = month ? `Thank you. On a real website, your request for ${month} would now reach the planner.` : 'Please tap a month first.'; };
  fetch('assets/img/credits.json').then((r) => r.json()).then((c) => { const used = new Set($$('img').map((i) => (i.getAttribute('src') || '').split('/').pop().replace('.jpg', ''))); $('#credits').innerHTML = Object.entries(c).filter(([k]) => used.has(k)).map(([, v]) => `<li><a href="${v.page}">${v.title}</a>, ${v.artist}, ${v.license}</li>`).join(''); });

  /* ---------- the courtyard. s is how much of the day is done: 0 is six in the morning, 1 is eight at night ---------- */
  // x: side to side, -1 to 1. y: where it stands, 0 top to 1 bottom. w: width. at: when it comes in. [desktop], [phone]
  const OB = [
    { id: 'mandap', d: [0, .82, 610], p: [0, .70, 540], at: [.13, .30], how: 'build', z: .5 },
    { id: 'jhula', d: [-.60, .83, 370], p: [-.66, .80, 270], at: [.44, .54], how: 'drop', z: .7 },
    { id: 'cow', d: [.58, .82, 260], p: [.66, .775, 200], at: [.48, .58], how: 'right', z: .7 },
    { id: 'lamp', d: [-.33, .87, 300], p: [-.30, .82, 220], at: [.58, .66], how: 'rise', z: .9 },
    { id: 'lamp', d: [.33, .87, 300], p: [.30, .82, 220], at: [.60, .68], how: 'rise', z: .9, flip: 1 },
    { id: 'peacock', d: [.87, .92, 400], p: [.66, .90, 250], at: [.62, .71], how: 'right', z: 1.25 },
    { id: 'urli', d: [-.87, .955, 330], p: [-.60, .915, 210], at: [.65, .73], how: 'left', z: 1.25 },
  ];
  const DAY = [[0, 'An empty courtyard. We sweep it first.'], [.13, 'The mandap goes up, pillar by pillar.'], [.29, 'The flowers arrive, still wet.'], [.44, 'The jhula is hung and tested by two uncles.'], [.58, 'Brass, lotus water and lamps.'], [.76, 'The diyas are lit, one by one.'], [.93, 'You walk in.']];
  const sec = $('#aangan'), pin = $('.pin'), court = $('.court img'), word = $('.word'), night = $('.night'), veil = $('.veil'), shade = $('.shade'), open = $('.open'), day = $('.day'), hour = $('b', day), line = $('p', day), box = $('.things');
  const fetchImg = (im, n, ok) => { let again = 0; im.onload = () => ok(im); im.onerror = () => { if (again++ < 4) setTimeout(() => { im.src = `img/${n}.webp?${again}`; }, 500 * again); }; im.src = `img/${n}.webp`; };
  OB.forEach((o) => { o.el = new Image(); o.el.alt = ''; o.el.hidden = true; fetchImg(o.el, o.id, () => { o.el.hidden = false; }); box.append(o.el); });
  const cb = $('#behind'), cf = $('#light'), gb = cb.getContext('2d'), gf = cf.getContext('2d'); let W, H, u, tall, dpr;
  const glow = document.createElement('canvas'); glow.width = glow.height = 128; { const g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(.12, 'rgba(255,170,70,.75)'); r.addColorStop(.4, 'rgba(255,120,40,.2)'); r.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  const diya = document.createElement('canvas'); diya.width = diya.height = 96; { const g = diya.getContext('2d'), r = g.createLinearGradient(0, 50, 0, 90); r.addColorStop(0, '#d9713a'); r.addColorStop(1, '#5e1f10'); g.fillStyle = r; g.beginPath(); g.moveTo(8, 54); g.quadraticCurveTo(48, 118, 88, 54); g.closePath(); g.fill(); g.fillStyle = '#7a2c14'; g.beginPath(); g.ellipse(48, 54, 40, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd36b'; g.beginPath(); g.moveTo(48, 4); g.quadraticCurveTo(66, 40, 48, 54); g.quadraticCurveTo(30, 40, 48, 4); g.fill(); g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(48, 40, 6, 12, 0, 0, TAU); g.fill(); }
  const bits = []; const small = (im, px) => { const c = document.createElement('canvas'), k = px / Math.max(im.width, im.height); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; };
  ['b-lotus', 'b-mari', 'b-petal'].forEach((n, i) => fetchImg(new Image(), n, (im) => { bits[i] = small(im, 110); }));
  let ropes = [], lamps = []; const fall = Array.from({ length: 46 }, () => ({ x: rnd(-.05, 1.05), v: rnd(.04, .1), ph: rnd(0, TAU), s: rnd(16, 40), k: Math.floor(rnd(0, 99)), y: rnd() }));
  const size = () => {
    const w = pin.clientWidth, h = pin.clientHeight; if (w === W && Math.abs(h - H) < 90 && w < 800) return; W = w; H = h; tall = W < H * .8; u = tall ? Math.min(W / 390, H / 760) * .72 : Math.min(W / 1440, H / 810); dpr = Math.min(devicePixelRatio || 1, 1.5);
    for (const c of [cb, cf]) { c.width = W * dpr; c.height = H * dpr; }
    OB.forEach((o) => { const [x, y, ww] = tall ? o.p : o.d; o.w = ww * u; o.x = W / 2 + x * W / 2; o.y = y * H; o.el.style.width = o.el.style.height = o.w + 'px'; });
    seed = 21; const n = tall ? 9 : 17; ropes = Array.from({ length: n }, (_, i) => { const q = i / (n - 1), side = Math.abs(q - .5) * 2; return { x: q * W, len: H * (.07 + .3 * side * side + rnd(0, .05)), ph: rnd(0, TAU), at: .29 + rnd(0, .1) }; });
    lamps = Array.from({ length: tall ? 60 : 130 }, (_, i) => { const y = rnd(tall ? .74 : .76, .985); return { x: rnd(0, 1) * W, y: y * H, s: mix(.45, 1.5, (y - .74) / .25) * u * (tall ? 1.3 : 1), at: .76 + rnd(0, .16), ph: rnd(0, TAU) }; }).filter((l) => Math.abs(l.x - W / 2) > W * .07 || l.y > H * .93);
  };
  let p = still ? 1 : 0, px = 0, py = 0, mx = 0, my = 0, last = 0, on = true;
  const stamp = (g, c, x, y, s, r, a = 1) => { const k = s / Math.max(c.width, c.height) * dpr, m = Math.cos(r) * k, n = Math.sin(r) * k; g.globalAlpha = a; g.setTransform(m, n, -n, m, x * dpr, y * dpr); g.drawImage(c, -c.width / 2, -c.height / 2); };
  function draw(t) {
    const back = 1 - sm(p / .13), s = still ? 1 : Math.max(back, cl((p - .17) / .70)), walk = still ? 0 : sm((p - .88) / .12), n = sm((s - .70) / .2), zoom = 1 + .06 * s + walk * .55;
    const X = W / 2, Y = H * .72, cam = (x, y, z) => [X + (x - X) * (1 + (zoom - 1) * z) - px * 26 * z, Y + (y - Y) * (1 + (zoom - 1) * z) - py * 12 * z, 1 + (zoom - 1) * z];
    court.style.transform = `translate(${(-px * 8).toFixed(1)}px,${(-py * 4).toFixed(1)}px) scale(${(1.03 + (zoom - 1) * .5).toFixed(4)})`; court.style.transformOrigin = '50% 60%'; night.style.opacity = veil.style.opacity = n.toFixed(3);
    const wo = Math.max(1 - sm(p / .07), sm((s - .9) / .08) * (p > .3)); word.style.opacity = wo.toFixed(3); word.style.transform = `translateY(${((1 - wo) * 60 - py * 8).toFixed(1)}px) scale(${(1 + (zoom - 1) * .35).toFixed(4)})`;
    for (const o of OB) {
      const k = cl((s - o.at[0]) / (o.at[1] - o.at[0])), e = 1 - Math.pow(1 - k, 3); o.el.style.visibility = k > .002 ? 'visible' : 'hidden'; if (k <= .002) continue;
      let [x, y, z] = cam(o.x, o.y, o.z); let rot = 0; o.el.style.clipPath = o.how === 'build' && k < 1 ? `inset(${((1 - k) * 100).toFixed(1)}% -5% 0 -5%)` : 'none';
      if (o.how === 'drop') { y -= (1 - e) * H * 1.1; rot = still ? 0 : Math.sin(k * 14) * (1 - k) * 5; } if (o.how === 'rise') { y += (1 - e) * H * .5; } if (o.how === 'right') x += (1 - e) * W * .7; if (o.how === 'left') x -= (1 - e) * W * .7;
      o.el.style.transform = `translate3d(${(x - o.w / 2).toFixed(1)}px,${(y - o.w).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(z * (o.flip ? -1 : 1)).toFixed(4)},${z.toFixed(4)})`;
    }
    for (const g of [gb, gf]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * dpr, H * dpr); g.globalCompositeOperation = 'source-over'; }
    const [lotus, mari, petal] = bits;
    if (lotus && mari) for (const r of ropes) { const k = sm((s - r.at) / .09); if (k <= 0) continue; const step = 21 * u * (tall ? 1.3 : 1), m = Math.ceil(r.len / step), sw = still ? 0 : Math.sin(t * .8 + r.ph) * .025; for (let i = 0; i < m; i++) { const y = i * step - (1 - k) * r.len * 1.1, last = i === m - 1; if (y < -step) continue; stamp(gb, last || i % 7 === 6 ? lotus : mari, r.x - px * 10 + sw * y, y, step * (last ? 2.1 : 1.45), last ? 3.14 : i * 1.7); } }
    const rain = sm((s - .29) / .05) * (1 - sm((s - .52) / .1)) + sm((s - .9) / .08); if (petal && rain > 0 && !still) for (const f of fall) { const y = ((f.y + t * f.v) % 1.2 - .1) * H; stamp(gf, petal, f.x * W + Math.sin(t + f.ph) * 30, y, f.s * u * (tall ? 1.3 : 1), t * .9 + f.ph, cl(rain) * .95); }
    if (n > 0 || s > .74) {
      gf.globalCompositeOperation = 'lighter'; const fk = (ph) => still ? 1 : .86 + Math.sin(t * 9 + ph) * .06 + Math.sin(t * 23 + ph * 3) * .05;
      for (const l of lamps) { const k = sm((s - l.at) / .03); if (!k) continue; const [x, y, z] = cam(l.x, l.y, 1); const f = fk(l.ph) * k; stamp(gf, glow, x, y, 74 * l.s * z * f, 0, .85); gf.globalCompositeOperation = 'source-over'; stamp(gf, diya, x, y, 26 * l.s * z, 0, k); gf.globalCompositeOperation = 'lighter'; stamp(gf, glow, x, y - 9 * l.s * z, 22 * l.s * z * f, 0, 1); }
      for (const o of OB) if (o.id === 'lamp') { const [x, y, z] = cam(o.x, o.y - o.w * .55, o.z); stamp(gf, glow, x, y, o.w * 2.1 * z, 0, .5 * n * fk(o.x)); }
      const [x, y, z] = cam(W / 2, H * .5, .5); stamp(gf, glow, x, y, (tall ? 900 : 1050) * u * z, 0, .26 * n);
    }
    const a = still ? 1 : 1 - sm((p - .015) / .05); open.style.opacity = a.toFixed(3); open.style.visibility = a > .01 ? 'visible' : 'hidden';
    const d = still ? 0 : sm((p - .06) / .06) * (1 - sm((p - .93) / .05)); day.style.opacity = shade.style.opacity = d.toFixed(3); const min = Math.round((6 + s * 14) * 12) * 5, h = Math.floor(min / 60), T = `${(h + 11) % 12 + 1}:${String(min % 60).padStart(2, '0')}`; if (hour.textContent !== T) hour.textContent = T;
    const L = p < .15 ? 'Let us go back to the morning.' : DAY.filter((q) => s >= q[0]).at(-1)[1]; if (line.textContent !== L) line.textContent = L;
  }

  /* everything below the courtyard follows the scroll */
  const fs = $$('.f').map((e) => ({ e, ph: $('.ph', e), im: $('.ph img', e), h: $('h2', e), pin: e.firstChild })), drift = [...$$('.niches img').map((e, i) => ({ e, r: e.parentNode, k: i % 2 ? 5 : 9 })), ...$$('.wall img').map((e) => ({ e, r: e.parentNode, w: 1 }))];
  function page() {
    for (const f of fs) {
      const r = f.e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const k = still ? 1 : cl((innerHeight * .55 - r.top) / (r.height - innerHeight * .75)), o = sm(k), w = innerWidth, h = f.pin.clientHeight, narrow = w < h;
      // a pointed window that grows until it is the whole screen
      const hw = mix(narrow ? w * .36 : h * .30, w * .75, o), top = mix(h * .13, -h * .75, o), bot = mix(h * .80, h * 1.05, o), sh = hw * .95, c = w / 2; f.ph.style.clipPath = o > .995 ? 'none' : `path("M${c - hw} ${bot}V${top + sh}C${c - hw} ${top + sh * .42} ${c - hw * .34} ${top + sh * .36} ${c} ${top}C${c + hw * .34} ${top + sh * .36} ${c + hw} ${top + sh * .42} ${c + hw} ${top + sh}V${bot}Z")`;
      f.im.style.transform = `scale(${mix(1.16, 1, o).toFixed(4)})`; f.e.style.setProperty('--o', sm((o - .6) / .35).toFixed(3)); f.h.style.transform = `translateY(${((1 - sm(k * 1.6)) * 34).toFixed(1)}%)`;
    }
    if (!still) for (const d of drift) { const r = d.r.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) continue; const q = cl((r.top + r.height / 2) / innerHeight, -.3, 1.3); d.e.style.transform = d.w ? `translateY(${((q - 1.3) / 1.6 * 10.7).toFixed(2)}%)` : `translateY(${((q - .5) * d.k).toFixed(2)}%) scale(${mix(1, .86, sm(q - .4)).toFixed(4)})`; }
  }
  const prog = () => still ? 1 : cl(scrollY / Math.max(1, sec.offsetHeight - innerHeight));
  const frame = (ms) => { const dt = Math.min(.05, (ms - last) / 1000); last = ms; page(); if (on) { p += (prog() - p) * (1 - Math.exp(-dt * 9)); if (still) p = 1; px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3)); draw(ms / 1000); } requestAnimationFrame(frame); };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(sec); new ResizeObserver(size).observe(pin); size(); p = prog(); requestAnimationFrame(frame);
})();
