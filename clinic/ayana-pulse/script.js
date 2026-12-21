/* =========================================================
   AYANA · Multispeciality Clinic · interactions
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  const isTouch = matchMedia('(hover: none)').matches;

  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);
  else document.body.classList.add('no-gsap');

  /* one heartbeat (PQRST) as a sum of gaussians, phase 0..1 → amplitude */
  const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const ecg = p => 0.12 * g(p, .18, .025) - 0.14 * g(p, .285, .008) + 1 * g(p, .31, .011) - 0.3 * g(p, .335, .01) + 0.28 * g(p, .52, .045);

  /* seeded random so the body cloud is identical every visit */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function fit(canvas) {
    const r = canvas.getBoundingClientRect();
    const d = DPR();
    canvas.width = Math.max(1, Math.round(r.width * d));
    canvas.height = Math.max(1, Math.round(r.height * d));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  /* visibility flags so canvases only draw while on screen */
  const visible = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => visible.set(e.target, e.isIntersecting)), { rootMargin: '100px' });
  const watch = el => { visible.set(el, false); io.observe(el); };
  const isOn = el => visible.get(el);

  /* =========================================================
     DATA
     ========================================================= */
  const SPECS = [
    { name: 'Neurology', img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1100&q=75&auto=format&fit=crop', desc: 'Migraines, epilepsy, stroke recovery and a memory clinic for parents who keep forgetting their keys.', tags: ['EEG', 'NCV', 'Stroke rehab', 'Memory clinic'], doc: 'Dr. Vikram Sethi', c: [0, .86, 0], zoom: 2.2, rot: -.55 },
    { name: 'Eye care', img: 'https://images.unsplash.com/photo-1494869042583-f6c911f04b4c?w=1100&q=75&auto=format&fit=crop', desc: 'Cataract and LASIK consults, retina checks for diabetics and a kids\' vision corner that feels like a game.', tags: ['Retina', 'Cataract', 'LASIK consult', 'Paediatric'], doc: 'Dr. Sana Mirza', c: [0, .835, .1], zoom: 3, rot: 0 },
    { name: 'Dental', img: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=1100&q=75&auto=format&fit=crop', desc: 'Painless root canals, clear aligners, implants and smile design in a dental wing with its own sterilisation room.', tags: ['RCT', 'Aligners', 'Implants', 'Smile design'], doc: 'Dr. Neel Joshi', c: [0, .755, .09], zoom: 3, rot: .3 },
    { name: 'Cardiology', img: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1100&q=75&auto=format&fit=crop', desc: 'ECG, 2D-Echo and TMT on the same floor, plus a heart-failure clinic that follows up with you every month.', tags: ['ECG', '2D-Echo', 'TMT', 'Holter'], doc: 'Dr. Ananya Kulkarni', c: [.03, .44, .035], zoom: 1.45, rot: .4 },
    { name: 'Gastroenterology', img: 'https://images.unsplash.com/photo-1584362917165-526a968579e8?w=1100&q=75&auto=format&fit=crop', desc: 'Acidity, IBS, fatty liver and endoscopy done in day-care. You go home the same afternoon.', tags: ['Endoscopy', 'Liver care', 'IBS', 'Nutrition'], doc: 'Dr. Kabir Rao', c: [-.02, .25, .04], zoom: 1.4, rot: -.35 },
    { name: 'Orthopaedics', img: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1100&q=75&auto=format&fit=crop', desc: 'Knee and joint replacements, spine care and sports injuries, with a physio studio down the corridor.', tags: ['Knee', 'Spine', 'Sports injury', 'Physio'], doc: 'Dr. Rohan Deshpande', c: [.1, -.45, .015], zoom: 1.4, rot: .7 },
    { name: 'Dermatology', img: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1100&q=75&auto=format&fit=crop', desc: 'Acne, hair loss, pigmentation and laser. Skin is your largest organ, so we look after all of it.', tags: ['Acne', 'Hair loss', 'Laser', 'Pigmentation'], doc: 'Dr. Meera Iyer', c: [0, .1, 0], zoom: 1, rot: 0 }
  ];

  /* =========================================================
     LOADER · ECG draws, screen collapses into a flatline
     ========================================================= */
  const loader = $('#loader');
  const flat = $('.flatline');

  function buildEcgPath() {
    const amps = [80, 100, 120, 210];
    let d = '';
    for (let x = 0; x <= 1200; x += 3) {
      const i = Math.min(3, Math.floor(x / 300));
      const y = 165 - amps[i] * ecg((x % 300) / 300);
      d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
    }
    return d;
  }

  function startSite() {
    document.body.classList.remove('is-loading');
    loader && loader.remove();
    flat && flat.remove();
    heroIntro();
  }

  function runLoader() {
    if (!loader) return startSite();
    const d = buildEcgPath();
    const line = $('.ld-ecg__line'), ghost = $('.ld-ecg__ghost'), dot = $('.ld-dot'), bpm = $('#ldBpm');
    line.setAttribute('d', d); ghost.setAttribute('d', d);
    if (!HAS_GSAP || REDUCED) { setTimeout(startSite, REDUCED ? 200 : 900); return; }

    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    const st = { p: 0 };
    const place = () => {
      const pt = line.getPointAtLength(len * st.p);
      dot.style.transform = `translate(${pt.x / 1200 * innerWidth}px, ${innerHeight / 2 - 150 + pt.y}px)`;
      line.style.strokeDashoffset = len * (1 - st.p);
      bpm.textContent = String(Math.round(st.p * 72 + (st.p > .2 ? Math.sin(st.p * 40) * 2 : 0))).padStart(2, '0');
    };
    gsap.set('.hx', { opacity: 0, y: 26 });
    gsap.set('.scan__frame', { clipPath: 'inset(49.5% 0% 49.5% 0% round 28px)' });

    gsap.timeline({ onComplete: startSite })
      .to(st, { p: 1, duration: 2.4, ease: 'none', onUpdate: place })
      .to('.ld-name', { opacity: 1, duration: .8, ease: 'power2.out' }, .5)
      .fromTo(loader, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(50% 0% 50% 0%)', duration: .55, ease: 'power3.in' }, '+=.15')
      .set(flat, { scaleX: 1 }, '-=.08')
      .to(flat, { scaleX: 0, duration: .55, ease: 'power3.inOut' })
      .to(flat, { opacity: 0, duration: .2 }, '-=.15');
  }

  /* =========================================================
     HERO
     ========================================================= */
  let heroStarted = false;
  function heroIntro() {
    if (heroStarted) return;
    heroStarted = true;
    $$('.count').forEach(el => {
      const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
      if (!HAS_GSAP) { el.textContent = to.toFixed(dec); return; }
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 2, delay: .6, ease: 'power3.out', onUpdate: () => el.textContent = o.v.toFixed(dec) });
    });
    if (!HAS_GSAP) { $('.hero__title em').style.setProperty('--u', 1); return; }
    gsap.timeline()
      .from('.hero__title .ln > span', { yPercent: 115, duration: 1.2, stagger: .1, ease: 'expo.out' })
      .fromTo('.scan__frame', { clipPath: 'inset(49.5% 0% 49.5% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
      .to('.hx', { opacity: 1, y: 0, duration: 1, stagger: .09, ease: 'expo.out' }, .25)
      .from('.hchip', { opacity: 0, scale: .85, duration: 1, stagger: .14, ease: 'expo.out', clearProps: 'opacity,scale' }, .9)
      .fromTo('.hero__title em', { '--u': 0 }, { '--u': 1, duration: .8, ease: 'power3.inOut' }, .9)
      .from('.nav', { top: -90, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'top,opacity' }, .2);
  }

  /* ---- hero photo: gentle 3D tilt, glass chips float at different depths ---- */
  const scanWrap = $('.hero__scan'), scanFrame = $('.scan__frame'), scanImg = $('.scan__base');
  const chips = $$('.hchip').map(el => ({ el, d: parseFloat(el.dataset.d) || 1 }));
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (scanWrap) {
    watch(scanWrap);
    const hero = $('.hero');
    if (FINE && hero) {
      hero.addEventListener('pointermove', e => {
        const r = scanWrap.getBoundingClientRect();
        tilt.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * .9), -1, 1);
        tilt.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * .9), -1, 1);
        tilt.active = true;
      });
      hero.addEventListener('pointerleave', () => tilt.active = false);
    }
  }
  function drawScan(t) {
    if (!scanWrap || !isOn(scanWrap)) return;
    if (!tilt.active) { tilt.tx = Math.sin(t * .45) * .35; tilt.ty = Math.sin(t * .6 + 1) * .25; }
    tilt.x = lerp(tilt.x, tilt.tx, .06); tilt.y = lerp(tilt.y, tilt.ty, .06);
    scanFrame.style.transform = `rotateY(${(tilt.x * 6).toFixed(2)}deg) rotateX(${(-tilt.y * 5).toFixed(2)}deg)`;
    scanImg.style.transform = `translate(${(-tilt.x * 10).toFixed(1)}px, ${(-tilt.y * 8).toFixed(1)}px)`;
    scanFrame.style.setProperty('--sx', (50 + tilt.x * 40).toFixed(1) + '%');
    scanFrame.style.setProperty('--sy', (20 + tilt.y * 30).toFixed(1) + '%');
    chips.forEach((c, i) => {
      const bob = Math.sin(t * 1.1 + i * 1.7) * 5;
      c.el.style.transform = `translate(${(tilt.x * 16 * c.d).toFixed(1)}px, ${(tilt.y * 12 * c.d + bob).toFixed(1)}px)`;
    });
  }

  /* ---- mini ECG monitor in the vitals strip ---- */
  const mini = $('#miniEcg'), hrNum = $('#hrNum');
  let miniC = null, miniBuf = [], miniHead = 0, miniPh = 0, lastBeat = 0;
  if (mini) {
    watch(mini);
    const setup = () => { miniC = fit(mini); miniBuf = new Array(Math.ceil(miniC.w)).fill(null); miniHead = 0; };
    setup(); addEventListener('resize', setup);
  }
  function drawMini(dt) {
    if (!miniC || !isOn(mini)) return;
    const { ctx, w, h } = miniC;
    const speed = 70, per = 60 / 72;
    let steps = Math.max(1, Math.round(speed * dt));
    while (steps--) {
      miniPh += 1 / (speed * per);
      if (miniPh >= 1) { miniPh -= 1; if (hrNum) hrNum.textContent = 70 + Math.floor(Math.random() * 6); }
      miniBuf[miniHead] = h * .72 - ecg(miniPh) * h * .62;
      miniHead = (miniHead + 1) % miniBuf.length;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#3BF0D6'; ctx.shadowColor = 'rgba(59,240,214,.8)'; ctx.shadowBlur = 6;
    ctx.beginPath();
    let pen = false;
    for (let x = 0; x < miniBuf.length; x++) {
      const gap = (x - miniHead + miniBuf.length) % miniBuf.length;
      const y = miniBuf[x];
      if (y == null || gap < 14) { pen = false; continue; }
      pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true;
    }
    ctx.stroke();
    const hy = miniBuf[(miniHead - 1 + miniBuf.length) % miniBuf.length];
    if (hy != null) { ctx.shadowBlur = 12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(miniHead - 1, hy, 2.4, 0, 7); ctx.fill(); }
    ctx.shadowBlur = 0;
  }

  /* =========================================================
     SPECIALITIES · expanding photo panels
     ========================================================= */
  const panels = $('#specPanels');
  if (panels) {
    panels.innerHTML = SPECS.map((sp, i) => `
      <article class="sp${i === 3 ? ' is-on' : ''}" tabindex="0" aria-label="${sp.name}">
        <img class="sp__img" src="${sp.img}" alt="${sp.name} at Ayana" loading="lazy" />
        <span class="sp__no">${String(i + 1).padStart(2, '0')}</span>
        <span class="sp__name">${sp.name}</span>
        <div class="sp__body">
          <div>
            <h3>${sp.name}</h3>
            <p>${sp.desc}</p>
            <ul class="sp__tags">${sp.tags.map(t => `<li>${t}</li>`).join('')}</ul>
          </div>
          <div class="sp__doc">
            <small>Lead consultant</small>
            <b>${sp.doc}</b>
            <a class="sp__book" href="#book" data-spec="${i}">Book a visit <span>→</span></a>
          </div>
        </div>
      </article>`).join('');
    const items = $$('.sp', panels);
    const open = i => items.forEach((el, k) => el.classList.toggle('is-on', k === i));
    items.forEach((el, i) => {
      el.addEventListener('click', () => open(i));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
      if (FINE) {
        let hov;
        el.addEventListener('mouseenter', () => { hov = setTimeout(() => open(i), 140); });
        el.addEventListener('mouseleave', () => clearTimeout(hov));
      }
    });
  }

  /* =========================================================
     VISIT · DNA helix + steps
     ========================================================= */
  const helix = $('#helix'), visitSec = $('#visit'), steps = $$('.step');
  let helixC = null, activeStep = 0, stepGlow = [1, 0, 0, 0];
  if (helix) {
    watch(visitSec);
    const setup = () => { helixC = fit(helix); };
    setup(); addEventListener('resize', setup);
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { activeStep = +e.target.dataset.step; steps.forEach(s => s.classList.toggle('is-on', s === e.target)); }
    }), { rootMargin: '-42% 0px -42% 0px' });
    steps.forEach(s => sio.observe(s));
    steps[0].classList.add('is-on');
  }
  function drawHelix(t) {
    if (!helixC || !isOn(visitSec)) return;
    const { ctx, w, h } = helixC;
    const vertical = h >= w;
    const L = vertical ? h : w, S = vertical ? w : h;
    const r = visitSec.getBoundingClientRect();
    const prog = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const phase = prog * Math.PI * 3 + t * .35;
    const amp = Math.min(S * .3, 120);
    const mid = S / 2;
    const turns = vertical ? 2.6 : 3.2;
    const P = (s, strand) => {
      const a = s * Math.PI * 2 * turns + phase + (strand ? Math.PI : 0);
      const off = Math.sin(a) * amp, dep = Math.cos(a);
      const along = lerp(L * .04, L * .96, s);
      return vertical ? [mid + off, along, dep] : [along, mid + off, dep];
    };
    ctx.clearRect(0, 0, w, h);
    stepGlow = stepGlow.map((g, i) => lerp(g, i === activeStep ? 1 : 0, .08));

    // rungs
    const RUNGS = 30, STEP_R = [5, 12, 19, 26];
    for (let i = 0; i < RUNGS; i++) {
      const s = i / (RUNGS - 1);
      const a = P(s, 0), b = P(s, 1);
      const si = STEP_R.indexOf(i);
      const glow = si > -1 ? stepGlow[si] : 0;
      ctx.strokeStyle = glow > .05 ? `rgba(255,94,77,${(.25 + glow * .75).toFixed(2)})` : 'rgba(10,36,38,.12)';
      ctx.lineWidth = glow > .05 ? 1.5 + glow * 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (si > -1) {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, rad = 13 + glow * 7;
        ctx.fillStyle = glow > .5 ? '#FF5E4D' : '#F8FBFA';
        ctx.strokeStyle = glow > .5 ? '#FF5E4D' : 'rgba(10,36,38,.3)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(mx, my, rad, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = glow > .5 ? '#fff' : '#3F5A5C';
        ctx.font = `500 ${11 + glow * 3}px "Geist Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('0' + (si + 1), mx, my + .5);
      }
    }
    // backbones (drawn in short segments so depth can fade them)
    for (const strand of [0, 1]) {
      const n = 160;
      let prev = P(0, strand);
      for (let i = 1; i <= n; i++) {
        const cur = P(i / n, strand);
        const d = (cur[2] + 1) / 2;
        ctx.strokeStyle = strand ? `rgba(15,168,152,${(.2 + d * .8).toFixed(2)})` : `rgba(10,36,38,${(.15 + d * .75).toFixed(2)})`;
        ctx.lineWidth = 1.5 + d * 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
        prev = cur;
      }
    }
  }

  /* =========================================================
     DOCTORS · lanyard badge physics
     ========================================================= */
  const badges = $$('.badge').map((el, i) => ({
    el, card: $('.badge__card', el), th: (i % 2 ? .12 : -.1), w: 0, drag: false, moved: false, pivot: null, lastTh: 0
  }));
  const LENS = [110, 150, 96, 136];
  badges.forEach((b, i) => {
    b.el.style.setProperty('--len', LENS[i] + 'px');
    b.card.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') { b.moved = false; return; }
      e.preventDefault();
      b.el.style.transform = 'none';
      const r = b.el.getBoundingClientRect();
      b.pivot = { x: r.left + r.width / 2, y: r.top };
      b.drag = true; b.moved = false; b.start = [e.clientX, e.clientY];
      b.card.setPointerCapture(e.pointerId);
    });
    b.card.addEventListener('pointermove', e => {
      if (b.drag) {
        if (Math.hypot(e.clientX - b.start[0], e.clientY - b.start[1]) > 6) b.moved = true;
        const th = clamp(Math.atan2(-(e.clientX - b.pivot.x), Math.max(40, e.clientY - b.pivot.y)), -1.1, 1.1);
        b.w = (th - b.th) * 60; b.th = th;
      } else if (e.pointerType === 'mouse') {
        b.w += e.movementX * .006;
      }
    });
    const end = () => { b.drag = false; };
    b.card.addEventListener('pointerup', end);
    b.card.addEventListener('pointercancel', end);
    b.card.addEventListener('click', () => {
      if (b.moved) { b.moved = false; return; }
      b.el.classList.toggle('is-flipped');
      b.w += (i % 2 ? -1 : 1) * 1.6;
    });
  });
  const docsSec = $('#doctors');
  if (docsSec) watch(docsSec);
  let lastSY = scrollY;
  addEventListener('scroll', () => {
    const v = scrollY - lastSY; lastSY = scrollY;
    if (docsSec && isOn(docsSec)) badges.forEach((b, i) => { b.w += clamp(v, -60, 60) * .012 * (i % 2 ? 1 : -.8); });
  }, { passive: true });
  const row = $('#badges');
  if (row) {
    let lx = row.scrollLeft;
    row.addEventListener('scroll', () => { const v = row.scrollLeft - lx; lx = row.scrollLeft; badges.forEach(b => b.w -= clamp(v, -40, 40) * .02); }, { passive: true });
  }
  function stepBadges(dt) {
    if (!docsSec || !isOn(docsSec)) return;
    const K = 38, C = 1.5;
    dt = Math.min(dt, 1 / 30);
    for (const b of badges) {
      if (!b.drag) {
        b.w += (-K * Math.sin(b.th) - C * b.w) * dt;
        b.th += b.w * dt;
        b.th = clamp(b.th, -1.2, 1.2);
      }
      if (Math.abs(b.th - b.lastTh) > .0004 || b.drag) {
        b.el.style.transform = `translateY(var(--drop, 0px)) rotate(${b.th.toFixed(4)}rad)`;
        b.lastTh = b.th;
      }
    }
  }

  /* =========================================================
     FACILITIES · CT-scan line reveals each photo
     ========================================================= */
  $$('.fx').forEach(fx => {
    const line = document.createElement('span'); line.className = 'fx__scan'; fx.appendChild(line);
    const img = $('.fx__img', fx), pic = $('img', fx), cap = $('figcaption', fx);
    if (!HAS_GSAP) { img.style.clipPath = 'none'; cap.style.opacity = 1; pic.style.transform = 'none'; return; }
    gsap.timeline({ scrollTrigger: { trigger: fx, start: 'top 86%', once: true } })
      .set(line, { opacity: 1, top: '0%' })
      .to(line, { top: '100%', duration: 1.25, ease: 'power2.inOut' })
      .fromTo(img, { clipPath: 'inset(0% 0% 100% 0% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.25, ease: 'power2.inOut' }, 0)
      .to(pic, { scale: 1, duration: 1.8, ease: 'expo.out' }, .2)
      .to(line, { opacity: 0, duration: .3 }, '-=.15')
      .to(cap, { opacity: 1, duration: .6 }, '-=.2');
  });

  /* =========================================================
     GENERIC REVEALS + PARALLAX + NAV
     ========================================================= */
  if (HAS_GSAP) {
    ScrollTrigger.batch('.rv', {
      start: 'top 88%', once: true,
      onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: 'expo.out' })
    });
    gsap.fromTo('.voices__bg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.voices', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.note', { y: 80, opacity: 0, rotate: 0, duration: 1.2, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: '.notes', start: 'top 85%', once: true } });
    gsap.from('.badge', { '--drop': '-300px', duration: 1.6, stagger: .12, ease: 'elastic.out(1, .45)', scrollTrigger: { trigger: '.docs__rail', start: 'top 80%', once: true } });
  }

  const nav = $('.nav');
  let navY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > navY && y > 240);
    navY = y;
  }, { passive: true });
  $('#burger').addEventListener('click', () => nav.classList.toggle('is-open'));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => nav.classList.remove('is-open')));

  /* =========================================================
     BOOK · prescription pad
     ========================================================= */
  const fSpec = $('#fSpec'), fDay = $('#fDay'), fTime = $('#fTime'), fName = $('#fName'), fPhone = $('#fPhone');
  const rx = $('#rx');
  const TIMES = ['09:40', '10:20', '11:00', '11:40', '12:20', '17:00', '17:40', '18:20', '19:00'];
  const DAYS = [];
  const today = new Date();
  for (let i = 0; i < 6; i++) { const d = new Date(today); d.setDate(today.getDate() + i + 1); DAYS.push(d); }
  const book = { spec: 3, day: 0, time: 2 };
  const fmtDay = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const to12 = t => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
  const full = (day, ti) => (ti * 3 + day * 2) % 7 === 0;

  function chip(html, on, dis) { return `<button type="button" class="chip${on ? ' is-on' : ''}"${dis ? ' disabled' : ''}>${html}</button>`; }
  function renderForm() {
    fSpec.innerHTML = SPECS.map((s, i) => chip(s.name, i === book.spec)).join('');
    fDay.innerHTML = DAYS.map((d, i) => chip(`<small>${d.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>${d.getDate()}</b>`, i === book.day)).join('');
    if (full(book.day, book.time)) book.time = TIMES.findIndex((_, ti) => !full(book.day, ti));
    fTime.innerHTML = TIMES.map((t, i) => chip(t, i === book.time, full(book.day, i))).join('');
    $$('.chip', fSpec).forEach((c, i) => c.onclick = () => { book.spec = i; changed(); });
    $$('.chip', fDay).forEach((c, i) => c.onclick = () => { book.day = i; changed(); });
    $$('.chip', fTime).forEach((c, i) => c.onclick = () => { book.time = i; changed(); });
  }
  document.querySelectorAll('.sp__book').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); book.spec = +btn.dataset.spec; changed(); }));
  function write(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('is-writing'); void el.offsetWidth; el.classList.add('is-writing');
  }
  const token = () => 'ABCDEFG'[book.spec] + '-' + String(8 + ((book.day * 7 + book.time * 3 + book.spec) % 31)).padStart(2, '0');
  function renderRx() {
    const s = SPECS[book.spec];
    write($('#rxSpec'), s.name);
    write($('#rxDoc'), s.doc);
    write($('#rxWhen'), `${fmtDay(DAYS[book.day])} · ${to12(TIMES[book.time])}`);
    write($('#rxToken'), token());
  }
  function changed() {
    rx.classList.remove('is-stamped', 'is-signed');
    renderForm(); renderRx();
  }
  if (rx) {
    $('#rxDate').textContent = today.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    renderForm(); renderRx();
    fName.addEventListener('input', () => {
      rx.classList.remove('is-stamped', 'is-signed');
      $('#rxName').textContent = fName.value.trim() || '—';
    });
    fPhone.addEventListener('input', () => { fPhone.value = fPhone.value.replace(/[^\d ]/g, ''); });
    $('#bookForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!fName.value.trim()) {
        fName.focus();
        rx.classList.remove('is-shake'); void rx.offsetWidth; rx.classList.add('is-shake');
        fName.placeholder = 'Please add your name';
        return;
      }
      write($('#rxName'), fName.value.trim());
      $('#rxStampSub').textContent = 'TOKEN ' + token();
      rx.classList.remove('is-stamped', 'is-signed', 'is-shake'); void rx.offsetWidth;
      rx.classList.add('is-signed');
      setTimeout(() => { rx.classList.add('is-stamped'); setTimeout(() => { rx.classList.add('is-shake'); }, 300); }, 650);
      const btn = $('#bookForm button[type=submit]');
      btn.innerHTML = 'Appointment confirmed ✓';
      setTimeout(() => btn.innerHTML = 'Confirm appointment <i>→</i>', 2600);
    });
  }

  /* =========================================================
     FOOTER · ECG that spikes under the cursor
     ========================================================= */
  const foot = $('#footEcg');
  let footC = null, fmx = -1, ftx = -1, fActive = false;
  if (foot) {
    watch(foot);
    const setup = () => { footC = fit(foot); };
    setup(); addEventListener('resize', setup);
    const mv = e => { const r = foot.getBoundingClientRect(); ftx = e.clientX - r.left; fActive = true; };
    foot.addEventListener('pointermove', mv);
    foot.addEventListener('pointerdown', mv);
    foot.addEventListener('pointerleave', () => fActive = false);
    $('.foot').addEventListener('pointermove', mv);
    $('.foot').addEventListener('pointerleave', () => fActive = false);
  }
  function drawFoot(t) {
    if (!footC || !isOn(foot)) return;
    const { ctx, w, h } = footC;
    if (!fActive) ftx = w * (.5 + .42 * Math.sin(t * .35));
    fmx = fmx < 0 ? ftx : lerp(fmx, ftx, .08);
    const off = t * 140, per = Math.max(180, w / 7), base = h * .68;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    for (let gx = (-off * .2) % 40; gx < w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    const amp = x => h * (.08 + .52 * Math.exp(-(((x - fmx) / 150) ** 2)));
    const Y = x => base - ecg((((x + off) / per) % 1 + 1) % 1) * amp(x);
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(59,240,214,.9)'; ctx.shadowBlur = 14;
    const grd = ctx.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, 'rgba(59,240,214,.15)');
    grd.addColorStop(clamp(fmx / w, .01, .99), '#3BF0D6');
    grd.addColorStop(1, 'rgba(59,240,214,.15)');
    ctx.strokeStyle = grd; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) { const y = Y(x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.shadowBlur = 20; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(fmx, Y(fmx), 4, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(159,227,217,.8)'; ctx.font = '500 10px "Geist Mono", monospace'; ctx.textAlign = 'left';
    ctx.fillText('HR ' + (68 + Math.round(8 * Math.exp(-(((fmx - w / 2) / w) ** 2) * 4))) + ' BPM', clamp(fmx + 12, 10, w - 80), 22);
  }

  /* =========================================================
     MAIN LOOP
     ========================================================= */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    drawScan(t);
    drawMini(dt);
    drawHelix(t);
    stepBadges(dt);
    drawFoot(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => HAS_GSAP && ScrollTrigger.refresh());
  runLoader();
})();
