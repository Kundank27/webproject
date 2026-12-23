// Weddings: a radar centred on Jaipur. Every city he has played a wedding in sits at its
// real compass bearing from Jaipur; distance is log-scaled so Pushkar and Hua Hin both fit.
import { Player } from './player.js';

export function createRadar(wrap, cities, { onPick } = {}) {
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
  const labels = wrap.querySelector('.radar-labels');
  const home = cities[0];
  const rad = d => d * Math.PI / 180;
  const geo = c => {
    const p1 = rad(home.lat), p2 = rad(c.lat), dl = rad(c.lon - home.lon), dp = p2 - p1;
    const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    const dist = 2 * 6371 * Math.asin(Math.sqrt(a));
    const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return { dist, brg: Math.atan2(y, x) };
  };
  const MAXD = 3300, K = 40;
  const rN = d => Math.log(1 + d / K) / Math.log(1 + MAXD / K);
  const pts = cities.map((c, i) => ({ ...c, ...geo(c), i, flash: 0 }));
  const RINGS = [100, 300, 1000, 3000];

  labels.innerHTML = pts.map(p => `<button class="rl rl-${p.lab}" data-i="${p.i}" style="--n:${p.venues.length}">
      <span class="rl-dot"></span><span class="rl-txt"><b>${p.city}</b>${p.country ? `<small>${p.country}</small>` : ''}<small>${p.i === 0 ? 'Home · ' : Math.round(p.dist).toLocaleString('en-IN') + ' km · '}${p.venues.length} venue${p.venues.length > 1 ? 's' : ''}</small></span></button>`).join('');
  const btns = [...labels.children];
  let sel = 0;
  const pick = i => { sel = i; btns.forEach((b, k) => b.classList.toggle('on', k === i)); onPick && onPick(i); };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));

  let S = 1, C = 0, Rm = 1, dpr = 1;
  const pos = p => { const r = p.i === 0 ? 0 : rN(p.dist) * Rm; return [C + Math.sin(p.brg) * r, C - Math.cos(p.brg) * r]; };
  function layout() {
    S = wrap.clientWidth; dpr = Math.min(devicePixelRatio, 2);
    cv.width = cv.height = Math.round(S * dpr); cv.style.width = cv.style.height = S + 'px';
    C = S / 2; Rm = S * 0.44;
    pts.forEach((p, i) => { const [x, y] = pos(p); btns[i].style.transform = `translate(${x}px, ${y}px)`; });
  }
  layout();
  addEventListener('resize', layout);
  new ResizeObserver(layout).observe(wrap);
  pick(0);

  let visible = false, last = performance.now(), sweep = -Math.PI / 2, prevSweep = sweep;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(wrap);
  const TAU = Math.PI * 2;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    const lv = Player.level(), playing = Player.playing;
    const speed = playing ? TAU / (60 / Player.bpm * 8) : TAU / 6;   // two bars a turn while music plays
    prevSweep = sweep; sweep += speed * dt;
    // a blip lights up as the sweep passes over it
    pts.forEach(p => {
      const a = p.brg - Math.PI / 2, d0 = ((a - prevSweep) % TAU + TAU) % TAU, d1 = ((a - sweep) % TAU + TAU) % TAU;
      if (p.i === 0 || d1 > d0) p.flash = 1;
      p.flash *= Math.pow(0.18, dt);
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);
    const g = ctx.createRadialGradient(C, C, 0, C, C, Rm * 1.12);
    g.addColorStop(0, `rgba(120,6,12,${0.38 + lv * 0.2})`); g.addColorStop(0.6, 'rgba(40,2,5,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C, C, Rm * 1.12, 0, TAU); ctx.fill();

    // rings with distance labels
    ctx.font = `500 ${Math.max(9, S * 0.017)}px "JetBrains Mono", monospace`; ctx.textAlign = 'left';
    RINGS.forEach(d => {
      const r = rN(d) * Rm;
      ctx.strokeStyle = `rgba(255,50,60,${0.16 + lv * 0.12})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(C, C, r, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,170,170,.42)'; ctx.fillText(d.toLocaleString('en-IN') + ' km', C + 6, C - r - 5);
    });
    ctx.strokeStyle = 'rgba(255,60,70,.3)'; ctx.beginPath(); ctx.arc(C, C, Rm * 1.04, 0, TAU); ctx.stroke();
    // compass ticks
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * TAU, big = i % 9 === 0, r0 = Rm * (big ? 1.0 : 1.02), r1 = Rm * 1.04;
      ctx.strokeStyle = big ? 'rgba(255,90,100,.6)' : 'rgba(255,60,70,.22)';
      ctx.beginPath(); ctx.moveTo(C + Math.sin(a) * r0, C - Math.cos(a) * r0); ctx.lineTo(C + Math.sin(a) * r1, C - Math.cos(a) * r1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,170,170,.6)'; ctx.textAlign = 'center';
    [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(([t, k]) => { const a = k * Math.PI / 2, r = Rm * 1.1; ctx.fillText(t, C + Math.sin(a) * r, C - Math.cos(a) * r + 4); });
    ctx.strokeStyle = 'rgba(255,60,70,.1)';
    ctx.beginPath(); ctx.moveTo(C - Rm, C); ctx.lineTo(C + Rm, C); ctx.moveTo(C, C - Rm); ctx.lineTo(C, C + Rm); ctx.stroke();

    // sweep: a fading wedge behind a bright line
    const SL = 36, span = 1.1;
    for (let i = 0; i < SL; i++) {
      const a0 = sweep - span * (i + 1) / SL, a1 = sweep - span * i / SL;
      ctx.fillStyle = `rgba(255,30,45,${(1 - i / SL) ** 2 * (0.2 + lv * 0.18)})`;
      ctx.beginPath(); ctx.moveTo(C, C); ctx.arc(C, C, Rm, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,120,120,${0.75 + lv * 0.25})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(C, C); ctx.lineTo(C + Math.cos(sweep) * Rm, C + Math.sin(sweep) * Rm); ctx.stroke();

    // line to the chosen city
    const sp = pts[sel];
    if (sel !== 0) {
      const [x, y] = pos(sp);
      ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(C, C); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    }
    // blips
    pts.forEach(p => {
      const [x, y] = pos(p), n = p.venues.length, base = p.i === 0 ? 7 : 3.2 + Math.min(4, n * 0.9);
      const f = p.flash, glow = base * (2.6 + f * 2.2 + lv * 1.2);
      const gg = ctx.createRadialGradient(x, y, 0, x, y, glow);
      gg.addColorStop(0, `rgba(255,60,70,${0.5 + f * 0.5})`); gg.addColorStop(1, 'rgba(255,30,40,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, glow, 0, TAU); ctx.fill();
      ctx.fillStyle = p.i === sel ? '#fff' : `rgb(255,${90 + f * 130 | 0},${95 + f * 130 | 0})`;
      ctx.beginPath(); ctx.arc(x, y, base * 0.55, 0, TAU); ctx.fill();
      if (p.i === sel) {
        const pr = base + 6 + ((now / 900) % 1) * 16;
        ctx.strokeStyle = `rgba(255,255,255,${1 - ((now / 900) % 1)})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.stroke();
      }
    });
  }
  requestAnimationFrame(frame);
  return { pick };
}
