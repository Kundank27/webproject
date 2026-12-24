// The mandap visitors dress themselves: flowers, drape and hour of the day.
import * as THREE from 'three';
import { Bag, Flowers, Flames, Lights, V, C, TAU, rnd, box, cyl, lathe, archWall, archFace, archRing, chhatri, rangoli, stoneMaterial, goldMaterial, clothMaterial, shared } from './kit.js';

export const FLOWERS = {
  marigold: { name: 'Marigold', c: ['#ff9408', '#ffb81c', '#ff9408', '#ffc93c'], in: ['#fff6e4'], floor: ['#ff9408', '#ffc93c', '#fff0dc', '#c4122f'] },
  rose: { name: 'Red rose', c: ['#c4122f', '#c4122f', '#c4122f', '#fff0dc'], in: ['#fff6e4', '#fff6e4', '#c4122f'], floor: ['#a80f2b', '#e8a0a8', '#fff0dc', '#7a0d20'] },
  blush: { name: 'Blush rose', c: ['#f5a3b0', '#fff0dc', '#f5a3b0', '#f5a3b0'], in: ['#fff6e4', '#f5a3b0'], floor: ['#e88aa0', '#ffd6da', '#fff6ee', '#b8466a'] },
  jasmine: { name: 'White jasmine', c: ['#fff6e4', '#fff6e4', '#fff0dc', '#5a8a3a'], in: ['#fff6e4'], floor: ['#d9cba8', '#fff6e4', '#8aa06a', '#c9a24a'] },
};
export const DRAPES = { sindoor: ['Sindoor red', '#a80f2b'], ivory: ['Ivory', '#fff1dc'], rani: ['Rani pink', '#d01e6e'], leaf: ['Leaf green', '#1f6b45'] };
export const HOURS = {
  morning: { name: 'in the morning', top: '#6fb0e0', mid: '#cfe6ee', low: '#ffe9cc', sun: '#fff0d6', si: 3.1, hemi: ['#dcecf8', '#c79a72', 1.5], pos: [9, 15, 13], expo: 1.02, lamp: 0, glow: 0, fog: '#f0dcc4', lit: .6 },
  sunset: { name: 'at sunset', top: '#4d3a78', mid: '#e0708a', low: '#ffb35c', sun: '#ffc68a', si: 3, hemi: ['#f4c8c4', '#a06a4a', 1.25], pos: [-12, 7, 11], expo: 1.05, lamp: 34, glow: .4, fog: '#e88c70', lit: 9 },
  night: { name: 'at night', top: '#070a24', mid: '#1b1c50', low: '#4a2a62', sun: '#8fa4ff', si: .9, hemi: ['#5a62b0', '#40201c', .75], pos: [8, 14, 10], expo: 1.2, lamp: 85, glow: 1.5, fog: '#1d1840', lit: 9 },
};

function sheet(fn, S, R) {                      // cloth from a formula
  const pos = [], idx = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) pos.push(...fn(i / S, j / R));
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i; idx.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Built in small steps, with the shaders compiled in the background, so scrolling never stops for it
const breathe = () => new Promise((ok) => setTimeout(ok, 40));
export async function createMandap(canvas, pick) {
  const phone = innerWidth < 760;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = false; await breathe();
  r.toneMapping = THREE.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#fff', 26, 75);
  const cam = new THREE.PerspectiveCamera(36, 1, .1, 300);
  shared.uPx = shared.uPx || { value: 800 }; shared.uFogD.value = .002;
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), lamp = new THREE.PointLight('#ffa850', 0, 26, 1.7), fire = new THREE.PointLight('#ff7a2a', 0, 14, 1.8);
  lamp.position.set(0, 6.2, 1); fire.position.set(0, 2.6, .9); scene.add(hemi, sun, lamp, fire);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .06; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  shared.onFlowers = () => { r.shadowMap.needsUpdate = true; };

  { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 16, 12), new THREE.MeshBasicMaterial({ color: '#5a4440', side: THREE.BackSide })));
    for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(2, 6), 8, 6), new THREE.MeshBasicMaterial({ color: C(['#ffb45a', '#fff0d0', '#ff9a5a'][i % 3]).multiplyScalar(rnd(2, 5)) })); m.position.setFromSphericalCoords(40, rnd(.2, 2), rnd(TAU)); s.add(m); }
    const p = new THREE.PMREMGenerator(r); scene.environment = p.fromScene(s, .03).texture; p.dispose(); }

  await breathe();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: C('#fff') }, b: { value: C('#fff') }, c: { value: C('#fff') }, n: { value: 0 }, t: shared.uTime },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,c; uniform float n,t; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
      void main(){ vec3 q=normalize(d); float y=clamp(q.y*1.5,0.,1.); vec3 k=mix(c,b,smoothstep(0.,.32,y)); k=mix(k,a,smoothstep(.25,.95,y));
        vec2 g=vec2(atan(q.x,q.z)*60.,q.y*90.), f=fract(g)-.5; float s=h(floor(g)); k+=n*step(.965,s)*smoothstep(.16,.0,length(f))*smoothstep(.05,.4,q.y)*(.6+.4*sin(t*2.+s*90.));
        gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` })); scene.add(sky);

  const stone = stoneMaterial(), gold = goldMaterial(), cloth = clothMaterial();
  /* the courtyard that never changes */
  { const st = new Bag(), go = new Bag(), S = '#eec6a4', S2 = '#f8dcc0';
    for (let i = -5; i <= 5; i++) { st.add(archWall(6, 10, 4.1, 4, 7.6, 1.2, 9, 0), S, new THREE.Matrix4().makeTranslation(i * 6, 0, -17)); st.at(lathe([[.4, 0], [.4, .5], [.22, .8], [.2, 4], [.4, 4.6]], 8), S2, i * 6 + 3, 0, -16.1); }
    st.at(box(68, .4, 3), S2, 0, 10, -16.8); st.at(box(68, 1, .5), S, 0, 10.4, -16); st.at(box(68, 14, 1), '#d9a684', 0, 0, -23);
    for (const x of [-21, -9, 9, 21]) chhatri(st, go, x, 10.4, -17.2, 1.9, 4); chhatri(st, go, 0, 10.4, -17.4, 3, 5.4);
    const g = new THREE.Group(); g.add(st.mesh(stone), go.mesh(gold)); scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(90, 48).rotateX(-Math.PI / 2), stone.clone()); fl.material = new THREE.MeshStandardMaterial({ color: '#d8a683', roughness: .9, envMapIntensity: .2 }); fl.receiveShadow = true; scene.add(fl);
  }

  await breathe();
  let made; const dispose = (g) => g.traverse((o) => { o.geometry?.dispose(); });
  function build() {
    const F = FLOWERS[pick.flower], D = DRAPES[pick.drape][1], P = F.c, W = F.in, g = new THREE.Group();
    const st = new Bag(), go = new Bag(), cl = new Bag(), fl = new Flowers(), fm = new Flames(), li = new Lights(0), em = new Lights(1);
    const Q = 3.7, H = 7.4, y0 = 1;
    // platform
    st.at(cyl(7.2, 7.4, .5, 64), '#f3d9bd', 0, 0, 0); st.at(cyl(6.3, 6.4, .5, 64), '#fae8d2', 0, .5, 0);
    for (const [R, y] of [[7.25, .5], [6.32, 1]]) go.at(new THREE.TorusGeometry(R, .05, 6, 90).rotateX(Math.PI / 2), '#ffc65c', 0, y, 0);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(6.2, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rangoli(F.floor, '#fbeedd'), roughness: .85, envMapIntensity: .2 })); floor.position.y = 1.012; floor.receiveShadow = true; g.add(floor);
    for (let i = 0; i < 120; i++) { const a = i / 120 * TAU; if (Math.abs(Math.sin(a) - 1) < .06) continue; fl.add(Math.cos(a) * 6.82, .66, Math.sin(a) * 6.82, .19, P[i % 4]); }
    for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU; fm.add(Math.cos(a) * 7.05, .62, Math.sin(a) * 7.05, .2); }
    // pillars wrapped in flowers, fuller at the foot and the head
    for (const [x, z] of [[-Q, Q], [Q, Q], [Q, -Q], [-Q, -Q]]) {
      go.at(lathe([[.001, 0], [.62, 0], [.62, .22], [.46, .34], [.3, .6], [.2, .7], [.2, H - .4], [.5, H]], 20), '#ffbe52', x, y0, z);
      for (let i = 0; i < 150; i++) { const t = i / 150, y = .55 + t * (H - .7), R = .3 + .42 * Math.pow(1 - t, 5) + .55 * Math.pow(t, 9); fl.add(x + Math.cos(i * 2.4) * R, y0 + y, z + Math.sin(i * 2.4) * R, .2, P[i % P.length]); }
      for (let i = 0; i < 46; i++) { const a = rnd(TAU), R = Math.sqrt(rnd()) * .95; fl.add(x + Math.cos(a) * R, y0 + .15 + (1 - R) * .55, z + Math.sin(a) * R, .22, i % 6 ? P[i % P.length] : '#4a7a34'); }
    }
    for (const x of [-Q, Q]) for (const z of [-Q, Q]) for (let i = 0; i < 70; i++) { const a = rnd(TAU), b = Math.acos(rnd(-1, 1)), R = .74; fl.add(x + Math.sin(b) * Math.cos(a) * R, y0 + H + .05 + Math.cos(b) * R * .85, z + Math.sin(b) * Math.sin(a) * R, rnd(.2, .28), i % 12 ? P[i % P.length] : '#4a7a34'); }
    // the crown: a thick bed of flowers along all four beams
    const B = [[-Q, Q, Q, Q], [Q, Q, Q, -Q], [Q, -Q, -Q, -Q], [-Q, -Q, -Q, Q]];
    B.forEach(([x, z, x2, z2], s) => {
      for (let i = 0; i < 175; i++) { const t = rnd(), bulge = .32 + .3 * Math.sin(t * Math.PI), a = rnd(TAU), out = Math.cos(a) * bulge, up = Math.sin(a) * bulge * 1.05; const nx = Math.sign(z2 - z) * -1 * (x === x2 ? Math.sign(x) * Math.sign(z2 - z) * -1 : 0), nz = x === x2 ? 0 : Math.sign(z);
        fl.add(x + (x2 - x) * t + nx * out, y0 + H + .25 + up, z + (z2 - z) * t + nz * out, rnd(.19, .27), i % 11 === 0 ? '#4a7a34' : P[Math.floor(rnd(P.length))]); }
      // hanging strands, longer near the pillars so they frame the couple
      const n = 15; for (let i = 1; i < n; i++) { const t = i / n, k = Math.pow(Math.abs(t - .5) * 2, 2); fl.strand(x + (x2 - x) * t, y0 + H - .1, z + (z2 - z) * t, s === 0 ? .7 + k * 2 : .9 + k * 2.6, i % 2 ? W : P, .125, .24); }
      fl.swag(V(x, y0 + H + .1, z), V(x2, y0 + H + .1, z2), .85, P, .2, .3);
    });
    // cloth ceiling gathered to the middle, and tied side drapes
    for (let k = 0; k < 4; k++) { const a0 = k * Math.PI / 2 + Math.PI / 4; cl.at(sheet((u, v) => { const a = (u - .5) * Math.PI / 2, R = Q * 1.02 / Math.cos(a) * (1 - v * .97); return [Math.sin(a) * R, -Math.sin(v * Math.PI) * .75 + v * .5 + Math.sin(u * 40) * .05 * v, Math.cos(a) * R]; }, 40, 12), D, 0, y0 + H + .18, 0, a0 - Math.PI / 4); }
    const drape = (x, z, ry, side, w) => cl.at(sheet((u, v) => { const tie = Math.exp(-Math.pow((v - .56) * 4.4, 2)), low = v > .56 ? (v - .56) * .5 : 0, sq = 1 - .8 * tie - low * .5; return [side * (u * w * sq), (H - .1) * (1 - v) + .02, Math.sin(u * 30 + v * 2) * .11 * (1 - tie * .6)]; }, 44, 26), D, x, y0, z, ry);
    drape(-Q + .1, Q - .12, 0, 1, 2.1); drape(Q - .1, Q - .12, 0, -1, 2.1); drape(-Q, -Q, 0, 1, 3.4); drape(Q, -Q, 0, -1, 3.4);
    for (const s of [-1, 1]) { drape(s * (Q - .1), Q - .3, Math.PI / 2, 1, 1.9); for (let i = 0; i < 12; i++) fl.add(s * (Q - .42) + rnd(-.16, .16), y0 + 3.2 + rnd(-.16, .16), Q + .05, .16, P[i % P.length]); }
    // chandelier of diyas over the fire
    for (const [R, y] of [[1.05, 5.6], [.6, 6.1]]) { go.at(new THREE.TorusGeometry(R, .045, 6, 40).rotateX(Math.PI / 2), '#ffc65c', 0, y0 + y, .2); const n = Math.round(R * 11); for (let i = 0; i < n; i++) { const a = i / n * TAU; fm.add(Math.cos(a) * R, y0 + y + .06, .2 + Math.sin(a) * R, .2); fl.strand(Math.cos(a) * R, y0 + y - .1, .2 + Math.sin(a) * R, .55, W, .085, .16); } }
    // two seats, the fire, brass pots
    for (const x of [-1.15, 1.15]) { go.at(box(1.7, .3, 1.3), '#ffc65c', x, y0, -1.5); cl.at(box(1.56, .28, 1.16), D, x, y0 + .3, -1.5); cl.at(archFace(1.5, 1.2, 2.15), D, x, y0 + .5, -2.12); go.at(archRing(1.6, 1.2, 2.25, .06, 7), '#ffc65c', x, y0 + .48, -2.12); }
    [[1.7, .22], [1.35, .22], [1, .26]].forEach(([w, h], i) => st.at(box(w, h, w), ['#c4693f', '#e08a4a', '#c4693f'][i], 0, y0 + i * .22, .9));
    for (const [x, z, s, y] of [[0, .9, 1.1, 1.75], [-.2, 1, .7, 1.7], [.22, .84, .8, 1.7]]) fm.add(x, y, z, s);
    for (let i = 0; i < 26; i++) em.add(rnd(-.3, .3), 1.9, .9 + rnd(-.3, .3), rnd(.04, .1), i % 3 ? '#ff7a1e' : '#ffc24a');
    const pot = [[.001, 0], [.3, 0], [.62, .25], [.72, .6], [.55, .95], [.3, 1.08], [.42, 1.25], [.38, 1.3], [.001, 1.28]];
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = .62 - k * .12; go.at(lathe(pot.map(([a, b]) => [a * q, b * q]), 20), k % 2 ? '#ffd27a' : '#f2a63a', s * 4.95, y0 + [0, .74, 1.32][k], 2.6); if (k === 2) for (let i = 0; i < 9; i++) fl.add(s * 4.95 + rnd(-.2, .2), y0 + 1.95 + rnd(.2), 2.6 + rnd(-.2, .2), .17, P[i % P.length]); }
    // the aisle: urlis full of flowers, a petal edge and floating diyas
    cl.at(box(2.6, .03, 14), D, 0, 0, 14.3);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const z = 8.8 + i * 2; go.at(lathe([[.001, 0], [.3, 0], [.62, .22], [.7, .36], [.6, .32], [.001, .28]], 24), '#f2a63a', s * 2.15, 0, z);
      for (let k = 0; k < 15; k++) { const a = k * 2.4, R = Math.sqrt(k / 15) * .5; fl.add(s * 2.15 + Math.cos(a) * R, .4 + (.5 - R) * .2, z + Math.sin(a) * R, .15, P[k % P.length]); } fm.add(s * 2.15, .62, z, .24);
    }
    for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1; fl.add(s * (1.42 + rnd(.22)), .08, 7.6 + rnd(13.5), .1, P[i % P.length]); }
    // fairy lights from the crown to the arcade
    for (let k = 0; k < 9; k++) { const a = -Math.PI * (k + .5) / 9; const e = V(Math.cos(a) * 24, 11, -16); for (let i = 1; i < 34; i++) { const t = i / 34; li.add(e.x * t, 9 + 2 * t - 4 * t * (1 - t) * 2, e.z * t, .34, '#ffcf8a'); } }
    g.add(st.mesh(stone), go.mesh(gold), cl.mesh(cloth), fl.build(), fm.build(), li.build(), em.build());
    if (made) { scene.remove(made); dispose(made); } made = g; scene.add(g); r.shadowMap.needsUpdate = true;
  }

  const now = {}, goal = {}; const setHour = (snap) => {
    const h = HOURS[pick.hour]; Object.assign(goal, { top: C(h.top), mid: C(h.mid), low: C(h.low), sun: C(h.sun), h0: C(h.hemi[0]), h1: C(h.hemi[1]), fog: C(h.fog), si: h.si, hi: h.hemi[2], expo: h.expo, lamp: h.lamp, glow: h.glow, n: pick.hour === 'night' ? 1 : 0 });
    if (snap) for (const k in goal) now[k] = goal[k].isColor ? goal[k].clone() : goal[k];
    sun.position.set(...h.pos); r.shadowMap.needsUpdate = true;
  };
  const built = JSON.stringify(pick); build(); setHour(true); shared.uLit.value = 9; await breathe();

  let on = false, ang = -.32, tang = -.32, drag = 0, W = 0; const t0 = performance.now(); let lt = t0, intro = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.6); if (!w || (phone && w === W)) return; W = w; r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; if (w > 900 && innerWidth > innerHeight) cam.setViewOffset(w, h, -w * .135, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); shared.uPx.value = h * d * 1.4; };
  new ResizeObserver(size).observe(canvas); size();
  let px = 0; canvas.addEventListener('pointerdown', (e) => { drag = 1; px = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; tang = Math.max(-1.15, Math.min(1.15, tang - (e.clientX - px) * .005)); px = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = 0; });
  await r.compileAsync(scene, cam);
  if (built !== JSON.stringify(pick)) { build(); setHour(true); }
  const frame = (t) => {
    if (!on) return; const dt = Math.min(.05, (t - lt) / 1000); lt = t; shared.uTime.value = (t - t0) / 1000;
    const k = 1 - Math.exp(-dt * 3); for (const q in goal) goal[q].isColor ? now[q].lerp(goal[q], k) : now[q] += (goal[q] - now[q]) * k;
    sky.material.uniforms.a.value.copy(now.top); sky.material.uniforms.b.value.copy(now.mid); sky.material.uniforms.c.value.copy(now.low); sky.material.uniforms.n.value = now.n;
    scene.fog.color.copy(now.fog); sun.color.copy(now.sun); sun.intensity = now.si; hemi.color.copy(now.h0); hemi.groundColor.copy(now.h1); hemi.intensity = now.hi; r.toneMappingExposure = now.expo;
    const fl = .92 + .08 * Math.sin(t * .011) * Math.sin(t * .0067); lamp.intensity = now.lamp * fl; fire.intensity = (7 + now.lamp * .16) * fl; shared.uGlow.value = now.glow;
    if (!drag) tang += Math.sin(t * .00022) * .0006; ang += (tang - ang) * (1 - Math.exp(-dt * 6)); intro += (1 - intro) * (1 - Math.exp(-dt * 1.4));
    const a = cam.aspect, dist = (a < 1 ? 17.5 / Math.max(.52, a) * .86 : 21.5) + (1 - intro) * 9; cam.position.set(Math.sin(ang) * dist, 3.9 + (1 - intro) * 2.5, Math.cos(ang) * dist); cam.lookAt(0, a < 1 ? 4.6 : 4.8, 0);
    r.render(scene, cam); requestAnimationFrame(frame);
  };
  return {
    pick, rebuild: build, hour: () => setHour(false),
    run(v) { if (v === on) return; on = v; if (v) { lt = performance.now(); requestAnimationFrame(frame); } },
  };
}
