/* MAISON VÉRA · the bottle
   A heavy rectangular block of clear glass with a thick base, the perfume inside with a living surface,
   a brushed-metal collar and a round travertine cap, standing on a travertine plinth. All built in code. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { liquidVert, liquidFrag } from './shaders.js';
import { SCENTS } from './config.js';

export const BOTTLE_H = 2.18;   // glass base to cap top
export const BOTTLE_C = 1.05;   // pivot height

// travertine: warm stone with long pores and soft veins
function travertine(w, h, seed = 1, pores = 900, veins = 70) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  let s = seed * 9301;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  x.fillStyle = '#e6dac7'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < veins; i++) {       // soft horizontal veins
    const y = rnd() * h;
    x.fillStyle = `rgba(${170 + rnd() * 40 | 0},${150 + rnd() * 30 | 0},${120 + rnd() * 30 | 0},${.05 + rnd() * .08})`;
    x.fillRect(0, y, w, 2 + rnd() * 10);
  }
  for (let i = 0; i < pores; i++) {       // pores
    const px = rnd() * w, py = rnd() * h, l = 2 + rnd() * 16;
    x.fillStyle = `rgba(120,100,78,${.06 + rnd() * .14})`;
    x.beginPath(); x.ellipse(px, py, l, .6 + rnd() * 1.4, 0, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

/* ---------- the label: printed paper, one row per state (0 = house label, 1..4 = the perfumes) ---------- */
const LW = 768, LH = 816, ROWS = 5;
const INK = [
  { paper: '#fbf8f2', ink: '#24201d', acc: '#7d6b55' },
  { paper: '#fcfaf5', ink: '#24201d', acc: '#7d6b55' },
  { paper: '#fcf4f1', ink: '#3d2221', acc: '#a85f5e' },
  { paper: '#fcf6ea', ink: '#3a2a12', acc: '#a8741f' },
  { paper: '#1e1c1a', ink: '#efe8dc', acc: '#c9a96e' }
];
function drawLabels(c) {
  const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  const sp = v => { if ('letterSpacing' in x) x.letterSpacing = v + 'px'; };
  const line = (txt, y, font, col, ls = 0) => { x.font = font; x.fillStyle = col; sp(ls); x.fillText(txt, LW / 2 + ls / 2, y); };
  for (let r = 0; r < ROWS; r++) {
    const o = r * LH, k = INK[r], sc = SCENTS[r - 1];
    x.save(); x.translate(0, o);
    // paper with rounded corners, laid lines and a little tooth
    x.beginPath(); x.roundRect(6, 6, LW - 12, LH - 12, 22); x.fillStyle = k.paper; x.fill(); x.clip();
    for (let y = 0; y < LH; y += 7) { x.fillStyle = r === 4 ? 'rgba(255,255,255,.025)' : 'rgba(90,70,50,.035)'; x.fillRect(0, y, LW, 1); }
    for (let i = 0; i < 2600; i++) { x.fillStyle = r === 4 ? `rgba(255,255,255,${Math.random() * .05})` : `rgba(80,60,40,${Math.random() * .06})`; x.fillRect(Math.random() * LW, Math.random() * LH, 1.4, 1.4); }
    // double frame
    x.strokeStyle = k.acc; x.lineWidth = 1.4; x.strokeRect(40, 40, LW - 80, LH - 80);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    // monogram
    line('V', 146, 'italic 300 70px "Cormorant Garamond", serif', k.ink);
    line('MAISON VÉRA', 245, '500 34px Jost, sans-serif', k.ink, 14);
    line('PARIS', 288, '400 17px Jost, sans-serif', k.acc, 10);
    // rule with a diamond
    x.fillStyle = k.acc; x.fillRect(LW / 2 - 30, 334, 60, 1.2);
    if (sc) {
      let size = 104; const f = s => `italic 400 ${s}px "Cormorant Garamond", serif`;
      x.font = f(size); sp(0); while (x.measureText(sc.name).width > LW - 170) { size -= 4; x.font = f(size); }
      line(sc.name, 448, f(size), k.ink);
      line('N°0' + r, 540, '400 40px "Cormorant Garamond", serif', k.acc, 4);
      line(sc.notes[1][1].toUpperCase(), 604, '400 17px Jost, sans-serif', k.ink, 5);
    } else {
      line('Parfum', 448, 'italic 400 104px "Cormorant Garamond", serif', k.ink);
      line('Maison fondée en 1924', 540, 'italic 300 34px "Cormorant Garamond", serif', k.acc);
      line('GRASSE · PARIS', 604, '400 17px Jost, sans-serif', k.ink, 5);
    }
    x.fillStyle = k.acc; x.fillRect(LW / 2 - 40, 646, 80, 1.2);
    line('EAU DE PARFUM', 690, '400 21px Jost, sans-serif', k.ink, 9);
    line('75 ml  ℮  2.5 FL.OZ.', 732, '300 17px Jost, sans-serif', k.acc, 4);
    x.restore();
  }
}
function labelTexture() {
  const c = document.createElement('canvas'); c.width = LW; c.height = LH * ROWS;
  drawLabels(c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  // redraw once the fonts are in
  Promise.all([document.fonts.load('400 30px Jost'), document.fonts.load('italic 400 60px "Cormorant Garamond"'), document.fonts.load('500 30px Jost'), document.fonts.load('400 40px "Cormorant Garamond"')])
    .then(() => { drawLabels(c); t.needsUpdate = true; }).catch(() => {});
  return t;
}
// the wrap band: a paper ring around the shoulder, "MAISON VÉRA · PARIS" all the way round
function bandTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64;
  const draw = () => {
    const x = c.getContext('2d');
    x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 1024, 64);
    x.fillStyle = '#b39d7c'; x.fillRect(0, 6, 1024, 1.5); x.fillRect(0, 56.5, 1024, 1.5);
    x.fillStyle = '#4a4038'; x.font = '400 21px Jost, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if ('letterSpacing' in x) x.letterSpacing = '9px';
    x.fillText('MAISON VÉRA', 256, 33); x.fillText('PARIS · 1924', 768, 33);
    x.fillStyle = '#b39d7c'; [0, 512, 1024].forEach(p => { x.save(); x.translate(p, 32); x.rotate(Math.PI / 4); x.fillRect(-4, -4, 8, 8); x.restore(); });
  };
  draw();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  document.fonts.load('400 21px Jost').then(() => { draw(); t.needsUpdate = true; }).catch(() => {});
  return t;
}
// a strip that follows the rounded-rectangle outline of the glass
function ringGeo(W, D, r, y0, y1, repeats) {
  const pts = [], cs = [[W / 2 - r, -(D / 2 - r), -Math.PI / 2], [W / 2 - r, D / 2 - r, 0], [-(W / 2 - r), D / 2 - r, Math.PI / 2], [-(W / 2 - r), -(D / 2 - r), Math.PI]];
  // walk round the outline starting at the back centre, going towards +x
  pts.push([0, -(D / 2)]);
  cs.forEach(([cx, cz, a0]) => { for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } });
  pts.push([0, -(D / 2)]);
  let len = 0; const L = [0];
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(len); }
  const pos = [], uv = [], nor = [], idx = [];
  pts.forEach(([px, pz], i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    let nx = b[1] - a[1], nz = -(b[0] - a[0]); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    const u = L[i] / len * repeats;
    pos.push(px, y0, pz, px, y1, pz); nor.push(nx, 0, nz, nx, 0, nz); uv.push(u, 0, u, 1);
    if (i) { const q = i * 2; idx.push(q - 2, q, q - 1, q - 1, q, q + 1); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export function bottleKit({ mobile }) {
  const W = 1.0, H = 1.5, D = .62;
  const glassGeo = new RoundedBoxGeometry(W, H, D, mobile ? 3 : 5, .07).translate(0, H / 2, 0);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, thickness: 2.2, ior: 1.52,
    clearcoat: 1, clearcoatRoughness: 0, specularIntensity: 1, envMapIntensity: 1.1,
    attenuationColor: new THREE.Color('#eef0e6'), attenuationDistance: 2.6,
    dispersion: mobile ? 0 : .25
  });
  // the perfume: a smaller block sitting on the thick glass base
  const liquidGeo = new RoundedBoxGeometry(.8, 1.12, .42, 3, .05).translate(0, .24 + .56, 0);
  const neckGeo = new THREE.CylinderGeometry(.13, .14, .14, 32).translate(0, H + .07, 0);
  const metal = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d4c09a'), metalness: 1, roughness: .18, envMapIntensity: 1.4 });
  const collarGeo = new THREE.CylinderGeometry(.17, .17, .07, 48).translate(0, H + .15, 0);
  const capProfile = [[0, 0], [.27, 0], [.3, .025], [.3, .47], [.27, .5], [0, .5]].map(([r, y]) => new THREE.Vector2(r, y + H + .18));
  const capGeo = new THREE.LatheGeometry(capProfile, mobile ? 40 : 72);
  const stoneTex = travertine(1024, 512, 3, 90, 30);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, color: '#e9e2d6', bumpMap: stoneTex, bumpScale: .4, roughness: .62, metalness: 0, envMapIntensity: .9 });
  // label, wrap band, silk cord and a little tag
  const labTex = labelTexture();
  const LABW = .6, LABH = LABW * LH / LW, LABY = .74;
  const labelGeo = new THREE.PlaneGeometry(LABW, LABH).translate(0, LABY, D / 2 + .004);
  const labelBackGeo = new THREE.PlaneGeometry(LABW * .98, LABH * .98).rotateY(Math.PI).translate(0, LABY, D / 2 + .003);
  const paperBack = new THREE.MeshStandardMaterial({ color: '#e9e1d3', roughness: .95 });
  const bandMat = new THREE.MeshStandardMaterial({ map: bandTexture(), roughness: .85, envMapIntensity: .6 });
  const bandGeo = ringGeo(W + .008, D + .008, .074, 1.27, 1.345, 2);
  const silk = new THREE.MeshStandardMaterial({ color: '#d8cbb5', roughness: .38, metalness: .15, envMapIntensity: 1 });
  const cordGeo = new THREE.TorusGeometry(.148, .011, 10, 48).rotateX(Math.PI / 2);
  const tailGeo = new THREE.CylinderGeometry(.006, .006, .3, 6);
  const tagTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const draw = () => {
      const x = c.getContext('2d'); x.clearRect(0, 0, 256, 256);
      x.fillStyle = '#efe6d6'; x.beginPath(); x.arc(128, 128, 124, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#b39d7c'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 108, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#4a4038'; x.font = 'italic 300 120px "Cormorant Garamond", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('V', 128, 136);
    };
    draw();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    document.fonts.load('italic 300 60px "Cormorant Garamond"').then(() => { draw(); t.needsUpdate = true; }).catch(() => {});
    return t;
  })();
  const tagMat = new THREE.MeshStandardMaterial({ map: tagTex, roughness: .9, alphaTest: .5, side: THREE.DoubleSide });
  const tagGeo = new THREE.CircleGeometry(.075, 40);
  const plinthTex = travertine(1024, 512, 7, 140, 6);
  const plinthMat = new THREE.MeshStandardMaterial({ map: plinthTex, color: '#ddd6cb', bumpMap: plinthTex, bumpScale: .5, roughness: .75, metalness: 0, envMapIntensity: .6 });

  function make(color, plinthH = .55) {
    const root = new THREE.Group();     // positioned / scaled by main.js
    const pivot = new THREE.Group();    // spins
    root.add(pivot);
    const inner = new THREE.Group(); inner.position.y = -BOTTLE_C; pivot.add(inner);
    const uniforms = {
      uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(color) },
      uMix: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 1.26 }
    };
    inner.add(new THREE.Mesh(liquidGeo, new THREE.ShaderMaterial({ vertexShader: liquidVert, fragmentShader: liquidFrag, uniforms, side: THREE.DoubleSide, defines: { OCT: 3 } })));
    const glass = new THREE.Mesh(glassGeo, glassMat); glass.renderOrder = 2; inner.add(glass);
    inner.add(new THREE.Mesh(neckGeo, glassMat));
    inner.add(new THREE.Mesh(collarGeo, metal));
    inner.add(new THREE.Mesh(capGeo, stone));
    // label: picks a row of the atlas and wipes to the next one from the top down
    const lab = { uRA: { value: 0 }, uRB: { value: 0 }, uMix: { value: 0 } };
    const labMat = new THREE.MeshStandardMaterial({ map: labTex, color: '#d6cfc4', roughness: .9, metalness: 0, alphaTest: .5, envMapIntensity: .35 });
    labMat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, lab);
      sh.fragmentShader = 'uniform float uRA, uRB, uMix;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec2 luv = vMapUv;
        vec4 la = texture2D(map, vec2(luv.x, (luv.y + ${ROWS - 1}.0 - uRA) / ${ROWS}.0));
        vec4 lb = texture2D(map, vec2(luv.x, (luv.y + ${ROWS - 1}.0 - uRB) / ${ROWS}.0));
        float lm = smoothstep(-.04, .04, luv.y - 1.0 + uMix * 1.1);
        diffuseColor *= mix(la, lb, lm);`);
    };
    labMat.customProgramCacheKey = () => 'veraLabel';
    const labelMesh = new THREE.Mesh(labelGeo, labMat); labelMesh.renderOrder = 3; inner.add(labelMesh);
    inner.add(new THREE.Mesh(labelBackGeo, paperBack));
    const band = new THREE.Mesh(bandGeo, bandMat); band.renderOrder = 3; inner.add(band);
    // silk cord twice round the neck, two tails and a round tag
    const c1 = new THREE.Mesh(cordGeo, silk); c1.position.y = H + .05; inner.add(c1);
    const c2 = new THREE.Mesh(cordGeo, silk); c2.position.y = H + .085; c2.scale.setScalar(1.02); inner.add(c2);
    // the plinth does not spin with the bottle
    const plinth = new THREE.Mesh(new RoundedBoxGeometry(1.7, plinthH, 1.05, 2, .03).translate(0, -plinthH / 2 - BOTTLE_C, 0), plinthMat);
    root.add(plinth);
    return { root, pivot, uniforms, plinthH, lab };
  }
  return { make, glassMat };
}
