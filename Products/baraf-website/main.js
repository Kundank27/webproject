import { createStage } from './stage.js';
const C = window.SITE, F = C.flavours, $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-t]').forEach((e) => { e.textContent = C[e.dataset.t]; }); $$('[data-v]').forEach((e) => { e.textContent = C.visit[e.dataset.v]; });
const wa = (t) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`; $('#wp').href = wa(`Hello ${C.brand}, I would like the cart at my event.\nDate: \nGuests: `); $('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.visit.address);

/* the box: what is in it, what it costs */
const box = [], size = C.boxSize, count = (i) => box.filter((x) => x === i).length; let seen = [];
$('.pick').innerHTML = F.map((f, i) => `<article style="--a:${f.a};--b:${f.b};--d:${f.d}"><img src="img/bar-${f.id}-s.webp" alt="" loading="lazy"><h3>${f.name}</h3><p>${C.currency}${f.price}</p><div class="q"><button type="button" data-less="${i}" aria-label="One less ${f.name}">−</button><b id="c${i}">0</b><button type="button" data-more="${i}" aria-label="One more ${f.name}">+</button></div></article>`).join('');
$('#tray').innerHTML = '<button type="button"></button>'.repeat(size);
const paint = () => {
  const t = box.reduce((a, i) => a + F[i].price, 0), full = box.length > 0 && box.length % size === 0, pay = full ? Math.round(t * (1 - C.boxDiscount / 100)) : t, from = box.length ? Math.floor((box.length - 1) / size) * size : 0, left = size - box.length % size;
  [...$('#tray').children].forEach((b, j) => { const i = box[from + j], key = `${from}:${j}:${i}`; if (seen[j] !== key) { seen[j] = key; b.innerHTML = i === undefined ? '' : `<img src="img/bar-${F[i].id}-s.webp" alt="">`; b.style.setProperty('--b', i === undefined ? 'transparent' : F[i].b); b.classList.toggle('on', i !== undefined); } b.disabled = i === undefined; b.setAttribute('aria-label', i === undefined ? 'Empty space' : `Take out ${F[i].name}`); b.onclick = () => { box.splice(from + j, 1); paint(); }; });
  F.forEach((_, i) => { $('#c' + i).textContent = count(i); }); $('#n').textContent = box.length;
  $('#msg').textContent = !box.length ? 'Tap + on a flavour to drop a bar in.' : full ? `Full box. ${C.boxDiscount}% off is already taken away.` : `${left} more for ${C.boxDiscount}% off.`; $('#tot').innerHTML = C.currency + pay + (full ? ` <s>${C.currency}${t}</s>` : '');
  $('#wa').href = wa(`Hello ${C.brand}, I would like to order:\n${F.map((f, i) => count(i) ? `${count(i)} x ${f.name}` : '').filter(Boolean).join('\n') || '(tell us what you like)'}\nTotal: ${C.currency}${pay}`);
};
const add = (i) => { box.push(i); paint(); const b = $('header .btn'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
document.addEventListener('click', (e) => { const m = e.target.closest('[data-more]'), l = e.target.closest('[data-less]'); if (m) { add(+m.dataset.more); if (m.dataset.say) { m.textContent = 'Added'; clearTimeout(m.t); m.t = setTimeout(() => { m.textContent = m.dataset.say; }, 1100); } } if (l) { const j = box.lastIndexOf(+l.dataset.less); if (j > -1) { box.splice(j, 1); paint(); } } });
$('#clr').onclick = () => { box.length = 0; paint(); }; let mixAt = 0; $('#mix').onclick = () => { const k = size - box.length % size; for (let j = 0; j < k; j++) setTimeout(() => add(mixAt++ % F.length), still ? 0 : j * 110); }; paint();
$('footer .row').innerHTML = F.map((f) => `<img src="img/bar-${f.id}-s.webp" alt="" loading="lazy">`).join('');
fetch('img/bits.json').then((r) => r.json()).then((bits) => createStage($('#stage'), bits, F, C)).then((s) => { window.stage = s; });
