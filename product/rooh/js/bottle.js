/* ROOH · the attar bottle (the shape from the approved mockup)
   An octagonal cut-crystal body with diamond facets, the attar inside with a living surface,
   an engraved gold collar and a filigree dome crowned with a jewel. All built in code. */
import * as THREE from 'three';
import { liquidVert, liquidFrag } from './shaders.js';

const TAU = Math.PI * 2;
export const BOTTLE_H = 2.64;    // base to jewel tip
export const BOTTLE_C = 1.3;    // pivot height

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

// cut-crystal shading drawn over the glass: facets turned away go dark, facets that catch a lamp flash
const facetVert = `varying vec3 vP; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); vP = mv.xyz; gl_Position = projectionMatrix*mv; }`;
const facetFrag = `
varying vec3 vP;
uniform float uTime;
void main(){
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 v = normalize(-vP);
  if(dot(n, v) < 0.) n = -n;
  float nv = clamp(dot(n, v), 0., 1.);
  float dark = pow(1. - nv, 1.3);
  vec3 r = reflect(-v, n);
  float sp = pow(max(dot(r, normalize(vec3(.45, .55, .7))), 0.), 90.) + .8*pow(max(dot(r, normalize(vec3(-.65, .25, .55))), 0.), 120.)
           + .5*pow(max(dot(r, normalize(vec3(.1, .95, .2))), 0.), 60.);
  float h = fract(sin(dot(floor(n*40.), vec3(12.9, 78.2, 37.7)))*43758.5);
  float tw = .5 + .5*sin(uTime*1.3 + h*30.);
  vec3 col = vec3(1., .86, .62)*sp*1.5 + vec3(1., .9, .75)*h*tw*.12;
  float a = clamp(dark*.72 + sp*.4 + h*.08, 0., .9);
  gl_FragColor = vec4(col, a);
}`;

export function bottleKit({ mobile }) {
  // octagonal cut-crystal body: rings alternate by half a facet, so the long sides break into diamonds
  const body = [[0, 0], [.45, 0], [.52, .05], [.55, .17], [.55, .48], [.55, .79], [.55, 1.1], [.52, 1.23], [.41, 1.34], [.26, 1.42], [.2, 1.45]];
  const glassGeo = facetLathe(body, 8);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .02, transmission: 1, thickness: 1.1, ior: 1.56,
    flatShading: true, clearcoat: .6, clearcoatRoughness: 0, specularIntensity: 1, envMapIntensity: 1.3,
    iridescence: .1, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 500],
    attenuationColor: new THREE.Color('#fff1dc'), attenuationDistance: 4,
    dispersion: mobile ? 0 : .3
  });

  // the attar inside: an octagon a little smaller than the crystal
  const liq = [[0, .07], [.44, .07], [.48, .13], [.48, .6], [.48, 1.12], [.44, 1.22], [.34, 1.31], [.18, 1.38]].map(([r, y]) => new THREE.Vector2(r, y));
  const liquidGeo = new THREE.LatheGeometry(liq, 8);

  // gold: engraved collar, filigree dome, jewel
  const engr = filigree(1024, 160, 10);
  engr.repeat.set(1, 3.2);
  const gold = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8a55a'), metalness: 1, roughness: .26, bumpMap: engr, bumpScale: 1.6, envMapIntensity: 1.4 });
  const goldPlain = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8a55a'), metalness: 1, roughness: .2, envMapIntensity: 1.4 });
  const V = a => a.map(([r, y]) => new THREE.Vector2(r, y));
  const collarGeo = new THREE.LatheGeometry(V([[.19, 1.42], [.24, 1.43], [.25, 1.47], [.23, 1.49], [.23, 1.57], [.26, 1.59], [.26, 1.64], [.22, 1.66], [.19, 1.66]]), mobile ? 40 : 64);
  const domeGeo = new THREE.LatheGeometry(V([[0, 1.66], [.25, 1.66], [.28, 1.7], [.25, 1.74], [.28, 1.8], [.32, 1.91], [.335, 2.02], [.32, 2.13], [.27, 2.23], [.19, 2.31], [.12, 2.37], [.07, 2.41], [.09, 2.44], [.05, 2.48], [0, 2.5]]), mobile ? 48 : 72);
  const ringGeo = new THREE.TorusGeometry(.252, .016, 10, 64);
  const jewel = new THREE.MeshStandardMaterial({ color: new THREE.Color('#6a1f8a'), metalness: .25, roughness: .06, emissive: new THREE.Color('#1a0624'), flatShading: true });
  const jewelGeo = new THREE.OctahedronGeometry(.07, 0);
  const ruby = new THREE.MeshStandardMaterial({ color: new THREE.Color('#c2122f'), metalness: .3, roughness: .08, emissive: new THREE.Color('#3a0008'), flatShading: true });
  const rubyGeo = new THREE.OctahedronGeometry(.035, 0);

  const facetU = { uTime: { value: 0 } };
  const facetMat = new THREE.ShaderMaterial({ vertexShader: facetVert, fragmentShader: facetFrag, uniforms: facetU, transparent: true, depthWrite: false });

  function make(color) {
    const root = new THREE.Group();     // positioned / scaled by main.js
    const pivot = new THREE.Group();    // spins
    root.add(pivot);
    const inner = new THREE.Group(); inner.position.y = -BOTTLE_C; pivot.add(inner);
    const uniforms = {
      uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(color) },
      uMix: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 1.0 }
    };
    inner.add(new THREE.Mesh(liquidGeo, new THREE.ShaderMaterial({ vertexShader: liquidVert, fragmentShader: liquidFrag, uniforms, side: THREE.DoubleSide, defines: { OCT: 3 } })));
    const glass = new THREE.Mesh(glassGeo, glassMat); glass.renderOrder = 2; inner.add(glass);
    const cut = new THREE.Mesh(glassGeo, facetMat); cut.scale.setScalar(1.002); cut.renderOrder = 3; inner.add(cut);
    inner.add(new THREE.Mesh(collarGeo, goldPlain));
    inner.add(new THREE.Mesh(domeGeo, gold));
    const ring = new THREE.Mesh(ringGeo, goldPlain); ring.rotation.x = Math.PI / 2; ring.position.y = 1.8; inner.add(ring);
    const j = new THREE.Mesh(jewelGeo, jewel); j.position.y = 2.56; j.scale.set(1, 1.25, 1); inner.add(j);
    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(rubyGeo, ruby), a = i / 6 * TAU;
      r.position.set(Math.cos(a) * .33, 2.02, Math.sin(a) * .33); r.lookAt(0, 2.02, 0); r.scale.set(1, 1.3, .6);
      inner.add(r);
    }
    return { root, pivot, uniforms, facetU };
  }
  return { make, glassMat };
}
