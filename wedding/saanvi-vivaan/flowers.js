/* =========================================================
   FlowerFX · painted flowers in the invitation's palette
   - sprites drawn once on canvases (blossoms, florets, roses, leaves, petals)
   - burst(x, y, n): flowers fly out of a point
   - flood(onCovered, onDone): flowers pour in and fill the screen,
     then fall away (used for big transitions)
   - url(kind, size): a sprite as an image URL for decorating the page
   ========================================================= */
window.FlowerFX = (() => {
  const PAL = [
    ['#F4EFFF', '#B8A4E3', '#8E77CF'],   // lavender
    ['#FCEAF2', '#EBB3CC', '#C97AA0'],   // blush pink
    ['#FFFFFF', '#E9E2F7', '#BBAEDB'],   // white
    ['#E6DBFA', '#A38BDD', '#6E55B2'],   // deep lilac
    ['#FFF4FA', '#F3C9DC', '#D99AB8']    // soft rose
  ];
  const TAU = Math.PI * 2;
  const mk = s => { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d')]; };

  function blossom(p, petals = 5) {
    const S = 160, [c, g] = mk(S), r = S * .46;
    g.translate(S / 2, S / 2);
    for (let i = 0; i < petals; i++) {
      g.save(); g.rotate(i / petals * TAU + .2);
      const gr = g.createRadialGradient(0, -r * .15, r * .05, 0, -r * .5, r * .7);
      gr.addColorStop(0, p[0]); gr.addColorStop(.65, p[1]); gr.addColorStop(1, p[2]);
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(r * .62, -r * .28, r * .52, -r * .98, 0, -r * .92);
      g.bezierCurveTo(-r * .52, -r * .98, -r * .62, -r * .28, 0, 0);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, -r * .12); g.quadraticCurveTo(r * .04, -r * .5, 0, -r * .8); g.stroke();
      g.restore();
    }
    const cg = g.createRadialGradient(0, 0, 0, 0, 0, r * .2);
    cg.addColorStop(0, '#FFF6C9'); cg.addColorStop(1, '#E8C25A');
    g.fillStyle = cg; g.beginPath(); g.arc(0, 0, r * .17, 0, TAU); g.fill();
    g.fillStyle = 'rgba(160,110,40,.55)';
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.arc(Math.cos(a) * r * .11, Math.sin(a) * r * .11, 1.6, 0, TAU); g.fill(); }
    return c;
  }
  function rose(p) {
    const S = 160, [c, g] = mk(S), R = S * .46;
    g.translate(S / 2, S / 2);
    const rings = [[1, 7, 0], [.78, 6, .4], [.56, 5, .9], [.36, 4, 1.4]];
    rings.forEach(([k, n, off], ri) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + off, rr = R * k;
        const gr = g.createRadialGradient(0, 0, rr * .2, Math.cos(a) * rr * .5, Math.sin(a) * rr * .5, rr);
        gr.addColorStop(0, p[2]); gr.addColorStop(.55, p[1]); gr.addColorStop(1, ri === 0 ? p[0] : p[1]);
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(Math.cos(a) * rr * .42, Math.sin(a) * rr * .42, rr * .62, rr * .5, a, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1;
        g.beginPath(); g.ellipse(Math.cos(a) * rr * .42, Math.sin(a) * rr * .42, rr * .62, rr * .5, a, -1.2, 1.2); g.stroke();
      }
    });
    g.strokeStyle = p[2]; g.lineWidth = 2; g.globalAlpha = .6;
    g.beginPath(); for (let t = 0; t < 12; t += .2) { const rr = t * 1.4; g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } g.stroke();
    return c;
  }
  function florets(p) {
    // a little bunch of 4-petal lilac florets
    const S = 160, [c, g] = mk(S);
    const pts = [[0, 0], [-34, -18], [30, -24], [-14, 30], [26, 22], [-40, 16], [4, -42]];
    pts.forEach(([x, y], k) => {
      g.save(); g.translate(S / 2 + x, S / 2 + y); g.rotate(k * .7);
      const r = 20 + (k % 3) * 3;
      for (let i = 0; i < 4; i++) {
        g.rotate(TAU / 4);
        const gr = g.createLinearGradient(0, 0, 0, -r);
        gr.addColorStop(0, p[2]); gr.addColorStop(.4, p[1]); gr.addColorStop(1, p[0]);
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, -r * .5, r * .36, r * .52, 0, 0, TAU); g.fill();
      }
      g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill();
      g.restore();
    });
    return c;
  }
  function leaf(dark) {
    const S = 160, [c, g] = mk(S);
    g.translate(S / 2, S / 2); g.rotate(-.6);
    const gr = g.createLinearGradient(-60, 0, 60, 0);
    gr.addColorStop(0, dark ? '#6F8F6A' : '#A9C09A'); gr.addColorStop(1, dark ? '#9DB78F' : '#CFDCC2');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(-66, 0); g.quadraticCurveTo(0, -36, 66, 0); g.quadraticCurveTo(0, 36, -66, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-60, 0); g.lineTo(60, 0); g.stroke();
    return c;
  }
  function petal(p) {
    const S = 96, [c, g] = mk(S);
    g.translate(S / 2, S / 2);
    const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 40);
    gr.addColorStop(0, p[0]); gr.addColorStop(.7, p[1]); gr.addColorStop(1, p[2]);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(30, -20, 26, 26, 0, 36); g.bezierCurveTo(-18, 20, -24, -18, 0, -36); g.fill();
    return c;
  }

  let SP = null;
  const build = () => {
    if (SP) return SP;
    SP = { blossom: [], rose: [], florets: [], leaf: [leaf(true), leaf(false)], petal: [] };
    PAL.forEach(p => {
      SP.blossom.push(blossom(p, 5)); SP.rose.push(rose(p)); SP.florets.push(florets(p)); SP.petal.push(petal(p));
    });
    SP.blossom.push(blossom(PAL[0], 6), blossom(PAL[1], 6));
    SP.all = [...SP.blossom, ...SP.blossom, ...SP.rose, ...SP.rose, ...SP.florets, ...SP.leaf];
    return SP;
  };
  const pick = a => a[(Math.random() * a.length) | 0];

  // ---- overlay canvas ----
  let cv, cx, W, H, DPR = Math.min(devicePixelRatio || 1, 2), parts = [], wash = 0, washTarget = 0, running = false;
  const ensure = () => {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 300 });
    document.body.appendChild(cv); cx = cv.getContext('2d');
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    size(); addEventListener('resize', size);
  };
  const start = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(48, now - last) / 16.67; last = now;
    cx.clearRect(0, 0, W, H);
    wash += (washTarget - wash) * .12 * dt;
    if (wash > .003) {
      const g = cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .75);
      g.addColorStop(0, `rgba(250,246,255,${wash})`); g.addColorStop(1, `rgba(226,214,248,${wash})`);
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.mode === 'land') {
        const t = Math.min(1, Math.max(0, (now - p.t0) / p.dur));
        if (t <= 0) continue;
        const e = 1 - Math.pow(1 - t, 3);
        p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e; p.r = p.r0 + (p.tr - p.r0) * e;
      } else if (p.mode === 'hold') {
        p.r += p.vr * .1 * dt;
      } else {
        p.vy += p.g * dt; p.vx *= Math.pow(.992, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.fade) p.a -= p.fade * dt;
        if (p.y > H + p.s || p.a <= 0 || p.x < -p.s * 2 || p.x > W + p.s * 2) { parts.splice(i, 1); continue; }
      }
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.a)); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); cx.restore();
    }
    if (parts.length || wash > .003 || washTarget > 0) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, W, H); }
  }

  return {
    burst(x, y, n = 60, o = {}) {
      build(); ensure();
      const big = o.size || 1;
      for (let i = 0; i < n; i++) {
        const a = (o.up ? -Math.PI / 2 : 0) + (Math.random() - .5) * (o.up ? 2.4 : TAU), sp = (o.speed || 9) * (.45 + Math.random() * .8);
        const leafy = Math.random() < .14;
        parts.push({
          img: leafy ? pick(SP.leaf) : (Math.random() < .25 ? pick(SP.petal) : pick(SP.all)),
          x: x + (Math.random() - .5) * (o.spread || 30), y: y + (Math.random() - .5) * (o.spread || 30),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: .2, r: Math.random() * TAU, vr: (Math.random() - .5) * .14,
          s: (18 + Math.random() * 34) * big, a: 1, fade: .0035, mode: 'fly'
        });
      }
      start();
    },
    rain(n = 40) {
      build(); ensure();
      for (let i = 0; i < n; i++) parts.push({ img: Math.random() < .3 ? pick(SP.petal) : pick(SP.all), x: Math.random() * W, y: -40 - Math.random() * H * .6, vx: (Math.random() - .5) * 1.2, vy: 1.5 + Math.random() * 2, g: .03, r: Math.random() * TAU, vr: (Math.random() - .5) * .06, s: 16 + Math.random() * 30, a: 1, fade: 0, mode: 'fly' });
      start();
    },
    flood(onCovered, onDone) {
      build(); ensure();
      const now = performance.now(), small = W < 700;
      const cell = small ? 54 : 78, cover = [];
      for (let y = -cell / 2; y < H + cell; y += cell * .8) for (let x = -cell / 2; x < W + cell; x += cell * .82) cover.push([x + (Math.random() - .5) * cell * .5, y + (Math.random() - .5) * cell * .5]);
      cover.forEach(([tx, ty]) => {
        const fromSide = Math.random() < .3, side = tx < W / 2 ? -1 : 1;
        const d = (ty / H) * 320 + Math.random() * 380;
        parts.push({
          img: Math.random() < .1 ? pick(SP.leaf) : pick(SP.all),
          sx: fromSide ? tx + side * W * .6 : tx + (Math.random() - .5) * 120, sy: fromSide ? ty + (Math.random() - .5) * 200 : ty - H * .9 - Math.random() * 200,
          tx, ty, x: -999, y: -999, r0: Math.random() * TAU, tr: Math.random() * TAU, r: 0, vr: (Math.random() - .5) * .1,
          s: cell * (1.25 + Math.random() * .7), a: 1, t0: now + d, dur: 650 + Math.random() * 350, mode: 'land'
        });
      });
      washTarget = 0;
      setTimeout(() => { washTarget = 1; }, 480);
      const coverAt = 1750;
      setTimeout(() => {
        parts.forEach(p => { if (p.mode === 'land') p.mode = 'hold'; });
        onCovered && onCovered();
        setTimeout(() => {
          washTarget = 0;
          parts.forEach(p => {
            if (p.mode !== 'hold') return;
            p.mode = 'fly'; p.vx = (p.x - W / 2) / W * 9 + (Math.random() - .5) * 3; p.vy = -2 - Math.random() * 4; p.g = .32 + Math.random() * .2; p.vr = (Math.random() - .5) * .16; p.fade = .006;
          });
          setTimeout(() => onDone && onDone(), 1300);
        }, 260);
      }, coverAt);
      start();
    },
    sprites() { return build(); },
    url(kind = 'blossom', i = 0) { build(); const a = SP[kind]; return a[i % a.length].toDataURL('image/png'); },
    bed(w, h) {
      // a dense bed of flowers, for the inside of the box
      build(); const [c, g] = mk(Math.max(w, h)); c.width = w; c.height = h;
      g.fillStyle = '#F3EEFB'; g.fillRect(0, 0, w, h);
      const n = Math.round(w * h / 900);
      for (let i = 0; i < n; i++) { const s = 30 + Math.random() * 34, img = Math.random() < .12 ? pick(SP.leaf) : pick(SP.all); g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * TAU); g.drawImage(img, -s / 2, -s / 2, s, s); g.restore(); }
      return c.toDataURL('image/jpeg', .85);
    }
  };
})();
