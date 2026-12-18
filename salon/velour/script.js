/* =====================================================
   VELOUR: motion layer
   GSAP + ScrollTrigger + Lenis (all loaded from CDN)
   Signature pieces:
     1. Loader: a comb runs down a curtain of hair and parts it
     2. Hero: silk strands you can comb with the cursor or a finger
     3. Statement: text with a rippling mirror reflection
     4. Services: a vanity mirror; bulbs chase, the fog wipes clear
     5. Colour bar: hair swatches fan open with the scroll
     6. Before / after: the handle is a pair of scissors that snip
     7. Bridal: the veil lifts as you scroll
     8. Booking: the form writes an appointment card, sealed with a kiss
   ===================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const loader = $('#loader');

  if (!window.gsap || !window.ScrollTrigger) {
    loader.remove();
    document.body.classList.remove('is-loading');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth <= 640;
  const EXPO = 'expo.out';
  const dpr = Math.min(devicePixelRatio || 1, 1.75);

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

  /* ---------- Cursor + magnetic buttons ---------- */
  const cursor = $('#cursor');
  const mouse = { x: -999, y: -999 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  if (!isTouch) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .3, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .3, ease: 'power3' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('a, button, .vanity__list li, .tress').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { $('span', cursor).textContent = el.dataset.cursor; cursor.classList.add('is-view'); });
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

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * .6);
      lastY = y;
    }
  });

  /* =====================================================
     1. LOADER: a curtain of hair, parted by a comb
     ===================================================== */
  const cc = $('#combCanvas');
  const cx2 = cc.getContext('2d');
  const shades = ['#2a1912', '#3a2318', '#4b2e1e', '#5e3a24', '#71472b', '#865634', '#9c6a40', '#b5824f'];
  let strands = [];
  function buildHair() {
    cc.width = innerWidth * dpr;
    cc.height = innerHeight * dpr;
    const gap = small() ? 3.2 : 4;
    strands = [];
    for (let x = -10; x < innerWidth + 10; x += gap) {
      strands.push({
        x,
        w: 3 + Math.random() * 4,
        c: shades[Math.floor(Math.random() * shades.length)],
        ph: Math.random() * 6.28,
        hl: Math.random() < .3
      });
    }
  }
  buildHair();
  const comb = { y: -.3, word: 1 };
  let combT = 0, combRun = true;

  function drawHair() {
    if (!combRun) return;
    combT += .016;
    const W = innerWidth, H = innerHeight, mid = W / 2;
    cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx2.clearRect(0, 0, W, H);
    const combY = comb.y * H;
    const sheenY = (Math.sin(combT * .8) * .5 + .5) * H;
    const sheen = cx2.createLinearGradient(0, sheenY - 160, 0, sheenY + 160);
    sheen.addColorStop(0, 'rgba(255,225,190,0)');
    sheen.addColorStop(.5, 'rgba(255,225,190,.55)');
    sheen.addColorStop(1, 'rgba(255,225,190,0)');
    cx2.lineCap = 'round';

    for (let pass = 0; pass < 2; pass++) {
      for (const s of strands) {
        if (pass === 1 && !s.hl) continue;
        const dir = s.x < mid ? -1 : 1;
        const target = dir < 0 ? -60 - (mid - s.x) * .25 : W + 60 + (s.x - mid) * .25;
        cx2.beginPath();
        for (let y = -20; y <= H + 30; y += 26) {
          // how far the comb has passed this point (0 = untouched, 1 = fully parted)
          const k = Math.max(0, Math.min(1, (combY - y) / (H * .45)));
          const part = k * k * (3 - 2 * k);
          const wave = Math.sin(y * .006 + s.ph + combT * 1.4) * 5 * (1 - part);
          const x = s.x + wave + (target - s.x) * part + dir * Math.sin(part * 3.14) * 30;
          y === -20 ? cx2.moveTo(x, y) : cx2.lineTo(x, y);
        }
        if (pass === 0) { cx2.strokeStyle = s.c; cx2.lineWidth = s.w; }
        else { cx2.strokeStyle = sheen; cx2.lineWidth = 1.2; }
        cx2.stroke();
      }
    }
    requestAnimationFrame(drawHair);
  }
  requestAnimationFrame(drawHair);

  const pageLoaded = new Promise(res => {
    if (document.readyState === 'complete') res();
    else addEventListener('load', res, { once: true });
    setTimeout(res, 4500);
  });
  const word = $('#loaderWord');
  gsap.from(word.children, { opacity: 0, y: 40, filter: 'blur(10px)', duration: 1.4, stagger: .15, ease: EXPO, delay: .2 });

  Promise.all([pageLoaded, new Promise(r => setTimeout(r, 1900))]).then(() => {
    gsap.timeline({
      onComplete: () => {
        combRun = false;
        loader.remove();
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
        ScrollTrigger.refresh();
      }
    })
      .to(word, { opacity: 0, y: -30, filter: 'blur(8px)', duration: .6, ease: 'power2.in' })
      .to(comb, { y: 1.75, duration: reduce ? .5 : 2.1, ease: 'power2.inOut' }, '-=.2')
      .add(heroIntro, '-=1.1');
  });

  /* =====================================================
     2. HERO: silk you can comb
     ===================================================== */
  const sc = $('#silk');
  const sx = sc.getContext('2d');
  const hero = $('.hero');
  let silk = [], silkOn = true, sT = 0;
  function buildSilk() {
    const r = hero.getBoundingClientRect();
    sc.width = r.width * dpr;
    sc.height = r.height * dpr;
    const S = small() ? 16 : 26, P = small() ? 40 : 70;
    silk = Array.from({ length: S }, (_, i) => ({
      i,
      pts: Array.from({ length: P }, () => ({ o: 0, v: 0 }))
    }));
  }
  buildSilk();
  addEventListener('resize', () => { buildSilk(); if (combRun) buildHair(); });

  function drawSilk() {
    if (!silkOn) return;
    sT += .016;
    const W = sc.width / dpr, H = sc.height / dpr;
    const r = hero.getBoundingClientRect();
    const mx = mouse.x - r.left, my = mouse.y - r.top;
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sx.clearRect(0, 0, W, H);
    const grad = sx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(180,115,95,.05)');
    grad.addColorStop(.45, 'rgba(195,154,100,.55)');
    grad.addColorStop(1, 'rgba(180,115,95,.12)');
    sx.strokeStyle = grad;

    for (const s of silk) {
      const n = s.pts.length;
      const base = H * (.12 + .78 * s.i / silk.length);
      sx.beginPath();
      for (let j = 0; j < n; j++) {
        const p = s.pts[j];
        const x = j / (n - 1) * (W + 80) - 40;
        const y0 = base + Math.sin(x * .0035 + s.i * .35 + sT * .5) * 46 + Math.sin(x * .011 - sT * .9 + s.i) * 9 - (x / W) * 80;
        // the cursor pushes strands away, they spring back
        const dx = x - mx, dy = y0 + p.o - my;
        const d = Math.hypot(dx, dy);
        if (d < 130) p.v += (dy >= 0 ? 1 : -1) * (130 - d) * .045;
        p.v += -p.o * .03;
        p.v *= .9;
        p.o += p.v;
        const y = y0 + p.o;
        j ? sx.lineTo(x, y) : sx.moveTo(x, y);
      }
      sx.lineWidth = s.i % 5 === 0 ? 1.6 : .8;
      sx.stroke();
    }
    requestAnimationFrame(drawSilk);
  }
  requestAnimationFrame(drawSilk);
  ScrollTrigger.create({
    trigger: hero, start: 'top bottom', end: 'bottom top',
    onToggle: s => { silkOn = s.isActive && !reduce; if (silkOn) requestAnimationFrame(drawSilk); }
  });

  const heroLines = $$('.hero__title .ln > span');
  gsap.set(heroLines, { yPercent: 115 });
  gsap.set('.hero__copy .kicker, .hero__lead, .hero__btns, .hero__ticker', { opacity: 0, y: 30 });
  gsap.set('.arch__img', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set('.arch__frame', { opacity: 0, scale: .92 });
  gsap.set('.arch__tag', { opacity: 0, x: -30 });

  function heroIntro() {
    gsap.timeline()
      .to(heroLines, { yPercent: 0, duration: 1.5, stagger: .12, ease: EXPO })
      .to('.arch__img', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0)
      .fromTo('.arch__img img', { scale: 1.35 }, { scale: 1, duration: 2.2, ease: EXPO }, .2)
      .to('.arch__frame', { opacity: 1, scale: 1, duration: 1.6, ease: EXPO }, .7)
      .to('.hero__copy .kicker, .hero__lead, .hero__btns', { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: EXPO }, .5)
      .to('.arch__tag', { opacity: 1, x: 0, duration: 1.1, ease: 'back.out(1.6)' }, 1.1)
      .to('.hero__ticker', { opacity: 1, y: 0, duration: 1, ease: EXPO }, 1);
  }
  gsap.to('.arch__img img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__copy', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  /* =====================================================
     3. MIRROR STATEMENT
     ===================================================== */
  const mtChars = split($('#mtLine'));
  const mtRef = split($('.mt__line--ref'));
  gsap.from(mtChars, { yPercent: 100, opacity: 0, rotateX: -80, duration: 1.4, stagger: .035, ease: EXPO, scrollTrigger: { trigger: '.mirror-text', start: 'top 70%' } });
  gsap.from(mtRef, { yPercent: -100, opacity: 0, duration: 1.4, stagger: .035, ease: EXPO, delay: .15, scrollTrigger: { trigger: '.mirror-text', start: 'top 70%' } });
  gsap.from('.mt__sub', { y: 40, opacity: 0, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: '.mt__sub', start: 'top 85%' } });

  // the reflections ripple gently while visible
  const rippleNoise = $('#rippleNoise');
  let rippleOn = 0, rT = 0;
  function ripple() {
    if (rippleOn <= 0) return;
    rT += .02;
    rippleNoise.setAttribute('baseFrequency', `${(.006 + Math.sin(rT) * .002).toFixed(4)} ${(.09 + Math.sin(rT * 1.6) * .025).toFixed(4)}`);
    requestAnimationFrame(ripple);
  }
  ['.mirror-text', '.foot'].forEach(sel => ScrollTrigger.create({
    trigger: sel, start: 'top bottom', end: 'bottom top',
    onToggle: s => { rippleOn += s.isActive ? 1 : -1; if (s.isActive && rippleOn === 1 && !reduce) ripple(); }
  }));

  /* =====================================================
     4. VANITY MIRROR
     ===================================================== */
  const mirror = $('#mirror');
  const bulbsEl = $('#bulbs');
  function placeBulbs() {
    bulbsEl.innerHTML = '';
    const r = mirror.getBoundingClientRect();
    const W = r.width, H = r.height;
    const inset = parseFloat(getComputedStyle(mirror).paddingLeft) / 2;
    const pts = [];
    const per = small() ? 4 : 5;
    const side = Math.round(per * H / W);
    for (let i = 0; i < per; i++) pts.push([inset + (W - 2 * inset) * (i + .5) / per, inset]);                 // top, left to right
    for (let i = 0; i < side; i++) pts.push([W - inset, inset + (H - 2 * inset) * (i + .5) / side]);          // right, down
    for (let i = per - 1; i >= 0; i--) pts.push([inset + (W - 2 * inset) * (i + .5) / per, H - inset]);       // bottom, right to left
    for (let i = side - 1; i >= 0; i--) pts.push([inset, inset + (H - 2 * inset) * (i + .5) / side]);         // left, up
    pts.forEach(([x, y]) => {
      const b = document.createElement('i');
      b.className = 'bulb on';
      b.style.left = x + 'px';
      b.style.top = y + 'px';
      bulbsEl.appendChild(b);
    });
  }
  placeBulbs();
  addEventListener('resize', placeBulbs);

  const svcItems = $$('#svcList li');
  const svcImgs = $$('.mirror__glass img');
  const fog = $('#fog');
  const caption = $('#svcCaption');
  const svcInfo = [
    ['Consultation, wash, precision cut and a blow-dry finish. Includes a scalp massage.', '45 to 75 min'],
    ['Hand-painted balayage, global colour, toners and glosses, all with bond protection.', '2 to 4 hrs'],
    ['Trials, HD and airbrush makeup, hair styling and saree draping for every function.', 'Half or full day'],
    ['HydraFacial, peels and glow rituals planned around your skin, not a menu.', '60 to 90 min'],
    ['Hot stone, deep tissue and aromatherapy in our candlelit spa rooms.', '60 to 120 min'],
    ['Gel, chrome, extensions and hand-painted nail art with a 2-week shine promise.', '45 to 90 min'],
    ['Fades, beard design, hot-towel shaves and grooming facials.', '30 to 60 min']
  ];
  let svcOn = 0, svcUser = false, svcTimer = null;

  function showService(i) {
    if (i === svcOn) return;
    svcOn = i;
    svcItems.forEach((li, k) => li.classList.toggle('is-on', k === i));
    const bulbs = $$('.bulb', bulbsEl);
    // bulbs go out, then chase back on around the frame
    gsap.killTweensOf(bulbs);
    bulbs.forEach(b => b.classList.toggle('on', false));
    bulbs.forEach((b, k) => gsap.delayedCall(.25 + k * .035, () => b.classList.add('on')));
    // the mirror fogs up, the photo changes, then a wipe clears it from a random spot
    gsap.killTweensOf(fog);
    gsap.timeline()
      .set(fog, { '--fr': '0%', '--fx': gsap.utils.random(25, 75) + '%', '--fy': gsap.utils.random(25, 75) + '%' })
      .to(fog, { opacity: 1, duration: .35, ease: 'power2.out' })
      .add(() => svcImgs.forEach((im, k) => im.classList.toggle('is-on', k === i)))
      .to(fog, { '--fr': '120%', duration: 1.3, ease: 'power2.inOut' }, '+=.1')
      .set(fog, { opacity: 0, '--fr': '0%' });
    gsap.timeline()
      .to(caption, { opacity: 0, y: 10, duration: .25 })
      .add(() => { $('p', caption).textContent = svcInfo[i][0]; $('span', caption).textContent = svcInfo[i][1]; })
      .to(caption, { opacity: 1, y: 0, duration: .6, ease: EXPO });
  }
  svcItems.forEach((li, i) => {
    li.addEventListener('click', () => { svcUser = true; showService(i); });
    if (!isTouch) li.addEventListener('mouseenter', () => { svcUser = true; showService(i); });
  });
  ScrollTrigger.create({
    trigger: '.vanity', start: 'top 60%', end: 'bottom 30%',
    onToggle: s => {
      clearInterval(svcTimer);
      if (s.isActive) svcTimer = setInterval(() => { if (!svcUser) showService((svcOn + 1) % svcItems.length); }, 3400);
    }
  });
  gsap.from('.vanity__list > *, .vanity__list li', { y: 40, opacity: 0, duration: 1.1, stagger: .06, ease: EXPO, scrollTrigger: { trigger: '.vanity', start: 'top 70%' } });
  gsap.from(mirror, { y: 100, rotate: 3, opacity: 0, duration: 1.6, ease: EXPO, scrollTrigger: { trigger: mirror, start: 'top 85%' } });

  /* =====================================================
     5. COLOUR BAR: swatches fan open
     ===================================================== */
  const tresses = $$('.tress');
  const mid = (tresses.length - 1) / 2;
  const note = $('#shadeNote');
  const noteDefault = note.innerHTML;
  const fanStep = () => (small() ? 9.5 : 13.5);
  tresses.forEach((t, i) => gsap.set(t, { rotation: (i - mid) * .6, zIndex: i }));
  gsap.timeline({
    scrollTrigger: { trigger: '.colour', start: 'top top', end: '+=130%', pin: '.colour__pin', scrub: 1, invalidateOnRefresh: true }
  })
    .to(tresses, { rotation: i => (i - mid) * fanStep(), duration: 1, ease: 'power2.inOut', stagger: { each: .02, from: 'center' } }, .1);
  // fade-ins are separate (not scrubbed) so the section is never empty when you arrive
  gsap.fromTo('#fan', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: EXPO, scrollTrigger: { trigger: '.colour', start: 'top 60%' } });
  gsap.fromTo('.colour__head', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: '.colour', start: 'top 70%' } });

  tresses.forEach(t => {
    const show = () => {
      gsap.to(t, { scale: 1.1, duration: .5, ease: 'back.out(2)' });
      note.innerHTML = `<b>${$('span', t).textContent}</b> · global colour from ₹ 4,500 · balayage from ₹ 7,500`;
    };
    const hide = () => { gsap.to(t, { scale: 1, duration: .5, ease: EXPO }); note.innerHTML = noteDefault; };
    t.addEventListener('mouseenter', show);
    t.addEventListener('mouseleave', hide);
    t.addEventListener('click', () => { tresses.forEach(o => o !== t && gsap.to(o, { scale: 1, duration: .4 })); show(); });
  });

  /* =====================================================
     6. BEFORE / AFTER with snipping scissors
     ===================================================== */
  const ba = $('#ba');
  const bladeA = $('.blade--a'), bladeB = $('.blade--b');
  const st = { p: 50, snip: 0 };
  let lastP = 50;
  function renderBA() {
    ba.style.setProperty('--p', st.p + '%');
    const moved = Math.abs(st.p - lastP);
    lastP = st.p;
    st.snip = Math.min(24, st.snip * .82 + moved * 9);
    // the blades open and close as you move
    const a = Math.abs(Math.sin(performance.now() / 70)) * st.snip;
    bladeA.style.transform = `rotate(${-a}deg)`;
    bladeB.style.transform = `rotate(${a}deg)`;
  }
  gsap.ticker.add(renderBA);
  let dragging = false;
  const setFrom = e => {
    const r = ba.getBoundingClientRect();
    st.p = gsap.utils.clamp(2, 98, (e.clientX - r.left) / r.width * 100);
  };
  ba.addEventListener('pointerdown', e => { dragging = true; gsap.killTweensOf(st); ba.setPointerCapture(e.pointerId); setFrom(e); });
  ba.addEventListener('pointermove', e => { if (dragging) setFrom(e); });
  ['pointerup', 'pointercancel'].forEach(ev => ba.addEventListener(ev, () => { dragging = false; }));
  ScrollTrigger.create({
    trigger: ba, start: 'top 65%', once: true,
    onEnter: () => gsap.timeline().to(st, { p: 18, duration: 1.1, ease: 'power2.inOut' }).to(st, { p: 82, duration: 1.6, ease: 'power2.inOut' }).to(st, { p: 50, duration: 1, ease: 'power2.inOut' })
  });
  gsap.from('.trans__copy > *', { y: 50, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.trans', start: 'top 70%' } });
  gsap.from(ba, { clipPath: 'inset(20% 20% 20% 20% round 22px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: ba, start: 'top 85%' } });

  /* =====================================================
     7. BRIDAL: the veil lifts
     ===================================================== */
  gsap.timeline({ scrollTrigger: { trigger: '.bridal', start: 'top 75%', end: 'center 45%', scrub: 1 } })
    .to('#veil', { yPercent: -118, rotate: -4, borderBottomLeftRadius: '50% 40%', borderBottomRightRadius: '50% 40%', ease: 'power2.in' }, 0)
    .fromTo('.bridal__media img', { scale: 1.18 }, { scale: 1, ease: 'none' }, 0);
  gsap.to('.bridal__media img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.bridal', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.bridal__copy > *, .bridal__list li', { y: 40, opacity: 0, duration: 1.1, stagger: .07, ease: EXPO, scrollTrigger: { trigger: '.bridal__copy', start: 'top 70%' } });

  /* =====================================================
     8. TEAM + GALLERY + REVIEWS
     ===================================================== */
  gsap.from('.team__head > *', { y: 50, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.team', start: 'top 70%' } });
  gsap.from('.artist', { y: 120, opacity: 0, duration: 1.4, stagger: .12, ease: EXPO, scrollTrigger: { trigger: '.team__grid', start: 'top 80%' } });
  $$('.gcol').forEach(col => {
    const sp = +col.dataset.speed;
    gsap.fromTo(col, { yPercent: -sp }, { yPercent: sp, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.gallery__overlay > *', { scale: .8, opacity: 0, duration: 1.4, stagger: .15, ease: EXPO, scrollTrigger: { trigger: '.gallery', start: 'top 50%' } });
  const rev = $('#revTrack');
  rev.innerHTML += rev.innerHTML;     // doubled so the marquee loops

  /* =====================================================
     9. BOOKING: the form writes the appointment card
     ===================================================== */
  const form = $('#form');
  const A = id => $('#' + id);
  function write(id, text) {
    const el = A(id);
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.toggle('flash', false); void el.offsetWidth; el.classList.add('flash');
  }
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dEl = $('#fDates');
  for (let k = 0; k < 12; k++) {
    const d = new Date(); d.setDate(d.getDate() + k);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pill' + (k === 0 ? ' is-on' : '');
    b.innerHTML = `<small>${k === 0 ? 'Today' : days[d.getDay()]}</small><b>${d.getDate()}</b><small>${months[d.getMonth()]}</small>`;
    b.dataset.label = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
    dEl.appendChild(b);
  }
  A('aDate').textContent = $('.pill', dEl).dataset.label;

  function single(wrap, sel, onPick) {
    $$(sel, wrap).forEach(b => b.addEventListener('click', () => {
      $$(sel, wrap).forEach(x => x.classList.toggle('is-on', false));
      b.classList.add('is-on');
      gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      onPick(b);
    }));
  }
  single(dEl, '.pill', b => write('aDate', b.dataset.label));
  single($('#fTimes'), '.pill', b => write('aTime', b.textContent));
  single($('#fWho'), '.who__b', b => write('aWho', b.dataset.name));

  const svcPills = $$('#fServices .pill');
  const aSvc = A('aSvc');
  const fmt = n => '₹ ' + n.toLocaleString('en-IN');
  const total = { v: 0 };
  function renderServices() {
    const on = svcPills.filter(p => p.classList.contains('is-on'));
    aSvc.innerHTML = on.length
      ? on.map(p => `<li><span>${p.childNodes[0].textContent.trim()}</span><span>${fmt(+p.dataset.price)}</span></li>`).join('')
      : '<li class="empty">Choose a service</li>';
    gsap.from($$('li', aSvc), { opacity: 0, x: 14, duration: .5, stagger: .04, ease: EXPO });
    const sum = on.reduce((s, p) => s + +p.dataset.price, 0);
    const mins = on.reduce((s, p) => s + +p.dataset.min, 0);
    A('aDur').textContent = mins ? (mins >= 60 ? `${Math.floor(mins / 60)} hr${mins % 60 ? ' ' + (mins % 60) + ' min' : ''}` : mins + ' min') : '0 min';
    gsap.to(total, { v: sum, duration: .8, ease: 'power3.out', onUpdate: () => { A('aTotal').textContent = fmt(Math.round(total.v)); } });
  }
  svcPills.forEach(p => p.addEventListener('click', () => {
    p.classList.toggle('is-on');
    gsap.fromTo(p, { scale: .9 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
    p.closest('.group').classList.toggle('is-bad', false);
    renderServices();
  }));

  const fName = $('#fName'), fPhone = $('#fPhone');
  const phoneLabel = $('span', fPhone.closest('.field'));
  const aName = A('aName');
  fName.addEventListener('input', () => {
    const v = fName.value.trim();
    aName.textContent = v || 'Your name';
    aName.classList.toggle('is-empty', !v);
    fName.closest('.field').classList.toggle('is-bad', false);
  });
  fPhone.addEventListener('input', () => {
    fPhone.value = fPhone.value.replace(/\D/g, '').slice(0, 10);
    fPhone.closest('.field').classList.toggle('is-bad', false);
    phoneLabel.textContent = 'Mobile number';
  });

  const kiss = A('kiss'), thanks = A('aThanks'), btn = A('formBtn');
  let done = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (done) { resetForm(); return; }
    const bad = [];
    if (fName.value.trim().length < 2) bad.push(fName.closest('.field'));
    if (!/^[6-9]\d{9}$/.test(fPhone.value)) { bad.push(fPhone.closest('.field')); phoneLabel.textContent = 'Enter a 10-digit mobile number'; }
    if (!svcPills.some(p => p.classList.contains('is-on'))) bad.push($('#fServices').closest('.group'));
    $$('.is-bad', form).forEach(f => f.classList.toggle('is-bad', false));
    if (bad.length) {
      bad.forEach(f => { void f.offsetWidth; f.classList.add('is-bad'); });
      const first = bad[0].querySelector('input');
      first ? first.focus() : bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    btn.classList.add('is-busy');
    $('span', btn).textContent = 'Saving your chair';
    setTimeout(() => {
      done = true;
      btn.classList.toggle('is-busy', false);
      $('span', btn).textContent = 'Book another appointment';
      write('aNo', 'No. V-' + Math.floor(1000 + Math.random() * 8999));
      gsap.timeline()
        .fromTo(kiss, { opacity: 0, scale: 2.6, rotate: -40 }, { opacity: .9, scale: 1, rotate: -14, duration: .5, ease: 'power4.in' })
        .fromTo('#appt', { y: 0 }, { y: 5, duration: .08, yoyo: true, repeat: 1 }, '-=.02')
        .fromTo(thanks, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8, ease: EXPO });
      if (innerWidth <= 1000) A('appt').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });
  function resetForm() {
    done = false;
    gsap.to([kiss, thanks], { opacity: 0, duration: .4 });
    form.reset();
    svcPills.forEach(p => p.classList.toggle('is-on', false));
    renderServices();
    aName.textContent = 'Your name';
    aName.classList.add('is-empty');
    write('aNo', 'Appointment card');
    $('span', btn).textContent = 'Confirm appointment';
    fName.focus();
  }

  const appt = A('appt');
  if (!isTouch) {
    const rx = gsap.quickTo(appt, 'rotationX', { duration: .6, ease: 'power3' });
    const ry = gsap.quickTo(appt, 'rotationY', { duration: .6, ease: 'power3' });
    gsap.set(appt, { transformPerspective: 1000 });
    appt.addEventListener('mousemove', e => {
      const r = appt.getBoundingClientRect();
      rx((.5 - (e.clientY - r.top) / r.height) * 10);
      ry(((e.clientX - r.left) / r.width - .5) * 10);
    });
    appt.addEventListener('mouseleave', () => { rx(0); ry(0); });
  }
  gsap.from(split($('.book .h2')), { yPercent: 100, opacity: 0, duration: 1.2, stagger: .025, ease: EXPO, scrollTrigger: { trigger: '.book', start: 'top 65%' } });
  gsap.from('.form > *', { y: 40, opacity: 0, duration: 1, stagger: .06, ease: EXPO, scrollTrigger: { trigger: '.form', start: 'top 80%' } });
  gsap.from(appt, { y: 120, rotate: 5, opacity: 0, duration: 1.6, ease: EXPO, scrollTrigger: { trigger: appt, start: 'top 90%' } });

  /* ---------- Footer word ---------- */
  gsap.from('.fw', { yPercent: 40, opacity: 0, duration: 1.6, stagger: .15, ease: EXPO, scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
})();
