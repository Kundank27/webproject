const NS = 'http://www.w3.org/2000/svg';
const WA_NUMBER = '910000000000';

/* ---- Mobile nav ---- */
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
const setNav = open => {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));

/* ---- Header style on scroll ---- */
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---- Mandala generator (inline SVG) ---- */
function buildMandala(svg) {
  svg.setAttribute('viewBox', '-200 -200 400 400');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1');
  const add = (tag, attrs, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el);
    return el;
  };
  [190, 150, 105, 60, 22].forEach(r => add('circle', { r }));
  const ring = (count, d, rot, len, w) => {
    const g = add('g');
    for (let i = 0; i < count; i++) {
      add('path', {
        d,
        transform: `rotate(${(360 / count) * i + rot}) translate(0 ${-len})`
      }, g);
    }
  };
  ring(24, 'M0 0 C 10 -18 10 -34 0 -46 C -10 -34 -10 -18 0 0 Z', 0, 150);
  ring(16, 'M0 0 C 12 -22 12 -40 0 -54 C -12 -40 -12 -22 0 0 Z', 11.25, 105);
  ring(12, 'M0 0 C 9 -16 9 -28 0 -38 C -9 -28 -9 -16 0 0 Z', 0, 60);
  ring(8, 'M0 0 C 6 -10 6 -18 0 -24 C -6 -18 -6 -10 0 0 Z', 22.5, 22);
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * 2 * i) / 36;
    add('circle', { cx: Math.cos(a) * 170, cy: Math.sin(a) * 170, r: 3 });
  }
}
document.querySelectorAll('svg.mandala').forEach(buildMandala);

/* ---- Falling gold petals in hero ---- */
const petals = document.querySelector('.petals');
if (petals && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const count = innerWidth < 768 ? 14 : 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'petal';
    const size = 8 + Math.random() * 12;
    p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 1.3}px;` +
      `animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s;` +
      `opacity:${0.35 + Math.random() * 0.5};--drift:${(Math.random() - 0.5) * 220}px`;
    petals.appendChild(p);
  }
}

/* ---- Scroll reveal ---- */
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 90}ms`;
    io.observe(el);
  });
} else {
  items.forEach(el => el.classList.add('in'));
}

/* ---- Booking form -> WhatsApp ---- */
const form = document.getElementById('bookForm');
const note = document.getElementById('formNote');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form);
  const name = (f.get('name') || '').trim();
  const event = f.get('event');
  if (!name || !event) {
    note.textContent = 'Please add your name and event type.';
    return;
  }
  const lines = [
    'Hello, I would like to enquire about event planning.',
    `Name: ${name}`,
    `Event: ${event}`,
    f.get('date') && `Date: ${f.get('date')}`,
    f.get('guests') && `Guests: ${f.get('guests')}`,
    (f.get('venue') || '').trim() && `Venue: ${f.get('venue').trim()}`,
    (f.get('msg') || '').trim() && `Details: ${f.get('msg').trim()}`
  ].filter(Boolean);
  note.textContent = 'Opening WhatsApp...';
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

document.getElementById('year').textContent = new Date().getFullYear();

/* ---- 3D tilt on the arch ---- */
const arch = document.querySelector('.arch');
if (arch && matchMedia('(hover: hover)').matches) {
  arch.addEventListener('mousemove', e => {
    const r = arch.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    arch.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
  });
  arch.addEventListener('mouseleave', () => { arch.style.transform = ''; });
}

/* ---- Gallery lightbox ---- */
const tiles = [...document.querySelectorAll('.tile')];
const lb = document.createElement('div');
lb.className = 'lb';
lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button><button class="lb-prev" aria-label="Previous">&#8249;</button><img alt=""><button class="lb-next" aria-label="Next">&#8250;</button><p></p>';
document.body.appendChild(lb);
const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p');
let cur = 0;
const show = i => {
  cur = (i + tiles.length) % tiles.length;
  const im = tiles[cur].querySelector('img');
  lbImg.src = im.src; lbImg.alt = im.alt;
  lbCap.textContent = tiles[cur].querySelector('figcaption').textContent;
};
const openLb = i => { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; };
const closeLb = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
tiles.forEach((t, i) => t.addEventListener('click', () => openLb(i)));
lb.querySelector('.lb-close').addEventListener('click', closeLb);
lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') show(cur - 1);
  if (e.key === 'ArrowRight') show(cur + 1);
});

/* ---- Ornate mandalas (all instances, coloured from CSS variables) ---- */
(function buildAllOrnate() {
  const cs = getComputedStyle(document.documentElement);
  const v = (k, d) => (cs.getPropertyValue(k).trim() || d);
  const C = { hi: v('--og-hi', '#fff2c4'), mid: v('--og-mid', '#e3c26f'), lo: v('--og-lo', '#a87c22'),
              dark: v('--og-dark', '#8a5f14'), core: v('--og-core', '#6b0f1a') };

  document.querySelectorAll('svg.ornate').forEach((svg, n) => {
    const id = s => `og-${s}-${n}`;
    const el = (tag, attrs, parent) => {
      const node = document.createElementNS(NS, tag);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(node);
      return node;
    };
    const defs = el('defs', {});
    const lin = (name, stops, x2 = '1', y2 = '1') => {
      const g = el('linearGradient', { id: id(name), x1: '0', y1: '0', x2, y2 }, defs);
      stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
    };
    const rad = (name, stops) => {
      const g = el('radialGradient', { id: id(name) }, defs);
      stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a == null ? 1 : a }, g));
    };
    lin('gold', [['0', C.hi], ['.45', C.mid], ['1', C.lo]]);
    lin('deep', [['0', C.hi], ['1', C.dark]], '0', '1');
    rad('core', [['0', C.hi], ['.6', C.mid], ['1', C.dark]]);
    rad('bg', [['0', C.mid, .28], ['.7', C.mid, .06], ['1', C.mid, 0]]);
    const G = `url(#${id('gold')})`, D = `url(#${id('deep')})`;

    el('circle', { r: 248, fill: `url(#${id('bg')})` });
    el('circle', { r: 244, fill: 'none', stroke: G, 'stroke-width': 2.5 });
    el('circle', { r: 236, fill: 'none', stroke: G, 'stroke-width': .8, 'stroke-dasharray': '2 6' });
    const ring1 = el('g', { class: 'og-spin-a' });
    for (let i = 0; i < 48; i++) el('path', { d: 'M0 -226 L5 -219 L0 -212 L-5 -219 Z', fill: G, transform: `rotate(${i * 7.5})` }, ring1);
    el('circle', { r: 206, fill: 'none', stroke: G, 'stroke-width': 1.2 });

    const A = el('g', { class: 'og-spin-a' });
    for (let i = 0; i < 24; i++) {
      const g = el('g', { transform: `rotate(${i * 15})` }, A);
      el('path', { d: 'M0 -118 C 24 -146 26 -182 0 -204 C -26 -182 -24 -146 0 -118 Z', fill: C.mid, 'fill-opacity': .1, stroke: G, 'stroke-width': 1.3 }, g);
      el('path', { d: 'M0 -128 C 10 -148 10 -172 0 -190 C -10 -172 -10 -148 0 -128 Z', fill: 'none', stroke: C.mid, 'stroke-opacity': .55, 'stroke-width': .8 }, g);
      el('circle', { cy: -198, r: 2.6, fill: G }, g);
    }
    const beads = el('g', { class: 'og-spin-b' });
    for (let i = 0; i < 72; i++) {
      const a = (Math.PI * 2 * i) / 72;
      el('circle', { cx: Math.cos(a) * 110, cy: Math.sin(a) * 110, r: i % 2 ? 1.8 : 3, fill: G }, beads);
    }
    const B = el('g', { class: 'og-spin-b' });
    for (let i = 0; i < 16; i++) {
      const g = el('g', { transform: `rotate(${i * 22.5 + 11})` }, B);
      el('path', { d: 'M0 -70 C 38 -92 42 -128 0 -160 C -42 -128 -38 -92 0 -70 Z', fill: G, 'fill-opacity': .28, stroke: G, 'stroke-width': 1.4 }, g);
      el('path', { d: 'M0 -84 C 16 -100 18 -124 0 -144 C -18 -124 -16 -100 0 -84 Z', fill: D, 'fill-opacity': .55 }, g);
      el('path', { d: 'M0 -92 Q 7 -112 0 -128', fill: 'none', stroke: C.hi, 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
    }
    const Cg = el('g', { class: 'og-spin-c' });
    for (let i = 0; i < 12; i++) {
      const g = el('g', { transform: `rotate(${i * 30})` }, Cg);
      el('path', { d: 'M0 -34 C 24 -52 26 -84 0 -108 C -26 -84 -24 -52 0 -34 Z', fill: G, 'fill-opacity': .85, stroke: C.hi, 'stroke-width': .8 }, g);
      el('path', { d: 'M0 -48 L0 -92', stroke: C.dark, 'stroke-opacity': .55, 'stroke-width': 1 }, g);
    }
    const rays = el('g', { class: 'og-spin-b' });
    for (let i = 0; i < 24; i++) el('path', { d: 'M0 -34 L4 -44 L0 -52 L-4 -44 Z', fill: C.hi, transform: `rotate(${i * 15})` }, rays);

    el('circle', { r: 32, fill: `url(#${id('core')})`, stroke: C.hi, 'stroke-width': 1.5 });
    el('circle', { r: 22, fill: 'none', stroke: C.dark, 'stroke-opacity': .7, 'stroke-width': 1 });
    for (let i = 0; i < 8; i++) el('path', { d: 'M0 -8 C 6 -12 6 -18 0 -20 C -6 -18 -6 -12 0 -8 Z', fill: C.core, transform: `rotate(${i * 45})` });
    el('circle', { r: 5, fill: C.hi });
  });
})();

/* ---- Blossom flowers instead of leaf-shaped petals ---- */
(function blossoms() {
  const tones = ["#fbe0e6", "#f2a7ba", "#ffffff"];
  const core = '#e3b04b';
  const svgFor = c => {
    let petals = '';
    for (let i = 0; i < 5; i++) petals += `<ellipse cx="12" cy="6.2" rx="4.3" ry="5.8" transform="rotate(${i * 72} 12 12)"/>`;
    const dots = [[12,12],[10.2,11],[13.8,11],[11,13.6],[13,13.6]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#b8742a"/>`).join('');
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width=".4">${petals}</g><circle cx="12" cy="12" r="2.6" fill="${core}"/>${dots}</svg>`) + '")';
  };
  const imgs = tones.map(svgFor);
  document.querySelectorAll('.petals .petal').forEach((p, i) => {
    const s = Math.max(parseFloat(p.style.width) || 12, parseFloat(p.style.height) || 12) * 1.35;
    p.style.width = p.style.height = s + 'px';
    p.style.background = imgs[i % imgs.length] + ' center/contain no-repeat';
    p.style.borderRadius = '0';
  });
})();
