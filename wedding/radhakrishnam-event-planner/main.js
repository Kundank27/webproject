const $ = (s) => document.querySelector(s), nav = $('#nav'), menu = $('.menu'), big = $('#big');
const open = (o) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; };
menu.onclick = () => open(!nav.classList.contains('open')); nav.onclick = () => open(false);
document.querySelectorAll('.grid button').forEach((b) => { b.onclick = () => { const a = b.firstChild, i = big.querySelector('img'); i.src = a.src; i.alt = a.alt; big.showModal(); }; });
big.onclick = () => big.close();
// the form is only for show: nothing is sent
$('#enquire form').onsubmit = (e) => { e.preventDefault(); $('.done').textContent = 'Thank you. This is a demo website, so nothing was sent.'; };
