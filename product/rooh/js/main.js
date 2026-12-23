/* =========================================================
   ROOH · Attar House — the 3D stage
   A photo world fills the screen; the 3D crystal bottle stands on the photo's pedestal.
   Scrolling the pinned hero runs S from 0 (hero) to 4 (Mitti). Every step from one world to
   the next has its own transition: smoke, a crimson bloom, a sunrise sweep, monsoon ripples.
   ========================================================= */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bottleKit, BOTTLE_H, BOTTLE_C } from './bottle.js';
import { bgVert, bgFrag, partVert, partFrag, finalShader } from './shaders.js';
import { WORLDS, PARTS, EDGE } from './config.js';
import { initUI } from './ui.js';

window.__roohBoot = true;
const $ = s => document.querySelector(s);
const SNAP = /[?&]snap/.test(location.search);   // test mode: no easing lag
const MOBILE = matchMedia('(max-width: 760px)').matches || (matchMedia('(pointer: coarse)').matches && innerWidth < 1024);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
const N = WORLDS.length - 1;   // last world index

/* ---------- smooth scroll ---------- */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: REDUCED ? 1 : .085, smoothWheel: true });
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(SNAP ? 0 : 500, 33);
history.scrollRestoration = 'manual';
scrollTo(0, 0);

const A = { vh: innerHeight, jLen: 1 };
function measure() {
  A.vh = innerHeight;
  A.jLen = $('#top').offsetHeight - A.vh;
}
const worldY = i => i <= 0 ? 0 : A.jLen * i / N + 2;
let cardCb = null;
const ui = initUI({ lenis, reduced: REDUCED, fine: FINE, worldY, onCardImages: fn => { cardCb = fn; } });

/* ---------- renderer ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-gl');
  window.__roohReady = true;
  ui.runLoader(Promise.resolve()).then(() => { ui.loaderDone(); lenis.start(); measure(); });
  throw e;
}
const PR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 0, 8);
const TANH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
const VISH = 2 * 8 * TANH;

/* ---------- light: warm, like the candle-lit photos ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
// a dark room with a few warm light panels: crystal facets go deep and sparkle, gold glows
function warmRoom() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x080504);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c, i, p, sc) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(...p); m.scale.set(...sc); s.add(m); };
  add('#ffc27a', 7, [0, 6, 1], [6, .2, 3]);      // soft box above
  add('#ff9a4a', 5, [-6, 1, 1], [.2, 5, 1.2]);   // candle strip left
  add('#ffd6a0', 4, [6, .5, -1], [.2, 4, 1]);    // strip right
  add('#ff7a30', 2.5, [0, -1, -6], [9, 3, .2]);  // warm glow behind
  add('#ffe6c2', 3, [2.5, 2, 7], [1.6, 1.6, .2]); // small key in front
  return pmrem.fromScene(s, .02).texture;
}
scene.environment = SNAP && /[?&]room/.test(location.search) ? pmrem.fromScene(new RoomEnvironment(), .04).texture : warmRoom();
scene.environmentIntensity = 1;
const key = new THREE.DirectionalLight(0xffc98a, 2.2); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xff9a50, 2.6); rim.position.set(-4, 2, -4); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffe6c8, .6); fill.position.set(-3, -2, 5); scene.add(fill);

/* ---------- photo worlds ---------- */
const TEX = [];
const blank = new THREE.DataTexture(new Uint8Array([18, 10, 8, 255]), 1, 1); blank.needsUpdate = true;
function loadTextures() {
  const loader = new THREE.TextureLoader();
  return Promise.all(WORLDS.map((w, i) => new Promise(res => loader.load(w.img, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    TEX[i] = { t, a: t.image.width / t.image.height }; res();
  }, undefined, () => { TEX[i] = { t: blank, a: 16 / 9 }; res(); }))));
}
const bgU = {
  uTexA: { value: blank }, uTexB: { value: blank }, uCovA: { value: new THREE.Vector4(1, 1, 0, 0) }, uCovB: { value: new THREE.Vector4(1, 1, 0, 0) },
  uShadow: { value: new THREE.Vector4(.5, .2, .1, 0) }, uTime: { value: 0 }, uS: { value: 0 }, uAspect: { value: 1 },
  uY0: { value: 0 }, uSide: { value: 1 }, uDark: { value: 1 }, uCenter: { value: new THREE.Vector2(.5, .5) }, uEdge: { value: new THREE.Color() }
};
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  vertexShader: bgVert, fragmentShader: bgFrag, uniforms: bgU, depthWrite: false, depthTest: false, defines: { OCT: MOBILE ? 3 : 4 }
}));
bg.frustumCulled = false; bg.renderOrder = -10;
scene.add(bg);

/* ---------- the bottle ---------- */
const kit = bottleKit({ mobile: MOBILE });
const bottle = kit.make(WORLDS[0].liquid);
scene.add(bottle.root);

/* ---------- particles: dust + petals, smoke, petals, saffron, rain ---------- */
const COUNT = MOBILE ? 1300 : 2400;
const pPos = new Float32Array(COUNT * 3), pSeed = new Float32Array(COUNT * 4);
for (let i = 0; i < COUNT; i++) {
  for (let j = 0; j < 3; j++) pPos[i * 3 + j] = Math.random() * 2 - 1;
  for (let j = 0; j < 4; j++) pSeed[i * 4 + j] = Math.random();
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 4));
const boost = [1.3, 1.1, 1.1, 1.3, 1.1, 1];
const pU = {
  uTime: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uMix: { value: 0 }, uViewH: { value: 1 }, uAlpha: { value: 0 },
  uBox: { value: new THREE.Vector3(5, 3, 2.4) }, uGold: { value: new THREE.Color('#e8c27a') },
  uCol: { value: [...PARTS, PARTS[0]].map((c, i) => new THREE.Color(c).multiplyScalar(boost[i])) }
};
const parts = new THREE.Points(pGeo, new THREE.ShaderMaterial({ vertexShader: partVert, fragmentShader: partFrag, uniforms: pU, transparent: true, depthWrite: false }));
parts.frustumCulled = false; parts.position.z = .6; parts.renderOrder = 5;
scene.add(parts);

/* ---------- post ---------- */
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: MOBILE ? 0 : 4 }));
composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },   // a stray NaN must not smear the bloom
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec4(0.); gl_FragColor = vec4(clamp(c.rgb, 0., 24.), 1.); }' }));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), MOBILE ? .35 : .4, .4, .92);
composer.addPass(bloom);
const fin = new ShaderPass(finalShader);
fin.uniforms.uRes.value = new THREE.Vector2(innerWidth * PR, innerHeight * PR);
composer.addPass(fin);
composer.addPass(new OutputPass());

/* ---------- pointer + drag to spin ---------- */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });
let drag = 0, dragV = 0, down = false, lx = 0;
addEventListener('pointerdown', e => { if (!e.target.closest('.stage') || e.target.closest('a, button')) return; down = true; lx = e.clientX; });
addEventListener('pointermove', e => { if (!down) return; dragV = (e.clientX - lx) * .007; lx = e.clientX; }, { passive: true });
['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, () => { down = false; }));

/* ---------- fitting a photo to the screen and finding its pedestal ---------- */
// desktop: photo fills the screen, pedestal right of the copy. phone: photo fills the top 64%, copy below.
const DEV = MOBILE ? { y0: .36, ax: .5, ay: .12, maxH: .56 } : { y0: 0, ax: .58, ay: .14, maxH: .64 };
function fit(i, aspect, dev) {
  const w = WORLDS[i], ia = TEX[i].a, ra = aspect / (1 - dev.y0);
  let sx = 1, sy = 1;
  if (ra < ia) sx = ra / ia; else sy = ia / ra;
  const ox = clamp(w.ped[0] - dev.ax * sx, 0, 1 - sx), oy = clamp(w.ped[1] - dev.ay * sy, 0, 1 - sy);
  const px = (w.ped[0] - ox) / sx, py = dev.y0 + (1 - dev.y0) * (w.ped[1] - oy) / sy;
  const h = Math.min(w.h / sy, dev.maxH) * (1 - dev.y0);   // bottle height as a share of the screen
  return { cov: [sx, sy, ox, oy], px, py, h };
}
function place(f, aspect) {
  const s = f.h * VISH / BOTTLE_H;
  return { x: (f.px - .5) * VISH * aspect, y: (f.py - .5) * VISH + BOTTLE_C * s, s, bx: f.px, by: f.py };
}

/* ---------- intro ---------- */
const intro = { v: 0, liq: 0 };

/* ---------- frame ---------- */
const cur = { S: 0 };
let last = performance.now(), canvasOff = -1;
const cA = new THREE.Color();
function storyS(y) {
  const u = clamp(y / A.jLen) * N;
  if (u >= N) return N;
  const c = Math.floor(u);
  return c + smooth((u - c - .3) / .45);
}

function frame() {
  const now = performance.now(), dt = Math.min((now - last) / 1000, .05); last = now;
  const t = now / 1000;
  const y = lenis.scroll ?? scrollY;

  // past the pinned hero the canvas scrolls away with it, then sleeps
  const off = Math.max(0, y - A.jLen);
  if (off !== canvasOff) { canvasOff = off; renderer.domElement.style.transform = off ? `translate3d(0, ${-off}px, 0)` : ''; renderer.domElement.style.visibility = off > A.vh ? 'hidden' : ''; }
  if (off > A.vh) return;

  cur.S = lerp(cur.S, storyS(y), SNAP ? 1 : 1 - Math.pow(.0009, dt));
  const S = clamp(cur.S, 0, N);
  ui.setS(S);
  const k = Math.min(Math.floor(S), N), tt = k >= N ? 0 : S - k, k2 = Math.min(k + 1, N);
  const aspect = camera.aspect, iv = intro.v;
  mouse.sx = lerp(mouse.sx, mouse.x, .05); mouse.sy = lerp(mouse.sy, mouse.y, .05);

  /* ----- photo worlds + where the bottle stands ----- */
  const fa = fit(k, aspect, DEV), fb = fit(k2, aspect, DEV);
  const pa = place(fa, aspect), pb = place(fb, aspect);
  const bt = smooth((tt - .15) / .7);
  const bx = lerp(pa.x, pb.x, bt), by = lerp(pa.y, pb.y, bt), bs = lerp(pa.s, pb.s, bt);
  bgU.uTexA.value = TEX[k].t; bgU.uCovA.value.set(...fa.cov);
  bgU.uTexB.value = TEX[k2].t; bgU.uCovB.value.set(...fb.cov);
  bgU.uS.value = S; bgU.uTime.value = t;
  bgU.uEdge.value.set(EDGE[Math.min(k, EDGE.length - 1)]);
  const baseX = lerp(pa.bx, pb.bx, bt), baseY = lerp(pa.by, pb.by, bt);
  bgU.uCenter.value.set(baseX, baseY + lerp(fa.h, fb.h, bt) * .45);
  bgU.uShadow.value.set(baseX, baseY, .6 * bs / VISH, .6 * iv);

  /* ----- the bottle ----- */
  const rise = (1 - iv) * .35 * bs;
  bottle.root.position.set(bx, by - rise + Math.sin(t * .9) * .012 * bs, 0);
  bottle.root.scale.setScalar(bs * (.85 + .15 * iv));
  drag += dragV; dragV *= .94;
  bottle.pivot.rotation.set(-mouse.sy * .05 + .03, Math.sin(t * .35) * .35 + S * Math.PI * .5 + drag + (1 - iv) * 2.5 + mouse.sx * .25, 0);
  const u = bottle.uniforms;
  u.uA.value.set(WORLDS[k].liquid); u.uB.value.set(WORLDS[k2].liquid); u.uMix.value = tt;
  bottle.facetU.uTime.value = t;
  u.uTime.value = t; u.uLevel.value = .07 + 1.13 * intro.liq;

  /* ----- particles ----- */
  pU.uA.value = k; pU.uB.value = k2; pU.uMix.value = tt; pU.uTime.value = t;
  const H = VISH, W = H * aspect;
  pU.uBox.value.set(W * .62, H * .62, 2.2);
  pU.uAlpha.value = iv;

  fin.uniforms.uTime.value = t;
  composer.render();
}

/* ---------- the four cards: real renders of each world with its bottle ---------- */
function bakeCards() {
  const W = MOBILE ? 420 : 640, Hc = Math.round(W * 1.02), asp = W / Hc;
  const dev = { y0: 0, ax: .5, ay: .36, maxH: .5 };
  const urls = [];
  renderer.setPixelRatio(1); renderer.setSize(W, Hc, false);
  composer.setPixelRatio(1); composer.setSize(W, Hc);
  camera.aspect = asp; camera.updateProjectionMatrix();
  parts.visible = false; bgU.uDark.value = 0; bgU.uY0.value = 0; bgU.uAspect.value = asp;
  for (let i = 1; i <= N; i++) {
    const f = fit(i, asp, dev), p = place(f, asp);
    bgU.uTexA.value = TEX[i].t; bgU.uCovA.value.set(...f.cov); bgU.uS.value = i;
    bgU.uShadow.value.set(f.px, f.py, .62 * p.s / VISH, .6);
    bottle.root.position.set(p.x, p.y, 0); bottle.root.scale.setScalar(p.s);
    bottle.pivot.rotation.set(.03, .4, 0);
    const u = bottle.uniforms; u.uA.value.set(WORLDS[i].liquid); u.uB.value.set(WORLDS[i].liquid); u.uMix.value = 0; u.uLevel.value = 1.2;
    composer.render();
    urls.push(renderer.domElement.toDataURL('image/jpeg', .88));
  }
  parts.visible = true; bgU.uDark.value = 1;
  resize();
  return urls;
}

/* ---------- resize ---------- */
let rw = innerWidth;
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(PR); composer.setSize(innerWidth, innerHeight);
  fin.uniforms.uRes.value.set(innerWidth * PR, innerHeight * PR);
  bgU.uAspect.value = camera.aspect; bgU.uY0.value = DEV.y0; bgU.uSide.value = MOBILE ? 0 : 1;
  pU.uViewH.value = innerHeight * PR / (2 * TANH);
  measure();
}
addEventListener('resize', () => {
  if (MOBILE && Math.abs(innerWidth - rw) < 2) { measure(); return; }   // phone toolbar show/hide
  rw = innerWidth; resize();
});

/* ---------- boot ---------- */
resize();
const ready = (async () => {
  await loadTextures();
  renderer.compile(scene, camera);
  try { const urls = bakeCards(); cardCb && cardCb(urls); } catch (e) { console.warn('card bake skipped', e); }
  frame();
})();
ready.then(() => gsap.ticker.add(frame), e => console.error(e));
ui.runLoader(ready).then(() => {
  window.__roohReady = true;
  ui.loaderDone();
  lenis.start();
  measure();
  ScrollTrigger.refresh();
  const d = REDUCED || SNAP ? .01 : 1;
  gsap.to(intro, { v: 1, duration: 2.6 * d, ease: 'expo.out' });
  gsap.to(intro, { liq: 1, duration: 2.4 * d, delay: .5 * d, ease: 'power2.inOut' });
});
addEventListener('load', () => { measure(); ScrollTrigger.refresh(); });
