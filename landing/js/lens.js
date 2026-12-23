/* KAIRO · the lens
   A cinema prime built from primitives: anodised barrel, knurled focus ring, engraved scales,
   a brand-gradient ring, coated front glass, an iris and a glowing "world" behind it.
   Built along +Z: the front glass faces the camera when rotation is 0. */
import * as THREE from 'three';

const TAU = Math.PI * 2;

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// text printed around a cylinder band (u wraps around, v across)
function bandTex(items, { bg = '#0c0c0f', color = '#e9e6df', size = 46, accent = null, font = '600 46px "Inter Tight", Arial, sans-serif' } = {}) {
  return canvasTex(4096, 128, (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.font = font.replace('46px', size + 'px'); x.textAlign = 'center'; x.textBaseline = 'middle';
    items.forEach(([u, txt, col]) => { x.fillStyle = col || color; x.fillText(txt, u * W, H / 2 + 2); });
    if (accent) { x.fillStyle = accent; x.fillRect(W * .5 - 5, 0, 10, 22); }
  });
}

export function buildLens({ mobile }) {
  const lens = new THREE.Group();
  const seg = mobile ? 72 : 128;
  const metal = new THREE.MeshStandardMaterial({ color: 0x111114, metalness: .85, roughness: .38 });
  const satin = new THREE.MeshStandardMaterial({ color: 0x1b1b20, metalness: .7, roughness: .5 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xcfd2d8, metalness: 1, roughness: .16 });

  // cylinder along Z helper (three's cylinders run along Y)
  const cyl = (r1, r2, len, mat, z, open = false) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, seg, 1, open), mat);
    m.rotation.x = Math.PI / 2; m.position.z = z; lens.add(m); return m;
  };

  /* ---- barrel, front to back (front face at z = 0) ---- */
  // front ring with engraved name plate on its face
  const faceTex = canvasTex(1024, 1024, (x, W) => {
    x.fillStyle = '#0d0d10'; x.fillRect(0, 0, W, W);
    x.translate(W / 2, W / 2); x.fillStyle = '#d9d6cf';
    x.font = '600 34px "Inter Tight", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const txt = 'KAIRO  ·  CINE PRIME  35mm  1:1.4  ·  MADE FOR MOMENTS  ·  ø82  ·  ', R = 445;
    let a = -Math.PI / 2 - .2;
    for (const ch of txt) {
      const w = x.measureText(ch).width; a += w / 2 / R;
      x.save(); x.rotate(a); x.translate(0, -R); x.fillText(ch, 0, 0); x.restore();
      a += w / 2 / R;
      if (a > Math.PI * 1.5 - .25) break;
    }
  });
  const face = new THREE.Mesh(new THREE.RingGeometry(.98, 1.25, seg, 1), new THREE.MeshStandardMaterial({ map: faceTex, metalness: .6, roughness: .45 }));
  face.position.z = 0; lens.add(face);
  cyl(1.25, 1.25, .3, metal, -.15);
  // inner lip (a chrome edge around the glass)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.985, .02, 12, seg), chrome); lip.position.z = .005; lens.add(lip);

  // focus ring: rubber knurling
  const knurl = canvasTex(2048, 64, (x, W, H) => {
    for (let i = 0; i < W; i += 16) { const g = x.createLinearGradient(i, 0, i + 16, 0); g.addColorStop(0, '#1a1a1e'); g.addColorStop(.5, '#3a3a40'); g.addColorStop(1, '#141417'); x.fillStyle = g; x.fillRect(i, 0, 16, H); }
  });
  knurl.wrapS = THREE.RepeatWrapping;
  const focusRing = new THREE.Group(); lens.add(focusRing);
  const fr = new THREE.Mesh(new THREE.CylinderGeometry(1.31, 1.31, .62, seg * 2, 1), new THREE.MeshStandardMaterial({ map: knurl, bumpMap: knurl, bumpScale: 2.2, metalness: .2, roughness: .7, color: 0xffffff }));
  fr.rotation.x = Math.PI / 2; fr.position.z = -.66; focusRing.add(fr);

  // distance scale (turns with the focus ring)
  const distTex = bandTex([[.42, '∞'], [.455, '10'], [.49, '5'], [.525, '3'], [.56, '2'], [.595, '1.5'], [.63, '1.2'], [.665, '1 m'],
    [.2, 'ft'], [.25, '∞'], [.29, '30'], [.33, '15'], [.37, '8']], { size: 40 });
  const dist = new THREE.Mesh(new THREE.CylinderGeometry(1.215, 1.215, .2, seg, 1), new THREE.MeshStandardMaterial({ map: distTex, metalness: .5, roughness: .45 }));
  dist.rotation.x = Math.PI / 2; dist.position.z = -1.08; focusRing.add(dist);

  // index line + brand ring (the signature: a thin KAIRO gradient ring)
  const brandMat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uTime; varying vec3 vP;
      vec3 brand(float h){ h=fract(h); vec3 c1=vec3(.62,.5,1.),c2=vec3(.35,.9,1.),c3=vec3(1.,.66,.55),c4=vec3(.98,.82,.5);
        if(h<.25) return mix(c1,c2,h*4.); if(h<.5) return mix(c2,c3,(h-.25)*4.); if(h<.75) return mix(c3,c4,(h-.5)*4.); return mix(c4,c1,(h-.75)*4.); }
      void main(){ float a=atan(vP.y,vP.x)/6.28318; gl_FragColor=vec4(brand(a+uTime*.05)*2.2,1.); }`
  });
  const brandRing = new THREE.Mesh(new THREE.TorusGeometry(1.236, .022, 10, seg * 2), brandMat);
  brandRing.position.z = -1.22; lens.add(brandRing);
  cyl(1.22, 1.22, .1, satin, -1.24);

  // aperture ring
  const apTex = bandTex([[.4, '1.4', '#f0b48a'], [.44, '2'], [.48, '2.8'], [.52, '4'], [.56, '5.6'], [.6, '8'], [.64, '11'], [.68, '16'], [.9, 'KAIRO'], [.1, 'CINE']], { size: 38 });
  const ap = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .34, seg, 1), new THREE.MeshStandardMaterial({ map: apTex, metalness: .6, roughness: .42 }));
  ap.rotation.x = Math.PI / 2; ap.position.z = -1.46; lens.add(ap);
  // model plate on the barrel
  const plateTex = bandTex([[.5, 'KAIRO  35 mm  CINE'], [.0, 'MADE IN INDIA']], { size: 44, font: '700 46px Syne, "Arial Black", sans-serif' });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, .3, seg, 1), new THREE.MeshStandardMaterial({ map: plateTex, metalness: .75, roughness: .35 }));
  plate.rotation.x = Math.PI / 2; plate.position.z = -1.8; lens.add(plate);
  cyl(1.16, 1.02, .16, metal, -2.03);
  // rear mount
  cyl(.96, .96, .26, chrome, -2.24);
  cyl(.86, .86, .1, metal, -2.42);

  /* ---- inside: dark tube, the "world" plate and the iris ---- */
  const tube = cyl(.97, .97, 2.2, new THREE.MeshStandardMaterial({ color: 0x050506, roughness: .9, metalness: 0, side: THREE.BackSide }), -1.1, true);
  tube.renderOrder = 0;
  const worldMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true });
  const world = new THREE.Mesh(new THREE.CircleGeometry(.97, 64), worldMat);
  world.position.z = -1.9; lens.add(world);

  const irisMat = new THREE.ShaderMaterial({
    // opaque on purpose: the glass only refracts opaque objects
    uniforms: { uOpen: { value: .6 }, uRot: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uOpen, uRot; varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.; float r=length(p); if(r>1.) discard;
        float N=9., seg=6.28318/N; float a=atan(p.y,p.x)+uRot;
        float ang=mod(a,seg)-seg*.5; float d=r*cos(ang);
        float hole=mix(.16,.9,uOpen);
        float edge=smoothstep(hole-.01,hole+.01,d);
        if(edge<.5) discard;
        float s=fract((a+r*2.4)/seg);
        vec3 c=vec3(.025,.025,.03)+vec3(.05)*smoothstep(.0,.08,s)*smoothstep(.2,.0,s);
        c+=vec3(.12)*smoothstep(.03,0.,abs(d-hole-.012));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const iris = new THREE.Mesh(new THREE.CircleGeometry(.97, 64), irisMat);
  iris.position.z = -1.2; lens.add(iris);

  /* ---- glass: coated front element (refracts what is behind it) and an inner element ---- */
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, thickness: .9, ior: 1.52,
    iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 620],
    clearcoat: 1, clearcoatRoughness: 0, specularIntensity: 1, envMapIntensity: 1.6
  });
  const R = 1.55, a = .975, h = R - Math.sqrt(R * R - a * a), th = Math.asin(a / R);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R, seg, 32, 0, TAU, 0, th), glassMat);
  cap.rotation.x = Math.PI / 2; cap.position.z = -R + h - .08; lens.add(cap);
  const cap2 = new THREE.Mesh(new THREE.SphereGeometry(1.1, seg, 24, 0, TAU, 0, Math.asin(.9 / 1.1)), glassMat);
  cap2.rotation.x = Math.PI / 2; cap2.position.z = -1.1 + (1.1 - Math.sqrt(1.1 * 1.1 - .81)) - .75; lens.add(cap2);

  // centre the lens on its middle so it spins around itself
  lens.children.forEach(c => { c.position.z += 1.2; });

  const root = new THREE.Group(); root.add(lens);
  return {
    root, lens, focusRing,
    setOpen: v => { irisMat.uniforms.uOpen.value = v; },
    setWorld: tex => { worldMat.map = tex; worldMat.needsUpdate = true; },
    tick: t => { brandMat.uniforms.uTime.value = t; irisMat.uniforms.uRot.value = t * .03; }
  };
}
