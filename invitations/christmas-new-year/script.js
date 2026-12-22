/* =========================================================
   A Christmas Evening · the snow-globe invitation
   ========================================================= */
(() => {
  const C = window.INVITE, A = window.ART, FX = window.FX, M = window.MUSIC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const isMob = () => innerWidth < 760;
  const qs = new URLSearchParams(location.search);
  const type = C.events[qs.get('type')] ? qs.get('type') : C.eventType;
  const E = C.events[type] || C.events.office;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const setText = (sel, t) => { const el = $(sel); if (el) el.textContent = t; };
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const blob = svg => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  $('#defs').innerHTML = A.DEFS;

  let lenis = null;
  if (!RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(150, 33);
    lenis.stop();
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  // scroll-linked reveal: eases in with the scroll, never pops
  const reveal = (targets, trigger, o = {}) => {
    if (RM) return;
    gsap.fromTo(targets, { y: o.y ?? 40, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'none', stagger: o.stagger ?? .1,
      scrollTrigger: { trigger, start: o.start || 'top 95%', end: o.end || 'top 60%', scrub: 1 }
    });
  };

  /* ---------- dates & names ---------- */
  const tz = C.timeZone, start = new Date(E.date), end = new Date(E.end || E.date);
  const fmt = o => new Intl.DateTimeFormat('en-IN', { timeZone: tz, ...o }).format(start);
  const dateLong = fmt({ day: 'numeric', month: 'long', year: 'numeric' });
  const dayMonth = fmt({ day: 'numeric', month: 'long' });
  const weekday = fmt({ weekday: 'long' });
  const year = +fmt({ year: 'numeric' });
  const timeStr = d => new Intl.DateTimeFormat('en-IN', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(d).toUpperCase();
  const rawName = (qs.get('name') || '').replace(/[<>]/g, '').trim().slice(0, 32);
  const guest = rawName ? rawName.replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()) : '';
  const first = guest.split(' ')[0];

  /* ---------- icons ---------- */
  const IC = {
    arrive: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><path d="M15 12h.01" stroke-width="3"/>',
    dinner: '<circle cx="13" cy="12" r="5"/><path d="M2 4v5a2 2 0 0 0 2 2v9M4 4v4M6 4v5a2 2 0 0 1-2 2M22 4c-2 0-3 2-3 5v3h3v8"/>',
    games: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
    gift: '<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8S10 3 7.5 4 9 8 12 8zM12 8s2-5 4.5-4S15 8 12 8z"/>',
    photo: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    spark: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    calendar: '<path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    dress: '<path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c0 2-2 3-4 3S8 5 8 3z"/>',
    letter: '<path d="M3 6h18v13H3zM3 6l9 7 9-7"/>',
    flake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>',
  };
  const ico = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || IC.spark}</svg>`;

  /* ---------- decor images (built once, shared) ---------- */
  const SPRAY = [blob(A.spray(0)), blob(A.spray(1)), blob(A.spray(2))];
  const GARLAND = blob(isMob() ? A.garland(820, 170, 2, { sag: 60 }) : A.garland(1600, 190, 4));
  const WREATH = blob(A.wreath(120));
  const stars = (n, seed = 1) => {
    let s = seed, o = '';
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const tw = r() < .35;
      o += `<circle cx="${(r() * 1000).toFixed(1)}" cy="${(r() * 560).toFixed(1)}" r="${(r() * 1.3 + .4).toFixed(2)}" fill="#fff" opacity="${(.35 + r() * .6).toFixed(2)}"${tw ? ` class="tw" style="--d:${(r() * 3).toFixed(2)}s;--t:${(2 + r() * 3).toFixed(1)}s"` : ''}/>`;
    }
    return `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice">${o}</svg>`;
  };

  /* =========================================================
     CONTENT
     ========================================================= */
  document.title = (guest ? `${guest}, you’re invited · ` : 'You’re invited · ') + E.kicker;
  setText('#plaque', guest ? `For ${first}` : 'For You');
  setText('#kicker', E.kicker);
  // hero title: plain words split into letters; the *gold* word animates as one piece
  $('#heroTitle').innerHTML = E.title.split(' ').map(w => {
    if (/^\*.*\*$/.test(w)) return `<span class="w"><em class="ch">${esc(w.replace(/\*/g, ''))}</em></span>`;
    return `<span class="w">${[...w].map(c => `<span class="ch">${esc(c)}</span>`).join('')}</span>`;
  }).join(' ');
  setText('#hostLine', E.hostLine);
  setText('#metaDate', `${weekday.slice(0, 3)}, ${dateLong} · ${timeStr(start)}`);
  setText('#metaVenue', C.venue.name);
  setText('#cdCap', E.countdownCaption);

  setText('#guestName', guest || 'Guest');
  setText('#coverName', first || 'you');
  setText('#cardFront', E.cardFront);
  setText('#cardYear', `CHRISTMAS ${year}`);
  $('#letterBody').innerHTML = E.letter.map(p => `<p class="letter-p">${esc(p)}</p>`).join('');
  if (guest) { const s = $('#seatLine'); s.textContent = E.seatLine; s.hidden = false; }
  setText('#signoff', E.signoff); setText('#signature', E.signature);

  $('#galH').innerHTML = E.galleryTitle;
  setText('#rsvpLead', `Kindly reply by ${C.rsvpBy}, so we can save you a seat (and a plate).`);
  setText('#replyTo', E.host);
  setText('#pmYear', year);
  $('#rFood').innerHTML = '<option value="">Choose one</option>' + C.foodOptions.map(f => `<option>${esc(f)}</option>`).join('');
  if (guest) $('#rName').value = guest;

  const V = C.venue;
  setText('#vName', V.name); setText('#vAddr', V.address); setText('#vNote', V.note);
  $('#dirBtn').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(V.name + ', ' + V.address);
  $('#mapFrame').src = V.mapEmbed;

  setText('#yOld', year);
  const ny = String(year + 1), oy = String(year);
  // the reel rolls the last digit (2026 → 2027) when the clock strikes twelve
  setText('#yNewHead', ny.slice(0, -1)); setText('#yR1', oy.slice(-1)); setText('#yR2', ny.slice(-1));
  $('#years').setAttribute('aria-label', `Thank you, ${year}. Hello, ${year + 1}.`);
  setText('#closing', E.closing);
  const cr = C.credit;
  if (cr && cr.name) $('#credit').innerHTML = `${esc(cr.text)} <a href="${esc(cr.url)}" target="_blank" rel="noopener">${esc(cr.name)}</a>`;

  const SS = C.secretSanta, showSanta = SS.enabled && E.santa;
  // the gift budget in the guest's own money: rupees in India (the phone's time zone
  // says so), dollars anywhere else. ?region=in or ?region=world shows either one.
  const inIndia = (() => {
    const r = (qs.get('region') || '').toLowerCase();
    if (r) return r === 'in' || r === 'india';
    try { return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (_) { return false; }
  })();
  const B = SS.budget, price = typeof B === 'string' ? B.replace(/^.*·\s*/, '') : (inIndia ? B.india : B.world) || B.world || B.india;
  if (showSanta) {
    $('#santa').hidden = false;
    setText('#santaBudget', 'Gift budget · ' + price); setText('#santaIntro', SS.intro);
    $('#santaRules').innerHTML = SS.rules.map(r => `<li>${esc(r)}</li>`).join('');
  }

  /* ---------- decor placement ---------- */
  $('#introGarland').src = GARLAND; $('#heroGarland').src = GARLAND; $('#boardGarland').src = GARLAND;
  $$('.ispray').forEach((el, i) => { el.src = SPRAY[i ? 2 : 0]; });
  $$('.dspray').forEach((el, i) => { el.src = SPRAY[i % 3]; });
  $('#cardWreath').src = WREATH; $('#doorWreath').src = WREATH;
  $('#cardSpray').src = SPRAY[1];
  $('#introBokeh').innerHTML = Array.from({ length: isMob() ? 10 : 18 }, () => {
    const s = 30 + Math.random() * 120;
    return `<span style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${(.12 + Math.random() * .3).toFixed(2)};--t:${(7 + Math.random() * 8).toFixed(1)}s;--x:${((Math.random() - .5) * 60).toFixed(0)}px;--y:${((Math.random() - .5) * 50).toFixed(0)}px"></span>`;
  }).join('');
  $('#heroStars').innerHTML = stars(110, 3);
  $('#exStars').innerHTML = stars(80, 5);
  $('#finStars').innerHTML = stars(140, 9);

  /* =========================================================
     THE VILLAGE (hero + inside the globe + finale)
     ========================================================= */
  const SCENE = A.scene();
  // depth layers, back to front; the *Fx layers hold only the twinkling lights
  const ORDER = ['mountains', 'far', 'village', 'villageFx', 'square', 'squareFx', 'front'];
  const DEPTH = { mountains: .12, far: .25, village: .45, villageFx: .45, square: .7, squareFx: .7, front: 1 };
  const isFx = n => /Fx$/.test(n);
  // inside the globe: a sky, framed on the tree; still art and lights in separate svgs
  {
    const vb = 'viewBox="440 262 720 720" preserveAspectRatio="xMidYMid slice"';
    const sky = `<defs><linearGradient id="gGlobeSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03131b"/><stop offset=".55" stop-color="#0b3c46"/><stop offset="1" stop-color="#1a6553"/></linearGradient></defs><rect x="0" y="0" width="1600" height="1000" fill="url(#gGlobeSky)"/><circle cx="1040" cy="370" r="34" fill="#fbf3dc"/><circle cx="1040" cy="370" r="80" fill="#fbf3dc" opacity=".12"/>`;
    $('#globeScene').innerHTML =
      `<svg ${vb}>${sky}${SCENE.mountains}${SCENE.far}${SCENE.village}</svg><svg class="fxl" ${vb}>${SCENE.villageFx}</svg>` +
      `<svg ${vb}>${SCENE.square}</svg><svg class="fxl" ${vb}>${SCENE.squareFx}</svg><svg ${vb}>${SCENE.front}</svg>`;
  }

  let heroMode = null, qt = null, opened = false;
  function heroModeNow() { const a = innerWidth / innerHeight; return a >= 1.2 && innerWidth >= 700 ? 'side' : 'stack'; }
  function buildHero() {
    const mode = heroModeNow();
    if (mode === heroMode) return false;
    heroMode = mode;
    const vb = mode === 'side' ? '-520 -300 1900 1300' : '400 286 800 740';
    const par = 'xMidYMax meet';
    $('#heroLayers').innerHTML = ORDER.map(n => `<svg class="ly${isFx(n) ? ' ly--fx' : ''}" data-d="${DEPTH[n]}" viewBox="${vb}" preserveAspectRatio="${par}">${SCENE[n]}</svg>`).join('');
    $('#hero').classList.toggle('hero--side', mode === 'side');
    qt = null;
    return true;
  }
  buildHero();
  // the words stand above the village, never on it. Short phones: the village sits a
  // little lower (its foot is in the fade). Still no room (tablets, short laptop
  // windows): the words shrink a little.
  function seatHero() {
    const hero = $('#hero'), L = $('#heroLayers'), T = $('#heroText');
    const W = hero.clientWidth, H = hero.clientHeight;
    let s = 0, line;
    if (heroMode === 'stack') {
      const k = Math.min(W / 800, H / 740);
      line = H - (1026 - 396) * k;                     // the tree's star, in the 400 286 800 740 view
      s = Math.max(0, Math.min(96, T.offsetTop + T.offsetHeight + 14 - line));
      line += s;
    } else {
      line = H - (1000 - 606) * Math.min(W / 1900, H / 1300);   // roofs and tall pines under the words
    }
    L.style.top = s + 'px'; L.style.bottom = -s + 'px';
    const z = Math.max(.74, Math.min(1, (line - 14 - T.offsetTop) / T.offsetHeight));
    gsap.set(T, { scale: z, transformOrigin: heroMode === 'stack' ? '50% 0' : '0 0' });
  }
  seatHero();
  // the finale town is a still backdrop (its lights drawn, not animated); CSS dims it
  $('#finTown').innerHTML = `<svg viewBox="0 340 1600 488" preserveAspectRatio="xMidYMax slice">${SCENE.mountains}${SCENE.far}${SCENE.village}${SCENE.villageFx}</svg>`;

  // mouse parallax on the hero
  if (FINE && !RM) addEventListener('pointermove', e => {
    if (!opened || scrollY > innerHeight) return;
    if (!qt) qt = $$('#heroLayers .ly').map(l => ({ d: +l.dataset.d, x: gsap.quickTo(l, 'x', { duration: 1.2, ease: 'power3.out' }) }));
    const mx = e.clientX / innerWidth - .5;
    qt.forEach(q => q.x(mx * q.d * -34));
  }, { passive: true });

  /* ---------- countdown on the baubles ---------- */
  const cdEls = Object.fromEntries($$('#cd b').map(b => [b.dataset.u, b]));
  let cdTimer;
  function tickCD() {
    const now = Date.now(), diff = start - now;
    if (diff <= 0) {
      clearInterval(cdTimer);
      const live = now < end;
      $('#cd').outerHTML = `<p class="cd-done">${live ? 'It’s happening right now. Come on in! ✨' : 'Thank you for celebrating with us.'}</p>`;
      setText('#cdCap', '');
      return;
    }
    const v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
    for (const k in v) { const t = String(v[k]).padStart(2, '0'); if (cdEls[k].textContent !== t) cdEls[k].textContent = t; }
  }
  cdTimer = setInterval(tickCD, 1000); tickCD();

  /* =========================================================
     INTRO · shake the globe, dive inside
     ========================================================= */
  const globeSnow = FX.globe($('#globeSnow'));
  const musicBtn = $('#musicBtn');
  function setMusicUI(on) {
    musicBtn.setAttribute('aria-pressed', on);
    musicBtn.setAttribute('aria-label', on ? 'Background music is on. Turn off' : 'Background music is off. Turn on');
    setText('#musicTxt', on ? 'Music on' : 'Music off');
  }
  musicBtn.addEventListener('click', async () => setMusicUI(await M.set(!M.on)));
  addEventListener('music', e => setMusicUI(e.detail));   // e.g. the phone would not let the song resume

  let floatTw;
  function introIn() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.intro__garland', { opacity: 1, y: 0, duration: 1.4, startAt: { y: -50 } }, 0)
      .to('.ispray', { opacity: 1, duration: 1.6, stagger: .15 }, .2)
      .to('#introKicker', { opacity: 1, y: 0, duration: 1, startAt: { y: 14 } }, .5)
      .to('#globe', { opacity: 1, scale: 1, duration: 1.4, startAt: { scale: .86 } }, .4)
      .to('#openBtn', { opacity: 1, y: 0, duration: 1, startAt: { y: 14 } }, 1)
      .to('.intro__hint', { opacity: 1, duration: 1 }, 1.2);
    if (!RM) floatTw = gsap.to('#globe', { y: -8, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
    setTimeout(() => globeSnow.shake(.25), 900);
  }

  function heroIn(instant) {
    const chars = $$('#heroTitle .ch');
    if (RM || instant) { gsap.set(['#heroText > *', chars], { opacity: 1, y: 0 }); return; }
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('#kicker', { opacity: 0, y: 16, duration: .9 }, 0)
      .from(chars, { opacity: 0, y: 40, rotateX: -70, duration: 1, stagger: .028 }, .1)
      .from(['#hostLine', '.hero__meta'], { opacity: 0, y: 16, duration: .9, stagger: .12 }, .7)
      .from('.bb', { opacity: 0, y: -70, duration: 1.3, ease: 'elastic.out(1,.55)', stagger: .1 }, .9)
      .from(['#cdCap', '.scroll-hint'], { opacity: 0, y: 10, duration: .8, stagger: .15 }, 1.4);
  }

  function unlock() {
    $('#intro').classList.add('gone');
    document.body.classList.remove('is-locked');
    musicBtn.classList.add('show');
    opened = true;
    globeSnow.stop();
    // some phones let the page scroll under the intro: always start at the top
    scrollTo(0, 0);
    if (lenis) { lenis.scrollTo(0, { immediate: true, force: true }); lenis.start(); }
    ScrollTrigger.refresh();
  }

  let shook = false;
  async function openGlobe() {
    if (shook) return; shook = true;
    M.set(true).then(setMusicUI);
    if (floatTw) floatTw.kill();
    globeSnow.shake(1.4);
    if (RM) { gsap.to('#intro', { opacity: 0, duration: .5, onComplete: () => { unlock(); heroIn(true); } }); return; }
    const ball = $('#globeBall'), g = $('#globe');
    // keep the zoom on the GPU: no re-drawing of the globe at every step
    g.style.willChange = 'transform';
    const gb = g.getBoundingClientRect(), bb = ball.getBoundingClientRect();
    // zoom around the centre of the glass ball
    const ox = (bb.left + bb.width / 2 - gb.left) / gb.width * 100, oy = (bb.top + bb.height / 2 - gb.top) / gb.height * 100;
    const k = Math.max(innerWidth, innerHeight) * 1.5 / bb.width;
    const dx = innerWidth / 2 - (bb.left + bb.width / 2), dy = innerHeight / 2 - (bb.top + bb.height / 2);
    gsap.set('#hero', { autoAlpha: 1 });
    gsap.set('#heroLayers', { scale: 1.3, transformOrigin: '50% 70%' });
    gsap.set('#heroText', { opacity: 0 });
    const tl = gsap.timeline();
    tl.to(g, { keyframes: { rotation: [0, -9, 8, -6, 5, -3, 0] }, transformOrigin: '50% 85%', duration: 1.1, ease: 'sine.inOut' }, 0)
      .add(() => globeSnow.shake(1.2), .35)
      .to(['#openBtn', '.intro__hint', '#introKicker'], { opacity: 0, y: 10, duration: .5, stagger: .05 }, 0)
      .to('.intro__garland', { y: -80, opacity: 0, duration: 1, ease: 'power2.in' }, 1)
      .to('.ispray', { opacity: 0, scale: 1.15, duration: 1, ease: 'power2.in' }, 1)
      .to('.globe__base, .globe__shadow', { opacity: 0, duration: .5 }, 1.25)
      .to(g, { scale: k, x: dx, y: dy, transformOrigin: `${ox}% ${oy}%`, duration: 1.7, ease: 'power3.in' }, 1.25)
      .to('.globe__glass', { opacity: 0, duration: .8 }, 1.7)
      .to('#flash', { opacity: 1, duration: .45, ease: 'power1.in' }, 2.55)
      .add(() => { unlock(); heroIn(); gsap.set('#heroText', { opacity: 1 }); }, 3.0)
      .to('#heroLayers', { scale: 1, duration: 2.4, ease: 'power3.out' }, 3.0)
      .to('#flash', { opacity: 0, duration: 1.1, ease: 'power2.out' }, 3.0);
  }
  $('#openBtn').addEventListener('click', openGlobe);
  $('#globe').addEventListener('click', openGlobe);

  const skip = qs.has('open');
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (skip) { gsap.set('#intro', { autoAlpha: 0 }); unlock(); heroIn(true); return; }
    introIn();
  });

  /* =========================================================
     SCROLL STORY
     ========================================================= */
  // hero: the camera drifts as you leave the globe. Far layers lag behind the
  // page and the front layer moves with it, so the bottom edge never opens up.
  let htl = null;
  function heroScroll() {
    if (RM) return;
    if (htl) htl.revert();
    htl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    htl.to('#heroText', { y: -90, opacity: 0, ease: 'none' }, 0)
      .to('.hero__sky', { y: 120, ease: 'none' }, 0)
      .to('.scroll-hint', { opacity: 0, ease: 'none', duration: .3 }, 0);
    $$('#heroLayers .ly').forEach(l => htl.to(l, { y: (1 - +l.dataset.d) * 170, ease: 'none' }, 0));
  }
  heroScroll();

  /* ---------- the card opens ---------- */
  (() => {
    reveal(['.cardsec__kicker', '#xcard'], '#greeting', { start: 'top 90%', end: 'top 20%', y: 60 });
    const lines = ['.salute', '.invited', ...$$('.letter-p'), '#seatLine', '.sign'].map(s => typeof s === 'string' ? $(s) : s).filter(el => el && !el.hidden);
    if (RM) { gsap.set('#xcover', { rotateY: -180, opacity: 0 }); return; }
    const mob = () => isMob();
    gsap.set(lines, { opacity: 0, y: 14 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#greeting', start: 'top top', end: '+=180%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.to('.pin-hint', { opacity: 0, duration: .1 }, 0)
      .to('#xcover', { rotateY: () => mob() ? -165 : -180, duration: 1, ease: 'power1.inOut' }, .05)
      .to('#xcard', { xPercent: () => mob() ? 0 : 50, duration: 1, ease: 'power1.inOut' }, .05)
      .to('#xcover', { opacity: () => mob() ? 0 : 1, duration: .35, ease: 'none' }, .55)
      .to(lines, { opacity: 1, y: 0, duration: .5, stagger: .12, ease: 'none' }, .75)
      .to({}, { duration: .4 });
  })();

  /* ---------- advent calendar ---------- */
  (() => {
    const santaDoor = showSanta
      ? { k: 'Secret Santa', v: price, n: 'Bring one wrapped surprise', i: 'gift' }
      : { k: 'Bring along', v: 'Your best wish', n: 'for the year ahead', i: 'spark' };
    const D = [
      { k: 'The date', v: dayMonth, n: `${weekday}, ${year}`, i: 'calendar' },
      { k: 'The time', v: timeStr(start), n: `until ${timeStr(end)}`, i: 'clock' },
      { k: 'The venue', v: V.name.split(',')[0], n: V.address.split(',').slice(-2).join(',').trim(), i: 'pin' },
      { k: 'Dress code', v: E.dress, n: E.dressNote, i: 'dress' },
      { k: 'Kindly reply by', v: C.rsvpBy, n: 'on WhatsApp, below', i: 'letter' },
      santaDoor,
    ];
    const NUM = [24, 7, 12, 3, 18, 25];
    const COL = [['#c82c3a', '#6e0f1b'], ['#1f7a57', '#0a3324'], ['#c82c3a', '#6e0f1b'], ['#1f7a57', '#0a3324'], ['#c82c3a', '#6e0f1b'], ['#1f7a57', '#0a3324']];
    $('#doors').innerHTML = D.map((d, i) => `<div class="door">
      <div class="door__in"><span class="door__ic">${ico(d.i)}</span><span class="door__k">${esc(d.k)}</span><span class="door__v">${esc(d.v)}</span><span class="door__n">${esc(d.n)}</span></div>
      <div class="door__leaf" style="--c1:${COL[i][0]};--c2:${COL[i][1]}"><div class="door__face">${ico('flake')}<b>${NUM[i]}</b><i></i></div><div class="door__backf"></div></div>
    </div>`).join('');
    const leaves = $$('.door__leaf'), ins = $$('.door__in > *');
    reveal(['#details .sec-head > *', '#board'], '#details', { start: 'top 90%', end: 'top 25%' });
    // An open door stands almost square to the board and narrows as it swings,
    // so it never lies over the next door's details.
    const OPEN = { rotateY: -96, scaleX: .5 };
    if (RM) { gsap.set(leaves, OPEN); return; }
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#details', start: 'top top', end: '+=210%', pin: true, scrub: 1, anticipatePin: 1 } });
    leaves.forEach((l, i) => {
      const at = i * .5;
      tl.to(l, { ...OPEN, duration: .6, ease: 'power2.inOut' }, at)
        .from($$('.door__in > *', l.parentNode), { opacity: 0, y: 10, stagger: .06, duration: .3, ease: 'none' }, at + .25);
    });
    tl.to({}, { duration: .5 });
  })();

  /* ---------- the Christmas Express ---------- */
  (() => {
    const stops = $('#stops'), world = $('#world');
    stops.innerHTML = E.agenda.map((a, i) => `<li class="stop">
      <div class="stop__card"><span class="stop__time">${ico(a.icon)}${esc(a.time)}</span><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>
      <div class="stop__art">${A.stop(i)}</div></li>`).join('');
    $('#train').innerHTML = A.train();
    const wheels = $$('#train .wheel').map(w => { const [cx, cy] = w.dataset.c.split(',').map(Number); return { w, cx, cy }; });
    let W = 0;
    function size() {
      const vw = innerWidth, sw = isMob() ? Math.min(vw * .86, 360) : Math.max(360, vw * .34);
      const lead = isMob() ? vw * .9 : vw * .62;
      stops.style.left = lead + 'px';
      $$('.stop').forEach(s => s.style.setProperty('--sw', sw + 'px'));
      W = lead + E.agenda.length * sw + vw * .25;
      world.style.width = W + 'px';
      // snowy hills with pines and cottages, drawn at real pixel width
      const H = 400; let s = '';
      s += `<path d="M0 ${H}V220${Array.from({ length: Math.ceil(W / 300) + 1 }, (_, i) => `Q${i * 300 + 150} ${200 + (i % 2 ? -40 : 30)} ${(i + 1) * 300} 220`).join('')}V${H}Z" fill="url(#gSnowFar)" opacity=".9"/>`;
      for (let x = 20; x < W; x += 70 + (x * 7 % 50)) s += A.pine(x, 250 + (x * 13 % 30), 70 + (x * 11 % 60), { tiers: 3, c1: '#123f35', c2: '#082a22' });
      s += `<path d="M0 ${H}V300${Array.from({ length: Math.ceil(W / 420) + 1 }, (_, i) => `Q${i * 420 + 210} ${280 + (i % 2 ? 30 : -24)} ${(i + 1) * 420} 300`).join('')}V${H}Z" fill="url(#gSnow)"/>`;
      $('#exHills').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:${W}px">${s}</svg>`;
    }
    size();
    // rebuild only when the width really changes (not when a phone's address bar hides)
    let lastW = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; size(); } });
    const sky = $('#exSky'), rail = $('#rail');
    const head = $('#evening .sec-head');
    // rail, wheels and sky follow the same smoothed progress as the scenery,
    // so the wheels never stop while the hills are still gliding
    let lastP = -1;
    const track = p => {
      if (Math.abs(p - lastP) < 1e-4) return; lastP = p;
      sky.style.setProperty('--night', clamp01((p - .12) / .4).toFixed(3));
      sky.style.setProperty('--mid', clamp01((p - .62) / .3).toFixed(3));
      const dist = p * (W - innerWidth);
      rail.style.backgroundPosition = `0 0, ${(-dist).toFixed(1)}px 0`;
      const rot = ((dist * 1.2) % 360).toFixed(1);
      wheels.forEach(({ w, cx, cy }) => w.setAttribute('transform', `rotate(${rot} ${cx} ${cy})`));
    };
    const tl = gsap.timeline({
      onUpdate() { track(this.progress()); },
      scrollTrigger: { trigger: '#evening', start: 'top top', end: () => '+=' + (W - innerWidth) * 1.15, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true }
    });
    tl.to(world, { x: () => -(W - innerWidth), ease: 'none' }, 0)
      .to(head, { opacity: 0, y: -30, ease: 'none', duration: .08 }, .02);
    reveal('#evening .sec-head > *', '#evening', { start: 'top 85%', end: 'top 30%' });
    if (!RM) $$('.stop').forEach(st => {
      gsap.fromTo($('.stop__card', st), { opacity: 0, y: 40, scale: .9 }, {
        opacity: 1, y: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: st, containerAnimation: tl, start: 'left 92%', end: 'left 55%', scrub: true }
      });
    });
  })();

  /* ---------- memories on a string of lights ---------- */
  const G = C.gallery;
  (() => {
    const host = $('#strings');
    let cols = 0, lastWc = 0;
    function build() {
      const c = innerWidth < 560 ? 2 : innerWidth < 980 ? 3 : 4;
      const Wc = host.clientWidth - 24;
      if (c === cols && Wc === lastWc) return false;
      cols = c; lastWc = Wc;
      const pw = Math.min(250, Wc / c * .78), sag = Math.min(46, Wc * .05);
      let html = '';
      for (let r = 0; r * c < G.length; r++) {
        const items = G.slice(r * c, r * c + c);
        const yAt = x => { const t = x / Wc; return 10 + 4 * sag * t * (1 - t); };
        let bulbs = '';
        for (let x = 24; x < Wc; x += Math.max(46, Wc / 18)) bulbs += `<span class="sbulb" style="left:${x}px;top:${yAt(x)}px;--c:${['#ffd47a', '#ff6b78', '#fff3d6', '#8ef0c0'][Math.round(x / 50) % 4]};--d:${(x % 7) * .4}s"></span>`;
        html += `<div class="srow" style="--rh:${pw * 1.32 + sag + 60}px"><svg class="srow__wire" viewBox="0 0 ${Wc} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10Q${Wc / 2} ${10 + 2 * sag} ${Wc} 10" stroke="#3b2f24" stroke-width="1.6" fill="none"/></svg>${bulbs}`;
        items.forEach((g, i) => {
          const idx = r * c + i, x = (i + .5) / c * Wc, rot = ((idx * 37) % 9) - 4;
          html += `<button class="pol" type="button" data-i="${idx}" aria-label="Open photo: ${esc(g.caption)}" style="left:${x}px;top:${yAt(x) - 8}px;--pw:${pw}px"><span class="pol__swing" style="--r:${rot}deg;--d:${(idx % 4) * .7}s;--t:${4.5 + (idx % 3)}s"><span class="pol__pin"></span><span class="pol__frame"><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async" width="400" height="400"><span class="pol__cap">${esc(g.caption)}</span></span></span></button>`;
        });
        html += '</div>';
      }
      rowTweens.forEach(t => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
      host.innerHTML = html;
      rowTweens = RM ? [] : $$('.srow', host).map(row =>
        gsap.fromTo($$('.pol', row), { y: -90, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', stagger: .12, scrollTrigger: { trigger: row, start: 'top 95%', end: 'top 50%', scrub: 1 } }));
      return true;
    }
    let rowTweens = [];
    build();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (build()) ScrollTrigger.refresh(); }, 200); });
    reveal('#gallery .sec-head > *', '#gallery');
    host.addEventListener('click', e => { const b = e.target.closest('.pol'); if (b) openLB(+b.dataset.i); });
  })();

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg');
  let cur = 0, lastFocus = null;
  function showLB(i) {
    cur = (i + G.length) % G.length;
    lbImg.style.opacity = 0;
    setTimeout(() => { lbImg.src = G[cur].src; lbImg.alt = G[cur].alt; setText('#lbCap', G[cur].caption); setText('#lbCount', `${cur + 1} / ${G.length}`); lbImg.style.opacity = 1; }, 140);
  }
  function openLB(i) { lastFocus = document.activeElement; showLB(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); $('#lbClose').focus(); }
  function closeLB() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); lastFocus && lastFocus.focus(); }
  $('#lbClose').onclick = closeLB; $('#lbPrev').onclick = () => showLB(cur - 1); $('#lbNext').onclick = () => showLB(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    else if (e.key === 'ArrowRight') showLB(cur + 1);
    else if (e.key === 'ArrowLeft') showLB(cur - 1);
    else if (e.key === 'Tab') { const f = $$('button', lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let tx = 0, ty = 0;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showLB(cur + (dx < 0 ? 1 : -1)); });

  /* ---------- Secret Santa: unwrap ---------- */
  if (showSanta) (() => {
    const B = A.giftBox();
    $('#gbase').innerHTML = B.base; $('#glid').innerHTML = B.lid; $('#gbow').innerHTML = B.bow;
    const wrap = $('#gtagwrap'), tag = $('#gtag'), box = $('#gbox');
    // the tag's slot is as tall as the tag; measured again whenever layout settles
    const slot = () => { wrap.style.height = tag.scrollHeight + 'px'; };
    slot();
    ScrollTrigger.addEventListener('refreshInit', slot);
    reveal(['#santa .sec-head > *', '#gboxwrap'], '#santa', { start: 'top 90%', end: 'top 25%' });
    if (RM) { gsap.set('#gbow', { opacity: 0 }); gsap.set('#glid', { opacity: 0 }); return; }
    gsap.set(tag, { yPercent: 101 });
    let burst = false;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#santa', start: 'top top', end: '+=170%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => { if (self.progress > .5 && !burst) { burst = true; const r = $('#gboxwrap').getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + 10, 80); } if (self.progress < .3) burst = false; }
      }
    });
    // while the tag is still inside, the box sits in the middle of the screen;
    // it settles down as the tag rises out of it
    tl.fromTo(box, { y: () => -wrap.offsetHeight / 2 }, { y: 0, duration: .55, ease: 'power2.out', immediateRender: true }, .45)
      .to('#gbow', { scale: .2, rotation: 50, opacity: 0, y: -40, duration: .3, ease: 'power2.in' }, 0)
      .to('#glid', { yPercent: -230, xPercent: 55, rotation: 26, duration: .4, ease: 'power2.out' }, .2)
      .to('#glid', { opacity: 0, duration: .12 }, .4)
      .to(tag, { yPercent: 0, duration: .55, ease: 'power2.out' }, .45)
      .to({}, { duration: .3 });
  })();

  /* ---------- venue: the door swings open ---------- */
  (() => {
    $('#doorFrame').innerHTML = A.doorFrame();
    $('#doorLeaf').innerHTML = A.doorLeaf();
    $('#doorLeaf').appendChild($('#doorWreath'));
    $('#doorWreath').style.cssText = 'left:50%;top:18%;width:64%;margin-left:-32%';
    // a warm room with a tree, seen through the doorway
    $('#doorInside').innerHTML = `<svg viewBox="0 0 220 300" aria-hidden="true"><rect width="220" height="300" fill="#ffcf7a" opacity=".2"/><circle cx="110" cy="120" r="110" fill="url(#gWarm)"/>${A.pine(110, 290, 230, { tiers: 4, c1: '#17644a', snow: false })}${[[90, 150, 'cr'], [130, 175, 'go'], [100, 215, 'iv'], [140, 230, 'cr'], [75, 245, 'go'], [118, 120, 'go']].map(([x, y, c]) => A.bauble(x, y, 7, c)).join('')}${A.sparkle(110, 62, 12)}</svg>`;
    reveal('#venue .sec-head > *', '#venue');
    reveal(['.vlabel', '.vmap'], '.vinfo', { start: 'top 92%', end: 'top 55%', stagger: .15 });
    if (RM) { gsap.set('#doorLeaf', { rotateY: -70 }); $('#vdoor').style.setProperty('--spill', 1); return; }
    gsap.timeline({ scrollTrigger: { trigger: '#vdoor', start: 'top 80%', end: 'center 40%', scrub: 1 } })
      .to('#doorLeaf', { rotateY: -74, ease: 'power1.inOut' }, 0)
      .to('#vdoor', { '--spill': 1, ease: 'none' }, 0);
  })();

  /* ---------- RSVP: the reply card ---------- */
  $('#stamp').innerHTML = A.stamp();
  reveal('#rsvp .sec-head > *', '#rsvp');
  reveal('#rsvpForm', '#reply', { start: 'top 95%', end: 'top 55%', y: 60 });
  const form = $('#rsvpForm'), msg = $('#formMsg'), cond = $('#cond');
  const attendVal = () => (form.querySelector('input[name=attend]:checked') || {}).value;
  form.addEventListener('change', e => {
    if (e.target.name !== 'attend') return;
    const no = attendVal() === 'no';
    cond.classList.toggle('off', no);
    $$('input,select', cond).forEach(x => { x.disabled = no; });
    setTimeout(() => ScrollTrigger.refresh(), 650);
  });
  $$('[data-step]', form).forEach(b => b.addEventListener('click', () => { const g = $('#rGuests'); g.value = Math.min(10, Math.max(1, (+g.value || 1) + +b.dataset.step)); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid'));
    const name = $('#rName').value.trim(), att = attendVal(), guests = +$('#rGuests').value, food = $('#rFood').value, note = $('#rNote').value.trim();
    const fail = (el, t) => { msg.textContent = t; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus({ preventScroll: true }); } };
    if (name.length < 2) return fail($('#rName'), 'Please write your name, so we know who’s coming.');
    if (!att) return fail($('#attendSet input'), 'Please let us know if you can make it.');
    if (att === 'yes' && !(guests >= 1 && guests <= 10)) return fail($('#rGuests'), 'Number of guests should be between 1 and 10.');
    if (att === 'yes' && !food) return fail($('#rFood'), 'Please choose a food preference.');
    msg.textContent = '';
    const lines = att === 'yes'
      ? [`Hello ${E.host}! ✨`, `RSVP for ${E.kicker} on ${dateLong}`, '', `Name: ${name}`, 'Attending: Yes, with joy!', `Guests: ${guests}`, `Food preference: ${food}`]
      : [`Hello ${E.host},`, `RSVP for ${E.kicker} on ${dateLong}`, '', `Name: ${name}`, 'Attending: Sadly, I can’t make it this time.'];
    if (note) lines.push(`Note: ${note}`);
    lines.push('', att === 'yes' ? 'See you there! 🎄' : 'Wishing you a beautiful evening. 🎄');
    const num = String(C.hostWhatsApp).replace(/\D/g, '');
    const url = (num.length >= 10 ? `https://wa.me/${num}` : 'https://wa.me/') + '?text=' + encodeURIComponent(lines.join('\n'));
    const fn = name.split(' ')[0];
    setText('#sentTitle', att === 'yes' ? `Thank you, ${fn}!` : `We’ll miss you, ${fn}`);
    setText('#sentText', (att === 'yes' ? 'Your reply is sealed. ' : 'Thank you for letting us know. ') + 'Press send in WhatsApp and it reaches the host. If WhatsApp didn’t open, tap the button below.');
    $('#waLink').href = url;
    // try to open WhatsApp; the button in the thank-you panel always works (some phones block pop-ups)
    const go = () => { try { const w = window.open(url, '_blank'); if (w) w.opener = null; } catch (_) { } };
    const showSent = () => { form.hidden = true; $('#sent').hidden = false; ScrollTrigger.refresh(); };
    if (RM) { showSent(); go(); return; }
    // the card slips into an envelope, which flies off
    const env = $('#env'), er = env.getBoundingClientRect(), fr = form.getBoundingClientRect();
    const k = er.width * .82 / fr.width, dy = (er.top + er.height * .5) - (fr.top + fr.height / 2);
    const tl = gsap.timeline();
    tl.set(env, { opacity: 1, y: 40 })
      .to(env, { y: 0, duration: .4, ease: 'power2.out' }, 0)
      // shrink to the envelope's width, fold into thirds, slide in behind the front
      .to(form, { scale: k, y: dy, duration: .5, ease: 'power2.inOut' }, .1)
      .to(form, { scaleY: k * .3, duration: .3, ease: 'power2.in' }, .6)
      .to(form, { y: dy + er.height * .12, opacity: 0, duration: .25, ease: 'power1.in' }, .85)
      .to('#envFlap', { rotateX: 0, duration: .45, ease: 'power2.inOut' }, .75)
      .add(() => { if (att === 'yes') { const r = env.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 90); } }, 1.15)
      .to(env, { x: innerWidth * .6, y: -innerHeight * .5, rotation: 18, scale: .5, opacity: 0, duration: .9, ease: 'power2.in' }, 1.25)
      .add(() => { showSent(); gsap.fromTo('#sent', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8 }); go(); }, 1.9);
  });
  $('#againBtn').addEventListener('click', () => {
    $('#sent').hidden = true; form.hidden = false;
    gsap.set(form, { clearProps: 'all' }); gsap.set('#env', { clearProps: 'all' }); gsap.set('#envFlap', { clearProps: 'transform' });
    ScrollTrigger.refresh();
  });

  /* ---------- finale: midnight over the village ---------- */
  (() => {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r1 = big ? 80 : 86;
      ticks += `<line x1="${(100 + Math.sin(a) * r1).toFixed(1)}" y1="${(100 - Math.cos(a) * r1).toFixed(1)}" x2="${(100 + Math.sin(a) * 91).toFixed(1)}" y2="${(100 - Math.cos(a) * 91).toFixed(1)}" stroke="#D4AF37" stroke-width="${big ? 2.6 : .9}" opacity="${big ? 1 : .55}"/>`;
    }
    const num = (t, x, y) => `<text x="${x}" y="${y}" fill="#f3dc8a" font-family="Playfair Display,serif" font-size="15" font-weight="600" text-anchor="middle">${t}</text>`;
    $('#fclock').innerHTML = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="140" fill="url(#gStar)" class="fglow" opacity="0"/><circle cx="100" cy="100" r="98" fill="none" stroke="url(#gGoldF)" stroke-width="6"/><circle cx="100" cy="100" r="93" fill="#06261c" stroke="#f3dc8a" stroke-opacity=".4"/>${ticks}${num('XII', 100, 40)}${num('III', 164, 105)}${num('VI', 100, 170)}${num('IX', 36, 105)}
      <line class="fh" x1="100" y1="106" x2="100" y2="52" stroke="#FFF8EE" stroke-width="5" stroke-linecap="round"/><line class="fm" x1="100" y1="112" x2="100" y2="24" stroke="#D4AF37" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#B22234" stroke="#f3dc8a" stroke-width="1.5"/></svg>`;
    gsap.set('.fh', { rotation: -12, svgOrigin: '100 100' });
    gsap.set('.fm', { rotation: -90, svgOrigin: '100 100' });
    const parts = ['#fclock', '.finale__title .gold', '.finale__title em', '#years', '#closing', '.finale__btns', '#wishOut', '#credit'];
    if (RM) { gsap.set(['.fh', '.fm'], { rotation: 0 }); gsap.set('#reel', { yPercent: -50 }); return; }
    let fw = null, struck = false;
    const startFW = () => { if (fw) return; const launch = () => FX.rocket(innerWidth * (.12 + Math.random() * .76), innerHeight * (.12 + Math.random() * .3)); launch(); fw = setInterval(launch, isMob() ? 1300 : 900); };
    const stopFW = () => { clearInterval(fw); fw = null; };
    // the words and the town arrive while the section scrolls in (no empty screen),
    // then the screen holds while the clock strikes twelve
    gsap.timeline({ scrollTrigger: { trigger: '#finale', start: 'top 85%', end: 'top top', scrub: 1 } })
      .from('#finTown', { yPercent: 30, ease: 'none', duration: 1 }, 0)
      .from(parts, { opacity: 0, y: 30, stagger: .06, duration: .5, ease: 'none' }, .1);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#finale', start: 'top top', end: '+=120%', pin: true, scrub: 1, anticipatePin: 1,
        onUpdate: self => {
          const p = self.progress;
          if (p > .5 && !struck) { struck = true; startFW(); }
          if (p < .42 && struck) { struck = false; stopFW(); }
        },
        onLeaveBack: stopFW,
      }
    });
    tl.to('.fm', { rotation: 0, duration: .4, ease: 'power1.inOut' }, 0)
      .to('.fh', { rotation: 0, duration: .4, ease: 'power1.inOut' }, 0)
      .to('.fglow', { opacity: .9, duration: .1 }, .38)
      .to('#reel', { yPercent: -50, duration: .14, ease: 'back.out(2)' }, .42)
      .to({}, { duration: .45 });
    // keep fireworks going while the finale is on screen
    ScrollTrigger.create({ trigger: '#finale', start: 'top 60%', end: 'bottom top', onLeave: stopFW, onEnterBack: () => { if (struck) startFW(); } });
  })();

  /* ---------- make a wish, share, calendar ---------- */
  const WISHES = ['May your home be loud with laughter.', 'May every door you knock on open kindly.', 'May the people you love always be close.', 'May this year be gentle with you.', 'May you find magic in ordinary days.', 'May every goodbye become a see-you-soon.', 'May you be as warm to yourself as you are to others.'];
  let wi = Math.floor(Math.random() * WISHES.length);
  $('#wishBtn').addEventListener('click', () => {
    const r = $('#wishBtn').getBoundingClientRect(), out = $('#wishOut');
    FX.shoot(r.left + r.width / 2, r.top - 30);
    out.style.opacity = 0;
    setTimeout(() => { out.textContent = WISHES[wi++ % WISHES.length]; out.style.opacity = 1; }, 650);
  });
  let tt;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 2600); }
  $('#shareBtn').addEventListener('click', async () => {
    const u = new URL(location.href); u.searchParams.delete('name'); u.searchParams.delete('open'); u.searchParams.delete('region');
    const data = { title: E.kicker, text: `You’re invited: ${E.kicker} · ${dateLong}`, url: u.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(u.href); toast('Link copied. Share the joy! 🔗');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      const t = document.createElement('textarea'); t.value = u.href; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); toast('Link copied. Share the joy! 🔗'); } catch (_) { toast(u.href); }
      t.remove();
    }
  });
  $('#icsBtn').addEventListener('click', () => {
    const u = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const e = s => String(s).replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitation//EN', 'BEGIN:VEVENT', `UID:${start.getTime()}@invite`, `DTSTAMP:${u(new Date())}`, `DTSTART:${u(start)}`, `DTEND:${u(end)}`, `SUMMARY:${e(E.kicker + ' · ' + E.host)}`, `LOCATION:${e(V.name + ', ' + V.address)}`, `DESCRIPTION:${e(E.hostLine)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'invitation.ics'; document.body.appendChild(a); a.click(); a.remove();
    toast('Saved to your calendar. See you there! 📅');
  });

  /* ---------- pinned screens always fit the screen ----------
     On short phones and short laptop windows a pinned screen could be taller
     than the window, and its bottom would stay hidden while pinned. */
  const FITS = $$('.fit');
  function fitAll() {
    const avail = innerHeight - 24;
    FITS.forEach(el => {
      if (el.closest('[hidden]')) return;
      gsap.set(el, { scale: 1 });
      const pad = el.classList.contains('finale__content') ? 0 : 40;
      const k = Math.min(1, avail / (el.offsetHeight + pad));
      gsap.set(el, { scale: k });
    });
  }
  fitAll();
  ScrollTrigger.addEventListener('refreshInit', fitAll);

  /* ---------- in-page links go through Lenis ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { duration: 1.6 }); else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }));

  /* ---------- pause loops in sections far off screen ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '150px 0px' });
    $$('main > section').forEach(s => io.observe(s));
  }

  /* ---------- resize: only a real width change (rotation, window resize) re-lays
     the page. A phone's address bar showing or hiding changes only the height,
     and re-laying then made pinned screens jump mid-scroll. ---------- */
  // (ScrollTrigger refreshes by itself on real resizes and ignores the address bar.)
  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (buildHero()) { heroScroll(); ScrollTrigger.refresh(); } seatHero(); }, 250);
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { seatHero(); ScrollTrigger.refresh(); });
})();
