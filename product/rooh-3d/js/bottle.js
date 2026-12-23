/* ROOH · the attar bottle
   Hand-cut crystal (faceted lathe with offset rings = diamond facets), an inner attar with a living
   surface, a gold filigree cap with rubies, a jali sleeve and a gold foot. All built in code. */
import * as THREE from 'three';
import { liquidVert, liquidFrag } from './shaders.js';

const TAU = Math.PI * 2;
export const BOTTLE_H = 2.84;   // base to finial tip
export const BOTTLE_C = 1.36;   // visual centre (pivot height)

// crystal body: every other ring is turned half a facet, so the quads become diamond facets
function facetLathe(profile, segs) {
  const pos = [];
  const P = (j, i) => { const [r, y] = profile[j]; const a = (i + (j % 2 ? .5 : 0)) / segs * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const tri = (a, b, c) => {
    // face it outwards (away from a point inside the body)
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3 - .85, (a[2] + b[2] + c[2]) / 3];
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) pos.push(...a, ...c, ...b); else pos.push(...a, ...b, ...c);
  };
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < segs; i++) {
    if (j % 2 === 0) {          // ring j at i, ring j+1 at i + .5
      tri(P(j, i), P(j, i + 1), P(j + 1, i));
      tri(P(j + 1, i), P(j, i + 1), P(j + 1, i + 1));
    } else {                    // ring j at i + .5, ring j+1 at i
      tri(P(j, i), P(j, i + 1), P(j + 1, i + 1));
      tri(P(j + 1, i), P(j, i), P(j + 1, i + 1));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// gold filigree: little Mughal arches, dots and scrolls (white = metal)
function filigree(w, h, arches) {
  return canvasTex(w, h, (x, W, H) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineCap = 'round';
    x.lineWidth = H * .07; x.beginPath(); x.moveTo(0, H * .06); x.lineTo(W, H * .06); x.moveTo(0, H * .94); x.lineTo(W, H * .94); x.stroke();
    const cw = W / arches;
    for (let i = 0; i < arches; i++) {
      const cx = i * cw + cw / 2, base = H * .86, top = H * .2, hw = cw * .36;
      x.lineWidth = H * .045;
      x.beginPath();
      x.moveTo(cx - hw, base); x.lineTo(cx - hw, H * .5);
      x.quadraticCurveTo(cx - hw, top + H * .08, cx, top);
      x.quadraticCurveTo(cx + hw, top + H * .08, cx + hw, H * .5);
      x.lineTo(cx + hw, base); x.stroke();
      // inner scroll
      x.lineWidth = H * .03; x.beginPath(); x.arc(cx, H * .55, hw * .45, 0, TAU); x.stroke();
      x.beginPath(); x.arc(cx, H * .55, hw * .12, 0, TAU); x.fill();
      // dots between arches
      x.beginPath(); x.arc(i * cw, H * .5, H * .05, 0, TAU); x.fill();
      x.beginPath(); x.arc(i * cw, H * .25, H * .03, 0, TAU); x.fill();
    }
  });
}

export function bottleKit({ mobile }) {
  const segs = 10;
  // crystal body (r, y)
  const body = [[0, 0], [.5, 0], [.63, .08], [.75, .3], [.81, .58], [.77, .86], [.61, 1.1], [.39, 1.28], [.23, 1.4], [.19, 1.52], [.19, 1.64], [.23, 1.7]];
  const glassGeo = facetLathe(body, segs);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .03, transmission: 1, thickness: 1.1, ior: 1.56,
    flatShading: true, clearcoat: 1, clearcoatRoughness: 0, specularIntensity: 1, envMapIntensity: 1.5,
    iridescence: .35, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 500],
    attenuationColor: new THREE.Color('#fff1dc'), attenuationDistance: 4,
    dispersion: mobile ? 0 : .3
  });

  // the attar inside (smooth, a little smaller than the crystal)
  const liq = [[0, .07], [.45, .07], [.56, .13], [.67, .31], [.72, .58], [.68, .85], [.53, 1.07], [.33, 1.24], [.19, 1.36], [.15, 1.46]].map(([r, y]) => new THREE.Vector2(r, y));
  const liquidGeo = new THREE.LatheGeometry(liq, mobile ? 40 : 64);

  // gold: cap, collar, sleeve, foot
  const engr = filigree(1024, 128, 8);
  const gold = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d9a94e'), metalness: 1, roughness: .24, bumpMap: engr, bumpScale: 1.2, envMapIntensity: 1.3 });
  engr.repeat.set(1, 2.2);
  const goldPlain = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d9a94e'), metalness: 1, roughness: .2, envMapIntensity: 1.3 });
  const capProfile = [[0, 1.68], [.25, 1.68], [.28, 1.72], [.28, 1.83], [.22, 1.88], [.25, 1.93], [.33, 2.02], [.34, 2.09], [.27, 2.2], [.15, 2.32], [.1, 2.4], [.13, 2.46], [.075, 2.54], [.035, 2.72], [0, BOTTLE_H]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const capGeo = new THREE.LatheGeometry(capProfile, mobile ? 40 : 64);
  const collarGeo = new THREE.TorusGeometry(.205, .028, 12, 48);
  const footGeo = new THREE.TorusGeometry(.53, .03, 12, 64);
  const sleeveTex = filigree(2048, 160, 12);
  const sleeveMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d9a94e'), metalness: 1, roughness: .25, alphaMap: sleeveTex, alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  const sleeveGeo = new THREE.CylinderGeometry(.812, .822, .3, 72, 1, true);
  const ruby = new THREE.MeshStandardMaterial({ color: new THREE.Color('#c2122f'), metalness: .3, roughness: .08, emissive: new THREE.Color('#3a0008'), flatShading: true });
  const rubyGeo = new THREE.OctahedronGeometry(.055, 0);

  function make(color) {
    const root = new THREE.Group();     // positioned / scaled by main.js
    const pivot = new THREE.Group();    // spins
    root.add(pivot);
    const inner = new THREE.Group(); inner.position.y = -BOTTLE_C; pivot.add(inner);

    const uniforms = {
      uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(color) },
      uMix: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 1.2 }
    };
    const liquid = new THREE.Mesh(liquidGeo, new THREE.ShaderMaterial({ vertexShader: liquidVert, fragmentShader: liquidFrag, uniforms, side: THREE.DoubleSide, defines: { OCT: 3 } }));
    inner.add(liquid);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.renderOrder = 2;
    inner.add(glass);
    const cap = new THREE.Mesh(capGeo, gold); inner.add(cap);
    const collar = new THREE.Mesh(collarGeo, goldPlain); collar.rotation.x = Math.PI / 2; collar.position.y = 1.6; inner.add(collar);
    const foot = new THREE.Mesh(footGeo, goldPlain); foot.rotation.x = Math.PI / 2; foot.position.y = .02; inner.add(foot);
    const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat); sleeve.position.y = .6; inner.add(sleeve);
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(rubyGeo, ruby);
      const a = i / 4 * TAU;
      r.position.set(Math.cos(a) * .335, 2.055, Math.sin(a) * .335);
      r.scale.set(1, 1.3, .7); r.lookAt(0, 2.055, 0);
      inner.add(r);
    }
    return { root, pivot, uniforms };
  }
  return { make, glassMat };
}
