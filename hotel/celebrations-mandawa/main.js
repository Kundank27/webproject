(() => {
  const C = window.HOTEL, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, lite = Math.min(innerWidth, innerHeight) < 700; document.documentElement.classList.add('js');
  // the arch of a Shekhawati window: pointed on top, small curves along the edge
  const arch = (h, n, c) => { let d = `M0 1L0 ${h}`; for (let i = 0; i <= 160; i++) { const u = i / 160, x = u * 2 - 1, top = h * (1 - Math.pow(1 - Math.pow(Math.abs(x), 1.75), .72)); d += `L${u.toFixed(4)} ${Math.min(h, Math.max(0, top + c * (1 - Math.abs(Math.sin(n * Math.PI * u))) * (1 - Math.pow(Math.abs(x), 6)))).toFixed(4)}`; } return d + `L1 ${h}L1 1Z`; };
  $('#arch path').setAttribute('d', arch(.30, 9, .022)); $('#archw path').setAttribute('d', arch(.32, 7, .035));

  /* who is coming: every window is a real room, every person a guest */
  const R = C.rooms, all = R.reduce((a, b) => a + b), n = $('#n'), win = $('#win'); n.max = all;
  win.innerHTML = R.map((k) => `<div class="w"><div class="in">${Array.from({ length: k }, (_, i) => { const w = k > 3 ? 29 : 38, s = [1, .84, .93, .72, .8][i % 5]; return `<i style="left:${(k === 1 ? 31 : mix(3, 97 - w, i / (k - 1))).toFixed(1)}%;scale:${s};transform-origin:50% 100%"></i>`; }).join('')}<b class="sh"></b><b class="sh"></b></div></div>`).join('');
  let occ = C.occasions[0]; $('#occ').innerHTML = C.occasions.map((o, i) => `<button type="button" aria-pressed="${!i}">${o}</button>`).join('');
  const ask = C.people.length ? C.people : [{ name: '', phone: '' }]; $('.send').innerHTML = ask.map((p) => `<a class="btn" target="_blank" rel="noopener">${p.name ? `WhatsApp ${p.name}` : 'Send on WhatsApp'}</a>`).join('');
  const nice = (v) => new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const paint = () => {
    const g = +n.value; let left = g, lit = 0; $('#no').textContent = g; n.style.setProperty('--v', (g - 1) / (all - 1) * 100 + '%');
    // spread people over the rooms, two in a room first
    const put = R.map(() => 0); for (const cap of [2, 3, 5]) R.forEach((k, i) => { const add = Math.min(left, Math.max(0, Math.min(k, cap) - put[i]), cap === 2 && i > 4 ? 0 : 99); put[i] += add; left -= add; });
    $$('.w').forEach((w, i) => { w.classList.toggle('on', put[i] > 0); lit += put[i] > 0; [...w.querySelectorAll('i')].forEach((p, j) => p.classList.toggle('in_', j < put[i])); });
    $('#say').textContent = g > 12 ? 'All five luxury rooms, and the basic rooms for the rest.' : lit > 1 ? `${g} people fit in ${['', 'one', 'two', 'three', 'four', 'five'][lit]} luxury rooms. The other rooms stay yours too.` : 'One luxury room is enough, and the rest of the house stays yours.';
    const a = $('#a').value, b = $('#b').value; $('#b').min = a; const t = `Namaste, I would like to book Hotel Celebrations, Mandawa.\nFor: ${occ}\nGuests: ${g}${a ? `\nArrive: ${nice(a)}` : ''}${b ? `\nLeave: ${nice(b)}` : ''}\nPlease tell me if the house is free and the price.`;
    $$('.send a').forEach((l, i) => { l.href = `https://wa.me/${ask[i].phone}?text=${encodeURIComponent(t)}`; });
  };
  $('#a').min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); $('#f').addEventListener('input', paint); $('#f').addEventListener('submit', (e) => e.preventDefault());
  $('#occ').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; occ = b.textContent; $$('#occ button').forEach((x) => x.setAttribute('aria-pressed', x === b)); paint(); }); paint();
  /* the booking bar on the first screen fills the planner */
  $('#qn').innerHTML = Array.from({ length: all }, (_, i) => `<option${i === 7 ? ' selected' : ''}>${i + 1}</option>`).join(''); $('#qa').min = $('#a').min; $('#qa').oninput = () => { $('#qb').min = $('#qa').value; };
  $('#quick').addEventListener('submit', (e) => { e.preventDefault(); $('#a').value = $('#qa').value; $('#b').value = $('#qb').value; n.value = $('#qn').value; paint(); $('#plan').scrollIntoView(); });
  $('#map').href = C.map; $('#mmt').href = C.book; $('#tel').innerHTML = C.people.map((p) => `<li><a href="tel:+${p.phone}">${p.name}<span>${p.phone.slice(2, 7)} ${p.phone.slice(7)}</span></a></li>`).join('');

  /* reveals, and the terrace: afternoon turns to night and the lanterns come on */
  $$('#house .txt,.tall,#rooms>*,#days h2,#days li,.cook>*,.wall h2,.lead div,.walk figure,#find h2,.cols>div').forEach((e) => e.classList.add('up'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('see'); io.unobserve(e.target); } }), { threshold: .12 }); $$('.up').forEach((e) => io.observe(e));
  const stay = $('.stay'), tv = $('.tv'), top = $('#top'), home = $('#home'), pin = $('.pin');
  const page = () => { top.classList.toggle('solid', scrollY > home.offsetHeight - innerHeight * .6); if (!still) { const r = stay.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const k = cl(-r.top / (r.height - innerHeight)); tv.style.setProperty('--k', sm(k * 1.15).toFixed(3)); tv.style.transform = `scale(${mix(1.12, 1, sm(k)).toFixed(4)})`; } } }; addEventListener('scroll', page, { passive: true }); page();

  /* the front of the house */
  const caps = [$('.c0'), $('.c1'), $('.c2')], glow = $('.glow'), foot = $('.foot');
  const show = (e, o, y = 0) => { if (e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.transform = `translateY(${y.toFixed(1)}px)`; };
  House($('#cv'), { lite }).then((H) => {
    let p = 0, last = performance.now(), t = 0, on = true, born = 0, px = 0, py = 0, mx = 0, my = 0, slow = 0, cnt = 0; const prog = () => still ? .40 : cl(scrollY / Math.max(1, home.offsetHeight - innerHeight)); p = prog();
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true }); addEventListener('resize', H.size);
    const frame = (now) => {
      if (!on) return; const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; t += dt; born += dt; p += (prog() - p) * (1 - Math.exp(-dt * 6)); px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3));
      const W = pin.clientWidth, h = pin.clientHeight, tall = W < h * .8, roof = h * (tall ? .25 : .37), S0 = Math.max(W / 1200, (h - roof) / (tall ? 900 : 845));
      // the camera: roof and sky first, then the whole front, then through the gate to the door
      const k = sm((p - .10) / .26), dive = cl((p - .76) / .22), z = S0 * mix(1, tall ? .92 : 1.0, k) * Math.pow(9, dive * dive), y0 = 55 + (h / 2 - roof) / S0, y1 = tall ? 420 : Math.min(360, 900 - h / 2 / S0);
      const up = sm((p - .45) / .09), cam = [596 - px * 14 * (1 - dive), mix(mix(mix(y0, y1, k), y0 + (tall ? 0 : 40), up), 592, sm(dive * 1.5)) - py * 8 * (1 - dive), z];
      const night = still ? 1 : mix(.34, 1, sm((p - .03) / .27)), lamps = [0, 1, 2, 3, 4, 5, 6].map((i) => sm((p - .13 - i * .030) / .035)); /* on arrival the hotel wakes up by itself, one window after another */ for (let i = 0; i < 7; i++) lamps[i] = Math.max(lamps[i], sm((born - .8 - i * .35) / 1) * .92);
      const sx = .5 + px * .012, roofY = ((55 - cam[1]) * z + h / 2) / h, w = tall ? .93 : Math.min(.80, 1.42 * h * .92 / W + .06);
      H.draw({ cam, night, on: lamps, sign: sm((born - .5) / 1.6), bulbs: Math.max(sm((born - 2.6) / 2.6) * .8, sm((p - .2) / .2)), fire: still ? .5 : Math.max(sm((p - .42) / .08) * (1 - sm((p - .80) / .08)), 0), word: [sx, roofY + (tall ? -.012 : -.018) - k * .02, w, 1 - sm((p - .20) / .10)] }, t);
      show(caps[0], 1 - sm((p - .03) / .07), -p * 260); const a = sm((p - .22) / .05) * (1 - sm((p - .41) / .04)), b = sm((p - .49) / .05) * (1 - sm((p - .72) / .04)); show(caps[1], a, (1 - a) * 34); show(caps[2], b, (1 - b) * 34);
      foot.style.opacity = 1 - sm((p - .74) / .08); glow.style.opacity = sm((p - .925) / .065);
      if (raw < 200) { slow += raw; if (++cnt === 60) { if (slow / cnt > 26) H.lower(); slow = cnt = 0; } }
      if (still) { if (born > 4) return; } requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(home);
    document.documentElement.classList.add('ready'); requestAnimationFrame((n) => { last = n; frame(n); });
  }).catch((e) => { console.warn(e); home.style.height = 'auto'; });
})();
