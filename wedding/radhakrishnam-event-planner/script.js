/* Radhakrishnam Event Planner — "Leela" edition */
(() => {
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const hasGsap = !!window.gsap;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce && hasGsap) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  qa('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && q(id);
    if (!el) return;
    e.preventDefault();
    closeDrawer();
    lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------------- toran (marigold strings) ---------------- */
  const row = q('.toran__row');
  const nStr = Math.max(10, Math.round(innerWidth / 46));
  for (let i = 0; i < nStr; i++) {
    const s = document.createElement('i');
    const h = 60 + ((i * 37) % 5) * 12 + (i % 2 ? 0 : 20);
    s.style.setProperty('--h', h + 'px');
    s.style.setProperty('--c', i % 3 === 0 ? '#ffc21a' : i % 3 === 1 ? '#f28c18' : '#e8501a');
    s.style.setProperty('--d', (-(i % 7) * 0.4) + 's');
    row.appendChild(s);
  }

  /* ---------------- hero slideshow ---------------- */
  const slides = qa('.arch__slides img');
  let si = 0, slideTimer = null;
  const nextSlide = () => {
    const cur = slides[si];
    si = (si + 1) % slides.length;
    const nx = slides[si];
    nx.classList.remove('on'); void nx.offsetWidth; nx.classList.add('on');
    setTimeout(() => cur.classList.remove('on'), 1600);
  };
  const startSlides = () => { if (!reduce && !slideTimer) slideTimer = setInterval(nextSlide, 4800); };

  /* ---------------- loader -> curtains -> hero ---------------- */
  const loader = q('#loader'), curtain = q('#curtain');
  const finishIntro = () => {
    document.body.classList.remove('is-loading');
    loader && loader.remove();
    curtain && curtain.remove();
    lenis && lenis.start();
    startSlides();
    if (hasGsap) ScrollTrigger.refresh();
  };

  if (!hasGsap || reduce) {
    finishIntro();
  } else {
    gsap.set('.arch', { xPercent: -50, yPercent: -50, scale: .82, opacity: 0 });
    gsap.set('.h-big .w, .h-left .eyebrow, .h-note, .hero__hint', { yPercent: 110, opacity: 0 });
    gsap.set('.nav', { yPercent: -120 });
    gsap.set('.toran', { yPercent: -110 });
    const tl = gsap.timeline({ delay: .2, onComplete: finishIntro });
    tl.to('.ld-diya .flame', { scale: 1, duration: .9, ease: 'elastic.out(1, .5)' })
      .to('.ld-diya .glow', { opacity: 1, duration: 1 }, '<')
      .to('.ld-mantra', { opacity: 1, y: -4, duration: .8 }, '-=.6')
      .to('.ld-name', { opacity: 1, letterSpacing: '.5em', duration: 1.2, ease: 'power2.out' }, '-=.5')
      .to('.toran', { yPercent: 0, duration: .9, ease: 'bounce.out' }, '-=.3')
      .to('.ld-diya .glow', { scale: 4, opacity: 0, duration: .8, ease: 'power2.in' }, '+=.15')
      .to(loader, { opacity: 0, duration: .6 }, '-=.35')
      .to('.cur--l', { xPercent: -102, skewX: 4, duration: 1.6, ease: 'power3.inOut' }, '+=.05')
      .to('.cur--r', { xPercent: 102, skewX: -4, duration: 1.6, ease: 'power3.inOut' }, '<')
      .to('.toran', { yPercent: -130, duration: 1, ease: 'power2.in' }, '<.35')
      .to('.arch', { scale: 1, opacity: 1, duration: 1.6, ease: 'expo.out' }, '<.2')
      .to('.h-left .eyebrow, .h-big .w, .h-note, .hero__hint', { yPercent: 0, opacity: 1, duration: 1.1, stagger: .08, ease: 'expo.out' }, '<.3')
      .to('.nav', { yPercent: 0, duration: 1, ease: 'expo.out' }, '<.4');
  }

  /* ---------------- falling petals in hero ---------------- */
  (function petals() {
    const cv = q('#petals'); if (!cv || reduce) return;
    const cx = cv.getContext('2d');
    let W, H, dpr, run = true;
    const cols = ['#f28c18', '#ffc21a', '#e8501a', '#d6246e', '#f7a1c4'];
    const P = [];
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const n = innerWidth < 700 ? 22 : 40;
    for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H - H, s: 5 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .05, vy: .5 + Math.random() * 1.1, sw: Math.random() * 6, c: cols[i % cols.length] });
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) loop(); }).observe(cv);
    function loop() {
      if (!run) return;
      cx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.vy; p.sw += .02; p.x += Math.sin(p.sw) * .6; p.r += p.vr;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.abs(Math.sin(p.sw * 1.3)) * .6 + .4);
        cx.fillStyle = p.c; cx.globalAlpha = .85;
        cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .55, 0, 0, Math.PI * 2); cx.fill();
        cx.restore();
      }
      requestAnimationFrame(loop);
    }
    loop();
  })();

  /* ---------------- cursor + diya sparks ---------------- */
  (function sparks() {
    if (touch || reduce) return;
    const cv = q('#sparks'), cx = cv.getContext('2d'), dot = q('.cursor');
    let W, H; const S = [];
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener('resize', size);
    let lx = 0, ly = 0;
    addEventListener('mousemove', e => {
      dot.style.opacity = 1;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const d = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (d > 6) { for (let i = 0; i < 2; i++) S.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .2) * 1.2, l: 1, s: 1 + Math.random() * 2.2 }); lx = e.clientX; ly = e.clientY; }
    });
    document.addEventListener('mouseover', e => dot.classList.toggle('big', !!e.target.closest('a, button, .env, .jw, .svc')));
    (function loop() {
      cx.clearRect(0, 0, W, H);
      for (let i = S.length - 1; i >= 0; i--) {
        const p = S[i]; p.x += p.vx; p.y += p.vy; p.vy += .03; p.l -= .022;
        if (p.l <= 0) { S.splice(i, 1); continue; }
        cx.globalAlpha = p.l; cx.fillStyle = p.l > .6 ? '#fff2c4' : '#ffae3c';
        cx.beginPath(); cx.arc(p.x, p.y, p.s * p.l + .4, 0, 6.283); cx.fill();
      }
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------------- nav + drawer ---------------- */
  const nav = q('#nav'), menu = q('.nav__menu'), drawer = q('#drawer');
  function closeDrawer() { drawer.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
  menu.addEventListener('click', () => {
    const o = !drawer.classList.contains('open');
    drawer.classList.toggle('open', o); menu.setAttribute('aria-expanded', o);
    lenis && (o ? lenis.stop() : lenis.start());
  });
  let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('solid', y > 60);
    nav.classList.toggle('hide', y > 700 && y > lastY + 2 && !drawer.classList.contains('open'));
    if (y < lastY - 2) nav.classList.remove('hide');
    lastY = y;
  };
  lenis ? lenis.on('scroll', e => onScroll(e.scroll)) : addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------------- marquee band ---------------- */
  const flower = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#f28c18">' +
    Array.from({ length: 10 }, (_, i) => `<ellipse cx="20" cy="9" rx="5" ry="9" transform="rotate(${i * 36} 20 20)"/>`).join('') +
    '</g><circle cx="20" cy="20" r="6" fill="#ffc21a"/></svg>';
  const words = ['Haldi', 'Mehendi', 'Sangeet', 'Baraat', 'Phere', 'Vidaai', 'Reception'];
  qa('.band__t').forEach((t, k) => {
    const set = (k ? [...words].reverse() : words).map(w => `<span>${w}</span>${flower}`).join('');
    t.innerHTML = set + set + set + set;
  });

  if (!hasGsap) return;

  /* ---------------- hero: jharokha opens to full screen ---------------- */
  const arch = q('#arch');
  const archR = () => arch.offsetWidth / 2;
  const heroTl = gsap.timeline({
    scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=130%', scrub: 1, pin: true, invalidateOnRefresh: true }
  });
  heroTl
    .fromTo(arch, { borderRadius: () => `${archR()}px ${archR()}px 0px 0px` }, { width: () => innerWidth, height: () => innerHeight, top: '50%', borderRadius: '0px 0px 0px 0px', ease: 'power2.inOut', duration: 1 }, 0)
    .to('.h-left', { xPercent: -130, opacity: 0, ease: 'power2.in', duration: .6 }, 0)
    .to('.h-right', { xPercent: 130, opacity: 0, ease: 'power2.in', duration: .6 }, 0)
    .to('.hero__hint', { opacity: 0, duration: .2 }, 0)
    .to('.hero__wall', { scale: 1.3, opacity: 0, duration: 1 }, 0)
    .to('.arch__shade', { background: 'linear-gradient(180deg, rgba(10,15,20,.35), rgba(10,15,20,.2) 45%, rgba(10,15,20,.88))', duration: 1 }, 0)
    .fromTo('.arch__inner', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, .7);

  /* ---------------- marquee movement (speeds up with scroll) ---------------- */
  const bands = qa('.band__t').map(t => {
    const dir = +t.dataset.dir;
    return gsap.fromTo(t, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 40, ease: 'none', repeat: -1 });
  });
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: s => { const v = Math.min(Math.abs(s.getVelocity()) / 300, 6); bands.forEach(b => gsap.to(b, { timeScale: 1 + v, duration: .3, overwrite: true, onComplete: () => gsap.to(b, { timeScale: 1, duration: 1 }) })); }
  });

  /* ---------------- story: words light up, parallax photos, counters ---------------- */
  const big = q('#storyBig');
  big.innerHTML = big.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
  const wds = qa('.wd', big);
  ScrollTrigger.create({
    trigger: big, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: s => { const n = Math.round(s.progress * wds.length); wds.forEach((w, i) => w.classList.toggle('lit', i < n)); }
  });
  qa('[data-speed]').forEach(el => {
    gsap.to(el, { yPercent: () => +el.dataset.speed * 100, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  qa('.ph img').forEach(img => gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
  qa('[data-count]').forEach(el => {
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => el.textContent = o.v.toFixed(dec) + (dec ? '★' : to > 100 ? '+' : '') }) });
  });

  /* ---------------- rasm yatra: horizontal scroll, colour per ritual ---------------- */
  const yatra = q('.yatra'), track = q('.yatra__track'), rasms = qa('.rasm'), barI = q('.yatra__bar i');
  const dist = () => track.scrollWidth - innerWidth;
  let curR = 0;
  const yTween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: yatra, pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true,
      onUpdate: s => {
        barI.style.transform = `scaleX(${s.progress})`;
        const i = Math.round(s.progress * (rasms.length - 1));
        if (i !== curR) { curR = i; gsap.to(yatra, { backgroundColor: rasms[i].dataset.bg, color: rasms[i].dataset.ink, duration: .7, overwrite: true }); }
      }
    }
  });
  rasms.forEach(r => {
    const st = { trigger: r, containerAnimation: yTween, start: 'left right', end: 'right left', scrub: true };
    gsap.fromTo(qa('.rp img', r), { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: st });
    gsap.fromTo(q('.rasm__hi', r), { xPercent: 30 }, { xPercent: -30, ease: 'none', scrollTrigger: { ...st } });
    gsap.from(q('.rp--sm', r), { yPercent: 40, rotate: 8, ease: 'none', scrollTrigger: { trigger: r, containerAnimation: yTween, start: 'left 90%', end: 'left 20%', scrub: true } });
    gsap.from(qa('.rasm__txt > *', r), { y: 50, opacity: 0, stagger: .08, ease: 'none', scrollTrigger: { trigger: r, containerAnimation: yTween, start: 'left 75%', end: 'left 25%', scrub: true } });
  });

  /* ---------------- rangoli: draws itself while pinned ---------------- */
  (function rangoli() {
    const svg = q('#rangoliSvg'), NS = 'http://www.w3.org/2000/svg';
    const layers = [];
    const el = (tag, attrs, fill) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      e.setAttribute('class', 'rg'); e.setAttribute('pathLength', '1');
      e.style.strokeDasharray = 1; e.style.strokeDashoffset = 1;
      if (fill) { e.style.fill = fill; e.style.fillOpacity = 0; }
      return e;
    };
    const petal = (r1, r2, w) => { const k = (r2 - r1) * .28; return `M0,${-r1} C${w},${-r1 - k} ${w},${-r2 + k} 0,${-r2} C${-w},${-r2 + k} ${-w},${-r1 - k} 0,${-r1}Z`; };
    const ring = (n, make, off = 0) => { const g = document.createElementNS(NS, 'g'); for (let i = 0; i < n; i++) { const e = make(); e.setAttribute('transform', `rotate(${off + i * 360 / n})`); g.appendChild(e); } svg.appendChild(g); layers.push(qa('.rg', g)); };
    const single = e => { svg.appendChild(e); layers.push([e]); };
    single(el('circle', { r: 20 }, '#d6246e'));
    ring(8, () => el('path', { d: petal(24, 96, 30) }, '#f28c18'));
    ring(8, () => el('path', { d: petal(40, 82, 15) }, '#ffc21a'), 22.5);
    single(el('circle', { r: 110 }));
    ring(16, () => el('path', { d: petal(114, 176, 22) }, '#1b7a7a'));
    ring(16, () => el('path', { d: petal(132, 162, 8) }, '#f3d08a'), 11.25);
    single(el('circle', { r: 190 }));
    ring(32, () => el('circle', { cx: 0, cy: -206, r: 4.5 }, '#f28c18'));
    ring(24, () => el('path', { d: petal(218, 262, 13) }, '#d6246e'), 7.5);
    const sc = []; const N = 48, R = 272;
    for (let i = 0; i < N; i++) { const a1 = i / N * Math.PI * 2, a2 = (i + 1) / N * Math.PI * 2; sc.push(`${i ? '' : `M${R * Math.sin(a1)},${-R * Math.cos(a1)}`} A18,18 0 0 1 ${R * Math.sin(a2)},${-R * Math.cos(a2)}`); }
    single(el('path', { d: sc.join(' ') }));
    ring(48, () => el('circle', { cx: 0, cy: -290, r: 2.5 }, '#ffc21a'), 3.75);

    const steps = qa('.steps li');
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.rangoli', start: 'top top', end: '+=170%', scrub: 1, pin: '.rangoli__pin',
        onUpdate: s => steps.forEach((li, i) => li.classList.toggle('on', s.progress > i * .22 + .05))
      }
    });
    layers.forEach((L, i) => tl.to(L, { strokeDashoffset: 0, duration: 1, stagger: .4 / L.length, ease: 'none' }, i * .55));
    tl.to(layers.flat().filter(e => e.style.fill), { fillOpacity: .9, duration: 1.4, stagger: { each: .004, from: 'center' } }, '-=1.2');
    tl.to(svg, { rotate: 30, duration: tl.duration(), ease: 'none' }, 0);
  })();

  /* ---------------- services: 3D tilt / light on touch ---------------- */
  qa('.svc').forEach(c => {
    if (touch) { ScrollTrigger.create({ trigger: c, start: 'top 70%', end: 'bottom 30%', toggleClass: 'lit' }); return; }
    c.addEventListener('mousemove', e => { const b = c.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; c.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`; });
    c.addEventListener('mouseleave', () => c.style.transform = '');
  });
  gsap.from('.svc', { y: 90, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.svc-grid', start: 'top 80%' } });

  /* ---------------- gallery: columns drift, lightbox ---------------- */
  qa('.jcol').forEach(c => gsap.to(c, { y: () => +c.dataset.speed * innerHeight * 1.6, ease: 'none', scrollTrigger: { trigger: '.jwall', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));
  const lb = q('#lightbox'), lbImg = q('img', lb);
  qa('.jw').forEach(b => b.addEventListener('click', () => { const i = q('img', b); lbImg.src = i.src; lbImg.alt = i.alt; lb.hidden = false; lenis && lenis.stop(); }));
  const closeLb = () => { lb.hidden = true; lenis && lenis.start(); };
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------------- envelopes ---------------- */
  qa('.env').forEach(env => {
    env.addEventListener('click', () => env.classList.toggle('open'));
    if (touch) ScrollTrigger.create({ trigger: env, start: 'top 65%', onEnter: () => env.classList.add('open') });
  });
  gsap.from('.env', { y: 120, rotate: (i) => [-6, 0, 6][i], opacity: 0, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.envs', start: 'top 85%' } });

  /* ---------------- letters stack ---------------- */
  (function letters() {
    const cards = qa('.letter'), n = cards.length, cnt = q('#lCount');
    let cur = 0, busy = false, timer;
    const lay = () => cards.forEach((c, i) => {
      const k = (i - cur + n) % n;
      c.style.zIndex = n - k;
      c.style.opacity = k > 3 ? 0 : 1;
      c.style.transform = `translate(${k * 16}px, ${-k * 14}px) rotate(${k * 2.5 - (k ? 0 : 1.5)}deg) scale(${1 - k * .045})`;
    });
    const go = d => {
      if (busy) return; busy = true;
      const out = cards[cur];
      if (d > 0) { out.style.transform = 'translate(115%, -12%) rotate(16deg)'; out.style.opacity = 0; }
      setTimeout(() => { cur = (cur + d + n) % n; lay(); cnt.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'); busy = false; }, d > 0 ? 420 : 0);
    };
    const auto = () => { clearInterval(timer); timer = setInterval(() => go(1), 5200); };
    q('#lNext').addEventListener('click', () => { go(1); auto(); });
    q('#lPrev').addEventListener('click', () => { go(-1); auto(); });
    const st = q('#stack'); let sx = null;
    st.addEventListener('pointerdown', e => sx = e.clientX);
    st.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { go(e.clientX < sx ? 1 : -1); auto(); } sx = null; });
    lay(); auto();
  })();

  /* ---------------- muhurat ---------------- */
  qa('#dates button').forEach(b => b.addEventListener('click', () => { qa('#dates button').forEach(x => x.classList.remove('pick')); b.classList.add('pick'); }));
  gsap.fromTo('.muhurat__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.muhurat', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('#dates button', { y: 60, opacity: 0, stagger: .06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#dates', start: 'top 85%' } });

  /* ---------------- headings rise in ---------------- */
  qa('.sec-head, .letters__copy, .muhurat__in > h2, .muhurat__in > p, .foot__top').forEach(h => gsap.from(h, { y: 70, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } }));

  /* ---------------- photo credits ---------------- */
  fetch('assets/img/credits.json').then(r => r.json()).then(c => {
    const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    q('#credits').innerHTML = 'Decor photos: the Radhakrishnam team\'s own work. Other photos from Wikimedia Commons: ' +
      Object.values(c).map(x => `<a href="${esc(x.page)}" target="_blank" rel="noopener">${esc(x.title.replace(/\.(jpe?g|png)$/i, ''))}</a> by ${esc(x.artist)} (${esc(x.license)})`).join('; ') + '.';
  }).catch(() => {});

  addEventListener('load', () => ScrollTrigger.refresh());
})();
