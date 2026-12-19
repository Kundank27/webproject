/* =========================================================
   Vishal & Shrashti · invitation logic
   Everything you may want to change lives in config.js
   ========================================================= */
(() => {
  const W = window.WEDDING;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const get = path => path.split('.').reduce((o, k) => (o == null ? o : o[k]), W);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- text ---------- */
  $$('[data-c]').forEach(el => {
    const k = el.dataset.c;
    const v = k === 'groom' || k === 'bride' ? W.couple[k] : get(k);
    if (v != null) el.textContent = v;
  });
  $$('[data-ini]').forEach(el => el.textContent = W.couple.initials[+el.dataset.ini]);
  /* verses: each line is split at '·' into halves that never break in the middle (no lonely '।' on phones) */
  $$('.shloka__hi, .shloka__en').forEach(el => {
    const lines = el.textContent.split('\n');
    el.textContent = '';
    lines.forEach(line => {
      const row = document.createElement('span'); row.className = 'vl';
      line.split('·').forEach((half, i) => {
        if (i) row.appendChild(document.createTextNode(' '));
        const h = document.createElement('span'); h.textContent = half.trim().replace(/ (।+)$/, '\u00a0$1'); row.appendChild(h);
      });
      el.appendChild(row);
    });
  });

  /* ---------- images: your file first, then fallback ---------- */
  function setImg(img, slot, onLoadOwn) {
    if (!slot) { img.remove(); return; }
    let fell = false;
    img.decoding = 'async';
    img.addEventListener('load', () => { if (!fell && onLoadOwn) onLoadOwn(); });
    img.addEventListener('error', () => {
      if (!fell && slot.fallback) { fell = true; img.src = slot.fallback; }
      else img.remove();
    });
    img.src = slot.src;
  }
  const photoTag = (slot, alt = '', lazy = true) => {
    const img = document.createElement('img');
    img.alt = alt; if (lazy) img.loading = 'lazy';
    setImg(img, slot);
    return img;
  };
  $$('[data-photo]').forEach(img => setImg(img, W.photos[img.dataset.photo]));
  $$('[data-asset]').forEach(img => {
    const key = img.dataset.asset;
    setImg(img, W.assets[key], () => {
      if (key === 'seal') $('#seal').classList.add('has-img');
      if (key === 'ganesha') img.parentElement.classList.add('has-img');
      if (key === 'frame') img.parentElement.classList.add('has-custom');
    });
  });

  /* ---------- background videos (only if the file exists) ---------- */
  function initVideo(v) {
    const src = W.video && W.video[v.dataset.video];
    if (!src) { v.remove(); return; }
    v.addEventListener('error', () => v.remove(), { once: true });
    v.addEventListener('loadeddata', () => { v.classList.add('is-on'); const sec = v.closest('section'); if (sec) sec.classList.add('has-video'); v.play().catch(() => {}); }, { once: true });
    v.preload = 'auto'; v.src = src;
  }

  /* ---------- rose petals ---------- */
  const cv = $('#petals'), ctx = cv.getContext('2d');
  let petals = [], PW = 0, PH = 0;
  const COLORS = ['#E8A0AE', '#F2C4CD', '#D9667E', '#B8243F', '#F7DDE2', '#F4B9C3'];
  function sizeCanvas() { const d = Math.min(devicePixelRatio || 1, 2); PW = innerWidth; PH = innerHeight; cv.width = PW * d; cv.height = PH * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  sizeCanvas(); addEventListener('resize', sizeCanvas);
  const makePetal = (burst, x, y) => ({
    x: x ?? rand(0, PW), y: y ?? rand(-PH, -10), s: rand(6, 12), r: rand(0, 6.28), vr: rand(-.03, .03),
    vx: burst ? rand(-6, 6) : rand(-.3, .4), vy: burst ? rand(-10, -3) : rand(.6, 1.2), sway: rand(0, 6.28),
    c: COLORS[(Math.random() * COLORS.length) | 0], life: 1, burst
  });
  const AMBIENT = innerWidth < 600 ? 10 : 16;
  for (let i = 0; i < AMBIENT; i++) petals.push(makePetal(false, undefined, rand(0, innerHeight)));
  function burstPetals(n = 70, x = PW / 2, y = PH / 2) { for (let i = 0; i < n; i++) petals.push(makePetal(true, x + rand(-50, 50), y + rand(-20, 20))); }
  let petalsOn = true;
  function drawPetals() {
    if (petalsOn) {
      ctx.clearRect(0, 0, PW, PH);
      petals = petals.filter(p => {
        p.sway += .02; p.r += p.vr;
        if (p.burst) { p.vy += .17; p.vx *= .985; p.life -= .007; }
        p.x += p.vx + Math.sin(p.sway) * .45; p.y += p.vy;
        if (!p.burst && p.y > PH + 20) { p.y = -20; p.x = rand(0, PW); }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.burst ? Math.max(p.life, 0) : .85;
        ctx.fillStyle = p.c; ctx.beginPath();
        ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .6, p.s * .6, 0, p.s); ctx.bezierCurveTo(-p.s * .6, p.s * .6, -p.s * .9, -p.s * .5, 0, -p.s);
        ctx.fill(); ctx.restore();
        return !p.burst || (p.life > 0 && p.y < PH + 40);
      });
      drawTrail();
    }
    requestAnimationFrame(drawPetals);
  }

  /* ---------- cursor trail: petals and leaves fall wherever the mouse goes ---------- */
  let trail = [];
  const LEAVES = ['#7FA36B', '#5E8A55', '#9DBB86'];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduce) {
    document.documentElement.classList.add('flower-cursor');
    let lx = null, ly = null;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (lx == null) { lx = e.clientX; ly = e.clientY; return; }
      const d = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (d < 12) return;
      const n = Math.min(3, Math.floor(d / 12));
      for (let i = 0; i < n && trail.length < 90; i++) {
        const k = Math.random(), leaf = k < .32, bloom = k > .8;
        trail.push({ x: e.clientX + rand(-7, 7), y: e.clientY + rand(-7, 7), s: leaf ? rand(7, 11) : bloom ? rand(4, 6) : rand(6, 10), bloom, r: rand(0, 6.28), vr: rand(-.06, .06),
          vx: (e.clientX - lx) * .02 + rand(-.6, .6), vy: rand(-.4, .4), sway: rand(0, 6.28), life: 1, leaf,
          c: leaf ? LEAVES[(Math.random() * 3) | 0] : COLORS[(Math.random() * COLORS.length) | 0] });
      }
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });
  }
  function drawTrail() {
    if (!trail.length) return;
    trail = trail.filter(p => {
      p.sway += .05; p.r += p.vr; p.vy += .03; p.vx *= .97; p.life -= .011;
      p.x += p.vx + Math.sin(p.sway) * .35; p.y += p.vy;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(p.life, 0) * .95; ctx.fillStyle = p.c;
      ctx.beginPath();
      if (p.leaf) {
        ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * .75, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * .75, 0, 0, -p.s); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(0, -p.s * .8); ctx.lineTo(0, p.s * .8); ctx.stroke();
      } else if (p.bloom) {
        for (let i = 0; i < 5; i++) { const a = i * 1.2566; ctx.moveTo(Math.cos(a) * p.s + p.s * .7, Math.sin(a) * p.s); ctx.arc(Math.cos(a) * p.s, Math.sin(a) * p.s, p.s * .7, 0, 6.2832); }
        ctx.fill(); ctx.fillStyle = '#F2C94C'; ctx.beginPath(); ctx.arc(0, 0, p.s * .45, 0, 6.2832); ctx.fill();
      } else {
        ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .6, p.s * .6, 0, p.s); ctx.bezierCurveTo(-p.s * .6, p.s * .6, -p.s * .9, -p.s * .5, 0, -p.s); ctx.fill();
      }
      ctx.restore();
      return p.life > 0;
    });
  }
  if (!reduce) drawPetals();
  document.addEventListener('visibilitychange', () => { petalsOn = !document.hidden; });

  /* ---------- music ---------- */
  const song = $('#song'), musicBtn = $('#music');
  let wantMusic = true;
  song.src = W.music;
  song.addEventListener('error', () => { musicBtn.hidden = true; wantMusic = false; });
  function playSong() {
    if (!wantMusic) return;
    song.volume = 0;
    song.play().then(() => {
      musicBtn.hidden = false; musicBtn.classList.remove('is-off');
      hasGsap ? gsap.to(song, { volume: .7, duration: 3 }) : (song.volume = .7);
    }).catch(err => { if (err && err.name === 'NotAllowedError') { musicBtn.hidden = false; musicBtn.classList.add('is-off'); } });
  }
  musicBtn.addEventListener('click', () => {
    if (song.paused) { wantMusic = true; playSong(); }
    else { song.pause(); musicBtn.classList.add('is-off'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) song.pause();
    else if (wantMusic && !musicBtn.hidden && !musicBtn.classList.contains('is-off')) song.play().catch(() => {});
  });

  /* =========================================================
     ENVELOPE: smooth, transform-only animation
     ========================================================= */
  const intro = $('#intro');
  let opened = false;

  /* opening film: video/intro.mp4 is the opening. The whole screen is an invisible tap target.
     If the file is missing, the built-in CSS envelope is used instead. */
  const iv = $('#introVideo');
  let useFilm = false;
  if (W.video && W.video.intro) {
    useFilm = true; intro.classList.add('is-film');
    const wide = innerWidth > innerHeight && W.video.introWide;
    if (W.video.introPoster && !wide) iv.poster = W.video.introPoster;
    // laptops: a soft, blurred copy of the film fills the sides so the portrait film sits in its own scene
    const ib = $('#introBlur');
    iv.addEventListener('play', () => { if (ib.src) { ib.currentTime = iv.currentTime; ib.play().catch(() => {}); } });
    function setupBlur() {
      if (innerWidth <= innerHeight * .8) return;
      if (W.video.introPoster) ib.poster = W.video.introPoster;
      ib.src = W.video.intro + '#t=0.001'; ib.load();
    }
    const fallback = () => { if (opened) return; useFilm = false; intro.classList.remove('is-film', 'is-wide'); };
    if (wide) {
      intro.classList.add('is-wide');
      iv.addEventListener('error', () => {
        intro.classList.remove('is-wide');
        if (W.video.introPoster) iv.poster = W.video.introPoster;
        iv.src = W.video.intro + '#t=0.001'; iv.load();
        iv.addEventListener('error', fallback, { once: true });
        setupBlur();
      }, { once: true });
    } else iv.addEventListener('error', fallback, { once: true });
    iv.src = (wide || W.video.intro) + '#t=0.001';
    iv.load();
    if (!wide) setupBlur();
  }

  /* flower flood: the screen fills with flowers, then they part from the centre to show the website */
  const FLOWERS = ['assets/decor/rose-a.webp', 'assets/decor/peony.webp', 'assets/decor/rose-b.webp', 'assets/decor/rose-c.webp'];
  FLOWERS.forEach(src => { const i = new Image(); i.src = src; });
  function flowerFlood(vid) {
    const W0 = innerWidth, H0 = innerHeight, cx = W0 / 2, cy = H0 * .46;
    const layer = document.createElement('div'); layer.className = 'bloom';
    const veil = document.createElement('div'); veil.className = 'bloom__veil'; layer.appendChild(veil);
    const size = Math.max(W0, H0) * (W0 < 600 ? .36 : .3), step = size * .55;
    const items = [];
    for (let pass = 0; pass < 2; pass++) {
      const off = pass * step / 2;
      for (let y = -size * .3 + off; y < H0 + size * .2; y += step) {
        for (let x = -size * .3 + off; x < W0 + size * .2; x += step) {
          const img = document.createElement('img');
          img.src = FLOWERS[(Math.random() * FLOWERS.length) | 0]; img.alt = '';
          const s = size * rand(.8, 1.15), px = x + rand(-step * .25, step * .25), py = y + rand(-step * .25, step * .25);
          img.style.cssText = `width:${s}px;left:${px - s / 2}px;top:${py - s / 2}px`;
          const dx = px - cx, dy = py - cy, dist = Math.hypot(dx, dy);
          items.push({ img, dx, dy, dist });
          layer.appendChild(img);
        }
      }
    }
    document.body.appendChild(layer);
    const maxD = Math.max(...items.map(i => i.dist)) || 1;
    items.forEach(i => gsap.set(i.img, { scale: 0, rotate: rand(-140, 140), autoAlpha: 0 }));
    const tl = gsap.timeline({ onComplete: () => layer.remove() });
    tl.to(vid, { scale: 1.6, duration: 1.6, ease: 'power2.in' }, 0);
    // flowers bloom from the centre outward until the screen is full
    items.forEach(i => tl.to(i.img, { scale: 1, rotate: rand(-25, 25), autoAlpha: 1, duration: .85, ease: 'back.out(1.4)' }, .1 + (i.dist / maxD) * .75));
    tl.to(veil, { autoAlpha: 1, duration: .5, ease: 'power1.in' }, .6)
      .add(() => { intro.remove(); reveal(); }, 1.35)
      .add(() => burstPetals(80, cx, cy), 1.6);
    // then they part from the centre and drift away, opening onto the site
    items.forEach(i => {
      const k = 1 + 260 / Math.max(i.dist, 60);
      tl.to(i.img, { x: i.dx * k * .9 + rand(-60, 60), y: i.dy * k * .9 + rand(80, 220), rotate: `+=${rand(-90, 90)}`, scale: rand(1.1, 1.4), autoAlpha: 0,
        duration: 1.3, ease: 'power2.in' }, 1.6 + (i.dist / maxD) * .45);
    });
    tl.to(veil, { autoAlpha: 0, duration: .7, ease: 'power1.out' }, 1.55);
  }

  /* the film ends with the envelope opening: the flowers flood out of it and land on the website */
  function openFilm() {
    const vid = $('#envVid'), glow = $('#envGlow');
    let flying = false;
    const flyIn = () => {
      if (flying) return; flying = true;
      if (!hasGsap || reduce) { reveal(); intro.remove(); return; }
      flowerFlood(vid);
    };
    if (hasGsap) gsap.to('.env__vidnames', { autoAlpha: 0, duration: .5, ease: 'power1.out' });
    iv.currentTime = 0;
    iv.play().then(() => {
      const d = iv.duration || 4;
      const start = Math.max(d * .55, d - 1.3);
      let burst = false;
      const tick = () => {
        if (!burst && iv.currentTime > d * .45) { burst = true; burstPetals(50, innerWidth / 2, innerHeight * .42); }
        if (iv.currentTime >= start) flyIn();
        else if (!flying) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      iv.addEventListener('ended', flyIn);
      setTimeout(flyIn, (d + 1) * 1000);
    }).catch(flyIn);
  }

  function openInvite() {
    if (opened) return; opened = true;
    playSong();
    if (useFilm) { openFilm(); return; }
    if (!hasGsap || reduce) { reveal(); return; }
    const card = $('#envCard');
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.to('#openBtn', { autoAlpha: 0, y: 12, duration: .35, ease: 'power2.out' })
      // seal (placeholder) breaks and falls away
      .add(() => $('#seal').classList.add('is-broken'), .1)
      .to('.seal__half--l', { xPercent: -22, rotate: -20, duration: .45, ease: 'power2.out' }, .1)
      .to('.seal__half--r', { xPercent: 22, rotate: 18, duration: .45, ease: 'power2.out' }, .1)
      .to('.seal__half', { y: () => innerHeight * .6, autoAlpha: 0, duration: .9, ease: 'power2.in' }, .45)
      // flap lifts open
      .to('#flapShadow', { autoAlpha: 0, duration: .5 }, .55)
      .to('#flap', { rotateX: 180, duration: 1.25, ease: 'power2.inOut' }, .6)
      .add(() => burstPetals(60, innerWidth / 2, innerHeight * .4), 1.2)
      // card slides out of the envelope
      .to(card, { y: () => -(card.offsetTop - innerHeight * .1), duration: 1.15, ease: 'power3.out' }, 1.55)
      // envelope drops away, card grows to fill the screen
      .add(() => { card.style.zIndex = 9; }, 2.55)
      .to(['#pocket', '.env__back'], { yPercent: 100, duration: 1.1, ease: 'power2.in' }, 2.55)
      .to(card, { scale: () => Math.max(innerWidth / card.offsetWidth, innerHeight / card.offsetHeight) * 1.08, y: () => innerHeight / 2 - card.offsetTop - card.offsetHeight / 2, duration: 1.1, ease: 'power2.inOut' }, 2.75)
      .add(reveal, 3.55)
      .to(intro, { autoAlpha: 0, duration: .7, ease: 'power1.out', onComplete: () => intro.remove() }, 3.6);
  }
  function reveal() {
    document.body.classList.remove('is-sealed');
    window.scrollTo(0, 0);
    $$('[data-video]').forEach(initVideo);
    if (hasGsap && !reduce) heroIn(); else intro.remove();
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 300);
  }
  $('#seal').addEventListener('click', openInvite);
  $('#envVid').addEventListener('click', openInvite);
  $('#openBtn').addEventListener('click', openInvite);
  let ty = null;
  intro.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  intro.addEventListener('touchend', e => { if (ty != null && ty - e.changedTouches[0].clientY > 60) openInvite(); ty = null; });
  addEventListener('keydown', e => { if (!opened && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openInvite(); } });

  if (hasGsap && !reduce) {
    gsap.from('.flap__names', { y: -20, autoAlpha: 0, duration: 1.4, ease: 'expo.out', delay: .3 });
    gsap.from('#seal', { scale: .6, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.7)', delay: .5 });
    gsap.from('#openBtn', { y: 16, autoAlpha: 0, duration: 1, ease: 'expo.out', delay: .9 });
  }

  function heroIn() {
    const tl = gsap.timeline({ delay: .2 });
    tl.fromTo('.std__bg', { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power2.out' })
      .from('.fl--tl', { x: -80, y: -80, rotate: '-=20', autoAlpha: 0, duration: 1.8, ease: 'expo.out' }, .1)
      .from('.fl--tr', { x: 80, y: -80, rotate: '+=20', autoAlpha: 0, duration: 1.8, ease: 'expo.out' }, .2)
      .from('.std__k, .std__c > .divider', { y: 16, autoAlpha: 0, duration: 1, stagger: .1, ease: 'expo.out' }, .4)
      .fromTo('.sn', { clipPath: 'inset(-30% 100% -30% -10%)' }, { clipPath: 'inset(-30% -10% -30% -10%)', duration: 1.6, stagger: .45, ease: 'power2.inOut' }, .6)
      .from('.std__amp', { autoAlpha: 0, scale: .5, duration: .8, ease: 'back.out(2)' }, 1.2)
      .from('.std__sub', { autoAlpha: 0, y: 14, duration: 1, ease: 'expo.out' }, 1.8)
      .from('.scratch', { autoAlpha: 0, y: 24, duration: 1.1, ease: 'expo.out' }, 2)
      .from('.count div', { autoAlpha: 0, y: 20, duration: .9, stagger: .07, ease: 'expo.out' }, 2.2);
  }

  /* =========================================================
     SCRATCH TO REVEAL THE DATE
     ========================================================= */
  (function scratch() {
    const box = $('.scratch__box'), c = $('#scratchCv'), g = c.getContext('2d', { willReadFrequently: true });
    let w, h, down = false, last = null, moves = 0, done = false;
    function paint() {
      const dpr = Math.min(devicePixelRatio || 1, 2); w = box.clientWidth; h = box.clientHeight;
      c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#B08A4A'); gr.addColorStop(.25, '#EBD5A2'); gr.addColorStop(.5, '#C4A062'); gr.addColorStop(.75, '#F4E4BC'); gr.addColorStop(1, '#A7824A');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 70; i++) { g.fillStyle = `rgba(255,255,255,${rand(0, .35)})`; g.fillRect(rand(0, w), rand(0, h), 1, 1); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.strokeRect(9.5, 9.5, w - 19, h - 19);
      g.fillStyle = 'rgba(110,40,55,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'italic 600 24px "Cormorant Garamond", serif'; g.fillText('Scratch here', w / 2, h / 2 - 8);
      g.font = '500 10px Cinzel, serif'; g.fillText('✦  OUR WEDDING DATE  ✦', w / 2, h / 2 + 20);
    }
    const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function scratchTo(p) {
      g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 40;
      g.beginPath(); g.moveTo((last || p).x, (last || p).y); g.lineTo(p.x, p.y); g.stroke();
      last = p;
      if (++moves % 6 === 0) check();
    }
    function check() {
      const d = g.getImageData(0, 0, c.width, c.height).data; let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { n++; if (d[i] < 40) clear++; }
      if (clear / n > .5) finish();
    }
    function finish() {
      if (done) return; done = true;
      $('#scratch').classList.add('is-done');
      const r = box.getBoundingClientRect();
      burstPetals(70, r.left + r.width / 2, r.top + r.height / 2);
      if (hasGsap) {
        gsap.to(c, { opacity: 0, duration: .7, onComplete: () => c.remove() });
        gsap.fromTo('.scratch__under strong', { scale: .85 }, { scale: 1, duration: 1.1, ease: 'elastic.out(1, .5)' });
      } else c.remove();
    }
    c.addEventListener('pointerdown', e => { down = true; last = null; c.setPointerCapture(e.pointerId); scratchTo(pos(e)); });
    c.addEventListener('pointermove', e => { if (down) scratchTo(pos(e)); });
    const up = () => { down = false; last = null; if (!done) check(); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    paint();
    if (document.fonts) document.fonts.ready.then(() => { if (!done) paint(); });
    let rw = innerWidth; addEventListener('resize', () => { if (!done && innerWidth !== rw) { rw = innerWidth; paint(); } });
  })();

  /* ---------- live countdown ---------- */
  const target = new Date(W.weddingDate).getTime();
  const units = { d: $('[data-u=d]'), h: $('[data-u=h]'), m: $('[data-u=m]'), s: $('[data-u=s]') };
  function tick() {
    let t = Math.max(0, target - Date.now());
    const d = Math.floor(t / 864e5); t -= d * 864e5;
    const h = Math.floor(t / 36e5); t -= h * 36e5;
    const m = Math.floor(t / 6e4); t -= m * 6e4;
    const s = Math.floor(t / 1e3);
    units.d.textContent = String(d).padStart(2, '0');
    units.h.textContent = String(h).padStart(2, '0');
    units.m.textContent = String(m).padStart(2, '0');
    units.s.textContent = String(s).padStart(2, '0');
  }
  tick(); setInterval(tick, 1000);

  /* =========================================================
     RENDER SECTIONS
     ========================================================= */
  const grid = $('#eventsGrid');
  W.events.forEach(ev => {
    const el = document.createElement('article');
    el.className = 'ev rv';
    el.innerHTML = `<div class="ev__img"></div>
      <p class="ev__tag">${esc(ev.tag)}</p>
      <h3 class="ev__name">${esc(ev.name)}</h3>
      <div class="ev__meta">
        <p><small>DATE</small>${esc(ev.date)}</p>
        <p><small>TIME</small>${esc(ev.time)}</p>
        <p><small>VENUE</small>${esc(ev.venue)}</p>
      </div>
      <p class="ev__dress">${esc(ev.dress)} ${(ev.swatch || []).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</p>`;
    $('.ev__img', el).appendChild(photoTag(ev.photo, ev.name));
    grid.appendChild(el);
  });

  const stage = $('#preStage');
  W.preWedding.slice(0, 7).forEach((p, i) => {
    const f = document.createElement('div'); f.className = 'zf';
    const inner = document.createElement('div'); inner.className = 'zf__in';
    inner.appendChild(photoTag(p, 'Pre-wedding photo ' + (i + 1), false));
    f.appendChild(inner); stage.appendChild(f);
  });

  const lbList = [];
  function lbButton(slot, alt) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Open photo');
    b.appendChild(photoTag(slot, alt));
    const idx = lbList.length; lbList.push(slot);
    b.addEventListener('click', () => openLb(idx));
    return b;
  }
  [['memHis', W.memories.his, W.couple.groom], ['memHer', W.memories.her, W.couple.bride]].forEach(([id, list, who]) => {
    const run = $('#' + id);
    const btns = list.map((s, i) => lbButton(s, `${who} memory ${i + 1}`));
    btns.forEach(b => run.appendChild(b));
    btns.forEach((b, i) => { const c = document.createElement('button'); c.type = 'button'; c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); c.appendChild(photoTag(list[i], '')); c.addEventListener('click', () => b.click()); run.appendChild(c); });
  });

  const gal = $('#galGrid');
  W.gallery.forEach((s, i) => { const b = lbButton(s, 'Gallery photo ' + (i + 1)); b.classList.add('rv'); gal.appendChild(b); });

  const lb = $('#lb'), lbImg = $('#lbImg'); let lbI = 0;
  function showLb() { const s = lbList[lbI]; lbImg.onerror = () => { lbImg.onerror = null; lbImg.src = s.fallback; }; lbImg.src = s.src; }
  function openLb(i) { lbI = i; showLb(); lb.hidden = false; if (hasGsap) gsap.fromTo(lbImg, { scale: .94, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: 'expo.out' }); }
  const closeLb = () => { lb.hidden = true; };
  const step = d => { lbI = (lbI + d + lbList.length) % lbList.length; showLb(); };
  $('#lbX').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => step(-1));
  $('#lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let lx = null;
  lb.addEventListener('touchstart', e => { lx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (lx == null) return; const dx = e.changedTouches[0].clientX - lx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); lx = null; });

  (function film() {
    const sec = $('#film'), v = $('#filmVideo');
    if (!W.video || !W.video.film) return;
    v.preload = 'metadata';
    v.addEventListener('loadedmetadata', () => { sec.hidden = false; if (window.ScrollTrigger) ScrollTrigger.refresh(); }, { once: true });
    v.addEventListener('error', () => sec.remove(), { once: true });
    v.src = W.video.film;
    let songWasOn = false;
    $('#filmPlay').addEventListener('click', () => { sec.classList.add('is-playing'); v.play(); });
    v.addEventListener('play', () => { if (!song.paused) { songWasOn = true; song.pause(); } });
    v.addEventListener('pause', () => { if (songWasOn) { song.play().catch(() => {}); songWasOn = false; } });
    v.addEventListener('ended', () => sec.classList.remove('is-playing'));
  })();

  const KEY = 'blessings:' + W.couple.hashtag;
  const wall = $('#blessWall');
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const bcard = b => `<div class="bcard"><span class="diya"></span><p>“${esc(b.text)}”</p><small>${esc(b.name)}</small></div>`;
  wall.innerHTML = [...saved(), ...W.blessings].map(bcard).join('');
  $('#blessForm').addEventListener('submit', e => {
    e.preventDefault();
    const b = { name: $('#bName').value.trim(), text: $('#bText').value.trim() };
    if (!b.name || !b.text) return;
    const list = saved(); list.unshift(b);
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (err) {}
    wall.insertAdjacentHTML('afterbegin', bcard(b));
    const r = wall.firstElementChild.getBoundingClientRect();
    burstPetals(40, r.left + 40, r.top);
    if (hasGsap) gsap.from(wall.firstElementChild, { y: 30, opacity: 0, duration: .8, ease: 'expo.out' });
    e.target.reset();
  });

  let guests = 2;
  $('#rEvents').innerHTML = W.events.map(ev => `<label><input type="checkbox" value="${esc(ev.name)}" checked /><b>${esc(ev.name)}</b></label>`).join('');
  $('#gMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); $('#gNum').textContent = guests; });
  $('#gPlus').addEventListener('click', () => { guests = Math.min(10, guests + 1); $('#gNum').textContent = guests; });
  $$('input[name=att]').forEach(r => r.addEventListener('change', () => {
    const yes = $('input[name=att]:checked').value === 'yes';
    $('#guestsRow').style.display = yes ? '' : 'none';
    $('#eventsRow').style.display = yes ? '' : 'none';
  }));
  $('#rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#rName').value.trim(); if (!n) return;
    const yes = $('input[name=att]:checked').value === 'yes';
    const evs = $$('#rEvents input:checked').map(i => i.value);
    const names = `${W.couple.groom} & ${W.couple.bride}`;
    $('#doneTitle').textContent = yes ? 'See you there!' : 'You will be missed';
    $('#doneText').textContent = yes
      ? `Thank you, ${n}. We have saved ${guests} seat${guests > 1 ? 's' : ''} for you${evs.length ? ' at the ' + evs.join(', ') : ''}. ${names} cannot wait to celebrate with you.`
      : `Thank you for letting us know, ${n}. Your blessings mean the world to ${names}.`;
    const msg = [`RSVP for ${names}'s wedding`, `Name: ${n}`, `Contact: ${$('#rContact').value.trim() || '-'}`, `Attending: ${yes ? 'Yes' : 'No'}`];
    if (yes) msg.push(`Guests: ${guests}`, `Events: ${evs.join(', ') || '-'}`);
    const m = $('#rMsg').value.trim(); if (m) msg.push(`Message: ${m}`);
    $('#doneWa').href = `https://wa.me/${W.rsvpWhatsApp}?text=${encodeURIComponent(msg.join('\n'))}`;
    e.target.hidden = true;
    const done = $('#rsvpDone'); done.hidden = false; requestAnimationFrame(() => done.classList.add('is-on'));
    if (yes) burstPetals(80, innerWidth / 2, innerHeight / 2);
  });

  $('#map').src = `https://maps.google.com/maps?q=${encodeURIComponent(W.venue.mapQuery)}&z=14&output=embed`;
  $('#dirBtn').href = W.venue.directions;

  /* =========================================================
     SCROLL ANIMATIONS (light, transform/opacity only)
     ========================================================= */
  if (!hasGsap || !window.ScrollTrigger || reduce) { $$('.rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }

  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: 'power3.out' }) });
  $$('.head').forEach(h => gsap.from(h.children, { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));

  gsap.from('.sheet', { y: 60, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.sheet', start: 'top 85%' } });
  gsap.from('.sfl', { scale: .7, opacity: 0, duration: 1.6, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.sheet', start: 'top 70%' } });
  gsap.from('.ganesha', { scale: .6, opacity: 0, duration: 1.2, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.sheet', start: 'top 70%' } });
  gsap.fromTo('.arch path', { strokeDasharray: 4000, strokeDashoffset: 4000 }, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.sheet', start: 'top 70%' } });

  gsap.to('.std__c', { y: 80, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.std', start: 'center top', end: 'bottom top', scrub: true } });
  gsap.from('.mem__side', { y: 80, opacity: 0, duration: 1.3, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: '.mem__cols', start: 'top 85%' } });
  gsap.from('.rsvp__card', { y: 60, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.rsvp', start: 'top 75%' } });
  gsap.from('.venue__art', { x: -40, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.venue__wrap', start: 'top 80%' } });
  gsap.from('.venue__info > *', { y: 30, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.venue__wrap', start: 'top 80%' } });
  gsap.from('.close__c > *', { y: 30, opacity: 0, duration: 1.2, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.close', start: 'top 65%' } });
  gsap.from('.fl--cl', { x: -60, y: 60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.close', start: 'top 70%' } });
  gsap.from('.fl--cr', { x: 60, y: -60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.close', start: 'top 70%' } });

  // pre-wedding zoom-through
  const scales = [4, 5, 6, 5, 6, 8, 9];
  const ztl = gsap.timeline({ scrollTrigger: { trigger: '.pre', start: 'top top', end: 'bottom bottom', scrub: .6 } });
  $$('.zf').forEach((f, i) => ztl.to(f, { scale: scales[i] || 6, ease: 'none', duration: 1 }, 0));
  ztl.to('.pre__title', { opacity: 1, ease: 'none', duration: .25 }, .72);
})();
