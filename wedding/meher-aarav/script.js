/* =========================================================
   MEHER & AARAV · Kagaz Mahal, the pop-up book invitation
   ========================================================= */
(() => {
  const C = window.INVITE, A = window.ART, P = A.P;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const isMob = () => innerWidth < 760;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  let lenis = null;
  if (!RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    // after a dropped frame, continue from where we were instead of jumping ahead (jumps read as glitches)
    gsap.ticker.lagSmoothing(150, 33);
    lenis.stop();
  }
  // always start at the top
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  // scroll-linked reveal: content eases in as it scrolls up, never pops
  const reveal = (targets, trigger, o = {}) => {
    if (RM) return;
    gsap.fromTo(targets, { y: o.y ?? 46, opacity: 0, scale: o.scale ?? 1 }, {
      y: 0, opacity: 1, scale: 1, ease: 'none', stagger: o.stagger ?? .12,
      scrollTrigger: { trigger, start: o.start || 'top 96%', end: o.end || 'top 58%', scrub: 1 }
    });
  };

  /* ---------- content ---------- */
  $$('[data-k]').forEach(el => { if (C[el.dataset.k] != null) el.textContent = C[el.dataset.k]; });
  $$('[data-f]').forEach(el => { const [a, b] = el.dataset.f.split('.'); el.textContent = C.families[a][b]; });
  $$('[data-venue]').forEach(el => { el.textContent = C.venue[el.dataset.venue]; });
  $('#dirBtn').href = C.venue.directions;
  $$('.split').forEach(el => { el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c}</span>`).join(''); });

  /* ---------- torn paper edges ---------- */
  function tornMask() {
    let d = 'M0 30 L0 16', x = 0;
    while (x < 1600) {
      x += 7 + Math.random() * 12;
      const y = 6 + Math.random() * 12 + (Math.random() < .12 ? -4 : 0);
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ' L1600 30 Z';
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 30' preserveAspectRatio='none'><path d='${d}' fill='black'/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0/100% 100% no-repeat`;
  }
  $$('.torn').forEach(t => { const m = tornMask(); t.style.webkitMask = m; t.style.mask = m; });

  const scallop = (r, n, k = .9) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, x = Math.cos(a) * r * k, y = Math.sin(a) * r * k;
      const am = (i - .5) / n * Math.PI * 2, qx = Math.cos(am) * r * 1.07, qy = Math.sin(am) * r * 1.07;
      d += i ? ` Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + 'Z';
  };

  /* =========================================================
     INTRO · build the book's pop-up
     ========================================================= */
  $('#introToran').innerHTML = A.toranStrip();
  const POP = [
    // name, crop y, crop h, bottom %, shadow
    ['back', 110, 680, 57, false],
    ['palace-back', 180, 600, 53, true],
    ['palace', 180, 600, 50, true],
    ['palace-front', 180, 600, 47, true],
    ['lotus', 830, 180, 5, true]
  ];
  (() => {
    const L = A.scene('0 0 1600 1000', { k: .92, span: 520 });
    const get = n => L.find(l => l.name === n).svg;
    const crop = (svg, y, h) => svg.replace(/viewBox="[^"]*"/, `viewBox="360 ${y} 880 ${h}"`).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMax meet"');
    const html = POP.map(([n, y, h, b, sh]) => {
      const svg = n === 'back' ? crop(get('sun').replace('</svg>', get('hills').replace(/^<svg[^>]*>/, '')), y, h) : crop(get(n), y, h);
      return `<div class="pl${sh ? ' pl--shadow' : ''}" data-n="${n}" style="bottom:${b}%;aspect-ratio:880/${h}">${svg}${n === 'palace-front' ? '<span class="gate-mark" style="left:50%;top:84%;bottom:auto"></span>' : ''}</div>`;
    }).join('');
    $('#pop').innerHTML = html;
    $('#popLake').innerHTML = get('water').replace(/<g opacity="\.16"[^>]*>.*?<\/g>/s, '').replace(/viewBox="[^"]*"/, 'viewBox="360 768 880 232"').replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMin slice"');
  })();

  /* ---------- flora everywhere ---------- */
  const BQ = A.bouquet(), BQ2 = A.bouquet({ pal: 'peach' });
  (() => {
    $$('.ifl').forEach((el, i) => { el.innerHTML = i % 2 ? BQ2 : BQ; });
    const gold = A.goldify(BQ);
    $('#coverFlora').innerHTML = ['tl', 'tr', 'bl', 'br'].map(c => `<div class="cf cf--${c}">${gold}</div>`).join('');
    $('#coverWreath').innerHTML = A.wreath(86, true);
    const R = A.ROSE, one = (inner) => `<svg viewBox="-50 -50 100 100">${inner}</svg>`;
    const loose = [
      [-24, 84, 26, A.rose(0, 0, 44, R.rani), -8], [-9, 99, 15, A.marigold(0, 0, 38), 0], [-31, 66, 12, A.jasmine(0, 0, 40), 0], [-16, 72, 9, A.rose(0, 0, 44, R.blush), 0],
      [100, 82, 23, A.rose(0, 0, 44, R.peach), 6], [93, 100, 13, A.jasmine(0, 0, 40), 0], [113, 64, 13, A.marigold(0, 0, 38, A.P.rani, A.P.raniD), 0], [118, 86, 9, A.rose(0, 0, 44, R.blush), 0]
    ];
    $('#loose').innerHTML = loose.map(([x, y, w, svg, r]) => `<i style="left:${x}%;top:${y}%;width:${w}%;transform:rotate(${r}deg)">${one(svg)}</i>`).join('');
    $$('.card__spray').forEach((el, i) => { el.innerHTML = i ? BQ2 : BQ; });
    $$('.ebq').forEach((el, i) => { el.innerHTML = i ? BQ2 : BQ; });
    $$('.fin__bq').forEach((el, i) => { el.innerHTML = i ? BQ2 : BQ; });
    $('#finFw').innerHTML = A.fireworks();
    $('#finHedge').innerHTML = A.hedge(1600, 170);
  })();

  /* =========================================================
     HERO · paper diorama
     ========================================================= */
  const DEPTH = { sun: .15, hills: .3, 'palace-back': .45, palace: .6, 'palace-front': .72, water: .8, lotus: 1.1 };
  let heroMode = null;
  function buildHero() {
    const mob = isMob() || innerWidth / innerHeight < .9;
    if (mob === heroMode) return;
    heroMode = mob;
    const span = mob ? 240 : 800;
    const L = A.scene('0 0 1600 1000', { k: mob ? .62 : .66, span: mob ? 420 : span });
    $('#heroLayers').innerHTML = L.map(l => l.svg.replace('<svg class="ly', `<svg data-d="${DEPTH[l.name]}" class="ly`)).join('');
    // mobile: show the whole palace + lake (fit width) instead of a zoomed crop
    if (mob) $$('#heroLayers .ly').forEach(s => { s.setAttribute('viewBox', '425 260 750 900'); s.setAttribute('preserveAspectRatio', 'xMidYMax meet'); });
  }
  buildHero();
  $('#heroToran').innerHTML = A.toranStrip();
  $('#cornerL').innerHTML = A.corner('l');
  $('#cornerR').innerHTML = A.corner('r');

  // mouse / tilt parallax
  let px = 0, py = 0;
  let qt = null;
  const applyParallax = () => {
    if (!opened) return;
    if (!qt) {
      const q = (el, prop) => gsap.quickTo(el, prop, { duration: 1.2, ease: 'power3.out' });
      qt = $$('#heroLayers .ly').map(l => ({ d: +l.dataset.d || .5, x: q(l, 'x'), y: q(l, 'y') }));
      qt.cl = q('.hero__corner--l', 'x'); qt.cr = q('.hero__corner--r', 'x'); qt.tx = q('.hero__text', 'x');
    }
    qt.forEach(o => { o.x(px * 26 * o.d); o.y(py * 10 * o.d); });
    qt.cl(px * 30); qt.cr(px * 30); qt.tx(px * -8);
  };
  if (!RM) {
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || scrollY > innerHeight) return;
      px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; applyParallax();
    }, { passive: true });
    let lastO = 0;
    addEventListener('deviceorientation', e => {
      if (e.gamma == null || scrollY > innerHeight) return;
      const now = performance.now(); if (now - lastO < 90) return; lastO = now;
      px = Math.max(-1, Math.min(1, e.gamma / 30)) * .5; py = Math.max(-1, Math.min(1, (e.beta - 45) / 40)) * .3; applyParallax();
    }, { passive: true });
  }

  /* ---------- countdown ---------- */
  const target = new Date(C.weddingDate).getTime();
  const U = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  const pad2 = n => String(n).padStart(2, '0');
  const tickCount = () => {
    let t = Math.max(0, target - Date.now());
    const d = Math.floor(t / 864e5); t -= d * 864e5;
    const h = Math.floor(t / 36e5); t -= h * 36e5;
    const m = Math.floor(t / 6e4); t -= m * 6e4;
    U.d.textContent = d; U.h.textContent = pad2(h); U.m.textContent = pad2(m); U.s.textContent = pad2(Math.floor(t / 1e3));
  };
  tickCount(); setInterval(tickCount, 1000);

  /* =========================================================
     MUSIC
     ========================================================= */
  const mBtn = $('#musicBtn');
  const audio = new Audio(); let fileOK = false;
  audio.loop = true; audio.preload = 'auto';
  audio.addEventListener('canplay', () => { fileOK = true; }, { once: true });
  audio.addEventListener('error', () => { fileOK = false; }, { once: true });
  audio.src = C.music;
  let musicOn = false;
  function musicStart() {
    musicOn = true; mBtn.classList.add('is-on'); mBtn.setAttribute('aria-label', 'Pause music');
    if (fileOK) { audio.volume = 0; audio.play().catch(() => {}); gsap.to(audio, { volume: .8, duration: 2 }); }
    else window.KagazSong && KagazSong.start();
  }
  function musicStop() {
    musicOn = false; mBtn.classList.remove('is-on'); mBtn.setAttribute('aria-label', 'Play music');
    if (fileOK) gsap.to(audio, { volume: 0, duration: .6, onComplete: () => audio.pause() });
    else window.KagazSong && KagazSong.stop();
  }
  mBtn.addEventListener('click', () => (musicOn ? musicStop() : musicStart()));

  /* ---------- keep scroll positions right when the page height changes ----------
     (images / fonts loading after the first measurement used to shift the closing pin on phones,
     so the ending started early or late and seemed to jump) */
  {
    let lastH = 0, rt = 0;
    const remeasure = () => {
      const h = $('#main').offsetHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; clearTimeout(rt);
      rt = setTimeout(() => ScrollTrigger.refresh(), 250);
    };
    new ResizeObserver(remeasure).observe($('#main'));
    addEventListener('load', () => { lastH = 0; remeasure(); });
  }

  /* ---------- pause CSS loops that are off screen ----------
     infinite animations (stars, fireworks, foil shine, baraat bob…) kept the whole page
     re-layerizing every frame on phones, even far off screen */
  // far-off sections are also visibility:hidden (layout untouched, so scroll positions stay right)
  // which keeps phones from re-processing the whole page every frame
  let heroLive = false;
  const near = new Map();
  const syncOff = () => near.forEach((v, el) => el.classList.toggle('is-off', !v || !heroLive));
  const offIO = new IntersectionObserver(es => { es.forEach(e => near.set(e.target, e.isIntersecting)); syncOff(); }, { rootMargin: '80% 0px' });
  $$('#hero, main > section, .foot').forEach(el => { near.set(el, false); el.classList.add('is-off'); offIO.observe(el); });
  // the hero sits under the intro: keep it out of the paint until the gate glow covers the screen
  gsap.set('#hero', { visibility: 'hidden' });

  /* =========================================================
     INTRO · open the book
     ========================================================= */
  const heroIn = gsap.timeline({ paused: true });
  heroIn.from('#heroLayers .ly', { yPercent: 6, duration: 1.8, ease: 'power3.out', stagger: .05 }, 0)
    .from('.hero__corner--l', { xPercent: -60, yPercent: 40, rotate: -20, duration: 1.4, ease: 'power3.out' }, .2)
    .from('.hero__corner--r', { xPercent: 60, yPercent: 40, rotate: 20, duration: 1.4, ease: 'power3.out' }, .2)
    .from('#heroToran', { yPercent: -100, duration: 1.2, ease: 'power3.out' }, .1)
    .from('.hero__inv, .hero__pre', { y: 18, opacity: 0, duration: 1, ease: 'power3.out', stagger: .12 }, .35)
    .from('.hero__names .foil', isMob() ? { y: 40, opacity: 0, scale: .94, duration: 1.4, ease: 'expo.out', stagger: .18 } : { y: 50, opacity: 0, scale: .92, filter: 'blur(10px)', duration: 1.4, ease: 'expo.out', stagger: .18, clearProps: 'filter' }, .5)
    .from('.hero__names em', { scale: .3, opacity: 0, duration: 1, ease: 'back.out(2)' }, .8)
    .from('.hero__date', { y: 14, opacity: 0, duration: 1, ease: 'power3.out' }, 1.1)
    .from('.count > div', { y: 40, opacity: 0, duration: .9, ease: 'back.out(1.6)', stagger: .08 }, 1.2);

  let opened = false;
  function finishIntro() {
    heroLive = true; syncOff();
    const intro = $('#intro'); intro.style.pointerEvents = 'none';
    // desktop: the scrollbar appears now and changes the width, so re-measure once things are still
    // (phones have overlay scrollbars, nothing to re-measure, so no refresh freeze there)
    const drop = () => setTimeout(() => { intro.remove(); if (FINE) ScrollTrigger.refresh(); }, 300);
    heroIn.isActive() ? heroIn.eventCallback('onComplete', drop) : drop();
    document.body.classList.remove('is-locked');
    mBtn.hidden = false;
    gsap.from(mBtn, { scale: 0, duration: .6, ease: 'back.out(2)' });
    lenis && lenis.start();

  }
  function openBook() {
    if (opened) return; opened = true;
    gsap.killTweensOf('#book');
    musicStart();
    if (RM) { heroLive = true; syncOff(); gsap.set('#hero', { visibility: 'visible' }); heroIn.progress(1); gsap.to('#intro', { opacity: 0, duration: .6, onComplete: finishIntro }); return; }
    const layers = $$('#pop .pl');
    // prep for the dive now (while the cover swings) so the zoom itself has no first-frame stall
    $('#intro').classList.add('is-paused'); // freeze foil shine / ring / wreath / sway loops
    $$('.ifl').forEach(f => { f.style.animation = 'none'; });
    gsap.set('#stage', { willChange: 'transform, opacity' });
    gsap.set('#hero', { scale: 1.14, transformOrigin: '50% 72%', willChange: 'transform' });
    const tl = gsap.timeline();
    const mob = isMob();
    tl.to('#openBtn, .intro__hint', { opacity: 0, y: 16, duration: .45, ease: 'power2.in' }, 0)
      .to('#ribbon', { y: 60, opacity: 0, duration: .7, ease: 'power2.in' }, 0)
      .to('#book', { rotateX: 52, rotateY: 0, y: () => innerHeight * (mob ? .1 : .12), scale: mob ? 1.05 : 1.22, duration: 1.7, ease: 'power3.inOut' }, .15)
      .to('#cover', { rotateY: -178, duration: 1.8, ease: 'power2.inOut' }, .3)
      .add(() => { const r = $('#book').getBoundingClientRect(); Petals.burst(r.left + r.width / 2, r.top + r.height * .3, 36, { up: true, speed: 9 }); }, 1.1)
      .to('#popLake', { opacity: 1, duration: .8, ease: 'power1.out' }, 1.0)
      .fromTo(layers, { rotateX: 0, opacity: 0 }, { rotateX: -57, opacity: 1, duration: 1.25, ease: 'back.out(1.35)', stagger: .16 }, 1.25)
      // the still moment after the palace stands up: paint the hero underneath now, so the zoom never stalls
      .add(() => { heroLive = true; syncOff(); gsap.set('#hero', { visibility: 'visible' }); }, '+=.2')
      .add(dive, '+=.9');
  }
  function dive() {
    const g = $('#pop .gate-mark').getBoundingClientRect();
    const gx = g.left + g.width / 2, gy = g.top + g.height / 2;
    const glow = $('#glow');
    gsap.set(glow, { left: gx, top: gy });
    $('#stage').style.transformOrigin = `${gx}px ${gy}px`;
    const big = Math.hypot(innerWidth, innerHeight) * 2.3 / 60;
    const mob = isMob();
    const tl = gsap.timeline();
    tl.to('#stage', { scale: mob ? 2.4 : 3.2, duration: 1.5, ease: 'power3.in' }, 0)
      .to('#stage', { opacity: 0, duration: .5, ease: 'power1.in' }, 1.05)
      .to(glow, { scale: big, duration: 1.35, ease: 'power2.in' }, .15)
      .to('.intro__toran', { yPercent: -100, duration: .8, ease: 'power2.in' }, 0)
      .to('.ifl--tl, .ifl--bl', { xPercent: -40, opacity: 0, duration: 1.2, ease: 'power2.in' }, 0)
      .to('.ifl--tr, .ifl--br', { xPercent: 40, opacity: 0, duration: 1.2, ease: 'power2.in' }, 0)
      .to('#loose', { opacity: 0, duration: .8 }, .2)
      .add(() => { heroIn.play(0); }, 1.4)
      .to('#hero', { scale: 1, duration: 2.2, ease: 'expo.out' }, 1.4)
      .to('#intro', { opacity: 0, duration: 1.1, ease: 'power1.out', onComplete: finishIntro }, 1.45);
  }
  $('#openBtn').addEventListener('click', openBook);
  $('#stage').addEventListener('click', openBook);
  // idle hint on the cover
  if (!RM) {
    gsap.fromTo('.ifl', { scale: .9, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power2.out', stagger: .18, delay: .5 });
    gsap.fromTo('#loose i', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 1.6, ease: 'power2.out', stagger: .1, delay: 1 });
  }
  if (!RM) gsap.to('#book', { rotateY: -8, rotateX: 6, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  $('#openBtn').addEventListener('pointerdown', () => gsap.killTweensOf('#book'), { once: true });
  $('#stage').addEventListener('pointerdown', () => gsap.killTweensOf('#book'), { once: true });
  const _open = openBook;
  // measure all scroll positions once fonts are in, while only the closed book is on screen
  const showIntro = () => { ScrollTrigger.refresh(); gsap.to('#intro', { opacity: 1, duration: 1, ease: 'power2.out' }); };
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(showIntro);

  // scroll-out parallax for the hero
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: self => {
      const p = self.progress;
      $$('#heroLayers .ly').forEach(l => { const d = +l.dataset.d || .5; l.style.translate = `0 ${(-p * 160 * d + p * 60).toFixed(1)}px`; });
      $('.hero__text').style.translate = `0 ${(p * 140).toFixed(1)}px`;
      $('.hero__text').style.opacity = String(1 - p * 1.6);
    }
  });
  addEventListener('resize', () => { const before = heroMode; buildHero(); if (before !== heroMode) { qt = null; heroIn.progress(1); } });

  /* =========================================================
     BLESSING · kirigami mandala
     ========================================================= */
  (() => {
    const v = '-100 -100 200 200';
    $('.mandala__disc--1').innerHTML = `<svg viewBox="${v}"><path d="${scallop(98, 44)}" fill="#FFF8EE"/><circle r="86" fill="none" stroke="${P.rani}" stroke-width="1.2" stroke-dasharray="1.5 4" stroke-linecap="round"/><circle r="80" fill="none" stroke="${P.gold}" stroke-width=".8"/></svg>`;
    $('.mandala__disc--2').innerHTML = `<svg viewBox="${v}"><path d="${scallop(98, 30)}" fill="#FCE4EC"/><circle r="84" fill="none" stroke="${P.gold}" stroke-width="1.2"/><circle r="76" fill="none" stroke="${P.rani}" stroke-width="1" stroke-dasharray="3 5"/></svg>`;
    $('.mandala__disc--3').innerHTML = `<svg viewBox="${v}"><path d="${scallop(98, 20)}" fill="${P.mari}"/><circle r="78" fill="#FFF3DA"/><circle r="70" fill="none" stroke="${P.rani}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/></svg>`;
    const rings = [[16, .2, .13, .3, 0, 0], [12, .125, .12, .22, 1, 15], [8, .07, .1, .16, 2, 22.5]];
    let h = '';
    rings.forEach(([n, r, w, hh, ring, off]) => {
      for (let i = 0; i < n; i++) {
        const a = off + i * 360 / n;
        h += `<div class="pt" data-ring="${ring}" style="transform:rotate(${a}deg) translateY(calc(var(--m) * -${r}))"><i style="--w:calc(var(--m) * ${w});--h:calc(var(--m) * ${hh})">${A.petal(ring)}</i></div>`;
      }
    });
    $('#petals').innerHTML = h;
    $('#kalash').innerHTML = A.kalash();
    if (RM) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#mandala', start: 'top 88%', end: 'center 52%', scrub: 1 } });
    tl.from('.mandala__disc--1', { scale: .55, rotate: -90, duration: 1, ease: 'power2.out' }, 0)
      .from('.mandala__disc--2', { scale: .4, rotate: 60, duration: 1, ease: 'power2.out' }, .1);
    [0, 1, 2].forEach(r => {
      tl.fromTo(`.pt[data-ring="${r}"] i`, { rotateX: 88, scale: .5, transformPerspective: 500 }, { rotateX: 0, scale: 1, duration: .9, ease: 'power2.out', stagger: { each: .04, from: 'start' } }, .25 + r * .3);
    });
    tl.from('.mandala__disc--3', { scale: 0, duration: .7, ease: 'back.out(2)' }, .9)
      .from('#kalash', { scale: .3, y: 30, opacity: 0, duration: .8, ease: 'back.out(1.8)' }, 1.05);
    reveal('.bless__text > *', '.bless__text', { end: 'top 40%' });
  })();

  /* =========================================================
     INVITATION CARD · deckled paper, ribbon, letterpress
     ========================================================= */
  (() => {
    const paper = $('.card__paper');
    const deckle = () => {
      const w = paper.offsetWidth, h = paper.offsetHeight, pts = [], j = () => (Math.random() * 3.2).toFixed(1);
      for (let x = 0; x <= w; x += 9) pts.push(`${x}px ${j()}px`);
      for (let y = 0; y <= h; y += 9) pts.push(`${(w - j()).toFixed(1)}px ${y}px`);
      for (let x = w; x >= 0; x -= 9) pts.push(`${x}px ${(h - j()).toFixed(1)}px`);
      for (let y = h; y >= 0; y -= 9) pts.push(`${j()}px ${y}px`);
      paper.style.clipPath = `polygon(${pts.join(',')})`;
    };
    deckle();
    new ResizeObserver(deckle).observe(paper);
    const corner = `<svg viewBox="0 0 100 100"><path d="M5 70 V12 Q5 5 12 5 H70" fill="none" stroke="${P.gold}" stroke-width="1.4"/><path d="M14 46 V18 Q14 14 18 14 H46" fill="none" stroke="${P.rani}" stroke-width="1"/>
      <path d="${A.leafD(22, 12, 26, -8, .32)}" fill="${P.teal}"/><path d="${A.leafD(12, 22, 26, 98, .32)}" fill="${P.tealL}"/>
      ${A.marigold(15, 15, 9)}<circle cx="74" cy="5" r="2.2" fill="${P.gold}"/><circle cx="5" cy="74" r="2.2" fill="${P.gold}"/><circle cx="82" cy="5" r="1.4" fill="${P.rani}"/><circle cx="5" cy="82" r="1.4" fill="${P.rani}"/></svg>`;
    $('#cardCorners').innerHTML = ['tl', 'tr', 'bl', 'br'].map(c => `<div class="cc cc--${c}">${corner}</div>`).join('');
    $('#cardKalash').innerHTML = '<img src="img/kalash.svg" alt="" width="400" height="440" />';
    if (RM) { $('#band').remove(); $('#bandHint').remove(); return; }
    gsap.set('.press', { opacity: 0, y: 8 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#card', start: 'top 78%', end: () => `top ${isMob() ? -10 : 5}%`, scrub: 1.2 } });
    tl.to('.band__seal', { scale: 1.12, duration: .35, ease: 'power2.out' })
      .to('.band__seal', { scale: 0, rotate: 200, opacity: 0, duration: .55, ease: 'back.in(1.6)' })
      .to('.band__strip', { scaleX: 0, transformOrigin: '100% 50%', duration: .8, ease: 'power3.inOut' }, '-=.2')
      .to('#bandHint', { opacity: 0, duration: .4 }, 0)
      .to('.press', { opacity: 1, y: 0, duration: .8, ease: 'power2.out', stagger: .12 }, '-=.3')
      .to('#band', { autoAlpha: 0, duration: .01 });
    let burst = false;
    ScrollTrigger.create({ trigger: '#card', start: 'top 60%', onEnter: () => { if (burst) return; burst = true; const r = $('.band__seal').getBoundingClientRect(); Petals.burst(r.left + r.width / 2, r.top + r.height / 2, 26, { speed: 6 }); } });
    gsap.fromTo('#card', { y: 90, rotate: -2 }, { y: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '#invite', start: 'top 95%', end: 'top 30%', scrub: 1 } });
  })();

  /* =========================================================
     EVENTS · pop-up pages
     ========================================================= */
  const TINT = { haldi: '#FFE08A', mehendi: '#CDE8B5', sangeet: '#FFC2D3', vivah: '#FFC9B0', reception: '#A8D0D6' };
  (() => {
    const E = C.events, n = E.length;
    const info = (e, i, cls = '') => `<div class="einfo ${cls}">
        <p class="einfo__no">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</p>
        <p class="einfo__hi">${e.hi}</p><h3>${e.name}</h3><div class="einfo__rule"></div>
        <dl><dt>When</dt><dd>${e.when}<br>${e.time}</dd><dt>Where</dt><dd>${e.venue}</dd>
        <dt>Wear</dt><dd><span class="sw">${e.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>${e.dress}</dd></dl>${cls ? '' : `<div class="pgf">${i % 2 ? BQ2 : BQ}</div>`}</div>`;
    $('#eLeft').innerHTML = info(E[0], 0);
    $('#eLeaves').innerHTML = E.map((e, i) => {
      const d = A.DIORAMA[e.art];
      return `<div class="leaf" style="z-index:${10 + n - i}">
        <div class="leaf__face leaf__front" style="--c1:${d.bg[0]};--c2:${d.bg[1]}">
          <div class="leaf__arch">${A.pageArch()}</div><p class="leaf__word">${e.hi}</p><div class="dio"><div class="dl dl--b">${d.back}</div><div class="dl dl--m">${d.mid}</div><div class="dl dl--f">${d.front}</div><div class="dl dl--x">${A.flowerBed(e.art)}</div></div>
          ${info(e, i, 'einfo--m')}
          <span class="leaf__tag">${e.name}</span>
          <div class="leaf__shade"></div>
        </div>
        <div class="leaf__face leaf__back">${i < n - 1 ? info(E[i + 1], i + 1) : ''}<div class="leaf__shade"></div></div>
      </div>`;
    }).join('');
    $('#evDots').innerHTML = E.map((e, i) => `<button type="button" class="${i ? '' : 'on'}" aria-label="${e.name}"><i></i></button>`).join('');
    const leaves = $$('#eLeaves .leaf'), dots = $$('#evDots button');
    const setTint = i => { $('#evTint').style.setProperty('--tint', TINT[E[i].art] || '#FFE9A8'); dots.forEach((d, k) => d.classList.toggle('on', k === i)); $('#evPrev').disabled = i === 0; $('#evNext').disabled = i === n - 1; };
    setTint(0);
    if (RM) return;
    const mob = isMob();
    const layersOf = i => $$('.dl', leaves[i]);
    gsap.set($$('#eLeaves .dl'), { rotateX: 90, transformPerspective: 900, opacity: 0 });
    // the page-turn timeline is driven by swipe / drag / arrows only; scrolling the page never turns it
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    gsap.to(layersOf(0), { rotateX: 0, opacity: 1, ease: 'none', stagger: .15, scrollTrigger: { trigger: '#ebook', start: 'top 90%', end: 'top 30%', scrub: 1 } });
    const STEP = 1.35, pos = k => k * STEP;
    let t = 0;
    for (let i = 0; i < n - 1; i++) {
      tl.to(leaves[i], { rotateY: -180, duration: 1, ease: 'power1.inOut' }, t)
        .to($$('.leaf__front .leaf__shade', leaves[i]), { opacity: 1, duration: .5, ease: 'power1.in' }, t)
        .fromTo($$('.leaf__back .leaf__shade', leaves[i]), { opacity: .8 }, { opacity: 0, duration: .5, ease: 'power1.out' }, t + .5)
        .fromTo(layersOf(i), { rotateX: 0, opacity: 1 }, { rotateX: 70, opacity: .4, duration: .45, ease: 'power1.in', stagger: .05, immediateRender: false }, t)
        .to(layersOf(i + 1), { rotateX: 0, opacity: 1, duration: .75, ease: 'back.out(1.5)', stagger: .12 }, t + .35);
      if (mob) tl.to(leaves[i], { opacity: 0, duration: .35 }, t + .55);
      t += STEP;
    }
    tl.to({}, { duration: .01 }, pos(n - 1));
    let cur = 0, page = 0, tw = null;
    const order = () => {
      let turned = 0;
      leaves.forEach((l, i) => {
        const flipped = gsap.getProperty(l, 'rotateY') < -90;
        if (flipped) turned = i + 1;
        l.style.zIndex = flipped ? 20 + i : 10 + n - i;
      });
      const idx = Math.min(n - 1, turned);
      if (idx !== cur) { cur = idx; setTint(idx); }
    };
    tl.eventCallback('onUpdate', order);
    const goTo = k => {
      page = Math.max(0, Math.min(n - 1, k));
      if (tw) tw.kill();
      const d = Math.abs(tl.time() - pos(page));
      tw = gsap.to(tl, { time: pos(page), duration: Math.min(1.6, .35 + d * .55), ease: 'power2.out' });
      $('#evHint').classList.add('off');
    };
    $('#evPrev').addEventListener('click', () => goTo(page - 1));
    $('#evNext').addEventListener('click', () => goTo(page + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => goTo(k)));
    // swipe / drag: horizontal moves turn the page live, vertical moves scroll the page as usual
    const bookEl = $('#ebook');
    let sx = 0, sy = 0, st = 0, mode = 0, pid = null;
    bookEl.addEventListener('pointerdown', e => { if (e.button) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; mode = 0; st = tl.time(); });
    bookEl.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!mode) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { mode = 1; bookEl.classList.add('is-drag'); try { bookEl.setPointerCapture(pid); } catch (_) {} if (tw) tw.kill(); } else if (Math.abs(dy) > 8) { mode = 2; } }
      if (mode === 1) { const w = bookEl.clientWidth * (mob ? .8 : .5); tl.time(Math.max(0, Math.min(pos(n - 1), st - (dx / w) * STEP))); }
    });
    const end = e => {
      if (e.pointerId !== pid) return; pid = null; bookEl.classList.remove('is-drag');
      if (mode !== 1) return;
      const dx = e.clientX - sx, base = Math.round(st / STEP);
      goTo(dx < -40 ? base + 1 : dx > 40 ? base - 1 : base);
    };
    bookEl.addEventListener('pointerup', end); bookEl.addEventListener('pointercancel', end);
    bookEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goTo(page + 1); if (e.key === 'ArrowLeft') goTo(page - 1); });
    bookEl.tabIndex = 0;
    reveal('.ebook', '#events', { y: 80, scale: .96, start: 'top 90%', end: 'top 10%' });
  })();

  /* =========================================================
     GALLERY · accordion zine
     ========================================================= */
  (() => {
    const imgs = C.gallery.slice(0, 6);
    $('#zine').innerHTML = imgs.map((src, i) => `<figure class="zp"><img src="${src}" alt="" loading="lazy" /><b>${['I', 'II', 'III', 'IV', 'V', 'VI'][i]}</b><span class="zp__crease"></span></figure>`).join('');
    if (RM) return;
    const panels = $$('.zp'), N = panels.length, c = (N - 1) / 2;
    const mm = gsap.matchMedia();
    const build = vertical => {
      const size = vertical ? panels[0].offsetHeight : panels[0].offsetWidth;
      const tl = gsap.timeline({ scrollTrigger: { trigger: '#zine', start: vertical ? 'top 80%' : 'top 82%', end: vertical ? 'center 60%' : 'center 55%', scrub: 1 } });
      panels.forEach((p, i) => {
        const ang = (i % 2 ? -1 : 1) * 72;
        const off = -(i - c) * size * .69;
        tl.fromTo(p, vertical ? { rotateX: -ang, y: off } : { rotateY: ang, x: off }, { rotateX: 0, rotateY: 0, x: 0, y: 0, duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo($('.zp__crease', p), { opacity: 1 }, { opacity: 0, duration: 1, ease: 'power1.in' }, 0);
      });
      return () => tl.scrollTrigger && tl.scrollTrigger.kill();
    };
    mm.add('(min-width: 901px)', () => build(false));
    mm.add('(max-width: 900px)', () => build(true));
  })();

  /* =========================================================
     VENUE · folding map
     ========================================================= */
  (() => {
    const tree = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${7 * s}" fill="${P.tealL}"/><circle cx="${x + 6 * s}" cy="${y + 4 * s}" r="${6 * s}" fill="${P.teal}"/>`;
    const trees = [[60, 120], [92, 140], [140, 90], [470, 410], [505, 395], [560, 420], [180, 400], [210, 420], [300, 30], [330, 50], [40, 250], [70, 270]].map(([x, y]) => tree(x, y)).join('');
    const mapSvg = `<svg viewBox="0 0 600 450" preserveAspectRatio="none" aria-hidden="true">
      <rect width="600" height="450" fill="#FBF1E1"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 50} 0 V450" stroke="#EADCC3" stroke-width=".6"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 50} H600" stroke="#EADCC3" stroke-width=".6"/>`).join('')}
      <path d="M300 80 C380 36 520 56 562 140 C600 222 560 330 470 362 C400 386 330 342 320 282 C312 226 250 204 258 152 C264 112 280 92 300 80Z" fill="#A8DAD3" stroke="#5FB7B0" stroke-width="2.5"/>
      ${[[360, 120], [500, 120], [520, 260], [400, 320], [340, 230]].map(([x, y]) => `<path d="M${x} ${y} q8 -5 16 0 q8 5 16 0" stroke="#E7F6F3" stroke-width="2" fill="none"/>`).join('')}
      <ellipse cx="432" cy="200" rx="50" ry="24" fill="#F6E3C8" stroke="#E2C9A3" stroke-width="1.5"/>
      <g transform="translate(432 200)"><rect x="-26" y="-14" width="52" height="16" fill="${P.ivory}" stroke="${P.gold}" stroke-width="1"/><path d="${A.domeD(0, -14, 20, 20)}" fill="${P.ivory}" stroke="${P.gold}" stroke-width="1"/><path d="${A.domeD(-18, -14, 10, 10)}" fill="${P.ivory}" stroke="${P.gold}" stroke-width="1"/><path d="${A.domeD(18, -14, 10, 10)}" fill="${P.ivory}" stroke="${P.gold}" stroke-width="1"/></g>
      <g fill="none" stroke-linecap="round">
        <path d="M0 392 C120 380 170 334 232 302 C270 282 300 262 332 242" stroke="#E2CCAA" stroke-width="16"/>
        <path d="M70 0 C86 110 130 180 232 302" stroke="#E2CCAA" stroke-width="13"/>
        <path d="M232 302 C246 362 262 410 300 450" stroke="#E2CCAA" stroke-width="13"/>
        <path d="M0 392 C120 380 170 334 232 302 C270 282 300 262 332 242" stroke="#FFFDF7" stroke-width="11"/>
        <path d="M70 0 C86 110 130 180 232 302" stroke="#FFFDF7" stroke-width="8"/>
        <path d="M232 302 C246 362 262 410 300 450" stroke="#FFFDF7" stroke-width="8"/>
      </g>
      ${trees}
      <path d="M332 242 L392 210" stroke="${P.teal}" stroke-width="2" stroke-dasharray="4 5"/>
      <path class="route" d="M44 398 C120 380 170 334 232 302 C270 282 300 262 332 242 L392 212" fill="none" stroke="${P.rani}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="1 0"/>
      <g font-family="Cinzel, serif" font-size="11" font-weight="600" letter-spacing="1.5" fill="${P.ink}">
        <text x="18" y="428">✈ UDAIPUR AIRPORT</text>
        <text x="84" y="30">RAILWAY STATION</text>
        <text x="150" y="250" transform="rotate(-28 150 250)">LAKE ROAD</text>
        <text x="336" y="116" fill="${P.teal}" font-style="italic" font-family="Cormorant Garamond, serif" font-size="17" letter-spacing="0">Lake Kumudini</text>
        <text x="350" y="245" fill="${P.teal}" font-size="9">BOAT GHAT</text>
      </g>
      <g transform="translate(548 388)"><circle r="22" fill="${P.ivory}" stroke="${P.gold}"/><path d="M0 -18 L5 0 L0 18 L-5 0Z" fill="${P.rani}"/><text y="-25" text-anchor="middle" font-size="10" font-family="Cinzel" fill="${P.ink}">N</text></g>
    </svg>`;
    $('#map').innerHTML = [0, 1, 2].map(() => `<div class="mf">${mapSvg}<span class="mf__shade"></span></div>`).join('') +
      `<div class="map__pin" id="mapPin" style="left:72%;top:42.5%"><svg viewBox="0 0 44 58"><path d="M22 57 C22 57 2 34 2 21 A20 20 0 0 1 42 21 C42 34 22 57 22 57Z" fill="${P.rani}"/><circle cx="22" cy="21" r="12" fill="${P.ivory}"/>${A.marigold(22, 21, 8)}</svg></div>`;
    const routes = $$('#map .route');
    routes.forEach(r => { const L = r.getTotalLength(); r.style.strokeDasharray = `${L} ${L}`; r.style.strokeDashoffset = L; r.dataset.l = L; });
    if (RM) { routes.forEach(r => { r.style.strokeDashoffset = 0; }); gsap.set('#mapPin', { opacity: 1 }); return; }
    const folds = $$('#map .mf');
    const w = () => folds[0].offsetWidth;
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#map', start: 'top 92%', end: 'center 45%', scrub: 1.2 } });
    tl.fromTo(folds, { rotateY: i => (i % 2 ? -76 : 76), x: i => -(i - 1) * w() * .74, transformOrigin: '50% 50%' }, { rotateY: 0, x: 0, duration: 1.4, ease: 'power3.inOut' })
      .fromTo($$('#map .mf__shade'), { opacity: 1 }, { opacity: .25, duration: 1.4 }, 0)
      .to(routes, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 1.1)
      .fromTo('#mapPin', { y: -90, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'power2.out' }, 2.3);
    reveal('.venue__info > *', '.venue__info', { end: 'top 45%' });
  })();

  /* =========================================================
     RSVP · fold into a paper crane
     ========================================================= */
  (() => {
    $('#rEvents').innerHTML = C.events.map(e => `<button type="button" class="chip is-on" data-v="${e.name}">${e.name}</button>`).join('');
    let attend = 'yes', guests = 2;
    $('#rAttend').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      attend = b.dataset.v; $$('#rAttend .chip').forEach(c => c.classList.toggle('is-on', c === b));
    });
    $('#rEvents').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) b.classList.toggle('is-on'); });
    const g = $('#gCount');
    $('#gMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); g.textContent = guests; });
    $('#gPlus').addEventListener('click', () => { guests = Math.min(12, guests + 1); g.textContent = guests; });
    $('#crane').innerHTML = `<svg viewBox="0 0 150 120">
      <polygon class="wing-l" points="78,64 22,14 62,62" fill="#F2B8C6"/>
      <polygon points="36,70 76,58 114,70 76,86" fill="#FFF8EE"/><polyline points="36,70 76,72 114,70" fill="none" stroke="#E8CFC0" stroke-width="1"/>
      <polygon points="44,70 16,40 22,40 52,67" fill="${P.rani}"/><polygon points="16,40 6,46 20,38" fill="${P.raniD}"/>
      <polygon points="106,70 144,50 112,75" fill="#F2B8C6"/>
      <polygon class="wing-r" points="76,64 130,8 94,66" fill="#FCE4EC" stroke="#F2B8C6" stroke-width="1"/>
    </svg>`;
    $('#rcard').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#rName').value.trim();
      if (!name) { $('#rName').focus(); gsap.fromTo('#rName', { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); return; }
      const evs = $$('#rEvents .chip.is-on').map(c => c.dataset.v);
      const msg = `Namaste! This is ${name}. ` + (attend === 'yes'
        ? `We joyfully accept the invitation to ${C.bride} & ${C.groom}'s wedding. Guests: ${guests}.${evs.length ? ` Celebrations: ${evs.join(', ')}.` : ''}`
        : `With love, I regretfully won't be able to attend ${C.bride} & ${C.groom}'s wedding.`) + ($('#rMsg').value.trim() ? ` Blessing: ${$('#rMsg').value.trim()}` : '');
      $('#waBtn').href = `https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`;
      $('#tName').textContent = `, ${name.split(' ')[0]}`;
      const card = $('#rcard'), crane = $('#crane'), thanks = $('#thanks');
      const r = card.getBoundingClientRect();
      if (RM) { card.style.display = 'none'; thanks.hidden = false; return; }
      const tl = gsap.timeline();
      tl.to(card, { rotateX: 70, scaleY: .5, transformPerspective: 900, duration: .45, ease: 'power2.in' })
        .to(card, { scale: .18, rotate: -16, opacity: 0, duration: .45, ease: 'power2.in' })
        .fromTo(crane, { opacity: 0, scale: .3, x: 0, y: 0, rotate: 0 }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)', onStart: () => crane.classList.add('is-flying') }, '-=.25')
        .add(() => Petals.burst(r.left + r.width / 2, r.top + r.height / 2, 30, { speed: 7 }))
        .to(crane, { x: () => innerWidth * .55, y: () => -innerHeight * .7, rotate: -12, scale: .55, duration: 2.2, ease: 'power1.in' }, '+=.25')
        .to(crane, { opacity: 0, duration: .4 }, '-=.4')
        .add(() => { card.style.visibility = 'hidden'; thanks.hidden = false; crane.classList.remove('is-flying'); }, '-=1.4')
        .fromTo(thanks, { y: 30, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .9, ease: 'power3.out' }, '-=1.4');
    });
    $('#rAgain').addEventListener('click', () => {
      $('#thanks').hidden = true;
      const card = $('#rcard'); card.style.visibility = '';
      gsap.fromTo(card, { opacity: 0, scale: .9, rotateX: 0, scaleY: 1, rotate: 0 }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.6)' });
    });
    reveal('#rcard', '#rsvp', { y: 90, start: 'top 85%', end: 'top 20%' });
  })();

  /* =========================================================
     CLOSING · paper baraat
     ========================================================= */
  (() => {
    let st = '';
    for (let i = 0; i < 46; i++) st += `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 42).toFixed(1)}%;animation-delay:${(-Math.random() * 3).toFixed(2)}s;transform:scale(${(.5 + Math.random()).toFixed(2)})"></i>`;
    $('#finStars').innerHTML = st;
    const recolor = (s, map) => Object.entries(map).reduce((a, [k, v]) => a.split(k).join(v), s);
    const back = recolor(A.palace(800, 420, .62, 'back'), { '#F7D9C6': '#8C4577', '#E9A8B9': '#FFC56E', '#E8B98A': '#A0558A', '#F9E3D3': '#99508A' });
    const main = recolor(A.palace(800, 420, .62, 'main'), { '#FFF8EE': '#A65A8E', '#E491AB': '#FFD27A', '#E9C46A': '#C06E98', '#FFF3E2': '#B4679A' });
    $('#finPalace').innerHTML = `<svg viewBox="350 60 900 370" aria-hidden="true">${back}${main}</svg>`;
    const strands = [60, 170, 300, 430, 1170, 1300, 1430, 1540].map((x, i) => A.strand(x, 0, 90 + (i % 3) * 50, 1.25)).join('');
    $('#finStrands').innerHTML = `<svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMin slice">${strands}${A.toran(1600, 10, 30)}</svg>`;
    const dholP = `<g transform="translate(45 104) scale(.62)">${A.dhol(0, 0, 1, P.mari)}</g>`;
    const lanternP = `<path d="M70 70 V-40" stroke="${P.gold}" stroke-width="3"/>${A.lantern(70, -10, .9, P.mariL)}`;
    const umbrellaP = `<path d="M45 60 V-36" stroke="${P.gold}" stroke-width="3"/><path d="M5 -34 A40 26 0 0 1 85 -34Z" fill="${P.rani}"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${10 + i * 10}" cy="-34" r="5" fill="${P.mari}"/>`).join('')}<circle cx="45" cy="-60" r="4" fill="${P.gold}"/>`;
    const shehnaiP = `<path d="M54 44 L80 64 L84 58 Z" fill="${P.gold}"/>`;
    const figs = [
      ['p', A.person(1, P.mari, undefined, dholP)], ['p', A.person(1, P.rani, undefined, dholP)], ['p', A.person(1, P.teal, undefined, shehnaiP)],
      ['p', A.person(1, P.rani, undefined, lanternP)], ['horse', A.horse(1)], ['p', A.person(1, P.mari, undefined, umbrellaP)],
      ['el', A.elephant(1)], ['p', A.person(1, P.teal, undefined, lanternP)], ['doli', A.doli(1)], ['p', A.person(1, P.rani, undefined, dholP)], ['p', A.person(1, P.mari, undefined, lanternP)]
    ];
    // baraat walks left -> right: leader (first fig) ends up on the right, figures already face right
    $('#parade').innerHTML = figs.reverse().map(([k, s]) => `<div class="fig fig--${k} fig--bob">${s}</div>`).join('');
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.fromTo('#parade', { x: () => -$('#parade').scrollWidth - innerWidth * .02 }, { x: () => innerWidth * .5 - $('#parade').scrollWidth * .18, duration: 1 }, 0)
      .fromTo('#finHead', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .12 }, 0)
      .to('#finHead', { opacity: 0, y: -40, duration: .16 }, .3)
      .fromTo('.fin__day', { opacity: 1 }, { opacity: 0, duration: .55 }, .05)
      .fromTo('.fin__stars, .fin__fw', { opacity: 0 }, { opacity: 1, duration: .4 }, .3)
      .fromTo('#finEnd', { opacity: 0, y: 50, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: .3, ease: 'power1.out' }, .55)
      .fromTo('#finPalace', { yPercent: 6 }, { yPercent: 0, duration: 1 }, 0)
      .fromTo('.fin__moon', { y: 60 }, { y: 0, duration: 1 }, 0);
    let rained = false;
    ScrollTrigger.create({
      trigger: '#finPin', pin: true, start: 'top top', end: () => `+=${innerHeight * (isMob() ? 2 : 2.8)}`, scrub: isMob() ? .6 : 1.2, anticipatePin: 1, animation: tl,
      onUpdate: s => { if (!rained && s.progress > .78) { rained = true; Petals.rain(isMob() ? 36 : 70); } }
    });
    $('#blessBtn').addEventListener('click', e => {
      const r = e.currentTarget.getBoundingClientRect();
      Petals.burst(r.left + r.width / 2, r.top, 70, { up: true, speed: 13 });
      setTimeout(() => Petals.rain(60), 400);
    });
  })();

  /* ---------- cursor petal trail ---------- */
  if (FINE && !RM) {
    let last = 0, lx = 0, ly = 0;
    addEventListener('pointermove', e => {
      if (document.body.classList.contains('is-locked')) return;
      const now = performance.now();
      if (now - last < 55 || Math.hypot(e.clientX - lx, e.clientY - ly) < 14) return;
      last = now; lx = e.clientX; ly = e.clientY;
      Petals.trail(e.clientX, e.clientY);
    }, { passive: true });
  }

  // section heads reveal
  $$('.sec-head').forEach(h => reveal(h.children, h, { y: 34, end: 'top 55%' }));

  // test hook: ?open skips the tap (used for screenshots)
  if (/[?&]open\b/.test(location.search)) setTimeout(_open, 300);
})();
