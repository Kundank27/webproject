// Hero: a 3D turntable on a festival stage. Lasers and the record react to the music;
// drag the record to scratch.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Audio } from './audio.js';

const ACCENT = new THREE.Color('#ff5a1f');
const VIOLET = new THREE.Color('#7b5cff');

export function createHero(canvas, { onReady } = {}) {
  const isMobile = () => innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040406');
  scene.fog = new THREE.Fog('#040406', 18, 46);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const camBase = new THREE.Vector3(), camLook = new THREE.Vector3();

  const loader = new THREE.TextureLoader();
  const loads = [];
  const tex = url => { const p = new Promise(r => loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }, undefined, () => r(null))); loads.push(p); return p; };

  // ---------- backdrop: the arena photo, fixed to the camera so it always fills the frame ----------
  const backMat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, fog: false,
    uniforms: { uMap: { value: null }, uAspect: { value: 1 }, uImgA: { value: 1.6 }, uB: { value: 0 }, uOff: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.9999,1.); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uAspect, uImgA, uB; uniform vec2 uOff; varying vec2 vUv;
      void main(){ vec2 uv=vUv-.5; if(uAspect>uImgA) uv.y*=uImgA/uAspect; else uv.x*=uAspect/uImgA;
        uv = uv*.9 + .5 + uOff*.03;
        vec3 c = texture2D(uMap, uv).rgb;
        float v = smoothstep(1.1, .25, length((vUv-.5)*vec2(1.2,1.)));
        c *= (.36 + uB*.12) * v;
        c = mix(c, c*vec3(1.05,.9,1.15), .5);
        gl_FragColor = vec4(c, 1.); }`
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backMat);
  back.frustumCulled = false; back.renderOrder = -10;
  scene.add(back);
  tex('img/md/hero-arena.jpg').then(t => { if (t) { backMat.uniforms.uMap.value = t; backMat.uniforms.uImgA.value = t.image.width / t.image.height; } });

  // soft pool of light / shadow under the deck
  const poolC = document.createElement('canvas'); poolC.width = poolC.height = 256;
  const pc = poolC.getContext('2d'), pgr = pc.createRadialGradient(128, 128, 0, 128, 128, 128);
  pgr.addColorStop(0, 'rgba(0,0,0,.95)'); pgr.addColorStop(.55, 'rgba(0,0,0,.6)'); pgr.addColorStop(1, 'rgba(0,0,0,0)');
  pc.fillStyle = pgr; pc.fillRect(0, 0, 256, 256);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(poolC), transparent: true, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = -0.6;

  // ---------- turntable ----------
  const deck = new THREE.Group();
  scene.add(deck);
  deck.add(pool);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(6.4, 0.42, 4.9, 6, 0.12),
    new THREE.MeshPhysicalMaterial({ color: 0x050506, metalness: 0.25, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.35 }));
  plinth.position.set(0.55, -0.32, 0);
  deck.add(plinth);

  // brushed metal top plate edge line
  const trim = new THREE.Mesh(new RoundedBoxGeometry(6.44, 0.05, 4.94, 4, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x8a8a92, metalness: 1, roughness: 0.28 }));
  trim.position.set(0.55, -0.1, 0);
  deck.add(trim);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(2.16, 2.16, 0.16, 128),
    new THREE.MeshStandardMaterial({ color: 0x55565c, metalness: 1, roughness: 0.3 }));
  platter.position.y = -0.02;
  deck.add(platter);

  // strobe dots around the platter edge
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 1, roughness: 0.4 }), 120);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * Math.PI * 2;
    e.set(0, -a, 0); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(Math.cos(a) * 2.165, -0.02, Math.sin(a) * 2.165), q, new THREE.Vector3(1, 1, 1));
    dots.setMatrixAt(i, m4);
  }
  platter.add(dots);
  dots.position.y = 0.02;

  // the record
  const record = new THREE.Group();
  record.position.y = 0.075;
  deck.add(record);

  const gc = document.createElement('canvas'); gc.width = gc.height = 2048;
  const g = gc.getContext('2d');
  g.fillStyle = '#09090b'; g.fillRect(0, 0, 2048, 2048);
  const C = 1024, R = 1024, labelR = R * 0.37;
  const gaps = [0.47, 0.6, 0.72, 0.84];
  for (let r = labelR + 30; r < R - 10; r += 1.6) {
    const rr = r / R, gap = gaps.some(x => Math.abs(rr - x) < 0.008);
    const l = gap ? 4 : 10 + Math.random() * 9;
    g.strokeStyle = `rgb(${l},${l},${l + 2})`; g.lineWidth = 1;
    g.beginPath(); g.arc(C, C, r, 0, Math.PI * 2); g.stroke();
  }
  // lead-in / run-out
  g.strokeStyle = '#151518'; g.lineWidth = 18; g.beginPath(); g.arc(C, C, R - 14, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#060607'; g.beginPath(); g.arc(C, C, labelR + 28, 0, Math.PI * 2); g.fill();
  const grooveTex = new THREE.CanvasTexture(gc); grooveTex.colorSpace = THREE.SRGBColorSpace; grooveTex.anisotropy = 8;

  // anisotropy map: circular grooves make the classic light streak across vinyl
  const ac = document.createElement('canvas'); ac.width = ac.height = 256;
  const ag = ac.getContext('2d'), id = ag.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = x / 255 - 0.5, v = (1 - y / 255) - 0.5, L = Math.hypot(u, v) || 1;
    const i = (y * 256 + x) * 4;
    id.data[i] = (-v / L * 0.5 + 0.5) * 255; id.data[i + 1] = (u / L * 0.5 + 0.5) * 255; id.data[i + 2] = 255; id.data[i + 3] = 255;
  }
  ag.putImageData(id, 0, 0);
  const anisoTex = new THREE.CanvasTexture(ac); anisoTex.colorSpace = THREE.NoColorSpace;

  const vinylMat = new THREE.MeshPhysicalMaterial({
    map: grooveTex, color: 0xffffff, metalness: 0.3, roughness: 0.38,
    clearcoat: 1, clearcoatRoughness: 0.18, anisotropy: 0.9, anisotropyMap: anisoTex
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2, 160), vinylMat);
  disc.rotation.x = -Math.PI / 2;
  record.add(disc);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.035, 160, 1, true), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.5 }));
  rim.position.y = -0.017;
  record.add(rim);

  // label
  const lc = document.createElement('canvas'); lc.width = lc.height = 1024;
  const l = lc.getContext('2d');
  const grad = l.createRadialGradient(512, 512, 40, 512, 512, 512);
  grad.addColorStop(0, '#ff7a3a'); grad.addColorStop(1, '#e8400f');
  l.fillStyle = grad; l.beginPath(); l.arc(512, 512, 512, 0, Math.PI * 2); l.fill();
  l.strokeStyle = 'rgba(0,0,0,.35)'; l.lineWidth = 6; l.beginPath(); l.arc(512, 512, 470, 0, Math.PI * 2); l.stroke();
  l.fillStyle = '#0b0b0c';
  l.font = '800 210px Unbounded, Arial Black, sans-serif'; l.textAlign = 'center'; l.textBaseline = 'middle';
  l.fillText('RAAG', 512, 360);
  l.font = '600 46px "JetBrains Mono", monospace';
  l.fillText('SIDE A  \u00b7  33\u2153 RPM', 512, 690);
  l.font = '500 38px "JetBrains Mono", monospace';
  l.fillText('YAMAN \u00b7 124 BPM', 512, 760);
  l.save(); l.translate(512, 512);
  l.font = '600 30px "JetBrains Mono", monospace';
  const ring = 'MELODIC TECHNO \u00d7 INDIAN CLASSICAL \u00b7 KOSMIC GHATS \u00b7 MUMBAI \u00b7 ';
  for (let i = 0; i < ring.length; i++) { l.save(); l.rotate(i / ring.length * Math.PI * 2); l.fillText(ring[i], 0, -420); l.restore(); }
  l.restore();
  l.fillStyle = '#d8d8dc'; l.beginPath(); l.arc(512, 512, 22, 0, Math.PI * 2); l.fill();
  const labelTex = new THREE.CanvasTexture(lc); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.62, emissive: ACCENT, emissiveIntensity: 0.05 });
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.74, 96), labelMat);
  label.rotation.x = -Math.PI / 2; label.position.y = 0.002;
  record.add(label);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.15 }));
  spindle.position.y = 0.08;
  deck.add(spindle);

  // tonearm
  const metal = new THREE.MeshStandardMaterial({ color: 0xd2d3da, metalness: 1, roughness: 0.18 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1b1b1f, metalness: 0.8, roughness: 0.35 });
  const armPivot = new THREE.Group();
  armPivot.position.set(2.75, 0.05, -1.75);
  deck.add(armPivot);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.22, 48), darkMetal); base.position.y = -0.05; armPivot.add(base);
  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 32), metal); baseTop.position.y = 0.16; armPivot.add(baseTop);
  const armLift = new THREE.Group(); armLift.position.y = 0.28; armPivot.add(armLift);
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.55), new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.12, 0, -1.2), new THREE.Vector3(-0.55, 0, -2.4), new THREE.Vector3(-0.62, -0.02, -2.86)
  ]);
  armLift.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 80, 0.042, 16), metal));
  const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 40), darkMetal); cw.rotation.x = Math.PI / 2; cw.position.set(0, 0, 0.75); armLift.add(cw);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.5), darkMetal); head.position.set(-0.66, -0.05, -3.0); head.rotation.y = -0.35; armLift.add(head);
  const cart = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.22), new THREE.MeshStandardMaterial({ color: ACCENT, roughness: 0.4, emissive: ACCENT, emissiveIntensity: 0.25 }));
  cart.position.set(-0.68, -0.12, -3.02); cart.rotation.y = -0.35; armLift.add(cart);
  const finger = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.22), metal); finger.position.set(-0.5, -0.04, -3.2); finger.rotation.y = 0.6; armLift.add(finger);
  // rest (off the record) -> play (needle in the groove)
  const ARM_REST = 0.42, ARM_PLAY = 0.04;
  armPivot.rotation.y = ARM_REST; armLift.rotation.x = 0.06;

  // start/stop button + pitch fader + 45 button
  const btnMat = new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.6, roughness: 0.4, emissive: ACCENT, emissiveIntensity: 0 });
  const startBtn = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.08, 0.42, 3, 0.04), btnMat);
  startBtn.position.set(-1.95, -0.08, 2.05); deck.add(startBtn);
  const b45 = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.07, 0.26, 3, 0.03), darkMetal); b45.position.set(-1.2, -0.08, 2.12); deck.add(b45);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.7), new THREE.MeshStandardMaterial({ color: 0x020202 })); slot.position.set(3.2, -0.09, 0.95); deck.add(slot);
  const pitch = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.14, 0.22, 3, 0.04), metal); pitch.position.set(3.2, -0.02, 0.95); deck.add(pitch);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshBasicMaterial({ color: 0x331208 }));
  led.position.set(-2.55, -0.06, -2.1); deck.add(led);

  // ---------- lasers ----------
  const laserMat = color => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uColor: { value: color.clone() }, uI: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec2 vUv;
      void main(){ float core = pow(1.0-abs(vUv.x-.5)*2.0, 6.0); float fade = smoothstep(0.0,0.08,vUv.y)*pow(vUv.y, .6);
      gl_FragColor = vec4(uColor*(core*3.2+.25)*fade*uI, 1.); }`
  });
  const lasers = [];
  const laserGeo = new THREE.PlaneGeometry(0.42, 46, 1, 1); laserGeo.translate(0, -23, 0); // tip at the origin, beam points down -y
  const emitters = [-14, -9, -4.5, 0, 4.5, 9, 14];
  emitters.forEach((x, i) => {
    for (let k = 0; k < 2; k++) {
      const col = (i + k) % 3 === 0 ? VIOLET : ((i + k) % 3 === 1 ? ACCENT : new THREE.Color('#ffd28a'));
      const m = new THREE.Mesh(laserGeo, laserMat(col));
      m.position.set(x, 9, -20);
      m.userData = { base: x, ph: i * 1.7 + k * 2.3, sp: 0.35 + (i % 3) * 0.12, k };
      scene.add(m); lasers.push(m);
    }
  });

  // haze particles
  const N = isMobile() ? 500 : 1100;
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), ps = new Float32Array(N);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 34; pp[i * 3 + 1] = Math.random() * 12 - 0.5; pp[i * 3 + 2] = -Math.random() * 24 + 5; ps[i] = Math.random(); }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uB: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float seed; uniform float uT, uB, uPR; varying float vA;
      void main(){ vec3 p=position; p.y+=mod(uT*.18*(.3+seed),12.); if(p.y>11.5) p.y-=12.; p.x+=sin(uT*.3+seed*20.)*.4;
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(6.+seed*14.)*(1.+uB*.8)*uPR/(-mv.z)*4.;
      vA=(.25+seed*.5)*(1.+uB*.6); }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vec3(1.,.78,.6)*vA*pow(1.-d*2.,2.)*.35,1.); }`
  });
  scene.add(new THREE.Points(pg, dustMat));

  // ---------- lights ----------
  const key = new THREE.SpotLight(0xffb48a, 45, 30, 0.5, 0.7, 1.6);
  key.position.set(-5, 9, 4); key.target = deck; scene.add(key);
  const rimL = new THREE.SpotLight(VIOLET, 16, 30, 0.45, 0.8, 1.4);
  rimL.position.set(7, 3.5, -8); rimL.target = deck; scene.add(rimL);
  const streak = new THREE.PointLight(0xfff0e6, 2.5, 14, 1.4); streak.position.set(1.5, 4.5, 3.5); scene.add(streak);
  const pulse = new THREE.PointLight(ACCENT, 0, 9, 1.6); pulse.position.set(0, 1.4, 0); deck.add(pulse);
  scene.add(new THREE.AmbientLight(0x404060, 0.25));

  // ---------- post ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------- layout ----------
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    if (isMobile()) {
      camera.fov = 40; deck.position.set(-0.35, 0, 0.9); deck.rotation.y = -0.18; deck.scale.setScalar(0.8);
      camBase.set(0, 11.2, 9.4); camLook.set(0.1, 0, -0.9);
    } else {
      camera.fov = 30; deck.position.set(3.9, 0, 0.4); deck.rotation.y = -0.38; deck.scale.setScalar(0.9);
      camBase.set(0.6, 5.6, 12.2); camLook.set(1.4, 0.6, 0);
    }
    camera.updateProjectionMatrix();
  }
  layout();
  addEventListener('resize', layout);

  // ---------- interaction: scratch ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let angle = 0, omega = 0, motor = 0, motorTarget = 0.85, dragging = false, lastA = 0, lastT = 0, handOmega = 0, hover = false;
  const MOTOR = 3.49; // 33 1/3 rpm in rad/s
  const centerScreen = () => {
    const v = new THREE.Vector3(); record.getWorldPosition(v); v.project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width + r.left, y: (-v.y * 0.5 + 0.5) * r.height + r.top };
  };
  const hit = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects([disc, label]).length > 0;
  };
  const pointerAngle = (cx, cy) => { const c = centerScreen(); return Math.atan2(cy - c.y, cx - c.x); };
  let touchX = 0;
  canvas.addEventListener('pointermove', ev => {
    if (!dragging) {
      hover = ev.pointerType === 'mouse' && hit(ev.clientX, ev.clientY);
      document.body.classList.toggle('on-record', hover);
      return;
    }
    const now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
    let da;
    if (ev.pointerType === 'touch') { da = (ev.clientX - touchX) / 70; touchX = ev.clientX; }
    else { const a = pointerAngle(ev.clientX, ev.clientY); da = a - lastA; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; lastA = a; }
    angle -= da;
    handOmega = THREE.MathUtils.lerp(handOmega, da / dt, 0.5);
    lastT = now;
  });
  canvas.addEventListener('pointerdown', ev => {
    if (!hit(ev.clientX, ev.clientY)) return;
    dragging = true; handOmega = 0; lastT = performance.now();
    lastA = pointerAngle(ev.clientX, ev.clientY); touchX = ev.clientX;
    if (ev.pointerType !== 'touch') canvas.setPointerCapture(ev.pointerId);
    document.body.classList.add('scratching');
    if (!Audio.playing) Audio.play('yaman');
  });
  const up = () => { if (!dragging) return; dragging = false; document.body.classList.remove('scratching'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!dragging) document.body.classList.remove('on-record'); });

  let mx = 0, my = 0;
  addEventListener('pointermove', ev => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; }, { passive: true });

  // ---------- intro ----------
  const intro = { t: 0, arm: 0 };
  function playIntro() {
    const g = window.gsap;
    if (!g) { intro.t = 1; intro.arm = 1; return; }
    g.fromTo(intro, { t: 0 }, { t: 1, duration: 2.6, ease: 'expo.out' });
    g.to(intro, { arm: 1, duration: 1.4, delay: 0.7, ease: 'power3.inOut' });
  }

  // ---------- loop ----------
  let visible = true, last = performance.now(), time = 0, bassS = 0, scroll = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 }).observe(canvas);
  const io = { set scroll(v) { scroll = v; } };

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    time += dt;
    const lv = Audio.levels();
    bassS = THREE.MathUtils.lerp(bassS, lv.bass, lv.bass > bassS ? 0.6 : 0.12);
    const playing = !!Audio.playing;

    // motor and scratch physics
    motorTarget = playing ? 1 : 0.18;
    motor = THREE.MathUtils.lerp(motor, motorTarget, dt * (playing ? 3 : 1.2));
    if (dragging) {
      omega = handOmega; handOmega *= 0.85;
      Audio.setRate(Math.abs(omega) / MOTOR);
    } else {
      omega = THREE.MathUtils.lerp(omega, MOTOR * motor, dt * 4);
      angle -= omega * dt;
      if (playing) Audio.setRate(THREE.MathUtils.lerp(Audio.rate, 1, dt * 6));
    }
    record.rotation.y = angle;

    // tonearm: needle drops during intro, lifts when stopped
    const armT = intro.arm * (playing ? 1 : 0.82);
    armPivot.rotation.y = THREE.MathUtils.lerp(ARM_REST, ARM_PLAY - (playing ? Math.sin(time * 0.05) * 0.01 : 0), armT);
    armLift.rotation.x = THREE.MathUtils.lerp(armLift.rotation.x, playing ? 0 : 0.05, dt * 4);

    btnMat.emissiveIntensity = playing ? 0.5 + bassS * 0.6 : 0.05;
    led.material.color.set(playing ? 0xff5a1f : 0x331208);
    labelMat.emissiveIntensity = 0.05 + bassS * 0.2;
    pulse.intensity = bassS * 7;
    bloom.strength = 0.5 + bassS * 0.22;
    backMat.uniforms.uB.value = bassS; backMat.uniforms.uOff.value.set(mx, -my);
    backMat.uniforms.uAspect.value = camera.aspect;

    // lasers sweep; on the kick they flash and fan out
    lasers.forEach((m, i) => {
      const u = m.userData, s = playing ? 1 : 0.35;
      m.rotation.z = Math.sin(time * u.sp + u.ph) * (0.42 + (playing ? 0.12 : 0)) + (u.k ? 0.18 : -0.18);
      m.rotation.x = -0.55 + Math.sin(time * u.sp * 0.7 + u.ph * 1.3) * 0.12;
      m.material.uniforms.uI.value = (0.4 + bassS * 0.75 * s) * (0.75 + 0.25 * Math.sin(time * 2 + u.ph)) * (playing ? 1 : 0.55);
    });
    dustMat.uniforms.uT.value = time; dustMat.uniforms.uB.value = bassS;

    // camera: intro pull-back, mouse parallax and scroll dolly
    const t = intro.t;
    const startPos = new THREE.Vector3(camLook.x - 0.6, 2.2, camLook.z + 2.6);
    camera.position.lerpVectors(startPos, camBase, t);
    camera.position.x += mx * 0.9; camera.position.y += -my * 0.5 + scroll * 2.5; camera.position.z -= scroll * 3.5;
    const look = camLook.clone(); look.y -= scroll * 1.2;
    camera.lookAt(look);
    camera.position.addScaledVector(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0), bassS * 0.006);
    composer.render();
  }

  Promise.all(loads).then(() => { requestAnimationFrame(frame); onReady && onReady(); });
  return { playIntro, io };
}
