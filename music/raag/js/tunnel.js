// "Live" section: scroll flies the camera through a tunnel of gig photos.
import * as THREE from 'three';
import { Audio } from './audio.js';

export function createTunnel(canvas, items, { onIndex } = {}) {
  const isMobile = () => innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050507');
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);

  const GAP = 9;
  const loader = new THREE.TextureLoader();
  const planes = [];

  const vs = `varying vec2 vUv; uniform float uVel; uniform float uT;
    void main(){ vUv=uv; vec3 p=position; p.z += sin(uv.x*3.14159)*uVel*1.4; p.y += sin(uv.x*6.28+uT)*uVel*.15;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const fs = `uniform sampler2D uMap; uniform float uVel, uA, uHas, uFocus; uniform vec2 uScale; varying vec2 vUv;
    void main(){ vec2 uv=(vUv-.5)*uScale+.5; float s=uVel*.012;
      vec3 c = uHas>.5 ? vec3(texture2D(uMap,uv+vec2(s,0.)).r, texture2D(uMap,uv).g, texture2D(uMap,uv-vec2(s,0.)).b) : vec3(.08);
      c *= mix(.45, 1.08, uFocus);
      float edge = smoothstep(0.,.012,vUv.x)*smoothstep(0.,.012,vUv.y)*smoothstep(0.,.012,1.-vUv.x)*smoothstep(0.,.012,1.-vUv.y);
      gl_FragColor=vec4(c*edge, uA); }`;

  items.forEach((it, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: vs, fragmentShader: fs, transparent: true,
      uniforms: { uMap: { value: null }, uVel: { value: 0 }, uA: { value: 1 }, uHas: { value: 0 }, uFocus: { value: 0 }, uScale: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 } }
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 1), mat);
    mesh.userData = { i, aspect: 1.5 };
    loader.load(`img/md/${it.img}.jpg`, t => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      mat.uniforms.uMap.value = t; mat.uniforms.uHas.value = 1;
      mesh.userData.aspect = t.image.width / t.image.height; layout();
    });
    scene.add(mesh); planes.push(mesh);
  });

  // glowing rectangular frames that make the tunnel
  const frameMat = c => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: new THREE.Color(c) }, uO: { value: 0.5 }, uS: { value: new THREE.Vector2(5, 3.5) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uO; uniform vec2 uS; varying vec2 vUv;
      void main(){ vec2 d = min(vUv, 1.-vUv) * uS; float e = min(d.x, d.y);
        float line = smoothstep(.03, .0, e) ; float glow = smoothstep(.25, .0, e)*.25;
        gl_FragColor = vec4(uC*(line+glow)*uO, 1.); }`
  });
  const rings = [];
  for (let i = 0; i < items.length * 3 + 6; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), frameMat(i % 3 === 0 ? '#ff5a1f' : '#7b5cff'));
    r.position.z = 6 - i * GAP / 3;
    scene.add(r); rings.push(r);
  }
  // streaks of light flying past
  const SN = 260, sg = new THREE.BufferGeometry(), sp = new Float32Array(SN * 6);
  for (let i = 0; i < SN; i++) {
    const a = Math.random() * Math.PI * 2, rad = 4 + Math.random() * 6, z = 8 - Math.random() * (items.length * GAP + 16);
    sp.set([Math.cos(a) * rad, Math.sin(a) * rad * 0.7, z, Math.cos(a) * rad, Math.sin(a) * rad * 0.7, z - 0.6], i * 6);
  }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#ffd2b0', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
  scene.add(streaks);

  let W = 1, H = 1;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const mob = isMobile();
    planes.forEach((m, i) => {
      const a = m.userData.aspect;
      // frame: fixed box; photo is cover-fitted inside it
      const fh = mob ? 3.3 : 3.1, fw = mob ? 2.5 : 4.6;
      m.scale.set(fw, fh, 1);
      const boxA = fw / fh;
      m.material.uniforms.uScale.value.set(a > boxA ? boxA / a : 1, a > boxA ? 1 : a / boxA);
      const side = i % 2 ? 1 : -1;
      m.position.set(mob ? side * 0.35 : side * 1.6, mob ? 0.35 : 0.1, -i * GAP);
      m.rotation.y = mob ? -side * 0.06 : -side * 0.14;
      m.userData.x = m.position.x;
    });
    const rw = mob ? 3.6 : 7.6, rh = mob ? 5.6 : 4.4;
    rings.forEach(r => { r.scale.set(rw, rh, 1); r.material.uniforms.uS.value.set(rw, rh); });
  }
  layout();
  addEventListener('resize', layout);

  let progress = 0, smooth = 0, vel = 0, visible = false, time = 0, last = performance.now(), idx = -1;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
  let mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    time += dt;
    const prev = smooth;
    smooth += (progress - smooth) * Math.min(1, dt * 5);
    vel += ((smooth - prev) / Math.max(dt, 0.001) * 3 - vel) * 0.15;
        
    const raw = smooth * (items.length - 1), k = Math.floor(raw), fr = raw - k;
    const e = Math.min(1, Math.max(0, (fr - 0.3) / 0.4)), f = k + e * e * (3 - 2 * e); // hold on each photo, glide between
    const camZ = (isMobile() ? 5.4 : 5.2) - f * GAP;
    const i0 = Math.max(0, Math.min(items.length - 1, Math.round(f)));
    const near = planes[i0];
    camera.position.set((near.userData.x || 0) * 0.55 + mx * 0.6, 0.1 - my * 0.35, camZ);
    camera.lookAt(camera.position.x * 0.6, 0.05, camZ - 10);
    camera.rotateZ(Math.max(-0.08, Math.min(0.08, vel * 0.03)));

    const lv = Audio.levels();
    planes.forEach((m, i) => {
      const d = Math.abs(f - i);
      const u = m.material.uniforms;
      u.uVel.value = Math.max(-1.2, Math.min(1.2, vel)); u.uT.value = time;
      u.uFocus.value = THREE.MathUtils.lerp(u.uFocus.value, d < 0.45 ? 1 : 0, dt * 6);
      u.uA.value = Math.min(1, Math.max(0, (camZ - m.position.z - 0.8) / 2.2));
    });
    rings.forEach((r, i) => {
      r.material.uniforms.uO.value = (0.35 + lv.bass * 0.9) * Math.min(1, Math.max(0, (camZ - r.position.z) / 3));
      const z = r.position.z - camZ;
      r.visible = z < 0.5;
    });
    streaks.position.z = 0;
    streaks.material.opacity = 0.2 + Math.min(0.6, Math.abs(vel) * 0.5);
    if (i0 !== idx) { idx = i0; onIndex && onIndex(idx); }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { set progress(p) { progress = p; } };
}
