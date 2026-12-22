/* =========================================================
   FX · falling snow, snow inside the globe, sparks & fireworks
   ========================================================= */
window.FX = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = () => Math.min(devicePixelRatio || 1, 2);

  /* ---------- page snow (fixed, behind nothing important) ---------- */
  const Snow = (() => {
    const cv = document.getElementById('snow'), ctx = cv.getContext('2d');
    let W, H, F = [], run = true, density = 1, wind = .15;
    const mk = any => { const r = Math.random() ** 2.3 * 3.4 + .6; return { x: Math.random() * W, y: any ? Math.random() * H : -8, r, vy: .3 + r * .34, sw: Math.random() * 6.28, ss: .004 + Math.random() * .014, o: .25 + Math.random() * .6 }; };
    function size() {
      const d = DPR(), widthChanged = innerWidth !== W;
      W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      // keep the flakes where they are when only the height changes (a phone's
      // address bar sliding), so the snow doesn't jump
      if (widthChanged || !F.length) {
        const n = Math.round(Math.min(RM ? 40 : 140, W * H / 10000) * density);
        F = Array.from({ length: n }, () => mk(true));
      }
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#fff';
      for (const p of F) { ctx.globalAlpha = p.o; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    }
    function frame() {
      if (!run) return;
      for (const p of F) {
        p.y += p.vy; p.sw += p.ss; p.x += Math.sin(p.sw) * .45 + wind;
        if (p.y > H + 8 || p.x > W + 10 || p.x < -10) Object.assign(p, mk(false));
      }
      draw(); requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size);
    if (!RM) requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => { const was = run; run = !document.hidden && !RM; if (run && !was) requestAnimationFrame(frame); });
    return { setWind: w => { wind = w; } };
  })();

  /* ---------- snow inside the globe ---------- */
  function globe(cv) {
    const ctx = cv.getContext('2d');
    let S = 0, F = [], on = true, energy = 0;
    function size() {
      const d = DPR(), s = cv.clientWidth;
      if (!on || s === S || !s) return;
      S = s;
      cv.width = S * d; cv.height = S * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      F = Array.from({ length: 150 }, () => ({ x: Math.random() * S, y: S * (.55 + Math.random() * .4), vx: 0, vy: 0, r: Math.random() * 2.2 + .7, o: .6 + Math.random() * .4 }));
      settle();
    }
    function settle() { for (const p of F) { p.y = S * (.35 + Math.random() * .6); } }
    function frame() {
      if (!on) return;
      ctx.clearRect(0, 0, S, S);
      const c = S / 2, rad = S / 2 - 4;
      for (const p of F) {
        if (energy > 0) { p.vx += (Math.random() - .5) * energy * 1.6; p.vy += (Math.random() - .7) * energy * 2.2; }
        p.vy += .012; p.vx *= .97; p.vy *= .975;
        p.vy = Math.min(p.vy, .55 + p.r * .12);
        p.x += p.vx + Math.sin((p.y + p.r * 40) / 30) * .12; p.y += p.vy;
        const dx = p.x - c, dy = p.y - c, d = Math.hypot(dx, dy);
        if (d > rad) { p.x = c + dx / d * rad; p.y = c + dy / d * rad; p.vx *= -.3; p.vy *= -.2; if (dy > 0) { p.vy = 0; p.vx *= .5; } }
        ctx.globalAlpha = p.o; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      energy *= .9;
      requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size);
    requestAnimationFrame(frame);
    return { shake(e = 1) { energy = e; }, stop() { on = false; removeEventListener('resize', size); } };
  }

  /* ---------- sparks, shooting stars, fireworks ---------- */
  const Sparks = (() => {
    const cv = document.getElementById('fx'), ctx = cv.getContext('2d');
    let W, H, P = [], on = false;
    const cols = ['#f3dc8a', '#D4AF37', '#FFF8EE', '#ff6b7a', '#8ef0c0'];
    function size() { const d = DPR(); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    function loop() {
      ctx.clearRect(0, 0, W, H);
      P = P.filter(p => p.l > 0);
      for (const p of P) {
        p.vx *= p.fr; p.vy = p.vy * p.fr + p.g; p.x += p.vx; p.y += p.vy; p.l -= p.dl;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.l));
        if (p.trail) { ctx.strokeStyle = p.c; ctx.lineWidth = p.r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 6, p.y - p.vy * 6); ctx.stroke(); }
        else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
        if (p.rocket && p.vy > -1.2) { p.l = 0; firework(p.x, p.y, p.pal); }
      }
      if (P.length) requestAnimationFrame(loop); else { on = false; ctx.clearRect(0, 0, W, H); }
    }
    const go = () => { if (!on) { on = true; requestAnimationFrame(loop); } };
    function burst(x, y, n = 70, pal) {
      if (RM) n = Math.min(n, 14);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, s = 1.4 + Math.random() * 5;
        P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: .07, fr: .985, r: 1 + Math.random() * 2.2, l: 1, dl: .009 + Math.random() * .012, c: (pal || cols)[i % (pal || cols).length], trail: i % 3 === 0 });
      }
      go();
    }
    function firework(x, y, pal) {
      const n = RM ? 16 : 90, pals = [['#f3dc8a', '#fff3c4', '#D4AF37'], ['#ff6b7a', '#ffd0d5', '#f3dc8a'], ['#8ef0c0', '#fff', '#f3dc8a'], ['#fff', '#f3dc8a', '#ffb3b9']];
      const p2 = pal || pals[(Math.random() * pals.length) | 0];
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + Math.random() * .05, s = 2.2 + Math.random() * 2.6;
        P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .035, fr: .975, r: 1.6, l: 1.15, dl: .011 + Math.random() * .008, c: p2[i % 3], trail: true });
      }
      go();
    }
    function rocket(x, yTarget) {
      if (RM) return firework(x, yTarget);
      const v = -Math.sqrt(2 * .06 * (H - yTarget)) * 1.02;
      P.push({ x, y: H + 10, vx: (Math.random() - .5) * .8, vy: v, g: .06, fr: 1, r: 2.2, l: 2, dl: .004, c: '#fff3c4', trail: true, rocket: true });
      go();
    }
    function shoot(x1, y1) {
      if (RM) return burst(x1, y1, 20);
      const x0 = -40, y0 = H * .08, steps = 44;
      for (let i = 0; i < steps; i++) setTimeout(() => {
        const t = i / steps;
        P.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t * t, vx: .3, vy: .2, g: .02, fr: .98, r: 2.8 - t * 1.5, l: .9, dl: .028, c: '#fff1c4' });
        go();
        if (i === steps - 1) burst(x1, y1, 90);
      }, i * 14);
    }
    return { burst, firework, rocket, shoot };
  })();

  return { Snow, globe, ...Sparks };
})();
