/* =========================================================
   ART · every illustration is original, procedural SVG.
   Village, snow globe, Christmas Express, botanicals.
   ========================================================= */
window.ART = (() => {
  const P = {
    em: '#0B3D2E', em2: '#12553f', em3: '#1c6b50', pine: '#14573f', pineL: '#2a8a63', pineD: '#0a3324',
    gold: '#D4AF37', goldL: '#f3dc8a', goldD: '#9c7b1c', ivory: '#FFF8EE', snow: '#f6f4ee', snowS: '#cfdde2', snowB: '#a9c1ca',
    cr: '#B22234', crL: '#d8414e', crD: '#7a1420', wood: '#6b4528', woodD: '#3b2614', win: '#ffd47a', winL: '#fff0c2', night: '#08202a'
  };
  const f = n => (+n).toFixed(1);
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const reseed = s => { seed = s; };
  const rr = (a, b) => a + R() * (b - a);
  const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  /* Twinkling bits (bulbs, smoke, lamp glow) go into their own light SVG layer
     when a scene is split, so the big static drawing is not repainted every
     frame. That repaint is what made phones stutter. */
  let FXQ = null;
  const fx = s => { if (FXQ) { FXQ.push(s); return ''; } return s; };
  const split = build => { FXQ = []; const still = build(); const moving = FXQ.join(''); FXQ = null; return [still, moving]; };

  /* ---------- shared defs (rendered once in the page) ---------- */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="gWarm"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc35a" stop-opacity=".35"/><stop offset="1" stop-color="#ffc35a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gStar"><stop offset="0" stop-color="#fff6cf" stop-opacity="1"/><stop offset=".3" stop-color="#f3dc8a" stop-opacity=".5"/><stop offset="1" stop-color="#f3dc8a" stop-opacity="0"/></radialGradient>
    <linearGradient id="gSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6e3e7"/></linearGradient>
    <linearGradient id="gSnowFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eef0"/><stop offset="1" stop-color="#9fb9c2"/></linearGradient>
    <linearGradient id="gMtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5a63"/><stop offset="1" stop-color="#173a43"/></linearGradient>
    <linearGradient id="gMtn2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4a4a"/><stop offset="1" stop-color="#0f2f2e"/></linearGradient>
    <linearGradient id="gGoldF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#D4AF37"/><stop offset="1" stop-color="#8f6d14"/></linearGradient>
    <radialGradient id="gBcr" cx=".35" cy=".3"><stop offset="0" stop-color="#ff8a93"/><stop offset=".45" stop-color="#c82c3a"/><stop offset="1" stop-color="#5e0d17"/></radialGradient>
    <radialGradient id="gBgo" cx=".35" cy=".3"><stop offset="0" stop-color="#fff4c9"/><stop offset=".45" stop-color="#d9b23c"/><stop offset="1" stop-color="#6d520e"/></radialGradient>
    <radialGradient id="gBiv" cx=".35" cy=".3"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eadfc8"/><stop offset="1" stop-color="#8f8370"/></radialGradient>
    <radialGradient id="gBem" cx=".35" cy=".3"><stop offset="0" stop-color="#7fe0b4"/><stop offset=".45" stop-color="#1f7a57"/><stop offset="1" stop-color="#062a1d"/></radialGradient>
    <radialGradient id="gSmoke"><stop offset="0" stop-color="#f4f7f7" stop-opacity=".95"/><stop offset=".55" stop-color="#e3eaec" stop-opacity=".55"/><stop offset="1" stop-color="#e3eaec" stop-opacity="0"/></radialGradient>
    <linearGradient id="gRibbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".5" stop-color="#D4AF37"/><stop offset="1" stop-color="#8f6d14"/></linearGradient>
  </defs></svg>`;
  // same defs, inlined into standalone (data-URI) images
  const DEFS_INNER = DEFS.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

  /* ---------- botanicals ---------- */
  function sprig(x, y, len, ang, o = {}) {
    const a = ang * Math.PI / 180, bend = (o.bend ?? rr(-.18, .18)) * len;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    const cx = (x + ex) / 2 - Math.sin(a) * bend, cy = (y + ey) / 2 + Math.cos(a) * bend;
    const cols = o.cols || [P.pineD, P.pine, P.pineL, '#3aa076'];
    let s = `<path d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" stroke="${P.woodD}" stroke-width="${f(len / 70 + 1)}" fill="none"/>`;
    const n = Math.max(6, Math.round(len / (o.dense ? 5 : 6.5)));
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const px = u * u * x + 2 * u * t * cx + t * t * ex, py = u * u * y + 2 * u * t * cy + t * t * ey;
      const tx = 2 * u * (cx - x) + 2 * t * (ex - cx), ty = 2 * u * (cy - y) + 2 * t * (ey - cy);
      const ta = Math.atan2(ty, tx), nl = len * (o.nk || .16) * (1 - t * .45) + 3;
      for (const side of [-1, 1]) {
        const na = ta + side * rr(.75, 1.05);
        const c = cols[(i + (side > 0 ? 1 : 0)) % cols.length];
        s += `<line x1="${f(px)}" y1="${f(py)}" x2="${f(px + Math.cos(na) * nl)}" y2="${f(py + Math.sin(na) * nl)}" stroke="${c}" stroke-width="${o.nw || 2.6}" stroke-linecap="round"/>`;
      }
    }
    // tip
    s += `<line x1="${f(ex)}" y1="${f(ey)}" x2="${f(ex + Math.cos(a) * len * .08)}" y2="${f(ey + Math.sin(a) * len * .08)}" stroke="${cols[2]}" stroke-width="${o.nw || 2.6}" stroke-linecap="round"/>`;
    if (o.snow) s += `<path d="M${f(x)} ${f(y - 2)}Q${f(cx)} ${f(cy - 5)} ${f(ex)} ${f(ey - 2)}" stroke="#fff" stroke-opacity=".75" stroke-width="${f(len / 40 + 2)}" fill="none" stroke-linecap="round" stroke-dasharray="${f(len / 9)} ${f(len / 14)}"/>`;
    return s;
  }
  function poinsettia(cx, cy, r, rot = 0, pal = 'red') {
    const C = pal === 'ivory' ? ['#efe5cf', '#fffaf0', '#cdbf9f'] : pal === 'gold' ? ['#b8921f', '#f0d47a', '#8a6a12'] : [P.crD, P.cr, '#5c0d16'];
    const bract = (k, c, vein) => `<path d="M0 0C${f(r * .3 * k)} ${f(-r * .3 * k)} ${f(r * .24 * k)} ${f(-r * .78 * k)} 0 ${f(-r * k)}C${f(-r * .24 * k)} ${f(-r * .78 * k)} ${f(-r * .3 * k)} ${f(-r * .3 * k)} 0 0Z" fill="${c}"/><path d="M0 0L0 ${f(-r * k * .85)}" stroke="${vein}" stroke-width="${f(r / 40 + .4)}" opacity=".6"/>`;
    let s = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})">`;
    for (let i = 0; i < 7; i++) s += `<g transform="rotate(${f(i * 360 / 7)})">${bract(1, C[0], C[2])}</g>`;
    for (let i = 0; i < 6; i++) s += `<g transform="rotate(${f(i * 60 + 25)})">${bract(.72, C[1], C[2])}</g>`;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; s += `<circle cx="${f(Math.cos(a) * r * .1)}" cy="${f(Math.sin(a) * r * .1)}" r="${f(r * .055)}" fill="${i % 2 ? P.goldL : '#7cb342'}"/>`; }
    return s + `<circle r="${f(r * .05)}" fill="${P.gold}"/></g>`;
  }
  function hollyLeaf(L, W, c) {
    const pts = [], N = 16;
    for (let i = 0; i <= N; i++) {
      const t = i / N * Math.PI * 2, spike = i % 2 === 0 && i % 8 !== 0 ? 1.28 : .86;
      pts.push([Math.cos(t) * L / 2 + L / 2, Math.sin(t) * W / 2 * spike]);
    }
    return `<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}Z" fill="${c}" stroke="${P.pineD}" stroke-width=".8"/><path d="M0 0L${f(L)} 0" stroke="${P.pineD}" stroke-width="1" opacity=".6"/>`;
  }
  function holly(cx, cy, s, rot = 0) {
    return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)}) scale(${f(s)})">
      <g transform="rotate(-30)">${hollyLeaf(46, 20, P.pine)}</g><g transform="rotate(200)">${hollyLeaf(44, 19, P.pineL)}</g><g transform="rotate(100)">${hollyLeaf(36, 16, P.pine)}</g>
      ${berry(-4, -2, 6.5)}${berry(5, -5, 6)}${berry(2, 5, 6.2)}</g>`;
  }
  const berry = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${P.cr}"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .35)}" r="${f(r * .3)}" fill="#ffb3b9" opacity=".8"/>`;
  function pinecone(cx, cy, s, rot = 0) {
    let g = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)}) scale(${f(s)})"><ellipse rx="16" ry="26" fill="#5a3a20"/>`;
    for (let row = 0; row < 7; row++) {
      const y = -20 + row * 7, w = 15 * Math.sin((row + 1) / 8 * Math.PI);
      for (let k = -1; k <= 1; k++) g += `<path d="M${f(k * w * .62 - 5)} ${f(y)}q5 6 10 0" fill="#8a5a30" stroke="#3b2614" stroke-width="1"/>`;
    }
    return g + `</g>`;
  }
  function bauble(cx, cy, r, c = 'cr', o = {}) {
    let s = '';
    if (o.string) s += `<line x1="${f(cx)}" y1="${f(o.string)}" x2="${f(cx)}" y2="${f(cy - r)}" stroke="${P.goldL}" stroke-width="1.2" opacity=".8"/>`;
    return s + `<rect x="${f(cx - r * .22)}" y="${f(cy - r * 1.18)}" width="${f(r * .44)}" height="${f(r * .3)}" rx="1.5" fill="url(#gGoldF)"/>
      <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#gB${c})"/>
      <path d="M${f(cx - r * .92)} ${f(cy + r * .1)}Q${f(cx)} ${f(cy + r * .45)} ${f(cx + r * .92)} ${f(cy + r * .1)}" stroke="${P.goldL}" stroke-width="${f(r * .1)}" fill="none" opacity=".85"/>
      <ellipse cx="${f(cx - r * .35)}" cy="${f(cy - r * .4)}" rx="${f(r * .22)}" ry="${f(r * .13)}" fill="#fff" opacity=".65" transform="rotate(-35 ${f(cx - r * .35)} ${f(cy - r * .4)})"/>`;
  }
  function candyCane(x, y, s, rot) {
    const d = 'M0 70V8a12 12 0 0 1 24 0v6';
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})"><path d="${d}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${P.cr}" stroke-width="9" fill="none" stroke-dasharray="6 7" stroke-linecap="butt"/></g>`;
  }
  function bow(x, y, s, c = P.cr, cd = P.crD) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">
      <path d="M-4 4L-18 40L-9 36L-4 46L2 6ZM4 4L18 40L9 36L4 46L-2 6Z" fill="${cd}"/>
      <path d="M0 0C-12 -20 -40 -22 -38 -6C-36 8 -12 6 0 0ZM0 0C12 -20 40 -22 38 -6C36 8 12 6 0 0Z" fill="${c}"/>
      <path d="M0 0C-10 -12 -28 -14 -30 -6M0 0C10 -12 28 -14 30 -6" stroke="${cd}" stroke-width="2" fill="none" opacity=".6"/>
      <ellipse rx="7" ry="6" fill="${cd}"/></g>`;
  }
  const sparkle = (x, y, r, c = P.goldL, cls = '') => `<path class="${cls}" d="M${f(x)} ${f(y - r)}Q${f(x + r * .18)} ${f(y - r * .18)} ${f(x + r)} ${f(y)}Q${f(x + r * .18)} ${f(y + r * .18)} ${f(x)} ${f(y + r)}Q${f(x - r * .18)} ${f(y + r * .18)} ${f(x - r)} ${f(y)}Q${f(x - r * .18)} ${f(y - r * .18)} ${f(x)} ${f(y - r)}Z" fill="${c}"/>`;

  /* corner arrangement: pine, poinsettia, holly, cones, baubles, a candy cane */
  function spray(v = 0) {
    reseed(31 + v * 17);
    let s = '';
    const angs = [4, 18, 33, 47, 61, 75, 88];
    angs.forEach((a, i) => { s += sprig(-14, -14, rr(250, 380) * (i % 2 ? .8 : 1), a + rr(-4, 4), { cols: [P.pineD, '#0d3f2c', P.pine, P.pineD], nw: 3, snow: v === 1 && i % 2 === 0 }); });
    angs.forEach((a, i) => { if (i % 2) s += sprig(-6, -6, rr(170, 250), a + 7, { nw: 2.6, snow: v === 1 }); });
    s += bauble(300, 92, 20, 'go', { string: -2 }) + bauble(352, 52, 13, 'cr', { string: -2 }) + bauble(92, 300, 17, 'iv', { string: -2 });
    s += pinecone(150, 44, 1, -60) + pinecone(44, 160, .9, -25);
    s += candyCane(200, 140, .9, 40);
    s += poinsettia(98, 98, 76, 8, v === 2 ? 'ivory' : 'red') + poinsettia(232, 66, 46, 30, v === 2 ? 'red' : 'ivory') + poinsettia(66, 232, 42, -10);
    s += holly(178, 172, 1.1, 20) + holly(270, 130, .85, -30) + holly(132, 262, .85, 60);
    s += bauble(214, 214, 22, 'cr') + bauble(165, 230, 13, 'go') + bauble(240, 178, 11, 'em');
    s += sparkle(330, 170, 9) + sparkle(180, 330, 8) + sparkle(380, 120, 6) + sparkle(290, 260, 5);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420"><defs>${DEFS_INNER}</defs>${s}</svg>`;
  }

  /* pine garland with bows, baubles and warm bulbs, hung in swags */
  function garland(W = 1600, H = 190, swags = 4, o = {}) {
    reseed(77 + swags);
    let s = '';
    const sag = o.sag || 70, top = 16;
    const pts = [];
    for (let k = 0; k < swags; k++) {
      const x0 = k * W / swags, x1 = (k + 1) * W / swags, cx = (x0 + x1) / 2, cy = top + sag * 2;
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, u = 1 - t;
        pts.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * top + 2 * u * t * cy + t * t * top, Math.atan2(2 * u * (cy - top) + 2 * t * (top - cy), x1 - x0)]);
      }
    }
    // needles
    const cols = [P.pineD, '#0d3f2c', P.pine, P.pineL];
    pts.forEach(([x, y], i) => {
      for (let n = 0; n < 7; n++) {
        const a = rr(0, 6.283), l = rr(10, 22);
        s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * l)}" y2="${f(y + Math.sin(a) * l * .8)}" stroke="${cols[(i + n) % 4]}" stroke-width="2.6" stroke-linecap="round"/>`;
      }
    });
    // bulbs
    pts.forEach(([x, y], i) => {
      if (i % 3) return;
      const c = ['#ffd47a', '#ff6b78', '#fff3d6', '#8ef0c0'][(i / 3) % 4];
      s += `<circle cx="${f(x)}" cy="${f(y + 9)}" r="11" fill="${c}" opacity=".25"/><ellipse cx="${f(x)}" cy="${f(y + 9)}" rx="3.6" ry="5.4" fill="${c}"/>`;
    });
    // baubles at the bottom of each swag, bows at hang points
    for (let k = 0; k < swags; k++) {
      const cx = (k + .5) * W / swags;
      s += bauble(cx, top + sag + 58, 17, ['cr', 'go', 'em', 'iv'][k % 4], { string: top + sag });
      s += bauble(cx - 70, top + sag * .75 + 30, 10, ['go', 'cr'][k % 2], { string: top + sag * .75 });
      s += bauble(cx + 74, top + sag * .75 + 36, 11, ['iv', 'go'][k % 2], { string: top + sag * .75 });
    }
    for (let k = 0; k <= swags; k++) s += holly(k * W / swags, top + 6, .7, 90) + bow(k * W / swags, top - 2, .75);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice"><defs>${DEFS_INNER}</defs>${s}</svg>`;
  }

  function wreath(r = 120, o = {}) {
    reseed(5);
    let s = '';
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * 360, rad = a * Math.PI / 180;
      s += sprig(Math.cos(rad) * r, Math.sin(rad) * r, r * .55, a + 100, { nw: 2.4, nk: .22 });
    }
    for (let i = 0; i < 8; i++) {
      const rad = (i / 8 * 360 + 20) * Math.PI / 180, x = Math.cos(rad) * r, y = Math.sin(rad) * r;
      s += i % 2 ? holly(x, y, .7, i * 40) : bauble(x, y, 9, ['cr', 'go'][i % 4 ? 1 : 0]);
    }
    s += poinsettia(-r * .72, -r * .7, r * .28, 10) + poinsettia(r * .74, -r * .66, r * .24, 40, 'ivory') + pinecone(r * .98, r * .1, .6, 80) + pinecone(-r, r * .05, .6, -80);
    if (o.bow !== false) s += bow(0, r * .96, 1.25);
    const p = r * 1.5;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-p} ${-p} ${p * 2} ${p * 2}"><defs>${DEFS_INNER}</defs>${s}</svg>`;
  }

  /* ---------- village pieces ---------- */
  function pine(x, base, h, o = {}) {
    const tiers = o.tiers || 4, w = h * .64 * (o.wk || 1);
    const c1 = o.c1 || P.pine, c2 = o.c2 || P.pineD;
    let s = `<rect x="${f(x - w * .05)}" y="${f(base - h * .12)}" width="${f(w * .1)}" height="${f(h * .12)}" fill="${o.trunk || P.woodD}"/>`;
    for (let i = 0; i < tiers; i++) {
      const yB = base - h * .1 - (tiers - 1 - i) * h * (.62 / tiers), yA = i === 0 ? base - h : yB - h * (.9 / tiers) - h * .1;
      const wi = w * (.42 + .58 * (i + 1) / tiers), n = 3 + i;
      let d = `M${f(x)} ${f(yA)}L${f(x - wi / 2)} ${f(yB)}`;
      for (let k = 0; k < n; k++) {
        const xa = x - wi / 2 + wi * k / n, xb = x - wi / 2 + wi * (k + 1) / n;
        d += `Q${f((xa + xb) / 2)} ${f(yB + h * .035)} ${f(xb)} ${f(yB)}`;
      }
      s += `<path d="${d}Z" fill="${c1}"/><path d="M${f(x)} ${f(yA)}L${f(x + wi / 2)} ${f(yB)}L${f(x + wi * .05)} ${f(yB + h * .02)}Z" fill="${c2}" opacity=".45"/>`;
      if (o.snow !== false) {
        const sh = (yB - yA) * .55, sw = wi * .36;
        let sd = `M${f(x)} ${f(yA - 1)}L${f(x - sw)} ${f(yA + sh)}`;
        const m = 4;
        for (let k = 0; k < m; k++) {
          const xa = x - sw + 2 * sw * k / m, xb = x - sw + 2 * sw * (k + 1) / m;
          sd += `Q${f((xa + xb) / 2)} ${f(yA + sh + (k % 2 ? sh * .35 : -sh * .12))} ${f(xb)} ${f(yA + sh)}`;
        }
        s += `<path d="${sd}Z" fill="${o.snowC || P.snow}" opacity="${o.snowO || .95}"/>`;
      }
    }
    return `<g>${s}</g>`;
  }

  function house(x, base, w, h, o = {}) {
    const wall = o.wall || '#c9a77c', roof = o.roof || '#5b2a2a', rh = w * (o.rk || .5);
    let s = '';
    // chimney + smoke
    const chx = x + w * .7;
    s += `<rect x="${f(chx)}" y="${f(base - h - rh * .75)}" width="${f(w * .12)}" height="${f(rh * .6)}" fill="#7a4b3a"/><rect x="${f(chx - 3)}" y="${f(base - h - rh * .78)}" width="${f(w * .12 + 6)}" height="7" rx="3" fill="${P.snow}"/>`;
    s += fx(`<g class="smoke">${[0, 1, 2].map(i => `<circle cx="${f(chx + w * .06)}" cy="${f(base - h - rh * .9)}" r="${f(w * .07 + i * 2.5)}" fill="url(#gSmoke)" style="--i:${i}"/>`).join('')}</g>`);
    // body
    s += `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/>`;
    s += `<rect x="${f(x + w * .55)}" y="${f(base - h)}" width="${f(w * .45)}" height="${f(h)}" fill="#000" opacity=".12"/>`;
    // roof
    s += `<path d="M${f(x - w * .1)} ${f(base - h + 4)}L${f(x + w / 2)} ${f(base - h - rh)}L${f(x + w * 1.1)} ${f(base - h + 4)}Z" fill="${roof}"/>`;
    s += `<path d="M${f(x + w * .06)} ${f(base - h)}L${f(x + w / 2)} ${f(base - h - rh * .78)}L${f(x + w * .94)} ${f(base - h)}Z" fill="${wall}"/>`;
    s += `<path d="M${f(x + w / 2)} ${f(base - h - rh * .78)}L${f(x + w * .94)} ${f(base - h)}L${f(x + w * .55)} ${f(base - h)}Z" fill="#000" opacity=".1"/>`;
    // snow on roof edges + drips
    s += `<path d="M${f(x - w * .12)} ${f(base - h + 5)}L${f(x + w / 2)} ${f(base - h - rh - 7)}L${f(x + w * 1.12)} ${f(base - h + 5)}" stroke="${P.snow}" stroke-width="${f(w * .09)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (let i = 0; i < 4; i++) {
      const t = (i + .5) / 4, dx = x - w * .1 + (w * .6) * t, dy = base - h + 4 - (rh + 6) * t;
      s += `<ellipse cx="${f(dx)}" cy="${f(dy + w * .05)}" rx="${f(w * .035)}" ry="${f(w * .05)}" fill="${P.snow}"/>`;
      const ex = x + w * 1.1 - (w * .6) * t;
      s += `<ellipse cx="${f(ex)}" cy="${f(dy + w * .05)}" rx="${f(w * .035)}" ry="${f(w * .045)}" fill="${P.snow}"/>`;
    }
    // icicles
    for (let i = 0; i < 6; i++) { const ix = x + w * (.1 + i * .16); s += `<path d="M${f(ix - 2)} ${f(base - h + 3)}L${f(ix)} ${f(base - h + 9 + (i % 3) * 4)}L${f(ix + 2)} ${f(base - h + 3)}Z" fill="#fff" opacity=".75"/>`; }
    // roof lights
    if (o.lights) {
      for (let i = 1; i < 10; i++) {
        const t = i / 10, side = t < .5, tt = side ? t * 2 : (t - .5) * 2;
        const lx = side ? x - w * .1 + (w * .6) * tt : x + w / 2 + (w * .6) * tt, ly = side ? base - h + 4 - (rh + 4) * tt : base - h - rh + (rh + 4) * tt;
        const c = ['#ffd47a', '#ff6b78', '#8ef0c0', '#fff3d6'][i % 4];
        s += fx(`<circle class="bulb" style="--d:${f(i * .3)}s" cx="${f(lx)}" cy="${f(ly + 7)}" r="${f(w * .025 + 1)}" fill="${c}"/>`);
      }
    }
    // windows
    const nw = o.win ?? 2, ww = w * .18, wh = h * .3;
    for (let i = 0; i < nw; i++) {
      const wx = nw === 1 ? x + w * .22 : x + w * (.14 + i * (.72 - .18) / (nw - 1)), wy = base - h * .78;
      s += `<rect x="${f(wx - ww * .6)}" y="${f(wy - wh * .5)}" width="${f(ww * 2.2)}" height="${f(wh * 2)}" fill="url(#gWarm)" opacity=".7" class="wglow"/>`;
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" fill="${P.win}" rx="1.5"/><path d="M${f(wx + ww / 2)} ${f(wy)}v${f(wh)}M${f(wx)} ${f(wy + wh / 2)}h${f(ww)}" stroke="${P.woodD}" stroke-width="1.6"/>`;
      s += `<rect x="${f(wx - 2)}" y="${f(wy + wh - 1)}" width="${f(ww + 4)}" height="4" rx="2" fill="${P.snow}"/>`;
    }
    // gable window
    s += `<circle cx="${f(x + w / 2)}" cy="${f(base - h - rh * .33)}" r="${f(w * .07)}" fill="${P.win}" stroke="${P.woodD}" stroke-width="1.5"/>`;
    // door with wreath
    if (o.door !== false) {
      const dx = nw === 1 ? x + w * .6 : x + w * .41, dw = w * .2, dh = h * .44;
      s += `<path d="M${f(dx)} ${f(base)}v${f(-dh + dw / 2)}a${f(dw / 2)} ${f(dw / 2)} 0 0 1 ${f(dw)} 0v${f(dh - dw / 2)}Z" fill="${o.doorC || '#2f4f3a'}"/>`;
      s += `<circle cx="${f(dx + dw / 2)}" cy="${f(base - dh * .62)}" r="${f(dw * .26)}" fill="none" stroke="${P.pineL}" stroke-width="${f(dw * .12)}"/><circle cx="${f(dx + dw / 2)}" cy="${f(base - dh * .62 + dw * .27)}" r="${f(dw * .07)}" fill="${P.cr}"/>`;
    }
    // snow at the base
    s += `<path d="M${f(x - 8)} ${f(base + 2)}q${f(w * .25)} -12 ${f(w * .5)} -4t${f(w * .5 + 16)} 2Z" fill="${P.snow}"/>`;
    return `<g>${s}</g>`;
  }

  function clockTower(x, base, w, h) {
    let s = '';
    const tw = w, top = base - h;
    s += `<rect x="${f(x)}" y="${f(top)}" width="${f(tw)}" height="${f(h)}" fill="#b9a48a"/><rect x="${f(x + tw * .55)}" y="${f(top)}" width="${f(tw * .45)}" height="${f(h)}" fill="#000" opacity=".14"/>`;
    for (let i = 1; i < 7; i++) s += `<line x1="${f(x)}" y1="${f(top + h * i / 7)}" x2="${f(x + tw)}" y2="${f(top + h * i / 7)}" stroke="#8d7a62" stroke-width="1"/>`;
    // spire
    s += `<path d="M${f(x - tw * .12)} ${f(top + 4)}L${f(x + tw / 2)} ${f(top - tw * 1.5)}L${f(x + tw * 1.12)} ${f(top + 4)}Z" fill="#3d2a3a"/>`;
    s += `<path d="M${f(x + tw / 2)} ${f(top - tw * 1.5)}L${f(x - tw * .02)} ${f(top - tw * .45)}Q${f(x + tw * .2)} ${f(top - tw * .55)} ${f(x + tw * .3)} ${f(top - tw * .38)}Q${f(x + tw * .45)} ${f(top - tw * .62)} ${f(x + tw * .62)} ${f(top - tw * .42)}Q${f(x + tw * .82)} ${f(top - tw * .6)} ${f(x + tw * 1.02)} ${f(top - tw * .45)}Z" fill="${P.snow}"/>`;
    s += `<line x1="${f(x + tw / 2)}" y1="${f(top - tw * 1.5)}" x2="${f(x + tw / 2)}" y2="${f(top - tw * 1.8)}" stroke="${P.gold}" stroke-width="2"/>` + fx(sparkle(x + tw / 2, top - tw * 1.86, 7, P.goldL, 'tw'));
    s += `<rect x="${f(x - tw * .12)}" y="${f(top - 2)}" width="${f(tw * 1.24)}" height="8" rx="4" fill="${P.snow}"/>`;
    // clock
    const cx = x + tw / 2, cy = top + tw * .62, r = tw * .36;
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.9)}" fill="url(#gWarm)" opacity=".45"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + 3)}" fill="${P.gold}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#fff6dc"/>`;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += `<line x1="${f(cx + Math.sin(a) * r * .78)}" y1="${f(cy - Math.cos(a) * r * .78)}" x2="${f(cx + Math.sin(a) * r * .92)}" y2="${f(cy - Math.cos(a) * r * .92)}" stroke="${P.woodD}" stroke-width="${i % 3 ? 1 : 2}"/>`; }
    s += `<line class="ct-h" x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx)}" y2="${f(cy - r * .5)}" stroke="${P.woodD}" stroke-width="2.6" stroke-linecap="round" transform="rotate(-10 ${f(cx)} ${f(cy)})"/>`;
    s += `<line class="ct-m" x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx)}" y2="${f(cy - r * .75)}" stroke="${P.cr}" stroke-width="1.8" stroke-linecap="round" transform="rotate(-60 ${f(cx)} ${f(cy)})"/><circle cx="${f(cx)}" cy="${f(cy)}" r="2.4" fill="${P.woodD}"/>`;
    // arched lit windows
    for (const k of [0, 1]) {
      const wy = top + h * (.48 + k * .24), ww = tw * .26;
      s += `<rect x="${f(cx - ww * 1.3)}" y="${f(wy - ww * .6)}" width="${f(ww * 2.6)}" height="${f(ww * 3)}" fill="url(#gWarm)" opacity=".6"/>`;
      s += `<path d="M${f(cx - ww / 2)} ${f(wy + ww * 1.5)}v${f(-ww)}a${f(ww / 2)} ${f(ww / 2)} 0 0 1 ${f(ww)} 0v${f(ww)}Z" fill="${P.win}"/>`;
    }
    // wreath on tower
    s += `<circle cx="${f(cx)}" cy="${f(base - h * .1)}" r="${f(tw * .16)}" fill="none" stroke="${P.pineL}" stroke-width="${f(tw * .07)}"/>` + bow(cx, base - h * .1 + tw * .15, tw / 150);
    return `<g>${s}</g>`;
  }

  function lamp(x, base, h, o = {}) {
    let s = `<circle cx="${f(x)}" cy="${f(base - h)}" r="${f(h * .22)}" fill="url(#gWarm)" opacity=".55"/>` + fx(`<circle cx="${f(x)}" cy="${f(base - h)}" r="${f(h * .32)}" fill="url(#gWarm)" class="lampglow"/>`);
    s += `<rect x="${f(x - 2.5)}" y="${f(base - h)}" width="5" height="${f(h)}" fill="#1f2a2a"/><rect x="${f(x - 7)}" y="${f(base - 8)}" width="14" height="8" rx="2" fill="#1f2a2a"/>`;
    s += `<path d="M${f(x - 10)} ${f(base - h + 2)}h20l-4 -22h-12z" fill="${P.winL}" stroke="#1f2a2a" stroke-width="2.4"/><path d="M${f(x - 13)} ${f(base - h - 20)}h26l-13 -10z" fill="#1f2a2a"/>`;
    s += `<ellipse cx="${f(x)}" cy="${f(base - h - 28)}" rx="12" ry="4" fill="${P.snow}"/>`;
    if (o.wreath !== false) s += `<circle cx="${f(x)}" cy="${f(base - h * .55)}" r="9" fill="none" stroke="${P.pineL}" stroke-width="4.5"/>${bow(x, base - h * .55 + 9, .32)}`;
    return s;
  }
  function gift(x, base, w, h, c = P.cr, rb = P.goldL) {
    return `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="${c}" rx="2"/><rect x="${f(x - 2)}" y="${f(base - h - 4)}" width="${f(w + 4)}" height="${f(h * .22)}" fill="${c}" rx="2"/><rect x="${f(x + w / 2)}" y="${f(base - h)}" width="${f(w / 2)}" height="${f(h)}" fill="#000" opacity=".12"/><rect x="${f(x + w / 2 - w * .07)}" y="${f(base - h - 4)}" width="${f(w * .14)}" height="${f(h + 4)}" fill="${rb}"/><path d="M${f(x + w / 2)} ${f(base - h - 4)}c-6 -10 -18 -10 -16 -2 2 5 12 3 16 2zm0 0c6 -10 18 -10 16 -2 -2 5 -12 3 -16 2z" fill="none" stroke="${rb}" stroke-width="2.4"/>`;
  }
  function snowman(x, base, s) {
    return `<g transform="translate(${f(x)} ${f(base)}) scale(${f(s)})">
      <ellipse cx="0" cy="-2" rx="46" ry="8" fill="#000" opacity=".1"/>
      <circle cx="0" cy="-38" r="40" fill="url(#gSnow)"/><circle cx="0" cy="-98" r="29" fill="url(#gSnow)"/><circle cx="0" cy="-144" r="21" fill="url(#gSnow)"/>
      <path d="M-22 -116q22 10 44 0l-2 10q-20 8 -40 0z" fill="${P.cr}"/><path d="M12 -110l10 30 8 -4 -10 -28z" fill="${P.crD}"/>
      <rect x="-17" y="-178" width="34" height="26" rx="3" fill="#1d1d24"/><rect x="-25" y="-156" width="50" height="7" rx="3" fill="#1d1d24"/><rect x="-17" y="-162" width="34" height="5" fill="${P.cr}"/>
      <circle cx="-7" cy="-148" r="2.8" fill="#1d1d24"/><circle cx="7" cy="-148" r="2.8" fill="#1d1d24"/><path d="M0 -142l18 4 -18 3z" fill="#f08a24"/>
      <circle cx="0" cy="-98" r="3" fill="#1d1d24"/><circle cx="0" cy="-84" r="3" fill="#1d1d24"/><circle cx="0" cy="-48" r="3" fill="#1d1d24"/>
      <path d="M-27 -104l-36 -22M-48 -117l-6 -12M26 -104l36 -26M49 -122l4 -12" stroke="${P.woodD}" stroke-width="4" stroke-linecap="round"/></g>`;
  }

  /* the town-square tree: twinkling ornaments, bulbs, a star */
  function bigTree(x, base, h) {
    reseed(99);
    let s = `<circle cx="${f(x)}" cy="${f(base - h - 6)}" r="${f(h * .34)}" fill="url(#gStar)" opacity=".85"/>`;
    s += pine(x, base, h, { tiers: 5, wk: 1.05, c1: '#17644a', c2: P.pineD, snowO: .9 });
    const tiers = 5, w = h * .64 * 1.05;
    // garlands of bulbs
    for (let i = 1; i < tiers; i++) {
      const yB = base - h * .1 - (tiers - 1 - i) * h * (.62 / tiers), wi = w * (.42 + .58 * (i + 1) / tiers);
      const y0 = yB - h * .1, xl = x - wi * .36, xr = x + wi * .36;
      s += `<path d="M${f(xl)} ${f(y0 - h * .03)}Q${f(x)} ${f(y0 + h * .06)} ${f(xr)} ${f(y0 - h * .05)}" stroke="${P.goldL}" stroke-width="2" fill="none" opacity=".7"/>`;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, u = 1 - t, bx = u * u * xl + 2 * u * t * x + t * t * xr, by = u * u * (y0 - h * .03) + 2 * u * t * (y0 + h * .06) + t * t * (y0 - h * .05);
        const c = ['#ffd47a', '#ff6b78', '#fff3d6', '#8ef0c0'][(k + i) % 4];
        s += fx(`<circle class="tb" style="--d:${f(R() * 3)}s" cx="${f(bx)}" cy="${f(by + 3)}" r="${f(h * .011 + 1.6)}" fill="${c}"/>`);
      }
      // ornaments
      for (let k = 0; k < 3 + i; k++) {
        const t = (k + .5) / (3 + i), ox = x - wi * .42 + wi * .84 * t + rr(-6, 6), oy = yB - h * .02 - Math.abs(t - .5) * h * .06 + rr(-4, 2);
        R();
        s += bauble(ox, oy, h * .022 + 3, ['cr', 'go', 'iv', 'cr', 'go'][(k + i) % 5]);
      }
    }
    // star
    const sy = base - h - 4, sr = h * .07;
    let sp = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? sr * .45 : sr; sp += (i ? 'L' : 'M') + f(x + Math.cos(a) * r) + ' ' + f(sy + Math.sin(a) * r); }
    s += `<path class="tree-star" d="${sp}Z" fill="url(#gGoldF)" stroke="#fff3c4" stroke-width="1.5" stroke-linejoin="round"/>`;
    // gifts
    s += gift(x - h * .2, base + 4, h * .09, h * .07, P.cr) + gift(x - h * .1, base + 6, h * .07, h * .1, P.em3) + gift(x + h * .06, base + 5, h * .1, h * .08, '#e9dcc3', P.cr) + gift(x + h * .16, base + 6, h * .06, h * .05, P.gold, P.cr);
    return `<g class="bigtree">${s}</g>`;
  }

  /* string of lights between two points */
  function lightString(x0, y0, x1, y1, sag, n, cls = 'tb') {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag;
    let s = `<path d="M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#1f2a2a" stroke-width="1.4" fill="none"/>`;
    for (let k = 1; k < n; k++) {
      const t = k / n, u = 1 - t, bx = u * u * x0 + 2 * u * t * cx + t * t * x1, by = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const c = ['#ffd47a', '#ff6b78', '#fff3d6', '#8ef0c0'][k % 4];
      s += fx(`<circle class="${cls}" style="--d:${f(k * .37 % 3)}s" cx="${f(bx)}" cy="${f(by + 5)}" r="3.6" fill="${c}"/>`);
    }
    return s;
  }

  /* ---------- the full village scene, in depth layers (viewBox 0 0 1600 1000) ---------- */
  function scene() {
    reseed(11);
    const L = {}, X0 = -1700, X1 = 2300;
    const wave = (y, amp, step, k = 0) => { let d = `M${X0} ${y}`; for (let x = X0, i = k; x < X1; x += step, i++) d += `Q${x + step / 2} ${y + (i % 2 ? amp : -amp)} ${x + step} ${y}`; return d; };
    // far mountains with snow caps
    let m = `M${X0} 700`, caps = '';
    for (let x = X0, i = 0; x <= X1; x += 130, i++) {
      const py = 430 + ((i * 53) % 140), vy = 560 + ((i * 31) % 60);
      m += `L${x} ${py}L${x + 65} ${vy}`;
      caps += `M${x} ${py}L${x + 30} ${py + 40}L${x + 16} ${py + 36}L${x + 2} ${py + 56}L${x - 14} ${py + 40}L${x - 30} ${py + 42}Z`;
    }
    L.mountains = `<path d="${m}L${X1} 700Z" fill="url(#gMtn)"/><path d="${caps}" fill="#e6eef0" opacity=".9"/><path d="${wave(625, 14, 200)}V700H${X0}Z" fill="url(#gSnowFar)" opacity=".55"/>`;
    // tiny far pines and houses
    let far = '';
    for (let x = X0; x < X1; x += 36) far += pine(x + rr(-8, 8), 690 + rr(-6, 8), rr(34, 60), { tiers: 3, c1: '#113f35', c2: '#082a22', snowO: .7 });
    for (let x = X0 + 60; x < X1; x += 180) {
      const hx = x + rr(-30, 30), w = rr(42, 60);
      far += `<rect x="${f(hx)}" y="${f(700 - w * .7)}" width="${f(w)}" height="${f(w * .7)}" fill="#2a3f46"/><path d="M${f(hx - 6)} ${f(700 - w * .7)}L${f(hx + w / 2)} ${f(700 - w * 1.15)}L${f(hx + w + 6)} ${f(700 - w * .7)}Z" fill="#dfe8ea"/><rect x="${f(hx + w * .2)}" y="${f(700 - w * .5)}" width="${f(w * .18)}" height="${f(w * .2)}" fill="${P.win}"/><rect x="${f(hx + w * .6)}" y="${f(700 - w * .5)}" width="${f(w * .18)}" height="${f(w * .2)}" fill="${P.win}" opacity=".8"/>`;
    }
    far += `<path d="${wave(708, 8, 260)}V745H${X0}Z" fill="url(#gSnowFar)"/>`;
    L.far = far;
    // village row (its twinkling lights are kept apart in L.villageFx)
    [L.village, L.villageFx] = split(() => {
    let v = `<path d="${wave(760, 16, 320)}V830H${X0}Z" fill="url(#gSnow)"/>`;
    v += house(-400, 776, 140, 112, { wall: '#2f5f57', roof: '#4b2626', win: 2, lights: true });
    v += house(-230, 782, 120, 100, { wall: '#d4b48b', roof: '#3a2b40', win: 1 });
    v += pine(-60, 792, 150, { tiers: 4 });
    v += house(70, 780, 150, 120, { wall: '#c7a274', roof: '#4b2626', win: 2, lights: true });
    v += house(250, 772, 120, 100, { wall: '#9a3b3b', roof: '#2c3d3a', win: 1, doorC: '#e8d6b0' });
    v += house(395, 778, 160, 132, { wall: '#e3d3b4', roof: '#3a2b40', win: 2, lights: true });
    v += house(940, 780, 116, 96, { wall: '#b6574a', roof: '#2c3d3a', win: 1 });
    v += clockTower(1080, 786, 96, 250);
    v += house(1200, 776, 150, 124, { wall: '#2f5f57', roof: '#5b2a2a', win: 2, doorC: '#c9a77c', lights: true });
    v += house(1370, 782, 130, 106, { wall: '#d4b48b', roof: '#3a2b40', win: 1 });
    v += house(1640, 778, 150, 120, { wall: '#9a3b3b', roof: '#2c3d3a', win: 2, lights: true });
    v += house(1820, 784, 130, 104, { wall: '#e3d3b4', roof: '#4b2626', win: 1 });
    v += pine(600, 790, 150, { tiers: 4 }) + pine(1530, 790, 170, { tiers: 4 }) + pine(30, 792, 120, { tiers: 3 });
    v += lightString(140, 660, 470, 650, 40, 14) + lightString(1240, 652, 1435, 676, 34, 9) + lightString(-360, 668, -170, 690, 30, 9);
    return v;
    });
    // town square: big tree, lamps, light strings
    [L.square, L.squareFx] = split(() => {
    let sq = `<path d="M240 905Q500 820 800 836T1360 905V950H240Z" fill="url(#gSnow)"/>`;
    sq += `<ellipse cx="800" cy="880" rx="210" ry="26" fill="#fff" opacity=".55"/>`;
    sq += lamp(560, 880, 150) + lamp(1040, 880, 150);
    sq += lightString(560, 730, 800, 560, 70, 12) + lightString(800, 560, 1040, 730, 70, 12);
    sq += bigTree(800, 872, 440);
    return sq;
    });
    // foreground: snowbanks, big pines, snowman, fence, gifts
    let fg = `<path d="${wave(905, 26, 440)}V1040H${X0}Z" fill="url(#gSnow)"/><path d="${wave(950, 18, 520, 1)}V1040H${X0}Z" fill="#fff"/>`;
    for (let i = 0; i < 9; i++) { const x = 140 + i * 34; fg += `<rect x="${f(x)}" y="${f(880 + i * 2.2)}" width="8" height="46" fill="${P.wood}"/><ellipse cx="${f(x + 4)}" cy="${f(880 + i * 2.2)}" rx="7" ry="4" fill="#fff"/>`; }
    fg += `<path d="M140 892Q290 896 440 912" stroke="${P.wood}" stroke-width="5" fill="none"/><path d="M140 912Q290 916 440 930" stroke="${P.wood}" stroke-width="5" fill="none"/>`;
    fg += pine(-300, 1010, 380, { tiers: 5 }) + pine(70, 1000, 420, { tiers: 5, wk: .95 }) + pine(210, 1010, 230, { tiers: 4 });
    fg += pine(1260, 1012, 300, { tiers: 4 }) + pine(1530, 1000, 460, { tiers: 5 }) + pine(1400, 1010, 260, { tiers: 4 }) + pine(1820, 1010, 360, { tiers: 5 });
    fg += snowman(1110, 962, .78);
    fg += gift(560, 972, 46, 36, P.cr) + gift(612, 976, 34, 46, P.em3) + gift(990, 978, 52, 34, '#e9dcc3', P.cr);
    fg += sparkle(470, 960, 6) + sparkle(1180, 950, 5) + sparkle(940, 990, 4) + sparkle(-120, 960, 6);
    L.front = fg;
    return L;
  }

  /* ---------- the Christmas Express (viewBox 0 0 1000 230) ---------- */
  function train() {
    const wheel = (cx, cy, r, c = '#2a1c14') => `<g class="wheel" data-c="${cx},${cy}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${P.gold}" stroke-width="3"/>${[0, 45, 90, 135].map(a => `<line x1="${cx - Math.cos(a * Math.PI / 180) * r * .85}" y1="${cy - Math.sin(a * Math.PI / 180) * r * .85}" x2="${cx + Math.cos(a * Math.PI / 180) * r * .85}" y2="${cy + Math.sin(a * Math.PI / 180) * r * .85}" stroke="${P.goldL}" stroke-width="2"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${r * .22}" fill="${P.gold}"/></g>`;
    let s = '';
    // carriage 2 (rear): emerald with lit windows
    s += `<rect x="20" y="78" width="250" height="100" rx="10" fill="${P.em3}"/><rect x="14" y="66" width="262" height="18" rx="8" fill="${P.crD}"/><rect x="14" y="60" width="262" height="10" rx="5" fill="${P.snow}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${36 + i * 58}" y="96" width="40" height="40" rx="6" fill="${P.win}"/><rect x="${30 + i * 58}" y="90" width="52" height="52" rx="8" fill="url(#gWarm)" opacity=".5"/>`;
    s += `<rect x="20" y="150" width="250" height="6" fill="${P.gold}"/>` + wheel(70, 184, 22) + wheel(220, 184, 22);
    s += `<rect x="270" y="150" width="30" height="8" fill="#2a1c14"/>`;
    // flat car with a little tree and gifts
    s += `<rect x="300" y="146" width="200" height="22" rx="4" fill="${P.crD}"/><rect x="300" y="140" width="200" height="8" rx="3" fill="${P.gold}"/>`;
    s += pine(372, 142, 120, { tiers: 4, c1: '#1c6b50' }) + `<g>${[[330, P.cr], [412, P.gold], [452, '#e9dcc3']].map(([x, c], i) => gift(x, 141, 32 + i * 4, 30 + i * 3, c, i === 1 ? P.cr : P.goldL)).join('')}</g>`;
    s += `<circle cx="372" cy="24" r="6" fill="${P.goldL}"/>` + wheel(340, 184, 18) + wheel(460, 184, 18);
    s += `<rect x="500" y="150" width="30" height="8" fill="#2a1c14"/>`;
    // engine
    s += `<rect x="530" y="70" width="120" height="110" rx="8" fill="${P.cr}"/><rect x="520" y="56" width="140" height="18" rx="6" fill="#2a1c14"/><rect x="520" y="50" width="140" height="9" rx="4" fill="${P.snow}"/>`;
    s += `<rect x="550" y="88" width="80" height="46" rx="6" fill="${P.win}"/><rect x="540" y="80" width="100" height="62" rx="8" fill="url(#gWarm)" opacity=".55"/>`;
    s += `<rect x="650" y="96" width="230" height="84" rx="40" fill="${P.cr}"/><path d="M650 138h230v2a40 40 0 0 1 -40 40H690a40 40 0 0 1 -40 -40z" fill="#000" opacity=".12"/>`;
    for (const x of [700, 770, 840]) s += `<rect x="${x}" y="96" width="9" height="84" fill="${P.gold}"/>`;
    s += `<rect x="868" y="104" width="22" height="68" rx="8" fill="#2a1c14"/><circle cx="900" cy="122" r="11" fill="${P.goldL}"/><circle cx="900" cy="122" r="44" fill="url(#gWarm)" class="headlight"/>`;
    s += `<path d="M720 96v-46h-14l-6 -16h56l-6 16h-14v46z" fill="#2a1c14"/><ellipse cx="728" cy="32" rx="30" ry="7" fill="${P.snow}"/>`;
    s += `<path d="M800 96v-18a10 10 0 0 1 20 0v18z" fill="${P.gold}"/>`;
    s += `<path d="M880 180l40 0 -30 -26z" fill="#2a1c14"/>`;
    s += `<g class="bell">${bow(600, 66, .45)}</g>`;
    s += `<circle cx="600" cy="120" r="14" fill="none" stroke="${P.pineL}" stroke-width="6"/>`;
    s += wheel(585, 180, 26) + wheel(700, 176, 30) + wheel(790, 176, 30) + wheel(860, 186, 16);
    s += `<path d="M700 176L790 176" stroke="${P.gold}" stroke-width="5" class="rod"/>`;
    // smoke puffs (animated in CSS)
    s += `<g class="puffs">${[0, 1, 2, 3, 4].map(i => `<circle cx="728" cy="18" r="${18 + i * 6}" fill="url(#gSmoke)" style="--i:${i}"/>`).join('')}</g>`;
    return `<svg viewBox="0 0 1000 230" class="train-svg" aria-hidden="true">${s}</svg>`;
  }

  /* a little station / cottage for each agenda stop (viewBox 0 0 300 330):
     a still drawing plus a separate light layer for its bulbs and smoke */
  function stop(i) {
    reseed(200 + i);
    const walls = ['#c7a274', '#9a3b3b', '#2f5f57', '#e3d3b4', '#b6574a'], roofs = ['#4b2626', '#2c3d3a', '#5b2a2a', '#3a2b40', '#2c3d3a'];
    const [still, moving] = split(() => {
      // a soft snowdrift the cottage sits in (no hard edges against the hills)
      let s = `<ellipse cx="150" cy="320" rx="138" ry="22" fill="#000" opacity=".08"/>`;
      s += pine(36, 312, 156, { tiers: 4 }) + pine(270, 314, 124, { tiers: 3 });
      s += house(70, 300, 160, 130, { wall: walls[i % 5], roof: roofs[i % 5], win: 2, lights: true });
      s += lamp(250, 308, 114, { wreath: i % 2 === 0 });
      s += `<path d="M0 330C18 306 62 294 150 293S282 306 300 330Z" fill="url(#gSnow)"/><path d="M44 303Q150 295 258 303" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8" fill="none"/>`;
      return s;
    });
    return `<svg viewBox="0 0 300 330" aria-hidden="true">${still}</svg><svg class="fxl" viewBox="0 0 300 330" aria-hidden="true">${moving}</svg>`;
  }

  /* gift box for Secret Santa (viewBox 0 0 400 420): parts animated separately */
  function giftBox() {
    return {
      // wrapping paper: little gold stars and snowflakes, a ribbon both ways
      base: `<svg viewBox="0 0 400 300" aria-hidden="true"><defs><clipPath id="gbClip"><rect x="40" y="20" width="320" height="270" rx="10"/></clipPath></defs><g clip-path="url(#gbClip)"><rect x="40" y="20" width="320" height="270" fill="${P.cr}"/>${(() => { let o = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const x = 52 + c * 44 + (r % 2) * 22, y = 44 + r * 46; o += (r + c) % 2 ? sparkle(x, y, 6, P.goldL) : `<path d="M${x} ${y - 7}v14M${x - 6} ${y - 3.5}l12 7M${x - 6} ${y + 3.5}l12 -7" stroke="#ffd6db" stroke-width="1.6" stroke-linecap="round"/>`; } return `<g opacity=".38">${o}</g>`; })()}<rect x="40" y="20" width="160" height="270" fill="#fff" opacity=".06"/><rect x="200" y="20" width="160" height="270" fill="#000" opacity=".14"/><rect x="40" y="132" width="320" height="40" fill="url(#gRibbon)"/><rect x="176" y="20" width="48" height="270" fill="url(#gGoldF)"/><rect x="176" y="132" width="48" height="40" fill="#fff" opacity=".18"/><rect x="40" y="20" width="320" height="16" fill="#000" opacity=".18"/></g></svg>`,
      lid: `<svg viewBox="0 0 400 100" aria-hidden="true"><rect x="20" y="20" width="360" height="74" rx="10" fill="${P.crL}"/><rect x="200" y="20" width="180" height="74" fill="#000" opacity=".1"/><rect x="172" y="20" width="56" height="74" fill="url(#gGoldF)"/><rect x="20" y="16" width="360" height="12" rx="6" fill="#fff" opacity=".18"/><rect x="20" y="84" width="360" height="10" rx="5" fill="#000" opacity=".15"/></svg>`,
      bow: `<svg viewBox="-120 -90 240 160" aria-hidden="true">${bow(0, 0, 2.4, P.gold, P.goldD)}</svg>`,
    };
  }

  /* postage stamp for the RSVP card */
  function stamp() {
    let perf = '';
    for (let i = 0; i <= 12; i++) perf += `<circle cx="${i * 10}" cy="0" r="3.4"/><circle cx="${i * 10}" cy="140" r="3.4"/>`;
    for (let i = 0; i <= 14; i++) perf += `<circle cx="0" cy="${i * 10}" r="3.4"/><circle cx="120" cy="${i * 10}" r="3.4"/>`;
    return `<svg viewBox="0 0 120 140" aria-hidden="true"><defs><mask id="stm"><rect width="120" height="140" fill="#fff"/><g fill="#000">${perf}</g></mask></defs>
      <g mask="url(#stm)"><rect width="120" height="140" fill="#fbf3e2"/><rect x="10" y="10" width="100" height="120" fill="${P.em}"/>
      <circle cx="80" cy="36" r="10" fill="#fff6dc"/>${pine(60, 116, 82, { tiers: 4, c1: '#1f7a57' })}${sparkle(30, 32, 5, '#fff')}${sparkle(96, 64, 3, '#fff')}
      <text x="16" y="124" font-family="Playfair Display,serif" font-size="11" fill="${P.goldL}">₹5</text><text x="104" y="124" text-anchor="end" font-family="Inter,sans-serif" font-size="7" letter-spacing="1" fill="${P.goldL}">NOEL</text></g></svg>`;
  }

  /* the venue door (viewBox 0 0 320 440): frame + a separate door leaf */
  function doorFrame() {
    // fairy lights around the arch (still, so they cost nothing to draw)
    let lights = '';
    const pts = [];
    for (let y = 430; y > 150; y -= 30) pts.push([24, y]);
    for (let a = 180; a <= 360; a += 15) pts.push([160 + Math.cos(a * Math.PI / 180) * 136, 150 + Math.sin(a * Math.PI / 180) * 136]);
    for (let y = 160; y < 440; y += 30) pts.push([296, y]);
    pts.forEach(([x, y], i) => {
      const c = ['#ffd47a', '#ff6b78', '#fff3d6', '#8ef0c0'][i % 4];
      lights += `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${c}" opacity=".22"/><circle cx="${f(x)}" cy="${f(y)}" r="3.6" fill="${c}"/>`;
    });
    return `<svg viewBox="0 0 320 440" aria-hidden="true"><defs><radialGradient id="gWallFade" cx=".5" cy=".62" r=".6"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="mWall" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="440"><rect width="320" height="440" fill="url(#gWallFade)"/></mask></defs>
      <g mask="url(#mWall)"><rect x="0" y="0" width="320" height="440" fill="#2a2a2f"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(r => [0, 1, 2, 3].map(c => `<rect x="${c * 84 - (r % 2) * 42}" y="${r * 42}" width="80" height="38" fill="#33333a"/>`).join('')).join('')}</g>
      <path d="M50 440V150a110 110 0 0 1 220 0V440Z" fill="#ffcf7a"/><path d="M50 440V150a110 110 0 0 1 220 0V440Z" fill="url(#gWarm)"/>
      <path d="M40 440V150a120 120 0 0 1 240 0V440" fill="none" stroke="${P.gold}" stroke-width="8"/><path d="M28 440V150a132 132 0 0 1 264 0V440" fill="none" stroke="#4a3a2a" stroke-width="10"/>
      <path d="M24 440V150a136 136 0 0 1 272 0V440" fill="none" stroke="#1f2a2a" stroke-width="1.2"/>${lights}
      <path d="M-6 440V428Q14 414 34 424Q40 432 44 440Z" fill="${P.snow}"/><path d="M326 440V428Q306 414 286 424Q280 432 276 440Z" fill="${P.snow}"/>
      <path d="M160 14l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="url(#gGoldF)"/></svg>`;
  }
  function doorLeaf() {
    return `<svg viewBox="0 0 220 400" aria-hidden="true" preserveAspectRatio="none"><path d="M0 400V110A110 110 0 0 1 220 110V400Z" fill="#7a1420"/><path d="M0 400V110A110 110 0 0 1 220 110V400Z" fill="url(#gBcr)" opacity=".35"/>
      <path d="M28 130A82 82 0 0 1 192 130" fill="none" stroke="#5c0d16" stroke-width="4"/><rect x="28" y="160" width="68" height="200" rx="6" fill="none" stroke="#5c0d16" stroke-width="4"/><rect x="124" y="160" width="68" height="200" rx="6" fill="none" stroke="#5c0d16" stroke-width="4"/>
      <circle cx="198" cy="270" r="8" fill="url(#gGoldF)"/><path d="M0 400V110A110 110 0 0 1 220 110V400" fill="none" stroke="#3b0a10" stroke-width="5"/></svg>`;
  }

  return { P, DEFS, uri, spray, garland, wreath, scene, train, stop, giftBox, stamp, doorFrame, doorLeaf, poinsettia, holly, bauble, sparkle, pine, bow };
})();
