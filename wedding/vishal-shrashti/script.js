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

  /* ---------- text bindings ---------- */
  $$('[data-c]').forEach(el => {
    const k = el.dataset.c;
    const v = k === 'groom' || k === 'bride' ? W.couple[k] : get(k);
    if (v != null) el.textContent = v;
  });
  $$('[data-ini]').forEach(el => el.textContent = W.couple.initials[+el.dataset.ini]);
  document.title = `${W.couple.groom} & ${W.couple.bride} · Wedding Invitation`;

  /* ---------- images: your file first, placeholder if missing ---------- */
  function setImg(img, slot, onFallback) {
    if (!slot) { img.remove(); return; }
    let triedFallback = false;
    img.decoding = 'async';
    img.addEventListener('error', () => {
      if (!triedFallback && slot.fallback) { triedFallback = true; onFallback && onFallback(); img.src = slot.fallback; }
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
    setImg(img, W.assets[key], () => img.parentElement.classList.add('is-fallback'));
    if (key === 'seal') img.addEventListener('load', () => $('#seal').classList.add('has-img'), { once: true });
  });

  /* ---------- background videos (shown only if the file exists) ---------- */
  function initVideo(v) {
    const src = W.video && W.video[v.dataset.video];
    if (!src) { v.remove(); return; }
    v.addEventListener('error', () => v.remove(), { once: true });
    v.addEventListener('loadeddata', () => { v.classList.add('is-on'); v.play().catch(() => {}); }, { once: true });
    v.preload = 'auto'; v.src = src;
  }

  /* ---------- petals (pink + blue) ---------- */
  const cv = $('#petals'), ctx = cv.getContext('2d');
  let petals = [], PW = 0, PH = 0, DPR = 1;
  const COLORS = ['#F2C4CD', '#E9A9B7', '#F7DDE2', '#B9CFE8', '#9DB9DC', '#FFFFFF'];
  function sizeCanvas() { DPR = Math.min(devicePixelRatio || 1, 2); PW = innerWidth; PH = innerHeight; cv.width = PW * DPR; cv.height = PH * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  sizeCanvas(); addEventListener('resize', sizeCanvas);
  const makePetal = (burst, x, y) => ({
    x: x ?? rand(0, PW), y: y ?? rand(-PH, -10), s: rand(6, 13), r: rand(0, 6.28), vr: rand(-.04, .04),
    vx: burst ? rand(-7, 7) : rand(-.4, .5), vy: burst ? rand(-11, -3) : rand(.5, 1.3), sway: rand(0, 6.28),
    c: COLORS[(Math.random() * COLORS.length) | 0], life: burst ? 1 : -1, burst
  });
  for (let i = 0; i < (innerWidth < 600 ? 14 : 24); i++) petals.push(makePetal(false, undefined, rand(0, innerHeight)));
  function burstPetals(n = 90, x = PW / 2, y = PH / 2) { for (let i = 0; i < n; i++) petals.push(makePetal(true, x + rand(-60, 60), y + rand(-30, 30))); }
  function drawPetals() {
    ctx.clearRect(0, 0, PW, PH);
    petals = petals.filter(p => {
      p.sway += .02; p.r += p.vr;
      if (p.burst) { p.vy += .18; p.vx *= .985; p.life -= .006; }
      p.x += p.vx + Math.sin(p.sway) * .5; p.y += p.vy;
      if (!p.burst && p.y > PH + 20) { p.y = -20; p.x = rand(0, PW); }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.burst ? Math.max(p.life, 0) : .8;
      ctx.fillStyle = p.c; ctx.beginPath();
      ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .6, p.s * .6, 0, p.s); ctx.bezierCurveTo(-p.s * .6, p.s * .6, -p.s * .9, -p.s * .5, 0, -p.s);
      ctx.fill(); ctx.restore();
      return !p.burst || (p.life > 0 && p.y < PH + 40);
    });
    requestAnimationFrame(drawPetals);
  }
  if (!reduce) drawPetals();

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
    else if (wantMusic && !musicBtn.classList.contains('is-off') && !musicBtn.hidden) song.play().catch(() => {});
  });

  /* =========================================================
     ENVELOPE
     ========================================================= */
  const intro = $('#intro');
  let opened = false;
  function openInvite() {
    if (opened) return; opened = true;
    playSong();
    if (!hasGsap || reduce) { reveal(); return; }
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl.to('#hint', { opacity: 0, y: 10, duration: .4, ease: 'power2.out' })
      .to('.seal__ring', { opacity: 0, duration: .3 }, 0)
      .to('.env__shade', { opacity: 0, duration: .8 }, .9)
      .to('#seal', { scale: .9, duration: .18, ease: 'power2.in' }, .05)
      .to('#seal', { scale: 1, duration: .3, ease: 'back.out(3)' })
      .add(() => $('#seal').classList.add('is-broken'))
      .to('.seal__half--l', { xPercent: -28, rotate: -26, duration: .5, ease: 'power2.out' }, '-=.05')
      .to('.seal__half--r', { xPercent: 28, rotate: 24, duration: .5, ease: 'power2.out' }, '<')
      .to('.seal__half', { y: () => innerHeight * .7, opacity: 0, duration: 1.1, ease: 'power2.in' }, '-=.15')
      .to('#envFront', { opacity: 0, y: 30, duration: .8, ease: 'power2.inOut' }, '<')
      .to('#fl1', { xPercent: -40, yPercent: -40, opacity: 0, duration: 1.6 }, '<')
      .to('#fl2', { xPercent: 40, yPercent: 40, opacity: 0, duration: 1.6 }, '<')
      .add(() => burstPetals(70, innerWidth / 2, innerHeight * .45), '-=1.2')
      .to('#flapT', { rotateX: 180, duration: 1.6 }, '-=1.3')
      .to('#flapL', { rotateY: -180, duration: 1.5 }, '-=.95')
      .to('#flapR', { rotateY: 180, duration: 1.5 }, '<.08')
      .to('#flapB', { rotateX: -180, duration: 1.5 }, '-=1.15')
      .fromTo('#envCard', { scale: .88, y: 40 }, { scale: 1, y: 0, duration: 1.6, ease: 'expo.out' }, '-=1.2')
      .to('.flap', { opacity: 0, duration: .5 }, '-=.4')
      .to('#envCard', { scale: () => Math.max(innerWidth / $('#envCard').offsetWidth, innerHeight / $('#envCard').offsetHeight) * 1.15, duration: 1.5, ease: 'power3.in' }, '+=.5')
      .to('.env__inside', { opacity: 0, duration: .4 }, '<1.1')
      .add(reveal, '-=.35')
      .to('#envCard', { opacity: 0, duration: .5 }, '-=.35');
  }
  function reveal() {
    document.body.classList.remove('is-sealed');
    window.scrollTo(0, 0);
    $$('[data-video]').forEach(initVideo);
    if (hasGsap && !reduce) {
      gsap.to(intro, { opacity: 0, duration: 1, delay: .25, ease: 'power2.out', onComplete: () => intro.remove() });
      heroIn();
    } else { intro.remove(); }
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 300);
  }
  $('#seal').addEventListener('click', openInvite);
  let ty = null;
  intro.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  intro.addEventListener('touchend', e => { if (ty != null && ty - e.changedTouches[0].clientY > 60) openInvite(); ty = null; });
  addEventListener('keydown', e => { if (!opened && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openInvite(); } });

  if (hasGsap && !reduce) {
    gsap.from('.env__front > *', { y: 30, opacity: 0, duration: 1.4, stagger: .15, ease: 'expo.out', delay: .4 });
    gsap.from('#seal', { scale: 0, rotate: -40, duration: 1.2, ease: 'back.out(1.6)', delay: .7 });
    gsap.from('#hint', { opacity: 0, duration: 1, delay: 1.5 });
    gsap.from('#fl1', { xPercent: -30, yPercent: -30, opacity: 0, duration: 2, ease: 'expo.out', delay: .2 });
    gsap.from('#fl2', { xPercent: 30, yPercent: 30, opacity: 0, duration: 2, ease: 'expo.out', delay: .35 });
  }

  function heroIn() {
    const tl = gsap.timeline({ delay: .1 });
    tl.fromTo('.hero__media', { scale: 1.25 }, { scale: 1, duration: 3.2, ease: 'expo.out' })
      .fromTo('.bars i:first-child', { scaleY: 7.5 }, { scaleY: 1, transformOrigin: '50% 0', duration: 1.8, ease: 'expo.inOut' }, 0)
      .fromTo('.bars i:last-child', { scaleY: 7.5 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 1.8, ease: 'expo.inOut' }, 0)
      .from('.hero__k span', { yPercent: 110, duration: 1.2, ease: 'expo.out' }, .9)
      .fromTo('.hn', { clipPath: 'inset(-30% 100% -30% -15%)' }, { clipPath: 'inset(-30% -15% -30% -15%)', duration: 2, stagger: .55, ease: 'power2.inOut' }, 1.1)
      .from('.hero__amp', { opacity: 0, scale: .4, duration: 1, ease: 'back.out(2)' }, 1.9)
      .from('.hero__date', { opacity: 0, y: 20, letterSpacing: '.6em', duration: 1.6, ease: 'expo.out' }, 2.6)
      .from('.hero__cue', { opacity: 0, duration: 1 }, 3.1);
  }

  /* =========================================================
     SCRATCH TO REVEAL THE DATE
     ========================================================= */
  (function scratch() {
    const box = $('.scratch__box'), c = $('#scratchCv'), g = c.getContext('2d', { willReadFrequently: true });
    let w, h, dpr, down = false, last = null, moves = 0, done = false;
    function paint() {
      dpr = Math.min(devicePixelRatio || 1, 2); w = box.clientWidth; h = box.clientHeight;
      c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#A9824A'); gr.addColorStop(.25, '#E9D2A0'); gr.addColorStop(.5, '#BF9A5E'); gr.addColorStop(.75, '#F3E3B9'); gr.addColorStop(1, '#9E7841');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 60; i++) { g.fillStyle = `rgba(255,255,255,${rand(0, .35)})`; g.fillRect(rand(0, w), rand(0, h), 1, 1); }
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.strokeRect(10.5, 10.5, w - 21, h - 21);
      g.fillStyle = 'rgba(28,43,69,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'italic 500 26px "Cormorant Garamond", serif'; g.fillText('Scratch here', w / 2, h / 2 - 8);
      g.font = '500 10px Montserrat, sans-serif'; g.fillText('✦  THE BIG DAY  ✦', w / 2, h / 2 + 22);
    }
    const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function scratchTo(p) {
      g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 44;
      g.beginPath(); g.moveTo((last || p).x, (last || p).y); g.lineTo(p.x, p.y); g.stroke();
      g.beginPath(); g.arc(p.x, p.y, 22, 0, 6.29); g.fill();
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
      burstPetals(80, r.left + r.width / 2, r.top + r.height / 2);
      if (hasGsap) {
        gsap.to(c, { opacity: 0, duration: .8, onComplete: () => c.remove() });
        gsap.fromTo('.scratch__under strong', { scale: .85 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1, .5)' });
        gsap.fromTo('.count div', { y: 20, scale: .9 }, { y: 0, scale: 1, duration: 1, stagger: .08, ease: 'back.out(2)' });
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
  // events
  const track = $('#eventsTrack');
  W.events.forEach((ev, i) => {
    const el = document.createElement('article');
    el.className = 'ev';
    el.innerHTML = `<div class="ev__img"></div>
      <div class="ev__c">
        <p class="ev__no">${String(i + 1).padStart(2, '0')} / ${String(W.events.length).padStart(2, '0')}</p>
        <p class="ev__tag">${esc(ev.tag)}</p>
        <h3 class="ev__name">${esc(ev.name)}</h3>
        <div class="ev__meta">
          <p><small>Date</small><span>${esc(ev.date)}</span></p>
          <p><small>Time</small><span>${esc(ev.time)}</span></p>
          <p><small>Venue</small><span>${esc(ev.venue)}</span></p>
          <p><small>Dress</small><span class="ev__dress">${esc(ev.dress)} ${(ev.swatch || []).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span></p>
        </div>
      </div>`;
    $('.ev__img', el).appendChild(photoTag(ev.photo, ev.name));
    track.appendChild(el);
  });

  // pre-wedding zoom frames
  const stage = $('#preStage');
  W.preWedding.slice(0, 7).forEach((p, i) => {
    const f = document.createElement('div'); f.className = 'zf';
    const inner = document.createElement('div'); inner.className = 'zf__in';
    inner.appendChild(photoTag(p, 'Pre-wedding photo ' + (i + 1), i > 0));
    f.appendChild(inner); stage.appendChild(f);
  });

  // memories: two endless columns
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

  // gallery
  const gal = $('#galGrid');
  W.gallery.forEach((s, i) => { const b = lbButton(s, 'Gallery photo ' + (i + 1)); b.classList.add('rv'); gal.appendChild(b); });

  // lightbox
  const lb = $('#lb'), lbImg = $('#lbImg'); let lbI = 0;
  function showLb() { const s = lbList[lbI]; lbImg.onerror = () => { lbImg.onerror = null; lbImg.src = s.fallback; }; lbImg.src = s.src; }
  function openLb(i) { lbI = i; showLb(); lb.hidden = false; if (hasGsap) gsap.fromTo(lbImg, { scale: .92, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'expo.out' }); }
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

  // film (only if video/film.mp4 exists)
  (function film() {
    const sec = $('#film'), v = $('#filmVideo');
    if (!W.video || !W.video.film) return;
    v.preload = 'metadata';
    v.addEventListener('loadedmetadata', () => { sec.hidden = false; if (window.ScrollTrigger) ScrollTrigger.refresh(); }, { once: true });
    v.addEventListener('error', () => sec.remove(), { once: true });
    v.src = W.video.film;
    let songWasOn = false;
    $('#filmPlay').addEventListener('click', () => {
      sec.classList.add('is-playing');
      songWasOn = !song.paused; if (songWasOn) song.pause();
      v.play();
    });
    v.addEventListener('ended', () => { sec.classList.remove('is-playing'); if (songWasOn) song.play().catch(() => {}); });
    v.addEventListener('pause', () => { if (songWasOn && !v.ended) song.play().catch(() => {}); });
    v.addEventListener('play', () => { if (!song.paused) { songWasOn = true; song.pause(); } });
  })();

  // blessings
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
    if (hasGsap) gsap.from(wall.firstElementChild, { y: 30, opacity: 0, scale: .95, duration: .9, ease: 'expo.out' });
    e.target.reset();
  });

  // RSVP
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
    if (yes) burstPetals(90, innerWidth / 2, innerHeight / 2);
  });

  // venue
  $('#map').src = `https://maps.google.com/maps?q=${encodeURIComponent(W.venue.mapQuery)}&z=14&output=embed`;
  $('#dirBtn').href = W.venue.directions;

  /* =========================================================
     SCROLL ANIMATIONS
     ========================================================= */
  if (!hasGsap || !window.ScrollTrigger || reduce) { $$('.rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }

  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }) });

  gsap.to('.hero__c', { yPercent: 30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.invite__bg img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.invite', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.venue__bg img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.venue', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.close__bg img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.from('.close__c > *', { y: 40, opacity: 0, duration: 1.4, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.close', start: 'top 60%' } });
  gsap.from('.venue__card > *', { y: 40, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.venue', start: 'top 60%' } });
  gsap.from('.mem__name', { opacity: 0, scale: .7, duration: 1.4, stagger: .2, ease: 'expo.out', scrollTrigger: { trigger: '.mem__cols', start: 'top 70%' } });
  gsap.from('.mem__side', { y: 120, opacity: 0, duration: 1.6, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.mem__cols', start: 'top 85%' } });
  ['.events__head', '.mem__head', '.gal__head', '.bless__head'].forEach(s =>
    gsap.from(`${s} > *`, { y: 50, opacity: 0, duration: 1.3, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%' } }));
  gsap.from('.bcard', { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#blessWall', start: 'top 88%' } });
  gsap.from('.rsvp__card', { y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.rsvp', start: 'top 75%' } });
  gsap.from('.film__frame', { scale: .85, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.film', start: 'top 75%' } });

  // events: pinned horizontal scroll on wide screens
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.events', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    gsap.to('#eventsBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.events', start: 'top top', end: () => '+=' + dist(), scrub: true } });
    $$('.ev__img img').forEach(img => gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.ev'), containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }));
    $$('.ev__c').forEach((c, i) => i && gsap.from(c.children, { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c.closest('.ev'), containerAnimation: move, start: 'left 70%' } }));
  });
  mm.add('(max-width: 900px)', () => {
    $$('.ev').forEach(ev => {
      gsap.from(ev, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: ev, start: 'top 88%' } });
      gsap.fromTo($('.ev__img img', ev), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: ev, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  // pre-wedding zoom-through
  const scales = [4, 5, 6, 5, 6, 8, 9];
  const ztl = gsap.timeline({ scrollTrigger: { trigger: '.pre', start: 'top top', end: 'bottom bottom', scrub: true } });
  $$('.zf').forEach((f, i) => ztl.to(f, { scale: scales[i] || 6, ease: 'none', duration: 1 }, 0));
  ztl.to('.pre__title', { opacity: 1, ease: 'none', duration: .25 }, .72);

})();
