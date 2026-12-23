// "On the poster": scrolling flies the camera down a tunnel of his real event flyers.
import * as THREE from 'three';
import { Player } from './player.js';

export function createTunnel(canvas, items, { onIndex } = {}) {
  const isMobile = () => innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#060404');
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 90);

  const GAP = 8;
  const loader = new THREE.TextureLoader();
  const planes = [];

  const vs = `varying vec2 vUv; uniform float uVel; uniform float uT;
    void main(){ vUv=uv; vec3 p=position; p.z += sin(uv.y*3.14159)*uVel*.9; p.x += sin(uv.y*6.28+uT)*uVel*.08;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const fs = `uniform sampler2D uMap; uniform float uVel, uA, uHas, uFocus; varying vec2 vUv;
    void main(){ float s=uVel*.01;
      vec3 c = uHas>.5 ? vec3(texture2D(uMap,vUv+vec2(s,0.)).r, texture2D(uMap,vUv).g, texture2D(uMap,vUv-vec2(s,0.)).b) : vec3(.06);
      c *= mix(.35, 1.04, uFocus);
      float e = smoothstep(0.,.01,vUv.x)*smoothstep(0.,.006,vUv.y)*smoothstep(0.,.01,1.-vUv.x)*smoothstep(0.,.006,1.-vUv.y);
      gl_FragColor=vec4(c*e, uA); }`;

  items.forEach((it, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: vs, fragmentShader: fs, transparent: true,
      uniforms: { uMap: { value: null }, uVel: { value: 0 }, uA: { value: 1 }, uHas: { value: 0 }, uFocus: { value: 0 }, uT: { value: 0 } }
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 24), mat);
    mesh.userData = { i, aspect: 0.553 };
    const load = () => loader.load(`img/flyers/${it.img}.jpg`, t => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      mat.uniforms.uMap.value = t; mat.uniforms.uHas.value = 1;
      mesh.userData.aspect = t.image.width / t.image.height; layout();
    });
    mesh.userData.load = load;
    scene.add(mesh); planes.push(mesh);
  });

  // glowing frames that make the tunnel
  const frameMat = c => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: new THREE.Color(c) }, uO: { value: 0.5 }, uS: { value: new THREE.Vector2(5, 3.5) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uO; uniform vec2 uS; varying vec2 vUv;
      void main(){ vec2 d = min(vUv, 1.-vUv) * uS; float e = min(d.x, d.y);
        float line = smoothstep(.03, .0, e); float glow = smoothstep(.3, .0, e)*.25;
        gl_FragColor = vec4(uC*(line+glow)*uO, 1.); }`
  });
  const rings = [];
  for (let i = 0; i < items.length * 2 + 6; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), frameMat(i % 4 === 0 ? '#ffd6d2' : '#ff1a25'));
    r.position.z = 6 - i * GAP / 2;
    scene.add(r); rings.push(r);
  }
  const SN = 300, sg = new THREE.BufferGeometry(), sp = new Float32Array(SN * 6);
  for (let i = 0; i < SN; i++) {
    const a = Math.random() * Math.PI * 2, rad = 4 + Math.random() * 6, z = 8 - Math.random() * (items.length * GAP + 16);
    sp.set([Math.cos(a) * rad, Math.sin(a) * rad * 0.8, z, Math.cos(a) * rad, Math.sin(a) * rad * 0.8, z - 0.7], i * 6);
  }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#ff6a6a', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending }));
  scene.add(streaks);

  let W = 1, H = 1;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const mob = isMobile();
    planes.forEach((m, i) => {
      // tall story posters fill the height; wider ones are held to the same width so they keep off the heading
      const a = m.userData.aspect, fh = (mob ? 2.85 : 4.3) * Math.min(1, 0.6 / a);
      m.scale.set(fh * a, fh, 1);
      const side = i % 2 ? 1 : -1;
      // desktop: flyers fly past on the right, the heading and the card stay readable on the left
      m.position.set(mob ? side * 0.18 : (side > 0 ? 2.05 : 1.35), mob ? 0.42 : -0.05, -i * GAP);
      m.rotation.y = mob ? -side * 0.05 : -0.1 - side * 0.08;
      m.userData.x = m.position.x;
    });
    const rw = mob ? 3.6 : 8.6, rh = mob ? 6.2 : 5.4;
    rings.forEach(r => { r.scale.set(rw, rh, 1); r.material.uniforms.uS.value.set(rw, rh); });
  }
  layout();
  addEventListener('resize', layout);

  let progress = 0, smooth = 0, vel = 0, visible = false, time = 0, last = performance.now(), idx = -1, loaded = false;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !loaded) { loaded = true; planes.forEach(p => p.userData.load()); }
  }, { rootMargin: '100% 0px' }).observe(canvas);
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
    const e = Math.min(1, Math.max(0, (fr - 0.3) / 0.4)), f = k + e * e * (3 - 2 * e); // hold on each flyer, glide between
    const camZ = (isMobile() ? 5.6 : 5.3) - f * GAP;
    const i0 = Math.max(0, Math.min(items.length - 1, Math.round(f)));
    const near = planes[i0];
    const mob = isMobile();
    camera.position.set((near.userData.x || 0) * (mob ? 0.5 : 0.3) + mx * 0.5, 0.1 - my * 0.3 + (mob ? 0.4 : 0), camZ);
    camera.lookAt(camera.position.x * (mob ? 0.6 : 1), mob ? 0.5 : 0.05, camZ - 10);
    camera.rotateZ(Math.max(-0.08, Math.min(0.08, vel * 0.03)));

    const lv = Player.level();
    planes.forEach((m, i) => {
      const d = Math.abs(f - i), u = m.material.uniforms;
      u.uVel.value = Math.max(-1.2, Math.min(1.2, vel)); u.uT.value = time;
      u.uFocus.value = THREE.MathUtils.lerp(u.uFocus.value, d < 0.45 ? 1 : 0, dt * 6);
      u.uA.value = Math.min(1, Math.max(0, (camZ - m.position.z - 0.8) / 2.2));
    });
    rings.forEach(r => {
      r.material.uniforms.uO.value = (0.42 + lv * 0.9) * Math.min(1, Math.max(0, (camZ - r.position.z) / 3));
      r.visible = r.position.z - camZ < 0.5;
    });
    streaks.material.opacity = 0.18 + Math.min(0.6, Math.abs(vel) * 0.5);
    if (i0 !== idx) { idx = i0; onIndex && onIndex(idx); }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { set progress(p) { progress = p; } };
}
