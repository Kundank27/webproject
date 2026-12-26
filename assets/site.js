/* Every website shown on the KAIRO home page. To add one: add an entry here, a 1200x750 picture in assets/thumbs/
   and a 390x844 phone screenshot in assets/phones/<folder name>.jpg. A new industry also needs a line in TYPES. */
const SITES = [
  { name: 'Merry Christmas', full: 'Merry Christmas', cat: 'Office party invitation', where: 'New Delhi', url: 'invitations/christmas-new-year/', img: 'assets/thumbs/inv-christmas.jpg', img2: 'assets/thumbs/inv-christmas-2.jpg', c: '#e0434f',
    sig: 'Shake the snow globe, advent doors, Christmas Express',
    desc: 'A Christmas and New Year party invitation. Guests shake a snow globe and fly into a snowy village, open a card with a personal note, and open advent doors to find the details. The Christmas Express carries the evening from 7 PM to midnight, a Secret Santa tag rises out of a gift box, and the town clock strikes twelve under fireworks.',
    tags: ['Snow-globe intro', 'Advent calendar', 'Christmas Express', 'Secret Santa', 'Midnight countdown', 'Song', 'RSVP'] },
  { name: 'Hotel Celebrations', full: 'Hotel Celebrations', cat: 'Hotel', where: 'Mandawa', url: 'hotel/celebrations-mandawa/', img: 'assets/thumbs/hotel-celebrations.jpg', img2: 'assets/thumbs/hotel-celebrations-2.jpg', c: '#f6a81c',
    sig: 'Walk through painted gates into the hotel',
    desc: 'A design proposal for a seven-room hotel in Mandawa, the painted town of Rajasthan. Scrolling walks through an elephant gate to the hotel at dusk, where the windows light up under fireworks, then through a peacock gate into the courtyard and a golden gate onto the terrace at night. The rooms sit in painted window frames, wall paintings fill with colour, reels play in the page and guests send their dates on WhatsApp.',
    tags: ['Walk-in scroll film', 'Painted gates', 'Rooms', 'Instagram reels', 'Google rating', 'WhatsApp booking'] },
  { name: 'DJ Prashant', full: 'DJ Prashant · DJ PRK', cat: 'DJ portfolio', where: 'Jaipur', url: 'music/dj-prashant/', img: 'assets/thumbs/music-dj-prashant.jpg', img2: 'assets/thumbs/music-dj-prashant-2.jpg', c: '#e3131d',
    sig: 'Red chrome hero, his YouTube sets, poster tunnel, wedding radar',
    desc: 'A Jaipur DJ who takes a room from Bollywood into house and techno. He stands in a red room under chrome loops you can spin, his own YouTube sets and remixes play on a deck in the page while the lights pulse to the beat, and the camera flies through seventeen of his event posters. Nine club residencies read like a CDJ playlist, a radar maps 32 wedding venues from Jaipur to Hua Hin, and visitors call, WhatsApp or send a booking in one tap.',
    tags: ['Chrome 3D hero', 'YouTube sets', 'Reels', 'Poster tunnel', 'Residency playlist', 'Wedding radar', 'WhatsApp booking'] },
  { name: 'RAAG', full: 'RAAG · DJ & Producer', cat: 'DJ portfolio', where: 'Mumbai', url: 'music/raag/', img: 'assets/thumbs/music-raag.jpg', img2: 'assets/thumbs/music-raag-2.jpg', c: '#ff5a1f',
    sig: '3D turntable you can scratch, laser stage, photo tunnel',
    desc: 'A DJ and producer who mixes melodic techno with Indian ragas. A 3D turntable spins on a festival stage under lasers that pulse to the beat, and visitors drag the record to scratch. The camera flies through a tunnel of ten gigs with their details, every release plays a loop built live from its raga, the tour reads like a CDJ playlist and the booking types sit on a 5-channel mixer.',
    tags: ['3D turntable', 'Scratch the record', 'Beat-synced lasers', 'Photo tunnel', 'Raga loops', 'CDJ tour list', 'Mixer booking'] },
  { name: 'ROOH', full: 'ROOH Attar House', cat: 'Perfume brand', where: 'Jaipur', url: 'Products/rooh/', img: 'assets/thumbs/prod-rooh.jpg', img2: 'assets/thumbs/prod-rooh-2.jpg', c: '#e0a04a',
    sig: 'A 3D attar bottle turns through five palace halls',
    desc: 'A royal attar house. A cut-glass bottle with a gold filigree dome stays in the centre and turns as smoke, rose mist, sea and rain carry it from one hall to the next, one hall for each scent. Visitors take the bottle apart, blend two attars at a table, pick a scent by mood and fill a bag. At the end carved gold doors open into a marble palace.',
    tags: ['3D bottle', 'Five scent worlds', 'Nature sounds', 'Blend table', '4K pictures', 'Shopping bag'] },
  { name: 'BARAF', full: 'BARAF', cat: 'Ice bar brand', where: 'Jaipur', url: 'Products/baraf-website/', img: 'assets/thumbs/prod-baraf.jpg', img2: 'assets/thumbs/prod-baraf-2.jpg', c: '#f59a00',
    sig: 'Scroll, and each bar rises out of a splash of milk',
    desc: 'A handmade ice bar shop. Mango, pista, jamun, chocolate and strawberry each take the whole screen. As you scroll, one bar leaves through the top and the next comes up out of a splash of milk, with a giant word behind it and fruit flying past. Then visitors fill a box of six, watch the price change and order it on WhatsApp.',
    tags: ['Milk splash', 'Colour-changing scenes', 'Box of six', 'Live price', 'WhatsApp order'] },
  { name: 'Gulmohar', full: 'Gulmohar', cat: 'Wedding planner', where: 'Rajasthan', url: 'wedding/gulmohar/', img: 'assets/thumbs/wed-gulmohar.jpg', img2: 'assets/thumbs/wed-gulmohar-2.jpg', c: '#f0a000',
    sig: 'Swipe through the functions, each fills the screen',
    desc: 'A wedding planner for Udaipur, Jaipur and Jodhpur. Haldi, mehendi, sangeet, baraat, pheras and reception each take the whole screen, with one large object in the centre, a giant word behind it and small pieces flying past as the colour changes with every swipe. Couples then pick their functions and guest count and see a starting price at once.',
    tags: ['Swipe stage', 'Colour-changing scenes', 'Price planner', 'Wedding film', 'Enquiry form'] },
  { name: 'Ishani & Vihaan', full: 'Ishani & Vihaan', cat: 'Wedding invitation', where: 'Jaipur', url: 'wedding/ishani-vihaan/', img: 'assets/thumbs/wed-ishani-vihaan.jpg', img2: 'assets/thumbs/wed-ishani-vihaan-2.jpg', c: '#f29a8e',
    sig: 'Knock, and seven painted palace doors open',
    desc: 'A 3D wedding invitation set in a painted Jaipur palace. Guests knock on the first door and walk through seven, each opening into a room of its own colour: haldi, mehendi, sangeet, pheras by the fire and the reception. On the terrace at night they find the countdown, map and travel details, and their RSVP lights the fireworks.',
    tags: ['Seven 3D doors', 'A room per function', 'Guest name in the link', 'Countdown', 'Map and travel', 'Fireworks RSVP'] },
  { name: 'Anaya & Rudra', full: 'Anaya & Rudra', cat: 'Wedding invitation', where: 'Udaipur', url: 'wedding/anaya-rudra/', img: 'assets/thumbs/wed-anaya-rudra.jpg', img2: 'assets/thumbs/wed-anaya-rudra-2.jpg', c: '#f08a4b',
    sig: 'Light one diya, a 3D lake palace wakes up',
    desc: 'A 3D wedding invitation on a lake at night. The guest lights one diya and hundreds more light up a Rajasthani palace. Scrolling floats through its gate into haldi, mehendi, sangeet, pheras and reception, each a scene of its own, and an RSVP sends up a sky lantern with the guest\'s name on it.',
    tags: ['3D palace', 'Light the diya', 'Photo gallery', 'Venue map', 'Blessings wall', 'Lantern RSVP'] },
  { name: 'Vishal & Shrashti', full: 'Vishal & Shrashti', cat: 'Wedding invitation', where: 'Udaipur', url: 'wedding/vishal-shrashti/', img: 'assets/thumbs/wed-vishal-shrashti.jpg', c: '#f2a7bd',
    sig: 'Envelope-opening film, scratch-to-reveal date',
    desc: 'A pastel digital invitation that opens with a film of an embossed envelope and wax seal. Then a save-the-date over Udaipur, a gold scratch card for the date, a live countdown and a stationery-style invitation page.',
    tags: ['Envelope film', 'Scratch to reveal', 'Countdown', 'Song', 'RSVP'] },
  { name: 'Meher & Aarav', full: 'Meher & Aarav', cat: 'Wedding invitation', where: 'Udaipur', url: 'wedding/meher-aarav/', img: 'assets/thumbs/wed-meher-aarav.jpg', img2: 'assets/thumbs/wed-meher-aarav-2.jpg', c: '#d6336c',
    sig: 'Pop-up book invite, paper-cut lake palace',
    desc: 'A handmade pop-up storybook invitation. The rani-pink cover swings open and a paper-cut lake palace rises layer by layer before the camera dives through its gate. A kirigami mandala unfolds, a silk band slips off a letterpress card, five celebrations pop up as pages turn, and a paper baraat dances past at the end.',
    tags: ['Pop-up book', 'Paper diorama', 'Kirigami mandala', 'Page-turn events', 'Origami RSVP'] },
  { name: 'Saanvi & Vivaan', full: 'Saanvi & Vivaan', cat: 'Wedding invitation', where: 'Jaipur', url: 'wedding/saanvi-vivaan/', img: 'assets/thumbs/wed-saanvi-vivaan.jpg', img2: 'assets/thumbs/wed-saanvi-vivaan-2.jpg', c: '#b8a4e3',
    sig: '3D keepsake box, wax-sealed calendar, vellum lift',
    desc: 'A lavender digital invitation. Untie the satin ribbon on a 3D keepsake box, the lid floats away and the card rises out. Wax seals press onto the dates, a vellum sheet lifts off the invitation as you scroll, and the celebrations run from sunrise to starlight.',
    tags: ['3D gift box', 'Wax-seal calendar', 'Vellum lift', 'Day-to-night events', 'RSVP card'] },
  { name: 'Aurelle', full: 'Aurelle Estates', cat: 'Luxury real estate', where: 'Mumbai · Goa', url: 'real-estate/aurelle-estates/', img: 'assets/thumbs/re-aurelle.jpg', c: '#c8a978',
    sig: 'Masked reveals, pinned architecture scene',
    desc: 'An award-style landing page for a luxury property brand, with a page-load intro, masked text reveals, a pinned architecture scene and images that scale as you scroll.',
    tags: ['GSAP', 'Smooth scroll', 'Editorial', 'Custom cursor'] },
  { name: 'Kesar & Koyla', full: 'Kesar & Koyla', cat: 'Restaurant', where: 'Mumbai', url: 'restaurant/kesar-koyla/', img: 'assets/thumbs/rest-kesar-koyla.jpg', c: '#ff7a2f',
    sig: 'Burn-through intro, ember cursor, cuisine wheel',
    desc: 'A fiery multi-cuisine restaurant. The screen burns open, embers follow the cursor, the menu is a wheel of plates from 8 countries and the booking form fills in a ticket live.',
    tags: ['Burn intro', 'Ember particles', 'Cuisine wheel', 'Booking ticket'] },
  { name: 'Velour', full: 'Velour Studio', cat: 'Salon & spa', where: 'Bandra, Mumbai', url: 'salon/velour/', img: 'assets/thumbs/salon-velour.jpg', c: '#c9a0ff',
    sig: 'Camera-iris intro, WebGL liquid portrait',
    desc: 'A dark fashion-magazine salon. A camera iris snaps open, the portrait ripples like liquid under your finger, a 3D lookbook ring spins and the booking ends with a gold invitation card.',
    tags: ['Iris intro', 'WebGL liquid', '3D lookbook', 'Invite card'] },
  { name: 'Ayana', full: 'Ayana Clinic', cat: 'Multispeciality clinic', where: 'Pune', url: 'clinic/ayana/', img: 'assets/thumbs/clinic-ayana.jpg', c: '#8cc8f5',
    sig: 'Slide the sun, see which doctor is in',
    desc: 'A bright, friendly clinic site. Slide the sun along its path and the windows of the doctors who are in at that hour light up, while the sky turns from morning to night. Patients pick a complaint in English or Hindi to find the right doctor, see the fees and book a slot.',
    tags: ['Sun-path timetable', 'Live OPD hours', 'English + Hindi', 'Slot booking'] },
  { name: 'Ayana Pulse', full: 'Ayana Clinic · Pulse edition', cat: 'Multispeciality clinic', where: 'Pune', url: 'clinic/ayana-pulse/', img: 'assets/thumbs/clinic-ayana-pulse.jpg', c: '#2fc4a6',
    sig: 'ECG intro, X-ray lens, 3D point-cloud body',
    desc: 'The first Ayana design: a calm, light clinic site. A heartbeat draws the intro, an X-ray lens scans the doctor, a 3D point-cloud body lights up each organ and the booking writes a prescription slip.',
    tags: ['ECG intro', 'X-ray lens', '3D body', 'Rx pad'] },
  { name: 'KINETIC', full: 'KINETIC Performance & Health Club', cat: 'Performance & health club', where: 'Hyderabad', url: 'gym/kinetic/', img: 'assets/thumbs/gym-kinetic.jpg', img2: 'assets/thumbs/gym-kinetic-2.jpg', c: '#2346ff',
    sig: '3-2-1-GO loader, runner laps a track, live health calculator',
    desc: 'A bright, sporty club site. A countdown on running-track lanes opens the page, a runner laps a stadium as you scroll through the four programs, and a working health calculator shows BMI, calories, body fat, ideal weight, water and heart-rate zones as you move the sliders.',
    tags: ['Countdown loader', 'Stadium lap', 'Health calculator', 'Day timetable', 'Stacked stories'] },
  { name: 'FORMA', full: 'FORMA Private Club', cat: 'Luxury fitness club', where: 'Gurugram', url: 'gym/forma/', img: 'assets/thumbs/gym-forma.jpg', img2: 'assets/thumbs/gym-forma-2.jpg', c: '#a9bb9d',
    sig: 'Breath loader, zoom through the letters, 60-minute dial',
    desc: 'A calm, premium club site. A circle breathes in and out to open the page, the camera flies through the letters of FORMA into the club, a 60-minute dial turns through each part of a session, and a blueprint floor plan draws itself so you can step into every space.',
    tags: ['Breath loader', 'Letter zoom hero', '60-minute dial', 'Floor plan', 'Price toggle'] },
  { name: 'Gravity', full: 'Gravity Club', cat: 'Gym & fitness', where: 'Bengaluru', url: 'gym/gravity/', img: 'assets/thumbs/gym-gravity.jpg', c: '#d4ff3a',
    sig: 'Barbell loader, physics hero, split-flap board',
    desc: 'A loud brutalist gym. Plates slam onto a barbell, the word GRAVITY falls with real physics so you can throw it, the timetable is a split-flap board and you hold a button to lift.',
    tags: ['Barbell loader', 'Physics hero', 'Split-flap', 'Hold to lift'] }
];
const TYPES = [['invitations', 'Christmas & New Year'], ['wedding', 'Weddings & events'], ['Products', 'Perfume & food brands'], ['hotel', 'Hotels'], ['real-estate', 'Real estate'], ['restaurant', 'Restaurants'], ['salon', 'Salons & spas'], ['clinic', 'Clinics'], ['gym', 'Gyms'], ['music', 'DJs & artists']];
SITES.forEach((s, i) => { s.i = i; s.type = s.url.split('/')[0]; });
const GROUPS = TYPES.map(([key, label]) => { const sites = SITES.filter(s => s.type === key); return { key, label, sites, c: sites[0].c }; }).filter(g => g.sites.length);
const pad = n => String(n).padStart(2, '0');
const $ = s => document.querySelector(s);
const esc = s => s.replace(/&/g, '&amp;');
const phone = s => `assets/phones/${s.url.split('/')[1]}.jpg`;

/* phone menu (all pages) */
const menu = $('#menu'), links = $('#links');
const setMenu = on => { links.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); } });

addEventListener('scroll', () => $('.nav').classList.toggle('solid', scrollY > 40), { passive: true });

/* home page only */
if ($('#wall')) {
/* hero wall */
const wallImgs = [...SITES.flatMap(s => [s.img, s.img2].filter(Boolean))];
const wallUrl = i => (SITES.find(s => s.img === i || s.img2 === i) || SITES[0]).url;
$('#wall').innerHTML = [0, 1, 2, 3].map(c => {
  const list = wallImgs.map((_, i) => wallImgs[(i * 3 + c * 2) % wallImgs.length]).slice(0, 6);
  const tiles = [...list, ...list].map(i => `<a href="${wallUrl(i)}" tabindex="-1"><img src="${i}" alt="" loading="${c < 2 ? 'eager' : 'lazy'}"></a>`).join('');
  return `<div class="wall__col">${tiles}</div>`;
}).join('');


/* index: one row per industry, opens to show its sites */
$('#rows').innerHTML = GROUPS.map((g, gi) => `
  <div class="grp fade-up" id="g-${g.key}" style="--c:${g.c}">
    <button class="row grp__head" type="button" aria-expanded="false">
      <span class="row__no">${pad(gi + 1)}</span>
      <span class="row__name">${esc(g.label)}</span>
      <span class="row__cat">${g.sites.length} website${g.sites.length > 1 ? 's' : ''}</span>
      <span class="row__pics">${g.sites.slice(0, 4).map(s => `<img src="${s.img}" alt="" width="1200" height="750" loading="lazy">`).join('')}</span>
      <span class="row__arr">+</span>
    </button>
    <div class="grp__body"><div class="grp__in">${g.sites.map(s => `
      <a class="sub" href="${s.url}" data-i="${s.i}" style="--c:${s.c}">
        <span class="sub__thumb"><img src="${s.img}" alt="${esc(s.full)} website" loading="lazy"></span>
        <span class="row__name">${esc(s.name)}</span>
        <span class="row__cat">${s.cat} · ${s.where}</span>
        <span class="row__sig">${s.sig}</span>
        <span class="row__arr">→</span>
      </a>`).join('')}</div></div>
  </div>`).join('');
const openGrp = (el, force) => {
  const on = force ?? !el.classList.contains('open');
  el.classList.toggle('open', on); el.querySelector('.grp__head').setAttribute('aria-expanded', on);
};
document.querySelectorAll('.grp__head').forEach(b => b.addEventListener('click', () => openGrp(b.parentElement)));

/* showroom: one slide per industry, pills switch between its sites */
const slideBody = s => `
  <h3>${esc(s.full)}</h3>
  <span class="slide__where">${s.cat} · ${s.where}</span>
  <p>${s.desc}</p>
  <div class="tags">${s.tags.map(t => `<span>${t}</span>`).join('')}</div>
  <a class="btn" href="${s.url}">Open website <i>→</i></a>
`;
const sel = GROUPS.map(() => 0);
$('#track').innerHTML = GROUPS.map((g, gi) => { const s = g.sites[0]; return `
  <article class="slide" data-g="${gi}" style="--c:${s.c}">
    <span class="slide__big">${pad(gi + 1)}</span>
    <a class="dev" href="${s.url}" aria-label="Open ${esc(s.full)}">
      <div class="laptop"><div class="laptop__scr"><img src="${s.img}" alt="" loading="lazy"></div><div class="laptop__base"></div></div>
      <div class="phone"><img src="${phone(s)}" alt="" loading="lazy"></div>
    </a>
    <div class="slide__txt">
      <span class="slide__no">${pad(gi + 1)} / ${pad(GROUPS.length)} · ${esc(g.label)}</span>
      ${g.sites.length > 1 ? `<div class="pills">${g.sites.map((x, k) => `<button type="button" data-k="${k}"${k ? '' : ' class="on"'}>${esc(x.name)}</button>`).join('')}</div>` : '<div></div>'}
      <div class="slide__body"><div class="slide__fade">${slideBody(s)}</div></div>
    </div>
  </article>`; }).join('');
$('#sTot').textContent = pad(GROUPS.length);
document.querySelectorAll('.slide').forEach(sl => sl.querySelectorAll('.pills button').forEach(b => b.addEventListener('click', () => {
  const gi = +sl.dataset.g, k = +b.dataset.k; if (sel[gi] === k) return;
  sel[gi] = k; const s = GROUPS[gi].sites[k];
  sl.querySelectorAll('.pills button').forEach(x => x.classList.toggle('on', x === b));
  sl.classList.add('swap');
  setTimeout(() => {
    sl.style.setProperty('--c', s.c);
    const dev = sl.querySelector('.dev'); dev.href = s.url; dev.setAttribute('aria-label', 'Open ' + s.full);
    sl.querySelector('.laptop img').src = s.img; sl.querySelector('.phone img').src = phone(s);
    sl.querySelector('.slide__fade').innerHTML = slideBody(s);
    setAcc(s.c); requestAnimationFrame(() => sl.classList.remove('swap'));
  }, 260);
})));

/* industries */
const INDS = [...GROUPS.map(g => [g.label, g.sites.length, '#g-' + g.key, g.sites[0].img, g.c]), ['Cafés', 0], ['Coaching institutes', 0]];
$('#inds').innerHTML = INDS.map(([n, k, u, im, c]) => k
  ? `<a class="ind fade-up" href="${u}" style="--c:${c}"><img src="${im}" alt="" loading="lazy"><span>${String(k).padStart(2, '0')} live</span><div><b>${n}</b></div></a>`
  : `<div class="ind ind--soon fade-up"><span>Coming soon</span><div><b>${n}</b></div></div>`).join('');

document.querySelectorAll('.ind[href^="#g-"], .offer a[href^="#g-"]').forEach(a => a.addEventListener('click', () => openGrp(document.querySelector(a.getAttribute('href')), true)));

$('#count1').textContent = SITES.length;

/* loader */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const start = () => {
  document.body.classList.remove('wait'); document.body.classList.add('go');
  const ld = $('#ld'); if (ld) { ld.style.transition = 'transform 1s cubic-bezier(.76,0,.24,1)'; ld.style.transform = 'translateY(-100%)'; setTimeout(() => ld.remove(), 1100); }
  const cnt = (el, to) => { let t0; const f = t => { t0 ??= t; const p = Math.min((t - t0) / 1600, 1); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(2, '0'); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  setTimeout(() => { cnt($('#n1'), SITES.length); cnt($('#n2'), GROUPS.length); }, 700);
};
if (reduce) start(); else {
  let p = 0; const t = setInterval(() => { p = Math.min(100, p + 9 + Math.random() * 12); $('#ldn').textContent = String(Math.floor(p)).padStart(2, '0'); $('#ldb').style.transform = `scaleX(${p / 100})`; if (p >= 100) { clearInterval(t); setTimeout(start, 250); } }, 55);
}

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.fade-up').forEach(el => io.observe(el));

/* accent colour follows what you're looking at */
const setAcc = c => document.documentElement.style.setProperty('--acc', c);

/* hover preview on index rows */
const peek = $('#peek');
peek.innerHTML = SITES.map((s, i) => `<img src="${s.img}" alt="" data-i="${i}" style="opacity:0">`).join('');
let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my;
const follow = () => { px += (mx - px) * .14; py += (my - py) * .14; peek.style.left = px + 'px'; peek.style.top = py + 'px'; if (peek.classList.contains('on')) requestAnimationFrame(follow); };
addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
document.querySelectorAll('.sub').forEach(r => {
  r.addEventListener('mouseenter', () => { const i = +r.dataset.i; peek.querySelectorAll('img').forEach(im => im.style.opacity = +im.dataset.i === i ? 1 : 0); if (!peek.classList.contains('on')) { px = mx; py = my; peek.classList.add('on'); follow(); } setAcc(SITES[i].c); });
  r.addEventListener('mouseleave', () => peek.classList.remove('on'));
});

/* hero wall tilts with the mouse */
const wall = $('#wall');
addEventListener('mousemove', e => { if (scrollY > innerHeight) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; wall.style.transform = `perspective(1600px) rotateX(${24 - y * 6}deg) rotateY(${-14 + x * 8}deg) rotateZ(10deg)`; });

/* showroom: sideways only by swipe / drag / arrows; page scroll never moves it */
(() => {
  const track = $('#track'), slides = [...track.children], W = () => track.clientWidth;
  let cur = -1, raf = 0, hintFrom = 0;
  const update = () => {
    raf = 0; const x = track.scrollLeft, w = W(), max = track.scrollWidth - w;
    $('#sBar').style.transform = `scaleX(${max > 0 ? (x / max) * (1 - 1 / slides.length) + 1 / slides.length : 1})`;
    const i = Math.round(x / w);
    if (i !== cur) { cur = i; $('#sNo').textContent = pad(i + 1); setAcc(GROUPS[i].sites[sel[i]].c); $('#sPrev').disabled = i === 0; $('#sNext').disabled = i === slides.length - 1; }
    if (Math.abs(x - hintFrom) > 20) $('#sHint').classList.add('off');
    if (reduce) return;
    slides.forEach((sl, k) => {
      const o = Math.max(-1, Math.min(1, (sl.offsetLeft - x) / w));
      if (Math.abs(o) >= 1) return;
      sl.querySelector('.laptop').style.transform = `rotateY(${o * 16}deg) translateX(${o * 8}%)`;
      sl.querySelector('.phone').style.transform = `translateY(${Math.abs(o) * 30}%)`;
      sl.querySelector('.slide__big').style.transform = `translateX(${o * 40}%)`;
    });
  };
  track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', () => { track.scrollLeft = cur * W(); update(); });
  const go = d => track.scrollTo({ left: (Math.round(track.scrollLeft / W()) + d) * W(), behavior: 'smooth' });
  $('#sPrev').addEventListener('click', () => go(-1)); $('#sNext').addEventListener('click', () => go(1));
  track.tabIndex = 0; track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  /* mouse drag on desktop */
  let down = false, sx = 0, sl0 = 0, moved = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return; down = true; moved = false; sx = e.clientX; sl0 = track.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('drag'); } if (moved) track.scrollLeft = sl0 - dx; });
  addEventListener('pointerup', e => { if (!down) return; down = false; if (!moved) return; const dx = e.clientX - sx, i = Math.round(sl0 / W()) + (dx < -60 ? 1 : dx > 60 ? -1 : 0); track.classList.remove('drag'); track.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * W(), behavior: 'smooth' }); });
  track.addEventListener('dragstart', e => e.preventDefault());
  /* side-nudge.js moves the slides a little on every visit; bring the written hint back with it */
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { if (en.isIntersecting) { hintFrom = track.scrollLeft; $('#sHint').classList.toggle('off', cur === slides.length - 1); } }, { rootMargin: '-25% 0px -15% 0px' }).observe(track);
  track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  update();
})();

/* the floating WhatsApp button steps aside while another WhatsApp button is on screen */
const near = new Set();
const fl = $('.wa-float');
const wo = new IntersectionObserver(es => { es.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target)); fl.classList.toggle('off', near.size > 0); });
document.querySelectorAll('main a[href*="wa.me"]').forEach(a => wo.observe(a));

/* smooth scroll */
if (window.Lenis && !reduce) {
  const lenis = new Lenis({ duration: 1.1 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const h = a.getAttribute('href'); if (h.length > 1 && $(h)) { e.preventDefault(); lenis.scrollTo(h, { offset: h.startsWith('#g-') ? -90 : 0 }); } }));
}
}
