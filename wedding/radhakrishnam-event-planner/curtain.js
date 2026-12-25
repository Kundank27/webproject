/* A curtain of real flower strings. It covers the first screen, parts to show the bride, then hangs at the sides and sways when touched. */
(() => {
  const home = document.querySelector('#home'), photo = home.querySelector('img'), cv = document.createElement('canvas'), g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.setAttribute('aria-hidden', 'true'); home.append(cv); const show = () => home.classList.add('drawn'), tell = () => home.classList.add('told'); setTimeout(() => { show(); tell(); }, 6000);
  const N = 12, HOLD = .8, OPEN = 2.6, names = ['y0', 'y1', 'o0', 'o1', 'j', 'r0', 'r1', 'r2', 'petal', 'lotus'], src = {}, pic = {};
  // each kind of string: which flower sits at place k, its size and the gap to the next
  const KIND = [(k) => ['o' + k % 2, 36, 25], (k) => (k % 9 === 8 ? ['r' + (k / 9 | 0) % 3, 38, 27] : ['j', 25, 15]), (k) => ['y' + k % 2, 36, 25], (k) => (k % 4 === 3 ? ['j', 24, 17] : ['r' + k % 2, 33, 24]), (k) => [(k % 8 < 4 ? 'o' : 'y') + k % 2, 34, 24]];
  let W, H, D, U, S = [], petals = [], t = 0, last = 0, seen = true, run = false, open = still ? 1 : 0, mx = -999, my = 0, vx = 0, vy = 0, left = 0;
  const ease = (x) => (x = Math.max(0, Math.min(1, x)), x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2), mix = (a, b, k) => a + (b - a) * k, hash = (n) => (Math.sin(n * 127.1) * 43758.5 % 1 + 1) % 1;

  // flowers are drawn once at screen size with a soft shadow, so each frame only copies them
  const stamp = (n, size) => { const key = n + size; if (pic[key]) return pic[key]; const i = src[n], c = document.createElement('canvas'), s = size * U * D, k = s / Math.max(i.width, i.height), q = s * 1.3; c.width = c.height = Math.ceil(q); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(50,8,16,.42)'; x.shadowBlur = s * .1; x.shadowOffsetY = s * .05; x.drawImage(i, (q - i.width * k) / 2, (q - i.height * k) / 2, i.width * k, i.height * k); return pic[key] = c; };
  const string = (i, x0, x1, l0, l1, kind, end, keep) => { const b = []; let y = 6, k = 0; const most = Math.max(l0, l1); while (y < most) { const [n, s, gap] = KIND[kind](k + (i < 200 ? i * 4 : 0)); b.push({ y: y / most, n, s, r: (hash(i * 31 + k) - .5) * (n === 'j' ? 2.6 : 1.5) }); y += gap * U; k++; } if (end) b.push({ y: 1, n: end, s: 46, r: 0 }); return { i, x0, x1, l0, l1, b, keep, p: Array.from({ length: N }, (_, k) => { const x = open ? x1 : x0, l = open ? l1 : l0; return { x, y: l * k / (N - 1), ox: x, oy: l * k / (N - 1) }; }) }; };
  const build = () => {
    D = Math.min(devicePixelRatio || 1, 2); W = home.clientWidth; H = home.clientHeight; cv.width = W * D; cv.height = H * D; for (const k in pic) delete pic[k];
    const phone = W <= 760, pad = parseFloat(getComputedStyle(home).paddingLeft) || 20; U = phone ? .84 : Math.min(1.25, Math.max(1, W / 1440)); S = [];
    const end = phone ? photo.clientHeight * .86 : H * 1.05, n = Math.ceil(W / (27 * U)), a = Math.floor(n * .4), bw = phone ? 10 : pad * .24, cw = phone ? 16 : W * .075;
    // a short fringe along the top stays for good
    const m = Math.round(W / (phone ? 40 : 58)); for (let i = 0; i < m; i++) { const x = (i + .5) / m * W, l = (phone ? 34 : 46) * U * (1 + .55 * Math.abs(Math.cos(i / m * Math.PI * (phone ? 3 : 6)))); S.push(string(i + 200, x, x, l, l, i % 2 ? 1 : 0, i % 2 ? 'lotus' : '', 1)); }
    for (let i = 0; i < n; i++) { const L = i < a, c = L ? a : n - a, j = L ? i : i - a, x0 = (i + .5) / n * W, x1 = L ? j / c * bw : W - cw + (j + .5) / c * cw; S.push(string(i, x0, x1, H * 1.06, end * (.9 + .1 * hash(i)), [0, 1, 3, 2, 4, 1, 0, 3][(L ? j / Math.ceil(c / 4) : j / Math.ceil(c / 7)) % 1 ? i % 8 : Math.round(L ? j / Math.ceil(c / 4) : j / Math.ceil(c / 7)) + (L ? 0 : 1)], 'lotus', L ? j % Math.ceil(c / 4) === 0 : j % Math.ceil(c / 7) === 0)); }
  };
  const step = (dt) => {
    const o = still ? 1 : (t - HOLD) / OPEN; open = o >= 1 ? 1 : 0; if (o > .42) tell(); vx *= .86; vy *= .86;
    for (const s of S) {
      const far = Math.abs(s.x0 / W - .42), k = ease(o * 1.25 - far * .28), x = mix(s.x0, s.x1, k), seg = mix(s.l0, s.l1, k) / (N - 1), P = s.p; P[0].x = x; P[0].y = -4;
      for (let i = 1; i < N; i++) { const p = P[i], dx = p.x - p.ox, dy = p.y - p.oy; p.ox = p.x; p.oy = p.y; let fx = Math.sin(t * 1.1 + s.i * .7 + i * .25) * 26; const ax = p.x - mx, ay = p.y - my, d = Math.hypot(ax, ay), R = 95; if (d < R) { const f = 1 - d / R; fx += vx * 58 * f + Math.sign(ax || 1) * 900 * f * Math.min(1, Math.abs(vx) * .2 + .1); } p.x += dx * .982 + fx * dt * dt; p.y += dy * .982 + 2400 * dt * dt; }
      for (let r = 0; r < 7; r++) for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d; if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; } }
    }
    for (const p of petals) { p.t += dt; p.vy += (p.fall - p.vy) * dt * 2; p.vx *= .99; p.x += (p.vx + Math.sin(p.t * 2.4 + p.h) * 46) * dt; p.y += p.vy * dt; } petals = petals.filter((p) => p.y < H + 40);
    if (!still && o > .12 && o < .95 && Math.random() < (W > 760 ? .55 : .3)) drop(W * (.42 + (Math.random() - .5) * (.2 + o)), -20, 0, 60);
  };
  const drop = (x, y, vx, vy) => { if (petals.length < 90) petals.push({ x, y, vx, vy, t: 0, h: Math.random() * 9, fall: 110 + Math.random() * 120, n: Math.random() < .7 ? 'petal' : Math.random() < .5 ? 'o0' : 'r2', s: Math.random() < .5 ? 20 : 27 }); };
  const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const fade = still ? 0 : Math.max(0, Math.min(1, 1 - (t - HOLD - OPEN - .4) / .8));
    for (const s of S) {
      const al = s.keep ? 1 : fade; if (al <= 0) continue; g.globalAlpha = al; const P = s.p, len = P[N - 1].y; if (len < 1) continue;
      g.strokeStyle = 'rgba(70,90,40,.8)'; g.lineWidth = 1.4 * D; g.beginPath(); g.moveTo(P[0].x * D, P[0].y * D); for (let i = 1; i < N; i++) g.lineTo(P[i].x * D, P[i].y * D); g.stroke();
      const short = s.l1 < s.l0 * .95 ? mix(1, s.l1 / s.l0, ease((t - HOLD) / OPEN * 1.25)) : 1, c = s.b.length - 1;
      s.b.forEach((b, i) => { const y = b.y / (i === c ? 1 : short); if (y > 1) return; const q = y * (N - 1), k = Math.min(N - 2, q | 0), f = q - k, A = P[k], B = P[k + 1], x = mix(A.x, B.x, f), v = mix(A.y, B.y, f); if (v > H + 40) return; const im = stamp(b.n, b.s), r = b.r + Math.atan2(B.x - A.x, B.y - A.y) * -1, co = Math.cos(r), si = Math.sin(r), h = im.width / 2; g.setTransform(co, si, -si, co, x * D, v * D); g.drawImage(im, -h, -h); }); g.setTransform(1, 0, 0, 1, 0, 0);
    }
    g.globalAlpha = 1; for (const p of petals) { const im = stamp(p.n, p.s), r = p.t * 1.6 + p.h, w = Math.cos(p.t * 2.2 + p.h) * .75 + .25; g.setTransform(Math.cos(r) * w, Math.sin(r) * w, -Math.sin(r), Math.cos(r), p.x * D, p.y * D); g.drawImage(im, -im.width / 2, -im.height / 2); }
  };
  const loop = (now) => { if (!seen) { run = false; return; } left = Math.min(.05, left + (now - last) / 1000); last = now; while (left >= 1 / 60) { t += 1 / 60; left -= 1 / 60; step(1 / 60); } paint(); requestAnimationFrame(loop); };
  const go = () => { if (still || run || !S.length) return; run = true; last = performance.now(); requestAnimationFrame(loop); };
  Promise.all([photo.decode().catch(() => 0), ...names.map((n) => new Promise((ok, no) => { const i = src[n] = new Image(); i.onload = ok; i.onerror = no; i.src = `img/f/${n}.webp`; }))]).then(() => {
    build(); if (still) { for (let i = 0; i < 90; i++) step(1 / 60); t = 99; } paint(); show(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(home); go();
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w && Math.abs(home.clientHeight - H) < 90) return; w = innerWidth; build(); if (still) { for (let i = 0; i < 90; i++) step(1 / 60); paint(); } });
  }).catch(() => { show(); tell(); });
  home.addEventListener('pointermove', (e) => { const b = home.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (mx > -900) { vx = Math.max(-40, Math.min(40, mix(vx, x - mx, .5))); vy = y - my; } mx = x; my = y; if (Math.abs(vx) > 14 && Math.random() < .25 && S.some((s) => s.keep && s.p.some((p) => Math.hypot(p.x - x, p.y - y) < 40))) drop(x, y, vx * 5, -40); }, { passive: true });
  home.addEventListener('pointerleave', () => { mx = -999; });
  // a tap on the photo throws petals, as families do
  home.addEventListener('click', (e) => { if (still || e.target.closest('a')) return; const b = home.getBoundingClientRect(); for (let i = 0; i < 22; i++) drop(e.clientX - b.left, e.clientY - b.top, (Math.random() - .5) * 520, -120 - Math.random() * 260); });
})();
