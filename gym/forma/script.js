/* FORMA — private fitness & wellness club */
(() => {
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const hasGsap = !!window.gsap;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && hasGsap && !reduce) {
    lenis = new Lenis({ duration: 1.2 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const drawer = q('#drawer'), menu = q('.nav__menu'), nav = q('#nav');
  const closeDrawer = () => { drawer.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); };
  menu.addEventListener('click', () => { const o = !drawer.classList.contains('open'); drawer.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); lenis && (o ? lenis.stop() : lenis.start()); });
  qa('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'), el = h.length > 1 && q(h); if (!el) return;
    e.preventDefault(); closeDrawer();
    lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));
  let lastY = 0;
  const onScroll = y => { nav.classList.toggle('solid', y > 60); if (y > 800 && y > lastY + 3) nav.classList.add('hide'); if (y < lastY - 3) nav.classList.remove('hide'); lastY = y; };
  lenis ? lenis.on('scroll', e => onScroll(e.scroll)) : addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- cursor ---------- */
  if (!touch) {
    const c = q('.cursor'); let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; c.style.opacity = 1; });
    document.addEventListener('mouseover', e => c.classList.toggle('big', !!e.target.closest('a, button, .zone:not(.zone--off), .coach, .plan-c')));
    (function loop() { cx += (mx - cx) * .2; cy += (my - cy) * .2; c.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
  }

  /* ---------- hero mask geometry (portrait screens get a taller canvas) ---------- */
  const svg = q('#heroMask'), txt = q('#knockText'), line = q('#knockLine');
  const syncLine = () => { ['x', 'y'].forEach(a => line.setAttribute(a, txt.getAttribute(a))); line.style.fontSize = txt.style.fontSize; line.style.letterSpacing = txt.style.letterSpacing; };
  const portrait = innerWidth / innerHeight < .9;
  if (portrait) {
    svg.setAttribute('viewBox', '0 0 900 1600');
    qa('rect', svg).forEach(r => { r.setAttribute('width', 900); r.setAttribute('height', 1600); });
    txt.setAttribute('x', 450); txt.setAttribute('y', 900);
    txt.style.letterSpacing = '-4px';
  }
  syncLine();

  /* ---------- odometer prices ---------- */
  const fmt = n => Number(n).toLocaleString('en-IN');
  qa('.odo').forEach(o => {
    const a = fmt(o.dataset.m), b = fmt(o.dataset.y), L = Math.max(a.length, b.length);
    const A = a.padStart(L, ' '), B = b.padStart(L, ' ');
    o.innerHTML = [...A].map((ch, i) => ch === ',' && B[i] === ',' ? '<span class="cm">,</span>'
      : `<span class="dg"><i>${['&nbsp;', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<b>${d}</b>`).join('')}</i></span>`).join('');
    o._vals = { m: A, y: B };
  });
  const setPrices = k => qa('.odo').forEach(o => {
    const s = o._vals[k]; let di = 0;
    qa('.dg', o).forEach(dg => {
      while (s[di] === ',') di++;
      const ch = s[di++]; const idx = ch === ' ' ? 0 : +ch + 1;
      const col = dg.firstChild; dg.style.width = ch === ' ' ? '0' : ''; col.style.transform = `translateY(${-idx}em)`;
    });
  });
  setPrices('m');
  const tog = q('#toggle'), pill = q('.toggle__pill');
  const placePill = () => { const on = q('button.on', tog); pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft - 5}px)`; };
  qa('button', tog).forEach(b => b.addEventListener('click', () => { qa('button', tog).forEach(x => x.classList.toggle('on', x === b)); placePill(); setPrices(b.dataset.b); }));
  placePill(); addEventListener('resize', placePill);
  document.fonts && document.fonts.ready.then(placePill);

  /* ---------- trial form (demo only: nothing is sent) ---------- */
  qa('.chips').forEach(g => qa('button', g).forEach(b => b.addEventListener('click', () => qa('button', g).forEach(x => x.classList.toggle('on', x === b)))));
  q('#trialForm').addEventListener('submit', e => { e.preventDefault(); q('#trialOk').classList.add('show'); });

  /* ---------- floor plan zones ---------- */
  const ZONES = [
    ['Strength floor', 'img/zone-strength.jpg', 'Twelve power racks, calibrated plates and a coach on the floor every hour.', ['12 power racks', 'Dumbbells to 60 kg', 'Lifting platforms']],
    ['Cardio deck', 'img/zone-cardio.jpg', 'Curved treadmills, air bikes and rowers by floor-to-ceiling windows.', ['Curved treadmills', 'Air bikes', 'Rowers']],
    ['Studio', 'img/zone-studio.jpg', 'A sprung-floor studio for HIIT, dance and strength classes, 40 a week.', ['40 classes a week', 'Sprung floor', 'Max 14 per class']],
    ['Turf', 'img/zone-functional.jpg', 'Twenty metres of turf for sled pushes, carries and band work.', ['Sleds', 'Battle ropes', 'Kettlebells']],
    ['Yoga deck', 'img/zone-yoga.jpg', 'A quiet, sunlit room for yoga, mobility and breathwork.', ['Daily yoga', 'Mobility', 'Breathwork']],
    ['Recovery & spa', 'img/zone-spa.jpg', 'Sauna, steam, an ice bath and two massage rooms.', ['Sauna & steam', 'Ice bath', 'Massage rooms']]
  ];
  const card = q('#planCard'), zones = qa('.zone[data-z]');
  let zCur = 0, userPicked = false;
  const showZone = i => {
    if (i === zCur && card.dataset.ready) return;
    card.dataset.ready = 1; zCur = i;
    zones.forEach(z => z.classList.toggle('on', +z.dataset.z === i));
    card.classList.add('swap');
    setTimeout(() => {
      const [n, img, t, list] = ZONES[i];
      q('#zoneImg').src = img; q('#zoneName').textContent = n; q('#zoneTxt').textContent = t;
      q('#zoneNo').textContent = String(i + 1).padStart(2, '0') + ' / 06';
      q('#zoneList').innerHTML = list.map(x => `<li>${x}</li>`).join('');
      card.classList.remove('swap');
    }, 320);
  };
  zones.forEach(z => {
    z.addEventListener('mouseenter', () => { userPicked = true; showZone(+z.dataset.z); });
    z.addEventListener('click', () => { userPicked = true; showZone(+z.dataset.z); });
  });
  zones[0].classList.add('on');
  ZONES.forEach(z => { const i = new Image(); i.src = z[1]; });

  /* ---------- loader + hero ---------- */
  const finish = () => {
    document.body.classList.remove('is-loading');
    q('#loader') && q('#loader').remove();
    lenis && lenis.start();
    hasGsap && ScrollTrigger.refresh();
  };
  if (!hasGsap || reduce) { finish(); qa('.hero__copy').forEach(e => { e.style.opacity = 1; e.style.visibility = 'visible'; }); return; }

  const word = q('#breathWord');
  gsap.set('.hero__pre .tag, .hero__hint', { opacity: 0, y: 20 });
  const knockRect = q('#heroMask > rect');
  gsap.set([knockRect, line], { opacity: 0 });
  gsap.set('.nav', { yPercent: -120 });
  gsap.timeline({ delay: .2, onComplete: finish })
    .to('.breath__ring', { scale: 1, duration: 1.9, ease: 'sine.inOut' })
    .to(word, { opacity: 0, duration: .25 }, '-=.25')
    .add(() => { word.textContent = 'Exhale'; })
    .to(word, { opacity: 1, duration: .25 })
    .to('.breath__ring', { scale: .72, duration: 1.3, ease: 'sine.inOut' }, '<')
    .to(word, { opacity: 0, duration: .3 })
    .to('.breath__ring', { scale: 14, opacity: 0, duration: 1, ease: 'power3.in' }, '<')
    .to('#loader', { opacity: 0, duration: .5 }, '-=.35')
    .to([knockRect, line], { opacity: 1, duration: 1.4, ease: 'power2.out' }, '-=.2')
    .to('.hero__img img', { scale: 1.08, duration: 2, ease: 'power3.out' }, '<')
    .to('.hero__pre .tag, .hero__hint', { opacity: 1, y: 0, stagger: .1, duration: 1, ease: 'expo.out' }, '<.4')
    .to('.nav', { yPercent: 0, duration: 1, ease: 'expo.out' }, '<');

  const fitText = () => {
    const vb = svg.viewBox.baseVal, W = innerWidth, H = innerHeight;
    const k = Math.max(W / vb.width, H / vb.height), visW = W / k;
    txt.style.fontSize = '300px';
    const w = txt.getBBox().width || 1;
    const fs = Math.min(300 * (visW * (portrait ? .9 : .8)) / w, vb.height * .42);
    txt.style.fontSize = fs + 'px';
    txt.setAttribute('y', vb.height / 2 + fs * .33);
    syncLine();
  };
  const zoomOrigin = () => {
    const ext = txt.getExtentOfChar(1);
    const fs = parseFloat(getComputedStyle(txt).fontSize);
    const pt = svg.createSVGPoint();
    pt.x = ext.x + ext.width * .12; pt.y = +txt.getAttribute('y') - fs * .33;
    const s = pt.matrixTransform(txt.getScreenCTM()), r = svg.getBoundingClientRect();
    return `${s.x - r.left}px ${s.y - r.top}px`;
  };
  const startHero = () => {
    try { gsap.set(svg, { transformOrigin: zoomOrigin() }); } catch (e) {}
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=160%', scrub: 1, pin: true, onRefresh: () => gsap.set(svg, { transformOrigin: zoomOrigin() }) } });
    if (portrait) tl.to('.hero__img img', { filter: 'brightness(1) saturate(1)', ease: 'none', duration: .55 }, 0);
    tl.to('.hero__pre, .hero__hint', { opacity: 0, duration: .1 }, 0)
      .to('#knockLineG', { opacity: 0, duration: .12 }, 0)
      .to(svg, { scale: 70, ease: 'power3.in', duration: .62 }, 0)
      .to(svg, { opacity: 0, duration: .03 }, .6)
      .to('.hero__img img', { scale: 1, ease: 'none', duration: 1 }, 0)
      .to('.hero__shade', { opacity: 1, duration: .3 }, .55)
      .fromTo('.hero__copy', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .3 }, .65);
  };
  fitText(); startHero();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fitText(); gsap.set(svg, { transformOrigin: zoomOrigin() }); ScrollTrigger.refresh(); });

  /* ---------- ethos ---------- */
  const h2 = q('.ethos h2');
  h2.innerHTML = h2.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(s => s && s.trim()).map(s => `<span class="w">${s}</span>`).join(' ');
  const ws = qa('.w', h2);
  ScrollTrigger.create({ trigger: h2, start: 'top 80%', end: 'bottom 45%', scrub: true, onUpdate: s => { const n = Math.round(s.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('lit', i < n)); } });
  qa('[data-n]').forEach(el => { const o = { v: 0 }, to = +el.dataset.n; ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-IN') }) }); });
  qa('.ep').forEach((e, i) => {
    gsap.fromTo(e, { yPercent: [10, 30, 20][i] }, { yPercent: [-10, -10, -25][i], ease: 'none', scrollTrigger: { trigger: '.ethos', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(q('img', e), { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ethos', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(e, { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut', delay: i * .12, scrollTrigger: { trigger: '.ethos__pics', start: 'top 80%' } });
  });

  /* ---------- the hour dial ---------- */
  const NS = 'http://www.w3.org/2000/svg', ticks = q('#ticks');
  for (let m = 0; m < 60; m++) {
    const a = m / 60 * Math.PI * 2, major = m % 5 === 0, r1 = major ? 226 : 230, r2 = 240;
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', Math.sin(a) * r1); l.setAttribute('y1', -Math.cos(a) * r1); l.setAttribute('x2', Math.sin(a) * r2); l.setAttribute('y2', -Math.cos(a) * r2);
    if (major) l.setAttribute('class', 'major'); ticks.appendChild(l);
    if (m % 10 === 0) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', Math.sin(a) * 254); t.setAttribute('y', -Math.cos(a) * 254); t.textContent = m; ticks.appendChild(t); }
  }
  const arc = q('#dialArc'), hand = q('#dialHand'), mins = q('#dialMin'), phases = qa('.phase'), pics = qa('.dial__pics img');
  let ph = 0;
  ScrollTrigger.create({
    trigger: '.hour', start: 'top top', end: '+=280%', pin: '.hour__pin', scrub: true,
    onUpdate: s => {
      const p = s.progress, m = p * 60;
      arc.style.strokeDashoffset = 1 - p;
      hand.setAttribute('transform', `rotate(${p * 360})`);
      mins.textContent = String(Math.floor(m)).padStart(2, '0');
      const i = m < 10 ? 0 : m < 35 ? 1 : m < 50 ? 2 : 3;
      if (i !== ph) { ph = i; phases.forEach((e, k) => e.classList.toggle('on', k === i)); pics.forEach((e, k) => e.classList.toggle('on', k === i)); }
    }
  });

  /* ---------- floor plan draws itself ---------- */
  gsap.to('.ln', { strokeDashoffset: 0, ease: 'none', stagger: .08, scrollTrigger: { trigger: '.plan', start: 'top 85%', end: 'top 25%', scrub: true } });
  gsap.to('.plan__labels text', { opacity: .85, stagger: .05, scrollTrigger: { trigger: '.plan', start: 'top 35%' } });
  gsap.from('.plan__card', { x: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.plan', start: 'top 60%' } });
  let auto = null;
  ScrollTrigger.create({ trigger: '.plan', start: 'top 60%', end: 'bottom 20%',
    onToggle: s => { clearInterval(auto); if (s.isActive) auto = setInterval(() => { if (!userPicked) showZone((zCur + 1) % ZONES.length); }, 3200); } });

  /* ---------- coaches ---------- */
  gsap.from('.coach', { y: 100, opacity: 0, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.coach-row', start: 'top 82%' } });
  if (touch) qa('.coach').forEach(c => ScrollTrigger.create({ trigger: c, start: 'top 65%', end: 'bottom 35%', toggleClass: 'lit' }));

  /* ---------- story chart ---------- */
  const ctl = gsap.timeline({ scrollTrigger: { trigger: '.chart', start: 'top 85%', end: 'top 35%', scrub: 1 } });
  ctl.to('#chartLine', { strokeDashoffset: 0, ease: 'none', duration: 1 })
    .to('#chartArea', { opacity: 1, duration: .4 }, .6)
    .to('.chart__pts circle', { scale: 1, stagger: .22, duration: .15, ease: 'back.out(3)' }, .2);
  gsap.to('.story__pic img', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- mosaic assembles ---------- */
  const tiles = qa('.t');
  const rnd = (a, b) => a + Math.random() * (b - a);
  gsap.fromTo(tiles,
    { x: () => rnd(-260, 260), y: () => rnd(160, 420), rotate: () => rnd(-18, 18), rotationX: () => rnd(20, 50), scale: .7, opacity: 0 },
    { x: 0, y: 0, rotate: 0, rotationX: 0, scale: 1, opacity: 1, ease: 'power2.out', stagger: .04,
      scrollTrigger: { trigger: '.mosaic__grid', start: 'top 95%', end: 'top 30%', scrub: 1 } });

  /* ---------- plans + trial ---------- */
  gsap.from('.plan-c', { y: 80, opacity: 0, duration: 1.2, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.plans', start: 'top 82%' } });
  gsap.fromTo('.trial__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.trial', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.trial__form', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.trial', start: 'top 70%' } });
  qa('.sec-head').forEach(h => gsap.from(h, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } }));
  gsap.from('.foot__big', { yPercent: 60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
