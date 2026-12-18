/* =====================================================
   KESAR & KOYLA: motion layer
   GSAP + ScrollTrigger + Lenis (all loaded from CDN)
   Signature pieces:
     1. Loader: temperature climbs, then the screen burns away from the centre
     2. Embers: a canvas of sparks over the whole page; the cursor throws sparks
     3. Hero: the plate's lid opens into a full-screen photo as you scroll
     4. Story: a band of fire runs through the words as you read
     5. Menu: a wheel of plates turns with the scroll
     6. Tasting: horizontal courses with a burning fuse as progress bar
     7. Chef: heat haze ripples over the photo
     8. Table: dishes appear under your cursor
   ===================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const loader = $('#loader');

  // Without GSAP (e.g. offline) the page still shows, just without motion.
  if (!window.gsap || !window.ScrollTrigger) {
    loader.remove();
    document.body.classList.remove('is-loading');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth <= 820;
  const EXPO = 'expo.out';

  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Split text into words and characters (keeps <em> and <br>) ---------- */
  function split(el) {
    const chars = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            [...part].forEach(c => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.textContent = c;
              w.appendChild(s);
              chars.push(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return chars;
  }

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(target, { duration: 2 }) : target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* =====================================================
     EMBERS: sparks that rise over the page
     ===================================================== */
  const ec = $('#embers');
  const ex = ec.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const sparks = [];
  const MAX = isTouch ? 70 : 160;
  let ambient = isTouch ? .25 : .5;   // sparks per frame from the bottom of the screen

  function sizeEmbers() {
    ec.width = innerWidth * dpr;
    ec.height = innerHeight * dpr;
  }
  sizeEmbers();
  addEventListener('resize', sizeEmbers);

  function spark(x, y, power = 1) {
    if (sparks.length >= MAX) sparks.shift();
    sparks.push({
      x, y,
      vx: (Math.random() - .5) * 1.2 * power,
      vy: -(.4 + Math.random() * 1.4) * power,
      life: 0,
      max: 80 + Math.random() * 120,
      r: .6 + Math.random() * 1.8,
      g: 120 + Math.random() * 110,       // green channel: orange to yellow
      seed: Math.random() * 100
    });
  }

  let frame = 0;
  function drawEmbers() {
    frame++;
    const w = ec.width, h = ec.height;
    ex.clearRect(0, 0, w, h);
    ex.globalCompositeOperation = 'lighter';

    if (!reduce && Math.random() < ambient) spark(Math.random() * innerWidth, innerHeight + 10, .8);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life++;
      p.vy -= .006;
      p.x += p.vx + Math.sin(frame * .03 + p.seed) * .35;
      p.y += p.vy;
      const k = p.life / p.max;
      if (k >= 1 || p.y < -20) { sparks.splice(i, 1); continue; }
      const a = (k < .1 ? k * 10 : 1 - k) * .9;
      const x = p.x * dpr, y = p.y * dpr, r = p.r * dpr;
      ex.fillStyle = `rgba(255,${p.g | 0},40,${a * .16})`;
      ex.beginPath(); ex.arc(x, y, r * 5, 0, 6.283); ex.fill();
      ex.fillStyle = `rgba(255,${(p.g + 40) | 0},120,${a})`;
      ex.beginPath(); ex.arc(x, y, r, 0, 6.283); ex.fill();
    }
    requestAnimationFrame(drawEmbers);
  }
  requestAnimationFrame(drawEmbers);

  /* ---------- Cursor: a glowing coal that throws sparks ---------- */
  const cursor = $('#cursor');
  if (!isTouch) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    let lx = 0, ly = 0;
    addEventListener('mousemove', e => {
      xTo(e.clientX); yTo(e.clientY);
      const d = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (d > 14) { spark(e.clientX, e.clientY, .7); lx = e.clientX; ly = e.clientY; }
    });
    $$('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
    $$('[data-cursor], .plate').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    $$('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
      const my = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .3);
        my((e.clientY - r.top - r.height / 2) * .3);
      });
      el.addEventListener('mouseleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- Nav hides on the way down ---------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 60);
      nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * .6);
      lastY = y;
    }
  });

  /* =====================================================
     1. LOADER: temperature climbs, then the screen burns away
     ===================================================== */
  const burn = $('#burn');
  const bx = burn.getContext('2d');
  const ui = $('#loaderUi');
  const tempEl = $('#temp');
  const pageLoaded = new Promise(res => {
    if (document.readyState === 'complete') res();
    else addEventListener('load', res, { once: true });
    setTimeout(res, 4500);              // never wait longer than this
  });

  function sizeBurn() {
    burn.width = innerWidth * dpr;
    burn.height = innerHeight * dpr;
    bx.fillStyle = '#0c0907';
    bx.fillRect(0, 0, burn.width, burn.height);
  }
  sizeBurn();

  const phase = [0, 1, 2, 3].map(() => Math.random() * 6.28);
  function burnFrame(p, t) {
    const w = burn.width, h = burn.height;
    const cx = w / 2, cy = h * .52;
    const R = p * Math.hypot(w, h) * .78;
    bx.globalCompositeOperation = 'source-over';
    bx.clearRect(0, 0, w, h);
    bx.fillStyle = '#0c0907';
    bx.fillRect(0, 0, w, h);
    if (R <= 0) return;

    // a ragged circle: radius wobbles with angle like burning paper
    bx.beginPath();
    const steps = 220;
    for (let i = 0; i <= steps; i++) {
      const a = i / steps * 6.2832;
      const n = .13 * Math.sin(5 * a + phase[0] + t) + .08 * Math.sin(9 * a + phase[1] - t * 1.4)
              + .05 * Math.sin(17 * a + phase[2]) + .03 * Math.sin(33 * a + phase[3] + t * 2.2);
      const r = R * (1 + n);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i ? bx.lineTo(x, y) : bx.moveTo(x, y);
      // throw a few sparks off the burning edge
      if (i % 22 === 0 && Math.random() < .35) spark(x / dpr, y / dpr, 1.3);
    }
    bx.closePath();
    bx.globalCompositeOperation = 'destination-out';
    bx.fill();

    // glowing edge
    bx.globalCompositeOperation = 'source-over';
    bx.shadowColor = '#ff5a1f';
    bx.shadowBlur = 40 * dpr;
    bx.lineWidth = 7 * dpr;
    bx.strokeStyle = 'rgba(255,96,24,.95)';
    bx.stroke();
    bx.shadowBlur = 12 * dpr;
    bx.lineWidth = 2 * dpr;
    bx.strokeStyle = '#ffe3a1';
    bx.stroke();
    bx.shadowBlur = 0;
  }

  const startTl = gsap.timeline();
  const temp = { v: 0 };
  startTl
    .from('.loader__hi', { y: 20, opacity: 0, duration: .8, ease: EXPO })
    .from('.loader__temp', { y: 40, opacity: 0, duration: 1, ease: EXPO }, '<.1')
    .from('.loader__label, .loader__bar', { opacity: 0, duration: .6 }, '<.2')
    .to(temp, {
      v: 485, duration: 2.3, ease: 'power2.inOut',
      onUpdate: () => { tempEl.textContent = String(Math.round(temp.v)).padStart(3, '0'); }
    }, .3)
    .to('#tempBar', { scaleX: 1, duration: 2.3, ease: 'power2.inOut' }, .3);

  Promise.all([pageLoaded, new Promise(r => startTl.eventCallback('onComplete', r))]).then(() => {
    gsap.to(ui, { opacity: 0, duration: .35, onComplete: () => ui.remove() });
    const b = { p: 0 };
    const t0 = performance.now();
    gsap.to(b, {
      p: 1, duration: reduce ? .4 : 2, ease: 'power2.in', delay: .25,
      onUpdate: () => burnFrame(b.p, (performance.now() - t0) / 400),
      onComplete: () => {
        loader.remove();
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
        ScrollTrigger.refresh();
      }
    });
    gsap.delayedCall(1.2, heroIntro);
  });

  /* =====================================================
     2. HERO
     ===================================================== */
  const heroA = split($('.hero__word--a'));
  const heroB = split($('.hero__word--b'));
  gsap.set([...heroA, ...heroB], { yPercent: 110, rotate: 8, opacity: 0 });
  gsap.set('.hero__amp', { xPercent: -50, yPercent: -50 });
  gsap.set('.hero__amp, .hero__ring', { scale: 0, opacity: 0 });
  gsap.set('.hero__meta, .hero__scroll', { opacity: 0, y: 20 });

  function heroIntro() {
    gsap.timeline()
      .to(heroA, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.4, stagger: .06, ease: EXPO })
      .to(heroB, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.4, stagger: .06, ease: EXPO }, .25)
      .to('.hero__ring', { scale: 1, opacity: 1, duration: 1.8, ease: EXPO }, .2)
      .to('.hero__amp', { scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(2)' }, .6)
      .to('.hero__meta, .hero__scroll', { opacity: 1, y: 0, duration: 1, stagger: .1, ease: EXPO }, .8)
      .add(heroScroll);
  }

  // the photo breathes very slightly (kept small so it stays sharp)
  gsap.fromTo('#heroPhoto', { scale: 1 }, { scale: 1.045, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  const r0 = () => Math.min(innerWidth, innerHeight) * (mobile() ? .28 : .21);
  const rMax = () => Math.hypot(innerWidth, innerHeight) * .62;
  const inside = $('#inside');
  const insideLines = $$('.line > span', inside);
  gsap.set(insideLines, { yPercent: 110 });

  // The pin is created now so the page length is right from the start.
  // The scroll animation is added once the intro has finished, so it starts from the final intro state.
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '+=170%', pin: true });
  function heroScroll() {
  gsap.timeline({
    scrollTrigger: {
      start: 0, end: () => innerHeight * 1.7, scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: s => { inside.style.visibility = s.progress > .45 ? 'visible' : 'hidden'; }
    }
  })
    .fromTo('#reveal', { '--r': () => r0() + 'px' }, { '--r': () => rMax() + 'px', ease: 'power2.in', duration: 1 }, 0)
    .fromTo('#reveal', { '--zoom': 1.1 }, { '--zoom': 1, duration: 1 }, 0)
    .to(heroA, { xPercent: -160, opacity: 0, stagger: .02, duration: .5, ease: 'power2.in' }, 0)
    .to(heroB, { xPercent: 160, opacity: 0, stagger: { each: .02, from: 'end' }, duration: .5, ease: 'power2.in' }, 0)
    .to('.hero__amp', { scale: 4, opacity: 0, duration: .5 }, 0)
    .to('#ring', { scale: 3, opacity: 0, duration: .7 }, 0)
    .to('.hero__meta, .hero__scroll', { opacity: 0, duration: .25 }, 0)
    .fromTo('#reveal', { '--shade': 0 }, { '--shade': .55, duration: .4 }, .7)
    .to(insideLines, { yPercent: 0, duration: .45, stagger: .08, ease: 'power3.out' }, .8)
    .from('.hero__inside .kicker', { opacity: 0, y: 20, duration: .3 }, .85);
  }

  /* =====================================================
     3. STORY: a band of fire runs through the words
     ===================================================== */
  const storyChars = split($('#ignite'));
  gsap.timeline({ scrollTrigger: { trigger: '#ignite', start: 'top 80%', end: 'bottom 45%', scrub: true } })
    .to(storyChars, { color: '#ffb347', textShadow: '0 0 18px rgba(255,90,31,.95)', stagger: .02, duration: .12, ease: 'none' }, 0)
    .to(storyChars, { color: '#f4e9d8', textShadow: '0 0 0px rgba(255,90,31,0)', stagger: .02, duration: .4, ease: 'none' }, .18);

  $$('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count);
    const dec = +el.dataset.dec || 0;
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 2.2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
      onUpdate: () => { el.textContent = o.v.toFixed(dec); }
    });
  });

  /* =====================================================
     4. MENU: the wheel of plates
     ===================================================== */
  const wheel = $('#wheel');
  const plates = $$('.plate', wheel);
  const dishes = $$('.dish');
  const N = plates.length;
  const STEP = 360 / N;
  const dialNo = $('#dialNo');

  // chilli icons
  const chilliSvg = '<svg viewBox="0 0 24 24"><path d="M15 3c1 0 2 .6 2 1.6 2 .4 3.4 2 3.4 4.2 0 6-7 12.2-15.6 12.2C3.6 21 3 20.4 3 19.8c0-.7.6-1.1 1.4-1.3 6-1.6 8.4-6.4 9-10.4.2-1.6.9-2.6 1.9-3V4c0-.6-.1-1-.3-1z"/></svg>';
  dishes.forEach(d => {
    const heat = +d.dataset.heat;
    $('.chilli', d).innerHTML = Array.from({ length: 5 }, (_, i) => chilliSvg.replace('<svg', `<svg class="${i < heat ? 'on' : ''}"`)).join('');
  });
  const dishChars = dishes.map(d => split($('.dish__name', d)));

  const activeAngle = () => (mobile() ? -90 : 0);
  let radius = 0;
  function layoutWheel() {
    radius = (wheel.offsetWidth - plates[0].offsetWidth) / 2;
  }
  layoutWheel();

  function drawWheel(pos) {               // pos: 0 .. N-1, fractional while turning
    const base = activeAngle();
    const rot = -pos * STEP;
    plates.forEach((pl, i) => {
      const a = (base + i * STEP + rot) * Math.PI / 180;
      const d = Math.abs(i - pos);
      gsap.set(pl, {
        x: Math.cos(a) * radius,
        y: Math.sin(a) * radius,
        rotation: (i - pos) * 30,
        scale: 1.28 - Math.min(d, 1) * .5,
        opacity: 1 - Math.min(d, 2.2) * .32,
        zIndex: 10 - Math.round(d)
      });
    });
    gsap.set('.dial__track', { rotation: rot });
  }

  let current = -1;
  function showDish(i) {
    if (i === current) return;
    const prev = current;
    current = i;
    dialNo.textContent = String(i + 1).padStart(2, '0');
    plates.forEach((p, k) => p.classList.toggle('is-active', k === i));
    dishes.forEach(d => gsap.killTweensOf($$('.dish__no, .dish__desc, .dish__foot', d)));
    dishChars.forEach(c => gsap.killTweensOf(c));
    dishes.forEach((d, k) => {
      if (k === i || k === prev) return;
      d.classList.remove('is-on');
      gsap.set(dishChars[k], { opacity: 0 });
    });

    if (prev >= 0) {
      const old = dishes[prev];
      gsap.to(dishChars[prev], { yPercent: -110, opacity: 0, rotate: -6, duration: .45, stagger: .012, ease: 'power3.in' });
      gsap.to($$('.dish__no, .dish__desc, .dish__foot', old), { opacity: 0, y: -16, duration: .35, onComplete: () => old.classList.remove('is-on') });
    }
    const d = dishes[i];
    d.classList.add('is-on');
    gsap.fromTo(dishChars[i], { yPercent: 110, opacity: 0, rotate: 8 }, { yPercent: 0, opacity: 1, rotate: 0, duration: .9, stagger: .022, ease: EXPO, delay: prev >= 0 ? .2 : 0 });
    gsap.fromTo($$('.dish__no, .dish__desc, .dish__foot', d), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, stagger: .07, ease: EXPO, delay: prev >= 0 ? .3 : 0 });
    gsap.fromTo($$('.chilli svg.on', d), { scale: 0 }, { scale: 1, duration: .5, stagger: .08, ease: 'back.out(3)', delay: .5 });
  }

  drawWheel(0);
  showDish(0);
  ScrollTrigger.create({
    trigger: '.dial', start: 'top top', end: () => '+=' + innerHeight * (N - 1) * .7,
    pin: '.dial__pin', scrub: true,
    snap: { snapTo: 1 / (N - 1), duration: { min: .2, max: .6 }, ease: 'power2.inOut' },
    onRefresh: () => { layoutWheel(); },
    onUpdate: s => {
      const pos = s.progress * (N - 1);
      drawWheel(pos);
      showDish(Math.round(pos));
    }
  });
  gsap.from('.dial__head > *', { y: 50, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.dial', start: 'top 70%' } });
  gsap.from(wheel, { rotation: -60, opacity: 0, duration: 1.6, ease: EXPO, scrollTrigger: { trigger: '.dial', start: 'top 70%' } });

  /* =====================================================
     5. MARQUEE: speeds up and leans with scroll velocity
     ===================================================== */
  const rows = $$('.marquee__row').map(row => {
    const span = $('span', row);
    row.appendChild(span.cloneNode(true));
    const dir = +row.dataset.dir;
    const tw = gsap.fromTo(row, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 30, ease: 'none', repeat: -1 });
    return { row, tw };
  });
  let skew = 0;
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: s => {
      const v = s.getVelocity();
      const speed = 1 + Math.min(Math.abs(v) / 250, 6);
      rows.forEach(r => gsap.to(r.tw, { timeScale: speed * (v < 0 ? -1 : 1), duration: .2, overwrite: true }));
      skew = gsap.utils.clamp(-12, 12, v / -120);
      gsap.to('.marquee__row span', { skewX: skew, duration: .3, overwrite: true });
    }
  });
  ScrollTrigger.addEventListener('scrollEnd', () => {
    rows.forEach(r => gsap.to(r.tw, { timeScale: r.tw.timeScale() < 0 ? -1 : 1, duration: 1 }));
    gsap.to('.marquee__row span', { skewX: 0, duration: .8, ease: 'elastic.out(1,.5)' });
  });

  /* =====================================================
     5b. CUISINES: pick a country, the photo burns in from where you clicked
     ===================================================== */
  const cuisTabs = $$('#cuisList li');
  const cuisImgs = $$('#cuisImgs img');
  const cuisMenus = $$('#cuisMenu ol');
  const stage = $('.cuis__stage');
  let cuisOn = 0;
  function showCuisine(i, ev) {
    if (i === cuisOn) return;
    const prevImg = cuisImgs[cuisOn];
    cuisOn = i;
    cuisTabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
    // where the new photo starts burning in from
    let ox = 50, oy = 50;
    if (ev && ev.clientX) {
      const r = stage.getBoundingClientRect();
      ox = gsap.utils.clamp(0, 100, (ev.clientX - r.left) / r.width * 100);
      oy = gsap.utils.clamp(0, 100, (ev.clientY - r.top) / r.height * 100);
    }
    const img = cuisImgs[i];
    cuisImgs.forEach(im => { gsap.killTweensOf(im); im.style.zIndex = 0; });
    prevImg.style.zIndex = 1;
    img.style.zIndex = 2;
    img.classList.add('is-on');
    gsap.fromTo(img, { opacity: 1, clipPath: `circle(0% at ${ox}% ${oy}%)`, scale: 1.18 }, {
      clipPath: `circle(150% at ${ox}% ${oy}%)`, scale: 1, duration: 1.1, ease: 'power3.inOut',
      onComplete: () => cuisImgs.forEach(im => { if (im !== img) im.classList.toggle('is-on', false); })
    });
    const r = stage.getBoundingClientRect();
    for (let k = 0; k < 8; k++) spark(r.left + r.width * ox / 100, r.top + r.height * oy / 100, 2);
    cuisMenus.forEach((m, k) => m.classList.toggle('is-on', k === i));
    gsap.fromTo($$('li', cuisMenus[i]), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, stagger: .06, ease: EXPO, delay: .2 });
  }
  cuisTabs.forEach((t, i) => {
    t.addEventListener('click', e => showCuisine(i, e));
    if (!isTouch) t.addEventListener('mouseenter', e => showCuisine(i, e));
  });
  gsap.from('.cuis__head > *', { y: 50, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.cuis', start: 'top 70%' } });
  gsap.from(cuisTabs, { x: -40, opacity: 0, duration: 1, stagger: .05, ease: EXPO, scrollTrigger: { trigger: '.cuis__grid', start: 'top 75%' } });
  gsap.fromTo(stage, { clipPath: 'inset(12% 12% 12% 12% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.cuis__grid', start: 'top 75%' } });

  /* =====================================================
     6. TASTING JOURNEY: horizontal with a burning fuse
     ===================================================== */
  const track = $('#track');
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const hTween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.journey', start: 'top top', end: () => '+=' + dist(), pin: '.journey__pin', scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: s => {
        gsap.set('#fuse', { scaleX: s.progress });
        gsap.set('#spark', { left: s.progress * 100 + '%' });
        if (Math.random() < .5) {
          const r = $('#spark').getBoundingClientRect();
          spark(r.left + 7, r.top + 7, 1);
        }
      }
    }
  });
  $$('.course').forEach(c => {
    const img = $('img', c);
    if (img) {
      gsap.fromTo(img, { xPercent: -16 }, {
        xPercent: 0, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true }
      });
    }
  });
  gsap.from('.course', { y: 100, rotate: 3, opacity: 0, duration: 1.3, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.journey', start: 'top 55%' } });
  gsap.from('.journey__head > *', { y: 50, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.journey', start: 'top 70%' } });

  /* =====================================================
     7. CHEF: heat haze
     ===================================================== */
  const noise = $('#heatNoise');
  let hazeOn = false, hazeT = 0;
  function haze() {
    if (!hazeOn) return;
    hazeT += .016;
    noise.setAttribute('baseFrequency', `${(.008 + Math.sin(hazeT * .7) * .002).toFixed(4)} ${(.05 + Math.sin(hazeT * 1.3) * .012).toFixed(4)}`);
    requestAnimationFrame(haze);
  }
  if (!reduce) {
    ScrollTrigger.create({
      trigger: '.chef__photo', start: 'top bottom', end: 'bottom top',
      onToggle: s => { hazeOn = s.isActive; if (hazeOn) haze(); }
    });
  }
  gsap.fromTo('.chef__photo', { clipPath: 'inset(100% 0 0 0)' }, {
    clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.chef__photo', start: 'top 80%' }
  });
  gsap.fromTo('.chef__img', { scale: 1.35 }, { scale: 1.06, duration: 2.2, ease: EXPO, scrollTrigger: { trigger: '.chef__photo', start: 'top 80%' } });
  split($('.chef__quote'));
  const quoteWords = $$('.chef__quote .w');
  gsap.from(quoteWords, {
    opacity: 0, y: 30, rotateX: -70, transformOrigin: '50% 100%', duration: 1, stagger: .035, ease: EXPO,
    scrollTrigger: { trigger: '.chef__quote', start: 'top 80%' }
  });
  gsap.from('.chef__copy > :not(.chef__quote)', { opacity: 0, y: 40, duration: 1.1, stagger: .12, ease: EXPO, scrollTrigger: { trigger: '.chef__copy', start: 'top 80%' } });

  /* =====================================================
     8. THE TABLE: dishes appear under the cursor
     ===================================================== */
  const table = $('#table');
  const trailImgs = $$('#trail img');
  let ti = 0, z = 1, tx = 0, ty = 0;
  function drop(x, y) {
    const img = trailImgs[ti++ % trailImgs.length];
    const w = img.offsetWidth || 200, h = img.offsetHeight || 250;
    gsap.killTweensOf(img);
    img.style.zIndex = z++;
    gsap.timeline()
      .set(img, { x: x - w / 2, y: y - h / 2, scale: .3, opacity: 1, rotation: gsap.utils.random(-14, 14), filter: 'brightness(2) saturate(0)' })
      .to(img, { scale: 1, filter: 'brightness(1) saturate(1)', duration: .7, ease: EXPO })
      .to(img, { opacity: 0, scale: .85, y: `+=${60}`, duration: .8, ease: 'power2.in' }, .9);
    for (let k = 0; k < 3; k++) spark(table.getBoundingClientRect().left + x, table.getBoundingClientRect().top + y, 1.4);
  }
  if (!isTouch) {
    table.addEventListener('mousemove', e => {
      const r = table.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - tx, y - ty) > 90) { drop(x, y); tx = x; ty = y; }
    });
  }
  // on phones (and before the mouse arrives) the dishes trace a slow figure-eight
  let auto = null, autoT = 0, userMoved = false;
  table.addEventListener('mousemove', () => { userMoved = true; }, { once: true });
  ScrollTrigger.create({
    trigger: table, start: 'top 60%', end: 'bottom 40%',
    onToggle: s => {
      clearInterval(auto);
      if (s.isActive) auto = setInterval(() => {
        if (userMoved && !isTouch) return;
        autoT += .55;
        const w = table.offsetWidth, h = table.offsetHeight;
        drop(w / 2 + Math.sin(autoT) * w * .34, h / 2 + Math.sin(autoT * 2) * h * .26);
      }, 260);
    }
  });
  split($('.table__title'));
  gsap.from('.table__title .ch', {
    yPercent: 100, opacity: 0, duration: 1.2, stagger: .025, ease: EXPO,
    scrollTrigger: { trigger: table, start: 'top 60%' }
  });

  /* =====================================================
     9. REVIEWS, RESERVE, FOOTER
     ===================================================== */
  gsap.from('.words figure', { y: 80, opacity: 0, duration: 1.2, stagger: .15, ease: EXPO, scrollTrigger: { trigger: '.words', start: 'top 75%' } });

  gsap.fromTo('.reserve__bg img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.reserve', start: 'top bottom', end: 'bottom top', scrub: true } });
  const resTitle = split($('.reserve .h2'));
  gsap.from(resTitle, { yPercent: 110, opacity: 0, rotate: 6, duration: 1.2, stagger: .02, ease: EXPO, scrollTrigger: { trigger: '.reserve', start: 'top 65%' } });
  gsap.from('.reserve .kicker, .reserve__info > div', { y: 40, opacity: 0, duration: 1, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.reserve', start: 'top 60%' } });
  gsap.from('.book > *', { y: 50, opacity: 0, duration: 1.1, stagger: .07, ease: EXPO, scrollTrigger: { trigger: '.book', start: 'top 80%' } });
  gsap.from('.ticket', { y: 120, rotate: -6, opacity: 0, duration: 1.6, ease: EXPO, scrollTrigger: { trigger: '.ticket', start: 'top 85%' } });

  /* ---------- Booking form: every choice is written onto the ticket ---------- */
  const form = $('#book');
  const T = id => $('#' + id);
  function writeTicket(id, text) {
    const el = T(id);
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.toggle('flash', false); void el.offsetWidth; el.classList.add('flash');
  }
  // the next 10 days as date chips
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const datesEl = $('#dates');
  for (let k = 0; k < 10; k++) {
    const d = new Date(); d.setDate(d.getDate() + k);
    const closed = d.getDay() === 1;   // closed on Mondays
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip';
    b.innerHTML = `<small>${k === 0 ? 'Today' : k === 1 ? 'Tmrw' : days[d.getDay()]}</small><b>${d.getDate()}</b><em>${closed ? 'Closed' : months[d.getMonth()]}</em>`;
    b.dataset.label = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
    if (closed) { b.disabled = true; b.style.opacity = .35; b.style.cursor = 'not-allowed'; }
    datesEl.appendChild(b);
  }
  const firstOpen = $$('.chip', datesEl).find(b => !b.disabled);
  firstOpen.classList.add('is-on');
  T('tDate').textContent = firstOpen.dataset.label;

  function chipGroup(wrap, sel, onPick) {
    $$(sel, wrap).forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return;
      $$(sel, wrap).forEach(x => x.classList.toggle('is-on', false));
      b.classList.add('is-on');
      gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      onPick(b);
    }));
  }
  chipGroup(datesEl, '.chip', b => writeTicket('tDate', b.dataset.label));
  chipGroup($('#times'), '.chip', b => writeTicket('tTime', b.textContent));
  chipGroup($('#occasion'), '.chip', b => writeTicket('tOcc', b.textContent));
  chipGroup($('#seats'), '.seat', b => writeTicket('tSeat', $('b', b).textContent));

  let guests = 2;
  const gOut = $('#gCount');
  function setGuests(n) {
    guests = gsap.utils.clamp(1, 14, n);
    gOut.textContent = guests;
    gsap.fromTo(gOut, { y: -10, opacity: .3 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(3)' });
    writeTicket('tGuests', guests === 1 ? '1 person' : guests + ' people');
  }
  $('#gMinus').addEventListener('click', () => setGuests(guests - 1));
  $('#gPlus').addEventListener('click', () => setGuests(guests + 1));

  const fName = $('#fName'), fPhone = $('#fPhone');
  const tName = T('tName');
  const phoneLabel = $('span', fPhone.closest('.field'));
  function nameOnTicket() {
    const v = fName.value.trim();
    tName.textContent = v || 'Your name';
    tName.classList.toggle('is-empty', !v);
  }
  nameOnTicket();
  fName.addEventListener('input', () => { nameOnTicket(); fName.closest('.field').classList.toggle('is-bad', false); });
  fPhone.addEventListener('input', () => {
    fPhone.value = fPhone.value.replace(/\D/g, '').slice(0, 10);
    fPhone.closest('.field').classList.toggle('is-bad', false);
    phoneLabel.textContent = 'Phone number';
  });

  const stamp = $('#stamp');
  const btn = $('#bookBtn');
  let booked = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (booked) { resetBooking(); return; }
    const bad = [];
    if (fName.value.trim().length < 2) bad.push(fName);
    if (!/^[6-9]\d{9}$/.test(fPhone.value)) bad.push(fPhone);
    $$('.field', form).forEach(f => f.classList.toggle('is-bad', false));
    if (bad.length) {
      bad.forEach(i => { const f = i.closest('.field'); void f.offsetWidth; f.classList.add('is-bad'); });
      if (bad.includes(fPhone)) phoneLabel.textContent = 'Enter a 10-digit mobile number';
      bad[0].focus();
      return;
    }
    btn.classList.add('is-busy');
    $('span', btn).textContent = 'Lighting your table';
    setTimeout(() => {
      booked = true;
      btn.classList.toggle('is-busy', false);
      $('span', btn).textContent = 'Make another booking';
      writeTicket('tNo', 'No. ' + String(Math.floor(1000 + Math.random() * 8999)));
      // the stamp slams onto the ticket
      const tk = $('#ticket');
      gsap.timeline()
        .fromTo(stamp, { opacity: 0, scale: 3, rotate: -30 }, { opacity: 1, scale: 1, rotate: -12, duration: .45, ease: 'power4.in' })
        .fromTo(tk, { y: 0 }, { y: 6, duration: .08, yoyo: true, repeat: 1 }, '-=.02');
      const r = stamp.getBoundingClientRect();
      for (let k = 0; k < 24; k++) spark(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 2.4);
      if (innerWidth <= 1000) tk.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1300);
  });
  function resetBooking() {
    booked = false;
    gsap.to(stamp, { opacity: 0, scale: 1.4, duration: .4 });
    form.reset();
    nameOnTicket();
    $('span', btn).textContent = 'Confirm reservation';
    fName.focus();
  }

  const ticket = $('.ticket');
  if (!isTouch) {
    const rx = gsap.quickTo(ticket, 'rotationX', { duration: .6, ease: 'power3' });
    const ry = gsap.quickTo(ticket, 'rotationY', { duration: .6, ease: 'power3' });
    gsap.set(ticket, { transformPerspective: 900 });
    ticket.addEventListener('mousemove', e => {
      const r = ticket.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      rx((.5 - py) * 14); ry((px - .5) * 14);
      ticket.style.setProperty('--mx', px * 100 + '%');
      ticket.style.setProperty('--my', py * 100 + '%');
    });
    ticket.addEventListener('mouseleave', () => { rx(0); ry(0); });
  }

  const big = $$('#bigWord span');
  const ignite = el => {
    el.classList.add('hot');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('hot'), 1100);
    const r = el.getBoundingClientRect();
    for (let k = 0; k < 6; k++) spark(r.left + Math.random() * r.width, r.top + r.height * .3, 1.6);
  };
  big.forEach(s => s.addEventListener('mouseenter', () => ignite(s)));
  ScrollTrigger.create({
    trigger: '#bigWord', start: 'top 85%',
    onEnter: () => big.forEach((s, i) => setTimeout(() => ignite(s), i * 140))
  });
  gsap.from(big, { yPercent: 60, opacity: 0, duration: 1.4, stagger: .07, ease: EXPO, scrollTrigger: { trigger: '#bigWord', start: 'top 90%' } });

  // stronger ember flow near the top and bottom fires, calmer in reading sections
  ScrollTrigger.create({ trigger: '.story', start: 'top 60%', end: 'bottom 40%', onToggle: s => { ambient = s.isActive ? .15 : (isTouch ? .25 : .5); } });

  addEventListener('resize', () => { if (burn.isConnected) sizeBurn(); });
})();
