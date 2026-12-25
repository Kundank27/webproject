(() => {
  const C = window.HOTEL, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k, grow = (a, b, k) => a * Math.pow(b / a, k);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, lite = Math.min(innerWidth, innerHeight) < 700; root.classList.add('js');

  /* booking: occasion, dates, guests, and a ready WhatsApp message */
  const R = C.rooms, all = R.reduce((a, b) => a + b), n = $('#n'); n.max = all;
  $('#win').innerHTML = R.map(() => '<svg viewBox="0 0 60 78"><path d="M3 76V34C3 24 12 25 15 17 20 18 26 13 30 3 34 13 40 18 45 17 48 25 57 24 57 34V76Z"/><text x="30" y="58"></text></svg>').join('');
  let occ = C.occasions[0]; $('#occ').innerHTML = C.occasions.map((o, i) => `<button type="button" aria-pressed="${!i}">${o}</button>`).join('');
  const ask = C.people.length ? C.people : [{ name: '', phone: '' }]; $('.send').innerHTML = ask.map((p) => `<a class="btn" target="_blank" rel="noopener">${p.name ? `WhatsApp ${p.name}` : 'Send on WhatsApp'}</a>`).join('');
  const nice = (v) => new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const paint = () => {
    const g = +n.value; let left = g, lit = 0; $('#no').textContent = g; n.style.setProperty('--v', (g - 1) / (all - 1) * 100 + '%');
    // two in a room first, then the extra beds, the basic rooms last
    const put = R.map(() => 0); for (const cap of [2, 3, 5]) R.forEach((k, i) => { const add = Math.min(left, Math.max(0, Math.min(k, cap) - put[i]), cap === 2 && i > 4 ? 0 : 99); put[i] += add; left -= add; });
    $$('#win svg').forEach((w, i) => { w.classList.toggle('on', put[i] > 0); lit += put[i] > 0; if (put[i]) w.querySelector('text').textContent = put[i]; });
    $('#say').textContent = g > 12 ? 'All five luxury rooms, and the basic rooms for the rest.' : lit > 1 ? `${g} people fit in ${['', 'one', 'two', 'three', 'four', 'five'][lit]} luxury rooms. The other rooms stay yours too.` : 'One luxury room is enough. The rest of the hotel stays yours.';
    const a = $('#a').value, b = $('#b').value; $('#b').min = a; const t = `Namaste, I would like to book Hotel Celebrations, Mandawa.\nFor: ${occ}\nGuests: ${g}${a ? `\nArrive: ${nice(a)}` : ''}${b ? `\nLeave: ${nice(b)}` : ''}\nPlease tell me if the hotel is free and the price.`;
    $$('.send a').forEach((l, i) => { l.href = `https://wa.me/${ask[i].phone}?text=${encodeURIComponent(t)}`; });
  };
  $('#a').min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); $('#f').addEventListener('input', paint); $('#f').addEventListener('submit', (e) => e.preventDefault());
  $('#occ').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; occ = b.textContent; $$('#occ button').forEach((x) => x.setAttribute('aria-pressed', x === b)); paint(); }); paint();
  $('#qn').innerHTML = Array.from({ length: all }, (_, i) => `<option${i === 7 ? ' selected' : ''}>${i + 1}</option>`).join(''); $('#qa').min = $('#a').min; $('#qa').oninput = () => { $('#qb').min = $('#qa').value; };
  $('#quick').addEventListener('submit', (e) => { e.preventDefault(); $('#a').value = $('#qa').value; $('#b').value = $('#qb').value; n.value = $('#qn').value; paint(); $('#plan').scrollIntoView(); });
  $('#map').href = $('#score').href = C.map; $('#score b').textContent = C.rating; $('#mmt').href = C.book; $('#tel').innerHTML = C.people.map((p) => `<li><a href="tel:+${p.phone}">${p.name} ${p.phone.slice(2, 7)} ${p.phone.slice(7)}</a></li>`).join('');

  /* reels: Instagram's player loads when the section is near. Google reviews from config.js come first */
  $('#reels').innerHTML = C.reels.map((r) => `<div class="reel"><div class="box" data-id="${r.id}" data-t="${r.title}"></div><b>${r.views}</b><h3>${r.title}</h3><p><a href="https://www.instagram.com/reel/${r.id}/" target="_blank" rel="noopener">${r.by}</a></p></div>`).join('');
  const fit = () => $$('.reel .box').forEach((b) => { const w = Math.ceil(b.clientWidth / .702); b.style.setProperty('--w', w + 'px'); b.style.setProperty('--h', Math.ceil(w * 1.25 + 230) + 'px'); }); fit(); addEventListener('resize', fit);
  const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); /* one after another, so the scroll stays smooth */ const load = (all) => { const b = all.shift(); if (!b) return; const go = () => { if (!go.done) { go.done = 1; f.style.opacity = 1; setTimeout(load, 250, all); } }, f = document.createElement('iframe'); f.onload = go; setTimeout(go, 4000); f.title = b.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.src = `https://www.instagram.com/reel/${b.dataset.id}/embed/`; b.append(f); }; load($$('.reel .box')); }, { rootMargin: '1800px' }); near.observe($('#reels'));
  C.reviews.slice().reverse().forEach((r) => { const q = document.createElement('blockquote'), p = document.createElement('p'), c = document.createElement('cite'); p.textContent = r.text; c.textContent = `${r.name}, Google review${r.when ? ', ' + r.when : ''}`; q.append(p, c); $('#quotes').prepend(q); });

  /* the paintings fill with colour when you reach them */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('see'); io.unobserve(e.target); } }), { threshold: .35 }); $$('.fresco').forEach((e) => io.observe(e));
  addEventListener('scroll', () => $('#top').classList.toggle('solid', scrollY > 40), { passive: true });

  /* the films */
  const show = (e, o, y = 0) => { if (e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o > .001 ? 'visible' : 'hidden'; e.style.transform = `translateY(${y.toFixed(1)}px)`; };
  // hidden words stay drawn at 0.4%, which nobody sees: showing them later is then smooth
  const rise = (e, p, a, b, c, d) => { const k = sm((p - a) / (b - a)) * (1 - sm((p - c) / (d - c))); show(e, Math.max(.004, k * .99), p < c ? (1 - k) * 34 : 0); };
  // the opening of each painted gate, in parts of its picture: left, top of the arch, right, bottom
  const port = innerWidth < innerHeight * .8, S = port ? 'p' : '', wide1 = { x0: .3763, x1: .6081, y0: .3594, y1: .9248 }, tall1 = { x0: .1679, x1: .8247, y0: .3594, y1: .9248 };
  const G = port ? { a: { ...tall1, fit: 1, cy: .46 }, b: { x0: .0891, x1: .9073, y0: .1931, y1: .9275, fit: 1.05, cy: .56 }, c: { x0: .0789, x1: .9175, y0: .1975, y1: .9141, fit: 1.05, cy: .56 } } : { a: { ...wide1, fit: 1.12, cy: .46 }, b: { x0: .3229, x1: .6577, y0: .1931, y1: .9275, fit: 1.05, cy: .55 }, c: { x0: .3199, x1: .6756, y0: .1975, y1: .9141, fit: 1.05, cy: .55 } };
  // a gate on the screen: g = 1 fills the screen; the middle of its opening stays at cx, cy
  const gate = (F, k, W, h, g, cx, cy) => { const o = G[k], r = F.ratio(k), w = Math.max(W, h / r) * o.fit * g, H = w * r, x = cx * W - (o.x0 + o.x1) / 2 * w, y = cy * h - (o.y0 + o.y1) / 2 * H; return { box: [x / W, y / h, w / W, H / h], open: [(x + o.x0 * w) / W, (y + o.y0 * H) / h, (o.x1 - o.x0) * w / W, (o.y1 - o.y0) * H / h] }; };
  const past = (k, F, W, h) => { const o = G[k], r = F.ratio(k), w = Math.max(W, h / r) * o.fit; return Math.max(W / ((o.x1 - o.x0) * w), h / ((o.y1 - o.y0) * w * r)) * 1.9; };
  // shadow behind the wall, the thickness of the wall, then its painted face
  const wall = (F, k, b, o) => { const at = (s, dy = 0) => { const cx = b.open[0] + b.open[2] / 2, cy = b.open[1] + b.open[3] / 2, q = b.box; return [cx + (q[0] - cx) * s, cy + (q[1] - cy) * s + dy, q[2] * s, q[3] * s]; }, t = o.tint, c = o.clip || b.box; F.pic(k, at(.955, .012), { ...o, clip: c, dark: 1, o: (o.o ?? 1) * .75 }); for (const s of [.965, .978, .990]) F.pic(k, at(s), { ...o, clip: c, tint: t.map((v) => v * .42) }); F.pic(k, b.box, { ...o, clip: c }); };
  const film = (cv, box, opt, step, ready) => Film(cv, { lite, ...opt }).then((F) => {
    const prog = () => still ? opt.at : cl((scrollY - box.offsetTop) / Math.max(1, box.offsetHeight - innerHeight)); let p = prog(), last = 0, t = 0, on = true, px = 0, py = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true }); addEventListener('resize', F.size);
    const frame = (now) => { if (!on) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; t += dt; const e = 1 - Math.exp(-dt * 6), m = 1 - Math.exp(-dt * 3); p += (prog() - p) * e; px += (mx - px) * m; py += (my - py) * m; F.clear(); step(F, p, t, cv.clientWidth, cv.clientHeight, px, py); if (!still || t < 5) requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); p = prog(); requestAnimationFrame(frame); } }, { rootMargin: '120px' }).observe(box);
    // draw every picture once now, so the first scroll does not wait for the graphics card
    Object.keys(opt.pics).forEach((n) => F.pic(n, [0, 0, .01, .01]));
    requestAnimationFrame((now) => { last = now; frame(now); root.classList.add(ready); });
  }).catch((e) => { console.warn(e); box.style.height = 'auto'; });

  const caps = [0, 1, 2, 3].map((i) => $('.c' + i));
  film($('#cv'), $('#home'), { at: 0, pics: { a: `img/gate1${S}.webp`, b: `img/gate2${S}.webp`, court: 'img/haveli.webp' } }, (F, p, t, W, h, px, py) => {
    const tall = W < h * .8, asp = W / h;
    // 1: through the first gate to the front of the hotel, 2: night, 3: in at the door and through the second gate, 4: a haveli courtyard in the town
    const k1 = cl(p / .24), g1 = grow(1, past('a', F, W, h), sm(k1)), A = gate(F, 'a', W, h, g1, .5 - px * .012, mix(G.a.cy, .5, k1) - py * .008);
    const roof = h * (tall ? .25 : .34), S0 = Math.max(W / 1200, (h - roof) / (tall ? 900 : 845)), z0 = Math.max(A.open[2] * W * 1.2 / 1200 / g1, .1);
    const k = sm(p / .26), dive = cl((p - .46) / .20), zz = Math.max(grow(z0, S0 * 1.03, k), Math.min(1, A.open[2]) * W * 1.03 / 1200) * grow(1, 5.5, dive * dive * (3 - 2 * dive)), A1 = gate(F, 'a', W, h, 1, .5, G.a.cy).open, ground = Math.min(A1[1] + A1[3], tall ? .70 : .74);
    const y0 = 900 - (mix(ground, 1, sm(k1 / .2)) - .5) * h / zz, y1 = Math.min(400, 900 - h / 2 / S0 / 1.03), cam = [mix(596, 594, dive) - px * 16 * (1 - dive), mix(mix(y0, y1, k), 612, sm(dive * 1.7)) - py * 9 * (1 - dive), zz];
    const wake = (i) => sm((t - .5 - i * .28) / .9), on = [0, 1, 2, 3, 4, 5, 6].map((i) => still ? 1 : wake(i)), night = still ? .6 : mix(.22, 1, sm((p - .12) / .16));
    if (dive < .995) F.front({ cam, night, on, sign: still ? 1 : sm((t - .3) / 1.2), bulbs: still ? 1 : sm((t - 1.6) / 2.2), fire: still ? 0 : sm((t - 2.4) / 1.5) * mix(.45, 1, sm((p - .03) / .1)) * (1 - sm((p - .47) / .06)) }, t);
    if (dive > .2) {
      const k2 = cl((p - .68) / .17), full = past('b', F, W, h), nest = zz / (S0 * 1.03 * 5.5), g = dive < 1 ? nest : grow(1, full, k2 * k2 * (3 - 2 * k2)), dx = .5 + (594 - cam[0]) * zz / W, dy = mix(.5 + (612 - cam[1]) * zz / h, G.b.cy, dive < 1 ? sm(dive) : 1), B = gate(F, 'b', W, h, g, dx, mix(dy, .5, k2)), o = sm((dive - .2) / .32), clip = B.box, soft = dive < 1 ? .16 * (1 - sm((dive - .7) / .25)) : 0, r = F.ratio('court');
      const cover = Math.max(W, h / r) * 1.04, w0 = Math.max(B.open[2] * W / g * 1.2, B.open[3] * h / g / r * 1.08), w = dive < 1 ? w0 * g : Math.max(grow(w0, Math.max(cover, w0), sm(k2)), Math.min(1, B.open[2]) * W * 1.05, (Math.min(1, B.open[1] + B.open[3]) - Math.max(0, B.open[1])) * 1.06 * h / r), cx = dx - px * .02, H = w * r, bottom = mix(dive < 1 ? B.open[1] + B.open[3] + .02 : Math.min(1.02, B.open[1] + B.open[3] + .02), 1 + Math.max(0, (H / h - 1) * .42), sm(k2)), warm = [.27, .195, .16, .55, .72, .195, .16, .55, .34, .30, .08, .3, .39, .24, .08, .3, .75, .17, .10, .3].map((v, i) => i % 4 === 3 ? v * (.93 + .07 * Math.sin(t * 2.3 + i)) : v);
      F.pic('court', [cx - w / W / 2, bottom - H / h, w / W, H / h], { o, clip, soft, tint: [1.08, 1.02, .96] });
      if (k2 < 1) wall(F, 'b', B, { o, clip, soft, tint: [.98, .90, .84] });
    }
    if (k1 < 1) wall(F, 'a', A, { tint: [1, .93, .86] });
    /* never fully solid: going from solid to see-through makes the graphics card stop on the first scroll */ const out = .99 * (1 - sm((p - .015) / .05)); show(caps[0], out, -p * 300); rise(caps[1], p, .27, .31, .42, .46); rise(caps[2], p, .83, .88, 1.5, 1.6);
  }, 'ready')

  .then(() => film($('#cv2'), $('#terrace'), { house: false, at: .8, pics: { c: `img/gate3${S}.webp`, terrace: lite ? 'img/terrace-m.webp' : 'img/terrace-4k.webp' } }, (F, p, t, W, h, px, py) => {
    const k = cl(p / .55), full = past('c', F, W, h), C3 = gate(F, 'c', W, h, grow(1, full, k * k * (3 - 2 * k)), .5 - px * .012, mix(G.c.cy, .5, k) - py * .008), r = F.ratio('terrace'), cover = Math.max(W, h / r) * 1.02, floor = Math.min(1.01, C3.open[1] + C3.open[3] + .01), w = Math.max(grow(cover * .7, cover, sm(k)), (floor - Math.max(0, C3.open[1])) * 1.02 * h / r), night = still ? 1 : sm((p - .30) / .38), H = w * r, x = (.5 - w / W * (port ? .315 : .43)) - px * .02;
    const lamp = (i) => sm((night - .30 - i * .10) / .18) * (.94 + .06 * Math.sin(t * (2 + i * .3) + i * 2)), L = [[.271, .29, .17, .95], [.616, .30, .17, .95], [.369, .485, .05, .5], [.592, .485, .05, .5], [.710, .49, .045, .5]].flatMap(([a, b, c, d], i) => [a, b, c, lamp(i) * d]);
    F.pic('terrace', [x, floor - H / h, w / W, H / h], { tint: [mix(1, .23, night), mix(.97, .21, night), mix(.93, .40, night)], lamps: new Float32Array(L) });
    if (k < 1) wall(F, 'c', C3, { tint: [mix(1, .86, night), mix(.95, .72, night), mix(.9, .62, night)] });
    rise(caps[3], p, .60, .70, 1.5, 1.6);
  }, 'ready2'));
})();
