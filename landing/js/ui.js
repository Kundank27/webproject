/* KAIRO landing · DOM layer: loader, text reveals, cursor, magnetic buttons, tilt, project captions */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initUI({ lenis, projects, mobile, reduced, fine }) {
  /* ---------- anchor links go through Lenis ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.6 });
  }));

  /* ---------- nav hides while scrolling down ---------- */
  const nav = $('.nav');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-hidden', scroll > 160 && scroll > lastY);
    nav.classList.toggle('is-solid', scroll > 40);
    lastY = scroll;
  });

  /* ---------- split headings into words ---------- */
  const splitWords = el => {
    const walk = (node, into) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.textContent = part;
            w.appendChild(i); into.appendChild(w);
          });
        } else if (n.nodeType === 1) {
          const c = n.cloneNode(false); walk(n, c); into.appendChild(c);
        }
      });
    };
    const frag = document.createElement('div'); walk(el, frag);
    el.innerHTML = frag.innerHTML;
    return $$('.w > span', el);
  };
  $$('[data-split]').forEach(el => {
    const words = splitWords(el);
    if (reduced) return;
    gsap.fromTo(words, { yPercent: 110 }, {
      yPercent: 0, ease: 'none', stagger: .08,
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 50%', scrub: 1 }
    });
  });
  // manifesto: words light up as you scroll
  $$('[data-words]').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: .12 }, {
      opacity: 1, ease: 'none', stagger: .1,
      scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 45%', scrub: 1 }
    });
  });
  if (!reduced) $$('.reveal').forEach(el => gsap.fromTo(el, { y: 70, opacity: 0 }, {
    y: 0, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 68%', scrub: 1 }
  }));

  /* ---------- work: captions, progress, all-projects list ---------- */
  const N = projects.length;
  $('#wTotal').textContent = String(N).padStart(2, '0');
  $('#work').style.setProperty('--n', N);
  $('#allList').innerHTML = projects.map(p => `<a href="${p.url}"><b>${p.name}</b><span>${p.cat}</span></a>`).join('');
  gsap.fromTo('#wBar', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#work', start: 'top top', end: 'bottom bottom', scrub: true } });
  let shown = 0;
  const setProject = i => {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === shown && $('#wName').dataset.set) return;
    shown = i; $('#wName').dataset.set = 1;
    const p = projects[i];
    $('#wNum').textContent = String(i + 1).padStart(2, '0');
    $('#wName').textContent = p.name;
    $('#wCat').textContent = `${p.cat} · ${p.where}`;
    $('#wLink').href = p.url;
    if (!reduced) gsap.fromTo('#wCap > *', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: 'expo.out', overwrite: true });
  };
  // tapping the stage opens the project in focus
  $('#workStage').addEventListener('click', e => { if (!e.target.closest('a')) location.href = projects[shown].url; });

  /* ---------- magnetic buttons + tilting plans (desktop) ---------- */
  if (fine && !reduced) {
    $$('.magnet').forEach(b => {
      const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(c, { rotateY: px * 10, rotateX: -py * 10, duration: .6, ease: 'power3.out' });
        c.style.setProperty('--mx', `${(px + .5) * 100}%`); c.style.setProperty('--my', `${(py + .5) * 100}%`);
      });
      c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .9, ease: 'elastic.out(1, .5)' }));
    });

    /* ---------- cursor ---------- */
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    cur.classList.add('is-on');
    const dx = gsap.quickTo(dot, 'x', { duration: .12 }), dy = gsap.quickTo(dot, 'y', { duration: .12 });
    const rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3.out' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const onStage = e.target.closest('#workStage') && !e.target.closest('a');
      cur.classList.toggle('is-open', !!onStage);
      cur.classList.toggle('is-link', !onStage && !!e.target.closest('a, button'));
    });
  }

  /* ---------- loader ---------- */
  const STATUS = [[0, 'Compiling shaders'], [18, 'Pouring liquid chrome'], [38, `Seeding ${mobile ? '16,000' : '42,000'} particles`], [60, `Loading ${N} projects`], [82, 'Lighting the stage'], [100, 'Ready']];
  const runLoader = (getTex, texReady) => new Promise(resolve => {
    const t0 = performance.now(), MIN = reduced ? 300 : 2600;
    let texOk = false, shownP = 0, lastS = '';
    texReady.then(() => { texOk = true; });
    const tick = () => {
      const time = Math.min((performance.now() - t0) / MIN, 1);
      const real = texOk ? 1 : .2 + getTex() * .75;
      const goal = Math.min(time, real) * 100;
      const now = performance.now(); shownP += (goal - shownP) * Math.min(1, (now - (tick.last || now)) / 120 + .02); tick.last = now;
      if (goal >= 100 && shownP > 99.4) shownP = 100;
      $('#ldNum').textContent = String(Math.round(shownP)).padStart(3, '0');
      $('#ldBar').style.transform = `scaleX(${shownP / 100})`;
      const s = STATUS.filter(([p]) => shownP >= p).pop()[1];
      if (s !== lastS) { lastS = s; $('#ldStatus').textContent = s; if (!reduced) gsap.fromTo('#ldStatus', { yPercent: 100 }, { yPercent: 0, duration: .5, ease: 'expo.out' }); }
      if (shownP >= 100) setTimeout(resolve, 250); else requestAnimationFrame(tick);
    };
    tick();
  });

  const loaderDone = noGl => {
    gsap.to('#loader', { opacity: 0, duration: .8, ease: 'power2.out', onComplete: () => $('#loader').remove() });
    document.body.classList.remove('is-loading');
    if (noGl) lenis.start();
    setProject(0);
    if (reduced) return;
    gsap.timeline({ delay: .25 })
      .from('.nav', { y: -30, opacity: 0, duration: 1, ease: 'expo.out' }, 0)
      .from('.hero__kick', { y: 20, opacity: 0, duration: 1, ease: 'expo.out' }, .1)
      .from('.hero__title .ln > span', { yPercent: 115, rotate: 4, duration: 1.5, stagger: .12, ease: 'expo.out' }, .15)
      .from('.hero__sub', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out' }, .5)
      .from('.hero__cta', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out' }, .62)
      .from('.hero__foot', { opacity: 0, duration: 1.2 }, .9);
    // the hero copy drifts away as you start to scroll
    gsap.to('.hero__in', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });
    gsap.to('.hero__foot', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '10% top', end: '45% top', scrub: true } });
  };

  return { runLoader, loaderDone, setProject };
}
