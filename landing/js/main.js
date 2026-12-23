/* =========================================================
   KAIRO · 3D landing
   One fixed WebGL stage behind the page. Scroll position drives a set of
   keyframes (camera, the lens, particle shape, project tunnel); the DOM
   on top handles text, buttons and links.
   ========================================================= */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildLens } from './lens.js';
import { particleVert, particleFrag, cardVert, cardFrag, skyVert, skyFrag, finalShader } from './shaders.js';
import { PROJECTS } from './projects.js';
import { initUI } from './ui.js';

const $ = (s, r = document) => r.querySelector(s);
const MOBILE = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches && innerWidth < 1024;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- smooth scroll ---------- */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: REDUCED ? 1 : .09, smoothWheel: true });
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(500, 33);
history.scrollRestoration = 'manual';
scrollTo(0, 0);

const ui = initUI({ lenis, projects: PROJECTS, mobile: MOBILE, reduced: REDUCED, fine: FINE });

/* ---------- renderer ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance', alpha: false });
} catch (e) {
  document.documentElement.classList.add('no-gl');
  ui.loaderDone(true);
  throw e;
}
const PR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x07070a, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 200);
camera.position.set(0, 0, 9);
const visH = z => 2 * z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

/* ---------- backdrop ---------- */
const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({
  vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false,
  uniforms: { uTime: { value: 0 }, uHue: { value: 0 } }
}));
scene.add(sky);

/* ---------- studio light + the lens ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .85;
const key = new THREE.DirectionalLight(0xffe2c4, 2.4); key.position.set(-4, 5, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0x9ec8ff, 3.2); rim.position.set(5, 1.5, -4); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xc9a8ff, 1.6); rim2.position.set(-5, -2, -3); scene.add(rim2);
const L = buildLens({ mobile: MOBILE });
L.root.scale.setScalar(0);
scene.add(L.root);
let dragY = 0, dragV = 0;

/* ---------- particles: four shapes ---------- */
const COUNT = MOBILE ? 16000 : 42000;
const pU = {
  uTime: { value: 0 }, uMorph: { value: 0 }, uPR: { value: PR }, uSize: { value: MOBILE ? 3.2 : 2.6 },
  uAssemble: { value: 0 }, uAlpha: { value: 1 }, uBokeh: { value: 1 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uMouseStr: { value: 0 }
};
const particles = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
  vertexShader: particleVert, fragmentShader: particleFrag, uniforms: pU,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
}));
particles.frustumCulled = false;
scene.add(particles);

const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };

function wordmarkPoints(n, width) {
  // sample the KAIRO wordmark from a canvas
  const W = 1200, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 230px Syne, "Arial Black", sans-serif';
  x.fillText('KAIRO', W / 2, H / 2 + 6);
  const d = x.getImageData(0, 0, W, H).data, px = [];
  for (let y = 0; y < H; y += 2) for (let xx = 0; xx < W; xx += 2) if (d[(y * W + xx) * 4 + 3] > 140) px.push(xx, y);
  const out = new Float32Array(n * 3), k = width / W, m = px.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (Math.random() * m | 0) * 2;
    out[i * 3] = (px[j] + Math.random() * 2 - W / 2) * k;
    out[i * 3 + 1] = -(px[j + 1] + Math.random() * 2 - H / 2) * k;
    out[i * 3 + 2] = (Math.random() - .5) * .35;
  }
  return out;
}

function galaxyPoints(n) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (Math.random() < .72) {
      const r = 2.1 + Math.pow(Math.random(), .75) * (MOBILE ? 7 : 10.5);
      const arm = (Math.random() * 3 | 0) * 2.094;
      const a = r * .5 + arm + gauss() * (.18 + .9 / r);
      x = Math.cos(a) * r; z = Math.sin(a) * r; y = gauss() * (.12 + r * .03);
    } else {
      const r = 3 + Math.random() * 14, u = Math.random() * 2 - 1, t = Math.random() * 6.2832, s = Math.sqrt(1 - u * u);
      x = s * Math.cos(t) * r; y = u * r * .6; z = s * Math.sin(t) * r;
    }
    // tilt the disc toward the camera
    const ca = Math.cos(.42), sa = Math.sin(.42);
    out[i * 3] = x; out[i * 3 + 1] = y * ca - z * sa; out[i * 3 + 2] = y * sa + z * ca;
  }
  return out;
}

function devicePoints(n) {
  // a laptop and a phone drawn in particles, with a website wireframe on each screen
  const S = MOBILE ? .4 : .55, OX = MOBILE ? -.25 : 2.15, OY = MOBILE ? 1.55 : .1;
  const shapes = [];   // [weight, sampler]
  const rectLine = (cx, cy, w, h, z = 0) => () => {
    const t = Math.random() * 2 * (w + h);
    let x, y;
    if (t < w) { x = -w / 2 + t; y = h / 2; } else if (t < w + h) { x = w / 2; y = h / 2 - (t - w); }
    else if (t < 2 * w + h) { x = w / 2 - (t - w - h); y = -h / 2; } else { x = -w / 2; y = -h / 2 + (t - 2 * w - h); }
    return [cx + x, cy + y, z];
  };
  const rectFill = (cx, cy, w, h, z = 0) => () => [cx + (Math.random() - .5) * w, cy + (Math.random() - .5) * h, z];
  // laptop screen 6.4 x 4, wireframe blocks inside (normalised to the screen)
  const LW = 6.4, LH = 4;
  shapes.push([.16, rectLine(0, 0, LW, LH)], [.05, rectLine(0, 0, LW + .25, LH + .25)]);
  const blocks = [[.5, .91, .94, .035], [.08, .91, .07, .05], [.28, .66, .46, .07], [.24, .55, .38, .07], [.2, .42, .3, .03], [.12, .33, .14, .06],
    [.74, .58, .4, .42], [.18, .14, .27, .16], [.5, .14, .27, .16], [.82, .14, .27, .16]];
  blocks.forEach(([bx, by, bw, bh]) => shapes.push([.045 + bw * bh * .35, rectFill((bx - .5) * LW, (by - .5) * LH, bw * LW, bh * LH)]));
  // keyboard deck in perspective
  shapes.push([.09, () => { const t = Math.random(), z = t * 2.6; const w = LW + .6 + t * .4; return [(Math.random() - .5) * w, -LH / 2 - .15 - t * .25, z]; }]);
  // phone
  const PX = 4.3, PY = -.55, PW = 1.55, PH = 3.1, PZ = .9;
  shapes.push([.08, rectLine(PX, PY, PW, PH, PZ)], [.02, rectFill(PX, PY + PH / 2 - .18, .4, .05, PZ)]);
  [[.5, .78, .8, .08], [.5, .62, .6, .06], [.5, .4, .84, .26], [.5, .14, .7, .08]].forEach(([bx, by, bw, bh]) =>
    shapes.push([.02 + bw * bh * .12, rectFill(PX + (bx - .5) * PW, PY + (by - .5) * PH, bw * PW, bh * PH, PZ)]));
  const total = shapes.reduce((a, s) => a + s[0], 0);
  const cum = []; let acc = 0; shapes.forEach(s => { acc += s[0] / total; cum.push(acc); });
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = Math.random(); let k = 0; while (cum[k] < r) k++;
    const [x, y, z] = shapes[k][1]();
    out[i * 3] = (x - 1.1) * S + OX; out[i * 3 + 1] = y * S + OY; out[i * 3 + 2] = z * S + (Math.random() - .5) * .05;
  }
  return out;
}

function ringPoints(n) {
  const R = MOBILE ? 1.75 : 3.1, out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.2832, k = Math.random();
    let r, z;
    if (k < .62) { r = R + gauss() * .1; z = gauss() * .08; }
    else if (k < .82) { r = R * 1.32 + gauss() * .05; z = gauss() * .04; }
    else { r = R * (1.5 + Math.random() * 2.2); z = gauss() * .6; }
    out[i * 3] = Math.cos(a) * r; out[i * 3 + 1] = Math.sin(a) * r; out[i * 3 + 2] = z;
  }
  return out;
}

function buildParticles() {
  const g = particles.geometry;
  const logoW = Math.min(MOBILE ? 4.6 : 10.5, visH(9) * camera.aspect * .86);
  const p0 = wordmarkPoints(COUNT, logoW);
  g.setAttribute('position', new THREE.BufferAttribute(p0, 3));
  g.setAttribute('aP0', new THREE.BufferAttribute(p0, 3));
  g.setAttribute('aP1', new THREE.BufferAttribute(galaxyPoints(COUNT), 3));
  g.setAttribute('aP2', new THREE.BufferAttribute(devicePoints(COUNT), 3));
  g.setAttribute('aP3', new THREE.BufferAttribute(ringPoints(COUNT), 3));
  const rnd = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    rnd[i * 4] = Math.random(); rnd[i * 4 + 1] = .45 + Math.pow(Math.random(), 3) * 1.6;
    rnd[i * 4 + 2] = Math.random(); rnd[i * 4 + 3] = Math.random();
  }
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
}

/* ---------- the project tunnel ---------- */
const tunnel = new THREE.Group();
scene.add(tunnel);
const SP = MOBILE ? 6 : 7.5, FOCUS = MOBILE ? 0 : 0;
const cardW = MOBILE ? 1.85 : 4.4;
const cards = [];
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
const cardGeo = new THREE.PlaneGeometry(cardW, cardW / 1.6, 24, 1);
PROJECTS.forEach((p, i) => {
  const tex = loader.load(p.img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4; tex.generateMipmaps = true;
  const m = new THREE.Mesh(cardGeo, new THREE.ShaderMaterial({
    vertexShader: cardVert, fragmentShader: cardFrag, transparent: true, depthWrite: false,
    uniforms: { uTex: { value: tex }, uVel: { value: 0 }, uAlpha: { value: 0 }, uFocus: { value: 0 }, uAspect: { value: 1.6 } }
  }));
  const a = i * 1.2;
  m.position.set(Math.cos(a) * (MOBILE ? .2 : 2.4), MOBILE ? .8 + Math.sin(a) * .22 : Math.sin(a) * 1.05, -i * SP);
  m.rotation.y = -m.position.x * .09;
  m.rotation.z = -Math.cos(a) * .03;
  tunnel.add(m); cards.push(m);
});

/* ---------- post-processing ---------- */
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType }));
composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), MOBILE ? .55 : .7, .5, .92);
composer.addPass(bloom);
const fin = new ShaderPass(finalShader);
fin.uniforms.uRes.value = new THREE.Vector2(innerWidth * PR, innerHeight * PR);
composer.addPass(fin);
composer.addPass(new OutputPass());

/* ---------- scroll keyframes ---------- */
// each keyframe: a scroll position and the state of the stage there
const D = MOBILE;
const KEYS = [
  { at: () => 0,                            s: { morph: 1, pA: 1,   lS: D ? .6 : .92, lX: D ? .2 : 3.6, lY: D ? 1.85 : -.1, lZ: D ? -.6 : 0, lRY: -.72, lRX: .26, lO: .55, cZ: 9,   hue: 0,   tA: 0, flash: 0 } },
  { at: () => mid('#manifesto'),            s: { morph: 1, pA: .7,  lS: D ? .7 : 1.15, lX: D ? 0 : 3.0,  lY: D ? -2.1 : 0,  lZ: .3,  lRY: -1.5, lRX: .14, lO: .4,  cZ: 8.5, hue: .12, tA: 0, flash: 0 } },
  { at: () => top('#work') - vh() * .5,     s: { morph: 1, pA: .4,  lS: D ? .9 : 1.25, lX: 0, lY: 0, lZ: 2,   lRY: 0, lRX: 0, lO: 1,   cZ: 8,   hue: .2,  tA: 0, flash: 0 } },
  { at: () => top('#work') - vh() * .18,    s: { morph: 1, pA: .3,  lS: D ? 1.3 : 1.6, lX: 0, lY: 0, lZ: 5.2, lRY: 0, lRX: 0, lO: 1,   cZ: 8,   hue: .24, tA: .4, flash: .2 } },
  { at: () => top('#work') + vh() * .1,     s: { morph: 1, pA: .22, lS: D ? 1.3 : 1.6, lX: 0, lY: 0, lZ: 10,  lRY: 0, lRX: 0, lO: 1,   cZ: 8,   hue: .28, tA: 1, flash: 0 } },
  { at: () => top('#work') + vh() * .3,     s: { morph: 1, pA: .22, lS: 0, lX: 0, lY: 0, lZ: 10, lRY: 0, lRX: 0, lO: 1,   cZ: 8,   hue: .29, tA: 1, flash: 0 } },
  { at: () => bottom('#work') - vh() * 1.1, s: { morph: 1, pA: .22, lS: 0, lX: 0, lY: 0, lZ: -6, lRY: -2, lRX: .3, lO: .6, cZ: 8,   hue: .34, tA: 1, flash: 0 } },
  { at: () => bottom('#work') - vh() * .5,  s: { morph: 1, pA: .5,  lS: 0, lX: 0, lY: 0, lZ: -6, lRY: -2, lRX: .3, lO: .6, cZ: 8.5, hue: .36, tA: 0, flash: 0 } },
  { at: () => mid('#services'),             s: { morph: 2, pA: 1,   lS: 0, lX: D ? 0 : 2.6, lY: 0, lZ: -6, lRY: -2.4, lRX: .3, lO: .6, cZ: 9, hue: .4, tA: 0, flash: 0 } },
  { at: () => mid('#product'),              s: { morph: 1, pA: .45, lS: D ? .72 : 1.3, lX: D ? 0 : 2.7, lY: D ? 1.7 : 0, lZ: 0, lRY: -2.6, lRX: .32, lO: .75, cZ: 9, hue: .46, tA: 0, flash: 0 } },
  { at: () => mid('#process'),              s: { morph: 1, pA: .55, lS: D ? .3 : .5, lX: D ? 1.2 : -3.7, lY: D ? 2.75 : .1, lZ: -1.5, lRY: -3.6, lRX: .2, lO: .5, cZ: 9, hue: .52, tA: 0, flash: 0 } },
  { at: () => mid('#pricing'),              s: { morph: 1, pA: .32, lS: D ? .26 : .34, lX: D ? -1.15 : 4.7, lY: D ? 2.8 : 2.45, lZ: -4, lRY: -5.6, lRX: .25, lO: .5, cZ: 9, hue: .62, tA: 0, flash: 0 } },
  { at: () => mid('#cta'),                  s: { morph: 3, pA: 1,   lS: D ? .36 : .55, lX: 0, lY: D ? .15 : 0, lZ: -2, lRY: -6.283, lRX: 0, lO: .32, cZ: 9, hue: .8, tA: 0, flash: 0 } }
];
const vh = () => innerHeight;
const top = s => { const e = $(s); return e.getBoundingClientRect().top + scrollY; };
const bottom = s => { const e = $(s); return e.getBoundingClientRect().bottom + scrollY; };
const mid = s => { const e = $(s); const r = e.getBoundingClientRect(); return r.top + scrollY + r.height / 2 - innerHeight / 2; };
let keyPos = [];
function measure() { keyPos = KEYS.map(k => k.at()); for (let i = 1; i < keyPos.length; i++) keyPos[i] = Math.max(keyPos[i], keyPos[i - 1] + 1); }
const smooth = t => t * t * (3 - 2 * t);
function target(y) {
  if (y <= keyPos[0]) return KEYS[0].s;
  for (let i = 1; i < KEYS.length; i++) {
    if (y < keyPos[i]) {
      const t = smooth((y - keyPos[i - 1]) / (keyPos[i] - keyPos[i - 1])), a = KEYS[i - 1].s, b = KEYS[i].s, o = {};
      for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t;
      return o;
    }
  }
  return KEYS[KEYS.length - 1].s;
}
const cur = { ...KEYS[0].s };
let workP = 0, workPS = 0, curIdx = -1;

/* ---------- pointer ---------- */
const mouse = { x: 0, y: 0, sx: 0, sy: 0, active: false };
addEventListener('pointermove', e => {
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  mouse.active = e.pointerType === 'mouse' || e.pressure > 0;
}, { passive: true });
addEventListener('pointerleave', () => { mouse.active = false; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mouse.active = false; });

/* ---------- intro (loader → wordmark → galaxy) ---------- */
const intro = { assemble: 0, morph: 0, lens: 0, done: false };

/* ---------- loop ---------- */
const clock = new THREE.Clock();
let t = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), .05);
  t += dt;
  const y = lenis.scroll ?? scrollY;
  const tg = target(y);
  const k = 1 - Math.exp(-dt * 5.5);
  for (const key in tg) cur[key] += (tg[key] - cur[key]) * k;

  // work tunnel progress (sticky section)
  const w = $('#work');
  if (w) {
    const r = w.getBoundingClientRect();
    workP = THREE.MathUtils.clamp(-r.top / Math.max(r.height - innerHeight, 1), 0, 1);
  }
  workPS += (workP - workPS) * (1 - Math.exp(-dt * 7));
  const vel = THREE.MathUtils.clamp((lenis.velocity || 0) / 12, -3, 3);

  tunnel.position.z = FOCUS + workPS * (cards.length - 1) * SP;
  const fIdx = workPS * (cards.length - 1);
  cards.forEach((c, i) => {
    const u = c.material.uniforms;
    u.uAlpha.value = cur.tA;
    u.uVel.value += (vel - u.uVel.value) * .15;
    u.uFocus.value = Math.max(0, 1 - Math.abs(i - fIdx) * 1.1);
  });
  const idx = Math.round(fIdx);
  if (idx !== curIdx) { curIdx = idx; ui.setProject(idx); }
  // only inside (or right next to) the work section, never over other sections
  tunnel.visible = cur.tA > .01 && w && w.getBoundingClientRect().bottom > innerHeight * .4 && w.getBoundingClientRect().top < innerHeight * 1.2;

  // pointer
  mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
  const halfH = visH(camera.position.z) / 2, halfW = halfH * camera.aspect;
  const mx = mouse.sx * halfW, my = mouse.sy * halfH;
  pU.uMouse.value.set(mx, my, 0);
  pU.uMouseStr.value += ((mouse.active && !REDUCED ? 1 : 0) - pU.uMouseStr.value) * .05;

  // camera: slow drift + pointer parallax
  camera.position.x += (mouse.sx * .45 - camera.position.x) * .05;
  camera.position.y += (mouse.sy * .3 + Math.sin(t * .3) * .08 - camera.position.y) * .05;
  camera.position.z = cur.cZ;
  camera.lookAt(0, 0, cur.cZ - 9);

  // core
  // the lens
  const ls = Math.max(cur.lS * intro.lens, 0);
  L.root.visible = ls > .002;
  L.root.scale.setScalar(ls);
  L.root.position.set(cur.lX, cur.lY + Math.sin(t * .7) * .05, cur.lZ);
  dragY += dragV; dragV *= .94;
  L.root.rotation.set(cur.lRX - mouse.sy * .16 + Math.sin(t * .45) * .03, cur.lRY + mouse.sx * .32 + dragY + Math.sin(t * .3) * .04, 0);
  L.focusRing.rotation.z += vel * dt * .9;
  L.setOpen(cur.lO + Math.sin(t * .6) * .02);
  L.tick(t);

  // particles
  pU.uTime.value = t;
  pU.uAssemble.value = intro.assemble;
  pU.uMorph.value = intro.done ? cur.morph : intro.morph;
  pU.uAlpha.value = cur.pA;
  pU.uBokeh.value = 1 - Math.min(Math.abs(cur.morph - 1), 1);
  particles.rotation.y = mouse.sx * .08; particles.rotation.x = -mouse.sy * .05;

  sky.material.uniforms.uTime.value = t; sky.material.uniforms.uHue.value = cur.hue;
  fin.uniforms.uTime.value = t;
  fin.uniforms.uCA.value = 1 + Math.abs(vel) * 1.6;
  fin.uniforms.uFlash.value = cur.flash;

  composer.render();
}

/* ---------- resize ---------- */
let rw = innerWidth;
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  fin.uniforms.uRes.value.set(innerWidth * PR, innerHeight * PR);
  measure();
}
addEventListener('resize', () => { if (MOBILE && Math.abs(innerWidth - rw) < 2) { measure(); return; } rw = innerWidth; resize(); });
ScrollTrigger.addEventListener('refresh', measure);

/* ---------- the projects play inside the lens glass ---------- */
let wi = 0;
const swapWorld = () => { L.setWorld(cards[wi % cards.length].material.uniforms.uTex.value); wi++; };
swapWorld(); setInterval(swapWorld, 2600);

/* ---------- drag to spin the lens in the product section ---------- */
const prod = $('#product');
if (prod) {
  let down = false, lx = 0;
  prod.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; down = true; lx = e.clientX; });
  addEventListener('pointermove', e => { if (!down) return; dragV = (e.clientX - lx) * .005; lx = e.clientX; }, { passive: true });
  addEventListener('pointerup', () => { down = false; });
  addEventListener('pointercancel', () => { down = false; });
}

/* ---------- boot ---------- */
const fontReady = Promise.race([document.fonts ? document.fonts.load('800 230px Syne') : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
let texDone = 0;
manager.onProgress = (u, l, total) => { texDone = l / total; };
const texReady = new Promise(r => { manager.onLoad = r; setTimeout(r, 6000); });

fontReady.then(() => {
  buildParticles();
  measure();
  gsap.ticker.add(frame);
  // particles fly in and spell KAIRO while the counter runs
  gsap.to(intro, { assemble: 1, duration: REDUCED ? .01 : 2.6, ease: 'power2.inOut' });
  ui.runLoader(() => texDone, texReady).then(() => {
    // the wordmark bursts into the galaxy, the core grows out of it
    const tl = gsap.timeline({ onComplete: () => { intro.done = true; lenis.start(); ScrollTrigger.refresh(); } });
    tl.to(intro, { morph: 1, duration: REDUCED ? .01 : 2.2, ease: 'power2.inOut' }, 0)
      .to(intro, { lens: 1, duration: REDUCED ? .01 : 2.2, ease: 'expo.out' }, .55)
      .add(() => ui.loaderDone(), .35);
  });
});
