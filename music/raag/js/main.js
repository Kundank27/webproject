import { ARTIST, LIVE, RELEASES, TOUR, SETS, GEAR, WORDS } from './config.js';
import { Audio } from './audio.js';
import { createHero } from './hero.js';
import { createTunnel } from './tunnel.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const SNAP = location.search.includes('snap');
const relById = Object.fromEntries(RELEASES.map(r => [r.id, r]));

// wait for the deferred CDN scripts (gsap, lenis)
const libs = () => new Promise(res => { const t = () => (window.gsap && window.ScrollTrigger && window.Lenis) ? res() : setTimeout(t, 30); t(); });

/* ---------------- render content ---------------- */
function render() {
  $('#bio').innerHTML = ARTIST.bio.map(p => `<p>${p}</p>`).join('');
  $('#stats').innerHTML = ARTIST.stats.map(s => `<div class="stat"><b><i data-count="${s.n}">0</i><em>${s.s}</em></b><span class="sl">${s.l}</span></div>`).join('');

  $('#releases').innerHTML = RELEASES.map((r, i) => `
    <article class="rel" data-id="${r.id}" style="--c:${r.color}">
      <div class="rel-art">
        <div class="rel-vinyl"></div>
        <div class="rel-sleeve">
          <img src="img/sm/${r.img}.jpg" alt="${r.title} cover art" loading="lazy">
          <span class="rs-top">RAAG</span>
          <div class="rs-t"><b>${r.title}</b><span>${r.sub}<br>${r.year}</span></div>
        </div>
      </div>
      <div class="rel-meta">
        <button class="rel-play" aria-label="Play ${r.title}"><i></i></button>
        <div><h3>${r.title} <span style="color:var(--mute);font-weight:500">· ${r.sub}</span></h3>
        <p>${r.bpm} BPM · ${r.time} · ${r.tracks} tracks · ${r.label}</p></div>
      </div>
    </article>`).join('');

  $('#tourList').innerHTML = TOUR.map((t, i) => `
    <li class="cdj-row">
      <span class="n">${pad(i + 1)}</span>
      <span class="dt"><b>${t.d}</b><span>${t.m} ${t.y}</span></span>
      <span class="cv"><b>${t.city}</b><span>${t.venue}</span></span>
      <span class="tm">${t.time}</span>
      <span class="bpm">${t.bpm}</span>
      <span class="key">${t.key}</span>
      <a href="#book" class="tk ${t.st === 'Few left' ? 'hot' : ''} ${t.st === 'Sold out' ? 'sold' : ''}">${t.st}</a>
    </li>`).join('');

  $('#setPhotos').innerHTML = SETS.map((s, i) => `<img src="img/sm/${s.img}.jpg" srcset="img/sm/${s.img}.jpg 1400w, img/${s.img}.jpg 3840w" sizes="(max-width:820px) 100vw, 60vw" alt="${s.name}" class="${i ? '' : 'on'}" loading="lazy">`).join('');
  $('#mixerCh').innerHTML = SETS.map((s, i) => `
    <div class="ch ${i ? '' : 'on'}" data-i="${i}" role="button" tabindex="0" aria-label="${s.name}">
      <span class="knob"></span>
      <span class="meter">${Array.from({ length: 10 }, (_, k) => `<i class="${k > 7 ? 'r' : k > 5 ? 'y' : ''}"></i>`).join('')}</span>
      <span class="fader"><b></b></span>
      <span class="ch-name">${s.name}</span>
    </div>`).join('');
  $('#bfType').innerHTML = SETS.map(s => `<option>${s.name}</option>`).join('');

  $('#gear').innerHTML = GEAR.map((g, i) => `
    <figure class="g"><img src="img/sm/${g.img}.jpg" srcset="img/sm/${g.img}.jpg 1400w, img/${g.img}.jpg 3840w" sizes="(max-width:820px) 100vw, 60vw" alt="${g.t}" loading="lazy">
      <figcaption class="g-cap"><small>${pad(i + 1)}</small><b>${g.t}</b><span>${g.d}</span></figcaption></figure>`).join('');

  $('#wordsList').innerHTML = WORDS.map((w, i) => `
    <blockquote class="word"><span class="wn">${pad(i + 1)}</span><q>${w.q}</q><div class="who"><b>${w.who}</b><span>${w.what}</span></div></blockquote>`).join('');

  $('#bookEmail').textContent = ARTIST.email;
  $('#bookPhone').textContent = ARTIST.phone;
  $('#socials').innerHTML = ARTIST.socials.map(s => `<a href="#top">${s}</a>`).join('');
  $('#lcTot').textContent = pad(LIVE.length);

  fetch('img/credits.json').then(r => r.json()).then(c => {
    $('#credits').textContent = [...new Set(c.map(x => x.photographer))].join(', ');
  }).catch(() => { });

  // split headings into words for reveals
  $$('.split').forEach(el => { el.innerHTML = el.textContent.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' '); });
}

/* ---------------- audio UI ---------------- */
function audioUI() {
  const player = $('#player'), plTitle = $('#plTitle');
  const drop = () => Audio.toggle('yaman');
  $('#dropNeedle').addEventListener('click', drop);
  $$('[data-drop]').forEach(b => b.addEventListener('click', drop));
  $('#navPlay').addEventListener('click', () => Audio.toggle(lastId));
  $('#plBtn').addEventListener('click', () => Audio.stop());
  let lastId = 'yaman';

  $$('.rel').forEach(el => {
    const id = el.dataset.id;
    $('.rel-play', el).addEventListener('click', () => { Audio.playing === id ? Audio.stop() : Audio.play(id); });
    $('.rel-sleeve', el).addEventListener('click', () => { Audio.playing === id ? Audio.stop() : Audio.play(id); });
  });

  Audio.on(id => {
    document.body.classList.toggle('playing', !!id);
    if (id) lastId = id;
    $$('.rel').forEach(el => el.classList.toggle('spin', el.dataset.id === id));
    const r = relById[id];
    player.classList.toggle('show', !!id);
    if (r) {
      plTitle.textContent = `${r.title} · ${r.sub} · ${r.bpm} BPM`;
      $('#hudTrack').textContent = `${r.title} · ${r.sub}`; $('#hudBpm').textContent = r.bpm;
    }
    $('.np-txt').textContent = id ? 'Pause' : 'Play mix';
    $$('#dropNeedle .bd-txt, [data-drop] .bd-txt').forEach(t => t.textContent = id ? 'Lift the needle' : 'Drop the needle');
  });

  // waveforms: mini player + CDJ screen
  const pw = $('#plWave'), pc = pw.getContext('2d');
  const cw = $('#cdjWave'), cc = cw.getContext('2d');
  let t0 = performance.now(), idle = 0;
  const draw = () => {
    requestAnimationFrame(draw);
    const lv = Audio.levels();
    if (player.classList.contains('show') && lv.wave) {
      pc.clearRect(0, 0, pw.width, pw.height);
      pc.strokeStyle = '#ff5a1f'; pc.lineWidth = 2; pc.beginPath();
      for (let i = 0; i < pw.width; i++) { const v = lv.wave[Math.floor(i / pw.width * lv.wave.length)] / 128 - 1; pc[i ? 'lineTo' : 'moveTo'](i, pw.height / 2 + v * pw.height * 0.9); }
      pc.stroke();
    }
    // CDJ overview waveform (scrolls with time; louder when music plays)
    idle += 0.5;
    cc.clearRect(0, 0, cw.width, cw.height);
    for (let x = 0; x < cw.width; x += 3) {
      const f = lv.freq ? lv.freq[(x / 3 | 0) % 120] / 255 : 0;
      const h = (0.25 + 0.35 * Math.abs(Math.sin((x + idle) * 0.045) * Math.cos((x + idle) * 0.011)) + f * 0.5) * cw.height;
      cc.fillStyle = x < cw.width * 0.32 ? '#3a3a52' : (f > 0.45 ? '#ffd28a' : '#5b7cff');
      cc.fillRect(x, (cw.height - h) / 2, 2, h);
    }
    cc.fillStyle = '#ff5a1f'; cc.fillRect(cw.width * 0.32, 0, 2, cw.height);
    const s = (performance.now() - t0) / 1000;
    $('#cdjClock').textContent = `${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}`;
  };
  draw();
}

/* ---------------- mixer (sets) ---------------- */
function mixer() {
  const chs = $$('.ch'), imgs = $$('#setPhotos img'), info = $('#setInfo');
  let cur = -1, auto = true, timer;
  const show = i => {
    if (i === cur) return; cur = i;
    chs.forEach((c, k) => c.classList.toggle('on', k === i));
    imgs.forEach((im, k) => { im.classList.toggle('on', k === i); if (k === i) im.loading = 'eager'; });
    const s = SETS[i];
    info.innerHTML = `<div class="si-name">${s.name}</div><p class="si-line">${s.line}</p>
      <div class="si-grid"><div><small>Length</small><b>${s.len}</b></div><div><small>Crowd</small><b>${s.crowd}</b></div><div><small>Setup</small><b>${s.format}</b></div><div class="price"><small>From</small><b>${s.price}</b></div></div>`;
    window.gsap && gsap.fromTo(info.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
  };
  chs.forEach((c, i) => {
    const go = () => { auto = false; clearInterval(timer); show(i); };
    c.addEventListener('click', go);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  show(0);
  // auto-cycle while visible until the visitor picks one
  new IntersectionObserver(([en]) => {
    clearInterval(timer);
    if (en.isIntersecting && auto) timer = setInterval(() => show((cur + 1) % SETS.length), 4200);
  }, { threshold: 0.4 }).observe($('#mixer'));
  // meters dance on the active channel
  const meters = chs.map(c => $$('.meter i', c));
  setInterval(() => {
    const lv = Audio.levels();
    const v = Audio.playing ? Math.min(10, Math.round(3 + lv.bass * 9)) : Math.round(4 + Math.random() * 4);
    meters[cur]?.forEach((m, k) => m.classList.toggle('lit', k < v));
  }, 90);
}

/* ---------------- live tunnel ---------------- */
function liveTunnel() {
  const card = $('#liveCard');
  const fill = i => {
    const it = LIVE[i];
    $('#lcNum').textContent = pad(i + 1);
    $('#lcVenue').textContent = it.venue; $('#lcCity').textContent = it.city;
    $('#lcDate').textContent = it.date; $('#lcCrowd').textContent = it.crowd; $('#lcSet').textContent = it.set;
    $('#lcNote').textContent = it.note;
  };
  fill(0);
  let first = true;
  const tunnel = createTunnel($('#tunnelGl'), LIVE, {
    onIndex: i => {
      if (first) { first = false; fill(i); return; }
      gsap.timeline().to(card.children, { y: -10, opacity: 0, duration: 0.18, stagger: 0.02, ease: 'power2.in' })
        .add(() => fill(i))
        .fromTo(card.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power3.out' });
    }
  });
  ScrollTrigger.create({
    trigger: '#live', start: 'top top', end: 'bottom bottom',
    onUpdate: s => { tunnel.progress = s.progress; $('#liveBar').style.width = (s.progress * 100) + '%'; }
  });
}

/* ---------------- scroll animations ---------------- */
function scrollFx(hero) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 });
  }));

  // nav goes solid after the hero
  const onS = y => { $('#nav').classList.toggle('solid', y > 120); document.body.classList.toggle('in-hero', y < innerHeight * 0.7); };
  lenis.on('scroll', ({ scroll }) => onS(scroll)); onS(scrollY);
  // hero: camera dollies, title drifts
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: s => { hero.io.scroll = s.progress; } });
  gsap.to('.hero-copy', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });

  // headings
  $$('.split').forEach(el => gsap.from($$('.w > span', el), { yPercent: 110, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  $$('.h2:not(.split), .book-title').forEach(el => gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

  // about photo: clip reveal + parallax
  gsap.fromTo('.about-photo', { clipPath: 'inset(18% 12% 18% 12% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.about-photo', start: 'top 80%' } });
  gsap.fromTo('.about-photo img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.about-bio p, .raga-arc div', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.about-bio', start: 'top 85%' } });

  // count-up stats
  $$('[data-count]').forEach(el => {
    const n = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 2.2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-IN') }) });
  });

  // releases: the record slides out of its sleeve as each one comes into view (no hover needed)
  $$('.rel').forEach((el, i) => {
    gsap.from(el, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: el, start: 'top 90%' } });
    ScrollTrigger.create({ trigger: el, start: 'top 70%', once: true, onEnter: () => setTimeout(() => el.classList.add('out'), 300 + (i % 3) * 140) });
  });

  // tour rows load like tracks onto the deck
  gsap.from('.cdj-row', { x: -40, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.cdj', start: 'top 80%' } });
  // the "cued" row follows the scroll position through the list
  const rows = $$('.cdj-row');
  ScrollTrigger.create({ trigger: '.cdj-list', start: 'top 70%', end: 'bottom 40%', onUpdate: s => { const k = Math.min(rows.length - 1, Math.floor(s.progress * rows.length)); rows.forEach((r, j) => r.classList.toggle('cue', j === k)); }, onLeave: () => rows.forEach(r => r.classList.remove('cue')), onLeaveBack: () => rows.forEach(r => r.classList.remove('cue')) });

  gsap.from('.sets-stage, .mixer', { y: 60, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.sets-grid', start: 'top 80%' } });

  // gear bento: tiles rise in, photos parallax
  $$('.g').forEach((g, i) => {
    gsap.from(g, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', delay: (i % 3) * 0.06, scrollTrigger: { trigger: g, start: 'top 92%' } });
    gsap.fromTo($('img', g), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.word').forEach(w => gsap.from(w.children, { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: w, start: 'top 85%' } }));
  gsap.fromTo('.book-bg img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.book-form', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book-form', start: 'top 85%' } });
  gsap.fromTo('.foot-big', { yPercent: 40, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // swap in the 4K about photo only when it's close and the screen is big
  return lenis;
}

/* ---------------- misc ---------------- */
function misc() {
  const tip = $('#cursorTip');
  addEventListener('pointermove', e => { tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; }, { passive: true });
  $('#bookForm').addEventListener('submit', e => { e.preventDefault(); e.currentTarget.classList.add('sent'); });
}

/* ---------------- loader + boot ---------------- */
async function boot() {
  render();
  const loader = $('#loader'), bpmEl = $('#ldBpm'), bar = $('#ldBar'), msg = $('#ldMsg');
  const msgs = ['Warming up the decks', 'Tuning the tanpura', 'Checking the lasers', 'Cueing the first record'];
  let prog = 0, target = 0.15, mi = 0;
  const tick = setInterval(() => {
    prog += (target - prog) * 0.08;
    bpmEl.textContent = String(Math.round(prog * 124)).padStart(3, '0');
    bar.style.width = (prog * 100) + '%';
  }, 30);
  const msgT = setInterval(() => { mi = (mi + 1) % msgs.length; msg.textContent = msgs[mi]; }, 900);

  await Promise.race([document.fonts.load('800 80px Unbounded'), new Promise(r => setTimeout(r, 2500))]);
  await document.fonts.ready;
  target = 0.4;
  await libs();
  target = 0.6;
  Audio.warm('yaman');

  let hero;
  const ready = new Promise(res => { hero = createHero($('#heroGl'), { onReady: res }); });
  await Promise.race([ready, new Promise(r => setTimeout(r, 6000))]);
  target = 1;
  await new Promise(r => setTimeout(r, SNAP ? 50 : 900));
  loader.classList.add('drop');
  bpmEl.textContent = '124';
  await new Promise(r => setTimeout(r, SNAP ? 50 : 700));
  clearInterval(tick); clearInterval(msgT);

  audioUI(); mixer(); misc();
  scrollFx(hero);
  liveTunnel();

  gsap.to(loader, { opacity: 0, duration: SNAP ? 0.01 : 0.9, ease: 'power2.inOut', onComplete: () => { loader.remove(); } });
  document.body.classList.remove('is-loading');
  hero.playIntro();
  gsap.from('.ht', { yPercent: 105, duration: 1.4, stagger: 0.08, ease: 'expo.out', delay: 0.25 });
  gsap.from('.kicker, .hero-sub, .hero-cta, .hero-hud > div, .mob-cta', { y: 24, opacity: 0, duration: 1, stagger: 0.07, ease: 'power3.out', delay: 0.6 });
  gsap.from('.nav > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'power3.out', delay: 0.5 });
  window.__raagReady = true;
}
boot();
