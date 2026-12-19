/* KINETIC · Performance & Health Club */
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isMobile = () => matchMedia('(max-width:900px)').matches;

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const t = $(id); if (!t) return;
  e.preventDefault(); closeDrawer();
  lenis.scrollTo(t, { offset: id === '#top' ? 0 : -20 });
}));

/* ---------- nav ---------- */
const nav = $('#nav'), menu = $('.nav__menu'), drawer = $('#drawer');
function closeDrawer() { drawer.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => {
  const o = drawer.classList.toggle('open');
  menu.setAttribute('aria-expanded', o);
});
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('hide', scroll > 300 && scroll > lastY && !drawer.classList.contains('open'));
  lastY = scroll;
});

/* ---------- loader: lanes + 3-2-1-GO ---------- */
const lanes = $$('.ld-lanes i');
const count = $('#ldCount');
const intro = gsap.timeline({ delay: .2 });
gsap.set(lanes, { '--d': 0 });
gsap.set(count, { autoAlpha: 0 });
// draw the white lane lines (CSS: ::after scaleX(var(--d)))
intro.to(lanes, { '--d': 1, duration: .6, stagger: .05, ease: 'power3.inOut' }, 0);
['3', '2', '1', 'GO'].forEach((n, i) => {
  intro.add(() => { count.textContent = n; }, .5 + i * .5)
    .fromTo(count, { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .3, ease: 'back.out(2)' }, .5 + i * .5)
    .to(count, { autoAlpha: n === 'GO' ? 1 : 0, duration: .15 }, .5 + i * .5 + .35);
});
intro
  .to('.ld-label', { autoAlpha: 0, duration: .2 }, 2.3)
  .to(count, { xPercent: 60, autoAlpha: 0, skewX: -20, duration: .35, ease: 'power3.in' }, 2.55)
  .to(lanes, { xPercent: i => (i % 2 ? -101 : 101), duration: .8, stagger: .04, ease: 'power4.inOut' }, 2.6)
  .add(() => { $('#loader').remove(); document.body.classList.remove('is-loading'); lenis.start(); }, 3.5)
  .add(heroIn, 2.9);

/* ---------- hero ---------- */
gsap.set('.hero h1 .row>span', { yPercent: 110 });
gsap.set(['.hero .kicker', '.hero__sub', '.hero__btns', '.hero__strip'], { autoAlpha: 0, y: 24 });
gsap.set('.hero__img', { clipPath: 'inset(100% 0 0 0 round 22px)' });
gsap.set('.hud', { autoAlpha: 0, scale: .8 });
function heroIn() {
  const t = gsap.timeline();
  t.to('.hero__img', { clipPath: 'inset(0% 0 0 0 round 22px)', duration: 1.2, ease: 'power4.inOut' }, 0)
    .to('.hero__img img', { scale: 1.02, duration: 1.8, ease: 'power3.out' }, 0)
    .to('.hero h1 .row>span', { yPercent: 0, duration: 1, stagger: .09, ease: 'power4.out' }, .2)
    .to(['.hero .kicker', '.hero__sub', '.hero__btns'], { autoAlpha: 1, y: 0, duration: .8, stagger: .1, ease: 'power3.out' }, .6)
    .to('.hud', { autoAlpha: 1, scale: 1, duration: .7, stagger: .12, ease: 'back.out(1.8)' }, .9)
    .to('.hero__strip', { autoAlpha: 1, y: 0, duration: .8 }, 1)
    .add(countStrip, 1);
}
function countStrip() {
  $$('.hero__strip b').forEach(b => {
    const o = { v: 0 }, n = +b.dataset.n;
    gsap.to(o, { v: n, duration: 2, ease: 'power2.out', onUpdate: () => b.textContent = Math.round(o.v).toLocaleString('en-IN') + (n === 3200 ? '+' : '') });
  });
}
// live HUD: heartbeat line
const hrPts = Array.from({ length: 30 }, () => 15);
let hrT = 0;
setInterval(() => {
  hrT++;
  const beat = hrT % 6;
  const y = beat === 0 ? 2 : beat === 1 ? 27 : 15 + (Math.random() * 4 - 2);
  hrPts.shift(); hrPts.push(y);
  $('#hudLine').setAttribute('points', hrPts.map((v, i) => `${i * 4},${v}`).join(' '));
  if (beat === 0) $('#hudHr').textContent = 124 + Math.round(Math.random() * 10);
}, 140);
setInterval(() => {
  const k = $('#hudKcal'); const v = +k.textContent + 1;
  k.textContent = v; $('#hudBar').style.width = Math.min(100, v / 7) + '%';
}, 2200);
// parallax on scroll
gsap.to('.hero__img img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.hud--hr', { y: -80, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.hud--kcal', { y: -140, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

/* ---------- speed skew on big headings ---------- */
const skewEls = $$('.sec-head h2, .calc__head h2, .programs__head h2');
const skewTo = skewEls.map(el => gsap.quickTo(el, 'skewX', { duration: .5, ease: 'power3' }));
lenis.on('scroll', ({ velocity }) => {
  const s = gsap.utils.clamp(-10, 10, velocity * -.35);
  skewTo.forEach(f => f(s));
});

/* ---------- programs: runner laps the stadium ---------- */
const PROGS = [
  { name: 'Run Club', img: 'img/p-run.jpg', txt: 'Track intervals on Tuesday, a long run on Sunday and a coach who fixes your form.' },
  { name: 'Strength', img: 'img/p-strength.jpg', txt: 'Barbell basics to powerlifting. Every lift logged, every month stronger.' },
  { name: 'HIIT Lab', img: 'img/p-hiit.jpg', txt: '40 minutes, heart-rate screens on the wall, and a room that pushes you.' },
  { name: 'Mobility', img: 'img/p-mobility.jpg', txt: 'Yoga flow and stretching to move better, recover faster and stay pain-free.' }
];
let progIdx = 0;
function setProg(i) {
  if (i === progIdx) return; progIdx = i;
  const p = PROGS[i];
  gsap.timeline()
    .to('#progCard', { rotateY: 90, duration: .22, ease: 'power2.in' })
    .add(() => {
      $('#progImg').src = p.img; $('#progName').textContent = p.name;
      $('#progNo').textContent = `Lane ${i + 1} · ${p.name}`; $('#progTxt').textContent = p.txt; $('#progSide').textContent = p.txt;
    })
    .to('#progCard', { rotateY: 0, duration: .3, ease: 'power2.out' });
}
PROGS.forEach(p => { const im = new Image(); im.src = p.img; });
const lapTl = gsap.timeline({ defaults: { ease: 'none' } });
lapTl
  .to(['#runner', '#runnerGlow'], { motionPath: { path: '#lapPath', align: '#lapPath', alignOrigin: [.5, .5] }, duration: 1 }, 0)
  ;
const lapRun = $('#lapRun');
lapTl.eventCallback('onUpdate', () => { lapRun.style.strokeDashoffset = (1 - lapTl.progress()).toFixed(4); });
ScrollTrigger.create({
  trigger: '.programs', start: 'top top', end: '+=260%', pin: '.programs__pin', scrub: .6, animation: lapTl,
  onUpdate: s => {
    $('#lapPct').textContent = Math.round(s.progress * 100);
    setProg(Math.min(3, Math.floor(s.progress * 4)));
  }
});
gsap.set('.stadium__card', { transformPerspective: 900 });

/* ---------- section reveals ---------- */
$$('.sec-head, .calc__head').forEach(h => gsap.from(h.children, {
  y: 40, autoAlpha: 0, duration: .9, stagger: .1, ease: 'power3.out',
  scrollTrigger: { trigger: h, start: 'top 82%' }
}));
gsap.from('.results .res', { y: 50, autoAlpha: 0, duration: .8, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.results', start: 'top 80%' } });
gsap.from('.inputs', { x: -40, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.calc__grid', start: 'top 80%' } });
gsap.from('.plan', { y: 60, autoAlpha: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.plan-grid', start: 'top 80%' } });
gsap.to('.join__bg img', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.join', start: 'top bottom', end: 'bottom bottom', scrub: true } });
gsap.from('.join h2', { yPercent: 30, autoAlpha: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.join', start: 'top 60%' } });

/* ---------- coaches fan ---------- */
const mm = gsap.matchMedia();
mm.add('(min-width:901px)', () => {
  const cards = $$('.card');
  const spread = [-1.5, -.5, .5, 1.5];
  gsap.set(cards, { rotate: (i) => (i - 1.5) * 3, x: 0, y: 30 });
  gsap.to(cards, {
    x: i => spread[i] * Math.min(window.innerWidth * .21, 270),
    rotate: i => spread[i] * 6, y: i => Math.abs(spread[i]) * 26,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.fan', start: 'top 85%', end: 'top 30%', scrub: .8 }
  });
});

/* ---------- stories: stacked cards shrink as the next one arrives ---------- */
const stories = $$('.story');
stories.forEach((s, i) => {
  if (i === stories.length - 1) return;
  gsap.to(s, {
    scale: .92 - (stories.length - 2 - i) * .02, filter: 'brightness(.7)', ease: 'none',
    scrollTrigger: { trigger: stories[i + 1], start: 'top 95%', end: 'top 110px', scrub: true }
  });
});

/* ---------- timetable ---------- */
const CLASSES = [
  ['Track Intervals', 'Run Club', 'Vikram Reddy', 4, '#2346ff'],
  ['Barbell Basics', 'Strength', 'Meera Iyer', 3, '#e8553a'],
  ['HIIT 40', 'HIIT Lab', 'Aditya Rao', 5, '#0d0f14'],
  ['Flow & Stretch', 'Mobility', 'Nisha Thomas', 1, '#3ec46d'],
  ['Power Hour', 'Strength', 'Meera Iyer', 4, '#e8553a'],
  ['Box & Burn', 'HIIT Lab', 'Aditya Rao', 4, '#0d0f14'],
  ['Easy 5K', 'Run Club', 'Vikram Reddy', 2, '#2346ff'],
  ['Core & Spine', 'Mobility', 'Nisha Thomas', 2, '#3ec46d']
];
const TIMES = ['05:30', '06:45', '08:00', '12:30', '17:30', '18:45', '20:00'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayWrap = $('#days'), list = $('#ttList');
const base = new Date(); const dow = (base.getDay() + 6) % 7;
DAYS.forEach((d, i) => {
  const dt = new Date(base); dt.setDate(base.getDate() - dow + i);
  const b = document.createElement('button');
  b.innerHTML = `<span>${d}</span><b>${dt.getDate()}</b>`;
  b.addEventListener('click', () => showDay(i));
  dayWrap.appendChild(b);
});
function showDay(i) {
  $$('#days button').forEach((b, j) => b.classList.toggle('on', i === j));
  const n = i === 6 ? 4 : i === 5 ? 5 : 7;
  const rows = [];
  for (let k = 0; k < n; k++) {
    const c = CLASSES[(i * 3 + k * 5) % CLASSES.length];
    const t = i >= 5 ? TIMES[[0, 1, 2, 4, 5][k]] : TIMES[k];
    const spots = (i * 7 + k * 3) % 11;
    rows.push(`<div class="slot" style="--c:${c[4]}"><span class="slot__t">${t}</span><div class="slot__n">${c[0]}<small>${c[1]} · 45 min</small></div><span class="slot__c">${c[2]}</span><div class="slot__i" title="Intensity">${[1, 2, 3, 4, 5].map(x => `<i class="${x <= c[3] ? 'on' : ''}"></i>`).join('')}</div><button class="slot__b">${spots ? spots + ' spots · Book' : 'Waitlist'}</button></div>`);
  }
  list.innerHTML = rows.join('');
  gsap.from('.slot', { x: 40, autoAlpha: 0, duration: .5, stagger: .05, ease: 'power3.out' });
  $$('.slot__b').forEach(b => b.addEventListener('click', () => { b.classList.add('booked'); b.textContent = 'Booked ✓'; }));
  ScrollTrigger.refresh();
}
showDay(dow);

/* =========================================================
   HEALTH CALCULATOR
   ========================================================= */
const S = { sex: 'm', act: 1.55, goal: 'keep' };
const ids = ['age', 'height', 'weight', 'waist', 'neck', 'hip'];
const el = Object.fromEntries(ids.map(i => [i, $('#' + i)]));
const fmt = n => Math.round(n).toLocaleString('en-IN');

function fillTrack(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
ids.forEach(i => el[i].addEventListener('input', () => { fillTrack(el[i]); calc(); }));
$$('.seg button').forEach(b => b.addEventListener('click', () => {
  $$('.seg button').forEach(x => x.classList.toggle('on', x === b));
  S.sex = b.dataset.sex; $('#hipRow').hidden = S.sex !== 'f';
  if (S.sex === 'f' && +el.neck.value > 36) { el.neck.value = 33; el.waist.value = 76; fillTrack(el.neck); fillTrack(el.waist); }
  calc();
}));
function chipGroup(sel, key, attr, parse) {
  $$(sel + ' button').forEach(b => b.addEventListener('click', () => {
    $$(sel + ' button').forEach(x => x.classList.toggle('on', x === b));
    S[key] = parse(b.dataset[attr]); calc();
  }));
}
chipGroup('#activity', 'act', 'a', parseFloat);
chipGroup('#goal', 'goal', 'g', v => v);

// BMI gauge arcs: BMI 15 (left) .. 40 (right)
const CX = 120, CY = 120, R = 100;
const bmiAng = b => 180 - (gsap.utils.clamp(15, 40, b) - 15) / 25 * 180;
const pt = a => [CX + R * Math.cos(a * Math.PI / 180), CY - R * Math.sin(a * Math.PI / 180)];
[[15, 18.5], [18.5, 25], [25, 30], [30, 40]].forEach(([a, b], i) => {
  const gap = i ? 1.6 : 0, gapEnd = i < 3 ? 1.6 : 0;
  const p1 = pt(bmiAng(a) - gap), p2 = pt(bmiAng(b) + gapEnd);
  $('.g' + (i + 1)).setAttribute('d', `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
});
const needle = { r: -90 };
const numState = {};
function tweenNum(key, to, node, f) {
  const o = numState[key] || (numState[key] = { v: to });
  gsap.to(o, { v: to, duration: .6, ease: 'power3.out', overwrite: true, onUpdate: () => node.innerHTML = f(o.v) });
}
function tag(node, text, cls) { node.textContent = text; node.className = 'pill' + (cls ? ' ' + cls : ''); }

function calc() {
  const age = +el.age.value, h = +el.height.value, w = +el.weight.value;
  const waist = +el.waist.value, neck = +el.neck.value, hip = +el.hip.value;
  const m = S.sex === 'm';
  $('#oAge').textContent = age; $('#oH').textContent = h; $('#oW').textContent = w;
  $('#oWaist').textContent = waist; $('#oNeck').textContent = neck; $('#oHip').textContent = hip;
  const inch = h / 2.54; $('#oFt').textContent = `${Math.floor(inch / 12)}′${Math.round(inch % 12)}″`;

  // BMI
  const hm = h / 100, bmi = w / (hm * hm);
  tweenNum('bmi', bmi, $('#bmiVal'), v => v.toFixed(1));
  gsap.to(needle, { r: 90 - bmiAng(bmi), duration: 1, ease: 'elastic.out(1,.55)', overwrite: true,
    onUpdate: () => $('#needle').setAttribute('transform', `rotate(${needle.r} 120 120)`) });
  const bt = $('#bmiTag');
  if (bmi < 18.5) tag(bt, 'Underweight', 'low'); else if (bmi < 25) tag(bt, 'Healthy'); else if (bmi < 30) tag(bt, 'Overweight', 'warn'); else tag(bt, 'Obese', 'bad');

  // Calories: Mifflin-St Jeor
  const bmr = 10 * w + 6.25 * h - 5 * age + (m ? 5 : -161);
  const tdee = bmr * S.act;
  const adj = { lose: -500, keep: 0, gain: 300 }[S.goal];
  const kcal = Math.max(m ? 1500 : 1200, tdee + adj);
  tweenNum('kcal', kcal, $('#kcalVal'), fmt);
  tweenNum('bmr', bmr, $('#bmrVal'), fmt);
  tweenNum('tdee', tdee, $('#tdeeVal'), fmt);
  $('#goalTag').textContent = { lose: 'Fat loss · −500', keep: 'Maintain', gain: 'Muscle · +300' }[S.goal];
  const protG = Math.min(w, 25 * hm * hm) * (S.goal === 'keep' ? 1.6 : 2.0);
  const fatG = kcal * .27 / 9;
  const carbG = Math.max(0, (kcal - protG * 4 - fatG * 9) / 4);
  tweenNum('p', protG, $('#mP'), v => fmt(v) + ' g');
  tweenNum('c', carbG, $('#mC'), v => fmt(v) + ' g');
  tweenNum('f', fatG, $('#mF'), v => fmt(v) + ' g');
  const pP = protG * 4 / kcal * 100, pF = fatG * 9 / kcal * 100, pC = 100 - pP - pF;
  const gapD = 1.2;
  $('#dP').style.strokeDasharray = `${pP - gapD} ${100 - pP + gapD}`; $('#dP').style.strokeDashoffset = 0;
  $('#dC').style.strokeDasharray = `${pC - gapD} ${100 - pC + gapD}`; $('#dC').style.strokeDashoffset = -pP;
  $('#dF').style.strokeDasharray = `${pF - gapD} ${100 - pF + gapD}`; $('#dF').style.strokeDashoffset = -(pP + pC);

  // Body fat: US Navy (cm)
  let bf = m
    ? 495 / (1.0324 - .19077 * Math.log10(Math.max(1, waist - neck)) + .15456 * Math.log10(h)) - 450
    : 495 / (1.29579 - .35004 * Math.log10(Math.max(1, waist + hip - neck)) + .221 * Math.log10(h)) - 450;
  bf = gsap.utils.clamp(3, 60, bf);
  tweenNum('bf', bf, $('#fatVal'), v => v.toFixed(1) + '<small>%</small>');
  $('#fatKg').textContent = (w * bf / 100).toFixed(1) + ' kg';
  $('#leanKg').textContent = (w * (1 - bf / 100)).toFixed(1) + ' kg';
  gsap.to('#fatFill', { attr: { y: 160 - 160 * Math.min(1, bf / 45) }, duration: .8, ease: 'power3.out', overwrite: true });
  const cuts = m ? [6, 14, 18, 25] : [14, 21, 25, 32];
  const ft = $('#fatTag');
  if (bf < cuts[0]) tag(ft, 'Essential', 'low'); else if (bf < cuts[1]) tag(ft, 'Athlete'); else if (bf < cuts[2]) tag(ft, 'Fitness');
  else if (bf < cuts[3]) tag(ft, 'Average', 'warn'); else tag(ft, 'High', 'bad');

  // Healthy weight range (BMI 18.5–24.9)
  const lo = Math.round(18.5 * hm * hm), hi = Math.round(24.9 * hm * hm);
  $('#idealVal').textContent = `${Math.round(lo)}–${Math.round(hi)} kg`;
  const sMin = Math.min(lo * .75, w - 5), sMax = Math.max(hi * 1.3, w + 5);
  const pos = v => ((v - sMin) / (sMax - sMin) * 100) + '%';
  $('#idealBand').style.left = pos(lo); $('#idealBand').style.width = `calc(${pos(hi)} - ${pos(lo)})`;
  $('#idealYou').style.left = pos(w);
  $('#idealNote').textContent = w < lo ? `About ${lo - w} kg below your healthy range.`
    : w > hi ? `About ${w - hi} kg above your healthy range.` : "You're inside your healthy range.";

  // Water: 35 ml per kg + activity
  const water = w * .035 + (S.act - 1.2) * 1.2;
  $('#waterVal').textContent = water.toFixed(1) + ' L';
  $('#waterGlasses').textContent = `About ${Math.round(water / .25)} glasses a day`;
  $('#waterFill').style.height = Math.min(92, water / 5 * 100) + '%';

  // Heart-rate zones: Tanaka max HR
  const max = Math.round(208 - .7 * age);
  $('#maxHr').textContent = 'Max ' + max + ' bpm';
  const Z = [['Z1 Easy', .5, .6, '#7fa6ff'], ['Z2 Base', .6, .7, '#3ec46d'], ['Z3 Tempo', .7, .8, '#ffb020'], ['Z4 Hard', .8, .9, '#e8553a'], ['Z5 Max', .9, 1, '#0d0f14']];
  const zl = $('#zones');
  if (!zl.children.length) zl.innerHTML = Z.map(z => `<li><span>${z[0]}</span><div class="bar"><i style="background:${z[3]};width:0"></i></div><em></em></li>`).join('');
  $$('li', zl).forEach((li, i) => {
    const z = Z[i];
    li.querySelector('em').textContent = `${Math.round(max * z[1])}–${Math.round(max * z[2])}`;
    li.querySelector('i').style.width = (z[2] * 100 - 40) / .6 + '%';
  });

  // Recommended plan
  let plan;
  if (S.goal === 'lose' || bmi >= 27) plan = ['HIIT Lab + Run Club', `3 HIIT sessions and 2 easy runs a week. Eat about ${fmt(kcal)} kcal with ${fmt(protG)} g protein.`];
  else if (S.goal === 'gain' || bmi < 18.5) plan = ['Strength + Mobility', `4 strength sessions and 1 mobility class a week. Eat about ${fmt(kcal)} kcal with ${fmt(protG)} g protein.`];
  else plan = ['Strength + Run Club', '3 strength sessions and 2 runs a week, with a body scan every 4 weeks.'];
  if (age >= 55) plan[1] = 'Low-impact strength twice a week, mobility twice a week and walks. Coach-led from day one.';
  $('#planName').textContent = plan[0]; $('#planTxt').textContent = plan[1];
}
ids.forEach(i => fillTrack(el[i]));
calc();

/* refresh after fonts and images settle */
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
