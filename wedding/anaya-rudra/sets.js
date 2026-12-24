// The five floating courtyards. Each returns a group centred on 0,0,0 facing +z.
import * as THREE from "three";
import { Bag, Flowers, Lights, V, C, TAU, rnd, box, cyl, lathe, dome, finial, archWall, archRing, rangoli, rays, stoneMaterial, goldMaterial, clothMaterial, shared } from "./kit.js";

const MARI = ["#ff9408", "#ffb81c", "#ff9408", "#f26a0a"];
const WHITE = ["#fff6e4", "#fff6e4", "#ffe6ee"];
let mats;
const M = () => mats || (mats = { stone: stoneMaterial(), gold: goldMaterial(), cloth: clothMaterial() });

function stage(stone, gold, fl, flames, o, r, cols, col = "#f0dcc2", floor, g) {
  const f = new THREE.Mesh(new THREE.CircleGeometry(r - .1, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rangoli(floor, col), roughness: .8, envMapIntensity: .2 })); f.position.y = .815; f.receiveShadow = true; g.add(f);
  stone.at(cyl(r + 1, r + 1.1, 1, 48), col, 0, -.6, 0); stone.at(cyl(r, r, .4, 48), col, 0, .4, 0);
  gold.at(new THREE.TorusGeometry(r + 1, .07, 6, 72).rotateX(Math.PI / 2), "#ffc65c", 0, .4, 0);
  gold.at(new THREE.TorusGeometry(r, .06, 6, 72).rotateX(Math.PI / 2), "#ffc65c", 0, .8, 0);
  const n = Math.round(r * 13);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; fl.add(Math.cos(a) * (r + .5), .52, Math.sin(a) * (r + .5), .25, cols[i % cols.length]); }
  for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * TAU; flames.add(o.x + Math.cos(a) * (r + .75), .62, o.z + Math.sin(a) * (r + .75), .3); }
}
function cloth(bag, p, q, sag, drop, color, seg = 18) {        // swag of fabric between two points
  const pos = [], idx = [], rows = 5;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
    const t = i / seg, s = j / rows, k = 4 * t * (1 - t);
    pos.push(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t - k * (sag * .35 + s * drop) - s * .18, p.z + (q.z - p.z) * t + Math.sin(s * Math.PI * 2.5) * .13 * k + s * k * .25);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i; idx.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  bag.add(g, color);
}
function curtain(bag, x, z, h, w, color, ry = 0, tie = .45) {      // gathered hanging curtain
  const pos = [], idx = [], S = 26, R = 14;
  for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) {
    const v = j / R, u = i / S - .5, sq = 1 - .62 * Math.exp(-Math.pow((v - tie) * 4.2, 2));
    pos.push(u * w * sq, h * (1 - v), Math.sin(u * 44) * .13 * sq);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i; idx.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  bag.at(g, color, x, 0, z, ry);
}
const pot = (s) => lathe([[.001, 0], [.3, 0], [.62, .25], [.72, .6], [.55, .95], [.3, 1.08], [.42, 1.25], [.38, 1.3], [.001, 1.28]].map(([a, b]) => [a * s, b * s]), 20);
function leaf(L, W, bend) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, u = p.getX(i) * 2, w = W * Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), .8); p.setXYZ(i, u * w, t * L * (1 - bend * t * .3), t * t * L * bend + Math.abs(u) * w * .35); }
  g.computeVertexNormals(); return g;
}
// leaf colour: pale midrib and veins, darker base
const leafC = (a, b) => { const A = C(a), B = C(b), R = C("#cfe08a"), o = C("#fff"); return (x, y) => { const v = Math.exp(-Math.pow(x * 30, 2)) * .7 + .16 * Math.pow(Math.abs(Math.sin(y * 9 - Math.abs(x) * 12)), 8); return o.copy(A).lerp(B, Math.min(1, y / 4.5)).lerp(R, v); }; };
function finish(g, stone, gold, clothB, fl, ...lights) {
  if (stone.list.length) g.add(stone.mesh(M().stone)); if (gold.list.length) g.add(gold.mesh(M().gold));
  if (clothB.list.length) g.add(clothB.mesh(M().cloth)); if (fl.a.length) g.add(fl.build());
  lights.forEach((l) => l.a.length && g.add(l.build()));
  return g;
}
const start = () => ({ g: new THREE.Group(), stone: new Bag(), gold: new Bag(), cl: new Bag(), fl: new Flowers(), li: new Lights(0) });

/* HALDI: brass urli under a parasol of marigold strings */
function haldi(flames, o) {
  const { g, stone, gold, cl, fl, li } = start();
  stage(stone, gold, fl, flames, o, 6, MARI, "#fbe6c0", ["#f28a0c", "#ffc928", "#fff3d6", "#c4381a"], g);
  gold.at(lathe([[.001, 0], [1.1, 0], [1.2, .25], [.8, .45], [1.6, .7], [2.7, 1.25], [3.1, 1.9], [3.3, 1.95], [3.3, 2.08], [2.95, 2.05], [2.5, 1.55], [.001, 1.5]], 56), "#ffb63f", 0, .8, 0);
  cl.at(new THREE.CircleGeometry(2.92, 48).rotateX(-Math.PI / 2), "#ffbf12", 0, 2.7, 0);
  for (let i = 0; i < 90; i++) { const r = Math.sqrt(rnd()) * 2.8, a = rnd(TAU); fl.add(Math.cos(a) * r, 2.78, Math.sin(a) * r, rnd(.16, .34), ["#ff9408", "#ffcf2e", "#fff3d8", "#f26a0a"][i % 4]); }
  const N = 20;
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, x = Math.cos(a) * 7, z = Math.sin(a) * 7;
    fl.swag(V(0, 13.5, 0), V(x, 9.6, z), .7, i % 2 ? MARI : ["#ffb81c", "#ffd34d"], .25, .42);
    fl.strand(x, 9.4, z, z > 4.6 ? 1.6 : 3.4 + (i % 3) * 1.1, i % 2 ? MARI : ["#ffd34d", "#fff3d8", "#ffb81c"], .25, .42);
    const b = (i + 1) / N * TAU; fl.swag(V(x, 9.6, z), V(Math.cos(b) * 7, 9.6, Math.sin(b) * 7), .45, MARI, .27, .42);
  }
  gold.at(finial(1.6), "#ffc65c", 0, 13.4, 0);
  for (const s of [-1, 1]) {                                        // banana plants and brass pots
    for (const [px, pz, k] of [[7.9, -1.2, 1], [9.4, -4.5, 1.25]]) {
      gold.at(pot(1.15 * k), "#f2a63a", s * px, 0, pz); stone.at(cyl(1.5 * k, 1.6 * k, .8, 20), "#fbe6c0", s * px, -.8, pz);
      for (let i = 0; i < 9; i++) cl.at(leaf(rnd(3.6, 5.6) * k, .55 * k, rnd(.25, .6)), i % 2 ? leafC("#1c5a24", "#5fa83a") : leafC("#2f7a2c", "#86c04a"), s * px, 1.1 * k, pz, i / 9 * TAU + rnd(.4));
    }
  }
  for (let i = 0; i < 170; i++) li.add(rnd(-13, 13), rnd(1, 13), rnd(-9, 9), rnd(.1, .32), "#ffb72e");
  g.add(rays("#ffcf7a"));
  return finish(g, stone, gold, cl, fl, li);
}

/* MEHENDI: a henna pattern that draws itself, umbrellas, jasmine */
function hennaTexture() {
  const S = 1024, c = document.createElement("canvas"); c.width = c.height = S;
  const x = c.getContext("2d"); x.translate(S / 2, S / 2); x.strokeStyle = "#7a2310"; x.fillStyle = "#7a2310"; x.lineCap = "round";
  const ring = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
  const rep = (n, f, off = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i + off) / n * TAU); f(i); x.restore(); } };
  const petal = (r0, r1, w, lw, fill) => { x.lineWidth = lw; x.beginPath(); x.moveTo(0, -r0); x.bezierCurveTo(w, -r0 - (r1 - r0) * .35, w * .8, -r0 - (r1 - r0) * .75, 0, -r1); x.bezierCurveTo(-w * .8, -r0 - (r1 - r0) * .75, -w, -r0 - (r1 - r0) * .35, 0, -r0); fill ? x.fill() : x.stroke(); };
  const dot = (r, s) => { x.beginPath(); x.arc(0, -r, s, 0, TAU); x.fill(); };
  dot(0, 13); rep(8, () => petal(20, 66, 17, 4)); rep(8, () => petal(28, 52, 7, 2, 1)); ring(74, 4); ring(82, 2);
  rep(16, () => { petal(86, 142, 17, 4); petal(94, 124, 7, 2, 1); dot(150, 4); }); rep(16, () => dot(138, 4), .5); ring(162, 5); ring(171, 2);
  rep(40, () => dot(180, 4)); ring(190, 3);
  rep(12, () => {                                                    // paisley
    x.lineWidth = 5; x.beginPath(); x.moveTo(-6, -200); x.bezierCurveTo(-52, -232, -40, -300, 8, -304); x.bezierCurveTo(40, -302, 40, -268, 16, -270); x.bezierCurveTo(26, -254, 30, -222, -6, -200); x.stroke();
    x.lineWidth = 2.5; x.beginPath(); x.moveTo(-5, -212); x.bezierCurveTo(-36, -236, -28, -284, 2, -290); x.stroke();
    for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(-8 + k * 3, -226 - k * 14, 5 - k * .6, 0, TAU); x.fill(); }
  });
  rep(12, () => { petal(204, 262, 13, 3); petal(212, 246, 5, 2, 1); dot(274, 4); dot(286, 3); }, .5);
  ring(316, 5); ring(326, 2); rep(64, () => dot(336, 4)); ring(347, 3);
  rep(32, () => { x.lineWidth = 4; x.beginPath(); x.arc(0, -352, 32, Math.PI, 0); x.stroke(); x.lineWidth = 2; for (const r of [24, 16]) { x.beginPath(); x.arc(0, -352, r, Math.PI, 0); x.stroke(); } dot(394, 4); });
  ring(404, 5); ring(414, 2);
  rep(24, () => { petal(418, 478, 25, 4); petal(426, 462, 11, 2.5); petal(430, 450, 4, 1, 1); dot(488, 4); }); rep(24, () => { x.lineWidth = 3; x.beginPath(); x.moveTo(0, -418); x.lineTo(0, -448); x.stroke(); dot(456, 5); }, .5);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function mehendi(flames, o) {
  const { g, stone, gold, cl, fl, li } = start(); const GREEN = ["#fff8ea", "#fff8ea", "#8cbf5a"];
  stage(stone, gold, fl, flames, o, 6, ["#fff3dd", "#ff6f9c", "#fff3dd", "#8cbf5a"], "#f3e6cf", ["#2f7a3b", "#ff6f9c", "#fff3dd", "#f2b705"], g);
  const R = 4.7, cy = 6.7, u = { uDraw: { value: 0 }, tMap: { value: hennaTexture() }, uTime: shared.uTime };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide,
    vertexShader: "varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 vU; uniform float uDraw,uTime; uniform sampler2D tMap;
      void main(){ vec2 p=vU*2.-1.; float r=length(p),a=fract(atan(p.x,p.y)/6.28318*8.+.5);
        float k=r*.86+abs(a-.5)*.28; float ink=texture2D(tMap,vU).a*smoothstep(k-.02,k,uDraw*1.04);
        float edge=smoothstep(.035,.0,abs(k-uDraw*1.04))*step(.01,uDraw)*step(uDraw,.99)*texture2D(tMap,vU).a;
        vec3 base=mix(vec3(.95,.74,.48),vec3(.88,.55,.28),r*r); vec3 c=mix(base,vec3(.36,.07,.03),ink)+edge*vec3(1.,.5,.1)*2.;
        gl_FragColor=vec4(c*.95,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  disc.position.set(0, cy, 0); g.add(disc);
  for (const [r, w] of [[R + .1, .2], [R + .62, .07]]) gold.at(new THREE.TorusGeometry(r, w, 8, 90), "#ffc65c", 0, cy, 0);
  for (let i = 0; i < 110; i++) { const a = i / 110 * TAU, w = i % 3 === 0; fl.add(Math.cos(a) * (R + .42 + rnd(-.1, .1)), cy + Math.sin(a) * (R + .42 + rnd(-.1, .1)), w ? .05 : .2, w ? .4 : rnd(.18, .34), w ? "#7fb24c" : ["#fff8ea", "#ff6f9c", "#ffc2cf"][i % 3 === 1 ? 0 : i % 2 + 1]); }
  for (const s of [-1, 1]) { gold.at(cyl(.14, .22, 6, 10), "#ffc65c", s * 5.35, .8, 0); gold.at(finial(1), "#ffc65c", s * 5.35, 6.8, 0); }
  const pal = [["#e8356d", "#ffd23f"], ["#0f9d8a", "#ffe9c7"], ["#ff7a1a", "#fff1d6"], ["#7b2d8b", "#ffb3c8"], ["#f2b705", "#d81e5b"]];
  [[-9, 11.5, -3, 1.9], [9.2, 11, -3.5, 2], [-5.8, 14.6, -5, 1.7], [6, 14.8, -5, 1.75], [0, 15.8, -6, 2], [-12.5, 8.6, -6, 1.7], [12.6, 8.3, -6, 1.7]].forEach(([x, y, z, r], i) => {
    const [a, b] = pal[i % 5];                                       // Rajasthani umbrellas
    for (let k = 0; k < 16; k++) {
      const pts = [[.001, .62], [.35, .56], [.72, .32], [1, 0], [1.02, -.16]].map(([p, q]) => new THREE.Vector2(p * r, q * r));
      cl.at(new THREE.LatheGeometry(pts, 2, k / 16 * TAU, TAU / 16), k % 2 ? a : b, x, y, z);
      const t = k / 16 * TAU; li.add(x + Math.sin(t) * r, y - .22 * r, z + Math.cos(t) * r, .22, "#ffd68a");
    }
    gold.at(cyl(.05, .05, 2.4, 6), "#ffc65c", x, y - 1.5, z); gold.at(finial(.5), "#ffc65c", x, y + .6 * r, z);
  });
  for (let i = 0; i < 26; i++) { const x = -14 + i * 1.12; if (Math.abs(x) > 5.8) fl.strand(x, 15.5, -7.5 + Math.sin(i * 2) * .8, rnd(5, 11), GREEN, .2, .42); }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
    const px = s * (8 + j * 1.8), pz = -1 - j * 2; stone.at(cyl(1.2, 1.3, 1, 20), "#f3e6cf", px, -.8, pz); stone.at(pot(1), "#c96a3f", px, .1, pz);
    for (let i = 0; i < 11; i++) cl.at(leaf(rnd(2.4, 4.6), .42, rnd(.3, .8)), i % 2 ? leafC("#174f2a", "#4d9a45") : leafC("#2a6e33", "#84bb58"), px, 1.1, pz, i / 11 * TAU + rnd(.5));
  }
  [["#e8356d", -2.6], ["#ffd23f", -.9], ["#0f9d8a", .9], ["#ff7a1a", 2.6]].forEach(([c, x]) => cl.at(new THREE.SphereGeometry(.85, 20, 12).scale(1, .5, .8), c, x, 1.15, 3.2));
  g.add(rays("#f4ffc0", 5));
  finish(g, stone, gold, cl, fl, li);
  g.userData.tick = (p) => { u.uDraw.value = p; }; return g;
}

/* SANGEET: hall of mirrors */
function sangeet(flames, o) {
  const { g, stone, gold, cl, fl } = start(); const li = new Lights(2), fairy = new Lights(0);
  stage(stone, gold, fl, flames, o, 6.4, ["#ff3d8b", "#ffb81c", "#b14cff"], "#e2c4ea", ["#8a1a78", "#ff3d8b", "#ffb81c", "#4a1f9e"], g);
  // mirror globe
  const ball = new THREE.Group(); ball.position.y = 10.6; const R = 2.5, tiles = [];
  for (let i = 1; i < 19; i++) { const ph = i / 19 * Math.PI, n = Math.round(Math.sin(ph) * 38); for (let k = 0; k < n; k++) tiles.push([ph, k / n * TAU]); }
  const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(.37, .37, .06), new THREE.MeshStandardMaterial({ metalness: .9, roughness: .12, envMapIntensity: 3.4, color: "#ffffff", emissive: "#c04a90", emissiveIntensity: .3 }), tiles.length), d = new THREE.Object3D();
  tiles.forEach(([p, t], i) => { d.position.setFromSphericalCoords(R, p, t); d.lookAt(0, 0, 0); d.updateMatrix(); tm.setMatrixAt(i, d.matrix); tm.setColorAt(i, C(["#ffffff", "#ffd9a0", "#ff9ccb", "#c9b0ff"][Math.floor(rnd(4))]).multiplyScalar(rnd(.5, 1.5))); });
  ball.add(tm, new THREE.Mesh(new THREE.SphereGeometry(R - .06, 24, 16), new THREE.MeshStandardMaterial({ color: "#3a1040", metalness: .8, roughness: .4 }))); g.add(ball);
  gold.at(cyl(.07, .07, 9, 8), "#ffc65c", 0, 13, 0); gold.at(lathe([[.001, .9], [.5, .8], [.9, .3], [1, 0]], 20), "#ffc65c", 0, 12.8, 0);
  // strings of small round mirrors (shisha) in gold rims, each string on its own gold thread
  const mir = [];
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU, r = 8.6 + (i % 3) * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 1; if (z > 4.5) continue;
    const top = 16.4 - (i % 2) * .6, n = 4 + (i % 3), low = top - 1.2 - (n - 1) * 1.05;
    for (let k = 0; k < n; k++) mir.push([x, top - 1.2 - k * 1.05, z]);
    gold.at(cyl(.016, .016, top - low + .25, 4), "#ffd890", x, low - .25, z);
  }
  const mm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .26, .03, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f6f4ff", metalness: 1, roughness: .05, envMapIntensity: 3.4, emissive: "#ff8ac4", emissiveIntensity: .26 }), mir.length);
  const rim = new THREE.InstancedMesh(new THREE.TorusGeometry(.28, .035, 6, 28), new THREE.MeshStandardMaterial({ color: "#ffc65c", metalness: .95, roughness: .3, envMapIntensity: 1.5, emissive: "#6b3506", emissiveIntensity: .3 }), mir.length);
  mir.forEach(([x, y, z], i) => { li.add(x, y, z, .8, ["#ff7ac0", "#ffd27a", "#9fd0ff", "#ffffff"][i % 4]); });
  g.add(mm, rim);
  // dhols and stage arch
  gold.add(archRing(10.4, 5.6, 11.2, .22, 11), "#ffc65c", new THREE.Matrix4().makeTranslation(0, .4, -5.4));
  for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60; fairy.add(Math.cos(a) * 5.4, 6 + Math.sin(a) * 5.6, -5, .34, "#ffd08a"); }
  for (const s of [-1, 1]) {
    const T = new THREE.Matrix4().compose(V(s * 2.3, 2.1, .6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * .45, Math.PI / 2 + s * .12)), V(1, 1, 1));
    cl.add(lathe([[1, -1.7], [1.18, -1], [1.28, 0], [1.18, 1], [1, 1.7]], 28), s > 0 ? "#c4144f" : "#5a1f9e", T);
    for (const e of [-1, 1]) { cl.add(cyl(.98, .98, .08, 28, 0, e * 1.72 - .04), "#fff0d8", T); gold.add(new THREE.TorusGeometry(1.03, .09, 8, 36).rotateX(Math.PI / 2).translate(0, e * 1.68, 0), "#ffc65c", T); }
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, b = a + TAU / 28; const c = new THREE.CatmullRomCurve3([V(Math.cos(a) * 1.04, -1.65, Math.sin(a) * 1.04), V(Math.cos((a + b) / 2) * 1.32, 0, Math.sin((a + b) / 2) * 1.32), V(Math.cos(b) * 1.04, 1.65, Math.sin(b) * 1.04)]); gold.add(new THREE.TubeGeometry(c, 8, .035, 4), "#ffe0a0", T); }
    curtain(cl, s * 7.3, -5, 12.6, 3.4, "#7a1466"); curtain(cl, s * 9.6, -5.6, 12.6, 3, "#c2256f");
  }
  // sweeping light beams
  const beams = []; const bg = new THREE.ConeGeometry(1.5, 17, 24, 1, true).translate(0, -8.5, 0);
  ["#ff2e88", "#ffb52e", "#7a5cff", "#22c7ff", "#ff5a3c"].forEach((c, i) => {
    const b = new THREE.Mesh(bg, new THREE.ShaderMaterial({
      uniforms: { c: { value: C(c) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: "varying float h; varying vec3 n,v; void main(){ h=-position.y/17.; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }",
      fragmentShader: "uniform vec3 c; varying float h; varying vec3 n,v; void main(){ float f=pow(abs(dot(normalize(n),v)),1.6); gl_FragColor=vec4(c*f*(1.-h)*.42,1.);\n#include <colorspace_fragment>\n}",
    })); b.position.set((i - 2) * 4, 16.5, -3); beams.push(b); g.add(b);
  });
  finish(g, stone, gold, cl, fl, li, fairy);
  g.userData.tick = (p, t) => {
    ball.rotation.y = t * .35; beams.forEach((b, i) => { b.rotation.z = Math.sin(t * .5 + i * 1.3) * .42; b.rotation.x = Math.cos(t * .37 + i) * .22; });
    mir.forEach(([x, y, z], i) => { d.position.set(x, y, z); d.rotation.set(0, t * (.5 + (i % 5) * .12) + i, 0); d.updateMatrix(); mm.setMatrixAt(i, d.matrix); rim.setMatrixAt(i, d.matrix); }); mm.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = true;
  }; return g;
}

/* PHERAS: the mandap and the fire */
function pheras(flames, o) {
  const { g, stone, gold, cl, fl, li } = start(); const em = new Lights(1); const RED = ["#c4122f", "#fff0dc", "#c4122f", "#ff9408"];
  stage(stone, gold, fl, flames, o, 7, RED, "#f0d2b4", ["#a80f2b", "#ff9408", "#fff0dc", "#d8412f"], g);
  const S = 4.5, H = 8.4, P = [[-S, S - .6], [S, S - .6], [S, -S], [-S, -S]];
  for (const [x, z] of P) {
    gold.at(lathe([[.001, 0], [.62, 0], [.62, .3], [.4, .5], [.52, .9], [.3, 1.2], [.26, 2.2], [.36, 2.35], [.26, 2.5], [.24, 6.2], [.4, 6.5], [.3, 6.8], [.55, 7.3], [.6, 7.6]], 20), "#ffbe52", x, .8, z);
    for (let a = 0; a < 34; a++) fl.add(x + Math.cos(a * .62) * .4, 2.2 + a * .15, z + Math.sin(a * .62) * .4, .2, RED[a % 4]);
    for (let k = 0; k < 4; k++) gold.at(pot(.62 - k * .11), k % 2 ? "#ffd27a" : "#f2a63a", x * 1.42, .8 + [0, .78, 1.42, 1.92][k], z * 1.12);
    flames.add(o.x + x * 1.42, 3.3, o.z + z * 1.12, .42);
  }
  for (let i = 0; i < 4; i++) {
    const [x, z] = P[i], [x2, z2] = P[(i + 1) % 4], a = V(x, H, z), b = V(x2, H, z2);
    cloth(cl, a, b, 1.5, 1.7, "#a80f2b"); cloth(cl, V(x, H + .1, z).multiplyScalar(1.01), V(x2, H + .1, z2).multiplyScalar(1.01), .7, .8, "#f0a52c");
    fl.swag(a, b, 1, RED, .26); fl.swag(a, b, 2.3, ["#fff0dc"], .17, .28);
    const L = a.distanceTo(b); gold.at(new THREE.BoxGeometry(L + .6, .3, .4), "#ffc65c", (x + x2) / 2, H + .15, (z + z2) / 2, i % 2 ? Math.PI / 2 : 0);
    for (let k = 1; k < 9; k++) { const t = k / 9; fl.strand(x + (x2 - x) * t, H - 4 * t * (1 - t) * .9, z + (z2 - z) * t, i === 0 ? .9 : 1.9 + (k % 2), ["#fff0dc", "#fff0dc", "#c4122f"], .15, .27); }
  }
  for (let k = 0; k < 24; k++) cl.at(new THREE.LatheGeometry([[6.6, 0], [6.3, .3], [4.9, 1.2], [3.2, 2], [1.7, 3.3], [.6, 4.8], [.15, 5.6]].map(([a, b]) => new THREE.Vector2(a, b)), 2, k / 24 * TAU, TAU / 24), k % 2 ? "#a80f2b" : "#d8412f", 0, H + .3, -.3);
  gold.at(new THREE.TorusGeometry(6.6, .12, 8, 72).rotateX(Math.PI / 2), "#ffc65c", 0, H + .32, -.3); gold.at(finial(2.2), "#ffc65c", 0, H + 5.7, -.3);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; li.add(Math.cos(a) * 6.65, H + .1, Math.sin(a) * 6.65 - .3, .3, "#ffc070"); }
  curtain(cl, -S, -S - .2, H - .8, 2.6, "#c4122f"); curtain(cl, S, -S - .2, H - .8, 2.6, "#c4122f");
  // havan kund, fire, seats
  [[3, .3], [2.4, .3], [1.8, .35]].forEach(([w, h], i) => stone.at(box(w, h, w), ["#b5502f", "#d9742f", "#b5502f"][i], 0, .8 + i * .3, .6));
  for (let i = 0; i < 5; i++) stone.at(new THREE.CylinderGeometry(.09, .12, 1.4, 7).rotateZ(Math.PI / 2 - .25), "#4a2a18", 0, 1.95, .6, i * 1.26);
  for (const [x, z, s, y] of [[0, .6, 1.9, 1.9], [-.38, .75, 1.25, 1.85], [.42, .5, 1.35, 1.85], [.1, .9, .95, 1.8]]) flames.add(o.x + x, y, o.z + z, s);
  for (const x of [-1.5, 1.5]) { gold.at(box(2.2, .3, 1.6), "#ffc65c", x, .8, -2.6); cl.at(box(2, .35, 1.4), "#a80f2b", x, 1.1, -2.6); }
  for (let i = 0; i < 90; i++) em.add(rnd(-.7, .7), 2.2, .6 + rnd(-.6, .6), rnd(.12, .3), i % 3 ? "#ff7a1e" : "#ffc24a");
  return finish(g, stone, gold, cl, fl, li, em);
}

/* RECEPTION: chandeliers, love seat, fireworks */
function reception(flames, o) {
  const { g, stone, gold, cl, fl, li } = start(); const IV = ["#fff6ea", "#f7d9c4", "#fff6ea", "#e9b8a6"], cr = [];
  stage(stone, gold, fl, flames, o, 6.4, IV, "#efe3d0", ["#7c1d3a", "#e9b8a6", "#d8a64a", "#23386e"], g);
  function chandelier(x, y, z, s) {
    gold.at(cyl(.05, .05, 12, 6), "#ffc65c", x, y + 3 * s, z); gold.at(lathe([[.001, 0], [.3, .1], [.16, .5], [.42, 1], [.16, 1.5], [.3, 2.2], [.12, 3], [.001, 3.1]].map(([a, b]) => [a * s, b * s]), 16), "#ffc65c", x, y, z);
    [[3.1, .4, 24], [2.2, 1.4, 16], [1.3, 2.3, 10]].forEach(([r, h, n], ti) => {
      gold.at(new THREE.TorusGeometry(r * s, .06 * s, 6, 48).rotateX(Math.PI / 2), "#ffc65c", x, y + h * s, z);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, cx = x + Math.cos(a) * r * s, cz = z + Math.sin(a) * r * s;
        for (let k = 0; k < 4; k++) cr.push([cx, y + (h - .3 - k * .32) * s, cz, (.13 - k * .015) * s]);
        for (let k = 1; k < 7; k++) { const t = k / 7, nr = ti === 2 ? .1 : [2.2, 1.3][ti], nh = ti === 2 ? 3 : [1.4, 2.3][ti], rr = r + (nr - r) * t; cr.push([x + Math.cos(a) * rr * s, y + (h + (nh - h) * t - .55 * 4 * t * (1 - t) * .6) * s, z + Math.sin(a) * rr * s, .075 * s]); }
        if (i % 2 === 0) { gold.at(cyl(.05 * s, .05 * s, .3 * s, 6), "#fff0d0", cx, y + h * s, cz); li.add(cx, y + (h + .48) * s, cz, .85 * s, "#ffc983"); }
      }
    });
    li.add(x, y + 1.2 * s, z, 7 * s, "#7a4a1c");
  }
  chandelier(0, 9.6, 0, 1.25); chandelier(-8, 11.8, -4, .85); chandelier(8, 11.8, -4, .85);
  const cm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({ color: "#fff4e2", metalness: .4, roughness: .04, envMapIntensity: 3, emissive: "#ffb566", emissiveIntensity: .28, flatShading: true }), cr.length), m4 = new THREE.Matrix4();
  cr.forEach(([x, y, z, s], i) => cm.setMatrixAt(i, m4.makeScale(s * .7, s * 1.3, s * .7).setPosition(x, y, z))); g.add(cm);
  // backdrop arch and seat
  gold.add(archRing(6.2, 3.6, 7.3, .16, 9), "#ffc65c", new THREE.Matrix4().makeTranslation(0, .8, -3.6));
  for (let i = 0; i <= 70; i++) { const a = Math.PI * i / 70, r = 3.7; fl.add(Math.cos(a) * (r + rnd(-.5, .7)), 4.4 + Math.sin(a) * (r + rnd(-.4, .8)) * 1.05, -3.55, rnd(.32, .5), "#4f8f3a"); for (let k = 0; k < 3; k++) fl.add(Math.cos(a) * (r + rnd(-.35, .4)), 4.4 + Math.sin(a) * (r + rnd(-.3, .45)) * 1.05, -3.2 + rnd(-.2, .25), rnd(.2, .5), IV[(i + k) % 4]); }
  for (const s of [-1, 1]) for (let i = 0; i < 54; i++) { if (i % 3 === 0) fl.add(s * (3.75 + rnd(-.7, .7)), .9 + i * .067, -3.55, rnd(.32, .48), "#4f8f3a"); fl.add(s * (3.75 + rnd(-.4, .4)), .9 + i * .067, -3.2 + rnd(-.2, .25), rnd(.2, .48), IV[i % 4]); }
  cl.at(new THREE.SphereGeometry(1, 28, 16).scale(2.3, .55, 1.05), "#7c1d3a", 0, 1.75, -1.7); cl.at(new THREE.SphereGeometry(1, 28, 16).scale(2.4, 1.5, .4), "#8e2445", 0, 2.7, -2.5);
  gold.at(new THREE.TorusGeometry(1, .06, 8, 48, Math.PI).scale(2.45, 1.6, 1), "#ffc65c", 0, 2.7, -2.45); gold.at(box(4.4, .22, 1.8), "#ffc65c", 0, 1.05, -1.7);
  for (const s of [-1, 1]) { cl.at(new THREE.SphereGeometry(.45, 16, 12).scale(1, 1, 2), "#8e2445", s * 2.2, 2.05, -1.6); }
  for (let i = 0; i < 34; i++) { const x = -16.5 + i; for (let y = 16; y > 1.2 + 3 * Math.abs(Math.sin(i * .7)); y -= .62) li.add(x + rnd(-.1, .1), y, -8.5, .2, "#ffcf8e"); }
  finish(g, stone, gold, cl, fl, li);
  return g;
}
export const SETS = { haldi, mehendi, sangeet, pheras, reception };

// Fireworks over the terrace and the last scene
export function fireworks(n = 7) {
  const K = 150, g = new THREE.BufferGeometry(), dir = new Float32Array(n * K * 3), a = new Float32Array(n * K * 2);
  for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(rnd(.8, 1)); dir.set([v.x, v.y, v.z], (i * K + k) * 3); a.set([i, rnd()], (i * K + k) * 2); }
  g.setAttribute("position", new THREE.BufferAttribute(dir, 3)); g.setAttribute("aI", new THREE.BufferAttribute(a, 2));
  const u = { uTime: shared.uTime, uPx: shared.uPx, uOn: { value: 0 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aI; uniform float uTime,uPx,uOn; varying vec3 vC; varying float vA; float h(float x){return fract(sin(x*127.1)*43758.5);}
      void main(){ float T=uTime*.34+aI.x*.37; float id=floor(T)+aI.x*17.; float t=fract(T);
        vec3 c=vec3((h(id)-.5)*110.,34.+h(id+3.)*30.,-(h(id+5.))*30.);
        float e=1.-pow(1.-t,3.2); vec3 p=c+position*e*(13.+h(id+9.)*9.); p.y-=t*t*9.;
        vC=mix(vec3(1.,.55,.12),h(id+1.)>.5?vec3(1.,.12,.3):vec3(.25,.55,1.),h(id+2.));
        vA=uOn*pow(1.-t,1.6)*(.6+.4*sin(uTime*18.+aI.y*60.)); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uPx*1.9/-mv.z,2.,34.); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC*(smoothstep(.4,0.,r)*.9+pow(max(0.,1.-r),2.)*.7)*vA,1.);
      #include <colorspace_fragment>
    }`,
  })); m.frustumCulled = false; m.userData.on = u.uOn; return m;
}
