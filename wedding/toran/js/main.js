import { Garlands, flowersReady, toran } from './garland.js';
import { createHero } from './hero.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, phone = matchMedia('(max-width: 760px)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const quick = new URLSearchParams(location.search).has('open');
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
history.scrollRestoration = 'manual'; if (!location.hash) scrollTo(0, 0);

const lenis = still ? null : new Lenis({ lerp: .09 });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(150, 33); lenis.stop(); }
const goTo = (el) => lenis ? lenis.scrollTo(el, { duration: 1.6, force: true }) : el.scrollIntoView();

/* ---------- the gate ---------- */
const PLAN = ['orange', 'orange', 'yellow', 'orange', 'pink', 'pink', 'mogra', 'red', 'red', 'orange', 'yellow', 'mogra'];
const curtainPlan = (w, h) => {
  const size = phone ? 32 : Math.max(40, Math.min(56, w / 32)), gap = size * (phone ? .98 : 1), n = Math.ceil(w / gap) + 1, out = [];
  for (let i = 0; i < n; i++) { const k = PLAN[(i * 5) % PLAN.length]; out.push({ x: (i + .5) / n * w, y: -size, len: h * (1.02 + ((i * 7) % 5) * .012), kinds: k === 'mogra' ? ['mogra', 'mogra', 'mogra', 'red'] : k === 'orange' ? ['orange', 'orange', 'orange', 'orange', 'yellow'] : [k], size }); }
  return out;
};
let hero, curtain; const walk = { p: 0 };
const heroUp = createHero($('#gate'), { photo: phone ? 'img/gate-s.webp' : 'img/gate.webp', depth: 'img/gate-depth.webp', focus: [.506, .62], centre: [.505, phone ? .5 : .47] })
  .then((h) => { hero = h; if (h) { $('#gate').classList.add('on'); setTimeout(() => { $('#gateStill').style.visibility = 'hidden'; }, 900); apply(); } }).catch(() => {});

flowersReady.then(() => { curtain = new Garlands($('#curtain'), curtainPlan, { reach: phone ? 80 : 130, wind: phone ? .2 : .4 }); root.classList.add('ready'); if (quick || location.hash) open(); });

let opened = false;
async function open() {
  if (opened || !curtain) return; opened = true; root.classList.add('open');
  const n = curtain.ropes.length, keep = phone ? 1 : 3, size = curtain.ropes[0].size, W = curtain.w;
  const rest = (r, i) => { const l = i < n / 2, k = l ? i : n - 1 - i; return k < keep ? (l ? 1 : -1) * (phone ? -12 : size * .3 + k * size * .92) + (l ? 0 : W) : l ? -size * (2 + k * .1) : W + size * (2 + k * .1); };
  gsap.fromTo('.hello > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: .12, delay: quick ? 0 : 2 });
  setTimeout(() => { root.classList.remove('lock'); lenis?.start(); ScrollTrigger.refresh(); if (location.hash) goTo($(location.hash)); }, quick ? 50 : 1300);
  await curtain.part(rest, quick ? 10 : 2900);
  curtain.ropes = curtain.ropes.filter((r) => r.ax > -size && r.ax < W + size);
  const plan = curtain.plan; curtain.plan = (w, h) => { const all = plan(w, h), m = all.length; return all.map((r, i) => { const l = i < m / 2, k = l ? i : m - 1 - i; return k < keep ? { ...r, x: (l ? 1 : -1) * (phone ? -12 : r.size * .3 + k * r.size * .92) + (l ? 0 : w) } : null; }).filter(Boolean); };
}
$('#tag').addEventListener('click', open);
let pulled = 0; $('#curtain').addEventListener('pointerdown', () => { pulled = 1; });
$('#curtain').addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') { pulled += Math.abs(e.movementX || 4); if (pulled > 160) open(); } });
$('#curtain').addEventListener('pointerup', () => { if (pulled) open(); });
addEventListener('wheel', () => open(), { passive: true, once: false });
addEventListener('keydown', (e) => { if (['ArrowDown', 'PageDown', ' '].includes(e.key) && !opened) open(); });

const clamp = (v) => Math.min(1, Math.max(0, v)), span = (p, a, b) => clamp((p - a) / (b - a)), smooth = (t) => t * t * (3 - 2 * t);
function apply() {
  const p = walk.p;
  if (hero) { hero.walk = smooth(span(p, .02, .95)) * .6; hero.glow = smooth(span(p, .5, .93)); }
  if (!opened) return;
  const out = span(p, .03, .2); $('.hello').style.opacity = 1 - out; $('.hello').style.visibility = out === 1 ? 'hidden' : ''; $('.shade').style.opacity = 1 - span(p, .5, .75);
  $('.within').style.opacity = smooth(span(p, .3, .42)) * (1 - smooth(span(p, .55, .66))); $('.within').style.transform = `scale(${1 + p * .25})`;
  $('#curtain').style.transform = `scale(${1 + smooth(span(p, 0, .4)) * 1.3})`; $('#curtain').style.opacity = 1 - span(p, .22, .4);
}
if (!still) ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => { walk.p = s.progress; apply(); } });
new IntersectionObserver(([e]) => hero?.wake(e.isIntersecting)).observe($('#hero'));

/* ---------- words that arrive with the scroll ---------- */
{ const b = $('.big'); for (const n of [...b.childNodes]) if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((t) => { if (!t.trim()) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } }); n.replaceWith(f); }
  if (!still) gsap.fromTo('.big > *', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.big', start: 'top 82%', end: 'bottom 55%', scrub: .4 } }); }
if (!still) {
  gsap.fromTo('#film .frame', { clipPath: `inset(12% ${phone ? 6 : 22}% 12% ${phone ? 6 : 22}% round 10px)` }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#film', start: 'top 85%', end: 'top 4%', scrub: true } });
  gsap.fromTo('#film video', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#film', start: 'top 85%', end: 'top 4%', scrub: true } });
  $$('.fn').forEach((f, i, all) => {
    gsap.fromTo($('.main img', f), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (!phone && all[i + 1]) gsap.to([$('.txt', f), $('.main', f), $('.side', f)], { yPercent: -9, opacity: .35, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
  });
  for (const s of ['.venues li', '#plans li', '#words blockquote', '#frames h2', '#plans h2', '#enquire h2', '.say']) $$(s).forEach((el) => gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 74%', scrub: .5 } }));
}

/* ---------- garlands over each function ---------- */
const KINDS = {
  marigold: { swag: ['orange', 'yellow'], drop: ['orange', 'orange', 'yellow'] }, leaf: { swag: ['leaf', 'mogra', 'leaf', 'yellow'], drop: ['mogra', 'leaf'], run: 1 }, pink: { swag: ['pink', 'blush'], drop: ['pink', 'mogra', 'pink'] },
  red: { swag: ['red', 'orange'], drop: ['red', 'mogra', 'orange'] }, ivory: { swag: ['ivory', 'blush'], drop: ['mogra', 'mogra', 'blush'] },
};
flowersReady.then(() => {
  $$('.fn').forEach((f) => new Garlands($('.toran', f), toran(KINDS[f.dataset.fl])));
  new Garlands($('footer .toran'), toran(KINDS.red, { size: 38, swags: 5 }), { reach: 110 });
});

/* ---------- videos load and play only on screen ---------- */
const vio = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on) { if (!v.src) v.src = phone && v.dataset.small || v.dataset.src; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: '25%' }); $$('video').forEach((v) => vio.observe(v));
$('#full').onclick = () => { const v = $('#reel'); if (!v.src) v.src = v.dataset.src; (v.requestFullscreen || v.webkitEnterFullscreen)?.call(v); v.controls = true; v.currentTime = 0; v.play(); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('#reel').controls = false; });

/* ---------- mandap ---------- */
const pick = { flower: 'marigold', drape: 'sindoor', hour: 'sunset' }; let studio;
const swatch = { marigold: '#ff9d1a', rose: '#c4122f', blush: '#ffc1c9', jasmine: '#fff6e4', sindoor: '#a80f2b', ivory: '#fff1dc', rani: '#d01e6e', leaf: '#1f6b45' };
const choices = { flower: [['marigold', 'Marigold'], ['rose', 'Red rose'], ['blush', 'Blush rose'], ['jasmine', 'Jasmine']], drape: [['sindoor', 'Sindoor'], ['ivory', 'Ivory'], ['rani', 'Rani pink'], ['leaf', 'Leaf green']], hour: [['morning', 'Morning'], ['sunset', 'Sunset'], ['night', 'Night']] };
for (const [k, box] of [['flower', '#pickFlower'], ['drape', '#pickDrape'], ['hour', '#pickHour']]) for (const [id, name] of choices[k]) {
  const l = document.createElement('label'); l.className = 'opt'; l.innerHTML = `<input type="radio" name="${k}" value="${id}"${pick[k] === id ? ' checked' : ''}><span>${k === 'hour' ? '' : `<i style="--c:${swatch[id]}"></i>`}${name}</span>`;
  l.firstChild.onchange = () => { pick[k] = id; k === 'hour' ? studio?.hour() : studio?.rebuild(); }; $(box).append(l);
}
let loading; const near = new IntersectionObserver((es) => { if (opened && es.some((e) => e.isIntersecting) && !loading) loading = import('./mandap.js').then(async (m) => { studio = await m.createMandap($('#mandapView'), pick); studio.run(seen); }).catch((err) => console.warn('3D mandap unavailable', err)); }, { rootMargin: '-5%' }); near.observe($('#promise')); near.observe($('#mandap'));
let seen = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; studio?.run(seen); }).observe($('#mandapView'));
$('#useMandap').onclick = () => { const n = (k) => choices[k].find((c) => c[0] === pick[k])[1].toLowerCase(), c = $('.chosen'); c.hidden = false; c.textContent = `Our mandap: ${n('flower')} flowers with ${n('drape')} cloth, ${pick.hour === 'morning' ? 'in the morning' : 'at ' + pick.hour}.`; };

/* ---------- day and night ---------- */
{ const l = $('#lake'), i = $('input', l), set = (v) => l.style.setProperty('--x', v + '%'); let touched = false; const o = { v: 78 };
  i.oninput = () => { touched = true; set(i.value); };
  gsap.to(o, { v: phone ? 34 : 40, ease: 'none', onUpdate: () => { if (!touched) { i.value = o.v; set(o.v); } }, scrollTrigger: { trigger: l, start: 'top 70%', end: 'top -5%', scrub: .6 } }); set(78); }

/* ---------- the clock ---------- */
{ const NS = 'http://www.w3.org/2000/svg'; for (let i = 0; i < 12; i++) { const t = document.createElementNS(NS, 'line'); t.setAttribute('y1', -90); t.setAttribute('y2', i % 3 ? -84 : -78); t.setAttribute('transform', `rotate(${i * 30})`); $('#ticks').append(t); }
  const items = $$('#day li'), mins = items.map((l) => { const [h, m] = l.dataset.t.split(':'); return h * 60 + +m; });
  const SKY = [[300, '#ffcf9e'], [570, '#ffe2a6'], [780, '#cfe7ee'], [1005, '#ffd08a'], [1100, '#f39a7a'], [1260, '#3a2560'], [1420, '#17133c'], [1770, '#5a3a72']];
  let tops = []; const measure = () => { tops = items.map((l) => l.getBoundingClientRect().top + scrollY); };
  const run = () => { const y = scrollY + innerHeight * .55; let i = 0; while (i < tops.length - 1 && tops[i + 1] < y) i++; const f = i === tops.length - 1 ? 0 : clamp((y - tops[i]) / (tops[i + 1] - tops[i])), m = mins[i] + ((mins[i + 1] || mins[i]) - mins[i]) * f;
    $('#hh').setAttribute('transform', `rotate(${m / 2})`); $('#mh').setAttribute('transform', `rotate(${m * 6})`); const s = SKY.reduce((a, b) => Math.abs(b[0] - m) < Math.abs(a[0] - m) ? b : a); $('#day').style.setProperty('--sky', s[1]); $('#day').classList.toggle('dark', m > 1180); };
  ScrollTrigger.create({ trigger: '#day', start: 'top bottom', end: 'bottom top', onUpdate: run, onRefresh: () => { measure(); run(); } }); measure(); run(); }

/* ---------- photos ---------- */
{ const P = [['f1', 'A bride under fairy lights in a red lehenga', 4, 3, 6, 4], ['f2', 'A couple walking in under chandeliers and petals', 8, 3, 6, 2, '50% 40%'], ['f3', 'Hands with mehendi and marigold bangles', 5, 3, 6, 2, '60% 50%'], ['f4', 'A flower ceiling of peach and cream blooms', 3, 3, 3, 3], ['f5', 'A bride in a pink lehenga beside a neon gate', 4, 3, 3, 3], ['f6', 'A stage framed in red and white roses', 6, 2, 6, 2, '50% 50%'], ['f8', 'Dinner table with candles and white flowers', 6, 2, 6, 2, '50% 60%'], ['f7', 'A couple in front of glowing arches', 4, 3, 3, 3], ['f9', 'Bridal bangles and mehendi, hand in hand', 5, 3, 6, 2, '45% 50%'], ['f10', 'A bride on palace steps under a lantern', 3, 3, 3, 3, '50% 78%']];
  const v = $('#viewer'), im = $('img', v); let at = 0; const show = (i) => { at = (i + P.length) % P.length; im.src = `img/${P[at][0]}.webp`; im.alt = P[at][1]; };
  P.forEach(([f, alt, w, h, mw, mh, o], i) => { const b = document.createElement('button'); b.style.cssText = `--w:${w};--h:${h};--mw:${mw};--mh:${mh};${o ? `--o:${o}` : ''}`; b.setAttribute('aria-label', 'Open photo: ' + alt); b.innerHTML = `<img src="img/${f}-s.webp" alt="${alt}" loading="lazy">`; b.onclick = () => { show(i); v.showModal(); lenis?.stop(); }; $('.grid').append(b); });
  $$('[data-go]', v).forEach((b) => { b.onclick = () => show(at + +b.dataset.go); }); $('[data-close]', v).onclick = () => v.close(); v.onclick = (e) => { if (e.target === v) v.close(); }; v.addEventListener('close', () => lenis?.start());
  v.onkeydown = (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }; }

/* ---------- small things ---------- */
$('#enquire form').onsubmit = (e) => { e.preventDefault(); $('.sent').hidden = false; };
const menu = $('#menu'), mb = $('#menuBtn'); const toggle = (v) => { menu.hidden = !v; mb.setAttribute('aria-expanded', v); mb.textContent = v ? 'Close' : 'Menu'; v ? lenis?.stop() : lenis?.start(); }; mb.onclick = () => toggle(menu.hidden);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (!menu.hidden) toggle(false); goTo(t); });
let ly = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) > 6) { $('#nav').classList.toggle('away', y > ly && y > innerHeight * .5); ly = y; } }, { passive: true });
document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
