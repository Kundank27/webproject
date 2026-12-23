// Building blocks: arches, domes, flowers, flames, stone, water, sky.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Film-style colour grade, built into every material so phones get it without an extra pass
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", `
  vec3 filmC(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  vec3 CustomToneMapping( vec3 color ) {
    color=max(color,vec3(0.))*toneMappingExposure*.74; float L=dot(color,vec3(.2126,.7152,.0722));
    vec3 per=filmC(color); vec3 hue=color*(filmC(vec3(L)).x/max(L,1e-4)); hue=mix(hue,vec3(filmC(vec3(L)).x),smoothstep(.75,1.6,max(hue.r,max(hue.g,hue.b))));
    vec3 g=pow(clamp(mix(per,hue,.38),0.,1.),vec3(1./2.2));
    g=mix(g,g*g*(3.-2.*g),.34); float l=dot(g,vec3(.3,.59,.11));
    g+=vec3(-.006,.004,.032)*(1.-l)*(1.-l)*smoothstep(0.,.12,l); g+=vec3(.026,.008,-.03)*l*l;
    g=mix(vec3(l),g,1.1); g+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;
    return pow(clamp(g,0.,1.),vec3(2.2)); }`);

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = (h) => new THREE.Color(h);
let seed = 7;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const TAU = Math.PI * 2;

export const shared = {
  uTime: { value: 0 }, uLit: { value: -1 }, uGlow: { value: 0 },
  uGlowColor: { value: C("#ff9a3c") }, uFogD: { value: 0.006 },
};

/* ---------- shapes ---------- */
// Mughal cusped arch, left foot to right foot
export function archPoints(w, spring, h, foils = 9, amp = 0.05, n = 72) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = Math.PI * (1 - t);
    const bump = 1 - Math.abs(Math.sin(foils * Math.PI * t));
    const k = 1 - amp * 1.9 * Math.pow(bump, 1.6) * Math.min(1, Math.min(t, 1 - t) * 12);
    const x = Math.cos(a) * w / 2 * k;
    const c = Math.sin(a), peak = Math.pow(1 - Math.abs(Math.cos(a)), 3) * 0.16;
    out.push(new THREE.Vector2(x, spring + (h - spring) * (c * 0.86 * k + peak)));
  }
  return out;
}
export function archWall(W, H, w, spring, h, depth, foils = 9, base = -1, bevel = 0) {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, base); s.lineTo(-W / 2, H); s.lineTo(W / 2, H); s.lineTo(W / 2, base); s.lineTo(w / 2, base);
  archPoints(w, spring, h, foils).reverse().forEach((p) => s.lineTo(p.x, p.y));
  s.lineTo(-w / 2, base); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -depth / 2);
  return g;
}
export function archFace(w, spring, h, base = 0) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, base); archPoints(w, spring, h, 7, 0.05, 40).forEach((p) => s.lineTo(p.x, p.y)); s.lineTo(w / 2, base); s.closePath();
  return new THREE.ShapeGeometry(s);
}
export function archRing(w, spring, h, t = .14, foils = 9, base = 0) {   // slim gold moulding along an arch
  const p = [new THREE.Vector3(-w / 2, base, 0), ...archPoints(w, spring, h, foils, .05, foils * 12).map((q) => new THREE.Vector3(q.x, q.y, 0)), new THREE.Vector3(w / 2, base, 0)];
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, "catmullrom", .1), foils * 18, t, 6);
}
export function rangoli(cols, base = "#f6e7cf") {                       // flower-petal floor pattern
  const S = 1024, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d");
  x.fillStyle = base; x.fillRect(0, 0, S, S); x.translate(S / 2, S / 2);
  const rep = (n, f, off = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i + off) / n * TAU); f(i); x.restore(); } };
  const pet = (r0, r1, w, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, -r0); x.bezierCurveTo(w, -r0 - (r1 - r0) * .4, w * .7, -r0 - (r1 - r0) * .8, 0, -r1); x.bezierCurveTo(-w * .7, -r0 - (r1 - r0) * .8, -w, -r0 - (r1 - r0) * .4, 0, -r0); x.fill(); };
  const ring = (r, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
  const [a, b, d, e] = cols;
  ring(486, 26, a); rep(72, () => { x.fillStyle = b; x.beginPath(); x.arc(0, -486, 8, 0, TAU); x.fill(); });
  rep(24, () => { pet(330, 462, 48, a); pet(345, 440, 30, b); pet(360, 415, 14, d); }); rep(24, () => pet(400, 464, 15, e), .5);
  ring(322, 12, e); ring(300, 14, b);
  rep(16, () => { pet(150, 290, 46, d); pet(168, 268, 28, a); pet(185, 240, 13, b); }); rep(16, () => pet(222, 290, 15, e), .5);
  ring(142, 12, a); rep(12, () => { pet(20, 132, 32, b); pet(34, 108, 16, e); }); x.fillStyle = a; x.beginPath(); x.arc(0, 0, 28, 0, TAU); x.fill();
  const im = x.getImageData(0, 0, S, S), q = im.data; for (let i = 0; i < q.length; i += 4) { const n = .8 + Math.random() * .3; q[i] *= n; q[i + 1] *= n; q[i + 2] *= n; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
export const cyl = (r1, r2, h, seg, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y + h / 2, z);
export const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg);
export function dome(r, seg = 24) {
  const p = [[1.06, 0], [1.1, .05], [1.02, .1], [1.0, .16], [1.09, .38], [1.08, .58], [.96, .82], [.72, 1.05], [.42, 1.24], [.18, 1.38], [.06, 1.5], [.001, 1.52]];
  const g = lathe(p.map(([a, b]) => [a * r, b * r]), seg), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {      // melon ribs
    const x = pos.getX(i), z = pos.getZ(i), k = 1 + 0.035 * Math.cos(Math.atan2(z, x) * (seg / 2));
    pos.setX(i, x * k); pos.setZ(i, z * k);
  }
  g.computeVertexNormals(); return g;
}
export const finial = (r) => lathe([[.001, 0], [.16, .02], [.07, .14], [.2, .3], [.2, .38], [.06, .52], [.11, .64], [.05, .74], [.001, 1.1]].map(([a, b]) => [a * r, b * r]), 10);

// Gathers geometry with a flat colour each and merges into one mesh
export class Bag {
  constructor() { this.list = []; }
  add(g, color, m) { const paint = typeof color === "function" ? color : null;
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const raw = paint && g.attributes.position.clone(); if (m) g.applyMatrix4(m);
    const n = g.attributes.position.count, c = paint ? C("#fff") : C(color), a = new Float32Array(n * 3), q = paint && raw;
    for (let i = 0; i < n; i++) { if (paint) c.copy(paint(q.getX(i), q.getY(i), q.getZ(i))); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3)); this.list.push(g); return this;
  }
  at(g, color, x, y, z, ry = 0, s = 1) {
    return this.add(g, color, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s)));
  }
  mesh(mat) { const m = new THREE.Mesh(mergeGeometries(this.list), mat); m.castShadow = m.receiveShadow = true; this.list = []; return m; }
}

// Domed pavilion
export function chhatri(stone, gold, x, y, z, r, h, col = "#f2dfc6", n = 8, domeCol = "#f7ead8") {
  stone.at(cyl(r * 1.25, r * 1.3, h * .1, 8), col, x, y, z);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; stone.at(lathe([[.13, 0], [.13, .06], [.08, .1], [.075, .8], [.13, .92], [.15, 1]].map(([p, q]) => [p * r, q * h * .85]), 6), col, x + Math.cos(a) * r, y + h * .1, z + Math.sin(a) * r); }
  stone.at(cyl(r * 1.08, r * 1.5, h * .1, 8), col, x, y + h * .93, z);
  stone.at(cyl(r * 1.05, r * 1.05, h * .1, 8), col, x, y + h * 1.02, z);
  stone.at(dome(r * .98, 20), domeCol, x, y + h * 1.1, z);
  gold.at(finial(r * .75), "#ffc65c", x, y + h * 1.1 + r * 1.46, z);
}

/* ---------- materials ---------- */
export function stoneMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .25, ...opts });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlow = shared.uGlow; s.uniforms.uGlowColor = shared.uGlowColor;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vWN;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 wq = vec4(position,1.); vec3 nq = normal;
        #ifdef USE_INSTANCING
          wq = instanceMatrix*wq; nq = mat3(instanceMatrix)*nq;
        #endif
        vW = (modelMatrix*wq).xyz; vWN = normalize(mat3(modelMatrix)*nq);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vW; varying vec3 vWN; uniform float uGlow; uniform vec3 uGlowColor;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      float along = abs(vWN.x)>.6 ? vW.z : vW.x;
      float fy = mod(vW.y, 9.);
      float lod = clamp(1.-length(vW-cameraPosition)/150.,0.,1.);
      vec2 q = vec2(along, vW.y);
      diffuseColor.rgb *= .84 + .2*vn(q*.7) + .1*vn(q*5.)*lod;
      if (abs(vWN.y)<.5) {
        // carved frieze and stone courses
        float band = step(7.55,fy)*step(fy,8.45);
        vec2 b = vec2(fract(along*1.1)-.5,(fy-8.)*1.1);
        float petal = smoothstep(.03,-.03,abs(length(b*vec2(1.,.9))-.3)-.05)+smoothstep(.03,-.03,abs(b.x)+abs(b.y)-.13);
        diffuseColor.rgb *= 1.-band*petal*.42*lod;
        diffuseColor.rgb *= 1.-.3*lod*(smoothstep(.06,.0,abs(fy-7.5))+smoothstep(.06,.0,abs(fy-8.5)));
        diffuseColor.rgb *= 1.-.09*lod*smoothstep(.05,.0,abs(fract(vW.y*.9)-.5));
      }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float pool = pow(.5+.5*cos(along*1.45),2.)*.75+.35;
      float up = exp(-fy*.42)*pool + exp(-max(vW.y,0.)*.35)*.35;
      totalEmissiveRadiance += diffuseColor.rgb*uGlowColor*uGlow*up*(.35+.65*(1.-abs(vWN.y)));`);
  };
  return m;
}
export const goldMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .95, roughness: .3, envMapIntensity: 1.5, emissive: "#6b3506", emissiveIntensity: .3, side: THREE.DoubleSide });
export const clothMaterial = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide, envMapIntensity: .3 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*.16;"); };
  return m;
};

/* ---------- instanced collectors ---------- */
// Rendered flower images (img/flowers.webp, 4 x 3): real petals for the price of a flat card
const CELL = { orange: [0, 3], yellow: [2, 5], red: [1], blush: [4], ivory: [6], pink: [7], mogra: [8], leaf: [9] };
export const flowerTex = (() => { const t = new THREE.TextureLoader().load("img/flowers.webp", () => shared.onFlowers?.()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const kindOf = (hex, s) => {
  const h = {}; C(hex).getHSL(h, THREE.SRGBColorSpace); const d = h.h * 360;
  if (h.l > .82 || h.s < .2) return s > .24 ? "ivory" : "mogra"; if (d > 60 && d < 180) return "leaf"; if (d > 255 && d < 338) return "pink";
  if (d >= 338 || d < 9) return h.l > .7 ? "blush" : h.l > .6 ? "pink" : "red"; if (h.l > .72) return "blush"; return d > 38 ? "yellow" : "orange";
};
export class Flowers {
  constructor() { this.a = []; }
  add(x, y, z, s, c) { this.a.push([x, y, z, s, c]); }
  strand(x, y, z, len, cols, size = .2, gap = .32) { gap *= .74; for (let d = 0, i = 0; d < len; d += gap, i++) this.add(x, y - d, z, size * (d + gap >= len ? 1.6 : 1), cols[Math.floor(i / 2) % cols.length]); }
  swag(p, q, sag, cols, size = .22, gap = .33) {
    const n = Math.ceil(p.distanceTo(q) * 1.1 / (gap * .74));
    for (let i = 0; i <= n; i++) { const t = i / n; this.add(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t - sag * 4 * t * (1 - t), p.z + (q.z - p.z) * t, size, cols[Math.floor(i / 3) % cols.length]); }
  }
  build() {
    const g = new THREE.PlaneGeometry(1, 1), n = this.a.length, d = new Float32Array(n * 4);
    const bill = `vec3 bR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),bU=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),bF=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
      if(bU.y<0.){bU=-bU;bR=-bR;} float cs=cos(aF.y),sn=sin(aF.y); vec2 rp=mat2(cs,sn,-sn,cs)*position.xy;`;
    const mat = new THREE.MeshStandardMaterial({ map: flowerTex, roughness: .7, envMapIntensity: .25, alphaTest: .45, alphaToCoverage: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aF; varying vec2 vB;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv=(vec2(mod(aF.x,4.),2.-floor(aF.x/4.))+uv*.985+.0075)/vec2(4.,3.);")
        .replace("#include <begin_vertex>", bill + " vB=vec2(dot(rp.x*bR+rp.y*bU,vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),dot(rp.x*bR+rp.y*bU,vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]))); vec3 transformed=rp.x*bR+rp.y*bU+bF*aF.z;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vB;")
        .replace("#include <normal_fragment_maps>", "{ vec2 q=vB*1.7; normal=normalize(vec3(q,sqrt(max(.12,1.-dot(q,q))))); }")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.2;");
    };
    const m = new THREE.InstancedMesh(g, mat, n), M = new THREE.Matrix4();
    this.a.forEach(([x, y, z, s, c], i) => {
      const k = kindOf(c, s), cell = CELL[k], S = s * rnd(.92, 1.12) * (k === "leaf" ? 3.1 : k === "orange" || k === "yellow" ? 2.75 : k === "mogra" ? 2.9 : 2.5);
      m.setMatrixAt(i, M.makeScale(S, S, S).setPosition(x, y, z)); m.setColorAt(i, C("#fff").multiplyScalar(rnd(1, 1.3)));
      d.set([cell[Math.floor(rnd(cell.length))], rnd(TAU), rnd(-.12, .12)], i * 4);
    });
    g.setAttribute("aF", new THREE.InstancedBufferAttribute(d, 4));
    m.customDepthMaterial = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aF; varying vec2 vQ; void main(){ ${bill} vQ=position.xy; vec4 w=modelMatrix*instanceMatrix*vec4(rp.x*bR+rp.y*bU,1.); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: "#include <packing>\nvarying vec2 vQ; void main(){ if(length(vQ)>.36) discard; gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }" });
    m.castShadow = true; m.frustumCulled = false; return m;
  }
}

// Slanting shafts of daylight
export function rays(color, n = 6) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(2.4, 5), 34), new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime, c: { value: C(color) }, s: { value: rnd(9) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying vec2 u; uniform float uTime,s; uniform vec3 c; void main(){ float x=sin(u.x*3.14159); float f=x*x*smoothstep(0.,.5,u.y)*smoothstep(1.,.8,u.y)*(.7+.3*sin(uTime*.35+s*3.)); gl_FragColor=vec4(c*f*.12,1.);\n#include <colorspace_fragment>\n}" }));
    m.position.set(-11 + i * 4.6 + rnd(2), 11, rnd(-9, -2)); m.rotation.z = -.5; m.renderOrder = 7; g.add(m);
  }
  return g;
}

const BILL = `vec3 camR = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); camR.y=0.; camR=normalize(camR);`;

export class Flames {
  constructor() { this.a = []; }
  add(x, y, z, size = 1, delay = 0) { this.a.push([x, y, z, size, delay]); }
  build() {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1);
    g.index = b.index; g.setAttribute("position", b.attributes.position); g.setAttribute("uv", b.attributes.uv);
    const p = new Float32Array(this.a.length * 4), d = new Float32Array(this.a.length);
    this.a.forEach((f, i) => { p.set(f.slice(0, 4), i * 4); d[i] = f[4]; });
    g.setAttribute("aP", new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute("aD", new THREE.InstancedBufferAttribute(d, 1));
    g.instanceCount = this.a.length;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uTime: shared.uTime, uLit: shared.uLit, uFogD: shared.uFogD }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aP; attribute float aD; varying vec2 vU; varying float vI,vS,vF; uniform float uTime,uLit,uFogD;
        void main(){ ${BILL} vS=fract(aP.x*7.13+aP.z*3.7); vI=smoothstep(0.,1.1,uLit-aD); vU=uv*2.-1.;
          vec3 bob=vec3(0.,sin(uTime*1.1+vS*20.)*.03,0.);
          vec3 w=aP.xyz+bob+camR*position.x*aP.w*4.+vec3(0,1,0)*(position.y*4.+.42)*aP.w;
          vec4 mv=viewMatrix*vec4(w,1.); vF=exp(-pow(length(mv.xyz)*uFogD,2.)); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying vec2 vU; varying float vI,vS,vF; uniform float uTime;
        void main(){ if(vI<.002) discard; vec2 p=vU*2.; float t=uTime*6.+vS*40.;
          float fl=.88+.12*sin(t)*sin(t*.63+1.);
          p.y+=.42; float y=p.y/(.95*fl*vI+.001);
          float sway=(sin(t*.7+p.y*4.)*.05+sin(t*.31)*.04)*clamp(p.y,0.,1.);
          float w=.2*sqrt(clamp(y+.06,0.,1.))*pow(clamp(1.-y,0.,1.),.75)*1.55;
          float d=abs(p.x-sway)/max(w,.001);
          float body=smoothstep(1.,.25,d)*step(-.05,y)*step(y,1.);
          float core=smoothstep(.62,.0,d)*smoothstep(1.,.3,y)*step(-.05,y);
          float r=length(p-vec2(0.,.35)); float halo=exp(-r*2.1)*.55+exp(-r*5.)*.5;
          halo*=smoothstep(2.,1.1,length(vU*2.));
          vec3 c=vec3(1.,.42,.08)*body*1.5+vec3(1.,.86,.5)*core*2.2+vec3(1.,.45,.13)*halo*fl;
          gl_FragColor=vec4(c*vI*vF,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    m.frustumCulled = false; m.renderOrder = 5; return m;
  }
}

// Small lights: fairy lights, mirrors, embers. mode 0 twinkle, 1 rise, 2 mirror flash
export class Lights {
  constructor(mode = 0) { this.a = []; this.mode = mode; }
  add(x, y, z, size, color) { this.a.push([x, y, z, size, C(color)]); }
  build() {
    const n = this.a.length, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n * 2);
    this.a.forEach((l, i) => { p.set(l.slice(0, 3), i * 3); c.set([l[4].r, l[4].g, l[4].b], i * 3); s.set([l[3], rnd()], i * 2); });
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aS", new THREE.BufferAttribute(s, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uTime: shared.uTime, uPx: shared.uPx || (shared.uPx = { value: 800 }) }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 color; attribute vec2 aS; varying vec3 vC; varying float vA; uniform float uTime,uPx;
        void main(){ vec3 p=position; vA=1.;
          ${this.mode === 1 ? "float k=fract(aS.y+uTime*(.09+aS.y*.12)); p.y+=k*11.; p.x+=sin(k*9.+aS.y*30.)*k*2.2; p.z+=cos(k*7.+aS.y*50.)*k*1.6; vA=(1.-k)*smoothstep(0.,.05,k);"
          : this.mode === 2 ? "vA=.12+pow(max(0.,sin(uTime*(.8+aS.y*2.)+aS.y*60.)),14.)*2.4;"
          : "vA=.55+.45*sin(uTime*(1.+aS.y*2.)+aS.y*60.);"}
          vC=color; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(aS.x*uPx/-mv.z,1.,90.); }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard;
          float a=smoothstep(.32,.0,r)*1.6+pow(max(1.-r,0.),3.)*.55; gl_FragColor=vec4(vC*a*vA,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    m.renderOrder = 6; return m;
  }
}

/* ---------- sky ---------- */
export function makeSky() {
  const u = { uTop: { value: C("#000") }, uMid: { value: C("#000") }, uHor: { value: C("#000") }, uOrb: { value: V(0, .3, -1) }, uOrbC: { value: C("#fff") }, uOrbS: { value: .03 }, uStars: { value: 0 }, uTime: shared.uTime };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uTop,uMid,uHor,uOrb,uOrbC; uniform float uOrbS,uStars,uTime;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+3.7;a*=.5;}return s;}
      void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
        vec3 c=mix(uHor,uMid,smoothstep(0.,.24,y)); c=mix(c,uTop,smoothstep(.16,.75,y));
        vec2 q=d.xz/(d.y+.16); float cl=smoothstep(.45,.95,fbm(q*vec2(.9,1.7)+uTime*.006));
        c=mix(c,mix(uHor,uOrbC,.25)*1.05,cl*.3*smoothstep(.02,.2,y));
        float a=acos(clamp(dot(d,normalize(uOrb)),-1.,1.));
        float crater=mix(2.4,.74+.3*n(d.xy*46.),smoothstep(0.,.2,uStars));
        c+=uOrbC*((1.-smoothstep(uOrbS*.94,uOrbS+.0001,a))*1.15*crater*crater+exp(-a*9.)*mix(.6,.26,smoothstep(0.,.2,uStars))+exp(-a*3.)*mix(.16,.07,smoothstep(0.,.2,uStars)));
        vec2 sp=vec2(atan(d.x,-d.z)*60.,d.y*70.); vec2 id=floor(sp); float r=h(id);
        float st=smoothstep(.13,.0,length(fract(sp)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6))*step(.86,r);
        c+=vec3(.9,.93,1.)*st*uStars*(.62+.38*sin(uTime*(1.+r*2.)+r*90.))*smoothstep(.05,.3,y)*(1.-cl);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10; return { mesh: m, u };
}

/* ---------- water shader for Reflector ---------- */
export const waterShader = {
  name: "LakeWater",
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uDeep: { value: C("#04101c") }, uOrb: { value: V(0, 1, 0) }, uOrbC: { value: C("#fff") }, uFog: { value: C("#000") }, uFogD: { value: .006 },
    uRip: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)) },
  },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uDeep,uFog,uOrb,uOrbC; uniform float uTime,uFogD; uniform vec4 uRip[6]; varying vec4 vUv; varying vec3 vW;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float H(vec2 p){ return n(p*.55+uTime*vec2(.14,.22))*.55+n(p*1.5-uTime*vec2(.3,.12))*.28+n(p*4.2+uTime*vec2(.2,.5))*.1; }
    void main(){ vec2 p=vW.xz; float D=length(vW-cameraPosition); float e=.06+D*.004;
      float a=H(p); vec2 g=vec2(H(p+vec2(e,0.))-a,H(p+vec2(0.,e))-a)/e;
      for(int i=0;i<6;i++){ float t=uTime-uRip[i].z; if(t>0.&&t<5.){ vec2 q=p-uRip[i].xy; float r=length(q); float w=sin(r*7.-t*11.)*exp(-(r-t*1.7)*(r-t*1.7)*1.69)*exp(-t*.8); g+=normalize(q+.001)*w*1.7*uRip[i].w; } }
      float amp=.075/(1.+D*.028);
      vec2 uv=vUv.xy/vUv.w;
      vec2 o=vec2(g.x*.45,g.y*1.1)*amp;
      vec3 r=(texture2D(tDiffuse,uv+o).rgb*.5+texture2D(tDiffuse,uv+o*1.5+vec2(0.,.008)).rgb*.3+texture2D(tDiffuse,uv+o*.6-vec2(0.,.008)).rgb*.2);
      vec3 nrm=normalize(vec3(-g.x*.3,1.,-g.y*.3)); vec3 v=normalize(cameraPosition-vW);
      float fr=.12+.88*pow(clamp(1.-dot(nrm,v),0.,1.),2.6);
      vec3 c=mix(uDeep,r,clamp(fr,0.,.94)); c+=uDeep*a*.35;
      { vec3 n2=normalize(vec3(-g.x*.2,1.,-g.y*.2)); float sp=max(dot(reflect(-v,n2),normalize(uOrb)),0.); c+=uOrbC*(pow(sp,420.)*1.5+pow(sp,60.)*.1)*smoothstep(2.,14.,D); }
      c=mix(c,uFog,1.-exp(-pow(D*uFogD*.9,2.)));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
