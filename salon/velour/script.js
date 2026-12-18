/* =====================================================
   VELOUR: motion layer
   GSAP + ScrollTrigger + Lenis (CDN) and plain WebGL
   Signature pieces:
     1. Loader: a camera iris focuses, the shutter clicks, a flash fires
     2. Hero: a liquid portrait (WebGL). Your cursor leaves ripples,
        colours split along them and a gold glint runs over the hair
     3. Services: full-screen slides; each new photo falls in strand by strand
     4. Colour bar: hair swatches fan open
     5. Lookbook: a 3D ring of looks, turned by scroll or drag
     6. Bridal: the veil lifts
     7. Concierge: one question per screen, ending in a gold card that flips over
   ===================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const loader = $('#loader');

  if (!window.gsap || !window.ScrollTrigger) {
    loader.remove();
    document.body.classList.remove('is-loading');
    $('.hero').classList.add('no-gl');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth <= 640;
  const EXPO = 'expo.out';
  const dpr = Math.min(devicePixelRatio || 1, 1.5);

  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  function split(el) {
    const chars = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            [...part].forEach(c => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.textContent = c;
              w.appendChild(s);
              chars.push(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return chars;
  }

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = target => lenis ? lenis.scrollTo(target, { duration: 2 }) : target.scrollIntoView({ behavior: 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) { closeMenu(); setTimeout(() => goTo(target), 500); }
    else goTo(target);
  }));

  /* ---------- Cursor ---------- */
  const cursor = $('#cursor');
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, moved: 0 };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = performance.now(); }, { passive: true });
  if (!isTouch) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .25, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .25, ease: 'power3' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('a, button, .tress').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { $('#cursorTxt').textContent = el.dataset.cursor; cursor.classList.add('is-view'); });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    $$('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
      const my = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .3);
        my((e.clientY - r.top - r.height / 2) * .3);
      });
      el.addEventListener('mouseleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- Full-screen menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('#menuBtn');
  const prevImgs = $$('#menuPreview img');
  function openMenu() {
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
    gsap.killTweensOf(menu);
    gsap.set(menu, { visibility: 'visible' });
    gsap.to(menu, { clipPath: 'circle(150% at 50px 44px)', duration: 1, ease: 'power3.inOut' });
    gsap.fromTo('.menu__links a', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: .06, ease: EXPO, delay: .3 });
    gsap.fromTo('.menu__preview', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.inOut', delay: .2 });
  }
  function closeMenu() {
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    lenis && lenis.start();
    gsap.to(menu, { clipPath: 'circle(0% at 50px 44px)', duration: .8, ease: 'power3.inOut', onComplete: () => gsap.set(menu, { visibility: 'hidden' }) });
  }
  menuBtn.addEventListener('click', () => document.body.classList.contains('menu-open') ? closeMenu() : openMenu());
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu(); });
  $$('.menu__links a').forEach(a => a.addEventListener('mouseenter', () => prevImgs.forEach((im, k) => im.classList.toggle('is-on', k === +a.dataset.i))));

  /* =====================================================
     1. LOADER: camera iris
     ===================================================== */
  const ic = $('#iris');
  const ix = ic.getContext('2d');
  const BLADES = 7;
  const iris = { r: 0, spin: 0 };
  function sizeIris() { ic.width = innerWidth * dpr; ic.height = innerHeight * dpr; }
  sizeIris();
  function drawIris() {
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
    const R = Math.hypot(W, H) * .62 * iris.r;
    const rot = iris.spin + (1 - iris.r) * 1.3;
    const L = Math.hypot(W, H) * 2;
    ix.setTransform(dpr, 0, 0, dpr, 0, 0);
    ix.globalCompositeOperation = 'source-over';
    ix.fillStyle = '#0d090b';
    ix.fillRect(0, 0, W, H);
    const v = [], d = [];
    for (let k = 0; k < BLADES; k++) {
      const a = rot + k / BLADES * Math.PI * 2;
      v.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
    }
    for (let k = 0; k < BLADES; k++) {
      const p = v[k], q = v[(k + BLADES - 1) % BLADES];
      let dx = p[0] - q[0], dy = p[1] - q[1];
      const len = Math.hypot(dx, dy) || 1;
      if (R < .5) { const a = rot + k / BLADES * Math.PI * 2 + Math.PI / 2; dx = Math.cos(a); dy = Math.sin(a); }
      else { dx /= len; dy /= len; }
      d.push([dx, dy]);
    }
    // blades: alternating dark metal shades with a gold seam
    for (let k = 0; k < BLADES; k++) {
      const n = (k + 1) % BLADES;
      ix.beginPath();
      ix.moveTo(v[k][0], v[k][1]);
      ix.lineTo(v[k][0] + d[k][0] * L, v[k][1] + d[k][1] * L);
      ix.lineTo(v[n][0] + d[n][0] * L, v[n][1] + d[n][1] * L);
      ix.lineTo(v[n][0], v[n][1]);
      ix.closePath();
      const g = ix.createLinearGradient(cx, cy, cx + d[k][0] * 600, cy + d[k][1] * 600);
      g.addColorStop(0, k % 2 ? '#1d141a' : '#171015');
      g.addColorStop(1, '#0d090b');
      ix.fillStyle = g;
      ix.fill();
      ix.strokeStyle = 'rgba(214,180,126,.32)';
      ix.lineWidth = 1;
      ix.beginPath();
      ix.moveTo(v[k][0], v[k][1]);
      ix.lineTo(v[k][0] + d[k][0] * L, v[k][1] + d[k][1] * L);
      ix.stroke();
    }
    if (R > .5) {
      ix.globalCompositeOperation = 'destination-out';
      ix.beginPath();
      v.forEach((p, k) => (k ? ix.lineTo(p[0], p[1]) : ix.moveTo(p[0], p[1])));
      ix.closePath();
      ix.fill();
      ix.globalCompositeOperation = 'source-over';
      ix.strokeStyle = 'rgba(241,220,184,.7)';
      ix.lineWidth = 1.5;
      ix.stroke();
    }
  }
  drawIris();
  addEventListener('resize', () => { if (ic.isConnected) { sizeIris(); drawIris(); } });

  const pageLoaded = new Promise(res => {
    if (document.readyState === 'complete') res();
    else addEventListener('load', res, { once: true });
    setTimeout(res, 4500);
  });
  const shot = $('#shot');
  gsap.from('#loaderUi > *', { opacity: 0, y: 20, duration: 1, stagger: .15, ease: EXPO });
  // focusing: the iris breathes open and shut while the page loads
  const focus = gsap.timeline({ repeat: -1, onUpdate: drawIris })
    .to(iris, { r: .16, spin: .25, duration: .9, ease: 'sine.inOut' })
    .to(iris, { r: .07, spin: .1, duration: .7, ease: 'sine.inOut' });

  Promise.all([pageLoaded, new Promise(r => setTimeout(r, 2000))]).then(() => {
    focus.kill();
    gsap.timeline({
      onUpdate: drawIris,
      onComplete: () => {
        loader.remove();
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
        ScrollTrigger.refresh();
      }
    })
      .add(() => { shot.textContent = 'Hold still'; })
      .to(iris, { r: .2, duration: .5, ease: 'power2.out' })
      .to(iris, { r: 0, duration: .16, ease: 'power4.in' })                     // the shutter clicks
      .set('#loaderUi', { opacity: 0 })
      .fromTo('#flash', { opacity: 0 }, { opacity: .95, duration: .06 })
      .add(heroIntro)
      .to(iris, { r: 1.15, spin: -.6, duration: 1.5, ease: 'expo.out' }, '<')
      .to('#flash', { opacity: 0, duration: .9, ease: 'power2.out' }, '<');
  });

  /* =====================================================
     2. HERO: liquid portrait in WebGL
     ===================================================== */
  const hero = $('.hero');
  const glCanvas = $('#gl');
  const heroImg = $('#heroImg');
  const uni = { reveal: 0, scroll: 0 };
  let glOk = false, glVisible = true, gl, prog, U = {}, texImg, texTrail;
  const trail = document.createElement('canvas');
  const tctx = trail.getContext('2d');
  const tp = { x: .5, y: .5, px: .5, py: .5 };

  const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `
    precision highp float;
    varying vec2 v;
    uniform sampler2D uImg, uTrail;
    uniform vec2 uRes, uImgRes;
    uniform float uTime, uReveal, uScroll;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
    vec2 cover(vec2 uv){
      float rs = uRes.x / uRes.y, ri = uImgRes.x / uImgRes.y;
      vec2 s = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.);
      vec2 c = vec2(.5, clamp(.62, s.y * .5, 1. - s.y * .5));
      return (uv - .5) * s + c;
    }
    void main(){
      vec2 uv = v;
      float zoom = 1. + (1. - uReveal) * .18 + uScroll * .12;
      uv = (uv - .5) / zoom + .5;
      float e = 1. / 96.;
      float h  = texture2D(uTrail, v).r;
      float hx = texture2D(uTrail, v + vec2(e, 0.)).r - texture2D(uTrail, v - vec2(e, 0.)).r;
      float hy = texture2D(uTrail, v + vec2(0., e)).r - texture2D(uTrail, v - vec2(0., e)).r;
      vec2 off = vec2(hx, hy) * (.09 + uScroll * .1) + vec2(sin(v.y * 40. + uTime * 3.), cos(v.x * 40. + uTime * 2.)) * .004 * h;
      off.x += sin(v.y * 6. + uTime * .8) * uScroll * .02;
      vec2 c = cover(uv);
      vec3 col;
      col.r = texture2D(uImg, cover(uv + off * 1.5)).r;
      col.g = texture2D(uImg, cover(uv + off)).g;
      col.b = texture2D(uImg, cover(uv + off * .55)).b;
      // a gold glint that travels over the bright parts (hair and skin highlights)
      float d = fract(v.x * .45 + v.y * .9 - uTime * .055);
      float band = exp(-pow((d - .5) * 12., 2.));
      float lum = dot(col, vec3(.299, .587, .114));
      col += vec3(1., .8, .52) * band * smoothstep(.22, .75, lum) * .32;
      col += vec3(.84, .68, .45) * h * .07;
      // the photo develops in from noise
      float n = noise(v * vec2(9., 6.)) * .7 + noise(v * 30.) * .3;
      float rv = smoothstep(n - .12, n + .12, uReveal * 1.25 - .1);
      col *= rv;
      col += vec3(.84, .68, .45) * (1. - rv) * step(.01, rv + .01) * smoothstep(.0, .2, rv) * .0;
      gl_FragColor = vec4(col, 1.);
    }`;

  function initGL() {
    gl = glCanvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uImg', 'uTrail', 'uRes', 'uImgRes', 'uTime', 'uReveal', 'uScroll'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
    const mk = unit => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    texImg = mk(0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, heroImg);
    texTrail = mk(1);
    gl.uniform1i(U.uImg, 0);
    gl.uniform1i(U.uTrail, 1);
    gl.uniform2f(U.uImgRes, heroImg.naturalWidth, heroImg.naturalHeight);
    return gl.getError() === gl.NO_ERROR;
  }
  function sizeGL() {
    const r = hero.getBoundingClientRect();
    glCanvas.width = r.width * dpr;
    glCanvas.height = r.height * dpr;
    trail.width = 128;
    trail.height = Math.round(128 * r.height / r.width);
    if (glOk) { gl.viewport(0, 0, glCanvas.width, glCanvas.height); gl.uniform2f(U.uRes, glCanvas.width, glCanvas.height); }
  }

  let t0 = performance.now();
  function frameGL() {
    if (!glOk || !glVisible) return;
    const now = performance.now();
    const r = hero.getBoundingClientRect();
    // when nobody is touching, an invisible finger drifts across the portrait
    let mx = (pointer.x - r.left) / r.width, my = (pointer.y - r.top) / r.height;
    if (now - pointer.moved > 2500) {
      const t = now / 1000;
      mx = .5 + Math.sin(t * .7) * .3;
      my = .45 + Math.sin(t * 1.1) * .22;
    }
    tp.x += (mx - tp.x) * .25;
    tp.y += (my - tp.y) * .25;
    const vel = Math.min(1, Math.hypot(tp.x - tp.px, tp.y - tp.py) * 25);
    tp.px = tp.x; tp.py = tp.y;
    // fade the old trail, paint the new spot
    const W = trail.width, H = trail.height;
    tctx.globalCompositeOperation = 'source-over';
    tctx.fillStyle = 'rgba(0,0,0,.05)';
    tctx.fillRect(0, 0, W, H);
    const rad = W * (.07 + vel * .1);
    const g = tctx.createRadialGradient(tp.x * W, tp.y * H, 0, tp.x * W, tp.y * H, rad);
    g.addColorStop(0, `rgba(255,255,255,${.25 + vel * .55})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    tctx.globalCompositeOperation = 'lighter';
    tctx.fillStyle = g;
    tctx.beginPath(); tctx.arc(tp.x * W, tp.y * H, rad, 0, 6.283); tctx.fill();

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texTrail);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail);
    gl.uniform1f(U.uTime, (now - t0) / 1000);
    gl.uniform1f(U.uReveal, uni.reveal);
    gl.uniform1f(U.uScroll, uni.scroll);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frameGL);
  }
  function startGL() {
    try { glOk = initGL(); } catch (e) { glOk = false; }
    if (!glOk) { hero.classList.add('no-gl'); return; }
    sizeGL();
    requestAnimationFrame(frameGL);
  }
  if (heroImg.complete && heroImg.naturalWidth) startGL();
  else { heroImg.addEventListener('load', startGL, { once: true }); heroImg.addEventListener('error', () => hero.classList.add('no-gl'), { once: true }); }
  addEventListener('resize', () => { if (glOk) sizeGL(); });
  ScrollTrigger.create({
    trigger: hero, start: 'top bottom', end: 'bottom top',
    onToggle: s => { glVisible = s.isActive; if (glVisible && glOk) requestAnimationFrame(frameGL); }
  });

  const mast = $$('.masthead span');
  gsap.set(mast, { yPercent: 110, opacity: 0 });
  gsap.set('.hero__side, .hero__hint', { opacity: 0, y: 30 });
  function heroIntro() {
    gsap.timeline()
      .to(uni, { reveal: 1, duration: 2.4, ease: 'power2.out' }, 0)
      .to(mast, { yPercent: 0, opacity: 1, duration: 1.8, stagger: .08, ease: EXPO }, .3)
      .to('.hero__side, .hero__hint', { opacity: 1, y: 0, duration: 1.2, stagger: .12, ease: EXPO }, 1)
      .add(() => { if (!glOk) gsap.fromTo('.hero__fallback', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 2, ease: EXPO }); }, 0);
  }
  // scrolling away bends the portrait and spreads the masthead
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    .to(uni, { scroll: 1, ease: 'none' }, 0)
    .to(mast, { x: i => (i - 2.5) * (small() ? 18 : 60), opacity: 0, ease: 'none' }, 0)
    .to('.hero__side, .hero__hint', { y: -60, opacity: 0, ease: 'none' }, 0);

  /* =====================================================
     MANIFESTO
     ===================================================== */
  const manChars = split($('#manifesto'));
  gsap.to(manChars, { opacity: 1, stagger: .02, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 50%', scrub: true } });
  $$('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, k = el.dataset.fmt === 'k';
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => { el.textContent = k ? Math.round(o.v / 1000) + 'k' : o.v.toFixed(dec); }
    });
  });

  /* =====================================================
     3. SERVICES: photos fall in strand by strand
     ===================================================== */
  const SVC = [
    ['https://images.unsplash.com/photo-1560869713-7d0a29430803?w=2000&q=85', 'Cut & Style', 'Consultation, wash, precision cut and a blow-dry finish, with a scalp massage.', 'from ₹ 1,200'],
    ['https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=2000&q=85', 'Colour', 'Hand-painted balayage, global colour, toners and glosses, all bond-protected.', 'from ₹ 4,500'],
    ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=2000&q=85', 'Bridal', 'Trials, HD and airbrush makeup, hair styling and saree draping for every function.', 'from ₹ 18,000'],
    ['https://images.unsplash.com/photo-1552693673-1bf958298935?w=2000&q=85', 'Skin', 'HydraFacial, peels and glass-skin rituals planned around your skin.', 'from ₹ 2,800'],
    ['https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=2000&q=85', 'Spa', 'Hot stone, deep tissue and aromatherapy in candlelit rooms.', 'from ₹ 3,200'],
    ['https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=2000&q=85', 'Nails', 'Gel, chrome, extensions and hand-painted nail art.', 'from ₹ 900'],
    ['https://images.unsplash.com/photo-1635273051937-a0ddef9573b6?w=2000&q=85', 'Grooming', 'Fades, beard design, hot-towel shaves and grooming facials.', 'from ₹ 700']
  ];
  const stage = $('#svcStage');
  const dotsEl = $('#svcDots');
  const STRIPS = () => (small() ? 7 : 12);
  const slides = SVC.map(([src], i) => {
    const s = document.createElement('div');
    s.className = 'slide';
    s.style.zIndex = i === 0 ? 2 : 0;
    s.style.visibility = i === 0 ? 'visible' : 'hidden';
    for (let k = 0; k < STRIPS(); k++) {
      const st = document.createElement('div');
      st.className = 'strip';
      const im = document.createElement('img');
      im.src = src; im.alt = ''; im.loading = i ? 'lazy' : 'eager';
      st.appendChild(im);
      s.appendChild(st);
    }
    stage.appendChild(s);
    const li = document.createElement('li');
    if (!i) li.className = 'is-on';
    dotsEl.appendChild(li);
    return s;
  });
  // each strip shows its own slice of one full-width photo
  function layoutStrips() {
    const W = stage.offsetWidth;
    slides.forEach(s => $$('.strip', s).forEach((st, k, all) => {
      const im = $('img', st);
      im.style.width = W + 'px';
      im.style.left = -(W / all.length) * k + 'px';
    }));
  }
  layoutStrips();
  addEventListener('resize', layoutStrips);

  const nameEl = $('#svcName');
  let svcOn = 0, svcZ = 3;
  nameEl.textContent = SVC[0][1];
  split(nameEl);
  function showSvc(i) {
    if (i === svcOn) return;
    const dir = i > svcOn ? 1 : -1;
    const prev = slides[svcOn];
    svcOn = i;
    const s = slides[i];
    s.style.zIndex = svcZ++;
    s.style.visibility = 'visible';
    const strips = $$('.strip', s);
    gsap.killTweensOf(strips);
    gsap.fromTo(strips, { yPercent: -102 * dir, skewY: 4 * dir }, {
      yPercent: 0, skewY: 0, duration: 1.15, ease: 'expo.out',
      stagger: { each: .045, from: dir > 0 ? 'start' : 'end' },
      onComplete: () => slides.forEach(o => { if (o !== s) o.style.visibility = 'hidden'; })
    });
    gsap.fromTo($$('img', s), { scale: 1.2 }, { scale: 1, duration: 1.6, ease: EXPO });
    gsap.to($$('img', prev), { scale: .92, duration: 1.2, ease: EXPO });

    $('#svcNo').textContent = String(i + 1).padStart(2, '0');
    $$('li', dotsEl).forEach((d, k) => d.classList.toggle('is-on', k === i));
    const old = $$('.ch', nameEl);
    gsap.killTweensOf(old);
    gsap.to(old, {
      yPercent: -110 * dir, opacity: 0, duration: .35, stagger: .015, ease: 'power3.in',
      onComplete: () => {
        nameEl.textContent = SVC[i][1];
        gsap.fromTo(split(nameEl), { yPercent: 110 * dir, rotateX: -70 * dir, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1, stagger: .03, ease: EXPO });
      }
    });
    gsap.timeline()
      .to('.svc__info', { opacity: 0, y: 12, duration: .25 })
      .add(() => { $('#svcDesc').textContent = SVC[i][2]; $('#svcPrice').textContent = SVC[i][3]; })
      .to('.svc__info', { opacity: 1, y: 0, duration: .6, ease: EXPO });
  }
  ScrollTrigger.create({
    trigger: '.svc', start: 'top top', end: () => '+=' + innerHeight * SVC.length * .75,
    pin: '.svc__pin',
    onUpdate: s => showSvc(Math.min(SVC.length - 1, Math.floor(s.progress * SVC.length * .999)))
  });

  /* =====================================================
     4. COLOUR BAR
     ===================================================== */
  const tresses = $$('.tress');
  const mid = (tresses.length - 1) / 2;
  const note = $('#shadeNote');
  const noteDefault = note.innerHTML;
  tresses.forEach((t, i) => gsap.set(t, { rotation: (i - mid) * .6, zIndex: i }));
  gsap.to(tresses, {
    rotation: i => (i - mid) * (small() ? 9.5 : 13.5), ease: 'power2.inOut', stagger: { each: .02, from: 'center' },
    scrollTrigger: { trigger: '.colour', start: 'top top', end: '+=120%', pin: '.colour__pin', scrub: 1, invalidateOnRefresh: true }
  });
  gsap.fromTo('#fan', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: EXPO, scrollTrigger: { trigger: '.colour', start: 'top 60%' } });
  gsap.fromTo('.colour .big-title', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: '.colour', start: 'top 70%' } });
  tresses.forEach(t => {
    const show = () => { gsap.to(t, { scale: 1.1, duration: .5, ease: 'back.out(2)' }); note.innerHTML = `<b>${$('span', t).textContent}</b> · global colour from ₹ 4,500 · balayage from ₹ 7,500`; };
    const hide = () => { gsap.to(t, { scale: 1, duration: .5, ease: EXPO }); note.innerHTML = noteDefault; };
    t.addEventListener('mouseenter', show);
    t.addEventListener('mouseleave', hide);
    t.addEventListener('click', () => { tresses.forEach(o => o !== t && gsap.to(o, { scale: 1, duration: .4 })); show(); });
  });

  /* =====================================================
     5. LOOKBOOK: a 3D ring
     ===================================================== */
  const ring = $('#ring');
  const cards = $$('figure', ring);
  const STEP = 360 / cards.length;
  let radius = 0;
  function layoutRing() {
    const w = ring.offsetWidth;
    radius = (w / 2) / Math.tan(Math.PI / cards.length) * 1.5;
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius}px)`; });
  }
  layoutRing();
  addEventListener('resize', layoutRing);
  const spin = { scroll: 0, drag: 0, vel: 0 };
  let lookOn = false;
  function drawRing() {
    if (!dragging) { spin.drag += spin.vel; spin.vel *= .94; }
    const rot = spin.scroll + spin.drag;
    ring.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${rot}deg)`;
    cards.forEach((c, i) => {
      const a = ((i * STEP + rot) % 360 + 360) % 360;
      const facing = Math.cos(a * Math.PI / 180);           // 1 = facing you
      c.style.filter = `brightness(${(.25 + .75 * Math.max(0, facing)).toFixed(2)})`;
    });
    if (lookOn) requestAnimationFrame(drawRing);
  }
  let dragging = false, lastX = 0;
  const scene = $('#lookScene');
  scene.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; spin.vel = 0; scene.setPointerCapture(e.pointerId); scene.style.cursor = 'grabbing'; });
  scene.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; spin.drag += dx * .25; spin.vel = dx * .25; });
  ['pointerup', 'pointercancel'].forEach(ev => scene.addEventListener(ev, () => { dragging = false; scene.style.cursor = ''; }));
  ScrollTrigger.create({
    trigger: '.look', start: 'top top', end: '+=150%', pin: '.look__pin', scrub: 1,
    onUpdate: s => { spin.scroll = -s.progress * 300; }
  });
  ScrollTrigger.create({
    trigger: '.look', start: 'top bottom', end: 'bottom top',
    onToggle: s => { lookOn = s.isActive; if (lookOn) requestAnimationFrame(drawRing); }
  });
  drawRing();
  gsap.fromTo('.look__title', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: '.look', start: 'top 70%' } });
  gsap.fromTo(ring, { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.8, ease: EXPO, scrollTrigger: { trigger: '.look', start: 'top 60%' } });

  /* =====================================================
     6. BRIDAL: the veil lifts
     ===================================================== */
  gsap.timeline({ scrollTrigger: { trigger: '.bridal', start: 'top 70%', end: 'center 50%', scrub: 1 } })
    .to('#veil', { yPercent: -118, rotate: -4, borderBottomLeftRadius: '50% 40%', borderBottomRightRadius: '50% 40%', ease: 'power2.in' }, 0)
    .fromTo('.bridal__media img', { scale: 1.2 }, { scale: 1, ease: 'none' }, 0);
  gsap.to('.bridal__media img', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.bridal', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from(split($('.bridal .big-title')), { yPercent: 100, opacity: 0, duration: 1.3, stagger: .03, ease: EXPO, scrollTrigger: { trigger: '.bridal__copy', start: 'top 75%' } });
  gsap.from('.bridal .eyebrow, .bridal__list li', { y: 30, opacity: 0, duration: 1, stagger: .08, ease: EXPO, scrollTrigger: { trigger: '.bridal__copy', start: 'top 70%' } });

  /* =====================================================
     7. ARTISTS: a portrait follows the cursor
     ===================================================== */
  const floatEl = $('#artistFloat');
  const floatImg = $('img', floatEl);
  const rows = $$('#artistList li');
  rows.forEach(li => {
    const m = document.createElement('img');
    m.className = 'artists__img-m'; m.src = li.dataset.img; m.alt = ''; m.loading = 'lazy';
    li.prepend(m);
  });
  if (!isTouch) {
    const fx = gsap.quickTo(floatEl, 'x', { duration: .6, ease: 'power3' });
    const fy = gsap.quickTo(floatEl, 'y', { duration: .6, ease: 'power3' });
    const fr = gsap.quickTo(floatEl, 'rotation', { duration: .8, ease: 'power3' });
    let lx = 0;
    $('#artistList').addEventListener('mousemove', e => { fx(e.clientX - 130); fy(e.clientY - 170); fr(gsap.utils.clamp(-12, 12, (e.clientX - lx) * .6)); lx = e.clientX; });
    rows.forEach(li => li.addEventListener('mouseenter', () => {
      floatImg.src = li.dataset.img;
      gsap.fromTo(floatImg, { scale: 1.3 }, { scale: 1, duration: .8, ease: EXPO });
    }));
    $('#artistList').addEventListener('mouseenter', () => gsap.to(floatEl, { opacity: 1, scale: 1, duration: .5, ease: EXPO }));
    $('#artistList').addEventListener('mouseleave', () => gsap.to(floatEl, { opacity: 0, scale: .6, duration: .4 }));
    gsap.set(floatEl, { scale: .6 });
  }
  gsap.from(split($('.artists__title')), { yPercent: 100, opacity: 0, duration: 1.2, stagger: .04, ease: EXPO, scrollTrigger: { trigger: '.artists', start: 'top 70%' } });
  gsap.from(rows, { y: 60, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '#artistList', start: 'top 80%' } });

  /* =====================================================
     8. BOOKING CONCIERGE
     ===================================================== */
  const steps = $$('.step');
  const bars = $$('#steps i');
  const back = $('#back'), next = $('#next'), sum = $('#sum');
  let cur = 0;
  const tiles = $$('#tiles .tile');
  const fmt = n => '₹ ' + n.toLocaleString('en-IN');
  const picked = () => tiles.filter(t => t.classList.contains('is-on'));
  const minsText = m => (m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : m + ' min');
  function updateSum() {
    const p = picked();
    if (!p.length) { sum.textContent = 'Nothing selected yet'; return; }
    const total = p.reduce((s, t) => s + +t.dataset.price, 0);
    const mins = p.reduce((s, t) => s + +t.dataset.min, 0);
    sum.textContent = `${p.length} service${p.length > 1 ? 's' : ''} · ${fmt(total)} · ${minsText(mins)}`;
  }
  tiles.forEach(t => t.addEventListener('click', () => { t.classList.toggle('is-on'); steps[0].classList.toggle('is-bad', false); updateSum(); }));
  const pickOne = (wrap, sel) => $$(sel, wrap).forEach(b => b.addEventListener('click', () => {
    $$(sel, wrap).forEach(x => x.classList.toggle('is-on', false));
    b.classList.add('is-on');
  }));
  pickOne($('#faces'), '.face');
  pickOne($('#times'), '.chip');
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dEl = $('#dates');
  for (let k = 0; k < 12; k++) {
    const d = new Date(); d.setDate(d.getDate() + k);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (k === 0 ? ' is-on' : '');
    b.innerHTML = `<small>${k === 0 ? 'Today' : days[d.getDay()]}</small><b>${d.getDate()}</b><small>${months[d.getMonth()]}</small>`;
    b.dataset.label = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
    dEl.appendChild(b);
  }
  pickOne(dEl, '.chip');

  const fName = $('#fName'), fPhone = $('#fPhone');
  const phoneLabel = $('span', fPhone.closest('.field'));
  fName.addEventListener('input', () => fName.closest('.field').classList.toggle('is-bad', false));
  fPhone.addEventListener('input', () => {
    fPhone.value = fPhone.value.replace(/\D/g, '').slice(0, 10);
    fPhone.closest('.field').classList.toggle('is-bad', false);
    phoneLabel.textContent = 'Mobile number';
  });

  function go(n) {
    const dir = n > cur ? 1 : -1;
    const from = steps[cur], to = steps[n];
    cur = n;
    gsap.to(from, {
      x: -60 * dir, opacity: 0, duration: .35, ease: 'power2.in',
      onComplete: () => {
        from.classList.toggle('is-on', false);
        gsap.set(from, { x: 0, opacity: 1 });
        to.classList.add('is-on');
        gsap.fromTo(to, { x: 60 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: EXPO });
        gsap.from($$('.tile, .face, .chip, .field', to), { y: 30, opacity: 0, duration: .7, stagger: .03, ease: EXPO, delay: .1 });
        if (n === 4) flipInvite();
      }
    });
    bars.forEach((b, k) => b.classList.toggle('done', k < Math.min(n + 1, 4)));
    back.disabled = n === 0 || n === 4;
    $('span', next).textContent = n === 3 ? 'Confirm' : n === 4 ? 'Book again' : 'Continue';
  }
  bars[0].classList.add('done');
  back.disabled = true;

  back.addEventListener('click', () => { if (cur > 0 && cur < 4) go(cur - 1); });
  next.addEventListener('click', () => {
    if (cur === 4) { resetWizard(); return; }
    if (cur === 0 && !picked().length) { const s = steps[0]; s.classList.toggle('is-bad', false); void s.offsetWidth; s.classList.add('is-bad'); $('.q__sub', s).textContent = 'Choose at least one service'; return; }
    if (cur === 3) {
      const bad = [];
      if (fName.value.trim().length < 2) bad.push(fName);
      if (!/^[6-9]\d{9}$/.test(fPhone.value)) { bad.push(fPhone); phoneLabel.textContent = 'Enter a 10-digit mobile number'; }
      bad.forEach(i => { const f = i.closest('.field'); f.classList.toggle('is-bad', false); void f.offsetWidth; f.classList.add('is-bad'); });
      if (bad.length) { bad[0].focus(); return; }
      next.classList.add('is-busy');
      setTimeout(() => { next.classList.toggle('is-busy', false); fillInvite(); go(4); }, 1100);
      return;
    }
    go(cur + 1);
  });

  function fillInvite() {
    const p = picked();
    $('#iNo').textContent = 'Nº ' + Math.floor(1000 + Math.random() * 8999);
    $('#iName').textContent = fName.value.trim();
    $('#iWhen').textContent = `${$('.chip.is-on', dEl).dataset.label} · ${$('#times .chip.is-on').textContent}`;
    $('#iWith').textContent = 'With ' + $('#faces .face.is-on').dataset.name;
    $('#iSvc').innerHTML = p.map(t => `<li><span>${$('b', t).textContent}</span><span>${fmt(+t.dataset.price)}</span></li>`).join('');
    $('#iDur').textContent = minsText(p.reduce((s, t) => s + +t.dataset.min, 0));
    $('#iTotal').textContent = fmt(p.reduce((s, t) => s + +t.dataset.price, 0));
  }
  function flipInvite() {
    gsap.timeline()
      .fromTo('#invite', { rotateY: 0, y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: EXPO })
      .to('#invite', { rotateY: 180, duration: 1.4, ease: 'power3.inOut' }, '+=.35')
      .from('.done__msg', { opacity: 0, y: 20, duration: .8, ease: EXPO }, '-=.4');
    if (innerWidth <= 1000) setTimeout(() => $('#invite').scrollIntoView({ behavior: 'smooth', block: 'center' }), 400);
  }
  function resetWizard() {
    tiles.forEach(t => t.classList.toggle('is-on', false));
    fName.value = ''; fPhone.value = '';
    $('.q__sub', steps[0]).textContent = 'Pick one or more';
    gsap.set('#invite', { rotateY: 0 });
    updateSum();
    go(0);
  }
  gsap.from('.book__top > *, .step.is-on .q, .step.is-on .q__sub', { y: 40, opacity: 0, duration: 1.2, stagger: .1, ease: EXPO, scrollTrigger: { trigger: '.book', start: 'top 70%' } });
  gsap.from('#tiles .tile', { y: 80, opacity: 0, duration: 1.2, stagger: .07, ease: EXPO, scrollTrigger: { trigger: '#tiles', start: 'top 85%' } });

  /* ---------- Footer ---------- */
  gsap.from('#footMast span', { yPercent: 80, opacity: 0, duration: 1.6, stagger: .07, ease: EXPO, scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
})();
