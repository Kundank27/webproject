/* MAISON VÉRA · DOM layer: loader, chapters, reveals, quiz, bag, cursor */
import { SCENTS, QUIZ } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ACCENT = ['#8c7b66', '#b8706f', '#b7832c', '#4a4440'];
const GLOWC = ['#d9cdb8', '#e7b2ad', '#e9c27a', '#3b3734'];

const ORN = `<svg class="orn" viewBox="0 0 120 14" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M0 7h52M68 7h52"/><circle cx="60" cy="7" r="2.2"/></g></svg>`;

export function initUI({ lenis, mobile, reduced, fine, onQuiz, chapterY }) {
  /* ---------- anchors through Lenis ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.8 });
  }));

  /* ---------- nav ---------- */
  const nav = $('.nav');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-hidden', scroll > 200 && scroll > lastY + 2);
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    nav.classList.toggle('is-solid', scroll > 40);
    lastY = scroll;
  });

  /* ---------- the four chapters ---------- */
  const chaps = $('#chaps');
  chaps.innerHTML = SCENTS.map((s, i) => `
    <article class="chap" style="--c:${GLOWC[i]};--c2:${ACCENT[i]}" aria-label="${s.name}">
      <p class="chap__num" data-k="0"><b>0${i + 1}</b> / 04 · ${s.tag}</p>
      <h2 class="chap__name" data-k="1">${(() => { let j = 0; return s.name.split(' ').map(w => `<span class="wd">${[...w].map(ch => `<span class="ch" style="--i:${j++}">${ch}</span>`).join('')}</span>`).join(' '); })()}</h2>
      <p class="chap__alt" data-k="2">${s.alt}</p>
      <div data-k="2">${ORN}</div>
      <p class="chap__story" data-k="3">${s.story}</p>
      <dl class="notes" data-k="4">${s.notes.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="chap__buy" data-k="5"><span class="price">${s.price}<small>${s.size}</small></span><button class="btn btn--gold add magnet" type="button" data-name="${s.name}"><span>Add to bag</span></button></div>
    </article>`).join('');
  const chapEls = $$('.chap', chaps).map(el => ({ el, parts: $$('[data-k]', el), chars: $$('.ch', el) }));
  const railEls = $$('.scents__rail span');
  let lastS = -1;
  const setS = S => {
    if (Math.abs(S - lastS) < .0005) return;
    lastS = S;
    chapEls.forEach(({ el, parts, chars }, i) => {
      const d = S - (i + 1), ad = Math.abs(d);
      if (ad > .62) { if (el.style.opacity !== '0') { el.style.opacity = 0; el.classList.remove('on'); } return; }
      el.style.opacity = 1;
      el.classList.toggle('on', ad < .25);
      parts.forEach(p => {
        const k = +p.dataset.k;
        p.style.transform = `translate3d(0, ${(-d * (46 + k * 22)).toFixed(1)}px, 0)`;
        p.style.opacity = clamp(1 - ad * (2.1 + k * .3)).toFixed(3);
      });
      chars.forEach((c, j) => {
        c.style.transform = `translate3d(0, ${(-d * (70 + j * 9)).toFixed(1)}px, 0) rotate(${(d * 10).toFixed(2)}deg)`;
        c.style.opacity = clamp(1 - ad * (2 + j * .06)).toFixed(3);
      });
    });
    document.documentElement.classList.toggle('night', S > 3.5 && S < 4.6);
    const on = Math.round(S) - 1;
    railEls.forEach((r, i) => r.classList.toggle('on', i === on && S > .6 && S < 4.5));
  };

  /* ---------- collection labels (positioned by main.js) ---------- */
  const order = [0, 1, 2, 3];
  $('#colLabels').innerHTML = order.map(i => `<a class="colLabel" href="#scents" data-i="${i}" style="--c:${ACCENT[i]}"><b>${SCENTS[i].name}</b><span>N°0${i + 1}</span><em>${SCENTS[i].price}</em></a>`).join('');
  const labels = $$('.colLabel');
  labels.forEach(l => l.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); lenis.scrollTo(chapterY(+l.dataset.i), { duration: 2.2 }); }));

  /* ---------- split headings + scrubbed reveals ---------- */
  const splitWords = el => {
    const walk = (node, into) => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const s = document.createElement('span'); s.textContent = part; w.appendChild(s); into.appendChild(w);
      });
      else if (n.nodeType === 1) { const c = n.cloneNode(false); walk(n, c); into.appendChild(c); }
    });
    const f = document.createElement('div'); walk(el, f); el.innerHTML = f.innerHTML;
    return $$('.w > span', el);
  };
  const reveals = () => {
    if (reduced) return;
    $$('[data-split]').forEach(el => {
      const words = splitWords(el);
      gsap.fromTo(words, { yPercent: 115 }, { yPercent: 0, ease: 'none', stagger: .08, scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 55%', scrub: 1 } });
    });
    $$('.reveal').forEach(el => gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 70%', scrub: 1 } }));
    $$('[data-count]').forEach(b => {
      const n = +b.dataset.count, o = { v: 0 };
      gsap.to(o, { v: n, ease: 'none', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: b, start: 'top 92%', end: 'top 60%', scrub: 1 } });
    });
    // the gift box: the lid swings open, a glow rises, the four attars lift out one by one
    const lid = $('#gLid'), lidIn = $('#gLidIn'), vials = $$('.gv__in'), glow = $('.gglow');
    const L = (a, b, t) => a + (b - a) * t;
    const setBox = p => {
      const o = clamp(p / .55), e = 1 - Math.pow(1 - o, 3);
      lid.setAttribute('points', L(60, 96, e) + ',' + L(230, 38, e) + ' 110,190 410,190 ' + L(460, 424, e) + ',' + L(230, 38, e));
      lidIn.setAttribute('points', L(80, 112, e) + ',' + L(226, 54, e) + ' 120,196 400,196 ' + L(440, 408, e) + ',' + L(226, 54, e));
      glow.setAttribute('opacity', (e * .9).toFixed(3));
      // closed, the lid sits on top of the box; once it is past upright it goes behind the attars
      const g = lid.parentNode, svg = g.parentNode, front = svg.querySelector('.gfront');
      if (e < .35 && g.nextElementSibling !== front) svg.insertBefore(g, front);
      if (e >= .35 && g.previousElementSibling !== glow) svg.insertBefore(g, glow.nextSibling);
      vials.forEach((v, i) => { const q = clamp((p - .35 - i * .09) / .3); v.setAttribute('transform', 'translate(0 ' + ((1 - q * q * (3 - 2 * q)) * 130).toFixed(1) + ')'); });
    };
    setBox(0);
    ScrollTrigger.create({ trigger: '.gift', start: 'top 75%', end: 'top 10%', scrub: 1, onUpdate: st => setBox(st.progress) });
  };

  /* ---------- bag (visual only) ---------- */
  let bag = 0, toastT;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); };
  document.addEventListener('click', e => {
    const b = e.target.closest('.add');
    if (!b) return;
    bag++; $('#bagN').textContent = bag;
    const bn = $('.nav__bag'); bn.classList.remove('bump'); void bn.offsetWidth; bn.classList.add('bump');
    $('.nav').classList.remove('is-hidden');
    toast(`${b.dataset.name || 'Le Coffret'} is in your bag · this is a demo`);
  });

  /* ---------- quiz ---------- */
  let step = 0, votes = [0, 0, 0, 0];
  const qSteps = $('#quizSteps'), qQ = $('#quizQ'), qRes = $('#quizRes');
  qSteps.innerHTML = QUIZ.map(() => '<i></i>').join('');
  const renderQ = () => {
    $$('i', qSteps).forEach((el, i) => el.classList.toggle('on', i < step));
    const q = QUIZ[step];
    qQ.innerHTML = `<p>${step + 1}. ${q.q}</p><div class="opts">${q.a.map(([t, v]) => `<button class="opt" type="button" data-v="${v}" style="--c:${GLOWC[v]}"><span>${t}</span><i></i></button>`).join('')}</div>`;
    if (!reduced) gsap.from($$('.opt', qQ), { y: 20, opacity: 0, duration: .6, stagger: .06, ease: 'expo.out' });
  };
  qQ.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const v = +o.dataset.v; votes[v] += 1 + step * .01;   // later answers break ties
    step++;
    if (step < QUIZ.length) { renderQ(); return; }
    $$('i', qSteps).forEach(el => el.classList.add('on'));
    const r = votes.indexOf(Math.max(...votes)), s = SCENTS[r];
    qQ.innerHTML = '';
    qRes.hidden = false;
    qRes.style.setProperty('--c', ACCENT[r]);
    qRes.innerHTML = `<p class="tag">Your perfume</p><h3>${s.name}</h3><p class="alt">${s.alt}</p><p>${s.story}</p>
      <div class="row"><span class="price">${s.price}<small>${s.size}</small></span><button class="btn btn--gold add" type="button" data-name="${s.name}"><span>Add to bag</span></button><button class="btn btn--line" type="button" id="quizAgain"><span>Try again</span></button></div>`;
    if (!reduced) gsap.from(qRes.children, { y: 24, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out' });
    onQuiz(r);
  });
  qRes.addEventListener('click', e => {
    if (!e.target.closest('#quizAgain')) return;
    step = 0; votes = [0, 0, 0, 0]; qRes.hidden = true; qRes.innerHTML = ''; renderQ();
  });
  renderQ();

  /* ---------- cursor + magnets (mouse only) ---------- */
  const cur = $('.cursor');
  if (fine && !reduced) {
    cur.classList.add('is-on');
    const dot = $('.cursor__dot'), ring = $('.cursor__ring');
    const dx = gsap.quickTo(dot, 'x', { duration: .1 }), dy = gsap.quickTo(dot, 'y', { duration: .1 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3.out' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const link = e.target.closest('a, button');
      cur.classList.toggle('is-link', !!link);
      cur.classList.toggle('is-drag', !link && !!e.target.closest('.hero, .scents__stage') && !e.target.closest('.hero__l, .hero__r, .chap'));
    });
    $$('.magnet').forEach(b => {
      const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- loader ---------- */
  const STATUS = [[0, 'Opening the shutters'], [28, 'Cutting the glass'], [55, 'Polishing the stone'], [82, 'Pouring the perfume'], [100, 'Bienvenue']];
  const runLoader = ready => new Promise(resolve => {
    const t0 = performance.now(), MIN = reduced ? 300 : 2400;
    let ok = false, shown = 0, lastS = '';
    ready.then(() => { ok = true; });
    const fill = $('#ldFill'), num = $('#ldNum');
    const tick = () => {
      if (!num.isConnected) return resolve();
      const time = Math.min((performance.now() - t0) / MIN, 1);
      const goal = Math.min(time, ok ? 1 : .88) * 100;
      shown += (goal - shown) * .08;
      if (goal >= 100 && shown > 99.5) shown = 100;
      num.textContent = String(Math.round(shown)).padStart(3, '0');
      fill.setAttribute('y', (206 - shown / 100 * 116).toFixed(1));
      const s = STATUS.filter(([p]) => shown >= p).pop()[1];
      if (s !== lastS) { lastS = s; $('#ldStatus').textContent = s; if (!reduced) gsap.fromTo('#ldStatus', { yPercent: 100 }, { yPercent: 0, duration: .5, ease: 'expo.out' }); }
      if (shown >= 100) setTimeout(resolve, 220); else requestAnimationFrame(tick);
    };
    tick();
  });

  const loaderDone = () => {
    gsap.to('#loader', { opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => $('#loader')?.remove() });
    document.body.classList.remove('is-loading');
    reveals();
    if (reduced) return;
    gsap.timeline({ delay: .35 })
      .from('.nav', { y: -30, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0)
      .from('.hero .kick', { y: 20, opacity: 0, duration: 1, ease: 'expo.out' }, .2)
      .from('.hero__title .ln > span', { yPercent: 115, duration: 1.6, stagger: .12, ease: 'expo.out' }, .3)
      .from('.hero__r > *', { y: 26, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }, .8)
      .from('.hero__foot', { opacity: 0, duration: 1.4 }, 1.2);
    gsap.to(['.hero__l', '.hero__r'], { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '5% top', end: '70% top', scrub: true } });
    gsap.to('.hero__foot', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '2% top', end: '25% top', scrub: true } });
  };

  return { setS, labels, runLoader, loaderDone, toast };
}
