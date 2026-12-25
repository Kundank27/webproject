const $ = (s) => document.querySelector(s), nav = $('#nav'), menu = $('.menu'), big = $('#big');
const open = (o) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; };
menu.onclick = () => open(!nav.classList.contains('open')); nav.onclick = () => open(false);
document.querySelectorAll('.wall button').forEach((b) => { b.onclick = () => { const a = b.firstChild, i = big.querySelector('img'); i.src = a.src; i.alt = a.alt; big.showModal(); }; });
big.onclick = () => big.close();
// the form is only for show: nothing is sent
$('#enquire form').onsubmit = (e) => { e.preventDefault(); $('.done').textContent = 'Thank you. This is a demo website, so nothing was sent.'; };
// envelopes open when they are seen
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('open'); io.unobserve(e.target); } }), { threshold: .5 }); document.querySelectorAll('.env').forEach((e) => io.observe(e));
// a stack of letters
const letters = [...document.querySelectorAll('.stack blockquote')]; let at = 0;
const stack = () => letters.forEach((l, i) => { const d = (i - at + letters.length) % letters.length; l.style.zIndex = 9 - d; l.style.transform = `translate(${d * 9}px, ${d * 10}px) rotate(${[-1.2, 1.6, -2.4, 3][d]}deg)`; l.style.opacity = 1; l.setAttribute('aria-hidden', d > 0); }); stack();
document.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { at = (at + +b.dataset.l + letters.length) % letters.length; stack(); }; });
// a tapped date goes into the form
const days = [...document.querySelectorAll('[data-d]')]; days.forEach((b) => { b.onclick = () => { days.forEach((x) => x.setAttribute('aria-pressed', x === b)); $('[name=date]').value = b.dataset.d; }; });
