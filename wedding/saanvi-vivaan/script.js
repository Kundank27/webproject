/* Saanvi & Vivaan · lavender keepsake invitation */
(() => {
  const C = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG = typeof gsap !== 'undefined';
  if (hasG) gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (hasG && !RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.25, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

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
    cal += `<span class="${on ? 'is-day' : ''}">${d}${on ? `<i class="seal"><i class="ring"></i><b>${d}</b></i>` : ''}</span>`;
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

  /* ---------- music: song.mp3 if present, else the built-in instrumental ---------- */
  const mBtn = $('#music');
  const SONG = window.LavenderSong;
  let audio = null, wantMusic = false;
  fetch(C.music, { method: 'HEAD' }).then(r => {
    if (!r.ok) return;
    audio = new Audio(C.music); audio.loop = true; audio.volume = .6;
    if (wantMusic && SONG && SONG.playing) { SONG.stop(); playMusic(); }
  }).catch(() => {});
  const playMusic = () => {
    wantMusic = true;
    if (audio) audio.play().then(() => mBtn.classList.add('on')).catch(() => {});
    else if (SONG) { SONG.start(); mBtn.classList.add('on'); }
  };
  const stopMusic = () => {
    wantMusic = false; mBtn.classList.remove('on');
    if (audio) audio.pause(); if (SONG) SONG.stop();
  };
  mBtn.hidden = false;
  mBtn.addEventListener('click', () => (mBtn.classList.contains('on') ? stopMusic() : playMusic()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mBtn.classList.contains('on')) { stopMusic(); wantMusic = 'resume'; }
    else if (!document.hidden && wantMusic === 'resume') playMusic();
  });

  // one pre-drawn lantern sprite, scaled per lantern
  const SPR = (() => {
    const S = 64, c = document.createElement('canvas'); c.width = S * 1.2; c.height = S * 1.6;
    const g = c.getContext('2d'), cx0 = c.width / 2, top = S * .12, bot = S * 1.42, tw = S * .44, bw = S * .3;
    g.beginPath();
    g.moveTo(cx0 - bw, bot);
    g.bezierCurveTo(cx0 - bw - S * .05, bot - S * .6, cx0 - tw - S * .02, top + S * .35, cx0 - tw, top + S * .14);
    g.quadraticCurveTo(cx0 - tw + S * .02, top, cx0, top);
    g.quadraticCurveTo(cx0 + tw - S * .02, top, cx0 + tw, top + S * .14);
    g.bezierCurveTo(cx0 + tw + S * .02, top + S * .35, cx0 + bw + S * .05, bot - S * .6, cx0 + bw, bot);
    g.closePath();
    const body = g.createLinearGradient(0, top, 0, bot);
    body.addColorStop(0, '#C9683A'); body.addColorStop(.35, '#F09A4E'); body.addColorStop(.75, '#FFC979'); body.addColorStop(1, '#FFE7B0');
    g.fillStyle = body; g.fill();
    g.save(); g.clip();
    const hi = g.createRadialGradient(cx0, bot, 2, cx0, bot - S * .2, S * .75);
    hi.addColorStop(0, 'rgba(255,252,225,.95)'); hi.addColorStop(.5, 'rgba(255,224,150,.45)'); hi.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = hi; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(150,60,30,.28)'; g.lineWidth = 1.2;
    [-.5, 0, .5].forEach(k => { g.beginPath(); g.moveTo(cx0 + k * tw * .9, top + 2); g.quadraticCurveTo(cx0 + k * tw * 1.05, (top + bot) / 2, cx0 + k * bw * .9, bot); g.stroke(); });
    g.restore();
    g.fillStyle = 'rgba(120,50,25,.7)'; g.beginPath(); g.ellipse(cx0, bot, bw, S * .045, 0, 0, 6.283); g.fill();
    const fl = g.createRadialGradient(cx0, bot - S * .02, 0, cx0, bot - S * .02, S * .12);
    fl.addColorStop(0, '#FFFFFF'); fl.addColorStop(.4, '#FFF1B8'); fl.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = fl; g.beginPath(); g.arc(cx0, bot - S * .02, S * .12, 0, 6.283); g.fill();
    return { c, S };
  })();

  const dBtn = $('#decorBtn');
  if (dBtn) dBtn.href = `https://wa.me/${C.decorWhatsApp || C.rsvpWhatsApp}?text=${encodeURIComponent('Hi! I saw the décor in Saanvi & Vivaan\'s invitation and would like to book a décor shoot.')}`;

  /* ---------- decor video (its own section). The last 5 seconds are skipped. ---------- */
  const dv = $('#decorVid');
  const playV = () => { const pr = dv.play(); if (pr) pr.catch(() => {}); };
  if (dv) {
    dv.addEventListener('timeupdate', () => { if (dv.duration && dv.currentTime >= dv.duration - 5) { dv.currentTime = 0; playV(); } });
    dv.addEventListener('ended', () => { dv.currentTime = 0; playV(); });
    if (hasG) ScrollTrigger.create({ trigger: '.decor', start: 'top bottom', end: 'bottom top', onToggle: st => (st.isActive ? playV() : dv.pause()) });
    document.addEventListener('pointerdown', () => { if (dv.paused && ScrollTrigger.isInViewport && ScrollTrigger.isInViewport(dv)) playV(); });
  }

  /* ---------- hero: sky lanterns rising over the lavender field ---------- */
  const hc = $('#heroFx'), hx = hc.getContext('2d');
  let HW, HH, hLan = [], heroOn = false;
  const hsize = () => { HW = hc.clientWidth; HH = hc.clientHeight; hc.width = HW * DPR; hc.height = HH * DPR; hx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  const mkH = y => { const d = Math.random(); return { x: Math.random() * HW, y: y ?? HH * (.82 + Math.random() * .2), d, s: 7 + d * d * 20, v: .14 + d * .38, sw: Math.random() * 6.28, f: Math.random() * 6.28, a: y === undefined ? 0 : 1 }; };
  const hloop = () => {
    if (!heroOn) return;
    hx.clearRect(0, 0, HW, HH);
    hLan.sort((a, b) => a.d - b.d).forEach(l => {
      l.y -= l.v; l.sw += .012; l.f += .16; l.x += Math.sin(l.sw) * .2 * (.5 + l.d); if (l.a < 1) l.a += .008;
      if (l.y < HH * .05) Object.assign(l, mkH());
      const fl = .82 + Math.sin(l.f) * .1 + Math.sin(l.f * 2.7) * .08;
      const k = l.a * Math.min(1, (l.y - HH * .05) / (HH * .25)), s = l.s, al = (.5 + l.d * .5) * k;
      const g = hx.createRadialGradient(l.x, l.y + s * .3, 0, l.x, l.y + s * .3, s * 3.4);
      g.addColorStop(0, `rgba(255,196,120,${.55 * al * fl})`); g.addColorStop(1, 'rgba(255,170,90,0)');
      hx.fillStyle = g; hx.beginPath(); hx.arc(l.x, l.y + s * .3, s * 3.4, 0, 6.283); hx.fill();
      hx.save(); hx.globalAlpha = al; hx.translate(l.x, l.y); hx.rotate(Math.sin(l.sw) * .06);
      hx.drawImage(SPR.c, -s * .6, -s * .8, s * 1.2, s * 1.6); hx.restore();
    });
    requestAnimationFrame(hloop);
  };
  const heroFxOn = on => {
    if (RM) return;
    heroOn = on;
    if (on) { hsize(); if (!hLan.length) hLan = Array.from({ length: innerWidth < 700 ? 12 : 22 }, () => mkH(HH * (.3 + Math.random() * .7))); requestAnimationFrame(hloop); }
  };
  addEventListener('resize', () => { if (heroOn) hsize(); });
  if (hasG) ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: st => heroFxOn(st.isActive) });
  heroFxOn(true);

  /* ---------- flowers on the box ---------- */
  const FX = window.FlowerFX;
  if (FX) {
    const fill = (el, list) => { el.innerHTML = list.map(([k, i, x, y, w, r]) => `<img src="${FX.url(k, i)}" alt="" style="left:${x}%;top:${y}%;--w:${w};width:${w};--r:${r}deg">`).join(''); };
    const rnd = (a, b) => a + Math.random() * (b - a);
    // a garland spilling out from under the lid, all along the front edge
    const gar = [], W_ = f => `calc(var(--W) * ${f.toFixed(3)})`;
    // [x%, y% of the lid skirt, size] — thin along the middle, cascading at the two front corners
    const GP = [
      [-2, 110, .2], [4, 150, .17], [-3, 190, .15], [6, 225, .12], [1, 262, .1], [9, 118, .16], [12, 170, .12],
      [22, 112, .13], [31, 118, .1], [40, 108, .12], [50, 116, .1], [59, 110, .12], [66, 120, .1],
      [88, 110, .14], [94, 128, .17], [101, 112, .18], [99, 165, .14], [104, 205, .12], [96, 238, .09]
    ];
    const GK = ['rose', 'blossom', 'rose', 'florets', 'blossom', 'florets', 'rose', 'blossom', 'florets', 'rose', 'blossom', 'florets', 'blossom', 'rose', 'blossom', 'rose', 'florets', 'blossom', 'rose'];
    // leaves first so they sit behind the blooms
    [[2, 135, 100], [-5, 205, 80], [8, 250, 110], [16, 140, 120], [36, 128, 70], [56, 130, 110], [92, 145, 70], [103, 185, 100], [98, 225, 80]]
      .forEach(([x, y, r], i) => gar.push(['leaf', i, x, y, W_(rnd(.15, .2)), r + rnd(-15, 15)]));
    GP.forEach(([x, y, w], i) => gar.push([GK[i], [3, 1, 0, 4, 5, 1, 3, 0, 6, 1, 2, 0, 4, 1, 5, 3, 0, 6, 1][i], x + rnd(-1, 1), y + rnd(-5, 5), W_(w * rnd(.95, 1.1)), rnd(0, 360)]));
    fill($('#garland'), gar);
    // a spray of flowers on the lid, around where the ribbons cross
    fill($('#spray'), [
      ['leaf', 0, 56, 66, '26%', 160], ['leaf', 1, 58, 88, '24%', 205], ['leaf', 0, 94, 58, '22%', -40], ['leaf', 1, 92, 92, '22%', 30],
      ['florets', 3, 60, 76, '17%', 20], ['rose', 1, 67, 84, '19%', 0], ['blossom', 0, 70, 64, '16%', 30], ['rose', 3, 88, 66, '18%', 40],
      ['blossom', 6, 86, 85, '16%', 10], ['florets', 0, 79, 93, '14%', 0], ['blossom', 4, 63, 92, '12%', 50]
    ]);
    // a few flowers lying on the table around the box
    fill($('#strew'), [
      ['leaf', 0, 8, 82, '18%', 150], ['leaf', 1, 18, 92, '15%', 200], ['rose', 1, 12, 80, '14%', 0], ['blossom', 4, 21, 87, '11%', 20], ['florets', 3, 4, 90, '10%', 0], ['petal', 1, 30, 93, '5%', 40], ['petal', 3, 26, 99, '4%', 120],
      ['leaf', 1, 91, 72, '17%', -20], ['leaf', 0, 84, 86, '14%', 30], ['blossom', 0, 87, 75, '13%', 10], ['rose', 4, 95, 82, '11%', 40], ['florets', 0, 80, 82, '9%', 0], ['petal', 4, 74, 90, '5%', -30], ['petal', 0, 68, 95, '4%', 60]
    ]);
    // corsage behind the bow
    fill($('#corsage'), [['leaf', 0, 14, 58, '30%', 200], ['leaf', 1, 86, 56, '28%', -20], ['rose', 0, 30, 46, '30%', -20], ['blossom', 1, 72, 40, '27%', 15], ['florets', 3, 50, 22, '28%', 0], ['blossom', 4, 54, 64, '22%', 40]]);
    // a bed of flowers inside the box
    $('.tissue').style.background = `url(${FX.bed(420, 420)}) center / cover`;
    // a ring of flowers around the rising card
    const ring = [];
    const R2 = [[0, 0], [50, -3], [100, 0], [-3, 35], [103, 38], [-4, 70], [104, 72], [0, 100], [50, 103], [100, 100], [25, -4], [75, -4], [25, 104], [75, 104]];
    R2.forEach(([x, y], i) => ring.push([['rose', 'blossom', 'florets', 'blossom'][i % 4], i, x, y, `${18 + (i % 3) * 6}%`, Math.random() * 360]));
    fill($('#riseRing'), ring);
  }

  /* ---------- hero scene: wisteria canopy + a painted flower bed ---------- */
  (() => {
    const can = $('#canopy');
    if (can && window.FlowerFX) {
      const SPc = FlowerFX.sprites(), d = Math.min(devicePixelRatio || 1, 2), small = innerWidth < 700;
      const HH0 = innerHeight;
      const raceme = (pal, sw, len) => {
        // a painted wisteria-like raceme: wide at the top, tapering to a point
        const c = document.createElement('canvas'); c.width = sw * d; c.height = len * d;
        Object.assign(c.style, { width: sw + 'px', height: len + 'px' });
        const g = c.getContext('2d'); g.scale(d, d);
        const steps = Math.round(len / 5);
        for (let i = 0; i < steps; i++) {
          const t = i / steps, y = 8 + t * (len - 18), half = sw * .42 * (1 - t * .82), sz = sw * (.34 - t * .2);
          for (let k = 0; k < 2; k++) {
            const img = Math.random() < .55 ? SPc.petal[pal] : (Math.random() < .5 ? SPc.florets[pal] : SPc.blossom[pal]);
            const x = sw / 2 + (Math.random() - .5) * 2 * half, s2 = sz * (.8 + Math.random() * .5);
            g.save(); g.globalAlpha = .75 + (1 - t) * .25; g.translate(x, y); g.rotate(Math.random() * 6.283); g.drawImage(img, -s2 / 2, -s2 / 2, s2, s2); g.restore();
          }
        }
        return c;
      };
      const n = small ? 9 : 17, frag = document.createDocumentFragment();
      // leafy, flowery band along the very top
      const band = document.createElement('canvas'), bw = innerWidth * 1.04, bh = small ? 70 : 96;
      band.width = bw * d; band.height = bh * d; Object.assign(band.style, { position: 'absolute', left: '0', top: '-14px', width: bw + 'px', height: bh + 'px', zIndex: 3 });
      const bg = band.getContext('2d'); bg.scale(d, d);
      for (let x = -20; x < bw + 20; x += small ? 16 : 20) {
        const leafy = Math.random() < .35, pool = leafy ? SPc.leaf : (Math.random() < .5 ? SPc.blossom : Math.random() < .5 ? SPc.rose : SPc.florets);
        const img = pool[(Math.random() * pool.length) | 0], sz = (small ? 34 : 46) * (.8 + Math.random() * .6);
        bg.save(); bg.translate(x, bh * (.25 + Math.random() * .4)); bg.rotate(leafy ? 1.2 + Math.random() * 1.2 : Math.random() * 6.283); bg.drawImage(img, -sz / 2, -sz / 2, sz, sz); bg.restore();
      }
      frag.appendChild(band);
      const pals = [0, 1, 2, 3, 4];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), edge = Math.abs(t - .5) * 2;
        const sw = (small ? 40 : 62) * (.85 + Math.random() * .35);
        const len = HH0 * ((small ? .14 : .16) + edge * (small ? .16 : .2) + Math.random() * .06);
        const c = raceme(pals[i % pals.length], sw, len);
        c.style.cssText += `position:absolute;left:${(t * 100).toFixed(1)}%;top:${small ? 20 : 26}px;margin-left:${-sw / 2}px;transform-origin:50% 0;animation:gsway ${(7 + Math.random() * 4).toFixed(1)}s ease-in-out ${(-Math.random() * 9).toFixed(1)}s infinite;filter:drop-shadow(0 6px 8px rgba(63,42,92,.14));z-index:${i % 2 ? 1 : 2}`;
        frag.appendChild(c);
        if (!small && i < n - 1) { // a second, shorter raceme in between
          const c2 = raceme(pals[(i + 2) % 5], sw * .8, len * .6);
          c2.style.cssText += `position:absolute;left:${((t + .5 / (n - 1)) * 100).toFixed(1)}%;top:22px;margin-left:${-sw * .4}px;transform-origin:50% 0;animation:gsway ${(8 + Math.random() * 3).toFixed(1)}s ease-in-out ${(-Math.random() * 9).toFixed(1)}s infinite;opacity:.85;z-index:0`;
          frag.appendChild(c2);
        }
      }
      can.innerHTML = ''; can.appendChild(frag);
    }
    const cv = $('#heroBed'); if (!cv || !window.FlowerFX) return;
    const SP = FlowerFX.sprites();
    const draw = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * d; cv.height = h * d; const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const small = w < 700, rows = 7;
      for (let r = 0; r < rows; r++) {
        const k = r / (rows - 1), y0 = h * (.14 + k * .8), s = (small ? 24 : 30) + k * (small ? 36 : 58), step = s * .42;
        for (let x = -s; x < w + s; x += step * (0.7 + Math.random() * .6)) {
          const pool = Math.random() < .16 ? SP.leaf : Math.random() < .5 ? SP.blossom : Math.random() < .5 ? SP.rose : SP.florets;
          const img = pool[(Math.random() * pool.length) | 0], ss = s * (.75 + Math.random() * .5);
          g.save(); g.translate(x, y0 + (Math.random() - .5) * s * 1.1); g.rotate(Math.random() * 6.283); g.drawImage(img, -ss / 2, -ss / 2, ss, ss); g.restore();
        }
        if (r < rows - 1) { g.fillStyle = `rgba(246,236,250,${.3 - k * .2})`; g.fillRect(0, 0, w, h); }
      }
      // soften the top edge into the sky
      g.globalCompositeOperation = 'destination-out';
      const fg = g.createLinearGradient(0, 0, 0, h * .3); fg.addColorStop(0, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fg; g.fillRect(0, 0, w, h * .3); g.globalCompositeOperation = 'source-over';
    };
    draw();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 250); });
  })();

  /* ---------- hero entrance ---------- */
  const heroIn = () => {
    if (!hasG) return;
    gsap.fromTo('#canopy canvas', { yPercent: -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 2.2, ease: 'power3.out', stagger: { each: .06, from: 'center' } });
    gsap.fromTo('.hero__bed, .hero__lilac', { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 2, ease: 'power3.out', delay: .2 });
    gsap.fromTo('.hero__palace', { y: 40, opacity: 0 }, { y: 0, opacity: .45, duration: 2.4, ease: 'power2.out', delay: .3 });
    gsap.fromTo('.names__n .ch', { yPercent: 70, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power4.out', stagger: .05, delay: .2 });
    gsap.fromTo('.h-in', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'power3.out', stagger: .12, delay: .6 });
  };

  /* ---------- the box opening ---------- */
  const gift = $('#gift'), scene = $('#scene'), box = $('#box'), lid = $('#lid'), rise = $('#rise');
  let opened = false, introTl = null, bob = null;
  const finish = () => {
    document.body.classList.remove('is-closed');
    gift.remove();
    setDensity(innerWidth < 700 ? 14 : 22);
    if (lenis) lenis.start();
    ScrollTrigger.refresh();
  };
  const open = () => {
    if (opened) return; opened = true;
    playMusic();
    if (!hasG || RM) { finish(); heroIn(); return; }
    if (introTl) introTl.progress(1).kill();       // never fight the entrance animation
    if (bob) bob.kill();
    gsap.killTweensOf(box);
    const r = scene.getBoundingClientRect();
    const H = box.offsetWidth * .34;               // box height in px (matches --H)
    const tl = gsap.timeline();
    tl.to(scene, { y: 0, duration: .6, ease: 'power2.out' }, 0)
      .to(box, { '--tz': '0deg', '--tx': '0deg', duration: .9, ease: 'power2.inOut' }, 0)
      .to('.gift__cta, .gift__s', { opacity: 0, y: 14, duration: .5, ease: 'power2.out', overwrite: true }, 0)
      .to('.gift__k', { opacity: 0, y: -14, duration: .6, ease: 'power2.out', overwrite: true }, 0)
      // 1. untie: the loops slip outward, the knot lets go, the ribbons slide off
      .to('.bow__loop--l', { rotation: -38, x: -34, y: 6, scale: .5, opacity: 0, svgOrigin: '100 92', duration: .75, ease: 'power2.in' }, .1)
      .to('.bow__loop--r', { rotation: 38, x: 34, y: 6, scale: .5, opacity: 0, svgOrigin: '100 92', duration: .75, ease: 'power2.in' }, .1)
      .to('.bow__knot', { scale: .3, opacity: 0, svgOrigin: '100 92', duration: .45, ease: 'power2.in' }, .45)
      .to('.bow__tail--l', { rotation: 40, y: 18, opacity: 0, svgOrigin: '50 8', duration: .6, ease: 'power2.in' }, .35)
      .to('.bow__tail--r', { rotation: -40, y: 18, opacity: 0, svgOrigin: '50 8', duration: .6, ease: 'power2.in' }, .35)
      .to('.corsage', { opacity: 0, scale: .8, duration: .5, ease: 'power2.in' }, .3)
      .to('#ribV', { scaleY: 0, duration: .7, ease: 'power3.inOut' }, .6)
      .to('#ribH', { scaleX: 0, duration: .7, ease: 'power3.inOut' }, .66)
      .to('.lid .rib--v, .s-front .rib--v', { scaleY: 0, duration: .5, ease: 'power2.in' }, .7)
      // 2. the lid lifts, light spills out, then the lid drifts away
      .to(lid, { '--lz': `${H * .8}px`, duration: .9, ease: 'power2.out' }, 1.25)
      .to('#garland img', { y: () => `+=${40 + Math.random() * 60}`, rotate: () => `+=${(Math.random() - .5) * 120}`, opacity: 0, duration: .9, ease: 'power2.in', stagger: { each: .015, from: 'random' } }, 1.3)
      .to('#strew', { opacity: 0, duration: 1.2, ease: 'power1.out' }, 2.4)
      .to('.inglow', { opacity: 1, duration: .9, ease: 'power2.out' }, 1.3)
      .to('.beam', { opacity: .85, scaleY: 1, duration: 1.1, ease: 'power2.out' }, 1.4)
      .to('.gift__glow', { opacity: .9, scale: .6, duration: 1.4, ease: 'power2.out' }, 1.35)
      .add(() => {
        const bx = r.left + r.width / 2, by = r.top + r.height * .42;
        burst(bx, by, innerWidth < 700 ? 40 : 70);
        if (FX) FX.burst(bx, by, innerWidth < 700 ? 70 : 120, { up: true, speed: 12, spread: r.width * .4 });
      }, 1.75)
      .to(lid, { '--lz': `${H * 3.2}px`, '--lx': `${r.width * .55}px`, '--lrx': '-28deg', '--lry': '22deg', duration: 1, ease: 'power2.in' }, 2.0)
      .to(lid, { opacity: 0, duration: .45, ease: 'power1.in' }, 2.5)
      .to('.shadow', { scale: .9, opacity: .7, duration: 1, ease: 'power2.out' }, 1.3)
      // 3. the card rises and turns to face you (only once the lid is clear)
      .to(rise, { '--rz': `${H * 1.05}px`, '--rr': 1, duration: 1.25, ease: 'back.out(1.15)' }, 2.55)
      .to(scene, { y: () => Math.min(innerHeight * .1, 80), duration: 1.3, ease: 'power2.inOut' }, 2.4)
      .to('.beam', { opacity: .4, duration: .8 }, 3.0)
      // 4. flowers bloom all around the name card
      .fromTo('#riseRing img', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .7, ease: 'back.out(2)', stagger: { each: .04, from: 'random' } }, 2.95)
      .add(() => {
        if (!FX) return;
        const c = $('.rise__card').getBoundingClientRect();
        FX.burst(c.left + c.width / 2, c.top + c.height / 2, innerWidth < 700 ? 50 : 90, { speed: 10, spread: c.width * .8 });
      }, 3.35)
      .to(scene, { scale: 1.12, duration: 1.4, ease: 'power1.inOut' }, 3.3)
      // 5. a flood of flowers fills the screen, the hero opens underneath, the flowers fall away
      .add(() => {
        if (!FX) { gsap.to(gift, { opacity: 0, duration: .8, onComplete: finish }); heroIn(); return; }
        FX.flood(() => { gsap.set(gift, { opacity: 0 }); finish(); heroIn(); });
      }, 3.85);
  };
  scene.addEventListener('click', open);
  $('#openBtn').addEventListener('click', open);
  scene.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  // gentle tilt toward the pointer before opening
  gift.addEventListener('pointermove', e => {
    if (opened || !hasG || e.pointerType !== 'mouse') return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    gsap.to(box, { '--tz': `${x * 14}deg`, '--tx': `${-y * 10}deg`, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
  });
  if (hasG && !RM) {
    introTl = gsap.from('.gift > *:not(.gift__glow):not(.gift__veil)', { opacity: 0, y: 24, duration: 1.4, ease: 'expo.out', stagger: .12, delay: .2 });
    bob = gsap.to(scene, { y: -8, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  if (!hasG) { $('#openBtn').addEventListener('click', finish); return; }

  /* smooth in-page links */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- scroll progress ---------- */
  gsap.to('#prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* hero parallax */
  gsap.to('#canopy', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__palace', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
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

  /* invitation: the sheet pins for a moment, the band slides off and the vellum lifts away */
  const invTl = gsap.timeline({
    scrollTrigger: { trigger: '#invWrap', start: 'top 28px', end: '+=110%', scrub: .7, pin: true, anticipatePin: 1 }
  });
  let gateBurst = false;
  invTl.eventCallback('onUpdate', () => {
    if (!gateBurst && invTl.progress() > .38 && FX) {
      gateBurst = true;
      const w = $('#invWrap').getBoundingClientRect();
      FX.burst(innerWidth / 2, Math.max(120, w.top + innerHeight * .4), innerWidth < 700 ? 60 : 110, { speed: 11, spread: 40 });
    }
  });
  invTl.to('#velL .vellum__in', { y: -30, scale: .96, opacity: 0, duration: .22, ease: 'power2.in' }, .1)
    .to('#velL', { opacity: 0, scale: 1.035, duration: .46, ease: 'power2.inOut' }, .32)
    .fromTo('.sheet .fl', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: .4, stagger: .05, ease: 'power2.out' }, .36);
  ScrollTrigger.batch('.sheet .rv', {
    start: 'top 90%',
    onEnter: els => gsap.fromTo(els, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: .08, overwrite: true })
  });

  /* events: horizontal journey, sky runs from morning to night */
  const pin = $('#evPin'), track = $('#evTrack'), orb = $('#orb'), clock = $('#evClock span'), skyPath = $('#skyPath');
  let skyW = 0, skyH = 0;
  const SKY = [
    [0, '#ECE3FA', '#F1E8FB', 0, '#3F2A5C', '#7B6E91'],
    [.16, '#FFE1EC', '#F6E6F8', 0, '#3F2A5C', '#7B6E91'],
    [.34, '#FCD3E3', '#EBDDFA', 0, '#3F2A5C', '#6E5F86'],
    [.6, '#F5BCD3', '#CDB8EE', .1, '#3F2A5C', '#5E4F77'],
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
    const mob = w < 700, cxp = w / 2, cyp = h * (mob ? .35 : .62), rx = w * (mob ? .44 : .42), ry = h * (mob ? .24 : .56);
    const A0 = Math.PI * .9, A1 = Math.PI * .1, P = a => [cxp + Math.cos(a) * rx, cyp - Math.sin(a) * ry];
    if (w !== skyW || h !== skyH) {
      skyW = w; skyH = h;
      const [x0, y0] = P(A0), [x1, y1] = P(A1);
      const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} A${rx} ${ry} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      skyPath.setAttribute('viewBox', `0 0 ${w} ${h}`);
      skyPath.querySelectorAll('path').forEach(el => el.setAttribute('d', d));
    }
    $('.sp-done', skyPath).style.strokeDasharray = `${p.toFixed(4)} 1`;
    const [ox, oy] = P(A0 + (A1 - A0) * p);
    orb.style.transform = `translate(${ox}px, ${oy}px)`;
    const nightV = Math.min(1, Math.max(0, (p - .6) / .16));
    orb.style.setProperty('--n', nightV.toFixed(3));
    pin.classList.toggle('is-night', nightV > .5);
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
    onEnter: els => gsap.from(els, { y: -50, rotate: () => gsap.utils.random(-10, 10), opacity: 0, duration: 1.4, ease: 'power3.out', stagger: .09 })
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
    if (FX) { const b = e.submitter ? e.submitter.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 }; FX.burst(b.left + b.width / 2, b.top, 60, { up: true, speed: 11 }); }
    const txt = $('#replyBody').textContent;
    window.open(`https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(`Dear Saanvi & Vivaan,\n${txt}\n${$('#replySign').textContent}`)}`, '_blank', 'noopener');
  });
  render();

  /* ---------- closing: a lake at night, sky lanterns rising, diyas floating ---------- */
  const lc = $('#lanterns'), lx = lc.getContext('2d');
  let LW, LH, WL, lan = [], diyas = [], stars = [], lanOn = false, lt = 0;
  const small = innerWidth < 700;
  const lsize = () => {
    LW = lc.clientWidth; LH = lc.clientHeight; WL = LH * .76;
    lc.width = LW * DPR; lc.height = LH * DPR; lx.setTransform(DPR, 0, 0, DPR, 0, 0);
    stars = Array.from({ length: small ? 50 : 110 }, () => ({ x: Math.random() * LW, y: Math.random() * WL * .7, r: Math.random() * 1.2 + .3, p: Math.random() * 6.28 }));
    const nD = small ? 9 : 16;
    diyas = Array.from({ length: nD }, (_, i) => {
      const d = Math.random();                       // 0 far .. 1 near
      return { x: (i + Math.random() * .8) / nD * LW, d, y: WL + 10 + d * (LH - WL - 40), s: 7 + d * 11, v: (Math.random() - .5) * .18, b: Math.random() * 6.28, f: Math.random() * 6.28 };
    }).sort((a, b) => a.d - b.d);
  };
  const mkLan = (y, fromWater) => {
    const d = Math.random();                         // depth: 0 far, 1 near
    return { x: Math.random() * LW, y: y ?? WL + 10, d, s: 9 + d * d * 26, v: .18 + d * .5, sw: Math.random() * 6.28, f: Math.random() * 6.28, a: fromWater ? 0 : 1, rot: (Math.random() - .5) * .1 };
  };
  const drawLantern = l => {
    const fl = .82 + Math.sin(l.f) * .1 + Math.sin(l.f * 2.7) * .08;
    const k = Math.min(1, l.a) * Math.min(1, (l.y + 40) / (WL * .35));          // fades near the top
    const s = l.s, al = (.45 + l.d * .55) * k;
    const g = lx.createRadialGradient(l.x, l.y + s * .3, 0, l.x, l.y + s * .3, s * 3.6);
    g.addColorStop(0, `rgba(255,196,120,${.5 * al * fl})`); g.addColorStop(1, 'rgba(255,170,90,0)');
    lx.fillStyle = g; lx.beginPath(); lx.arc(l.x, l.y + s * .3, s * 3.6, 0, 6.283); lx.fill();
    lx.save(); lx.globalAlpha = al; lx.translate(l.x, l.y); lx.rotate(Math.sin(l.sw) * .06 + l.rot);
    const w = s * 1.2, h = s * 1.6; lx.drawImage(SPR.c, -w / 2, -h / 2, w, h);
    lx.restore();
    // reflection on the lake
    if (l.y < WL) {
      const ry = WL + (WL - l.y) * .35, ra = al * .28 * fl * Math.max(0, 1 - (WL - l.y) / WL);
      if (ra > .01) {
        const rg = lx.createRadialGradient(l.x, ry, 0, l.x, ry, s * 1.6);
        rg.addColorStop(0, `rgba(255,205,140,${ra})`); rg.addColorStop(1, 'rgba(255,205,140,0)');
        lx.fillStyle = rg; lx.save(); lx.translate(l.x, ry); lx.scale(1, 2.2); lx.translate(-l.x, -ry); lx.beginPath(); lx.arc(l.x, ry, s * 1.6, 0, 6.283); lx.fill(); lx.restore();
      }
    }
  };
  const drawDiya = d => {
    const bob = Math.sin(lt * 1.4 + d.b) * 1.6 * (.4 + d.d), x = d.x, y = d.y + bob, s = d.s;
    const fl = .85 + Math.sin(d.f) * .1 + Math.sin(d.f * 3.1) * .06;
    // reflection streak
    const rg = lx.createLinearGradient(0, y, 0, y + s * 5);
    rg.addColorStop(0, `rgba(255,190,110,${.35 * fl})`); rg.addColorStop(1, 'rgba(255,190,110,0)');
    lx.fillStyle = rg;
    for (let i = 0; i < 5; i++) { const yy = y + s * (.4 + i * .9), wv = Math.sin(lt * 3 + i + d.b) * s * .25; lx.fillRect(x - s * .5 + wv, yy, s * (1 - i * .14), s * .22); }
    // glow
    const g = lx.createRadialGradient(x, y - s * .9, 0, x, y - s * .9, s * 3.4);
    g.addColorStop(0, `rgba(255,200,120,${.55 * fl})`); g.addColorStop(1, 'rgba(255,170,90,0)');
    lx.fillStyle = g; lx.beginPath(); lx.arc(x, y - s * .9, s * 3.4, 0, 6.283); lx.fill();
    // clay bowl
    const cg = lx.createLinearGradient(0, y - s * .25, 0, y + s * .45);
    cg.addColorStop(0, '#D4733F'); cg.addColorStop(1, '#6E2A14');
    lx.fillStyle = cg; lx.beginPath(); lx.ellipse(x, y - s * .2, s * .95, s * .58, 0, 0, Math.PI); lx.fill();
    lx.fillStyle = '#E8955A'; lx.beginPath(); lx.ellipse(x, y - s * .2, s * .95, s * .16, 0, 0, 6.283); lx.fill();
    lx.fillStyle = '#5A2412'; lx.beginPath(); lx.ellipse(x, y - s * .22, s * .75, s * .1, 0, 0, 6.283); lx.fill();
    // flame
    const fh = s * 1.15 * fl, fx = x + Math.sin(d.f * .7) * s * .06;
    const fg = lx.createLinearGradient(0, y - s * .3 - fh, 0, y - s * .25);
    fg.addColorStop(0, 'rgba(255,150,60,.0)'); fg.addColorStop(.25, 'rgba(255,170,70,.95)'); fg.addColorStop(.7, '#FFE9A8'); fg.addColorStop(1, '#FFFFFF');
    lx.fillStyle = fg; lx.beginPath();
    lx.moveTo(fx, y - s * .3 - fh);
    lx.quadraticCurveTo(x + s * .34, y - s * .45, x, y - s * .24);
    lx.quadraticCurveTo(x - s * .34, y - s * .45, fx, y - s * .3 - fh);
    lx.fill();
  };
  const lloop = () => {
    if (!lanOn) return;
    lt += 1 / 60;
    lx.clearRect(0, 0, LW, LH);
    // sky
    const sky = lx.createLinearGradient(0, 0, 0, WL);
    sky.addColorStop(0, '#1C1433'); sky.addColorStop(.55, '#3A2A63'); sky.addColorStop(.88, '#7A64B2'); sky.addColorStop(1, '#B8A4E3');
    lx.fillStyle = sky; lx.fillRect(0, 0, LW, WL);
    stars.forEach(t => { lx.globalAlpha = .35 + Math.sin(lt * 1.5 + t.p) * .3; lx.fillStyle = '#fff'; lx.beginPath(); lx.arc(t.x, t.y, t.r, 0, 6.283); lx.fill(); });
    lx.globalAlpha = 1;
    // moon
    const mx = LW * .82, my = WL * .16, mr = small ? 18 : 26;
    const mg = lx.createRadialGradient(mx, my, mr * .6, mx, my, mr * 5);
    mg.addColorStop(0, 'rgba(235,228,255,.35)'); mg.addColorStop(1, 'rgba(235,228,255,0)');
    lx.fillStyle = mg; lx.beginPath(); lx.arc(mx, my, mr * 5, 0, 6.283); lx.fill();
    lx.fillStyle = '#F4F0FF'; lx.beginPath(); lx.arc(mx, my, mr, 0, 6.283); lx.fill();
    // lake
    const lake = lx.createLinearGradient(0, WL, 0, LH);
    lake.addColorStop(0, '#8C77C4'); lake.addColorStop(.18, '#4E3B80'); lake.addColorStop(1, '#1B1330');
    lx.fillStyle = lake; lx.fillRect(0, WL, LW, LH - WL);
    lx.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 0; i < 26; i++) { const yy = WL + Math.pow(i / 26, 1.6) * (LH - WL), off = (lt * (12 + i) + i * 97) % (LW + 200) - 100; lx.fillRect(off, yy, 40 + i * 4, 1); lx.fillRect(LW - off, yy + 3, 30 + i * 3, 1); }
    // moon path on the water
    const mp = lx.createLinearGradient(0, WL, 0, LH);
    mp.addColorStop(0, 'rgba(240,235,255,.25)'); mp.addColorStop(1, 'rgba(240,235,255,0)');
    lx.fillStyle = mp;
    for (let i = 0; i < 14; i++) { const yy = WL + 4 + i * (LH - WL) / 14, w = 30 - i + Math.sin(lt * 2 + i) * 8; lx.fillRect(mx - w / 2 + Math.sin(lt + i) * 6, yy, w, 2); }
    // lanterns: far ones first
    lan.sort((a, b) => a.d - b.d);
    lan.forEach(l => {
      l.y -= l.v; l.sw += .012; l.f += .16; l.x += Math.sin(l.sw) * .22 * (.5 + l.d); if (l.a < 1) l.a += .01;
      if (l.y < -80) Object.assign(l, mkLan(undefined, true));
      drawLantern(l);
    });
    diyas.forEach(d => { d.f += .2; d.x += d.v; if (d.x < -30) d.x = LW + 30; if (d.x > LW + 30) d.x = -30; drawDiya(d); });
    requestAnimationFrame(lloop);
  };
  ScrollTrigger.create({
    trigger: '.close', start: 'top bottom', end: 'bottom top',
    onToggle: s => {
      lanOn = s.isActive && !RM;
      if (lanOn) { lsize(); if (!lan.length) lan = Array.from({ length: small ? 16 : 30 }, () => mkLan(Math.random() * WL)); requestAnimationFrame(lloop); }
      budsOn = !RM && !s.isActive;
    }
  });
  addEventListener('resize', () => { if (lanOn) lsize(); });

  // dates: a script ampersand
  $$('.when__t, .vellum__d').forEach(el => { el.innerHTML = el.textContent.replace('&', '<i class="amp">&amp;</i>'); });

  // the box is visible before scrolling is allowed; skip the intro with ?open
  if (/[?&]open\b/.test(location.search)) { opened = true; finish(); heroIn(); }
})();
