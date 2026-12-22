/* =========================================================
   Petals · marigold, rose and jasmine petals on one canvas
   burst(x, y, n, opts)  petals fly out of a point
   rain(n)               petals drift down the screen
   trail(x, y)           a single petal for the cursor trail
   ========================================================= */
window.Petals = (() => {
  const TAU = Math.PI * 2;
  const mk = s => { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d')]; };

  function roundPetal(c0, c1, c2) {
    const S = 80, [c, g] = mk(S);
    g.translate(S / 2, S / 2);
    const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 34);
    gr.addColorStop(0, c0); gr.addColorStop(.7, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -32); g.bezierCurveTo(28, -22, 26, 22, 0, 32); g.bezierCurveTo(-20, 18, -24, -18, 0, -32); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(5, 0, 0, 26); g.stroke();
    return c;
  }
  function frilly(c0, c1) {
    // a ruffled marigold petal
    const S = 80, [c, g] = mk(S);
    g.translate(S / 2, S / 2);
    const gr = g.createLinearGradient(0, -30, 0, 30);
    gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(-18, 26);
    for (let i = 0; i <= 6; i++) { const x = -22 + i * 7.3, y = -24 + (i % 2) * 6; g.quadraticCurveTo(x - 3.6, y - 8, x, y); }
    g.lineTo(18, 26); g.quadraticCurveTo(0, 34, -18, 26); g.fill();
    return c;
  }
  function blossom(c0, c1, n = 5) {
    const S = 80, [c, g] = mk(S);
    g.translate(S / 2, S / 2);
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(i / n * TAU);
      g.fillStyle = i % 2 ? c0 : c1;
      g.beginPath(); g.ellipse(0, -15, 9, 17, 0, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = '#F4A622'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill();
    return c;
  }
  function leaf() {
    const S = 80, [c, g] = mk(S);
    g.translate(S / 2, S / 2); g.rotate(-.5);
    g.fillStyle = '#0F7C7A';
    g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(0, -18, 32, 0); g.quadraticCurveTo(0, 18, -32, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.stroke();
    return c;
  }

  let SP = null;
  const build = () => SP || (SP = [
    frilly('#FFC94D', '#F4A622'), frilly('#FFB238', '#E07B12'), frilly('#FFD978', '#F4A622'),
    roundPetal('#FFE3EC', '#E58BA7', '#D6336C'), roundPetal('#FFF2F6', '#F2B8C6', '#E58BA7'), roundPetal('#FF8FB3', '#D6336C', '#A81E52'),
    blossom('#FFFFFF', '#FFF4E0'), blossom('#FFF8EE', '#FCE4EC', 6), leaf()
  ]);
  const pick = (a, from = 0, to = a.length) => a[from + ((Math.random() * (to - from)) | 0)];

  let cv, cx, W, H, DPR = Math.min(devicePixelRatio || 1, 2), parts = [], running = false, last = 0;
  const ensure = () => {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.className = 'petal-canvas';
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 400 });
    document.body.appendChild(cv); cx = cv.getContext('2d');
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    size(); addEventListener('resize', size);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  function tick(now) {
    const dt = Math.min(48, now - last) / 16.67; last = now;
    cx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += p.g * dt; p.vx *= Math.pow(p.drag, dt); p.vy = Math.min(p.vy, p.max);
      p.sw += p.sws * dt;
      p.x += (p.vx + Math.sin(p.sw) * p.swa) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.fade) p.a -= p.fade * dt;
      if (p.y > H + 60 || p.a <= 0) { parts.splice(i, 1); continue; }
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.a)); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.scale(1, .55 + .45 * Math.abs(Math.cos(p.sw * 1.3)));   // flutter
      cx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); cx.restore();
    }
    if (parts.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, W, H); }
  }
  const base = o => Object.assign({ g: .12, drag: .985, max: 3.2, sw: Math.random() * TAU, sws: .04 + Math.random() * .05, swa: .6 + Math.random() * .8, r: Math.random() * TAU, vr: (Math.random() - .5) * .08, a: 1, fade: 0 }, o);

  return {
    burst(x, y, n = 50, o = {}) {
      const sp = build(); ensure();
      for (let i = 0; i < n; i++) {
        const a = (o.up ? -Math.PI / 2 : 0) + (Math.random() - .5) * (o.up ? 2.2 : TAU), v = (o.speed || 10) * (.35 + Math.random() * .8);
        parts.push(base({ img: pick(sp), x: x + (Math.random() - .5) * (o.spread || 20), y: y + (Math.random() - .5) * (o.spread || 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: (16 + Math.random() * 22) * (o.size || 1), fade: .0025 }));
      }
      start();
    },
    rain(n = 60) {
      const sp = build(); ensure();
      for (let i = 0; i < n; i++) parts.push(base({ img: pick(sp), x: Math.random() * W, y: -30 - Math.random() * H * .8, vx: (Math.random() - .5), vy: 1 + Math.random() * 1.5, g: .02, max: 2.6, s: 16 + Math.random() * 22 }));
      start();
    },
    trail(x, y) {
      const sp = build(); ensure();
      if (parts.length > 120) return;
      parts.push(base({ img: pick(sp, 0, 8), x, y, vx: (Math.random() - .5) * 1.4, vy: -.4 - Math.random() * .6, g: .05, max: 1.8, s: 10 + Math.random() * 9, fade: .012 }));
      start();
    }
  };
})();
