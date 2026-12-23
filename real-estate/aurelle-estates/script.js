/* =====================================================
   AURELLE ESTATES: motion layer
   GSAP + ScrollTrigger + Lenis (all loaded from CDN)
   ===================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const loader = $('#loader');

  // Without GSAP (e.g. offline) the page still shows, just without motion.
  if (!window.gsap || !window.ScrollTrigger) {
    loader.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const isTouch = matchMedia('(hover: none)').matches;
  const EXPO = 'expo.out';
  const IO = 'power4.inOut';

  document.body.classList.add('is-loading');
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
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

  /* ---------- Cursor ---------- */
  const cursor = $('#cursor');
  if (!isTouch) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .45, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .45, ease: 'power3' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('[data-cursor="view"]').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    $$('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
  }

  /* ---------- Magnetic elements ---------- */
  if (!isTouch) {
    $$('[data-magnetic]').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .35);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Nav: hide on scroll down, show on scroll up ---------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 60);
      nav.classList.toggle('is-hidden', y > lastY && y > 400);
      lastY = y;
    }
  });

  // Nav text turns dark while it sits over an ivory section
  $$('.light').forEach(sec => ScrollTrigger.create({
    trigger: sec, start: 'top 50px', end: 'bottom 50px',
    toggleClass: { targets: nav, className: 'on-light' }
  }));

  /* ---------- Helpers: split into words ---------- */
  const splitWords = (el, goldWords = []) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(w => {
      const clean = w.replace(/[.,]/g, '');
      return `<span class="word${goldWords.includes(clean) ? ' gold' : ''}">${w}</span>`;
    }).join(' ');
    return $$('.word', el);
  };

  /* =====================================================
     1. PAGE LOAD: cinematic intro
     ===================================================== */
  const heroImg = $('.hero__media img');
  const heroLines = $$('.hero__title .line > span');

  gsap.set('.loader__word span', { yPercent: 110 });
  gsap.set('.loader__word', { visibility: 'visible' });
  gsap.set(heroLines, { yPercent: 115, rotate: 3 });
  gsap.set(heroImg, { scale: 1.45 });
  gsap.set('.hero__media', { clipPath: 'inset(18% 22% 18% 22%)' });
  gsap.set(['.hero__sub', '.hero__btns', '.hero__meta', '.scroll-ind'], { autoAlpha: 0, y: 30 });
  gsap.set('.hero__kicker', { autoAlpha: 0 });
  gsap.set('.rule', { scaleX: 0 });
  gsap.set(nav, { yPercent: -120 });

  const counter = { v: 0 };
  const intro = gsap.timeline({ defaults: { ease: EXPO } });
  intro
    .to('.loader__word span', { yPercent: 0, duration: 1.2, stagger: .06 })
    .to('.loader__line i', { scaleX: 1, duration: 2.2, ease: 'power2.inOut' }, .2)
    .to(counter, {
      v: 100, duration: 2.2, ease: 'power2.inOut',
      onUpdate: () => { $('#loadNum').textContent = String(Math.round(counter.v)).padStart(3, '0'); }
    }, .2)
    .to('.loader__word span', { yPercent: -110, duration: .9, stagger: .04, ease: 'power3.in' }, 2.5)
    .to(['.loader__top', '.loader__bottom', '.loader__line'], { autoAlpha: 0, duration: .5 }, 2.5)
    .to(loader, { yPercent: -100, duration: 1.3, ease: IO }, 3.1)
    .to('.hero__media', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: IO }, 3.15)
    .to(heroImg, { scale: 1.08, duration: 2.6, ease: 'power3.out' }, 3.15)
    .to(nav, { yPercent: 0, duration: 1.2 }, 4.1)
    .to('.hero__kicker', { autoAlpha: 1, duration: 1 }, 4)
    .to('.rule', { scaleX: 1, duration: 1.4 }, 4)
    .to(heroLines, { yPercent: 0, rotate: 0, duration: 1.6, stagger: .12 }, 4)
    .to(['.hero__sub', '.hero__btns', '.hero__meta', '.scroll-ind'], { autoAlpha: 1, y: 0, duration: 1.4, stagger: .1 }, 4.4)
    .add(() => {
      loader.remove();
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      ScrollTrigger.refresh();
    }, 4.3);

  /* Hero parallax on scroll */
  gsap.to(heroImg, {
    yPercent: 18, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero__inner', {
    y: -120, autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '25% top', end: '85% top', scrub: true }
  });

  /* =====================================================
     2. GENERIC SCROLL REVEALS
     ===================================================== */
  // Masked line reveals (skip the ones handled by their own timelines)
  $$('[data-lines]').forEach(el => {
    gsap.from($$('.line > span', el), {
      yPercent: 115, rotate: 2.5, duration: 1.5, ease: EXPO, stagger: .1,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  // Soft fades
  $$('[data-fade]').forEach(el => {
    gsap.from(el, {
      autoAlpha: 0, y: 40, duration: 1.4, ease: EXPO,
      scrollTrigger: { trigger: el, start: 'top 90%' }
    });
  });

  // Word-by-word scrubbed reading
  $$('[data-words]').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: .14 }, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  });

  // Image clip-path reveals plus inner image scale
  $$('.clip-reveal').forEach(box => {
    const img = $('img', box);
    const hasParallax = img.hasAttribute('data-parallax-img');
    gsap.fromTo(box,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: IO, scrollTrigger: { trigger: box, start: 'top 88%' } });
    gsap.fromTo(img,
      { scale: 1.45 },
      { scale: hasParallax ? 1.15 : 1, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: box, start: 'top 88%' } });
    if (hasParallax) {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  });

  // Speed-based layered parallax
  $$('[data-speed]').forEach(el => {
    gsap.to(el, {
      yPercent: parseFloat(el.dataset.speed), ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* Intro pill image: grows in */
  gsap.from('.pill-img', {
    width: 0, duration: 1.6, ease: IO, delay: .3,
    scrollTrigger: { trigger: '.intro__title', start: 'top 80%' }
  });

  /* =====================================================
     4. ARCHITECTURE: pinned scroll-scaling frame
     ===================================================== */
  const archLines = $$('.arch__title .line > span');
  gsap.set(archLines, { yPercent: 115 });
  gsap.set('.arch__title .label', { autoAlpha: 0 });
  const archTl = gsap.timeline({
    scrollTrigger: { trigger: '.arch__pin', start: 'top top', end: '+=160%', pin: true, scrub: 1, anticipatePin: 1 }
  });
  archTl
    .fromTo('.arch__frame', { clipPath: 'inset(24% 30% 24% 30% round 18px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
    .fromTo('.arch__frame img', { scale: 1.6 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .to('.arch__title .label', { autoAlpha: 1, duration: .2 }, .6)
    .to(archLines, { yPercent: 0, stagger: .1, duration: .5, ease: 'power3.out' }, .6)
    .to({}, { duration: .3 });

  /* =====================================================
     6. PHILOSOPHY: background shifts ivory to charcoal, words light up
     ===================================================== */
  const philo = $('.philo');
  gsap.to(philo, {
    backgroundColor: '#141312', color: '#f3efe8', ease: 'none',
    scrollTrigger: { trigger: philo, start: 'top 70%', end: 'top 10%', scrub: true }
  });
  const philoWords = splitWords($('#philoText'), ['Experience', 'Possession']);
  gsap.to(philoWords, {
    opacity: 1, stagger: .15, ease: 'none',
    scrollTrigger: { trigger: '#philoText', start: 'top 75%', end: 'bottom 40%', scrub: true }
  });

  /* =====================================================
     7. STATS: counters plus drawing lines
     ===================================================== */
  $$('.stat').forEach((stat, i) => {
    const b = $('b', stat);
    const to = +b.dataset.count;
    const obj = { v: 0 };
    gsap.timeline({ scrollTrigger: { trigger: stat, start: 'top 85%' }, delay: i * .12 })
      .to(stat, { '--sx': 1, duration: 1.6, ease: IO })
      .from(stat.children, { y: 40, autoAlpha: 0, duration: 1.2, ease: EXPO, stagger: .08 }, .1)
      .to(obj, { v: to, duration: 2.4, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(obj.v); } }, .1);
  });

  /* =====================================================
     8. CLOSING: image expands as you arrive
     ===================================================== */
  gsap.fromTo('.closing__media',
    { clipPath: 'inset(14% 18% 14% 18% round 24px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: '.closing', start: 'top 90%', end: 'top 5%', scrub: true } });
  gsap.fromTo('.closing__media img', { scale: 1.35, yPercent: -6 }, {
    scale: 1, yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  /* =====================================================
     9. FOOTER: giant wordmark rises
     ===================================================== */
  gsap.from('.footer__brand', {
    yPercent: 60, autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: '.footer__brand', start: 'top bottom', end: 'bottom bottom', scrub: true }
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
