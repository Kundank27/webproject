// The lake, the palace, the courtyards and the camera's journey.
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { Bag, Flowers, Flames, Lights, V, C, TAU, rnd, box, cyl, lathe, dome, finial, chhatri, archWall, archFace, archPoints, archRing, stoneMaterial, goldMaterial, clothMaterial, shared, flowerTex, makeSky, waterShader } from "./kit.js";
import { SETS, fireworks } from "./sets.js";

/* ---------- moods: sky, light and water for every stop ---------- */
const MOOD = {
  dark:      { top: "#02030a", mid: "#050a1a", hor: "#0c1226", orbC: "#6b7fb0", orb: [.42, .4, -1], orbS: .028, stars: .5, sun: .12, hemi: .12, ground: "#05060c", deep: "#01040a", fog: .0036, glow: .0, petal: "#ff9a3c", exp: 1 },
  night:     { top: "#040a26", mid: "#152a6a", hor: "#a2607e", orbC: "#ffe9c4", orb: [.42, .4, -1], orbS: .034, stars: 1, sun: .55, hemi: .3, ground: "#2a1a20", deep: "#03101f", fog: .0032, glow: 2.1, petal: "#ffb04a", exp: 1.05 },
  dawn:      { top: "#16245e", mid: "#8a4a86", hor: "#ff9a5c", orbC: "#ffc890", orb: [-.5, .13, -1], orbS: .03, stars: .35, sun: 1, hemi: .8, ground: "#4a2a2a", deep: "#0c1a30", fog: .0042, glow: .75, petal: "#ffb3a0", exp: 1.05 },
  haldi:     { top: "#1f78b4", mid: "#f2a53e", hor: "#ffd27a", orbC: "#fff2c0", orb: [.35, .42, -1], orbS: .05, stars: 0, sun: 2.7, hemi: .62, ground: "#c07a30", deep: "#125260", fog: .0062, glow: .14, petal: "#ffae12", exp: 1.02 },
  mehendi:   { top: "#0f7488", mid: "#6cb890", hor: "#f2df92", orbC: "#fff6d0", orb: [-.5, .45, -1], orbS: .045, stars: 0, sun: 2.4, hemi: .62, ground: "#5f8a40", deep: "#0c443c", fog: .0062, glow: .12, petal: "#fff3f0", exp: 1 },
  sangeet:   { top: "#12052e", mid: "#4a1168", hor: "#c22d7e", orbC: "#ff9ad0", orb: [.6, -.5, -1], orbS: .001, stars: .7, sun: .7, hemi: .85, ground: "#5a1050", deep: "#10041f", fog: .011, glow: 1.4, petal: "#ff5aa8", exp: 1.12 },
  pheras:    { top: "#1c0f33", mid: "#7c2038", hor: "#f0702f", orbC: "#ff9a4a", orb: [0, .1, -1], orbS: .075, stars: .3, sun: 1, hemi: .85, ground: "#6a2414", deep: "#1c0a14", fog: .010, glow: 1.05, petal: "#e0213f", exp: 1.05 },
  reception: { top: "#040820", mid: "#12245e", hor: "#5b5590", orbC: "#ffeed0", orb: [-.5, .5, -1], orbS: .03, stars: 1, sun: .6, hemi: .7, ground: "#3a2a30", deep: "#040d20", fog: .010, glow: 1.6, petal: "#ffd9a0", exp: 1.1 },
  sky:       { top: "#050a24", mid: "#1a2a66", hor: "#8a5a72", orbC: "#fff0d0", orb: [.24, .62, -1], orbS: .05, stars: 1, sun: .6, hemi: .6, ground: "#2a1a20", deep: "#04101f", fog: .0035, glow: 1.4, petal: "#ffc070", exp: 1.05 },
};
for (const k in MOOD) { const m = MOOD[k]; ["top", "mid", "hor", "orbC", "ground", "deep", "petal"].forEach((c) => (m[c] = C(m[c]))); m.orb = V(...m.orb).normalize(); }
const lerpMood = (o, a, b, t) => { for (const k in a) { if (a[k].isColor) o[k].copy(a[k]).lerp(b[k], t); else if (a[k].isVector3) o[k].copy(a[k]).lerp(b[k], t).normalize(); else o[k] = a[k] + (b[k] - a[k]) * t; } return o; };
const cloneMood = (a) => { const o = {}; for (const k in a) o[k] = a[k].clone ? a[k].clone() : a[k]; return o; };

export function createWorld(canvas, scenes, opt = {}) {
  const mobile = opt.mobile, still = opt.reduced;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.keep });
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2("#000", .005);
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 1400); cam.layers.enable(1);
  shared.uPx = shared.uPx || { value: 800 };

  // the sky, the hills and the water are drawn after everything standing in front of them,
  // so their shaders only run on the pixels that are really sky, hill or water
  const sky = makeSky(); sky.mesh.renderOrder = 100; scene.add(sky.mesh);
  const hemi = new THREE.HemisphereLight("#fff", "#000", 1), sun = new THREE.DirectionalLight("#fff", 1), lamp = new THREE.PointLight("#ffa04a", 0, 60, 1.6);
  scene.add(hemi, sun, sun.target, lamp);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .07; sun.shadow.radius = 3; sun.shadow.intensity = .82;
  let shadowAt = -1; const castFrom = (key, z, half, depth) => { if (shadowAt === key) return; shadowAt = key; sun.target.position.set(0, 5, z); sun.position.set(half * .75, half * 1.35 + 5, z + half * 1.3); const c = sun.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = half * depth; c.updateProjectionMatrix(); sun.shadow.camera.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  shared.onFlowers = () => { renderer.shadowMap.needsUpdate = true; };

  // soft studio reflections for brass and mirrors
  { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 16, 12), new THREE.MeshBasicMaterial({ color: "#3a2a2c", side: THREE.BackSide })));
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(1.5, 6), 8, 6), new THREE.MeshBasicMaterial({ color: C(["#ffb45a", "#fff0d0", "#ff7a3a", "#8fb0ff"][i % 4]).multiplyScalar(rnd(2, 6)) })); m.position.setFromSphericalCoords(40, rnd(.2, 2.2), rnd(TAU)); s.add(m); }
    const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(s, .03).texture; p.dispose(); }

  /* ---------- layout ---------- */
  const GATE = -95, STEP = 62, zOf = (i) => -147 - i * STEP, END = zOf(scenes.length - 1) - 31;
  const stoneM = stoneMaterial(), goldM = goldMaterial(), clothM = clothMaterial(), flames = new Flames();

  /* ---------- the palace ---------- */
  const wins = [], palace = new THREE.Group();
  {
    const st = new Bag(), go = new Bag(), S = "#efd9bd", S2 = "#f7e8d2", S3 = "#e3c4a2";
    const eave = (w, x, y, z, d) => { st.at(box(w + 1.4, .3, d + 1.6), S2, x, y, z); st.at(box(w + .7, .45, d + .8), S, x, y - .4, z); };
    const row = (x0, x1, n, y, z, s = 1) => { for (let i = 0; i < n; i++) wins.push([x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : .5), y, z, s]); };
    // gate block
    st.at(archWall(27, 27, 10.4, 9, 16.4, 9, 11), S, 0, 0, GATE - 4.5); st.at(archWall(16.5, 20, 11.6, 9.4, 17.4, 1.2, 11), S2, 0, 0, GATE + .5);
    go.at(archRing(11.7, 9.35, 17.4, .2, 11, -1), "#ffc65c", 0, 0, GATE + 1.15);
    eave(27, 0, 27, GATE - 4.5, 9); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) wins.push([s * 10.9, 2.6 + k * 8.2, GATE + .05, 1]);
    row(-6, 6, 5, 21, GATE + .05, 1.05);
    st.at(box(24, 9, 8), S2, 0, 27.3, GATE - 5); row(-9.6, 9.6, 7, 29.4, GATE - .95, 1.15); eave(24, 0, 36.3, GATE - 5, 8);
    st.at(cyl(6.6, 7, 3, 24), S, 0, 36.6, GATE - 5); st.at(dome(6.5, 32), S2, 0, 39.6, GATE - 5); go.at(finial(4), "#ffc65c", 0, 49.2, GATE - 5);
    for (const s of [-1, 1]) {
      chhatri(st, go, s * 10, 36.6, GATE - 3, 2.1, 5); chhatri(st, go, s * 14.6, 27.3, GATE - 2.4, 1.9, 4.6);
      // wings
      st.at(box(31, 19, 12), S, s * 29, -1, GATE - 8); row(s * 16.6, s * 41.4, 7, 2.8, GATE - 1.95, 1.1); row(s * 16.6, s * 41.4, 7, 11.2, GATE - 1.95, 1.05); eave(31, s * 29, 18, GATE - 8, 12); eave(31, s * 29, 8.8, GATE - 8, 12);
      st.at(box(20, 8.5, 9), S2, s * 27, 18.3, GATE - 8); row(s * 19, s * 35, 6, 20.2, GATE - 3.45, 1.05); eave(20, s * 27, 26.8, GATE - 8, 9);
      chhatri(st, go, s * 27, 27.1, GATE - 7.5, 3, 5.6); chhatri(st, go, s * 19, 27.1, GATE - 5.4, 1.5, 3.8); chhatri(st, go, s * 35.4, 27.1, GATE - 5.4, 1.5, 3.8); chhatri(st, go, s * 41.6, 18.3, GATE - 4.5, 1.7, 4.2);
      // jharokha balconies
      for (const x of [22.8, 35.2]) { st.at(cyl(1.9, .4, 2, 8), S2, s * x, 7.4, GATE - 1.7); chhatri(st, go, s * x, 9.4, GATE - 1.5, 1.6, 4.6, S2, 8); }
      // towers and outer wings
      st.at(cyl(5, 5.4, 27, 8), S3, s * 49, -1, GATE - 6); st.at(cyl(5.9, 5.2, .7, 8), S2, s * 49, 26, GATE - 6); st.at(cyl(5.7, 5.7, .5, 8), S2, s * 49, 12, GATE - 6); chhatri(st, go, s * 49, 26.6, GATE - 6, 4, 6.4);
      wins.push([s * 49, 4, GATE - .85, 1.1], [s * 49, 15.4, GATE - .95, 1.1]);
      st.at(box(27, 14, 9), S3, s * 67, -1, GATE - 8); row(s * 57, s * 77.5, 6, 3.6, GATE - 3.45, 1.1); eave(27, s * 67, 13, GATE - 8, 9); chhatri(st, go, s * 62, 13.3, GATE - 6, 1.8, 4.2); chhatri(st, go, s * 74, 13.3, GATE - 6, 1.8, 4.2);
      st.at(cyl(3.6, 4, 19, 8), S, s * 83, -1, GATE - 7); chhatri(st, go, s * 83, 18, GATE - 7, 2.9, 5);
      // ghat steps
      for (let k = 0; k < 4; k++) st.at(box(66 - k * 3, .55, 7 - k * 1.6), S3, s * (41.5 - k * .6), -.5 + k * .5, GATE + 1.5 - k * .3);
    }
    palace.add(st.mesh(stoneM), go.mesh(goldM));
    // merlons on every parapet
    const mer = []; const par = (x0, x1, y, z) => { for (let x = x0; x <= x1; x += 1.05) mer.push([x, y, z]); };
    par(-13.2, 13.2, 27.3, GATE + .2); par(-11.8, 11.8, 36.6, GATE - .8); for (const s of [-1, 1]) { const f = (a, b, y, z) => par(Math.min(s * a, s * b), Math.max(s * a, s * b), y, z); f(14, 44.6, 18.3, GATE - 1.8); f(17, 37, 27.1, GATE - 3.4); f(54, 80, 13.3, GATE - 3.4); }
    const mg = new THREE.ExtrudeGeometry(new THREE.Shape([[-.42, 0], [-.42, .55], [-.2, .8], [0, 1.25], [.2, .8], [.42, .55], [.42, 0]].map((p) => new THREE.Vector2(...p))), { depth: .25, bevelEnabled: false });
    mg.setAttribute("color", new THREE.Float32BufferAttribute(new Array(mg.attributes.position.count).fill([.93, .82, .66]).flat(), 3));
    const mm = new THREE.InstancedMesh(mg, stoneM, mer.length), M = new THREE.Matrix4(); mer.forEach((p, i) => mm.setMatrixAt(i, M.makeTranslation(...p))); palace.add(mm);
  }

  /* ---------- courtyards: arcades and gates ---------- */
  const halls = new THREE.Group(), bays = [];
  for (let z = GATE - 13; z > END; z -= 7.75) for (const s of [-1, 1]) bays.push([s * 25, z, s]);
  {
    const bg = new Bag().add(archWall(7.75, 12.6, 5.3, 5.2, 9.6, 1.3, 9), "#f3dfc4").add(box(8, .3, 2.6, 0, 12.6, 0), "#fbeed9").add(box(8, .5, .5, 0, 13.6, 0), "#fbeed9").at(lathe([[.4, 0], [.4, .5], [.24, .8], [.22, 5], [.42, 5.7]], 8), "#fbeed9", -3.9, -.6, .8);
    const src = bg.mesh(stoneM), im = new THREE.InstancedMesh(src.geometry, stoneM, bays.length), d = new THREE.Object3D(); im.castShadow = im.receiveShadow = true;
    bays.forEach(([x, z, s], i) => { d.position.set(x, 0, z); d.rotation.y = -s * Math.PI / 2; d.updateMatrix(); im.setMatrixAt(i, d.matrix); flames.add(x - s * 1.4, 5.7, z + 3.9, .5, 0); });
    im.frustumCulled = false; halls.add(im);
    for (let i = 0; i < scenes.length; i++) {
      const st = new Bag(), go = new Bag(), z = zOf(i) - 31;
      st.at(archWall(52, 17, 13.5, 8, 14.6, 1.8, 11), "#f3dfc4", 0, 0, z); st.at(archWall(19, 19.5, 14.6, 8.4, 15.5, 2.6, 11), "#fbeed9", 0, 0, z);
      go.at(archRing(14.7, 8.35, 15.5, .2, 11, -1), "#ffc65c", 0, 0, z + 1.35); st.at(box(53, .4, 4), "#fbeed9", 0, 17, z); st.at(box(20, .4, 4.4), "#fbeed9", 0, 19.5, z);
      for (const x of [-22, -14.5, 14.5, 22]) chhatri(st, go, x, 17.4, z, 1.7, 4); chhatri(st, go, 0, 19.9, z, 3, 5.4); for (const x of [-6.5, 6.5]) chhatri(st, go, x, 19.9, z, 1.6, 3.8);
      const g = new THREE.Group(); g.add(st.mesh(stoneM), go.mesh(goldM)); g.userData.z = z; halls.add(g);
      for (const s of [-1, 1]) for (const k of [0, 1]) wins.push([s * (12.5 + k * 6.5), 3, z + .98, 1.15], [s * (12.5 + k * 6.5), 10.6, z + .98, .95]);
    }
  }

  /* ---------- glowing windows ---------- */
  const winMat = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uLit: shared.uLit, uWin: { value: 1 }, uFog: { value: C("#000") }, uFogD: shared.uFogD },
    vertexShader: `attribute vec2 aR; varying vec2 vP; varying float vI,vR,vD; uniform float uLit; void main(){ vP=position.xy; vR=aR.x; vI=smoothstep(0.,1.4,uLit-aR.y); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vP; varying float vI,vR,vD; uniform float uTime,uWin,uFogD; uniform vec3 uFog;
      void main(){ vec2 q=vP*3.1; vec2 a=abs(fract(q+vec2(0.,.0))-.5); vec2 b=abs(fract(q+.5)-.5); float l=min(length(a),length(b)); float lat=smoothstep(.16,.24,l);
        lat=mix(.55,lat,clamp(1.6-vD/90.,0.,1.)); float bar=smoothstep(.0,.06,abs(vP.x));
        float gy=(vP.y-1.)*.55; float g=exp(-gy*gy)*(.75+.35*exp(-vP.x*vP.x*2.)); float fl=.9+.1*sin(uTime*(2.+vR*3.)+vR*50.);
        vec3 c=mix(vec3(1.,.3,.04),vec3(1.,.55,.14),g)*g*(.6+.75*vR)*fl*mix(.35,1.,lat)*mix(.6,1.,bar)*1.25;
        c=mix(vec3(.05,.03,.04),c,vI*uWin); c=mix(c,uFog,1.-exp(-pow(vD*uFogD,2.)));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  {
    const fg = new Bag().add(archWall(3, 5, 2, 2.3, 4.1, .5, 7, -.3), "#fbefdc").add(box(3.5, .22, 1.1, 0, 5, .2), "#fbefdc").add(box(3.2, .3, .9, 0, -.6, .15), "#fbefdc").mesh(stoneM).geometry;
    const fr = new THREE.InstancedMesh(fg, stoneM, wins.length), gg = archFace(2.05, 2.3, 4.1, -.3), gl = new THREE.InstancedMesh(gg, winMat, wins.length), M = new THREE.Matrix4(), a = new Float32Array(wins.length * 2);
    wins.forEach(([x, y, z, s], i) => { M.makeScale(s * .82, s * .92, s).setPosition(x, y, z + .2); fr.setMatrixAt(i, M); M.setPosition(x, y, z + .06); gl.setMatrixAt(i, M); a.set([rnd(), z > GATE - 12 ? 2.6 + Math.abs(x) * .028 + y * .035 : 0], i * 2); });
    gg.setAttribute("aR", new THREE.InstancedBufferAttribute(a, 2)); fr.frustumCulled = gl.frustumCulled = false; fr.castShadow = fr.receiveShadow = true; palace.add(fr, gl);
  }

  /* ---------- the first diya, on a lotus ---------- */
  const DZ = 15.2, hero = new THREE.Group(); hero.position.set(0, .06, DZ);
  {
    const go = new Bag(), cl = new Bag(), oil = new Bag(), fl = new Flowers();
    go.add(lathe([[.001, .3], [.3, .3], [.33, .36], [.16, .42], [.14, .52], [.2, .56], [.42, .62], [.66, .78], [.74, .95], [.77, .97], [.76, 1.0], [.7, .98], [.6, .82], [.001, .74]], 56), "#ffb84a");
    const lip = new THREE.SphereGeometry(.26, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2).scale(.8, .75, 1.25); go.at(lip, "#ffb84a", 0, .97, .68);
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; go.at(new THREE.SphereGeometry(.032, 8, 6), "#ffdc92", Math.cos(a) * .765, .985, Math.sin(a) * .765); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; go.at(new THREE.SphereGeometry(.05, 8, 6).scale(1, 1.6, .5), "#ffcf70", Math.sin(a) * .57, .75, Math.cos(a) * .57, a); }
    oil.at(new THREE.CircleGeometry(.68, 40).rotateX(-Math.PI / 2), "#8a4a0c", 0, 1.22, 0); oil.at(new THREE.CapsuleGeometry(.035, .62, 4, 8).rotateX(Math.PI / 2 - .16), "#fff2dc", 0, 1.27, .5);
    const petal = (L, W) => { const g = new THREE.PlaneGeometry(1, 1, 14, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, u = p.getX(i) * 2, w = W * Math.pow(Math.sin(Math.PI * Math.pow(t * .97 + .015, .8)), .7); p.setXYZ(i, u * w, u * u * w * .55 + t * t * L * .42, t * L * .92); } g.computeVertexNormals(); return g; };
    [[14, 1.75, .36, "#f07aa4", 0, 1], [14, 1.45, .33, "#f79bbd", .22, 1.0], [12, 1.12, .29, "#ffc4d8", .1, 1.25]].forEach(([n, L, W, c, off, up], r) => { for (let i = 0; i < n; i++) { const g = petal(L, W); g.rotateX(-(up - 1) * .9 - r * .14); g.translate(0, .06 + r * .07, .22); const A = C("#fff1ea"), B = C(c), D = C("#d63a78"), o = C("#fff"); cl.at(g, (x, y, z) => { const t = Math.min(1, Math.hypot(y, z) / L); return o.copy(A).lerp(B, Math.pow(t, .8)).lerp(D, Math.pow(t, 5) * .75).multiplyScalar(.94 + .06 * Math.sin(x / (W * (.2 + t)) * 22)); }, 0, 0, 0, i / n * TAU + off); } });
    for (let i = 0; i < 4; i++) { const g = new THREE.RingGeometry(.01, rnd(.8, 1.25), 72, 10, .22, TAU - .44).rotateX(-Math.PI / 2), q = g.attributes.position, R = Math.hypot(q.getX(q.count - 1), q.getZ(q.count - 1));
      for (let k = 0; k < q.count; k++) { const r = Math.hypot(q.getX(k), q.getZ(k)) / R, a = Math.atan2(q.getZ(k), q.getX(k)); q.setY(k, Math.pow(r, 9) * .1 + .035 * r * Math.abs(Math.cos(a * 9)) + .02 * Math.sin(a * 3) * r); } g.computeVertexNormals(); cl.at(g, i % 2 ? "#2c6b45" : "#3d8050", [2.3, -2.5, 1.9, -1.7][i], .01, [.3, .6, -1.6, -1.8][i], rnd(6)); }
    for (let i = 0; i < 26; i++) { const a = rnd(TAU), r = rnd(1.8, 3.6); fl.add(Math.cos(a) * r, .03, Math.sin(a) * r, rnd(.07, .13), ["#ff9408", "#ffb81c", "#fff3d8"][i % 3]); }
    const brass = go.mesh(goldM); brass.position.y = .3; hero.add(brass, oil.mesh(clothM), cl.mesh(clothM), fl.build()); scene.add(hero); flames.add(0, 1.38, DZ + .92, .62, 0);
  }

  /* ---------- hundreds of diyas ---------- */
  const spots = [];
  const put = (x, z) => { if (Math.hypot(x, z - DZ) < 3.6 || Math.abs(x) < 1.8) return; for (const q of spots) if (Math.hypot(q[0] - x, q[1] - z) < 1.1) return; spots.push([x, z]); };
  for (let i = 0; i < 40; i++) for (const s of [-1, 1]) put(s * (4 + Math.sin(i * .5) * 1.1 + rnd(.5)), 10 - i * 2.5);
  for (let i = 0; i < (mobile ? 260 : 420); i++) put((rnd() < .5 ? -1 : 1) * (5.5 + Math.pow(rnd(), 1.5) * 52), rnd(-88, 15));
  for (let z = GATE - 8; z > END + 6; z -= 3.1) for (const s of [-1, 1]) spots.push([s * (17.5 + Math.sin(z * .3) * 3), z + rnd(1)]);
  for (let i = 0; i < 150; i++) { const x = (rnd() < .5 ? -1 : 1) * (4 + rnd() * 42); spots.push([x, END - 6 - rnd(190)]); }
  {
    const b = new Bag().add(lathe([[.001, 0], [.2, .01], [.42, .16], [.46, .27], [.4, .26], [.001, .2]], 12), "#c4622c").at(lathe([[.05, 0], [.5, .015], [.78, .07]], 9), "#e8708f", 0, .0, 0).mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide, emissive: "#ff7a2a", emissiveIntensity: .12 }));
    const im = new THREE.InstancedMesh(b.geometry, b.material, spots.length), M = new THREE.Matrix4();
    spots.forEach(([x, z], i) => { const s = rnd(.75, 1.15); im.setMatrixAt(i, M.makeRotationY(rnd(6)).scale(V(s, s, s)).setPosition(x, 0, z)); flames.add(x, .32 * s, z, .36 * s, z > GATE ? .5 + Math.hypot(x, z - DZ) / 22 : 0); });
    im.frustumCulled = false; scene.add(im);
  }

  /* ---------- hills ---------- */
  const hills = [];
  for (const [r, h, k, z0] of [[430, 52, .35, 1], [340, 30, .12, 2.7]]) {
    const pos = [], idx = [], N = 160; for (let i = 0; i <= N; i++) { const a = i / N * TAU, y = h * (.35 + .35 * Math.sin(a * 5 + z0) * Math.sin(a * 3 + z0 * 2) + .2 * Math.sin(a * 13 + z0) + .1 * Math.sin(a * 29)); pos.push(Math.cos(a) * r, -2, Math.sin(a) * r, Math.cos(a) * r, Math.max(1, y), Math.sin(a) * r); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false })); m.userData.k = k; m.frustumCulled = false; m.renderOrder = 90; hills.push(m); scene.add(m);
  }

  /* ---------- courtyards ---------- */
  const sets = scenes.map((name, i) => { const o = V(0, 0, zOf(i)), g = SETS[name](flames, o); g.position.copy(o); scene.add(g); return g; });
  const fw = fireworks(); scene.add(fw);
  const ri = scenes.indexOf("reception");

  /* ---------- sky lanterns ---------- */
  function lanternGeo() { return lathe([[.34, 0], [.42, .25], [.56, .8], [.6, 1.1], [.5, 1.35], [.001, 1.42]], 12); }
  const lanternMat = (inst) => new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uOn: { value: 0 }, tName: { value: null }, uName: { value: 0 } }, side: THREE.DoubleSide, transparent: true,
    vertexShader: `${inst ? "attribute vec4 aL;" : ""} varying vec3 vP; varying float vA; varying vec2 vU; uniform float uTime; void main(){ vP=position; vU=uv; vA=1.; vec3 p=position;
      ${inst ? `float T=fract(aL.w+uTime*.0065*(.7+aL.w*.6)); vec3 o=vec3(aL.x+sin(uTime*.12+aL.w*40.)*2.5,T*105.-3.,aL.z); vA=smoothstep(0.,.06,T)*smoothstep(1.,.8,T); p=p*aL.y+o;` : ""}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying vec3 vP; varying float vA; varying vec2 vU; uniform float uTime,uOn,uName; uniform sampler2D tName; void main(){ float h=clamp(vP.y/1.42,0.,1.); float f=.92+.08*sin(uTime*5.+vA*9.);
      vec3 c=mix(vec3(1.,.5,.11)*1.5,vec3(1.,.2,.03)*.6,pow(h,.75))*f; float rib=smoothstep(.03,.0,abs(fract(atan(vP.x,vP.z)/6.28318*6.)-.5)); c*=1.-rib*.25;
      if(uName>.5){ vec2 q=vec2(vP.x/.92+.5,(vP.y-.28)/.92); if(vP.z>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float a=texture2D(tName,q).a; c=mix(c,vec3(.28,.02,.03),a); } }
      gl_FragColor=vec4(c,vA*uOn);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const NL = mobile ? 130 : 220, lm = lanternMat(true), lg = new THREE.InstancedBufferGeometry().copy(lanternGeo());
  { const a = new Float32Array(NL * 4); for (let i = 0; i < NL; i++) { const near = i < 26; a.set([rnd(-1, 1) * (near ? 26 : 95), near ? rnd(1.1, 1.7) : rnd(1.4, 2.6), near ? -rnd(16, 45) : -rnd(40, 190), rnd()], i * 4); } lg.setAttribute("aL", new THREE.InstancedBufferAttribute(a, 4)); lg.instanceCount = NL; }
  const lanterns = new THREE.Mesh(lg, lm); lanterns.frustumCulled = false; lanterns.position.set(0, 0, END - 30); scene.add(lanterns);
  // the guest's own lantern glows by itself: a second point light would cost every lit pixel on screen
  const mine = new THREE.Mesh(lanternGeo(), lanternMat(false)); mine.visible = false; mine.material.uniforms.uOn.value = 1; scene.add(mine);
  let mineT = -1;

  /* ---------- petals ---------- */
  const NP = still ? 0 : mobile ? 90 : 170;
  const petals = (() => {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(.3, .42, 4, 6), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .21, x = p.getX(i); p.setZ(i, .05 * y * y - x * x * 3); }
    g.index = b.index; g.setAttribute("position", p); g.setAttribute("uv", b.attributes.uv); const a = new Float32Array(NP * 4); for (let i = 0; i < NP * 4; i++) a[i] = rnd(); g.setAttribute("aR", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = NP;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { tF: { value: flowerTex }, uTime: shared.uTime, uC: { value: C("#fff") }, uO: { value: V(0, 0, 0) }, uA: { value: 0 }, uL: { value: 1 } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aR; uniform float uTime; uniform vec3 uO; varying float vS,vD,vN; varying vec2 vU; mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
        void main(){ float t=uTime*(.5+aR.w*.4); vec3 B=vec3(34.,17.,34.); vec3 o=aR.xyz*B; o.y-=t*1.1; o.x+=sin(t*.8+aR.w*30.)*1.6+t*.25; vec3 c=uO-B*.5; o=c+mod(o-c,B);
          vec3 p=position*(1.+aR.w*.5); p.yz=r(t*1.7+aR.x*20.)*p.yz; p.xz=r(t*1.1+aR.y*20.)*p.xz; vU=(vec2(2.,0.)+vec2(uv.y,uv.x)*.98+.01)/vec2(4.,3.); vS=.72+.28*aR.z; vN=p.z*3.; vec4 mv=viewMatrix*vec4(o+p,1.); vD=smoothstep(4.,7.,-mv.z)*smoothstep(-.2,.6,o.y)*smoothstep(20.,13.,-mv.z); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uC; uniform float uA,uL; varying float vS,vD,vN; varying vec2 vU; uniform sampler2D tF; void main(){ vec4 q=texture2D(tF,vU); gl_FragColor=vec4(uC*(vS+vN)*uL*(q.rgb*1.35+.1),q.a*vD*uA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    })); m.frustumCulled = false; m.layers.set(1); m.renderOrder = 8; return m;
  })(); if (NP) scene.add(petals);

  scene.add(palace, halls, flames.build());

  /* ---------- water ---------- */
  const water = new Reflector(new THREE.PlaneGeometry(1500, 1500), { shader: waterShader, textureWidth: 512, textureHeight: 512, clipBias: .002, multisample: 0 });
  water.rotation.x = -Math.PI / 2; water.renderOrder = 80; scene.add(water); const wu = water.material.uniforms; wu.uTime = shared.uTime;
  let rip = 0; const ripple = (x, z, s = 1) => { wu.uRip.value[rip].set(x, z, shared.uTime.value, s); rip = (rip + 1) % 6; };

  /* ---------- stops on the journey ---------- */
  const P = [];
  const stop = (name, mood, pos, look, shift = 0, port) => P.push({ name, mood: MOOD[mood], pos: V(...pos), look: V(...look), shift, port });
  stop("hero", "night", [0, 3.6, 27], [0, 22, GATE], 0, { pos: V(0, 3.4, 28), look: V(0, 28, GATE) });
  stop("bless", "dawn", [0, 5, -26], [0, 16, GATE], 0, { pos: V(0, 5, -20), look: V(0, 17, GATE) });
  stop("gate", "dawn", [0, 4.4, -72], [0, 9.6, GATE - 10], 0);
  scenes.forEach((s, i) => { const z = zOf(i), hi = { haldi: 6.6, mehendi: 7, sangeet: 7.4, pheras: 6.8, reception: 7.6 }[s]; stop("fn" + i, s, [0, 4.4, z + 23], [0, hi, z], .2, { pos: V(0, 5, z + 28), look: V(0, hi + 4.6, z) }); });
  stop("photos", "sky", [0, 5, END - 22], [0, 16, END - 90]); stop("details", "sky", [6, 7, END - 40], [0, 20, END - 110]); stop("rsvp", "sky", [0, 5, END - 58], [0, 15, END - 120]); stop("end", "sky", [0, 4, END - 72], [0, 30, END - 130]);
  const INTRO = { pos: V(0, 2.35, 21.2), look: V(0, 1.5, DZ) };

  /* ---------- size and quality ---------- */
  // Quality is a ladder of render resolutions, sharpest first. It never drops below one pixel per
  // CSS pixel (lower than that is what made the picture break up); a device that still struggles
  // there gets a coarser water reflection instead. The scene is drawn straight to the screen with
  // MSAA: a bloom pass cost an integrated GPU more than the whole scene and was barely visible.
  const dev = Math.max(.5, Math.min(opt.dpr || devicePixelRatio || 1, 2)), rq = mobile ? .45 : .5;
  const L = [dev, ...[1.75, 1.5, 1.25, 1.1, 1].filter((d) => d < dev - .02)].map((dpr) => ({ dpr, refl: rq }));
  L.push({ dpr: L[L.length - 1].dpr, refl: .32 });
  let W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, portrait = false;
  // phones start near 1.5x, computers at the sharpest step that stays under about 2.4 megapixels
  const first = (ok) => { const i = L.findIndex(ok); return i < 0 ? L.length - 2 : i; };
  let lv = opt.tier === 2 ? 0 : opt.tier === 0 ? L.length - 1 : mobile ? first((q) => q.dpr <= 1.5) : first((q) => W * H * q.dpr * q.dpr <= 2.4e6);
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; portrait = W / H < .85;
    const { dpr, refl } = L[lv];
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = portrait ? 58 : W / H < 1.3 ? 50 : 42; cam.updateProjectionMatrix(); shared.uPx.value = H * dpr / Math.tan(cam.fov * Math.PI / 360) * .5;
    water.getRenderTarget().setSize(Math.max(64, Math.round(W * dpr * refl)), Math.max(64, Math.round(H * dpr * refl)));
  }
  size();

  /* ---------- state ---------- */
  const cur = cloneMood(MOOD.dark), tmp = cloneMood(MOOD.dark), pos = V(0, 0, 0), look = V(0, 0, 0), pA = V(0, 0, 0), lA = V(0, 0, 0), mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10), clamp = (x) => Math.min(1, Math.max(0, x));
  const pick = (s, k) => (portrait && s.port ? s.port[k] : s[k]);
  let time = 0;

  // f: position on the journey (0..stops-1), local: progress inside each stop, intro: 0..1 pull back, lit: seconds since the diya was lit
  function update(dt, f, local, intro, lit) {
    time += dt; shared.uTime.value = time; shared.uLit.value = lit;
    const i = Math.min(P.length - 2, Math.floor(f)), t = clamp(f - i), e = ease(t), a = P[i], b = P[i + 1];
    pos.lerpVectors(pick(a, "pos"), pick(b, "pos"), e); look.lerpVectors(pick(a, "look"), pick(b, "look"), e);
    // swing around each courtyard rather than through it
    if (a.name.startsWith("fn")) { const k = clamp(e / .74), side = i % 2 ? 1 : -1; const s = Math.sin(k * Math.PI); pos.x += side * 15.5 * Math.pow(s, 1.5); look.x += side * 2 * Math.sin(k * Math.PI); }
    look.z = Math.min(look.z, pos.z - 12);
    const lp = (local[i] || 0) * (1 - e) + (local[i + 1] || 0) * e - .5;
    if (!still) { pos.x += lp * (portrait ? 2.6 : 5); pos.z -= lp * 1.6 + 0; }
    const it = ease(clamp(intro)); if (it < 1) { pA.copy(INTRO.pos); lA.copy(INTRO.look); if (portrait) { pA.z += 1.8; lA.y += .5; } pos.lerpVectors(pA, pos, it); look.lerpVectors(lA, look, it * it); }
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);
    cam.position.copy(pos); if (!still) { cam.position.x += mouse.sx * .7 + Math.sin(time * .23) * .12; cam.position.y += -mouse.sy * .3 + Math.sin(time * .5) * .06; }
    cam.lookAt(look);
    const sh = portrait || W < 800 ? 0 : a.shift + (b.shift - a.shift) * e; if (sh > .001) cam.setViewOffset(W, H, -sh * W, 0, W, H); else if (cam.view?.enabled) cam.clearViewOffset();

    lerpMood(tmp, a.mood, b.mood, e); lerpMood(cur, MOOD.dark, tmp, ease(clamp(lit / 4.2)));
    sky.u.uTop.value.copy(cur.top); sky.u.uMid.value.copy(cur.mid); sky.u.uHor.value.copy(cur.hor); sky.u.uOrb.value.copy(cur.orb); sky.u.uOrbC.value.copy(cur.orbC); sky.u.uOrbS.value = cur.orbS; sky.u.uStars.value = cur.stars;
    sky.mesh.position.set(cam.position.x, 0, cam.position.z);
    scene.fog.color.copy(cur.hor).lerp(cur.mid, .35); scene.fog.density = cur.fog; shared.uFogD.value = cur.fog; wu.uFog.value.copy(scene.fog.color); wu.uFogD.value = cur.fog; wu.uDeep.value.copy(cur.deep); wu.uOrb.value.copy(cur.orb); wu.uOrbC.value.copy(cur.orbC).multiplyScalar(cur.orb.y > 0 ? .55 : 0); winMat.uniforms.uFog.value.copy(scene.fog.color); winMat.uniforms.uWin.value = clamp(cur.glow * .8 + .15);
    hills.forEach((h) => { h.material.color.copy(cur.mid).lerp(cur.hor, h.userData.k).multiplyScalar(.62 + h.userData.k * .6); h.position.set(cam.position.x * .9, 0, cam.position.z * .9); });
    hemi.color.copy(cur.mid).lerp(cur.orbC, .4); hemi.groundColor.copy(cur.ground); hemi.intensity = cur.hemi * 1.5;
    sun.color.copy(cur.orbC); sun.intensity = cur.sun * 1.25; 
    shared.uGlow.value = cur.glow * .62; renderer.toneMappingExposure = cur.exp;
    // warm lamp follows the nearest courtyard, or the first diya
    let best = -1, bd = 1e9; sets.forEach((s, k) => { const d = cam.position.z - s.position.z; s.visible = d > -14 && d < 105; if (Math.abs(d - 20) < bd) { bd = Math.abs(d - 20); best = k; } if (s.visible && s.userData.tick) s.userData.tick(clamp((60 - d) / 34) * (still ? 1 : 1), time); });
    if (cam.position.z > -90) castFrom(99, cam.position.z > -40 ? GATE : GATE, 62, 4.2); else castFrom(best, zOf(best), 27, 4.4);
    if (cam.position.z > -90) { lamp.position.set(0, 2.1, DZ + .9); lamp.intensity = 16 * clamp(lit * 1.4) * (.93 + .07 * Math.sin(time * 9)); }
    else { lamp.position.set(0, 6.5, zOf(best) + 5); lamp.intensity = 42 * clamp(cur.glow); }
    halls.visible = cam.position.z < -20; palace.visible = cam.position.z > -96 || true; halls.children.forEach((g) => { if (g.userData.z) { const d = cam.position.z - g.userData.z; g.visible = d > -8 && d < 135; } });
    const eIdx = P.length - 1, sf = clamp(f - (P.length - 5)); lanterns.visible = sf > .02; lm.uniforms.uOn.value = sf;
    const fo = ri >= 0 ? Math.max(clamp(1 - Math.abs(f - (3 + ri)) * 1.4), clamp((f - eIdx + .7) * 1.6)) : clamp((f - eIdx + .7) * 1.6); fw.userData.on.value = still ? 0 : fo; fw.visible = fo > .01; fw.position.set(0, 0, f > eIdx - 1 ? END - 170 : zOf(ri) - 62);
    petals.material.uniforms.uO.value.copy(cam.position).add(V(0, 2, -12)); petals.material.uniforms.uC.value.copy(cur.petal); petals.material.uniforms.uA.value = clamp((lit - 2.5) / 3); petals.material.uniforms.uL.value = .45 + clamp(cur.sun / 2.4) * .6;
    water.position.set(cam.position.x, 0, cam.position.z);
    hero.visible = cam.position.z > -10; hero.position.y = .06 + Math.sin(time * .9) * .025; hero.rotation.z = Math.sin(time * .7) * .012;
    if (mineT >= 0) { mineT += dt; const k = mineT; mine.visible = k < 40; const y = -1.2 + 2.6 * ease(clamp(k / 2.2)) + Math.pow(Math.max(0, k - 1.6), 1.45) * .42; mine.position.set(cam.position.x + (portrait ? 0 : 0) + Math.sin(k * .5) * .35, y + 1.2, cam.position.z - 9 - k * .55); mine.rotation.y = Math.sin(k * .6) * .16; mine.scale.setScalar(1.9); }
  }
  function render() { renderer.render(scene, cam); }

  // One step down the quality ladder when the middle frame stays slower than 45 fps for two windows
  // in a row (about 3 s); one-off stalls are ignored. It never steps back up: the start level is
  // measured in warm(), and every change of resolution itself costs a frame.
  let win = [], settle = 0, slow = 0;
  function adapt(dt) {
    if (opt.keep || lv >= L.length - 1) return;
    if (dt > .25) { win = []; return; }
    win.push(dt); settle += dt; if (win.length < 90) return;
    const med = win.sort((a, b) => a - b)[45]; win = [];
    if (settle < 2) return;
    if (med > 1 / 45) { if (++slow >= 2) { lv++; size(); settle = 0; slow = 0; } } else slow = 0;
  }

  // Before the guest sees anything: compile every shader in both forms it is drawn in (on screen,
  // and into the water's reflection), send every texture to the GPU, and draw one frame from each
  // stop behind the loading screen, so nothing is built for the first time in the middle of a scroll.
  async function warm(progress) {
    renderer.setRenderTarget(water.getRenderTarget()); const a = renderer.compileAsync(scene, cam); renderer.setRenderTarget(null);
    const b = renderer.compileAsync(scene, cam);
    await Promise.all([a, b]); progress?.(.35);
    const up = (t) => t?.isTexture && !t.isRenderTargetTexture && t.image && renderer.initTexture(t);
    scene.traverse((o) => [].concat(o.material || []).forEach((m) => { Object.values(m).forEach(up); if (m.uniforms) Object.values(m.uniforms).forEach((u) => up(u.value)); }));
    for (let i = 0; i < P.length; i++) { update(0, i, [], 1, 30); render(); progress?.(.35 + .65 * (i + 1) / P.length); await new Promise((r) => setTimeout(r, 0)); }
    // Time the heaviest views on the GPU (where the browser allows it) and start at the resolution
    // this device can really hold, instead of starting high and stuttering while the ladder steps down.
    const gl = renderer.getContext(), ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    if (!ext || opt.tier !== undefined || opt.keep) return;
    const qs = [];
    for (const i of [0, 3, 5].filter((i) => i < P.length)) { update(0, i, [], 1, 30); render(); const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); render(); gl.endQuery(ext.TIME_ELAPSED_EXT); qs.push(q); }
    const t0 = performance.now(), done = (q) => gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE);
    while (performance.now() - t0 < 1500 && !qs.every(done)) await new Promise((r) => setTimeout(r, 16));
    const ms = gl.getParameter(ext.GPU_DISJOINT_EXT) ? [] : qs.filter(done).map((q) => gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
    qs.forEach((q) => gl.deleteQuery(q));
    if (!ms.length) return;
    const worst = Math.max(...ms), d0 = L[lv].dpr, cost = (i) => worst * (L[i].dpr / d0) ** 2;  // GPU time follows the pixel count
    let i = lv; while (i < L.length - 2 && cost(i) > 15) i++; while (i > 0 && cost(i - 1) < 10) i--;
    if (i !== lv) { lv = i; size(); }
  }
  const ray = new THREE.Raycaster(), hit = V(0, 0, 0), plane = new THREE.Plane(V(0, 1, 0), 0);
  function touch(cx, cy) { ray.setFromCamera(new THREE.Vector2(cx / W * 2 - 1, 1 - cy / H * 2), cam); if (ray.ray.intersectPlane(plane, hit) && hit.distanceTo(cam.position) < 70) { ripple(hit.x, hit.z, 1); return true; } }
  function releaseLantern(name) {
    const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.textAlign = "center"; x.fillStyle = "#000";
    const w = name.trim().split(/\s+/), lines = w.length > 1 ? [w.slice(0, Math.ceil(w.length / 2)).join(" "), w.slice(Math.ceil(w.length / 2)).join(" ")] : [w[0]];
    let s = 150; const font = () => (x.font = `${s}px "Rozha One", serif`); font(); while (s > 40 && Math.max(...lines.map((l) => x.measureText(l).width)) > 440) { s -= 6; font(); }
    lines.forEach((l, i) => x.fillText(l, 256, 280 + (i - (lines.length - 1) / 2) * s * 1.05)); x.font = "90px serif"; x.fillText("❤", 256, 280 + s * lines.length * .9 + 40);
    const u = mine.material.uniforms; u.tName.value?.dispose(); u.tName.value = new THREE.CanvasTexture(c); u.uName.value = 1; mineT = 0;
  }
  return { update, render, size, adapt, warm, touch, ripple, releaseLantern, mouse, stops: P.length, DZ, cam, get level() { return lv; }, get quality() { return L[lv]; }, renderer };
}
