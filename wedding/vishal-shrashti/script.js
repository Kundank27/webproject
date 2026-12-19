/* =========================================================
   Vishal & Shrashti · invitation logic
   Everything is rendered from window.WEDDING (config.js)
   ========================================================= */
(() => {
  'use strict';
  const W = window.WEDDING;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), W);
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = () => innerWidth <= 900;
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger); else document.body.classList.add('no-gsap');

  /* ---------- photos: your file first, placeholder if it is missing ---------- */
  function setPhoto(img, ph) {
    if (!img || !ph) return;
    img.dataset.fb = ph.fallback || '';
    img.addEventListener('error', function onErr() {
      if (img.dataset.fb && img.src !== img.dataset.fb) img.src = img.dataset.fb;
      else img.removeEventListener('error', onErr);
    });
    img.src = ph.src || ph.fallback;
  }
  const photoTag = (ph, alt = '', cls = '', lazy = true) =>
    `<img ${cls ? `class="${cls}" ` : ''}data-src="${esc(ph.src || '')}" data-fallback="${esc(ph.fallback || '')}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} />`;
  function hydrate(root = document) {
    $$('img[data-src]', root).forEach(img => { setPhoto(img, { src: img.dataset.src, fallback: img.dataset.fallback }); img.removeAttribute('data-src'); });
  }

  /* ---------- text bindings ---------- */
  $$('[data-c]').forEach(el => {
    const key = el.dataset.c;
    const v = key === 'bride' || key === 'groom' ? W.couple[key] : get(key);
    if (v != null) el.textContent = v;
  });
  $$('[data-ini]').forEach(el => el.textContent = W.couple.initials[+el.dataset.ini]);
  $$('[data-photo]').forEach(img => setPhoto(img, W.photos[img.dataset.photo]));
  document.title = `${W.couple.groom} & ${W.couple.bride} · Wedding Invitation`;

  /* =========================================================
     PETALS
     ========================================================= */
  const pc = $('#petals'), pctx = pc.getContext('2d');
  let PW = 0, PH = 0;
  const petals = [];
  const PETAL_COLORS = ['#FFFDF8', '#F3E6D6', '#EAD3C3', '#E2C6B5', '#F6EEDF'];
  function fitPetals() { const d = Math.min(devicePixelRatio || 1, 2); PW = innerWidth; PH = innerHeight; pc.width = PW * d; pc.height = PH * d; pctx.setTransform(d, 0, 0, d, 0, 0); }
  fitPetals(); addEventListener('resize', fitPetals);
  function addPetal(burst) {
    const leaf = Math.random() < .22;
    petals.push({
      x: burst ? PW / 2 + rand(-80, 80) : rand(0, PW), y: burst ? PH * .45 + rand(-40, 40) : rand(-PH * .2, -20),
      vx: burst ? rand(-5, 5) : rand(-.3, .3), vy: burst ? rand(-7, -2) : rand(.5, 1.2),
      r: rand(0, 6.28), vr: rand(-.03, .03), s: rand(6, 13) * (leaf ? .9 : 1), ph: rand(0, 6.28), leaf,
      c: leaf ? (Math.random() < .5 ? '#7D8A5E' : '#65734A') : PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      burst
    });
  }
  let ambient = REDUCED ? 0 : (innerWidth < 600 ? 12 : 22);
  for (let i = 0; i < ambient; i++) { addPetal(false); petals[i].y = rand(0, PH); }
  function drawPetals(t) {
    pctx.clearRect(0, 0, PW, PH);
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      if (p.burst) { p.vy += .12; p.vx *= .985; } else { p.vx += Math.sin(t * .001 + p.ph) * .004; }
      p.x += p.vx + (p.burst ? 0 : Math.sin(t * .0012 + p.ph) * .35); p.y += p.vy; p.r += p.vr;
      if (p.y > PH + 30) { if (p.burst) { petals.splice(i, 1); continue; } p.y = -20; p.x = rand(0, PW); }
      const flip = Math.cos(t * .002 + p.ph);
      pctx.save(); pctx.translate(p.x, p.y); pctx.rotate(p.r); pctx.scale(1, .35 + Math.abs(flip) * .65);
      pctx.fillStyle = p.c; pctx.globalAlpha = .92;
      pctx.beginPath();
      if (p.leaf) { pctx.ellipse(0, 0, p.s * .35, p.s, 0, 0, 6.28); }
      else { pctx.moveTo(0, -p.s); pctx.bezierCurveTo(p.s * .9, -p.s * .6, p.s * .7, p.s * .7, 0, p.s); pctx.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .6, 0, -p.s); }
      pctx.fill();
      if (!p.leaf) { pctx.strokeStyle = 'rgba(183,165,139,.45)'; pctx.lineWidth = .6; pctx.stroke(); }
      pctx.restore();
    }
  }
  function burstPetals(n = 70) { if (REDUCED) return; for (let i = 0; i < n; i++) addPetal(true); }

  /* =========================================================
     MUSIC
     ========================================================= */
  const audio = $('#song'), musicBtn = $('#music');
  let musicOk = !!(W.music && W.music.src);
  if (musicOk) audio.src = W.music.src;
  audio.addEventListener('error', () => { musicOk = false; musicBtn.hidden = true; });
  const syncMusic = () => musicBtn.classList.toggle('is-on', !audio.paused);
  audio.addEventListener('play', syncMusic); audio.addEventListener('pause', syncMusic);
  function startMusic() {
    if (!musicOk) return;
    audio.volume = 0;
    const p = audio.play();
    if (p && p.then) p.then(() => {
      musicBtn.hidden = false;
      if (HAS_GSAP) gsap.to(audio, { volume: .7, duration: 3 }); else audio.volume = .7;
    }).catch(err => { musicBtn.hidden = !(err && err.name === 'NotAllowedError'); });
  }
  musicBtn.addEventListener('click', () => { audio.paused ? audio.play() : audio.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) { audio.pause(); audio._auto = true; } else if (!document.hidden && audio._auto) { audio.play(); audio._auto = false; } });

  /* =========================================================
     ENVELOPE OPENING
     ========================================================= */
  const intro = $('#intro'), env = $('#env'), main = $('#main');
  let opened = false;
  function openInvite() {
    if (opened) return; opened = true;
    env.classList.add('is-opening');
    startMusic();
    if (!HAS_GSAP || REDUCED) { reveal(); return; }
    gsap.set(env, { clearProps: 'transform' });
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.to(['#openBtn', '.intro__hint'], { opacity: 0, y: 10, duration: .4, ease: 'power2.out' })
      // seal: a press, then it cracks and falls away
      .to('#seal', { scale: .92, duration: .12, ease: 'power2.in' }, 0)
      .to('#seal', { scale: 1.06, duration: .18, ease: 'back.out(3)' })
      .to('.seal__half--l', { xPercent: -45, yPercent: 70, rotate: -38, opacity: 0, duration: 1, ease: 'power2.in' })
      .to('.seal__half--r', { xPercent: 45, yPercent: 80, rotate: 32, opacity: 0, duration: 1, ease: 'power2.in' }, '<')
      .to('#ribbon i', { scaleX: 0, opacity: 0, duration: .8, ease: 'power3.in', transformOrigin: '100% 50%' }, '<.1')
      // flap swings open in 3D
      .to('#flap', { rotateX: 180, duration: 1.2 }, '-=.45')
      .set('#flap', { zIndex: 1 }, '-=.62')
      // card rises out of the pocket
      .to('#envCard', { yPercent: -70, duration: 1.3, ease: 'power3.inOut' }, '-=.15')
      .to(['.intro__top', '.intro__names'], { opacity: 0, y: -10, duration: .7 }, '<')
      .set('#envCard', { zIndex: 9 })
      // envelope drops away, card comes forward
      .to(['.env__back', '.env__front', '#flap', '.env__flora'], { y: '60vh', opacity: 0, duration: 1, ease: 'power2.in' })
      .to('#envCard', { yPercent: -20, scale: MOBILE() ? 1.08 : 1.22, duration: 1.1, ease: 'power2.inOut' }, '<')
      .add(reveal, '-=.35');
  }
  function reveal() {
    document.body.classList.remove('is-sealed');
    main.removeAttribute('aria-hidden');
    scrollTo(0, 0);
    burstPetals(80);
    if (HAS_GSAP) {
      gsap.to(intro, { opacity: 0, duration: 1.2, ease: 'power2.out', onComplete: () => intro.remove() });
      heroIn();
      setTimeout(() => ScrollTrigger.refresh(), 300);
    } else intro.remove();
  }
  $('#openBtn').addEventListener('click', openInvite);
  $('#seal').addEventListener('click', openInvite);
  // a swipe up on the envelope also opens it
  let ty0 = null;
  $('#stage').addEventListener('touchstart', e => { ty0 = e.touches[0].clientY; }, { passive: true });
  $('#stage').addEventListener('touchend', e => { if (ty0 != null && ty0 - e.changedTouches[0].clientY > 50) openInvite(); ty0 = null; });

  if (HAS_GSAP && !REDUCED) {
    gsap.from('.env', { y: 80, rotate: -6, opacity: 0, duration: 1.6, ease: 'expo.out', delay: .2, clearProps: 'transform,opacity' });
    gsap.from(['.intro__top > *', '.intro__bottom > *'], { y: 20, opacity: 0, duration: 1.2, stagger: .12, ease: 'expo.out', delay: .5, clearProps: 'transform' });
    gsap.from('.fw', { scale: 0, rotate: -90, duration: 1.4, stagger: .1, ease: 'back.out(1.6)', delay: .9 });
  }

  function heroIn() {
    gsap.timeline()
      .fromTo('.hero__arch img', { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.6, ease: 'expo.out' })
      .from('.hero__archline', { opacity: 0, duration: 1 }, .5)
      .from('.hero__card', { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out' }, .2)
      .from('.hero__card > *:not(.corner)', { y: 18, opacity: 0, duration: .9, stagger: .07, ease: 'expo.out' }, .5)
      .fromTo('.hero__names .nm', { filter: 'blur(10px)' }, { filter: 'blur(0px)', duration: 1.4, stagger: .2, clearProps: 'filter' }, .8);
  }

  /* =========================================================
     COUNTDOWN
     ========================================================= */
  const cd = $$('#count b'), target = new Date(W.weddingDate).getTime();
  function tick() {
    let d = Math.max(0, target - Date.now());
    const v = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
    v.forEach((n, i) => { const s = String(n).padStart(2, '0'); if (cd[i].textContent !== s) cd[i].textContent = s; });
  }
  tick(); setInterval(tick, 1000);

  /* =========================================================
     FAMILIES
     ========================================================= */
  const famCard = (side, who) => {
    const f = W.families[side];
    return `<article class="fam__card rv">
      <div class="fam__photo">${photoTag(W.photos[side], who)}</div>
      <p class="fam__side">${esc(f.side)}</p>
      <p class="fam__name">${esc(who)}</p>
      <p class="fam__note">${esc(f.note)}</p>
      <p class="fam__parents">${esc(f.parents)}</p>
      <p class="fam__gp"><small>Grandchild of</small>${esc(f.grandparents)}</p>
    </article>`;
  };
  $('#famGrid').innerHTML = famCard('groom', W.couple.groom) + `<div class="fam__mid rv"><i></i><span>&amp;</span><i></i></div>` + famCard('bride', W.couple.bride);

  /* =========================================================
     LOVE STORY
     ========================================================= */
  $('#storyList').innerHTML = W.story.map((s, i) => `
    <div class="st-item">
      <figure class="polaroid" style="--r:${i % 2 ? 3 : -3}deg">${photoTag(s.photo, s.title)}<figcaption>${esc(s.year)}</figcaption></figure>
      <span class="st-dot"></span>
      <div class="st-txt"><p class="st-year">${esc(s.year)}</p><h3 class="st-title">${esc(s.title)}</h3><p>${esc(s.text)}</p></div>
    </div>`).join('');

  /* =========================================================
     PRE-WEDDING REEL
     ========================================================= */
  const track = $('#reelTrack');
  track.innerHTML = W.preWedding.map((p, i) => `
    <figure class="frame"><div class="frame__img">${photoTag(p.photo, p.caption)}</div>
    <span class="frame__no">${String(i + 1).padStart(2, '0')} / ${String(W.preWedding.length).padStart(2, '0')}</span>
    <figcaption>${esc(p.caption)}</figcaption></figure>`).join('');

  /* =========================================================
     EVENTS
     ========================================================= */
  const ICONS = {
    haldi: '<path d="M5 15h22c0 6-5 10-11 10S5 21 5 15z"/><path d="M16 4v5M8 7l2.5 3.5M24 7l-2.5 3.5M3 11l3 1.5M29 11l-3 1.5"/>',
    mehendi: '<path d="M16 28c-7-3-11-9-9-15 2-6 9-9 13-6 5 3 4 9 0 10-3 1-6-1-5-4"/><circle cx="16" cy="14" r="1.2"/>',
    sangeet: '<path d="M12 24V8l14-3v16"/><circle cx="9" cy="24" r="3"/><circle cx="23" cy="21" r="3"/>',
    wedding: '<path d="M16 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z"/><path d="M4 19h24c-1 5-6 9-12 9S5 24 4 19z"/>',
    reception: '<path d="M8 4h7l-1 8a2.6 2.6 0 0 1-5 0zM17 4h7l-1 8a2.6 2.6 0 0 1-5 0zM11.5 15v10M20.5 15v10M8 25h7M17 25h7"/>'
  };
  $('#eventsGrid').innerHTML = W.events.map(e => `
    <article class="ev rv">
      <div class="ev__ic"><svg viewBox="0 0 32 32">${ICONS[e.key] || ICONS.wedding}</svg></div>
      <p class="ev__tag">${esc(e.tag)}</p>
      <h3 class="ev__name">${esc(e.name)}</h3>
      <div class="ev__row"><small>Date</small><b>${esc(e.date)}</b></div>
      <div class="ev__row"><small>Time</small><b>${esc(e.time)}</b></div>
      <div class="ev__row"><small>Venue</small><b>${esc(e.venue)}</b></div>
      <p class="ev__txt">${esc(e.text)}</p>
      <p class="ev__dress">Dress code · ${esc(e.dress)} ${(e.swatch || []).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</p>
    </article>`).join('');

  /* =========================================================
     MEMORIES
     ========================================================= */
  const board = $('#memBoard'), pill = $('#memPill');
  const TAPES = ['rgba(101,115,74,.35)', 'rgba(217,203,182,.8)', 'rgba(183,165,139,.55)', 'rgba(232,201,185,.7)'];
  let memSide = 'her', memBusy = false;
  const memHTML = side => W.memories[side].map((m, i) => `
    <figure class="memo" style="--r:${[-4, 3, -2, 5][i % 4]}deg;--tape:${TAPES[i % 4]};--tr:${[3, -4, 6, -2][i % 4]}deg">${photoTag(m.photo, m.caption)}<figcaption>${esc(m.caption)}</figcaption></figure>`).join('');
  function placePill() {
    const b = $(`.mem__tabs button[data-side="${memSide}"]`);
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = `translateX(${b.offsetLeft - 5}px)`;
  }
  board.innerHTML = memHTML('her'); hydrate(board);
  placePill(); addEventListener('resize', placePill);
  document.fonts && document.fonts.ready.then(placePill);
  $$('.mem__tabs button').forEach(b => b.addEventListener('click', () => {
    const side = b.dataset.side;
    if (side === memSide || memBusy) return;
    memSide = side;
    $$('.mem__tabs button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    placePill();
    if (!HAS_GSAP || REDUCED) { board.innerHTML = memHTML(side); hydrate(board); return; }
    memBusy = true;
    gsap.to($$('.memo', board), {
      y: () => rand(40, 90), x: () => rand(-60, 60), rotate: () => rand(-25, 25), opacity: 0, duration: .45, stagger: .05, ease: 'power2.in',
      onComplete: () => {
        board.innerHTML = memHTML(side); hydrate(board);
        gsap.from($$('.memo', board), { y: -120, x: () => rand(-40, 40), rotate: () => rand(-30, 30), opacity: 0, duration: .9, stagger: .08, ease: 'back.out(1.4)', onComplete: () => { memBusy = false; } });
      }
    });
  }));

  /* =========================================================
     GALLERY + LIGHTBOX
     ========================================================= */
  $('#galGrid').innerHTML = W.gallery.map((g, i) => `<figure class="gal__item rv" data-i="${i}">${photoTag(g, 'Gallery photo ' + (i + 1))}</figure>`).join('');
  const lb = $('#lb'), lbImg = $('#lbImg');
  let lbI = 0;
  const lbShow = i => { lbI = (i + W.gallery.length) % W.gallery.length; const src = $(`.gal__item[data-i="${lbI}"] img`).currentSrc || $(`.gal__item[data-i="${lbI}"] img`).src; lbImg.src = src; };
  $$('.gal__item').forEach(f => f.addEventListener('click', () => { lbShow(+f.dataset.i); lb.hidden = false; document.body.style.overflow = 'hidden'; if (HAS_GSAP) gsap.from(lbImg, { scale: .9, opacity: 0, duration: .5, ease: 'expo.out' }); }));
  const lbClose = () => { lb.hidden = true; document.body.style.overflow = ''; };
  $('#lbX').addEventListener('click', lbClose);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  $('#lbPrev').addEventListener('click', () => lbShow(lbI - 1));
  $('#lbNext').addEventListener('click', () => lbShow(lbI + 1));
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1); });
  let lx = null;
  lb.addEventListener('touchstart', e => lx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (lx == null) return; const d = e.changedTouches[0].clientX - lx; if (Math.abs(d) > 40) lbShow(lbI + (d < 0 ? 1 : -1)); lx = null; });

  /* =========================================================
     BLESSINGS WALL
     ========================================================= */
  const KEY = 'blessings:' + W.couple.hashtag;
  const wall = $('#blessWall');
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const bcard = (b, isNew) => `<blockquote class="bcard${isNew ? ' is-new' : ''}"><span class="diya"><i class="diya__flame"></i><i class="diya__bowl"></i></span><p>“${esc(b.text)}”</p><cite>— ${esc(b.name)}</cite></blockquote>`;
  wall.innerHTML = [...stored(), ...W.blessings].map(b => bcard(b)).join('');
  $('#blessForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#bName').value.trim(), text = $('#bText').value.trim();
    if (!name || !text) return;
    const list = stored(); list.unshift({ name, text }); try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (err) {}
    wall.insertAdjacentHTML('afterbegin', bcard({ name, text }, true));
    $('#bText').value = '';
    const r = $('#blessForm button').getBoundingClientRect();
    for (let i = 0; i < 26; i++) { addPetal(true); const p = petals[petals.length - 1]; p.x = r.left + r.width / 2; p.y = r.top; }
  });

  /* =========================================================
     RSVP
     ========================================================= */
  $('#rEvents').innerHTML = W.events.map(e => `<label><input type="checkbox" value="${esc(e.name)}" checked /><span>${esc(e.name)}</span></label>`).join('');
  let guests = 2;
  const gNum = $('#gNum');
  $('#gMinus').addEventListener('click', () => { guests = clamp(guests - 1, 1, 10); gNum.textContent = guests; });
  $('#gPlus').addEventListener('click', () => { guests = clamp(guests + 1, 1, 10); gNum.textContent = guests; });
  $('#rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#rName'), n = name.value.trim();
    if (!n) { name.classList.add('is-bad'); name.focus(); return; }
    name.classList.remove('is-bad');
    const yes = $('input[name="att"]:checked').value === 'yes';
    const evs = $$('#rEvents input:checked').map(i => i.value);
    const msg = $('#rMsg').value.trim();
    $('#doneTitle').textContent = yes ? 'See you there!' : 'We will miss you';
    $('#doneText').textContent = yes
      ? `Thank you, ${n}. We have saved ${guests} seat${guests > 1 ? 's' : ''} for you${evs.length ? ' at the ' + evs.join(', ') : ''}. ${W.couple.groom} & ${W.couple.bride} can’t wait to celebrate with you.`
      : `Thank you for letting us know, ${n}. You will be in our hearts on the day.`;
    const wa = [`RSVP for ${W.couple.groom} & ${W.couple.bride}'s wedding`, `Name: ${n}`, `Attending: ${yes ? 'Yes' : 'No'}`];
    if (yes) wa.push(`Guests: ${guests}`, `Events: ${evs.join(', ') || '-'}`);
    if ($('#rContact').value.trim()) wa.push(`Contact: ${$('#rContact').value.trim()}`);
    if (msg) wa.push(`Message: ${msg}`);
    $('#doneWa').href = `https://wa.me/${W.rsvpWhatsApp}?text=${encodeURIComponent(wa.join('\n'))}`;
    $('#rsvpForm').hidden = true; $('#rsvpDone').hidden = false;
    $('#rsvpDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (yes) burstPetals(50);
  });

  /* =========================================================
     VENUE
     ========================================================= */
  $('#map').src = `https://maps.google.com/maps?q=${encodeURIComponent(W.venue.mapQuery || W.venue.address)}&z=14&output=embed`;
  $('#dirBtn').href = W.venue.directions;

  hydrate();

  /* =========================================================
     SCROLL ANIMATIONS
     ========================================================= */
  if (HAS_GSAP && !REDUCED) {
    $$('.sh').forEach(h => gsap.from(h.children, { y: 30, opacity: 0, duration: 1.1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } }));
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: 'expo.out' }) });
    // story: ink line + polaroids
    gsap.to('#storyInk', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#storyList', start: 'top 60%', end: 'bottom 60%', scrub: true } });
    $$('.st-item').forEach((it, i) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: it, start: 'top 80%', once: true } });
      tl.from($('.polaroid', it), { y: 80, rotate: i % 2 ? 14 : -14, opacity: 0, duration: 1.2, ease: 'expo.out' })
        .from($('.st-dot', it), { scale: 0, duration: .6, ease: 'back.out(3)' }, .2)
        .from($$('.st-txt > *', it), { x: i % 2 ? -30 : 30, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out' }, .25);
    });
    // families portraits
    $$('.fam__photo img').forEach(img => gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 85%', once: true } }));
    // memories board first entrance
    gsap.from('#memBoard .memo', { y: 80, rotate: () => rand(-20, 20), opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '#memBoard', start: 'top 85%', once: true } });
    // gallery stagger handled by .rv; blessings cards
    gsap.from('.bcard', { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#blessWall', start: 'top 88%', once: true } });
    // parallax
    gsap.fromTo('.venue__img img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.venue__img', scrub: true } });
    gsap.fromTo('.close__bg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.close__in > *', { y: 40, opacity: 0, duration: 1.4, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.close', start: 'top 60%', once: true }, onStart: () => burstPetals(40) });

    // pre-wedding reel: pinned horizontal film on desktop, swipe on mobile
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const dist = () => track.scrollWidth - innerWidth;
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.reel', pin: '.reel__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true, onUpdate: s => { $('#reelBar').style.width = (s.progress * 100) + '%'; } } });
      $$('.frame__img img', track).forEach(img => gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.frame'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }));
    });
    mm.add('(max-width: 900px)', () => {
      const onS = () => { $('#reelBar').style.width = (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth) * 100) + '%'; };
      track.addEventListener('scroll', onS, { passive: true });
      return () => track.removeEventListener('scroll', onS);
    });
  } else {
    $$('.rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
  }

  /* =========================================================
     LOOP
     ========================================================= */
  function frame(t) { drawPetals(t); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
})();
