import { ARTIST, GENRES, MIXES, REELS, FLYERS, RESIDENCIES, CLUBS, WEDDINGS, CORPORATE, COLLEGES, EVENT_TYPES } from './config.js';
import { Player } from './player.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const SNAP = location.search.includes('snap');
const mixById = Object.fromEntries(MIXES.map(m => [m.id, m]));
const libs = () => new Promise(res => { const t = () => (window.gsap && window.ScrollTrigger && window.Lenis) ? res() : setTimeout(t, 30); t(); });

const tel = 'tel:' + ARTIST.phone.replace(/[^+\d]/g, '');
const wa = (text = ARTIST.waHello) => `https://wa.me/${ARTIST.whatsapp}?text=${encodeURIComponent(text)}`;
const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.96L2 22l5.2-1.5A9.93 9.93 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.08.88.9-3-.2-.31a8.18 8.18 0 1 1 6.88 3.76Zm4.5-6.12c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.96-.15.17-.29.19-.54.07a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.17.04-.31-.02-.43l-.76-1.83c-.2-.48-.4-.41-.56-.42h-.47a.9.9 0 0 0-.66.31 2.76 2.76 0 0 0-.86 2.05 4.8 4.8 0 0 0 1 2.55 10.97 10.97 0 0 0 4.2 3.7c1.56.68 2.18.73 2.96.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z"/></svg>',
  call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.4 7H4v.6l8 5.4 8-5.4V7h-.4Z"/></svg>',
  dl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16l-5.7-5.7 1.4-1.4 3.3 3.3Zm-7 15h16v2H4Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 3h7v7h-2V6.4l-8.3 8.3-1.4-1.4L17.6 5H14ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>'
};

/* ---------------- content ---------------- */
function render() {
  // contact everywhere
  $$('[data-tel]').forEach(a => a.href = tel);
  $$('[data-wa]').forEach(a => { a.href = wa(); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-ico]').forEach(el => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.ico]));
  $$('[data-play] .bi').forEach(el => el.insertAdjacentHTML('beforeend', '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>'));
  $('#bkPhone').textContent = ARTIST.phone; $('#bkPhone').href = tel;
  $('#bkEmail').textContent = ARTIST.email; $('#bkEmail').href = 'mailto:' + ARTIST.email;

  // the tapes: genres on the red one (every other word outlined, a spinning record between),
  // his residencies and reach on the dark one running the other way
  const vinyl = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.5" fill="#160204"/><circle cx="12" cy="12" r="8.6" fill="none" stroke="#45090e" stroke-width=".7"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="#45090e" stroke-width=".7"/><circle cx="12" cy="12" r="3.6" fill="#fff"/><path d="M12 8.4a3.6 3.6 0 0 1 3.6 3.6" stroke="#e3131d" stroke-width="1.4" fill="none"/><circle cx="12" cy="12" r="1" fill="#160204"/></svg>';
  const tk = GENRES.map((g, i) => `<span class="${i % 2 ? 'o' : ''}">${g}</span><i>${vinyl}</i>`).join('');
  $('#tkTrack').innerHTML = tk + tk + tk;
  const reach = [
    ...RESIDENCIES.map(r => `<b>Resident</b>${r.club} \u00b7 ${r.city}`),
    '<b>Weddings</b>Jaipur \u00b7 Udaipur \u00b7 Goa \u00b7 Hua Hin',
    `<b>Instagram</b>${ARTIST.instagram.followers} followers`
  ];
  const tb = reach.map(t => `<span>${t}</span><i></i>`).join('');
  $('#tkBack').innerHTML = tb + tb + tb;

  $('#bio').innerHTML = ARTIST.bio.map(p => `<p>${p}</p>`).join('');
  $('#quote').textContent = `\u201c${ARTIST.quote}\u201d`;
  $('#stats').innerHTML = ARTIST.stats.map(s => `<div class="stat"><b>${s.plain ? s.n : `<i data-count="${s.n}">0</i>`}<em>${s.s || ''}</em></b><span>${s.l}</span></div>`).join('');

  // mixes
  $('#tracks').innerHTML = MIXES.map((m, i) => `
    <li class="trk" data-id="${m.id}" tabindex="0" role="button" aria-label="Play ${m.title}">
      <span class="n mono">${pad(i + 1)}</span>
      <span class="th"><img src="img/yt/${m.id}.jpg" alt="" loading="lazy"><i class="eqm"><b></b><b></b><b></b></i></span>
      <span class="tt"><b>${m.title}</b><small><em>${m.kind}</em> \u00b7 ${m.sub} \u00b7 ${m.views} views</small></span>
      <span class="du mono">${m.dur}</span>
      ${m.dl ? `<a class="dl mono" href="${m.dl}" target="_blank" rel="noopener" title="Download on hearthis">${ICON.dl}<span>Free download</span></a>` : '<span class="dl"></span>'}
    </li>`).join('');

  // reels
  const tags = [['all', 'All'], ['club', 'Clubs'], ['wedding', 'Weddings'], ['show', 'Shows']];
  $('#reelChips').innerHTML = tags.map(([k, l], i) => `<button class="chip ${i ? '' : 'on'}" data-k="${k}">${l} <small>${k === 'all' ? REELS.length : REELS.filter(r => r.tag === k).length}</small></button>`).join('');
  $('#reelRail').innerHTML = REELS.map((r, i) => `
    <button class="reel" data-i="${i}" data-tag="${r.tag}" aria-label="Watch ${r.t}">
      <img src="img/reels/${r.id}.jpg" alt="" loading="lazy">
      <span class="rp">${ICON.play}</span>
      ${r.views ? `<span class="rv mono">${ICON.play}${r.views}</span>` : ''}
      <span class="rt"><b>${r.t}</b><small>${r.where}</small></span>
    </button>`).join('');
  const ig = ARTIST.instagram;
  $('#igBar').innerHTML = `
    <a class="ig-id" href="${ig.url}" target="_blank" rel="noopener"><span class="ig-logo">${ICON.ig}</span><span><small>Instagram</small><b>${ig.handle}</b></span></a>
    ${ig.views ? `<div class="ig-n"><b>${ig.views}</b><small>Reel views</small></div>` : ''}
    <div class="ig-n"><b>${ig.followers}</b><small>Followers</small></div>
    <div class="ig-n"><b>${ig.posts}</b><small>Posts</small></div>
    <a class="ig-go" href="${ig.url}" target="_blank" rel="noopener">Follow ${ICON.ext}</a>`;

  // flyers card
  $('#ncTot').textContent = pad(FLYERS.length);

  // residencies + clubs
  $('#resList').innerHTML = RESIDENCIES.map((r, i) => `
    <li class="cdj-row">
      <span class="n">${pad(i + 1)}</span>
      <span class="cv"><b>${r.club}</b><span>${r.city}</span></span>
      <span class="nt">${r.night}</span>
      <span class="rs"><i></i>Resident</span>
      ${r.reel ? `<button class="tk" data-reel="${r.reel}">${ICON.play}Watch</button>` : '<span class="tk off"></span>'}
    </li>`).join('');
  const half = Math.ceil(CLUBS.length / 2);
  const row = list => { const s = list.map(([c, city]) => `<span class="mq-i"><b>${c}</b><small>${city}</small></span><i class="mq-s">\u2726</i>`).join(''); return s + s; };
  $('#mq1').innerHTML = row(CLUBS.slice(0, half));
  $('#mq2').innerHTML = row(CLUBS.slice(half));

  // weddings
  $('#wedTotal').textContent = WEDDINGS.reduce((a, c) => a + c.venues.length, 0);
  $('#wedCities').textContent = WEDDINGS.length;

  // corporate & campus
  const stageRow = s => `<li class="st-row">
      <b class="st-who">${s.who}</b>
      <span class="st-what mono">${s.what.join(' \u00b7 ')}</span>
      ${s.reel ? `<button class="st-watch mono" data-reel="${s.reel}">${ICON.play}Watch</button>` : s.video ? `<button class="st-watch mono" data-mix="${s.video}">${ICON.play}Watch</button>` : '<span></span>'}
    </li>`;
  $('#corpList').innerHTML = CORPORATE.map(stageRow).join('');
  $('#collegeList').innerHTML = COLLEGES.map(stageRow).join('');

  // booking + footer
  $('#bfType').innerHTML = EVENT_TYPES.map(t => `<option>${t}</option>`).join('');
  $('#socials').innerHTML = ARTIST.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener"><b>${s.name}</b><small>${s.handle}</small>${ICON.ext}</a>`).join('');
  $('#year').textContent = new Date().getFullYear();

  // split headings into words (keeps <br>) for the reveal
  $$('.split').forEach(el => {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(line =>
      line.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ')).join('<br>');
  });
}

/* ---------------- the YouTube player ---------------- */
// The video lives in the deck screen of the Music section and nowhere else (no floating
// mini player). Play buttons elsewhere on the page scroll there and start the set.
function playerUI(lenis) {
  const screen = $('#deckScreen'), music = $('#music');

  const setDeck = m => {
    $('#deckArt').src = `img/yt/${m.id}.jpg`;
    $('#deckTitle').textContent = m.title;
    $('#deckSub').textContent = `${m.sub} \u00b7 ${m.dur}`;
  };
  setDeck(MIXES[0]);

  const play = id => { const m = mixById[id] || MIXES[0]; setDeck(m); Player.play(m); };
  const toDeck = () => {
    const r = screen.getBoundingClientRect();
    if (r.top > 60 && r.bottom < innerHeight) return;   // already on screen
    if (lenis) lenis.scrollTo(music, { duration: 1.6, offset: -10 }); else music.scrollIntoView({ behavior: 'smooth' });
  };
  window.__play = play;

  $$('[data-play]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.play || MIXES[0].id;
    if (Player.current && Player.current.id === id && Player.playing) return Player.pause();
    if (Player.current && Player.current.id === id) Player.resume(); else play(id);
    toDeck();
  }));
  $('#navPlay').addEventListener('click', () => {
    if (Player.playing) return Player.pause();
    if (Player.started) Player.resume(); else play(MIXES[0].id);
    toDeck();
  });
  $('#deckPlay').addEventListener('click', () => play((Player.current || MIXES[0]).id));
  $$('.trk').forEach(r => {
    const go = e => { if (e.target.closest('.dl')) return; play(r.dataset.id); };
    r.addEventListener('click', go);
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
  });
  $$('[data-mix]').forEach(b => b.addEventListener('click', () => { play(b.dataset.mix); toDeck(); }));

  Player.on(p => {
    const on = p.playing, m = p.current;
    document.body.classList.toggle('playing', on);
    if (m) {
      $('#hudSet').textContent = `${m.title} \u00b7 ${m.sub}`; $('#hudBpm').textContent = m.bpm;
      $$('.trk').forEach(r => r.classList.toggle('on', r.dataset.id === m.id));
    }
    $('.np-txt').textContent = on ? 'Pause' : (p.started ? 'Resume' : 'Play set');
    $$('[data-play]').forEach(b => {
      const mine = on && m && m.id === b.dataset.play;
      b.classList.toggle('on', mine);
      $('.bt', b).textContent = mine ? 'Pause the set' : 'Play the latest set';
    });
    screen.classList.toggle('live', !!m);
  });

  // load the YouTube player script once the page is idle, so the first play is quick
  setTimeout(() => Player.warm(), 2500);

  // deck clock + the nav equaliser
  setInterval(() => {
    const s = Player.time();
    $('#deckClock').textContent = `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
  }, 500);
}

/* ---------------- reels lightbox ---------------- */
function reelsUI() {
  const box = $('#reelBox'), frame = $('#rbFrame');
  let idx = 0, list = REELS.map((_, i) => i);
  const open = i => {
    idx = i; const r = REELS[i];
    if (Player.playing) Player.pause();
    frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${r.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${r.id}" title="${r.t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $('#rbTitle').textContent = r.t; $('#rbWhere').textContent = r.where;
    $('#rbYt').href = 'https://www.youtube.com/shorts/' + r.id;
    box.classList.add('show'); box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal');
  };
  const close = () => { box.classList.remove('show'); box.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal'); setTimeout(() => { if (!box.classList.contains('show')) frame.innerHTML = ''; }, 400); };
  const step = d => { const k = list.indexOf(idx); open(list[(k + d + list.length) % list.length]); };
  $$('.reel').forEach(b => b.addEventListener('click', () => open(+b.dataset.i)));
  $$('[data-reel]').forEach(b => b.addEventListener('click', () => { const i = REELS.findIndex(r => r.id === b.dataset.reel); if (i > -1) open(i); }));
  $('#rbClose').addEventListener('click', close);
  $('#rbPrev').addEventListener('click', () => step(-1));
  $('#rbNext').addEventListener('click', () => step(1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    if (!box.classList.contains('show')) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
  });
  // filter chips
  $$('#reelChips .chip').forEach(c => c.addEventListener('click', () => {
    $$('#reelChips .chip').forEach(x => x.classList.toggle('on', x === c));
    const k = c.dataset.k;
    list = REELS.map((r, i) => (k === 'all' || r.tag === k) ? i : -1).filter(i => i > -1);
    $$('.reel').forEach(r => r.classList.toggle('hide', !(k === 'all' || r.dataset.tag === k)));
    $('#reelRail').scrollTo({ left: 0, behavior: 'smooth' });
  }));
  // drag the rail with a mouse
  const rail = $('#reelRail');
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { down = false; setTimeout(() => rail.classList.remove('drag'), 0); });
  rail.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  $('#railPrev').addEventListener('click', () => rail.scrollBy({ left: -rail.clientWidth * 0.8, behavior: 'smooth' }));
  $('#railNext').addEventListener('click', () => rail.scrollBy({ left: rail.clientWidth * 0.8, behavior: 'smooth' }));
}

/* ---------------- flyer tunnel ---------------- */
async function flyers() {
  const { createTunnel } = await import('./tunnel.js');
  const card = $('#nightCard');
  const fill = i => {
    const f = FLYERS[i];
    $('#ncNum').textContent = pad(i + 1);
    $('#ncNight').textContent = f.night; $('#ncVenue').textContent = [f.venue, f.city].filter(Boolean).join(', ');
    $('#ncDate').textContent = f.date; $('#ncNote').textContent = f.note;
  };
  fill(0);
  let first = true;
  const tunnel = createTunnel($('#tunnelGl'), FLYERS, {
    onIndex: i => {
      if (first) { first = false; fill(i); return; }
      gsap.timeline().to(card.children, { y: -10, opacity: 0, duration: 0.16, stagger: 0.02, ease: 'power2.in' })
        .add(() => fill(i))
        .fromTo(card.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.04, ease: 'power3.out' });
    }
  });
  ScrollTrigger.create({
    trigger: '#nights', start: 'top top', end: 'bottom bottom',
    onUpdate: s => { tunnel.progress = s.progress; $('#nightBar').style.width = (s.progress * 100) + '%'; }
  });
}

/* ---------------- weddings radar ---------------- */
async function weddings() {
  const { createRadar } = await import('./radar.js');
  const list = $('#venueList');
  const show = i => {
    const c = WEDDINGS[i];
    list.innerHTML = `<div class="vl-head"><b>${c.city}${c.country ? `, ${c.country}` : ''}</b><span class="mono">${c.venues.length} venue${c.venues.length > 1 ? 's' : ''}</span></div>
      <ul>${c.venues.map(v => `<li>${v}</li>`).join('')}</ul>`;
    window.gsap && gsap.fromTo($$('li, .vl-head', list), { x: 16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.025, ease: 'power3.out' });
  };
  createRadar($('#radarWrap'), WEDDINGS, { onPick: show });
}

/* ---------------- booking form ---------------- */
function bookForm() {
  const f = $('#bookForm');
  const text = () => {
    const v = n => (f.elements[n].value || '').trim();
    const date = v('date') ? new Date(v('date') + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    return [`Hi Prashant, I'd like to book you.`, '',
      `Name: ${v('name')}`, `Event: ${v('type')}`, date && `Date: ${date}`, v('city') && `City / venue: ${v('city')}`,
      v('guests') && `Guests: ${v('guests')}`, v('msg') && `\n${v('msg')}`].filter(Boolean).join('\n');
  };
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    window.open(wa(text()), '_blank', 'noopener');
    f.classList.add('sent');
  });
  $('#bfMail').addEventListener('click', () => {
    if (!f.reportValidity()) return;
    location.href = `mailto:${ARTIST.email}?subject=${encodeURIComponent('Booking enquiry: ' + f.elements.type.value)}&body=${encodeURIComponent(text())}`;
  });
  const d = f.elements.date; d.min = new Date().toISOString().slice(0, 10);
}

/* ---------------- scroll ---------------- */
function scrollFx(hero) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 });
  }));
  const onS = y => { $('#nav').classList.toggle('solid', y > 120); document.body.classList.toggle('in-hero', y < innerHeight * 0.6); };
  lenis.on('scroll', ({ scroll }) => onS(scroll)); onS(scrollY);
  // stop the page scrolling under the reels lightbox
  new MutationObserver(() => document.body.classList.contains('modal') ? lenis.stop() : lenis.start()).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: s => { hero && (hero.io.scroll = s.progress); } });
  // the booking section has its own WhatsApp buttons, so the floating one steps aside there
  ScrollTrigger.create({ trigger: '#book', start: 'top 75%', end: 'max', onToggle: s => document.body.classList.toggle('at-book', s.isActive) });
  gsap.to('.hero-copy', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });

  // the tapes run opposite ways and speed up with the scroll (and the kick, while a set plays)
  const tkTrack = $('#tkTrack'), tkBack = $('#tkBack'); let tkX = 0, tbX = null, tkV = 0;
  lenis.on('scroll', ({ velocity }) => { tkV = velocity; });
  gsap.ticker.add(() => {
    const boost = Math.min(12, Math.abs(tkV) * 0.35);
    tkX -= 0.6 + boost + Player.level() * 2;
    const w = tkTrack.scrollWidth / 3; if (-tkX > w) tkX += w;
    tkTrack.style.transform = `translate3d(${tkX}px,0,0)`;
    const wb = tkBack.scrollWidth / 3; if (tbX === null) tbX = -wb;
    tbX += 0.4 + boost * 0.6; if (tbX > 0) tbX -= wb;
    tkBack.style.transform = `translate3d(${tbX}px,0,0)`;
  });

  $$('.split').forEach(el => gsap.from($$('.w > span', el), { yPercent: 115, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
  gsap.from('.about-bio p, .about-quote', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.about-bio', start: 'top 85%' } });
  $$('.look').forEach((l, i) => {
    gsap.fromTo(l, { clipPath: 'polygon(14% 100%, 100% 100%, 86% 100%, 0% 100%)' }, { clipPath: 'polygon(14% 0%, 100% 0%, 86% 100%, 0% 100%)', duration: 1.5, delay: i * 0.12, ease: 'expo.inOut', scrollTrigger: { trigger: '.looks', start: 'top 80%' } });
    gsap.fromTo($('img', l), { yPercent: 0, scale: 1.1 }, { yPercent: -9, scale: 1.1, ease: 'none', scrollTrigger: { trigger: l, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-count]').forEach(el => {
    const n = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) }) });
  });
  gsap.from('.stat', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 90%' } });

  gsap.from('.deck-screen', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.deck', start: 'top 85%' } });
  gsap.from('.trk', { x: 40, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.tracks', start: 'top 85%' } });
  gsap.from('.reel', { y: 60, opacity: 0, duration: 1, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#reelRail', start: 'top 88%' } });

  gsap.from('.cdj-row', { x: -40, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '.cdj', start: 'top 82%' } });
  const rows = $$('.cdj-row');
  ScrollTrigger.create({ trigger: '.cdj-list', start: 'top 70%', end: 'bottom 40%', onUpdate: s => { const k = Math.min(rows.length - 1, Math.floor(s.progress * rows.length)); rows.forEach((r, j) => r.classList.toggle('cue', j === k)); }, onLeave: () => rows.forEach(r => r.classList.remove('cue')), onLeaveBack: () => rows.forEach(r => r.classList.remove('cue')) });
  // club marquees drift with the scroll, in opposite directions
  gsap.fromTo('#mq1', { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.marquees', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('#mq2', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.marquees', start: 'top bottom', end: 'bottom top', scrub: true } });

  gsap.from('.radar-wrap', { scale: 0.85, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.radar-wrap', start: 'top 85%' } });
  gsap.from('.st-row', { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '.stage-cols', start: 'top 85%' } });
  gsap.fromTo('.book-photo img', { yPercent: -8 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.book-form', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book-form', start: 'top 88%' } });
  gsap.fromTo('.foot-logo', { yPercent: 30, opacity: 0.15 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  return lenis;
}

/* ---------------- boot ---------------- */
async function boot() {
  render();
  const loader = $('#loader'), bpmEl = $('#ldBpm'), bar = $('#ldBar'), msg = $('#ldMsg');
  const msgs = ['Plugging in the decks', 'Checking the lasers', 'Polishing the chrome', 'Cueing the first track'];
  let prog = 0, target = 0.15, mi = 0;
  const tick = setInterval(() => {
    prog += (target - prog) * 0.08;
    bpmEl.textContent = String(Math.round(prog * 122)).padStart(3, '0');
    bar.style.width = (prog * 100) + '%';
  }, 30);
  const msgT = setInterval(() => { mi = (mi + 1) % msgs.length; msg.textContent = msgs[mi]; }, 850);

  await Promise.race([document.fonts.load('700 80px "Chakra Petch"'), new Promise(r => setTimeout(r, 2500))]);
  target = 0.4;
  await libs();
  target = 0.6;

  let hero = null;
  try {
    const { createHero } = await import('./hero.js');
    const ready = new Promise(res => { hero = createHero($('#heroGl'), { onReady: res }); });
    await Promise.race([ready, new Promise(r => setTimeout(r, 7000))]);
  } catch (e) { document.body.classList.add('no-gl'); }
  target = 1;
  await new Promise(r => setTimeout(r, SNAP ? 50 : 700));
  loader.classList.add('done');
  bpmEl.textContent = '122';
  clearInterval(tick); clearInterval(msgT);

  const lenis = scrollFx(hero);
  playerUI(lenis); reelsUI(); bookForm();
  flyers(); weddings();

  gsap.to(loader, { opacity: 0, duration: SNAP ? 0.01 : 0.8, ease: 'power2.inOut', onComplete: () => loader.remove() });
  document.body.classList.remove('is-loading');
  hero && hero.playIntro();
  gsap.from('.hero-logo', { yPercent: 40, opacity: 0, scale: 0.96, duration: 1.6, ease: 'expo.out', delay: 0.35 });
  gsap.from('.kicker, .hero-role, .hero-cta > *, .hero-hud > div', { y: 24, opacity: 0, duration: 1, stagger: 0.07, ease: 'power3.out', delay: 0.7 });
  gsap.from('.nav > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'power3.out', delay: 0.5 });
  window.__prkReady = true;
}
boot();
