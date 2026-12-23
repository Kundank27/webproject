/* ROOH · DOM layer: loader, nav, pinned copy, cards, quiz, reviews, bag, cursor */
import { SCENTS, QUIZ, MOODS, REVIEWS } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ARROW = '<svg><use href="#arrow" /></svg>';
const DOTC = ['#c48a3a', '#d0163c', '#f08a12', '#3fb6a8'];
const ICONS = {
  Calm: '<svg viewBox="0 0 48 32"><use href="#lotus" /></svg>',
  Energetic: '<svg viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="16" cy="16" r="6" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" /></g></svg>',
  Romantic: '<svg viewBox="0 0 32 32"><path d="M20 5a11 11 0 1 0 7 19A12 12 0 0 1 20 5z" fill="none" stroke="currentColor" stroke-width="1.3" /></svg>'
};

export function initUI({ lenis, reduced, fine, worldY, onCardImages }) {
  /* ---------- anchors through Lenis ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    e.preventDefault();
    document.body.classList.remove('menu-open');
    if (id.length < 2) return;
    lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.8 });
  });
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));

  /* ---------- nav: hide on the way down, highlight the section ---------- */
  const nav = $('.nav');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-hidden', scroll > 240 && scroll > lastY + 2 && !document.body.classList.contains('menu-open'));
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    nav.classList.toggle('is-solid', scroll > 30);
    lastY = scroll;
  });
  const links = $$('#navLinks a');
  ['#top', '#collection', '#ingredients', '#about', '#reviews'].forEach((id, i) => {
    ScrollTrigger.create({ trigger: id === '#reviews' ? '#about' : id, start: 'top 45%', end: 'bottom 45%', onToggle: st => { if (st.isActive) links.forEach((l, j) => l.classList.toggle('on', j === i)); } });
  });

  /* ---------- pinned copy: the hero + the four attars ---------- */
  $('#scentCopy').innerHTML = SCENTS.map((s, i) => {
    let j = 0;
    const name = s.name.split(' ').map(w => `<span class="wd">${[...w].map(c => `<span class="ch" style="--i:${j++}">${c}</span>`).join('')}</span>`).join(' ');
    return `<div class="copy copy--scent" style="--acc:${s.accent}">
      <p class="num" data-k="0">0${i + 1} / 04</p>
      <h2 data-k="1">${name}</h2>
      <p class="alt" data-k="2">${s.alt}</p>
      <p class="tag" data-k="2">${s.tag}</p>
      <p class="story" data-k="3">${s.story}</p>
      <dl class="notes" data-k="4">${s.notes.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="buy" data-k="5"><span class="price">${s.price}<small>12 ml · pure attar</small></span><button class="btn-o add magnet" type="button" data-name="${s.name}">Add to bag ${ARROW}</button></div>
    </div>`;
  }).join('');
  const copies = $$('.copy').map(el => ({ el, parts: $$('[data-k]', el), chars: $$('.ch', el) }));
  $('#worlds').innerHTML = ['Rooh', 'Oud', 'Gulab', 'Kesar', 'Mitti'].map((n, i) => `<button type="button" data-i="${i}" style="--c:${i ? DOTC[i - 1] : '#e2b47a'}"><i></i>${n}</button>`).join('');
  const worldBtns = $$('#worlds button');
  worldBtns.forEach(b => b.addEventListener('click', () => lenis.scrollTo(worldY(+b.dataset.i), { duration: 2.2 })));
  let lastS = -1, introDone = false;
  const setS = S => {
    if (!introDone || Math.abs(S - lastS) < .0005) return;
    lastS = S;
    copies.forEach(({ el, parts, chars }, i) => {
      const d = S - i, ad = Math.abs(d);
      if (ad > .62) { if (el.style.opacity !== '0') { el.style.opacity = 0; el.classList.remove('on'); } return; }
      el.style.opacity = 1;
      el.classList.toggle('on', ad < .25);
      parts.forEach(p => {
        const k = +p.dataset.k;
        p.style.transform = `translate3d(0, ${(-d * (40 + k * 20)).toFixed(1)}px, 0)`;
        p.style.opacity = clamp(1 - ad * (2.1 + k * .3)).toFixed(3);
      });
      chars.forEach((c, j) => {
        c.style.transform = `translate3d(0, ${(-d * (64 + j * 8)).toFixed(1)}px, 0) rotate(${(d * 9).toFixed(2)}deg)`;
        c.style.opacity = clamp(1 - ad * (2 + j * .06)).toFixed(3);
      });
    });
    const on = Math.round(S);
    worldBtns.forEach((b, i) => b.classList.toggle('on', i === on));
  };

  /* ---------- the four cards ---------- */
  $('#collection').innerHTML = SCENTS.map((s, i) => `
    <a class="card" href="#top" data-i="${i + 1}">
      <img class="card__img" src="img/${['oud', 'gulab', 'kesar', 'mitti'][i]}.jpg" alt="${s.name} attar" loading="lazy" />
      <div class="card__txt"><h3>${s.name}</h3><p>${s.tag.replace(/ · /g, ' • ')}</p><span>Discover ${ARROW}</span></div>
    </a>`).join('');
  $$('.card').forEach(c => c.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); lenis.scrollTo(worldY(+c.dataset.i), { duration: 2.4 }); }));
  const cardImgs = $$('.card__img');
  onCardImages(urls => urls.forEach((u, i) => { if (u) cardImgs[i].src = u; }));

  /* ---------- quiz ---------- */
  const intro = $('#matchIntro'), qz = $('#matchQuiz');
  $('#moods').innerHTML = MOODS.map(([m, v]) => `<button class="mood" type="button" data-v="${v}"><i>${ICONS[m]}</i>${m}</button>`).join('');
  let step = 0, votes = [0, 0, 0, 0];
  const show = html => { qz.innerHTML = html; if (!reduced) gsap.from(qz.children, { y: 18, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out' }); };
  const ask = () => {
    const q = QUIZ[step];
    show(`<div class="qsteps">${QUIZ.map((_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('')}</div><p class="qq">${step + 1}. ${q.q}</p>
      <div class="opts">${q.a.map(([t, v]) => `<button class="opt" type="button" data-v="${v}" style="--c:${DOTC[v]}">${t}<i></i></button>`).join('')}</div>`);
  };
  const result = r => {
    const s = SCENTS[r];
    intro.hidden = true; qz.hidden = false;
    qz.style.setProperty('--acc', s.accent);
    show(`<div class="qres"><img src="${cardImgs[r].src}" alt="" /><div><p class="kick">Your attar</p><h3>${s.name}</h3><p class="alt">${s.alt} · ${s.tag}</p>
      <div class="row"><button class="btn-o add" type="button" data-name="${s.name}">Add to bag ${ARROW}</button><button class="btn-o see" type="button" data-i="${r + 1}">See it ${ARROW}</button><button class="again" type="button">Try again</button></div></div></div>`);
  };
  $('#quizStart').addEventListener('click', () => { step = 0; votes = [0, 0, 0, 0]; intro.hidden = true; qz.hidden = false; ask(); });
  $('#moods').addEventListener('click', e => { const m = e.target.closest('.mood'); if (m) result(+m.dataset.v); });
  qz.addEventListener('click', e => {
    const o = e.target.closest('.opt');
    if (o) { votes[+o.dataset.v] += 1 + step * .01; step++; if (step < QUIZ.length) ask(); else result(votes.indexOf(Math.max(...votes))); return; }
    const see = e.target.closest('.see');
    if (see) { lenis.scrollTo(worldY(+see.dataset.i), { duration: 2.4 }); return; }
    if (e.target.closest('.again')) { qz.hidden = true; intro.hidden = false; }
  });

  /* ---------- reviews ---------- */
  $('#revTrack').innerHTML = REVIEWS.map(([q, n], i) => `<figure class="rev${i ? '' : ' on'}"><blockquote>“${q}”</blockquote><p class="stars" aria-label="5 stars">★★★★★</p><figcaption>— ${n}</figcaption></figure>`).join('');
  const revs = $$('.rev');
  let ri = 0, rt;
  const go = d => { revs[ri].classList.remove('on'); ri = (ri + d + revs.length) % revs.length; revs[ri].classList.add('on'); clearInterval(rt); rt = setInterval(() => go(1), 6000); };
  $('#revPrev').addEventListener('click', () => go(-1));
  $('#revNext').addEventListener('click', () => go(1));
  rt = setInterval(() => go(1), 6000);

  /* ---------- bag (visual only) + search ---------- */
  let bag = 0, toastT;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
  document.addEventListener('click', e => {
    const b = e.target.closest('.add');
    if (!b) return;
    bag++;
    const bb = $('#bagBtn'); $('#bagN').textContent = bag; bb.classList.add('has'); bb.classList.remove('bump'); void bb.offsetWidth; bb.classList.add('bump');
    nav.classList.remove('is-hidden');
    toast(`${b.dataset.name} added to your bag · demo only`);
  });
  $('#bagBtn').addEventListener('click', () => toast(bag ? `${bag} item${bag > 1 ? 's' : ''} in your bag · demo only` : 'Your bag is empty'));
  $('#searchBtn').addEventListener('click', () => toast('Search is not part of this demo'));

  /* ---------- scrubbed reveals ---------- */
  const reveals = () => {
    if (reduced) return;
    $$('.reveal').forEach(el => gsap.fromTo(el, { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 72%', scrub: 1 } }));
    $$('.card').forEach((c, i) => gsap.fromTo(c, { y: 80, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.cards', start: `top ${100 - i * 4}%`, end: `top ${62 - i * 4}%`, scrub: 1 } }));
    gsap.fromTo('.ing__img img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.split', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.set__img img', { scale: 1.12, xPercent: 4 }, { scale: 1, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.set', start: 'top bottom', end: 'bottom top', scrub: true } });
  };

  /* ---------- cursor + magnets (mouse only) ---------- */
  if (fine && !reduced) {
    const cur = $('.cursor'); cur.classList.add('is-on');
    const dot = $('.cursor__dot'), ring = $('.cursor__ring');
    const dx = gsap.quickTo(dot, 'x', { duration: .1 }), dy = gsap.quickTo(dot, 'y', { duration: .1 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3.out' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const link = e.target.closest('a, button');
      cur.classList.toggle('is-link', !!link);
      cur.classList.toggle('is-drag', !link && !!e.target.closest('.stage') && !e.target.closest('.copy'));
    });
    $$('.magnet').forEach(b => {
      const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .22); yTo((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- loader ---------- */
  const STATUS = [[0, 'Warming the copper deg'], [30, 'Distilling the roses'], [60, 'Cutting the crystal'], [85, 'Pouring the attar'], [100, 'Ready']];
  const runLoader = ready => new Promise(resolve => {
    const t0 = performance.now(), MIN = reduced ? 300 : 2200, bar = $('#ldBar');
    let ok = false, shown = 0, lastSt = '';
    ready.then(() => { ok = true; }, () => { ok = true; });
    const tick = () => {
      if (!bar.isConnected) return resolve();
      const goal = Math.min(Math.min((performance.now() - t0) / MIN, 1), ok ? 1 : .9) * 100;
      shown += (goal - shown) * .08;
      if (goal >= 100 && shown > 99.5) shown = 100;
      bar.style.transform = `scaleX(${shown / 100})`;
      const s = STATUS.filter(([p]) => shown >= p).pop()[1];
      if (s !== lastSt) { lastSt = s; $('#ldStatus').textContent = s; }
      if (shown >= 100) setTimeout(resolve, 200); else requestAnimationFrame(tick);
    };
    tick();
  });
  const loaderDone = () => {
    gsap.to('#loader', { opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => $('#loader')?.remove() });
    document.body.classList.remove('is-loading');
    reveals();
    if (reduced) { introDone = true; return; }
    gsap.timeline({ delay: .3, onComplete: () => { introDone = true; lastS = -1; } })
      .from('.nav', { y: -30, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0)
      .from('.copy--hero [data-k]', { y: 34, opacity: 0, duration: 1.4, stagger: .1, ease: 'expo.out', clearProps: 'transform,opacity' }, .3)
      .from(['.scrollhint', '.worlds'], { opacity: 0, duration: 1.4 }, 1.1);
  };

  return { setS, runLoader, loaderDone, toast };
}
