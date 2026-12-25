import { FN } from './data.js';
import { createStage } from './stage.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = innerWidth < 800;
gsap.registerPlugin(ScrollTrigger);
const lenis = still ? null : new Lenis({ lerp: .1 }); if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(200, 33); }
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView(); });

fetch('img/bits.json').then((r) => r.json()).then((bits) => createStage($('#stage'), bits)).then((s) => { window.stage = s; });

/* ---------- choose your functions ---------- */
const picked = new Set(['haldi', 'sangeet', 'pheras']), guests = $('#guests');
const and = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
FN.forEach((f) => { const b = document.createElement('button'); b.style.cssText = `--a:${f.a};--d:${f.d}`; b.innerHTML = `<img src="img/h-${f.id}-s.webp" alt="" loading="lazy"><span>${f.name}</span><small></small>`; b.onclick = () => { picked.has(f.id) ? picked.delete(f.id) : picked.add(f.id); total(true); }; b.dataset.id = f.id; $('.pick').append(b); });
const shown = { v: 0 };
function total(anim) {
  const g = +guests.value, on = FN.filter((f) => picked.has(f.id)), sum = on.reduce((a, f) => a + f.base * (.55 + g / 555), 0);
  $$('.pick button').forEach((b) => { const y = picked.has(b.dataset.id); b.setAttribute('aria-pressed', y); $('small', b).textContent = y ? 'Added' : 'Add'; });
  $('#gOut').textContent = g; const names = and(on.map((f) => f.name));
  $('#list').textContent = on.length ? `${names} for ${g} guests` : 'Nothing chosen yet';
  $('#plan').textContent = on.length ? `${names}, for about ${g} guests.` : 'Tell us which functions you want.';
  if (names !== shown.names) { shown.names = names; $('.mine').innerHTML = on.map((f) => `<img src="img/h-${f.id}-s.webp" alt="">`).join(''); }
  gsap.to(shown, { v: sum, duration: anim && !still ? .6 : 0, overwrite: true, onUpdate: () => { $('#money').textContent = `₹${shown.v.toFixed(1)} lakh`; } }); if (!anim) $('#money').textContent = `₹${sum.toFixed(1)} lakh`;
}
guests.oninput = () => total(false); total(false);

/* ---------- film ---------- */
{ const v = $('#film video'), f = $('.frame'); new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!v.src) v.src = phone ? 'video/film-s.mp4' : 'video/film.mp4'; if (!still) v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '40%' }).observe(f);
  if (!still) gsap.to(f, { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#film', start: 'top 60%', end: '55% bottom', scrub: true } });
  $('#full').onclick = () => { if (!v.src) v.src = 'video/film.mp4'; v.muted = true; (v.requestFullscreen || v.webkitEnterFullscreen)?.call(v); v.play(); }; document.addEventListener('fullscreenchange', () => { v.controls = !!document.fullscreenElement; }); }

/* ---------- photos, each with the thing we brought ---------- */
[['haldi', 'Haldi, Jodhpur', '1 / 8', '3/2', '44%', '-9%'], ['mehendi', 'Mehendi, Jaipur', '9 / 13', '3/4', '62%', '-14%'], ['baraat', 'Baraat, Udaipur', '1 / 6', '4/5', '50%', '3%'], ['pheras', 'Pheras, Udaipur', '6 / 13', '3/2', '34%', '-2%'], ['reception', 'Reception, Jaipur', '3 / 11', '16/9', '30%', '-8%']].forEach(([id, cap, g, r, w, x]) => {
  const el = document.createElement('figure'); el.style.cssText = `--g:${g};--r:${r};--w:${w};--x:${x}`; el.innerHTML = `<div class="ph"><img src="img/p-${id}.webp" alt="${cap}" loading="lazy"></div>${w ? `<img class="cut" src="img/h-${id}-s.webp" alt="" loading="lazy">` : ''}<figcaption>${cap}</figcaption>`; $('.wall').append(el);
  if (still) return; const st = { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.fromTo($('.ph img', el), { yPercent: 0 }, { yPercent: -13.7, ease: 'none', scrollTrigger: st }); if (w) gsap.fromTo($('.cut', el), { y: 120, rotate: 10 }, { y: -70, rotate: -5, ease: 'none', scrollTrigger: st });
});
FN.forEach((f) => { $('footer .row').insertAdjacentHTML('beforeend', `<img src="img/h-${f.id}-s.webp" alt="" loading="lazy">`); });
if (!still) { gsap.from('footer .row img', { y: (i) => 160 + Math.abs(i - (FN.length - 1) / 2) * 60, rotate: (i) => (i - (FN.length - 1) / 2) * 12, ease: 'none', stagger: .04, scrollTrigger: { trigger: 'footer', start: 'top 85%', end: 'bottom bottom', scrub: true } });
  $$('#one p').forEach((p) => gsap.from(p, { opacity: .12, scale: .9, ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 55%', scrub: true } })); }
$('form').onsubmit = (e) => { e.preventDefault(); $('.sent').hidden = false; };
document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
