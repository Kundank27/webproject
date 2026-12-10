const WA_NUMBER = '910000000000';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---- Preloader + ready state ---- */
document.body.classList.add('loading');
const pre = document.getElementById('preloader');
const start = () => {
  if (document.body.classList.contains('ready')) return;
  pre && pre.classList.add('done');
  document.body.classList.remove('loading');
  document.body.classList.add('ready');
  setTimeout(() => pre && pre.remove(), 1500);
};
window.addEventListener('load', () => setTimeout(start, reduce ? 0 : 900));
setTimeout(start, 3500); // safety net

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

/* ---- Scroll progress + parallax ---- */
const progress = document.getElementById('progress');
const heroImg = document.querySelector('.hero-img');
const parallaxEls = [...document.querySelectorAll('.parallax')];
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (!reduce) {
      if (heroImg && y < innerHeight * 1.2) heroImg.style.transform = `translateY(${y * 0.25}px) scale(1.08)`;
      parallaxEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          el.style.transform = `translateY(${(r.top - innerHeight / 2) * -parseFloat(el.dataset.speed || .05)}px)`;
        }
      });
    }
    ticking = false;
  });
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---- Falling petals ---- */
const petals = document.querySelector('.petals');
if (petals && !reduce) {
  const count = innerWidth < 768 ? 10 : 22;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'petal';
    const size = 8 + Math.random() * 12;
    p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 1.3}px;` +
      `animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s;` +
      `opacity:${0.4 + Math.random() * 0.5};--drift:${(Math.random() - 0.5) * 220}px`;
    petals.appendChild(p);
  }
}

/* ---- Scroll reveal (staggered) ---- */
const items = document.querySelectorAll('.reveal, .sec-head');
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [];
    el.style.setProperty('--d', `${Math.max(0, sibs.indexOf(el)) % 6 * 90}ms`);
    io.observe(el);
  });
} else {
  items.forEach(el => el.classList.add('in'));
}

/* ---- Count-up numbers ---- */
const counters = document.querySelectorAll('[data-count]');
if ('IntersectionObserver' in window && !reduce) {
  const co = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      const t0 = performance.now(), dur = 1400;
      const step = t => {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => co.observe(c));
}

/* ---- 3D tilt on plan cards ---- */
if (fine && !reduce) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ---- Button ripple ---- */
document.querySelectorAll('.btn').forEach(btn => btn.addEventListener('click', e => {
  const r = btn.getBoundingClientRect();
  const d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  btn.appendChild(s);
  setTimeout(() => s.remove(), 700);
}));

/* ---- Plan buttons pre-select the form ---- */
document.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => {
  const sel = document.querySelector('#bookForm select[name="plan"]');
  if (sel) sel.value = b.dataset.plan;
}));

/* ---- Booking form -> WhatsApp ---- */
const form = document.getElementById('bookForm');
const note = document.getElementById('formNote');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form);
  const v = k => (f.get(k) || '').toString().trim();
  if (!v('name') || !v('event')) {
    note.textContent = 'Please add your name and event type.';
    return;
  }
  const lines = [
    'Hello, I would like to enquire about event planning.',
    `Name: ${v('name')}`,
    v('phone') && `Phone: ${v('phone')}`,
    `Event: ${v('event')}`,
    v('date') && `Date: ${v('date')}`,
    v('guests') && `Guests: ${v('guests')}`,
    v('budget') && `Budget: ${v('budget')}`,
    v('plan') && `Preferred plan: ${v('plan')}`,
    v('msg') && `Details: ${v('msg')}`
  ].filter(Boolean);
  note.textContent = 'Opening WhatsApp...';
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

document.getElementById('year').textContent = new Date().getFullYear();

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
let tx = 0;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
});

/* ---- Blossom flowers instead of leaf-shaped petals ---- */
(function blossoms() {
  const tones = ["#f8e6dc", "#e9b9a3", "#ffffff"];
  const core = '#d9a441';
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
