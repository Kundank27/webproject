/* Saanvi & Vivaan · lavender keepsake invitation */
(() => {
  const C = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG = typeof gsap !== 'undefined';
  if (hasG) gsap.registerPlugin(ScrollTrigger);

  /* ---------- fill content from config ---------- */
  $$('[data-k]').forEach(el => { if (C[el.dataset.k] != null) el.textContent = C[el.dataset.k]; });
  $$('[data-f]').forEach(el => { const [a, b] = el.dataset.f.split('.'); el.textContent = C.families[a][b]; });
  $$('[data-v]').forEach(el => { el.textContent = C.venue[el.dataset.v]; });
  $('#dirBtn').href = C.venue.directions;
  $$('.split').forEach(el => { el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c}</span>`).join(''); });

  /* ---------- calendar ---------- */
  const { year, index } = C.month;
  const first = new Date(year, index, 1).getDay();
  const nDays = new Date(year, index + 1, 0).getDate();
  $('#calMonth').textContent = new Date(year, index, 1).toLocaleString('en-US', { month: 'long' });
  $('#calYear').textContent = year;
  let cal = '';
  for (let i = 0; i < first; i++) cal += '<span class="x">·</span>';
  for (let d = 1; d <= nDays; d++) {
    const on = C.days.includes(d);
    cal += `<span class="${on ? 'is-day' : ''}">${d}${on ? `<i class="seal"><i class="ring"></i><b>${d}</b><small>${C.monogram.join(' ')}</small></i>` : ''}</span>`;
  }
  $('#calDays').innerHTML = cal;

  /* ---------- events ---------- */
  $('#evTrack').innerHTML = C.events.map((e, i) => `
    <article class="ev">
      <div class="ev__img"><img src="${e.img}" alt="${e.name}" loading="lazy" /><span class="ev__no">0${i + 1}</span></div>
      <p class="ev__hi">${e.hi}</p>
      <h3 class="ev__name">${e.name}</h3>
      <p class="ev__meta"><b>${e.when} · ${e.time}</b><span>${e.venue}</span></p>
      <p class="ev__dress">${e.sw.map(c => `<i style="background:${c}"></i>`).join('')}<span>${e.dress}</span></p>
    </article>`).join('');

  /* ---------- gallery ---------- */
  const tilts = [-3, 2.5, -1.5, 3, 2, -2.5, 1.5, -3];
  $('#gal').innerHTML = C.gallery.map((src, i) => `<figure class="pol" style="--r:${tilts[i % tilts.length]}deg"><img src="${src}" alt="" loading="lazy" /></figure>`).join('');

  /* ---------- stars ---------- */
  let st = '';
  for (let i = 0; i < 70; i++) st += `<i style="left:${Math.random() * 100}%;top:${Math.random() * 62}%;animation-delay:${-Math.random() * 3}s;transform:scale(${.5 + Math.random()})"></i>`;
  $('#stars').innerHTML = st;

  /* ---------- countdown ---------- */
  const target = new Date(C.weddingDate).getTime();
  const units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  const rings = $$('.count__u .r');
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    let t = Math.max(0, target - Date.now());
    const d = Math.floor(t / 864e5); t -= d * 864e5;
    const h = Math.floor(t / 36e5); t -= h * 36e5;
    const m = Math.floor(t / 6e4); t -= m * 6e4;
    const s = Math.floor(t / 1e3);
    units.d.textContent = d > 99 ? d : pad(d); units.h.textContent = pad(h); units.m.textContent = pad(m); units.s.textContent = pad(s);
    [Math.min(d, 365) / 365, h / 24, m / 60, s / 60].forEach((p, i) => { rings[i].style.strokeDashoffset = 282.7 * (1 - p); });
  };
  tick(); setInterval(tick, 1000);

  /* ---------- falling lavender buds ---------- */
  const cv = $('#buds'), cx = cv.getContext('2d');
  let W, H, DPR = Math.min(devicePixelRatio || 1, 2), buds = [], bursts = [];
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  size(); addEventListener('resize', size);
  const COLS = ['#9C86D6', '#B8A4E3', '#7D66BF', '#CBB9EE', '#E3D8FA'];
  const mkBud = (x, y, burst) => ({
    x: x ?? Math.random() * W, y: y ?? -20 - Math.random() * H * .5,
    r: 2.4 + Math.random() * 3.2, a: Math.random() * 6.28, va: (Math.random() - .5) * .04,
    vx: burst ? (Math.random() - .5) * 9 : (Math.random() - .5) * .3, vy: burst ? -4 - Math.random() * 9 : .35 + Math.random() * .7,
    sw: Math.random() * 6.28, c: COLS[(Math.random() * COLS.length) | 0], o: .55 + Math.random() * .4, burst
  });
  let density = 0;
  const setDensity = n => { density = n; while (buds.length < n) buds.push(mkBud()); };
  const drawBud = b => {
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.globalAlpha = b.o; cx.fillStyle = b.c;
    cx.beginPath(); cx.ellipse(0, 0, b.r * .55, b.r * 1.35, 0, 0, 6.283); cx.fill();
    cx.globalAlpha = b.o * .5; cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-b.r * .15, -b.r * .4, b.r * .16, b.r * .45, 0, 0, 6.283); cx.fill();
    cx.restore();
  };
  let budsOn = !RM;
  const loop = () => {
    cx.clearRect(0, 0, W, H);
    if (budsOn) {
      for (let i = buds.length - 1; i >= 0; i--) {
        const b = buds[i];
        b.sw += .02; b.x += b.vx + Math.sin(b.sw) * .35; b.y += b.vy; b.a += b.va;
        if (b.y > H + 20) { if (buds.length > density) buds.splice(i, 1); else Object.assign(b, mkBud(), { y: -20 }); continue; }
        drawBud(b);
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.vy += .22; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.a += b.va * 3; b.o -= .004;
        if (b.y > H + 30 || b.o <= 0) { bursts.splice(i, 1); continue; }
        drawBud(b);
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const burst = (x, y, n = 90) => { if (RM) return; for (let i = 0; i < n; i++) bursts.push(mkBud(x, y, true)); };

  /* ---------- music ---------- */
  const mBtn = $('#music');
  let audio = null;
  fetch(C.music, { method: 'HEAD' }).then(r => {
    if (!r.ok) return;
    audio = new Audio(C.music); audio.loop = true; audio.volume = .6; mBtn.hidden = false;
  }).catch(() => {});
  const playMusic = () => { if (!audio) return; audio.play().then(() => mBtn.classList.add('on')).catch(() => {}); };
  mBtn.addEventListener('click', () => {
    if (!audio) return;
    if (audio.paused) playMusic(); else { audio.pause(); mBtn.classList.remove('on'); }
  });

  /* ---------- hero entrance ---------- */
  const heroIn = () => {
    if (!hasG) return;
    gsap.fromTo('.hero__img img', { scale: 1.25 }, { scale: 1.08, duration: 2.6, ease: 'power3.out' });
    gsap.fromTo('.names__n .ch', { yPercent: 90, opacity: 0, filter: 'blur(10px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4, ease: 'expo.out', stagger: .055, delay: .15 });
    gsap.fromTo('.h-in', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .5 });
  };

  /* ---------- the box opening ---------- */
  const gift = $('#gift'), scene = $('#scene'), lid = $('#lid'), rise = $('#rise');
  let opened = false;
  const finish = () => {
    document.body.classList.remove('is-closed');
    gift.remove();
    setDensity(innerWidth < 700 ? 14 : 22);
    ScrollTrigger.refresh();
  };
  const open = () => {
    if (opened) return; opened = true;
    playMusic();
    if (!hasG || RM) { finish(); heroIn(); return; }
    scene.style.animation = 'none';
    const r = scene.getBoundingClientRect();
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to('.gift__cta, .gift__s', { opacity: 0, y: 12, duration: .5, ease: 'power2.out' }, 0)
      .to('.gift__k', { opacity: 0, y: -16, duration: .6, ease: 'power2.out' }, 0)
      // untie: bow loops slip, tails drop, ribbons slide away
      .to('.bow__loop--l', { rotate: -70, scale: .2, opacity: 0, duration: .7, ease: 'back.in(1.6)' }, .05)
      .to('.bow__loop--r', { rotate: 70, scale: .2, opacity: 0, duration: .7, ease: 'back.in(1.6)' }, .05)
      .to('.bow__tail, .bow__knot', { y: 30, opacity: 0, duration: .5, ease: 'power2.in' }, .35)
      .to('#ribV', { scaleY: 0, duration: .6, ease: 'power3.in' }, .55)
      .to('#ribH', { scaleX: 0, duration: .6, ease: 'power3.in' }, .6)
      .to('.lid .rib--v, .s-front .rib--v', { opacity: 0, duration: .4 }, .7)
      // lid lifts, tilts and floats off
      .to(lid, { '--lz': '140px', '--lrx': '-14deg', duration: 1.1, ease: 'power3.inOut' }, 1.05)
      .to('.gift__glow', { opacity: 1, scale: .55, duration: 1.2, ease: 'power2.out' }, 1.3)
      .to(lid, { '--lz': '700px', '--lrx': '-50deg', '--lry': '25deg', opacity: 0, duration: 1.1, ease: 'power3.in' }, 1.9)
      .add(() => burst(r.left + r.width / 2, r.top + r.height * .45, innerWidth < 700 ? 70 : 120), 1.7)
      // the card rises and stands up
      .to(rise, { '--rz': () => `${r.height * .26}px`, '--rr': 1, duration: 1.4, ease: 'expo.out' }, 2.05)
      // zoom into the card, then into the hero
      .add(() => {
        const c = $('.rise__card').getBoundingClientRect(), sr = scene.getBoundingClientRect();
        gsap.set(scene, { transformOrigin: `${c.left + c.width / 2 - sr.left}px ${c.top + c.height / 2 - sr.top}px` });
        gsap.to(scene, { scale: Math.max(innerWidth / c.width, innerHeight / c.height) * 1.15, x: innerWidth / 2 - (c.left + c.width / 2), y: innerHeight / 2 - (c.top + c.height / 2), duration: 1.25, ease: 'expo.in' });
      }, 3.35)
      .to('.gift__glow', { scale: 1.4, duration: 1.2, ease: 'expo.in' }, 3.35)
      .to(gift, { opacity: 0, duration: .7, ease: 'power2.out' }, 4.25)
      .add(heroIn, 4.1)
      .add(finish, 4.95);
  };
  scene.addEventListener('click', open);
  $('#openBtn').addEventListener('click', open);
  scene.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  // gentle tilt toward the pointer before opening
  gift.addEventListener('pointermove', e => {
    if (opened || !hasG) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    gsap.to('#box', { rotateZ: -12 + x * 14, rotateX: 56 - y * 10, duration: 1.2, ease: 'power3.out' });
  });
  if (hasG) gsap.from('.gift > *:not(.gift__glow)', { opacity: 0, y: 24, duration: 1.4, ease: 'expo.out', stagger: .12, delay: .2 });

  if (!hasG) { $('#openBtn').addEventListener('click', finish); return; }

  /* ---------- scroll progress ---------- */
  gsap.to('#prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* hero parallax */
  gsap.to('.hero__img', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__in', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });

  /* generic reveals */
  $$('.date__copy > *, .venue__copy > *, .rsvp__form > *, .gal .wrap > *').forEach(el => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* calendar: card drops in, then the wax seals are pressed */
  const sealTl = gsap.timeline({ scrollTrigger: { trigger: '#cal', start: 'top 70%' } });
  sealTl.from('.cal__photo', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.out' })
    .from('.cal__card', { y: 80, rotate: 6, opacity: 0, duration: 1.3, ease: 'expo.out' }, .1);
  $$('.seal').forEach((s, i) => {
    sealTl.fromTo(s, { scale: 3, opacity: 0, rotate: -25 }, { scale: 1, opacity: 1, rotate: 0, duration: .55, ease: 'power4.in' }, .9 + i * .45)
      .fromTo(s.querySelector('.ring'), { scale: .8, opacity: .9 }, { scale: 2.2, opacity: 0, duration: .9, ease: 'expo.out' }, '>-0.02')
      .to('.cal__card', { y: 3, duration: .08, yoyo: true, repeat: 1, ease: 'power1.inOut' }, '<');
  });

  /* invitation: belly band slides off, vellum lifts away */
  const invTl = gsap.timeline({
    scrollTrigger: { trigger: '#invite', start: 'top top', end: '+=150%', scrub: .6, pin: '.inv__stage', anticipatePin: 1 }
  });
  invTl.to('#band', { xPercent: 115, rotate: 4, duration: .3, ease: 'power2.in' })
    .to('#vellum', { rotationX: -96, y: -40, duration: .55, ease: 'power2.inOut' }, .28)
    .to('#vellum', { opacity: 0, duration: .15 }, .7)
    .fromTo('.inv__arch > *', { y: 10, opacity: .35 }, { y: 0, opacity: 1, stagger: .02, duration: .3, ease: 'power2.out' }, .45);

  /* events: horizontal journey, sky runs from morning to night */
  const pin = $('#evPin'), track = $('#evTrack'), orb = $('#orb'), clock = $('#evClock span');
  const SKY = [
    [0, '#FFF1D2', '#F3E9FB', 0, '#3F2A5C', '#7B6E91'],
    [.34, '#FFE2C2', '#E7D9FA', 0, '#3F2A5C', '#6E5F86'],
    [.6, '#F9CFD8', '#CDB8EE', .1, '#3F2A5C', '#5E4F77'],
    [.74, '#3E2C68', '#7A63B4', .85, '#FBF7FF', '#DCD2F2'],
    [1, '#1E1638', '#4B3A7E', 1, '#FBF7FF', '#D2C7EE']
  ];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const paintSky = p => {
    let i = 0; while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    const a = SKY[i], b = SKY[i + 1], t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0])));
    pin.style.setProperty('--sk1', mix(a[1], b[1], t));
    pin.style.setProperty('--sk2', mix(a[2], b[2], t));
    pin.style.setProperty('--night', (a[3] + (b[3] - a[3]) * t).toFixed(3));
    const dark = p > .67;
    pin.style.setProperty('--tx', dark ? '#FBF7FF' : '#3F2A5C');
    pin.style.setProperty('--tx2', dark ? '#DCD2F2' : '#6E5F86');
    const w = pin.clientWidth, h = pin.clientHeight;
    const ang = Math.PI * (1 - p);
    orb.style.transform = `translate(${w / 2 + Math.cos(ang) * w * .42}px, ${h * .62 - Math.sin(ang) * h * .5}px)`;
    const mins = 11 * 60 + p * 11 * 60, hh = Math.floor(mins / 60), mm = Math.floor(mins % 60 / 15) * 15;
    clock.textContent = `${((hh + 11) % 12) + 1}:${pad(mm)} ${hh >= 12 ? 'PM' : 'AM'}`;
  };
  paintSky(0);
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '#events', start: 'top top', end: () => `+=${dist() + innerHeight * .6}`, scrub: .8, pin: pin,
      invalidateOnRefresh: true, anticipatePin: 1, onUpdate: s => paintSky(s.progress)
    }
  });

  /* gallery: polaroids drop and settle */
  ScrollTrigger.batch('.pol', {
    start: 'top 92%',
    onEnter: els => gsap.from(els, { y: -60, rotate: () => gsap.utils.random(-14, 14), opacity: 0, duration: 1.3, ease: 'elastic.out(1, .75)', stagger: .1 })
  });

  /* venue image parallax */
  gsap.fromTo('.venue__img img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.venue__img', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.venue__img', { clipPath: 'inset(30% 12% 0 12% round 999px 999px 24px 24px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.venue__img', start: 'top 80%' } });

  /* closing */
  gsap.from('.close__in > *', { y: 40, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .14, scrollTrigger: { trigger: '.close', start: 'top 55%' } });

  /* ---------- RSVP: live reply card ---------- */
  const state = { name: '', att: 'yes', guests: 2, events: new Set(C.events.map(e => e.name)) };
  $('#fEv').innerHTML = C.events.map(e => `<button type="button" class="on" data-e="${e.name}">${e.name}</button>`).join('');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const listJoin = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1];
  const render = () => {
    const nm = state.name.trim() || 'We';
    const evs = C.events.map(e => e.name).filter(n => state.events.has(n));
    const who = state.guests > 1 ? ` with <mark>${state.guests - 1} more</mark>` : '';
    $('#replyBody').innerHTML = state.att === 'yes'
      ? `<mark>${esc(nm)}</mark> will be there${who} to celebrate ${evs.length ? `the <mark>${esc(listJoin(evs))}</mark>` : 'with you'}. Counting the days!`
      : `<mark>${esc(nm)}</mark> will miss being there, but sends all the love and blessings in the world.`;
    $('#replySign').textContent = state.name.trim() ? `With love, ${state.name.trim().split(' ')[0]}` : 'With love';
    $('#gNum').textContent = state.guests;
    $('.fld--row').style.opacity = $('#fEv').closest('.fld').style.opacity = state.att === 'yes' ? 1 : .4;
  };
  $('#fName').addEventListener('input', e => { state.name = e.target.value; render(); });
  $$('#fAtt button').forEach(b => b.addEventListener('click', () => {
    $$('#fAtt button').forEach(x => x.classList.toggle('on', x === b)); state.att = b.dataset.a; render();
  }));
  $('#gMinus').addEventListener('click', () => { state.guests = Math.max(1, state.guests - 1); render(); });
  $('#gPlus').addEventListener('click', () => { state.guests = Math.min(8, state.guests + 1); render(); });
  $$('#fEv button').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.e; state.events.has(n) ? state.events.delete(n) : state.events.add(n); b.classList.toggle('on'); render();
  }));
  $('#rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const txt = $('#replyBody').textContent;
    window.open(`https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(`Dear Saanvi & Vivaan,\n${txt}\n${$('#replySign').textContent}`)}`, '_blank', 'noopener');
  });
  render();

  /* ---------- sky lanterns on the closing ---------- */
  const lc = $('#lanterns'), lx = lc.getContext('2d');
  let LW, LH, lan = [], lanOn = false;
  const lsize = () => { LW = lc.clientWidth; LH = lc.clientHeight; lc.width = LW * DPR; lc.height = LH * DPR; lx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  const mkLan = y => ({ x: Math.random() * LW, y: y ?? LH + 40, s: 8 + Math.random() * 16, v: .25 + Math.random() * .55, sw: Math.random() * 6.28, f: Math.random() * 6.28 });
  const lloop = () => {
    if (!lanOn) return;
    lx.clearRect(0, 0, LW, LH);
    lan.forEach(l => {
      l.y -= l.v * (l.s / 14); l.sw += .01; l.f += .15; l.x += Math.sin(l.sw) * .25;
      if (l.y < -60) Object.assign(l, mkLan());
      const a = Math.min(1, l.y / (LH * .35)), fl = .85 + Math.sin(l.f) * .15, s = l.s;
      const g = lx.createRadialGradient(l.x, l.y, 0, l.x, l.y, s * 3.2);
      g.addColorStop(0, `rgba(255,200,130,${.35 * a * fl})`); g.addColorStop(1, 'rgba(255,200,130,0)');
      lx.fillStyle = g; lx.beginPath(); lx.arc(l.x, l.y, s * 3.2, 0, 6.283); lx.fill();
      lx.fillStyle = `rgba(255,${200 + 30 * fl | 0},150,${.95 * a})`;
      lx.beginPath();
      lx.moveTo(l.x - s * .55, l.y - s * .8); lx.lineTo(l.x + s * .55, l.y - s * .8);
      lx.lineTo(l.x + s * .42, l.y + s * .7); lx.lineTo(l.x - s * .42, l.y + s * .7); lx.closePath(); lx.fill();
      lx.fillStyle = `rgba(255,245,220,${.9 * a * fl})`; lx.fillRect(l.x - s * .18, l.y + s * .45, s * .36, s * .2);
    });
    requestAnimationFrame(lloop);
  };
  ScrollTrigger.create({
    trigger: '.close', start: 'top bottom', end: 'bottom top',
    onToggle: s => {
      lanOn = s.isActive && !RM;
      if (lanOn) { lsize(); if (!lan.length) lan = Array.from({ length: innerWidth < 700 ? 16 : 30 }, () => mkLan(Math.random() * LH)); requestAnimationFrame(lloop); }
      // fewer buds over the night sky
      budsOn = !RM && !s.isActive;
    }
  });
  addEventListener('resize', () => { if (lanOn) lsize(); });

  // the box is visible before scrolling is allowed; skip the intro with ?open
  if (/[?&]open\b/.test(location.search)) { opened = true; finish(); heroIn(); }
})();
