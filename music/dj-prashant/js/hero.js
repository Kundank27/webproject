// Hero: the press-kit cover, live. Prashant in a red room, red chrome loops around him,
// smoke with the lava-crack texture, stage beams and lasers that hit on the beat.
// Drag anywhere on the hero to spin the loops.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Player } from './player.js';

export function createHero(canvas, { onReady } = {}) {
  const isMobile = () => innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.9;

  const loader = new THREE.TextureLoader();
  const loads = [];
  const tex = url => { const p = new Promise(r => loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }, undefined, () => r(null))); loads.push(p); return p; };

  // ---------- backdrop: smoke, lava cracks and two stage lights, all in one shader ----------
  const backMat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { uT: { value: 0 }, uB: { value: 0 }, uAspect: { value: 1 }, uIntro: { value: 0 }, uM: { value: new THREE.Vector2() }, uMob: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.9999,1.); }',
    fragmentShader: `uniform float uT, uB, uAspect, uIntro, uMob; uniform vec2 uM; varying vec2 vUv;
      float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
      vec2 vor(vec2 p){ vec2 n=floor(p), f=fract(p); float d1=8., d2=8.;
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=vec2(hash(n+g),hash(n+g+17.3));
          o = .5+.45*sin(uT*.15+6.2831*o); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){d2=d1;d1=d;} else if(d<d2) d2=d; }
        return vec2(sqrt(d1),sqrt(d2)); }
      void main(){
        vec2 p = (vUv-.5)*vec2(uAspect,1.) + uM*.015;
        float t = uT;
        vec2 q = vec2(fbm(p*1.5+vec2(0.,t*.05)), fbm(p*1.5+vec2(5.2,-t*.04)));
        float sm = fbm(p*2.1 + q*1.7 + vec2(t*.025,0.));
        float body = smoothstep(1.05, .0, length(p*vec2(.75,1.05) - vec2(0.,-.02)));
        float smoke = pow(sm,1.5)*(.3+body*1.1);
        vec2 v = vor(p*(7.5+uMob*3.) + q*1.4);
        float seam = smoothstep(.075, .0, v.y-v.x);
        float crack = seam * smoothstep(.38,.78,sm) * (.25+body);
        float beams = 0.;
        for(int k=0;k<2;k++){
          float s = k==0 ? -1. : 1.;
          vec2 o = vec2(s*max(.42, uAspect*.36), .66);
          vec2 d = normalize(vec2(-s*.26, -1.));
          vec2 rel = p-o; float along = dot(rel,d); vec2 perp = rel-d*along;
          float w = .025 + along*.2;
          beams += exp(-pow(length(perp)/w,2.)) * smoothstep(0.,.2,along) * exp(-along*1.2);
        }
        vec3 red = vec3(.7,.015,.03);
        vec3 col = vec3(.006,.001,.0015);
        col += red*smoke*(.5+uB*.55);
        col += vec3(1.,.07,.06)*crack*(.55+uB*1.3);
        col += vec3(1.,.16,.14)*beams*(.9+uB*.9);
        col *= smoothstep(1.3,.25,length((vUv-.5)*vec2(1.25,1.)));
        gl_FragColor = vec4(col*uIntro,1.);
      }`
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backMat);
  back.frustumCulled = false; back.renderOrder = -10;
  scene.add(back);

  // ---------- the neon frame behind him (the angular shape from his press kit) ----------
  const frame = new THREE.Group();
  const frameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.12, 0.14), toneMapped: false });
  const bar = (a, b, w) => {
    const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.PlaneGeometry(d.length() + w, w), frameMat);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.rotation.z = Math.atan2(d.y, d.x); frame.add(m);
  };
  const P = (x, y) => new THREE.Vector3(x, y, 0);
  const outline = [P(-2.9, -1.6), P(3.0, -1.6), P(4.2, 2.6), P(-1.7, 2.6)];
  outline.forEach((a, i) => bar(a, outline[(i + 1) % 4], 0.05));
  const inner = [P(-2.55, -1.3), P(2.75, -1.3), P(3.75, 2.3), P(-1.55, 2.3)];
  inner.forEach((a, i) => bar(a, inner[(i + 1) % 4], 0.016));
  frame.position.set(0.1, 0.9, -2.6);
  scene.add(frame);

  // ---------- Prashant (cut out of the press-kit cover) ----------
  const himMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uMap: { value: null }, uB: { value: 0 }, uIntro: { value: 0 }, uTexel: { value: new THREE.Vector2(1 / 1587, 1 / 1620) }, uSweep: { value: -1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uB, uIntro, uSweep; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uMap, vUv);
        if (c.a < .01) discard;
        float k = 9.;
        float aL = texture2D(uMap, vUv+vec2(-uTexel.x*k, 0.)).a;
        float aR = texture2D(uMap, vUv+vec2( uTexel.x*k, 0.)).a;
        float aT = texture2D(uMap, vUv+vec2(0., uTexel.y*k)).a;
        float rim = clamp((c.a-aL)*1.0 + (c.a-aR)*.8 + (c.a-aT)*.25, 0., 1.);
        rim *= rim;
        vec3 col = c.rgb*vec3(1.,.93,.93)*(.84+uB*.22);
        col = mix(col, col*vec3(1.,.55,.55) + vec3(.55,.0,.01)*rim, rim);
        col += vec3(.9,.02,.03)*rim*(.35+uB*.9);
        float sw = exp(-pow((vUv.x+vUv.y*.35-uSweep)*7.,2.));   // light sweep during the intro
        col += vec3(1.,.4,.38)*sw*c.a*.5;
        // the photo ends at his elbows: melt both lower corners into the smoke so no arm looks cut off
        float keep = smoothstep(.1, .42, vUv.x*.9 + vUv.y*.8) * smoothstep(.06, .36, (1.-vUv.x)*.9 + vUv.y*.8);
        gl_FragColor = vec4(col*uIntro, c.a*keep*smoothstep(0.,.35,uIntro));
      }`
  });
  const him = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), himMat);
  scene.add(him);
  tex(isMobile() ? 'img/hero-cut-sm.webp' : 'img/hero-cut.webp').then(t => {
    if (!t) return;
    himMat.uniforms.uMap.value = t;
    himMat.uniforms.uTexel.value.set(1 / t.image.width, 1 / t.image.height);
  });

  // ---------- red chrome loops ----------
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#d0101c', metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });
  const loops = new THREE.Group();
  scene.add(loops);
  const curve = (fn, n = 220) => { const pts = []; for (let i = 0; i < n; i++) pts.push(fn(i / n * Math.PI * 2)); return new THREE.CatmullRomCurve3(pts, true); };
  const fig8 = (a, b, c) => t => new THREE.Vector3(Math.sin(t) * a, Math.sin(2 * t) * b, Math.cos(t) * c + Math.sin(3 * t) * 0.25);
  const knot = (R, r) => t => new THREE.Vector3((R + r * Math.cos(3 * t)) * Math.cos(2 * t), r * Math.sin(3 * t) * 1.4, (R + r * Math.cos(3 * t)) * Math.sin(2 * t));
  const LOOPS = [
    { c: curve(fig8(1.7, 1.25, 0.9)), r: 0.17, pos: [-3.7, -0.9, 1.4], rot: [0.5, 0.3, 1.25], spin: 0.12 },
    { c: curve(knot(1.25, 0.55)), r: 0.15, pos: [3.6, 0.9, -1.2], rot: [1.1, 0.2, -0.4], spin: -0.09 },
    { c: curve(fig8(1.0, 0.7, 0.6)), r: 0.12, pos: [2.9, -2.5, 2.3], rot: [-0.4, 0.8, 0.6], spin: 0.16 }
  ];
  const loopMeshes = LOOPS.map(L => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TubeGeometry(L.c, 420, L.r, 28, true), chrome);
    g.add(m); g.position.set(...L.pos); g.rotation.set(...L.rot); g.userData = { ...L, base: new THREE.Vector3(...L.pos) };
    loops.add(g); return g;
  });

  // ---------- lasers ----------
  const laserMat = color => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: color.clone() }, uI: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec2 vUv;
      void main(){ float core = pow(1.0-abs(vUv.x-.5)*2.0, 6.0); float fade = smoothstep(0.0,0.1,vUv.y)*pow(vUv.y,.7);
      gl_FragColor = vec4(uColor*(core*3.+.2)*fade*uI, 1.); }`
  });
  const lasers = [];
  const laserGeo = new THREE.PlaneGeometry(0.34, 44, 1, 1); laserGeo.translate(0, -22, 0);
  [-13, -8.5, -4, 4, 8.5, 13].forEach((x, i) => {
    for (let k = 0; k < 2; k++) {
      const col = (i + k) % 3 === 2 ? new THREE.Color(1, 0.75, 0.72) : new THREE.Color(1, 0.06, 0.08);
      const m = new THREE.Mesh(laserGeo, laserMat(col));
      m.position.set(x, 9, -12);
      m.userData = { ph: i * 1.7 + k * 2.3, sp: 0.3 + (i % 3) * 0.11, k };
      scene.add(m); lasers.push(m);
    }
  });

  // ---------- haze ----------
  const N = isMobile() ? 450 : 1000;
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), ps = new Float32Array(N);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 30; pp[i * 3 + 1] = Math.random() * 14 - 6; pp[i * 3 + 2] = -Math.random() * 16 + 5; ps[i] = Math.random(); }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uB: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float seed; uniform float uT, uB, uPR; varying float vA;
      void main(){ vec3 p=position; p.y+=mod(uT*.16*(.3+seed),14.); if(p.y>8.) p.y-=14.; p.x+=sin(uT*.3+seed*20.)*.4;
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(5.+seed*12.)*(1.+uB*.7)*uPR/(-mv.z)*4.;
      vA=(.2+seed*.5)*(1.+uB*.6); }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vec3(1.,.42,.4)*vA*pow(1.-d*2.,2.)*.35,1.); }`
  });
  scene.add(new THREE.Points(pg, dustMat));

  // ---------- lights (for the chrome) ----------
  const key = new THREE.SpotLight(0xffe2dc, 60, 40, 0.6, 0.8, 1.4); key.position.set(-4, 8, 9); scene.add(key); scene.add(key.target);
  const redL = new THREE.PointLight(0xff1020, 40, 22, 1.4); redL.position.set(-6, 2, 3); scene.add(redL);
  const redR = new THREE.PointLight(0xff1020, 30, 22, 1.4); redR.position.set(6, 3, -2); scene.add(redR);
  const pulse = new THREE.PointLight(0xff2a30, 0, 14, 1.4); pulse.position.set(0, 0, 4); scene.add(pulse);
  scene.add(new THREE.AmbientLight(0x401014, 0.6));

  // ---------- post ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.55, 0.78);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------- layout ----------
  // On desktop he is sized to the page: hair just under the kicker line, beard just above
  // the PRASHANT logo, so the name never sits on his face whatever the window's shape.
  // HAIR and CHIN are where those fall in hero-cut.webp, as a fraction of its height.
  const HAIR = 0.128, CHIN = 0.53;
  const heroEl = canvas.parentElement;
  const kick = heroEl.querySelector('.kicker'), copy = heroEl.querySelector('.hero-copy'), logo = heroEl.querySelector('.hero-logo');
  const camBase = new THREE.Vector3(), camLook = new THREE.Vector3();
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    const ar = 1587 / 1620;
    if (isMobile()) {
      camera.fov = 34; camBase.set(0, 0.2, 16); camLook.set(0, 0.2, 0);
      const H = 6.6; him.scale.set(H * ar, H, 1); him.position.set(0.15, 1.15, 0);
      loops.scale.setScalar(0.74); loops.position.set(0, 0.9, 0);
      frame.scale.setScalar(0.78); frame.position.set(0.2, 2.0, -2.6);
      backMat.uniforms.uMob.value = 1;
    } else {
      camera.fov = 30; camBase.set(0, 0.25, 15); camLook.set(0, 0.15, 0);
      const vis = 2 * 15 * Math.tan(THREE.MathUtils.degToRad(15));   // world units visible top to bottom at z = 0
      const wy = px => 0.15 + (h / 2 - px) / h * vis;                // page px (from hero top) to world y
      const top = kick.offsetTop + kick.offsetHeight + 24;
      const chin = copy.offsetTop + logo.offsetTop - 4;              // offsets ignore the intro transforms
      const H = THREE.MathUtils.clamp((wy(top) - wy(chin)) / (CHIN - HAIR), 5.6, 10.5);
      const y = wy(top) + HAIR * H - H / 2;
      him.scale.set(H * ar, H, 1); him.position.set(0, y, 0);
      const s = Math.min(1.15, Math.max(0.85, camera.aspect / 1.7));
      loops.scale.setScalar(s); loops.position.set(0, 0, 0);
      // the left loop drops over the end of his right arm whenever that end is on screen
      const armX = -H * ar * 0.38, armY = y - H * 0.42;
      const armPx = h / 2 - (armY - 0.15) / vis * h;
      const k = 1 - THREE.MathUtils.smoothstep(armPx, h - 150, h - 40);
      const toLocal = (15 - 1.4 * s) / (15 * s);                       // the loop sits nearer the camera, inside a scaled group
      loopMeshes[0].userData.base.set(
        THREE.MathUtils.lerp(-3.7, (armX - 0.35) * toLocal, k),
        THREE.MathUtils.lerp(-0.9, (armY + 1.45) * toLocal, k), 1.4);
      frame.scale.setScalar(H / 7.9); frame.position.set(0.1 * H / 7.9, y + 0.7 * H / 7.9, -2.6);
      backMat.uniforms.uMob.value = 0;
    }
    backMat.uniforms.uAspect.value = camera.aspect;
    camera.updateProjectionMatrix();
  }
  layout();
  addEventListener('resize', layout);
  new ResizeObserver(() => layout()).observe(copy);   // fonts and the logo change where the name sits

  // ---------- interaction: drag to spin the loops ----------
  let spin = 0, spinV = 0, dragging = false, lastX = 0, lastT = 0, mx = 0, my = 0;
  const hero = canvas.parentElement;
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a, button')) return;
    dragging = true; lastX = e.clientX; lastT = performance.now(); spinV = 0;
    document.body.classList.add('spinning');
  });
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(8, now - lastT) / 1000;
    spin += dx * 0.008; spinV = THREE.MathUtils.lerp(spinV, dx * 0.008 / dt, 0.5);
    lastX = e.clientX; lastT = now;
  }, { passive: true });
  const up = () => { dragging = false; document.body.classList.remove('spinning'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  // ---------- intro ----------
  const intro = { t: 0, loops: 0, sweep: -1 };
  function playIntro() {
    const g = window.gsap;
    if (!g) { intro.t = 1; intro.loops = 1; return; }
    g.to(intro, { t: 1, duration: 2.2, ease: 'power2.out' });
    g.fromTo(intro, { sweep: -0.6 }, { sweep: 1.8, duration: 1.8, delay: 0.3, ease: 'power2.inOut' });
    g.to(intro, { loops: 1, duration: 2.4, delay: 0.25, ease: 'expo.out' });
  }

  // ---------- loop ----------
  let visible = true, last = performance.now(), time = 0, bassS = 0, scroll = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 }).observe(canvas);
  const io = { set scroll(v) { scroll = v; } };

  function frameLoop(now) {
    requestAnimationFrame(frameLoop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    time += dt;
    const lv = Player.level(), on = Player.playing && lv > 0;
    bassS = THREE.MathUtils.lerp(bassS, lv, lv > bassS ? 0.7 : 0.14);

    backMat.uniforms.uT.value = time; backMat.uniforms.uB.value = bassS; backMat.uniforms.uIntro.value = intro.t;
    backMat.uniforms.uM.value.set(mx, -my);
    himMat.uniforms.uB.value = bassS; himMat.uniforms.uIntro.value = intro.t; himMat.uniforms.uSweep.value = intro.sweep;
    frameMat.color.setRGB(2.4 + bassS * 4, 0.08 + bassS * 0.2, 0.1 + bassS * 0.2);
    frame.visible = intro.t > 0.05;

    // loops: idle spin + your drag + a kick on every beat
    if (!dragging) { spinV *= Math.pow(0.04, dt); spin += spinV * dt; }
    loopMeshes.forEach((g, i) => {
      const u = g.userData;
      g.rotation.y = u.rot[1] + time * u.spin + spin * (i === 1 ? -0.8 : 1) + mx * 0.25;
      g.rotation.x = u.rot[0] + Math.sin(time * 0.4 + i) * 0.08 - my * 0.15;
      const s = intro.loops * (1 + bassS * 0.05);
      g.scale.setScalar(Math.max(0.0001, s));
      g.position.set(u.base.x * (0.6 + 0.4 * intro.loops), u.base.y + Math.sin(time * 0.6 + i * 2) * 0.12, u.base.z);
    });
    chrome.emissive.setRGB(0.25 * bassS, 0, 0);

    lasers.forEach(m => {
      const u = m.userData;
      m.rotation.z = Math.sin(time * u.sp + u.ph) * (0.4 + (on ? 0.14 : 0)) + (u.k ? 0.2 : -0.2);
      m.rotation.x = -0.45 + Math.sin(time * u.sp * 0.7 + u.ph * 1.3) * 0.12;
      m.material.uniforms.uI.value = intro.t * (on ? 0.35 + bassS * 0.9 : 0.16) * (0.75 + 0.25 * Math.sin(time * 2 + u.ph));
    });
    dustMat.uniforms.uT.value = time; dustMat.uniforms.uB.value = bassS;
    pulse.intensity = bassS * 26;
    bloom.strength = 0.62 + bassS * 0.35;

    camera.position.copy(camBase);
    camera.position.x += mx * 0.7; camera.position.y += -my * 0.35 + scroll * 1.6; camera.position.z += scroll * 2.5;
    camera.position.z += (1 - intro.t) * 3;
    const look = camLook.clone(); look.y += scroll * 0.6;
    camera.lookAt(look);
    if (bassS > 0.6) camera.position.addScaledVector(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0), (bassS - 0.6) * 0.02);
    composer.render();
  }

  Promise.all(loads).then(() => { requestAnimationFrame(frameLoop); onReady && onReady(); });
  return { playIntro, io };
}
