/* =========================================================
   MAISON VÉRA · Paris — the 3D stage
   One fixed WebGL scene behind the page. A single scroll value S runs the story:
   0 intro · 1 Blanc · 2 Rose Nue · 3 Néroli Soleil · 4 Nuit · 5 collection.
   Each step from k to k+1 has its own transition in the world shader, the liquid and the particles.
   ========================================================= */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bottleKit, BOTTLE_H, BOTTLE_C } from './bottle.js';
import { bgVert, bgFrag, wordVert, wordFrag, partVert, partFrag, finalShader } from './shaders.js';
import { WORLD } from './config.js';
import { initUI } from './ui.js';

window.__veraBoot = true;
const $ = s => document.querySelector(s);
const SNAP = /[?&]snap/.test(location.search);   // test mode: no easing lag
const MOBILE = matchMedia('(max-width: 760px)').matches || (matchMedia('(pointer: coarse)').matches && innerWidth < 1024);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
const range = (y, a, b) => smooth((y - a) / (b - a));

/* ---------- smooth scroll ---------- */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: REDUCED ? 1 : .085, smoothWheel: true });
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(/[?&]snap/.test(location.search) ? 0 : 500, 33);
history.scrollRestoration = 'manual';
scrollTo(0, 0);

/* ---------- scroll anchors ---------- */
const A = {};
function measure() {
  const top = s => $(s).getBoundingClientRect().top + scrollY;
  A.vh = innerHeight;
  A.scents = top('#scents');
  A.scentsLen = $('#scents').offsetHeight - A.vh;
  A.col = top('#collection');
  A.craft = top('#craft');
  A.quiz = top('#quiz');
  A.quizEnd = A.quiz + $('#quiz').offsetHeight;
}
const chapterY = i => A.scents + A.scentsLen * (i / 3) + 2;

const quiz = { res: -1, from: new THREE.Color(WORLD.liquid[5]), fill: 0 };
const ui = initUI({ lenis, mobile: MOBILE, reduced: REDUCED, fine: FINE, chapterY, onQuiz: r => {
  quiz.from.copy(quiz.res < 0 ? new THREE.Color(WORLD.liquid[5]) : new THREE.Color(WORLD.liquid[quiz.res + 1]));
  quiz.res = r;
  gsap.fromTo(quiz, { fill: 0 }, { fill: 1, duration: 2.4, ease: 'power2.inOut' });
} });

/* ---------- renderer ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-gl');
  window.__veraReady = true;
  ui.runLoader(Promise.resolve()).then(() => { ui.loaderDone(); lenis.start(); measure(); });
  throw e;
}
const PR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 0, 8);
const TANH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
const visH = (d = 8) => 2 * d * TANH;

/* ---------- light: warm palace lamps ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
function studio() {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x0b0a09, side: THREE.BackSide }));
  s.add(room);
  const box = (w, h, x, y, z, ry, i, col = 0xfff6ea) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, y * .3, 0); s.add(m);
  };
  box(5, 7, -6, 1.5, 4, 0, 5);          // big key softbox, front left
  box(1.2, 9, 7, .5, 1, 0, 7);          // tall strip, right
  box(1.2, 9, -7.5, .5, -3, 0, 4);      // strip, back left
  box(8, 3, 0, 5.8, 0, 0, 2.2);         // soft top panel
  box(6, 1.4, 0, -2.5, 6, 0, 1.2, 0xffe8cc); // warm bounce from the floor
  return s;
}
scene.environment = pmrem.fromScene(studio(), .02).texture;
scene.environmentIntensity = 1;
const key = new THREE.DirectionalLight(0xfff2dc, 2.2); key.position.set(-4, 5, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(4, 2, -4); scene.add(rim);
const fill = new THREE.DirectionalLight(0x8fb8ff, .8); fill.position.set(3, -3, 4); scene.add(fill);

/* ---------- the world behind (opaque full-screen quad, refracted by the crystal) ---------- */
const col = a => a.map(c => new THREE.Color(c));
const bgU = {
  uTime: { value: 0 }, uS: { value: 0 }, uAspect: { value: 1 }, uShadow: { value: 0 },
  uTintAmt: { value: 0 }, uTint: { value: new THREE.Color() }, uCenter: { value: new THREE.Vector2(.5, .5) },
  uSpots: { value: [0, 1, 2, 3].map(i => new THREE.Vector2(.2 + i * .2, .4)) },
  uWall: { value: col(WORLD.wall) }, uFloor: { value: col(WORLD.floor) }, uSun: { value: col(WORLD.sun) }, uSunAmt: { value: WORLD.sunAmt }
};
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  vertexShader: bgVert, fragmentShader: bgFrag, uniforms: bgU, depthWrite: false, depthTest: false, defines: { OCT: MOBILE ? 3 : 4 }
}));
bg.frustumCulled = false; bg.renderOrder = -10;
scene.add(bg);

/* ---------- the big word behind the bottle (ROOH, then each attar in Devanagari) ---------- */
const ROW_W = 2048, ROW_H = 440;
const wordU = { uMap: { value: null }, uS: { value: 0 }, uTime: { value: 0 }, uShow: { value: 0 }, uWc: { value: col(WORLD.wordCol) } };
const word = new THREE.Mesh(new THREE.PlaneGeometry(1, ROW_H / ROW_W), new THREE.ShaderMaterial({
  vertexShader: wordVert, fragmentShader: wordFrag, uniforms: wordU, defines: { OCT: 3 }
}));
word.position.z = -2.6;
word.visible = false;
scene.add(word);
async function buildWords() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all([
    document.fonts.load('300 300px "Cormorant Garamond"', 'VÉRA BLANC ROSE NÉROLI NUIT')
  ]), wait(3500)]).catch(() => {});
  const c = document.createElement('canvas'); c.width = ROW_W; c.height = ROW_H * 6;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  WORLD.words.forEach((w, k) => {
    let size = 340;
    const font = s => `300 ${s}px "Cormorant Garamond", serif`;
    x.font = font(size);
    if ('letterSpacing' in x) x.letterSpacing = '40px';
    while (x.measureText(w).width > ROW_W * .92 && size > 80) { size -= 10; x.font = font(size); }
    x.fillText(w, ROW_W / 2 + 20, ROW_H * k + ROW_H * .56);
  });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  wordU.uMap.value = t;
  word.visible = false;   // the type lives in the page now: cleaner
}

/* ---------- bottles: the hero + three more for the collection ---------- */
const kit = bottleKit({ mobile: MOBILE });
const main = kit.make(WORLD.liquid[0], .55);
scene.add(main.root);
const PLINTH = [.95, .35, .75, .55];   // the collection stands on plinths of different heights
const others = [1, 2, 3].map(i => { const b = kit.make(WORLD.liquid[i], PLINTH[i - 1]); b.lab.uRA.value = b.lab.uRB.value = i; b.root.visible = false; scene.add(b.root); return b; });
main.root.scale.setScalar(0);

/* ---------- particles ---------- */
const COUNT = MOBILE ? 380 : 650;
const pPos = new Float32Array(COUNT * 3), pSeed = new Float32Array(COUNT * 4);
for (let i = 0; i < COUNT; i++) {
  pPos[i * 3] = Math.random() * 2 - 1; pPos[i * 3 + 1] = Math.random() * 2 - 1; pPos[i * 3 + 2] = Math.random() * 2 - 1;
  for (let j = 0; j < 4; j++) pSeed[i * 4 + j] = Math.random();
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 4));
const boost = [1, 1, 1, 1, 1, 1];
const pU = {
  uTime: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uMix: { value: 0 }, uViewH: { value: 1 }, uAlpha: { value: 0 },
  uBox: { value: new THREE.Vector3(5, 3, 2.5) }, uGold: { value: new THREE.Color('#e8c27a') },
  uCol: { value: WORLD.part.map((c, i) => new THREE.Color(c).multiplyScalar(boost[i])) }
};
const parts = new THREE.Points(pGeo, new THREE.ShaderMaterial({ vertexShader: partVert, fragmentShader: partFrag, uniforms: pU, transparent: true, depthWrite: false }));
parts.frustumCulled = false;
parts.position.z = .4;
parts.renderOrder = 5;
scene.add(parts);

/* ---------- post ---------- */
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: MOBILE ? 0 : 4 }));
composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
// guard: a stray NaN or huge value would smear across the whole bloom
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec4(0.); gl_FragColor = vec4(clamp(c.rgb, 0., 24.), 1.); }' }));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .1, .3, 1.15);
composer.addPass(bloom);
const fin = new ShaderPass(finalShader);
fin.uniforms.uRes.value = new THREE.Vector2(innerWidth * PR, innerHeight * PR);
composer.addPass(fin);
composer.addPass(new OutputPass());

/* ---------- pointer + drag to spin ---------- */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });
let drag = 0, dragV = 0, down = false, lx = 0, spin = 0;
addEventListener('pointerdown', e => {
  if (!e.target.closest('.hero, .scents__stage') || e.target.closest('a, button')) return;
  down = true; lx = e.clientX;
});
addEventListener('pointermove', e => { if (!down) return; dragV = (e.clientX - lx) * .007; lx = e.clientX; }, { passive: true });
['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, () => { down = false; }));

/* ---------- layout of the bottles for each part of the page ---------- */
function layouts() {
  const H = visH(), W = H * camera.aspect;
  const L = {};
  if (MOBILE) {
    L.hero = { x: 0, y: H * .05, s: Math.min(.58, W * .3) };
    L.chap = { x: 0, y: H * .24, s: Math.min(.52, W * .27) };
    const sx = W * .24, s = Math.min(.36, W * .16);
    L.slots = [{ x: -sx, y: H * .13, s }, { x: sx, y: H * .13, s }, { x: -sx, y: -H * .2, s }, { x: sx, y: -H * .2, s }];
    L.quiz = { x: 0, y: H * .3, s: .4 };
  } else {
    L.hero = { x: 0, y: .05, s: 1.12 };
    L.chap = { x: W * .2, y: .08, s: 1.08 };
    const sp = Math.min(1.8, W * .2), s = Math.min(.55, sp * .32);
    L.slots = [-1.5, -.5, .5, 1.5].map(k => ({ x: k * sp, y: -.05, s }));
    L.quiz = { x: W * .22, y: .12, s: .85 };
  }
  return L;
}
let LAY = layouts();

/* ---------- intro ---------- */
const intro = { v: 0, liq: 0, arch: 0 };

/* ---------- frame ---------- */
const cur = { S: 0, chap: 0, col: 0, exit: 0, quiz: 0 };
const v3 = new THREE.Vector3();
const toScreen = (x, y, z = 0) => { v3.set(x, y, z).project(camera); return [(v3.x * .5 + .5) * innerWidth, (-v3.y * .5 + .5) * innerHeight, v3.x * .5 + .5, v3.y * .5 + .5]; };
const cA = new THREE.Color(), cB = new THREE.Color();
let last = performance.now();

function storyS(y) {
  if (y < A.scents) return range(y, 0, A.scents);
  if (y < A.scents + A.scentsLen) {
    const u = (y - A.scents) / A.scentsLen * 3;
    if (u >= 3) return 4;
    const c = Math.floor(u);
    return 1 + c + smooth((u - c - .3) / .4);
  }
  return 4 + range(y, A.col - A.vh, A.col - A.vh * .05);
}

function frame() {
  const now = performance.now(), dt = Math.min((now - last) / 1000, .05); last = now;
  const t = now / 1000;
  const y = lenis.scroll ?? scrollY;
  const k = SNAP ? 1 : 1 - Math.pow(.0009, dt);   // frame-rate independent damping

  const tg = {
    S: storyS(y),
    chap: range(y, 0, A.scents),
    col: range(y, A.col - A.vh, A.col - A.vh * .05),
    exit: range(y, A.craft - A.vh * .95, A.craft - A.vh * .15),
    quiz: range(y, A.quiz - A.vh * .7, A.quiz - A.vh * .05) * (1 - range(y, A.quizEnd - A.vh * .85, A.quizEnd - A.vh * .2))
  };
  for (const key in tg) cur[key] = lerp(cur[key], tg[key], k);
  const S = clamp(cur.S, 0, 5);
  ui.setS(S);

  const H = visH(), W = H * camera.aspect, iv = intro.v;
  mouse.sx = lerp(mouse.sx, mouse.x, .05); mouse.sy = lerp(mouse.sy, mouse.y, .05);

  /* ----- main bottle ----- */
  const sl = LAY.slots;
  let px = lerp(LAY.hero.x, LAY.chap.x, cur.chap), py = lerp(LAY.hero.y, LAY.chap.y, cur.chap), ps = lerp(LAY.hero.s, LAY.chap.s, cur.chap);
  px = lerp(px, sl[3].x, cur.col); py = lerp(py, sl[3].y, cur.col); ps = lerp(ps, sl[3].s, cur.col);
  py += cur.exit * H * 1.25;
  px = lerp(px, LAY.quiz.x, cur.quiz); py = lerp(py, LAY.quiz.y, cur.quiz); ps = lerp(ps, LAY.quiz.s, cur.quiz);
  main.root.position.set(px, py + Math.sin(t * .8) * .04, 0);
  main.root.scale.setScalar(ps * Math.max(iv, .0001));
  drag += dragV; dragV *= .94;
  // in the hero it turns slowly; in the chapters it settles with the label facing you and only sways
  const TAU = Math.PI * 2, settle = Math.max(cur.chap, cur.col, cur.quiz);
  spin += dt * .22 * (1 - settle);
  spin = lerp(spin, Math.round(spin / TAU) * TAU, settle * .06);
  if (!down) drag = lerp(drag, Math.round(drag / TAU) * TAU, settle * .03);
  main.pivot.rotation.set(-mouse.sy * .12 + .05, spin + Math.sin(t * .4) * .32 * settle + S * TAU + drag + (1 - iv) * 4.5, Math.sin(t * .5) * .02 + mouse.sx * .04);

  // liquid: the story colour, or the quiz result when you are at the quiz
  const lk = Math.min(Math.floor(S), 4), lt = S >= 5 ? 1 : S - lk;
  const mu = main.uniforms;
  if (quiz.res >= 0 && cur.quiz > .002) {
    cA.copy(quiz.from); cB.set(WORLD.liquid[quiz.res + 1]);
    mu.uA.value.copy(cA); mu.uB.value.copy(cB); mu.uMix.value = quiz.fill * cur.quiz;
  } else {
    mu.uA.value.set(WORLD.liquid[lk]); mu.uB.value.set(WORLD.liquid[lk + 1]); mu.uMix.value = lt;
  }
  mu.uTime.value = t; mu.uLevel.value = .07 + 1.13 * intro.liq;
  // the label follows: house label, then each perfume, Nuit stays for the collection
  const LROW = [0, 1, 2, 3, 4, 4], ml = main.lab;
  if (quiz.res >= 0 && cur.quiz > .002) { ml.uRA.value = 4; ml.uRB.value = quiz.res + 1; ml.uMix.value = quiz.fill * cur.quiz; }
  else { ml.uRA.value = LROW[lk]; ml.uRB.value = LROW[lk + 1]; ml.uMix.value = lt; }

  /* ----- the three other bottles join in the collection ----- */
  others.forEach((b, i) => {
    const e = smooth(cur.col * 1.6 - i * .2);
    b.root.visible = e > .002 && cur.exit < .999;
    if (!b.root.visible) return;
    b.root.position.set(sl[i].x, sl[i].y + (PLINTH[i] - .55) * sl[i].s - (1 - e) * H * .5 + cur.exit * H * (1.25 + i * .04) + Math.sin(t * .8 + i) * .04, 0);
    b.root.scale.setScalar(sl[i].s * e);
    b.pivot.rotation.set(.05, Math.sin(t * .4 + i * 1.3) * .32 + (1 - e) * TAU, 0);
    b.uniforms.uTime.value = t;
  });

  /* ----- collection labels follow the bottles ----- */
  ui.labels.forEach((l, i) => {
    const b = i < 3 ? others[i].root : main.root;
    const sc = b.scale.x;
    const [sx, sy] = toScreen(b.position.x, b.position.y - (BOTTLE_C + PLINTH[i < 3 ? i : 3]) * sc - .08);
    const o = clamp((i < 3 ? smooth(cur.col * 1.6 - i * .2) : cur.col) * 5 - 4) * (1 - cur.exit * 1.6) * (1 - cur.quiz);
    l.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    l.style.opacity = o.toFixed(3);
    l.style.pointerEvents = o > .5 ? 'auto' : 'none';
  });

  /* ----- world shader ----- */
  const [, , ux, uy] = toScreen(main.root.position.x, main.root.position.y);
  bgU.uTime.value = t; bgU.uS.value = S;
  bgU.uCenter.value.set(ux, uy);
  bgU.uShadow.value = iv * (1 - cur.col) * (1 - cur.exit);
  sl.forEach((p, i) => { const [, , qx, qy] = toScreen(p.x, p.y + (PLINTH[i] - .55) * p.s); bgU.uSpots.value[i].set(qx, qy); });
  if (quiz.res >= 0) bgU.uTint.value.set(WORLD.liquid[quiz.res + 1]);
  bgU.uTintAmt.value = quiz.res >= 0 ? cur.quiz * .7 * quiz.fill : 0;

  /* ----- the word behind the bottle ----- */
  const wd = 8 - word.position.z, Wz = visH(wd) * camera.aspect;
  const ww = MOBILE ? Wz * lerp(1.1, 1.15, cur.chap) : Wz * lerp(.94, .6, cur.chap);
  word.scale.set(ww, ww, 1);
  word.position.x = main.root.position.x * (wd / 8);
  word.position.y = main.root.position.y * (wd / 8) + (MOBILE ? lerp(.35, .25, cur.chap) : lerp(.2, .15, cur.chap));
  wordU.uS.value = S; wordU.uTime.value = t;
  wordU.uShow.value = iv * (1 - cur.col);

  /* ----- particles ----- */
  const pa = Math.min(Math.floor(S), 5);
  pU.uA.value = pa; pU.uB.value = Math.min(pa + 1, 5); pU.uMix.value = S >= 5 ? 0 : S - pa;
  pU.uTime.value = t;
  pU.uBox.value.set(W * .62, H * .62, 2.4);
  pU.uAlpha.value = iv * .55;

  /* ----- camera: gentle parallax ----- */
  camera.position.x = mouse.sx * .18; camera.position.y = mouse.sy * .12;
  camera.lookAt(0, 0, 0);

  fin.uniforms.uTime.value = t;
  composer.render();
}

/* ---------- resize ---------- */
let rw = innerWidth;
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  bloom.setSize(innerWidth, innerHeight);
  fin.uniforms.uRes.value.set(innerWidth * PR, innerHeight * PR);
  bgU.uAspect.value = camera.aspect;
  pU.uViewH.value = innerHeight * PR / (2 * TANH);
  LAY = layouts();
  measure();
}
addEventListener('resize', () => {
  if (MOBILE && Math.abs(innerWidth - rw) < 2) { measure(); return; }   // phone toolbar show/hide
  rw = innerWidth; resize();
});

/* ---------- boot ---------- */
resize();
const ready = (async () => {
  await buildWords();
  renderer.compile(scene, camera);
  frame();
})();
ready.then(() => gsap.ticker.add(frame), () => {});
ui.runLoader(ready).then(() => {
  window.__veraReady = true;
  ui.loaderDone();
  lenis.start();
  measure();
  ScrollTrigger.refresh();
  const d = REDUCED || SNAP ? .01 : 1;
  gsap.to(intro, { v: 1, duration: 2.8 * d, ease: 'expo.out' });
  gsap.to(intro, { arch: 1, duration: 2.6 * d, delay: .2 * d, ease: 'power2.inOut' });
  gsap.to(intro, { liq: 1, duration: 2.6 * d, delay: .6 * d, ease: 'power2.inOut' });
});
addEventListener('load', () => { measure(); ScrollTrigger.refresh(); });
