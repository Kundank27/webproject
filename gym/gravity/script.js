/* =========================================================
   GRAVITY · Strength & Conditioning · interactions
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const HAS_MATTER = !!window.Matter;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH = matchMedia('(hover: none)').matches;
  const DPR = () => Math.min(devicePixelRatio || 1, 2);
  const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);
  else document.body.classList.add('no-gsap');

  const visible = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => visible.set(e.target, e.isIntersecting)), { rootMargin: '80px' });
  const watch = el => { if (el) { visible.set(el, false); io.observe(el); } };
  const isOn = el => !!visible.get(el);

  function fit(canvas) {
    const r = canvas.getBoundingClientRect(), d = DPR();
    canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d));
    const ctx = canvas.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  /* =========================================================
     LOADER · plates slam on, shutter rolls up
     ========================================================= */
  const loader = $('#loader');
  let siteStarted = false;
  function startSite() {
    if (siteStarted) return; siteStarted = true;
    document.body.classList.remove('is-loading');
    loader && loader.remove();
    heroIntro();
  }
  function runLoader() {
    if (!loader || !HAS_GSAP || REDUCED) { setTimeout(startSite, 300); return; }
    const kgEl = $('#ldKg'), cue = $('#ldCue');
    const L = $$('.ld-side--l .pl'), R = $$('.ld-side--r .pl');
    const W = [25, 20, 15, 10];
    const kg = { v: 0 };
    const setKg = () => kgEl.textContent = String(Math.round(kg.v)).padStart(3, '0');
    gsap.set(L, { x: '-60vw' }); gsap.set(R, { x: '60vw' });
    gsap.set('.ld-bar', { scaleX: 0 });
    const tl = gsap.timeline({ onComplete: startSite });
    tl.to('.ld-bar', { scaleX: 1, duration: .45, ease: 'expo.out' })
      .to(kg, { v: 20, duration: .3, onUpdate: setKg }, '<');
    let total = 20;
    W.forEach((w, i) => {
      total += w * 2;
      const t = total;
      tl.to([L[i], R[i]], { x: 0, duration: .26, ease: 'power4.in' }, i ? '+=.06' : '+=.1')
        .to('.ld-bar', { y: 5, duration: .05, yoyo: true, repeat: 1, ease: 'power1.out' })
        .to(kg, { v: t, duration: .2, ease: 'power2.out', onUpdate: setKg }, '<');
    });
    tl.add(() => { cue.textContent = '160 KG · LIFT'; cue.style.color = '#D7FF3A'; })
      .to('.ld-bar', { y: 4, duration: .05, repeat: 5, yoyo: true }, '+=.1')
      .to('.ld-bar', { y: -40, duration: .25, ease: 'power2.out' })
      .to('.ld-in', { y: '-110vh', duration: .7, ease: 'power3.in' }, '+=.05')
      .to(loader, { yPercent: -100, duration: .8, ease: 'power3.inOut' }, '-=.45');
  }

  /* =========================================================
     HERO · Matter.js physics pit
     ========================================================= */
  const hero = $('#hero'), pit = $('#pit');
  const items = $$('.pb', pit).map(el => ({ el, kind: el.dataset.k, body: null, w: 0, h: 0 }));
  let engine = null, walls = [], dropped = false, pitW = 0, pitH = 0, dropGen = 0;
  const drag = { c: null, item: null, id: null };

  function sizeVars() {
    pitW = pit.clientWidth; pitH = pit.clientHeight;
    let fs = Math.min(pitW / 3.7, pitH * .42);
    // size each letter's box to its real glyph so it rests exactly on the floor
    const ctx = (sizeVars.c ||= document.createElement('canvas').getContext('2d'));
    const word = items.filter(i => i.kind === 'letter').map(i => i.el.textContent);
    ctx.font = `400 100px Anton`;
    const per100 = word.reduce((a, ch) => a + ctx.measureText(ch).width + 4, 0) * .98;
    fs = Math.min(fs, pitW * (pitW < 640 ? .94 : .9) / per100 * 100);
    pit.style.setProperty('--fs', fs + 'px');
    ctx.font = `400 ${fs}px Anton`;
    items.filter(i => i.kind === 'letter').forEach(it => {
      const m = ctx.measureText(it.el.textContent);
      const A = m.actualBoundingBoxAscent, D = m.actualBoundingBoxDescent;
      const fA = m.fontBoundingBoxAscent || fs * .9, fD = m.fontBoundingBoxDescent || fs * .25;
      it.el.style.height = (A + D) + 'px';
      it.el.style.lineHeight = (2 * A - fA + fD) + 'px';
    });
    pit.style.setProperty('--cw', clamp(pitW * .13, 92, 210) + 'px');
    pit.style.setProperty('--ss', clamp(pitW * .012, 11, 18) + 'px');
    pit.style.setProperty('--pw', clamp(pitW * .1, 70, 150) + 'px');
    $$('.pb--plate-s', pit).forEach(p => p.style.setProperty('--pw', clamp(pitW * .075, 54, 110) + 'px'));
  }

  function buildWalls() {
    const { Bodies, Composite } = Matter;
    walls.forEach(w => Composite.remove(engine.world, w));
    const o = { isStatic: true, friction: .8 };
    walls = [
      Bodies.rectangle(pitW / 2, pitH + 60, pitW * 4, 120, o),
      Bodies.rectangle(-60, pitH / 2 - pitH, 120, pitH * 5, o),
      Bodies.rectangle(pitW + 60, pitH / 2 - pitH, 120, pitH * 5, o)
    ];
    Composite.add(engine.world, walls);
  }

  function makeBody(it, x, y) {
    const { Bodies } = Matter;
    it.w = it.el.offsetWidth; it.h = it.el.offsetHeight;
    const common = { friction: .55, frictionAir: .012, restitution: .18 };
    if (it.kind === 'plate') return Bodies.circle(x, y, it.w / 2, { ...common, restitution: .45, density: .004 });
    if (it.kind === 'pill') return Bodies.rectangle(x, y, it.w, it.h, { ...common, chamfer: { radius: it.h / 2 - 1 }, density: .0012 });
    if (it.kind === 'card') return Bodies.rectangle(x, y, it.w, it.h, { ...common, chamfer: { radius: 3 }, density: .0011 });
    return Bodies.rectangle(x, y, it.w * .94, it.h, { ...common, friction: .9, frictionStatic: 1.2, restitution: .05, chamfer: { radius: 4 }, density: .006 });
  }

  function dropAll() {
    if (!HAS_MATTER) return staticFallback();
    const { Engine, Composite, Body } = Matter;
    if (!engine) { engine = Engine.create({ gravity: { y: 1.15 } }); engine.positionIterations = 8; engine.velocityIterations = 6; }
    Composite.clear(engine.world, false); walls = [];
    const gen = ++dropGen;
    sizeVars(); buildWalls();
    // on narrow screens drop fewer extras so the word stays readable
    const small = pitW < 640, seen = {};
    items.forEach(it => {
      it.body = null; it.el.style.visibility = 'hidden';
      seen[it.kind] = (seen[it.kind] || 0) + 1;
      it.off = small && ((it.kind === 'card' && seen.card > 2) || (it.kind === 'pill' && seen.pill > 2) || (it.kind === 'plate' && seen.plate > 1));
      it.el.style.display = it.off ? 'none' : '';
    });

    const letters = items.filter(i => i.kind === 'letter');
    letters.forEach(it => { it.w = it.el.offsetWidth; });
    const total = letters.reduce((s, i) => s + i.w * .98, 0);
    let x = (pitW - total) / 2;
    const order = [];
    letters.forEach((it, i) => { order.push({ it, x: x + it.w * .49, delay: i * 90, rot: 0 }); x += it.w * .98; });
    const rest = items.filter(i => i.kind !== 'letter' && !i.off);
    rest.forEach((it, i) => order.push({ it, x: rand(pitW * .12, pitW * .88), delay: 900 + i * 160, rot: rand(-.6, .6) }));

    order.forEach(o => setTimeout(() => {
      if (gen !== dropGen) return;
      const it = o.it;
      it.body = makeBody(it, o.x, -it.el.offsetHeight - 40);
      it.body.plugin.item = it;
      Body.setAngle(it.body, o.rot);
      Body.setVelocity(it.body, { x: 0, y: it.kind === 'letter' ? 6 : 2 });
      if (it.kind === 'letter') { it.body.plugin.inertia = it.body.inertia; Body.setInertia(it.body, Infinity); it.locked = true; }
      Composite.add(engine.world, it.body);
      it.el.style.visibility = 'visible';
    }, o.delay));
    dropped = true;
  }

  function staticFallback() {
    sizeVars();
    let x = pitW * .04;
    items.forEach(it => {
      if (it.kind !== 'letter') return;
      it.el.style.visibility = 'visible';
      it.el.style.transform = `translate(${x}px, ${pitH - it.el.offsetHeight}px)`;
      x += it.el.offsetWidth * .94;
    });
  }

  function stepPhysics() {
    if (!engine || !isOn(hero)) return;
    Matter.Engine.update(engine, 1000 / 60);
    for (const it of items) {
      const b = it.body; if (!b) continue;
      if (b.position.y > pitH + 400) { Matter.Body.setPosition(b, { x: pitW / 2, y: -200 }); Matter.Body.setVelocity(b, { x: 0, y: 0 }); }
      it.el.style.transform = `translate(${(b.position.x - it.w / 2).toFixed(1)}px, ${(b.position.y - it.h / 2).toFixed(1)}px) rotate(${b.angle.toFixed(4)}rad)`;
    }
  }

  // letters stand upright until someone touches them
  const unlock = it => { if (it.locked && it.body) { Matter.Body.setInertia(it.body, it.body.plugin.inertia); it.locked = false; } };
  const pitPoint = e => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  if (pit) {
    watch(hero);
    items.forEach(it => {
      it.el.addEventListener('pointerdown', e => {
        if (!engine || !it.body) return;
        e.preventDefault();
        unlock(it);
        const p = pitPoint(e);
        drag.c = Matter.Constraint.create({ pointA: p, bodyB: it.body, pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y }, stiffness: .12, damping: .08, length: 0 });
        Matter.Composite.add(engine.world, drag.c);
        drag.item = it; drag.id = e.pointerId;
        it.el.setPointerCapture(e.pointerId);
      });
      it.el.addEventListener('pointermove', e => { if (drag.c && e.pointerId === drag.id) drag.c.pointA = pitPoint(e); });
      const end = e => { if (drag.c && e.pointerId === drag.id) { Matter.Composite.remove(engine.world, drag.c); drag.c = null; drag.item = null; } };
      it.el.addEventListener('pointerup', end);
      it.el.addEventListener('pointercancel', end);
    });
    // brush: a fast mouse sweep nudges whatever it passes through
    hero.addEventListener('pointermove', e => {
      if (!engine || drag.c || e.pointerType !== 'mouse') return;
      const p = pitPoint(e);
      const bodies = items.map(i => i.body).filter(Boolean);
      Matter.Query.point(bodies, p).forEach(b => Matter.Body.applyForce(b, p, { x: e.movementX * .0009 * b.mass, y: Math.min(0, e.movementY) * .0012 * b.mass }));
    });
    $('#shake').addEventListener('click', () => {
      if (!engine) return;
      items.forEach(it => { if (!it.body) return; unlock(it); Matter.Body.setVelocity(it.body, { x: rand(-9, 9), y: rand(-24, -12) }); Matter.Body.setAngularVelocity(it.body, rand(-.3, .3)); });
    });
    let rw = innerWidth;
    addEventListener('resize', () => {
      if (!dropped) return;
      if (Math.abs(innerWidth - rw) > 60) { rw = innerWidth; dropAll(); }
      else if (engine) { pitW = pit.clientWidth; pitH = pit.clientHeight; buildWalls(); }
    });
  }

  function heroIntro() {
    const go = () => dropAll();
    (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(go);
    if (HAS_GSAP) {
      gsap.from('.hero__top > *', { y: 30, opacity: 0, duration: .9, stagger: .1, ease: 'expo.out', delay: .2 });
      gsap.from('.nav', { top: -90, duration: .9, ease: 'expo.out', clearProps: 'top' });
    }
  }

  /* =========================================================
     VELOCITY MARQUEE
     ========================================================= */
  const vmRows = $$('.vm__row').map(r => ({ t: $('.vm__t', r), dir: +r.dataset.dir, x: 0 }));
  const vmSec = $('.vm'); watch(vmSec);
  let vmVel = 0, vmSign = 1, lastY = scrollY;
  addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; vmVel += d * .5; if (d) vmSign = Math.sign(d); }, { passive: true });
  function stepMarquee() {
    vmVel *= .9;
    if (!isOn(vmSec)) return;
    for (const r of vmRows) {
      const half = r.t.scrollWidth / 2;
      r.x -= (1.3 + Math.abs(vmVel)) * r.dir * vmSign;
      if (r.x <= -half) r.x += half; if (r.x > 0) r.x -= half;
      r.t.style.transform = `translateX(${r.x.toFixed(1)}px) skewX(${clamp(-vmVel * .6, -18, 18).toFixed(2)}deg)`;
    }
  }

  /* =========================================================
     MANIFESTO · words light up on scroll
     ========================================================= */
  const mani = $('#mani');
  if (mani) {
    const words = [];
    const wrap = (node, parent) => {
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) parent.appendChild(document.createTextNode(part));
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; parent.appendChild(s); words.push(s); }
      });
    };
    [...mani.childNodes].forEach(n => {
      if (n.nodeType === 3) { const f = document.createDocumentFragment(); wrap(n, f); mani.replaceChild(f, n); }
      else if (n.nodeName === 'MARK') { const t = n.textContent; n.textContent = ''; wrap(document.createTextNode(t), n); n.style.cssText = ''; }
    });
    const marks = $$('mark', mani);
    marks.forEach(m => m.querySelector('.w') && (m.firstW = m.querySelector('.w')));
    $$('mark', mani).forEach(m => { m.style.setProperty('--m', 0); });
    const style = document.createElement('style');
    style.textContent = '.mani__text mark::before{transition:transform .5s cubic-bezier(.22,1,.36,1)}';
    document.head.appendChild(style);
    const light = p => {
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.style.opacity = i < n ? 1 : .14);
      marks.forEach(m => m.style.setProperty('--m', +(words.indexOf(m.firstW) < n)));
    };
    if (HAS_GSAP) ScrollTrigger.create({ trigger: mani, start: 'top 78%', end: 'bottom 40%', scrub: true, onUpdate: s => light(s.progress) });
    else light(1);
  }
  $$('.mani__stats b').forEach(b => {
    const to = parseFloat(b.dataset.to), dec = to % 1 ? 1 : 0;
    const fmt = v => dec ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN');
    if (!HAS_GSAP) { b.textContent = fmt(to); return; }
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => b.textContent = fmt(o.v), scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });

  /* =========================================================
     PROGRAMS · intensity dial
     ========================================================= */
  const PROGS = [
    { name: 'Mobility Flow', short: 'Mobility', desc: 'Yoga-based mobility, breathwork and joint prep. The class that makes every other class feel easier.', time: '45 min', kcal: '150–220', for: 'Recovery & range', img: '1544367567-0f2fcb009e0b' },
    { name: 'Personal Coaching', short: 'Coaching', desc: 'One coach, one plan, one goal. Assessment, programming and form checks every session, at your pace.', time: '60 min', kcal: 'You set it', for: 'Beginners & comebacks', img: '1584466977773-e625c37cdd50' },
    { name: 'Barbell Strength', short: 'Strength', desc: 'Squat, bench, deadlift and press in 12-week blocks. Every rep is coached, every PR rings the bell.', time: '60 min', kcal: '350–450', for: 'Getting strong', img: '1574680096145-d05b474e2155' },
    { name: 'Fight Club', short: 'Boxing', desc: 'Pad work, footwork and bag rounds with ex-national boxers. Zero sparring unless you ask for it.', time: '50 min', kcal: '600–750', for: 'Stress & speed', img: '1549719386-74dfcbf7dbed' },
    { name: 'The Engine', short: 'HIIT', desc: 'Sleds, rowers, bikes and burpees in timed waves. Short, brutal, and over before you can quit.', time: '40 min', kcal: '700–900', for: 'Conditioning', img: '1607962837359-5e7e89f86776' }
  ];
  const ANG = [-120, -60, 0, 60, 120];
  const dial = $('#dial'), knob = $('#knob'), cap = $('.dial__cap'), imgsBox = $('#progImgs');
  const dialSt = { ang: 0, target: 0, idx: 2, dragging: false };
  const LED_C = ['#D7FF3A', '#D7FF3A', '#FFC23A', '#FF8A2A', '#FF4A1C'];
  if (dial) {
    const NS = 'http://www.w3.org/2000/svg';
    const polar = (a, r) => [200 + r * Math.sin(a * Math.PI / 180), 200 - r * Math.cos(a * Math.PI / 180)];
    const ticks = $('#dialTicks'), leds = $('#dialLeds');
    for (let a = -135; a <= 135; a += 5) {
      const major = ANG.includes(a);
      const [x1, y1] = polar(a, 190), [x2, y2] = polar(a, major ? 172 : 180);
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
      if (major) l.setAttribute('class', 'major');
      ticks.appendChild(l);
    }
    for (let k = 0; k < 5; k++) {
      const a1 = -150 + k * 60 + 4, a2 = -150 + (k + 1) * 60 - 4;
      const [x1, y1] = polar(a1, 160), [x2, y2] = polar(a2, 160);
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${x1} ${y1} A160 160 0 0 1 ${x2} ${y2}`);
      leds.appendChild(p);
    }
    $('#dialLabels').innerHTML = PROGS.map(p => `<span>${p.short}</span>`).join('');
    imgsBox.innerHTML = PROGS.map(p => `<img src="${U(p.img, 1200)}" alt="${p.name}" loading="lazy" />`).join('');

    const placeLabels = () => {
      const r = dial.clientWidth * .315;
      $$('#dialLabels span').forEach((s, i) => {
        const a = ANG[i] * Math.PI / 180;
        s.style.transform = `translate(${(r * Math.sin(a)).toFixed(1)}px, ${(-r * Math.cos(a)).toFixed(1)}px)`;
      });
    };
    placeLabels(); addEventListener('resize', placeLabels);
    $$('#dialLabels span').forEach((s, i) => s.addEventListener('click', () => setProg(i, true)));

    const center = () => { const r = dial.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const ptrAng = e => { const [cx, cy] = center(); return Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI; };
    let start = 0, startAng = 0, prevA = 0;
    dial.addEventListener('pointerdown', e => {
      if (e.target.closest('#dialLabels span')) return;
      dialSt.dragging = true; start = ptrAng(e); prevA = start; startAng = dialSt.ang;
      dial.setPointerCapture(e.pointerId);
    });
    dial.addEventListener('pointermove', e => {
      if (!dialSt.dragging) return;
      let a = ptrAng(e), d = a - prevA;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      prevA = a; startAng += d;
      dialSt.ang = dialSt.target = clamp(startAng, -140, 140);
      const near = nearest(dialSt.ang);
      if (near !== dialSt.idx) setProg(near, false, true);
    });
    const release = () => { if (!dialSt.dragging) return; dialSt.dragging = false; setProg(nearest(dialSt.ang), true); };
    dial.addEventListener('pointerup', release); dial.addEventListener('pointercancel', release);
    let wheelLock = 0;
    dial.addEventListener('wheel', e => {
      e.preventDefault();
      const now = performance.now(); if (now - wheelLock < 260) return; wheelLock = now;
      setProg(clamp(dialSt.idx + Math.sign(e.deltaY), 0, 4), true);
    }, { passive: false });
    dial.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setProg(clamp(dialSt.idx + 1, 0, 4), true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setProg(clamp(dialSt.idx - 1, 0, 4), true); }
    });
    setProg(2, true, false, true);
  }
  function nearest(a) { let b = 0; ANG.forEach((v, i) => { if (Math.abs(v - a) < Math.abs(ANG[b] - a)) b = i; }); return b; }
  function setProg(i, snap, live, first) {
    const changed = i !== dialSt.idx || first;
    dialSt.idx = i;
    if (snap) dialSt.target = ANG[i];
    if (!changed) return;
    const p = PROGS[i];
    $$('#dialLabels span').forEach((s, k) => s.classList.toggle('is-on', k === i));
    $$('#dialLeds path').forEach((path, k) => path.style.stroke = k <= i ? LED_C[k] : '');
    $('#dialLvl').textContent = i + 1;
    dial.setAttribute('aria-valuenow', i + 1);
    imgsBox.dataset.lvl = `INTENSITY ${i + 1}/5`;
    const imgs = $$('img', imgsBox);
    imgs.forEach(im => { im.classList.remove('was-on'); if (im.classList.contains('is-on')) { im.classList.remove('is-on'); im.classList.add('was-on'); } });
    imgs[i].classList.add('is-on');
    $('#progNo').textContent = '0' + (i + 1);
    $('#progName').textContent = p.name;
    $('#progDesc').textContent = p.desc;
    $('#progTime').textContent = p.time;
    $('#progKcal').textContent = p.kcal + (/\d/.test(p.kcal) ? ' kcal' : '');
    $('#progFor').textContent = p.for;
    if (HAS_GSAP && !first) gsap.fromTo('.prog__info > *', { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .45, stagger: .04, ease: 'expo.out', overwrite: true });
    if (!first && knob) { knob.style.transition = 'none'; }
  }
  function stepDial() {
    if (!dial) return;
    if (!dialSt.dragging) dialSt.ang = lerp(dialSt.ang, dialSt.target, .16);
    knob.style.transform = `rotate(${dialSt.ang.toFixed(2)}deg)`;
    cap.style.transform = `rotate(${(-dialSt.ang).toFixed(2)}deg)`;
  }

  /* =========================================================
     TIMETABLE · split-flap board
     ========================================================= */
  const board = $('#board'), rowsBox = $('#boardRows'), colsBox = $('#boardCols'), daysBox = $('#ttDays');
  const CLASSES = ['BARBELL CLUB', 'ENGINE HIIT', 'FIGHT CLUB', 'MOBILITY FLOW', 'OLY LIFTING', 'STRONGMAN', 'KETTLEBELL', 'CALISTHENICS', 'POWERLIFT 101', 'SPIN AND CORE'];
  const COACH_N = ['ARJUN', 'TANYA', 'KABIR', 'VIKRAM', 'NEHA'];
  const TIMES = ['05:30', '07:00', '09:30', '18:00', '19:30', '21:00'];
  const CHARS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
  const today = new Date();
  const DAYS = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(today.getDate() + i); return d; });
  let ttDay = 0, ttCfg = null, cells = [];
  let s = 11;
  const srand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const SCHED = DAYS.map((d, di) => TIMES.map((t, ti) => {
    s = 11 + di * 37 + ti * 7; srand();
    const sun = d.getDay() === 0;
    if (sun && ti > 2) return { t, c: 'CLOSED', co: '', b: -1 };
    const c = CLASSES[Math.floor(srand() * CLASSES.length)];
    const booked = Math.min(16, Math.floor(srand() * 17) + (ti === 0 || ti === 4 ? 6 : 0));
    return { t, c, co: COACH_N[Math.floor(srand() * COACH_N.length)], b: booked };
  }));

  const CFG_WIDE = [{ k: 't', n: 5, h: 'TIME' }, { k: 'c', n: 14, h: 'CLASS' }, { k: 'co', n: 7, h: 'COACH' }, { k: 'b', n: 5, h: 'BOOKED' }];
  const CFG_NARROW = [{ k: 't', n: 5, h: 'TIME' }, { k: 'c', n: 10, h: 'CLASS' }, { k: 'b', n: 2, h: 'LEFT' }];
  const pad = (str, n) => (str + ' '.repeat(n)).slice(0, n);
  function fieldText(row, f) {
    if (f.k === 'b') {
      if (row.b < 0) return pad('', f.n);
      if (f.n === 2) return row.b >= 16 ? 'XX' : String(16 - row.b).padStart(2, '0');
      return row.b >= 16 ? 'FULL ' : String(row.b).padStart(2, '0') + '/16';
    }
    return pad(row[f.k] || '', f.n);
  }
  function layoutBoard() {
    if (!board) return;
    const inner = board.clientWidth - parseFloat(getComputedStyle(board).paddingLeft) * 2;
    const fitCfg = cfg => {
      const gg = inner < 500 ? 10 : 18;
      const n = cfg.reduce((a, f) => a + f.n, 0), gaps = (cfg.length - 1) * gg + cfg.reduce((a, f) => a + (f.n - 1) * 3, 0);
      return { cs: Math.floor((inner - gaps) / n), gg };
    };
    let cfg = CFG_WIDE, m = fitCfg(cfg);
    if (m.cs < 19) { cfg = CFG_NARROW; m = fitCfg(cfg); }
    m.cs = Math.min(m.cs, 30);
    board.style.setProperty('--cell', m.cs + 'px');
    board.style.setProperty('--gg', m.gg + 'px');
    if (ttCfg === cfg && cells.length) return;
    ttCfg = cfg;
    colsBox.innerHTML = cfg.map(f => `<span style="width:${f.n * m.cs + (f.n - 1) * 3}px">${f.h}</span>`).join('');
    $$('span', colsBox).forEach((sp, i) => sp.style.width = `calc(var(--cell) * ${cfg[i].n} + ${(cfg[i].n - 1) * 3}px)`);
    rowsBox.innerHTML = TIMES.map(() => `<div class="board__row">${cfg.map(f => `<div class="grp" data-k="${f.k}">${'<span class="fl"> </span>'.repeat(f.n)}</div>`).join('')}</div>`).join('');
    cells = $$('.board__row', rowsBox).map(r => $$('.grp', r).map(g => ({ g, fl: $$('.fl', g) })));
    renderDay(true);
  }
  function flapTo(el, ch, delay) {
    const token = (el._tok || 0) + 1; el._tok = token;
    if (el.textContent === ch) return;
    let n = 3 + Math.floor(Math.random() * 6);
    const tick = () => {
      if (el._tok !== token) return;
      el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
      if (n-- <= 0) { el.textContent = ch; return; }
      el.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      setTimeout(tick, 55);
    };
    setTimeout(tick, delay);
  }
  function renderDay(instant) {
    const data = SCHED[ttDay];
    cells.forEach((row, ri) => {
      const r = data[ri];
      row.forEach((grp, gi) => {
        const f = ttCfg[gi], txt = fieldText(r, f);
        grp.g.classList.toggle('grp--full', f.k === 'b' && r.b >= 16);
        grp.g.classList.toggle('grp--hot', f.k === 'b' && r.b >= 12 && r.b < 16);
        grp.fl.forEach((el, ci) => {
          const ch = txt[ci] || ' ';
          if (instant === 'blank') el.textContent = ' ';
          else if (instant === true && !boardShown) el.textContent = ' ';
          else flapTo(el, ch, ri * 70 + ci * 22 + gi * 40);
        });
      });
    });
  }
  let boardShown = false;
  if (board) {
    daysBox.innerHTML = DAYS.map((d, i) => `<button type="button" class="${i ? '' : 'is-on'}">${d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase()}<small>${d.getDate()}</small></button>`).join('');
    $$('button', daysBox).forEach((b, i) => b.addEventListener('click', () => {
      ttDay = i; $$('button', daysBox).forEach((x, k) => x.classList.toggle('is-on', k === i)); renderDay(false);
    }));
    layoutBoard();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const old = ttCfg; layoutBoard(); if (old === ttCfg) return; }, 150); });
    new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { boardShown = true; renderDay(false); ob.disconnect(); } }), { threshold: .3 }).observe(board);
  }

  /* =========================================================
     COACHES · holo trading cards
     ========================================================= */
  const COACHES = [
    { name: 'Arjun Rao', type: 'Strength', ovr: 94, frame: '#D7FF3A', img: '1581009146145-b5ef050c2e1e', st: [96, 72, 64, 91] },
    { name: 'Tanya Shetty', type: 'Boxing', ovr: 92, frame: '#FF4A1C', img: '1550345332-09e3ac987658', st: [78, 93, 81, 88] },
    { name: 'Kabir Menon', type: 'Conditioning', ovr: 90, frame: '#C9CCCB', img: '1597452485669-2c7bb5fef90d', st: [80, 97, 74, 85] },
    { name: 'Vikram Das', type: 'Hypertrophy', ovr: 89, frame: '#FAFAF7', img: '1611672585731-fa10603fb9e0', st: [92, 70, 68, 84] }
  ];
  const cardsBox = $('#cards');
  if (cardsBox) {
    cardsBox.innerHTML = COACHES.map((c, i) => `
      <div class="tc" style="--frame:${c.frame}">
        <div class="tc__in">
          <div class="tc__top"><span>#0${i + 1} / 04 · Coach</span><b>OVR ${c.ovr}</b></div>
          <div class="tc__photo"><img src="${U(c.img, 600)}" alt="Coach ${c.name}" loading="lazy" draggable="false" /><span class="tc__type">${c.type}</span></div>
          <div class="tc__name">${c.name}</div>
          <div class="tc__stats">${['STR', 'END', 'MOB', 'PWR'].map((k, j) => `<div class="tc__stat"><span>${k}</span><i style="--v:${c.st[j]}"></i><b>${c.st[j]}</b></div>`).join('')}</div>
          <span class="tc__holo"></span><span class="tc__glare"></span>
        </div>
      </div>`).join('');
    const tcs = $$('.tc', cardsBox);
    tcs.forEach(tc => {
      const inn = $('.tc__in', tc);
      tc.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = tc.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tc.classList.add('is-hover');
        inn.style.setProperty('--rx', ((.5 - py) * 18).toFixed(2) + 'deg');
        inn.style.setProperty('--ry', ((px - .5) * 22).toFixed(2) + 'deg');
        inn.style.setProperty('--hx', (px * 100).toFixed(1) + '%');
        inn.style.setProperty('--hy', (py * 100).toFixed(1) + '%');
        inn.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        inn.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        inn.style.setProperty('--ho', .75); inn.style.setProperty('--go', 1);
      });
      tc.addEventListener('pointerleave', () => {
        tc.classList.remove('is-hover');
        ['--rx', '--ry'].forEach(v => inn.style.setProperty(v, '0deg'));
        inn.style.setProperty('--ho', .25); inn.style.setProperty('--go', 0);
      });
    });
    const cio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('is-in')), { threshold: .35 });
    tcs.forEach(t => cio.observe(t));
    watch(cardsBox);
    if (HAS_GSAP) gsap.from(tcs, { y: 120, rotate: (i) => [-8, 5, -4, 7][i], opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: cardsBox, start: 'top 82%', once: true } });
  }
  function stepCards(t) {
    if (!TOUCH || !cardsBox || !isOn(cardsBox)) return;
    $$('.tc__in', cardsBox).forEach((inn, i) => {
      inn.style.setProperty('--hx', (50 + 45 * Math.sin(t * .8 + i)).toFixed(1) + '%');
      inn.style.setProperty('--hy', (50 + 45 * Math.cos(t * .6 + i)).toFixed(1) + '%');
      inn.style.setProperty('--ho', .6);
      inn.style.setProperty('--ry', (Math.sin(t * .7 + i * 1.3) * 6).toFixed(2) + 'deg');
    });
  }

  /* =========================================================
     PLANS · lockers
     ========================================================= */
  const lockers = $$('.locker');
  lockers.forEach(l => $('.locker__door', l).addEventListener('click', () => {
    const open = !l.classList.contains('is-open');
    lockers.forEach(x => { x.classList.remove('is-open'); x.style.zIndex = ''; });
    if (open) { l.classList.add('is-open'); l.style.zIndex = 2; }
  }));
  if (lockers.length) new IntersectionObserver((es, ob) => es.forEach(e => {
    if (e.isIntersecting) { setTimeout(() => { if (!$('.locker.is-open')) { lockers[1].classList.add('is-open'); lockers[1].style.zIndex = 2; } }, 600); ob.disconnect(); }
  }), { threshold: .45 }).observe($('#lockers'));

  /* =========================================================
     JOIN · hold to lift + chalk burst
     ========================================================= */
  const holdBtn = $('#hold'), liftBar = $('#liftBar'), holdFill = $('#holdFill'), chalkC = $('#chalk'), joinSec = $('#join');
  const lift = { p: 0, holding: false, done: false };
  const parts = [];
  let chalk = null;
  if (holdBtn) {
    watch(joinSec);
    const setup = () => { chalk = fit(chalkC); };
    setup(); addEventListener('resize', setup);
    const on = e => { if (lift.done) return; e.preventDefault(); lift.holding = true; holdBtn.classList.add('is-holding'); };
    const off = () => { lift.holding = false; holdBtn.classList.remove('is-holding'); };
    holdBtn.addEventListener('pointerdown', on);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => holdBtn.addEventListener(ev, off));
    holdBtn.addEventListener('contextmenu', e => e.preventDefault());
    holdBtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); });
    holdBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') off(); });
  }
  function burst(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(.5, power);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(0, power * .4), r: rand(1, 4.5), life: 1, decay: rand(.006, .016) });
    }
  }
  function stepJoin(dt) {
    if (!holdBtn || !isOn(joinSec)) return;
    if (!lift.done) {
      lift.p = clamp(lift.p + (lift.holding ? dt / 1.6 : -dt * 1.4), 0, 1);
      if (lift.p >= 1) liftDone();
    }
    const shake = lift.holding ? rand(-1.6, 1.6) * lift.p : 0;
    liftBar.style.transform = `translate(${shake.toFixed(1)}px, ${(-lift.p * 100 + (lift.done ? Math.sin(performance.now() / 600) * 4 : 0)).toFixed(1)}px) rotate(${(shake * .4).toFixed(2)}deg)`;
    holdFill.style.strokeDashoffset = (339.3 * (1 - lift.p)).toFixed(1);
    if (lift.holding && chalk) {
      const r = liftBar.getBoundingClientRect(), cr = chalkC.getBoundingClientRect();
      if (Math.random() < .5) burst(r.left - cr.left + rand(0, r.width), r.bottom - cr.top, 2, 1.5);
    }
    if (!chalk) return;
    const { ctx, w, h } = chalk;
    ctx.clearRect(0, 0, w, h);
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.vy += .03; q.vx *= .985; q.vy *= .985; q.x += q.vx; q.y += q.vy; q.life -= q.decay;
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(245,244,238,${(q.life * .8).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1.6 - q.life * .6), 0, 7); ctx.fill();
    }
  }
  function liftDone() {
    lift.done = true; lift.holding = false; holdBtn.classList.remove('is-holding');
    const r = liftBar.getBoundingClientRect(), cr = chalkC.getBoundingClientRect();
    burst(r.left - cr.left + r.width / 2, r.top - cr.top + r.height / 2, 260, 9);
    $('#holdTxt').innerHTML = 'LIFTED<br />✓';
    $('#joinTitle').innerHTML = 'Welcome to<br /><span>Gravity.</span>';
    $('#joinSub').textContent = 'See you on the floor. Show this pass at the front desk for 7 free days.';
    $('#passId').textContent = 'GRV-' + String(Math.floor(rand(1000, 9999)));
    $('#pass').classList.add('is-on');
  }

  /* =========================================================
     FOOTER · chalk dust under the cursor
     ========================================================= */
  const foot = $('#foot'), dustC = $('#dust');
  let dust = null; const specks = [];
  if (foot) {
    watch(foot);
    const setup = () => { dust = fit(dustC); };
    setup(); addEventListener('resize', setup);
    foot.addEventListener('pointermove', e => {
      const r = foot.getBoundingClientRect();
      const n = Math.min(8, 1 + Math.hypot(e.movementX || 0, e.movementY || 0) / 6);
      for (let i = 0; i < n; i++) specks.push({ x: e.clientX - r.left + rand(-6, 6), y: e.clientY - r.top + rand(-6, 6), vx: rand(-.6, .6) + (e.movementX || 0) * .05, vy: rand(-.8, .2), r: rand(.8, 3), life: 1, d: rand(.008, .02) });
    });
  }
  function stepDust(t) {
    if (!dust || !isOn(foot)) return;
    const { ctx, w, h } = dust;
    if (TOUCH && Math.random() < .4) specks.push({ x: w * (.5 + .45 * Math.sin(t * .5)), y: h * .35 + Math.sin(t) * 40, vx: rand(-.5, .5), vy: rand(-.5, .3), r: rand(.8, 2.6), life: 1, d: .012 });
    ctx.clearRect(0, 0, w, h);
    for (let i = specks.length - 1; i >= 0; i--) {
      const q = specks[i];
      q.vy += .012; q.x += q.vx; q.y += q.vy; q.vx *= .99; q.life -= q.d;
      if (q.life <= 0) { specks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(215,255,58,${(q.life * .7).toFixed(2)})`;
      ctx.fillRect(q.x, q.y, q.r, q.r);
    }
    if (specks.length > 900) specks.splice(0, specks.length - 900);
  }

  /* =========================================================
     REVEALS · NAV · LIVE COUNTER
     ========================================================= */
  if (HAS_GSAP) {
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: .08, ease: 'expo.out' }) });
    gsap.from('.prog__stage', { x: -60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.prog__grid', start: 'top 80%', once: true } });
    gsap.from('.dial', { rotate: -200, scale: .7, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.prog__grid', start: 'top 80%', once: true } });
    gsap.from('.locker', { y: 80, opacity: 0, duration: 1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '#lockers', start: 'top 85%', once: true } });
    gsap.fromTo('.join__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.join', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  const nav = $('.nav');
  let ny = scrollY;
  addEventListener('scroll', () => {
    if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', scrollY > ny && scrollY > 300);
    ny = scrollY;
  }, { passive: true });
  $('#burger').addEventListener('click', () => nav.classList.toggle('is-open'));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => nav.classList.remove('is-open')));
  const crowd = $('#crowd'); let cv = 31;
  setInterval(() => { cv = clamp(cv + Math.round(rand(-2, 2)), 22, 44); crowd.textContent = cv; }, 4000);

  /* =========================================================
     MAIN LOOP
     ========================================================= */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    stepPhysics();
    stepMarquee();
    stepDial();
    stepCards(t);
    stepJoin(dt);
    stepDust(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { HAS_GSAP && ScrollTrigger.refresh(); layoutBoard(); });
  runLoader();
})();
