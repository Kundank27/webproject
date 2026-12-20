/* =========================================================
   AYANA CLINIC
   One timetable (DOCTORS) drives everything: the lit windows,
   the concern answers, the fee table and the booking slots.
   Times are minutes after midnight, in Pune time (IST).
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const COMPACT = matchMedia('(max-width: 1120px)');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- data ---------- */
  const SLOT = 20;                       // minutes per consultation
  const DAWN = 540, NIGHT = 1260;        // ends of the sun's path: 9 am and 9 pm
  const CLINIC = dow => (dow === 0 ? [600, 840] : [540, 1260]);

  const photo = id => `https://images.unsplash.com/photo-${id}?fit=facearea&facepad=2.9&w=320&h=380&q=75&auto=format`;
  const week = (days, ...shifts) => Object.fromEntries(days.map(d => [d, shifts]));
  const MON_SAT = [1, 2, 3, 4, 5, 6];

  const DOCTORS = [
    { id: 'rao', name: 'Dr. Kabir Rao', short: 'Dr. Rao', spec: 'Family physician', room: 'Room 3, first floor', fee: 600, img: photo('1612349317150-e413f6a5b16d'),
      hours: { ...week(MON_SAT, [540, 780], [1020, 1260]), ...week([0], [600, 840]) } },
    { id: 'khan', name: 'Dr. Zoya Khan', short: 'Dr. Khan', spec: "Women's health", room: 'Room 5, first floor', fee: 800, img: photo('1623854767648-e7bb8009f0db'),
      hours: week(MON_SAT, [540, 780]) },
    { id: 'kulkarni', name: 'Dr. Ananya Kulkarni', short: 'Dr. Kulkarni', spec: 'Heart', room: 'Room 1, ground floor', fee: 900, img: photo('1614608682850-e0d6ed316d47'),
      hours: week(MON_SAT, [600, 840]) },
    { id: 'iyer', name: 'Dr. Meera Iyer', short: 'Dr. Iyer', spec: 'Skin and hair', room: 'Room 6, first floor', fee: 800, img: photo('1594824476967-48c8b964273f'),
      hours: { ...week([2, 3, 4, 5, 6], [660, 1080]), ...week([0], [600, 840]) } },
    { id: 'joshi', name: 'Dr. Neel Joshi', short: 'Dr. Joshi', spec: 'Dentist', room: 'Dental room, ground floor', fee: 500, img: photo('1582750433449-648ed127bb54'),
      hours: week(MON_SAT, [720, 1200]) },
    { id: 'deshpande', name: 'Dr. Rohan Deshpande', short: 'Dr. Deshpande', spec: 'Bones and joints', room: 'Room 2, ground floor', fee: 800, img: photo('1622253692010-333f2da6031d'),
      hours: { ...week([1, 2, 3, 4, 5], [1020, 1240]), ...week([6], [600, 780]) } }
  ];
  const doctor = id => DOCTORS.find(d => d.id === id);

  const CONCERNS = [
    { en: 'Fever or cold', hi: 'बुखार या सर्दी', doc: 'rao', why: 'A general check comes first. Most fevers never need a specialist.', bring: 'The names of any medicines you have already taken.', soon: 'You are short of breath or confused, or the fever has lasted more than three days.' },
    { en: 'Chest pain', hi: 'सीने में दर्द', doc: 'kulkarni', why: 'For pain that comes and goes, or a check after an earlier episode.', bring: 'Old ECG or echo reports, and your current medicines.', stop: 'Do not book. Call 108 for an ambulance or go to the nearest emergency room.' },
    { en: 'High BP', hi: 'हाई बीपी', doc: 'kulkarni', why: 'To find the cause and settle on the right dose.', bring: 'A week of home readings, if you have a machine.' },
    { en: 'Diabetes', hi: 'शुगर', doc: 'rao', why: 'Sugar, diet, feet and eyes are reviewed in one visit.', bring: 'Your last HbA1c report. Come fasting if you want the sugar test the same day.' },
    { en: 'Stomach pain', hi: 'पेट दर्द या एसिडिटी', doc: 'rao', why: 'Most acidity and stomach trouble can be treated here.', bring: 'A note of what you ate and when it hurts.', soon: 'The pain is severe, or you see blood in vomit or stool.' },
    { en: 'Knee or back pain', hi: 'घुटने या कमर का दर्द', doc: 'deshpande', why: 'Examination first, then an X-ray only if it changes the treatment.', bring: 'Old X-rays or MRI films. Wear loose clothes.' },
    { en: 'Skin or acne', hi: 'दाने या मुंहासे', doc: 'iyer', why: 'For rashes, acne, pigmentation and itching.', bring: 'The creams you use now. Come without make-up.' },
    { en: 'Hair fall', hi: 'बाल झड़ना', doc: 'iyer', why: 'The scalp is examined first, then bloods if needed.', bring: 'Any thyroid or iron reports from the last six months.' },
    { en: 'Toothache', hi: 'दांत दर्द', doc: 'joshi', why: 'Pain relief and an X-ray happen in the first visit.', bring: 'A list of medicines, above all blood thinners.' },
    { en: 'Pregnancy or periods', hi: 'गर्भावस्था या माहवारी', doc: 'khan', why: 'Pregnancy care, irregular periods, PCOS and menopause.', bring: 'The date of your last period and any scan reports.', soon: 'You are pregnant and have heavy bleeding or severe pain.' }
  ];

  /* ---------- time ---------- */
  const now = (() => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    return { base: Date.UTC(p.year, p.month - 1, p.day), min: p.hour * 60 + p.minute };
  })();
  const fmtDay = (ms, opt) => new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...opt }).format(ms);
  const DAYS = Array.from({ length: 7 }, (_, i) => {
    const ms = now.base + i * 864e5, dow = new Date(ms).getUTCDay();
    const [open, close] = CLINIC(dow);
    const first = i ? open : Math.max(open, Math.ceil(now.min / SLOT) * SLOT);
    return { i, dow, first, last: close - SLOT, ok: first <= close - SLOT,
      tab: i === 0 ? 'Today' : fmtDay(ms, { weekday: 'short' }),
      long: i === 0 ? 'today' : i === 1 ? 'tomorrow' : fmtDay(ms, { weekday: 'long' }),
      date: fmtDay(ms, { weekday: 'long', day: 'numeric', month: 'long' }) };
  });
  const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`;
  const hour = m => (m % 60 ? clock(m) : `${(m / 60 + 11) % 12 + 1} ${m < 720 ? 'am' : 'pm'}`);

  const shifts = (d, day) => d.hours[day.dow] || [];
  const isIn = (d, day, t) => shifts(d, day).some(([a, b]) => t >= a && t < b);
  const slots = (d, day) => shifts(d, day).flatMap(([a, b]) => {
    const out = [];
    for (let t = a; t + SLOT <= b; t += SLOT) if (t >= day.first) out.push(t);
    return out;
  });
  const nextSlot = (d, fromDay = 0, fromT = 0) => {
    for (const day of DAYS) {
      if (day.i < fromDay) continue;
      const t = slots(d, day).find(x => day.i > fromDay || x >= fromT);
      if (t !== undefined) return { day: day.i, t };
    }
    return null;
  };

  /* ---------- sky ---------- */
  // [minute, upper sky, horizon]. The jump at 6:20 → 6:40 pm is where the text flips from ink to white.
  const SKY = [
    [540, 'BBDDF6', 'FFE4BE'], [660, 'A9D4F5', 'E3F2FC'], [900, '9FCFF4', 'DDF0FB'], [1020, 'A9D0F0', 'FFE0AC'],
    [1100, 'C9CBEA', 'FFC78F'], [1120, '3F3F8F', 'B4567A'], [1160, '28307A', '8E4A80'], [1220, '151D52', '3F3C85'], [1260, '0F1644', '2B2F74']
  ].map(([m, a, b]) => [m, a, b].map((v, i) => (i ? [0, 2, 4].map(k => parseInt(v.substr(k, 2), 16)) : v)));
  const DUSK = 1110;
  function sky(t) {
    const i = clamp(SKY.findIndex(k => k[0] >= t), 1, SKY.length - 1);
    const [a, b] = [SKY[i - 1], SKY[i]], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2].map(c => `rgb(${a[c].map((v, k) => Math.round(v + (b[c][k] - v) * f)).join(' ')})`);
  }

  /* ---------- state ---------- */
  const start = (() => {
    const day = DAYS.find(d => d.ok);
    // today: from now on. Any other day: 11:40 am, when most doctors are in.
    return { day: day.i, t: day.i === 0 ? day.first : clamp(700, day.first, day.last) };
  })();
  const hero = { ...start };
  const pick = { doc: 'rao', ...start };

  /* ---------- hero ---------- */
  const heroEl = $('.hero'), arc = $('#arc'), svg = $('#arcSvg'), sun = $('#sun'), label = $('#sunLabel'), range = $('#sunRange');
  let geo;

  $('#windows').innerHTML = DOCTORS.map(d => `
    <a class="win" href="#book" data-doc="${d.id}">
      <span class="win__pane"><span class="win__frame"><img src="${d.img}" alt="" width="320" height="380" /></span></span>
      <b>${d.short}</b><small>${d.spec}</small><em></em>
    </a>`).join('');

  const at = t => {
    const a = Math.PI * (1 - (.055 + .89 * (t - DAWN) / (NIGHT - DAWN)));
    return [geo.cx + geo.rx * Math.cos(a), geo.hy - geo.ry * Math.sin(a), a];
  };
  const arcPath = (from, to) => {
    let d = '';
    for (let t = from; ; t = Math.min(t + 6, to)) {
      const [x, y] = at(t);
      d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      if (t >= to) return d;
    }
  };
  function layout() {
    const w = arc.clientWidth, h = arc.clientHeight, small = COMPACT.matches;
    geo = { small, w, cx: w / 2, hy: h + (small ? 6 : 0), rx: small ? w / 2 - 36 : Math.min(w / 2 - 160, 640), ry: h - (small ? 46 : 100) };
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    $$('.arc__hit, .arc__track', svg).forEach(p => p.setAttribute('d', arcPath(DAWN, NIGHT)));
    $('.arc__hours', svg).innerHTML = [540, 720, 900, 1080, 1260].map(m => {
      const [x, y, a] = at(m), off = small ? 24 : 36, end = m === DAWN || m === NIGHT;
      if (small && end) return `<text x="${clamp(x, 28, w - 28).toFixed(1)}" y="${(y + 20).toFixed(1)}" data-m="${m}">${hour(m)}</text>`;
      return `<text x="${(x + off * 1.15 * Math.cos(a)).toFixed(1)}" y="${(y - off * Math.sin(a)).toFixed(1)}" data-m="${m}">${hour(m)}</text>`;
    }).join('');
    drawSun(shown);
  }

  let shown = start.t;                     // minute the sun is drawn at (animates on load)
  function drawSun(t) {
    shown = t;
    const [x, y, a] = at(t), dusk = t >= DUSK, snap = Math.round(t / SLOT) * SLOT;
    const [top, low] = sky(t);
    heroEl.style.setProperty('--sky-a', top);
    heroEl.style.setProperty('--sky-b', low);
    heroEl.classList.toggle('is-dusk', dusk);
    document.body.classList.toggle('is-night', dusk);
    document.body.style.setProperty('--hero-ink', dusk ? '#FFFFFF' : '#16224F');
    sun.style.transform = `translate(${x}px, ${y}px)`;
    $('.arc__done', svg).setAttribute('d', arcPath(DAWN, Math.max(DAWN + 1, t)));
    $$('.arc__hours text', svg).forEach(n => { n.style.opacity = Math.abs(n.dataset.m - t) < (geo.small ? 50 : 100) ? 0 : 1; });

    const day = DAYS[hero.day], inNow = DOCTORS.filter(d => isIn(d, day, snap));
    $('b', label).textContent = clock(snap);
    $('span', label).textContent = inNow.length === 1 ? '1 doctor in' : `${inNow.length} doctors in`;
    // the label sits outside the path on wide screens (the headline is inside) and inside it on phones
    const lw = label.offsetWidth, lh = label.offsetHeight, c = Math.cos(a), s = Math.sin(a);
    const off = (geo.small ? -1 : 1) * ((geo.small ? 32 : 42) + lw / 2 * Math.abs(c) + lh / 2 * s);
    const lx = x + c * off, ly = y - s * off;
    label.style.transform = `translate(${clamp(lx - lw / 2, 8, geo.w - lw - 8)}px, ${ly - lh / 2}px)`;

    $$('.win').forEach(w => {
      const d = doctor(w.dataset.doc), shift = shifts(d, day).find(([s, e]) => snap >= s && snap < e);
      w.classList.toggle('is-in', !!shift);
      const later = !shift && shifts(d, day).find(([s]) => s > snap);
      const next = !shift && !later && nextSlot(d, hero.day + 1);
      $('em', w).textContent = shift ? `In till ${hour(shift[1])}` : later ? `From ${hour(later[0])}`
        : next ? `Next: ${DAYS[next.day].tab === 'Today' ? 'today' : DAYS[next.day].tab}` : 'Back next week';
    });
  }

  function setHero(day, t) {
    hero.day = day;
    hero.t = clamp(Math.round(t / SLOT) * SLOT, DAYS[day].first, DAYS[day].last);
    Object.assign(range, { min: DAYS[day].first, max: DAYS[day].last });
    range.value = hero.t;
    const n = DOCTORS.filter(d => isIn(d, DAYS[day], hero.t)).length;
    range.setAttribute('aria-valuetext', `${clock(hero.t)}, ${n} ${n === 1 ? 'doctor' : 'doctors'} in`);
    $('#heroBook').textContent = `Book ${clock(hero.t)} ${DAYS[day].long}`;
    press('#heroDays', 'day', day);
    drawSun(hero.t);
  }

  const press = (box, key, val) => $$(`${box} button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === String(val))));
  const dayButtons = () => DAYS.map(d => `<button type="button" data-day="${d.i}" aria-label="${d.date}"${d.ok ? '' : ' disabled'}>${d.tab}</button>`).join('');

  $('#heroDays').innerHTML = dayButtons();
  $('#heroDays').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stopIntro(); setHero(+b.dataset.day, hero.t); } });
  range.addEventListener('input', () => { stopIntro(); setHero(hero.day, +range.value); });

  const fromPointer = e => {
    const r = arc.getBoundingClientRect();
    const a = Math.atan2(Math.max(0, geo.hy - (e.clientY - r.top)) / geo.ry, (e.clientX - r.left - geo.cx) / geo.rx);
    return DAWN + (1 - a / Math.PI - .055) / .89 * (NIGHT - DAWN);
  };
  sun.addEventListener('pointerdown', e => {
    e.preventDefault(); stopIntro();
    sun.setPointerCapture(e.pointerId); sun.classList.add('is-drag');
    range.focus({ preventScroll: true });
  });
  sun.addEventListener('pointermove', e => { if (sun.classList.contains('is-drag')) setHero(hero.day, fromPointer(e)); });
  ['pointerup', 'pointercancel'].forEach(n => sun.addEventListener(n, () => sun.classList.remove('is-drag')));
  $('.arc__hit', svg).addEventListener('click', e => { stopIntro(); setHero(hero.day, fromPointer(e)); });

  /* sunrise on load: the sun climbs from opening time and the windows light up as it passes */
  let raf = 0;
  const stopIntro = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  function intro() {
    const t0 = performance.now(), from = DAWN, to = hero.t, ms = 1700;
    const step = n => {
      const p = clamp((n - t0) / ms, 0, 1), e = 1 - Math.pow(1 - p, 3);
      drawSun(from + (to - from) * e);
      raf = p < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  }

  /* ---------- concerns ---------- */
  $('#concernList').innerHTML = CONCERNS.map((c, i) => `<button type="button" data-c="${i}"><b>${c.en}</b><span lang="hi">${c.hi}</span></button>`).join('');
  function showConcern(i) {
    const c = CONCERNS[i], d = doctor(c.doc), n = nextSlot(d);
    press('#concernList', 'c', i);
    $('#answer').innerHTML = `
      ${c.stop ? `<p class="answer__stop"><b>Hurting right now?</b> ${c.stop}</p>` : ''}
      <div class="answer__doc"><img src="${d.img}" alt="" width="92" height="108" /><div><p>See</p><h3>${d.name}</h3><p>${d.spec}</p></div></div>
      <dl>
        <div><dt>Why</dt><dd>${c.why}</dd></div>
        <div><dt>Bring</dt><dd>${c.bring}</dd></div>
        ${c.soon ? `<div><dt>Come straight in, without booking, if</dt><dd>${c.soon}</dd></div>` : ''}
        <div><dt>Fee</dt><dd>₹${d.fee}, with a free follow-up within 7 days</dd></div>
      </dl>
      <a class="btn btn--wide" href="#book" data-doc="${d.id}" data-day="${n.day}" data-t="${n.t}">Book ${clock(n.t)} ${DAYS[n.day].long}</a>`;
  }
  $('#concernList').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    showConcern(+b.dataset.c);
    if (innerWidth <= 860) $('#answer').scrollIntoView({ block: 'start' });
  });

  /* ---------- fees ---------- */
  $('#docFees').innerHTML = DOCTORS.map(d => `<tr><th scope="row">${d.name} <span>${d.spec}</span></th><td>₹${d.fee}</td></tr>`).join('')
    + '<tr><th scope="row">Follow-up within 7 days</th><td>Free</td></tr>';

  /* ---------- booking ---------- */
  const nameIn = $('#fName'), phoneIn = $('#fPhone'), done = $('#slipDone');
  $('#fDoc').innerHTML = DOCTORS.map(d => `<button type="button" data-doc="${d.id}"><img src="${d.img}" alt="" width="54" height="62" loading="lazy" /><span><b>${d.name}</b><span>${d.spec}, ₹${d.fee}</span></span></button>`).join('');

  function setPick(p) {
    Object.assign(pick, p);
    const d = doctor(pick.doc);
    let list = slots(d, DAYS[pick.day]);
    if (!list.length) {                    // doctor is off that day: move to the next day they sit
      const n = nextSlot(d, pick.day) || nextSlot(d);
      Object.assign(pick, n);
      list = slots(d, DAYS[pick.day]);
    }
    if (!list.includes(pick.t)) pick.t = list.find(t => t >= pick.t) ?? list[list.length - 1];

    press('#fDoc', 'doc', pick.doc);
    $('#fDay').innerHTML = DAYS.map(x => `<button type="button" data-day="${x.i}" aria-label="${x.date}"${slots(d, x).length ? '' : ' disabled'}>${x.tab}</button>`).join('');
    press('#fDay', 'day', pick.day);
    $('#fTime').innerHTML = list.map(t => `<button type="button" data-t="${t}">${clock(t)}</button>`).join('');
    press('#fTime', 't', pick.t);

    const [top, low] = sky(pick.t), box = $('.slip__sky');
    box.style.setProperty('--sky-a', top);
    box.style.setProperty('--sky-b', low);
    box.style.setProperty('--slip-ink', pick.t >= DUSK ? '#FFFFFF' : '#16224F');
    const a = Math.PI * (1 - (.055 + .89 * (pick.t - DAWN) / (NIGHT - DAWN)));
    $('#slipSun').setAttribute('cx', 200 + 170 * Math.cos(a));
    $('#slipSun').setAttribute('cy', 150 - 120 * Math.sin(a));
    $('#slipDay').textContent = DAYS[pick.day].date;
    $('#slipTime').textContent = clock(pick.t);
    $('#slipDoc').textContent = d.name;
    $('#slipRoom').textContent = d.room;
    $('#slipFee').textContent = `₹${d.fee}`;
    done.textContent = '';                 // any change after confirming needs a new confirmation
  }
  const showName = () => { $('#slipName').textContent = nameIn.value.trim() || 'Add a name'; done.textContent = ''; };

  const again = (box, key) => $(box).addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const v = b.dataset[key];
    setPick({ [key]: key === 'doc' ? v : +v });
    $(`${box} [aria-pressed="true"]`).focus({ preventScroll: true });   // buttons are redrawn, keep keyboard focus
  });
  again('#fDoc', 'doc'); again('#fDay', 'day'); again('#fTime', 't');

  /* every "book" link on the page carries its choice into the form */
  $('#heroBook').addEventListener('click', () => {
    const inNow = DOCTORS.filter(d => isIn(d, DAYS[hero.day], hero.t));
    setPick({ doc: (inNow.find(d => d.id === pick.doc) || inNow[0]).id, day: hero.day, t: hero.t });
  });
  document.addEventListener('click', e => {
    const win = e.target.closest('.win'), ans = e.target.closest('#answer a');
    if (win) {
      const d = doctor(win.dataset.doc);
      setPick({ doc: d.id, ...(isIn(d, DAYS[hero.day], hero.t) ? hero : nextSlot(d, hero.day, hero.t) || nextSlot(d)) });
    }
    if (ans) setPick({ doc: ans.dataset.doc, day: +ans.dataset.day, t: +ans.dataset.t });
  });

  const fail = (input, box, msg) => { $(box).textContent = msg; input.setAttribute('aria-invalid', String(!!msg)); return !!msg; };
  const digits = () => phoneIn.value.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
  const badName = () => fail(nameIn, '#eName', nameIn.value.trim().length < 2 ? "Enter the patient's name." : '');
  const badPhone = () => fail(phoneIn, '#ePhone', /^[6-9]\d{9}$/.test(digits()) ? '' : 'Enter a 10-digit mobile number.');
  nameIn.addEventListener('input', () => { showName(); if (nameIn.getAttribute('aria-invalid') === 'true') badName(); });
  phoneIn.addEventListener('input', () => { if (phoneIn.getAttribute('aria-invalid') === 'true') badPhone(); });

  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = badName(), p = badPhone();
    if (n || p) { (n ? nameIn : phoneIn).focus(); return; }
    const d = doctor(pick.doc);
    const no = slots(d, { ...DAYS[pick.day], first: 0 }).indexOf(pick.t) + 1;
    done.innerHTML = `<b>Token ${d.name.split(' ').slice(1).map(w => w[0]).join('')}-${String(no).padStart(2, '0')}</b>On the live site this slip goes to the patient's WhatsApp.`;
    $('#slip').focus({ preventScroll: true });
    $('#slip').scrollIntoView({ block: 'nearest' });
  });

  /* ---------- nav and mobile bar ---------- */
  const nav = $('#nav'), menu = $('#menuBtn');
  const openNow = (() => {
    const [a, b] = CLINIC(DAYS[0].dow);
    if (now.min >= a && now.min < b) return `OPD open till ${hour(b)}`;
    const n = DAYS.find(d => d.i > 0 || now.min < a);
    return `OPD opens ${n.i ? `${n.long} ` : ''}${hour(CLINIC(n.dow)[0])}`;
  })();
  $('#openNow').textContent = openNow;
  const toggle = on => { nav.classList.toggle('is-open', on); menu.setAttribute('aria-expanded', String(on)); menu.textContent = on ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('is-open')));
  $('#navLinks').addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  new IntersectionObserver(([e]) => $('#bar').classList.toggle('is-off', e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' }).observe($('#book'));

  /* ---------- go ---------- */
  layout();
  setHero(hero.day, hero.t);
  showConcern(0);
  setPick({});
  showName();
  onScroll();
  new ResizeObserver(layout).observe(arc);
  if (document.fonts) document.fonts.ready.then(() => drawSun(shown));
  if (!REDUCED && scrollY < 40) intro();
})();
