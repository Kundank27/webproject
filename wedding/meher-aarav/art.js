/* =========================================================
   KAGAZ MAHAL · paper-cut art, drawn as SVG
   Every function returns SVG markup. Scenes are split into
   layers so they can stand up like a pop-up book.
   ========================================================= */
window.ART = (() => {
  const P = {
    ivory: '#FFF8EE', cream: '#FBF0DF', peach: '#F6D3BE', blush: '#F2B8C6', rose: '#E58BA7',
    rani: '#D6336C', raniD: '#A81E52', mari: '#F4A622', mariL: '#FFC94D', mariD: '#E07B12',
    teal: '#0F7C7A', tealL: '#5FB7B0', tealP: '#A8DAD3', ink: '#3A1F2B', gold: '#C9952F', goldL: '#E9C46A'
  };
  const r1 = n => Math.round(n * 10) / 10;
  let uid = 0;
  const id = p => `${p}${++uid}`;

  /* ---------- primitives ---------- */
  // onion dome sitting on (cx, by)
  const domeD = (cx, by, w, h) => {
    const l = cx - w / 2, r = cx + w / 2;
    return `M${r1(l + w * .1)} ${by} C${r1(l - w * .08)} ${r1(by - h * .32)} ${r1(l + w * .02)} ${r1(by - h * .62)} ${r1(cx - w * .1)} ${r1(by - h * .84)} Q${cx} ${r1(by - h * .93)} ${cx} ${r1(by - h)} Q${cx} ${r1(by - h * .93)} ${r1(cx + w * .1)} ${r1(by - h * .84)} C${r1(r - w * .02)} ${r1(by - h * .62)} ${r1(r + w * .08)} ${r1(by - h * .32)} ${r1(r - w * .1)} ${by} Z`;
  };
  const finial = (cx, ty, s, fill) => `<rect x="${r1(cx - s * .06)}" y="${r1(ty - s * .55)}" width="${r1(s * .12)}" height="${r1(s * .55)}" fill="${fill}"/><circle cx="${cx}" cy="${r1(ty - s * .62)}" r="${r1(s * .13)}" fill="${fill}"/><circle cx="${cx}" cy="${r1(ty - s * .3)}" r="${r1(s * .1)}" fill="${fill}"/>`;
  // cusped (Mughal/Rajput) arch opening, (x, y) = top-left of bounding box
  const archD = (x, y, w, h) => {
    const m = x + w / 2, s = h * .42;
    return `M${r1(x)} ${r1(y + h)} L${r1(x)} ${r1(y + s)} C${r1(x)} ${r1(y + s * .35)} ${r1(x + w * .22)} ${r1(y + s * .12)} ${r1(m - w * .08)} ${r1(y + s * .08)} Q${r1(m)} ${r1(y)} ${r1(m)} ${r1(y - h * .05)} Q${r1(m)} ${r1(y)} ${r1(m + w * .08)} ${r1(y + s * .08)} C${r1(x + w * .78)} ${r1(y + s * .12)} ${r1(x + w)} ${r1(y + s * .35)} ${r1(x + w)} ${r1(y + s)} L${r1(x + w)} ${r1(y + h)} Z`;
  };
  const arches = (x, y, w, h, n, gap, fill) => {
    let s = '';
    const aw = (w - gap * (n + 1)) / n;
    for (let i = 0; i < n; i++) s += `<path d="${archD(x + gap + i * (aw + gap), y, aw, h)}" fill="${fill}"/>`;
    return s;
  };
  const merlons = (x, y, w, n, fill, hgt = 7) => {
    let s = '';
    const mw = w / (n * 2 - 1);
    for (let i = 0; i < n; i++) s += `<path d="M${r1(x + i * mw * 2)} ${y} v${-hgt * .6} q${r1(mw / 2)} ${-hgt * .8} ${r1(mw)} 0 v${hgt * .6} Z" fill="${fill}"/>`;
    return s;
  };
  // small pavilion: pillars with arches, slab, dome
  const chhatri = (cx, by, w, c) => {
    const ph = w * .62, sl = by - ph;
    return `<rect x="${r1(cx - w / 2)}" y="${r1(sl)}" width="${w}" height="${r1(ph)}" fill="${c.wall}"/>` +
      arches(cx - w / 2, sl + ph * .18, w, ph * .82, 3, w * .07, c.hole) +
      `<rect x="${r1(cx - w * .62)}" y="${r1(sl - w * .08)}" width="${r1(w * 1.24)}" height="${r1(w * .1)}" fill="${c.trim}"/>` +
      `<path d="${domeD(cx, sl - w * .08, w * .86, w * .8)}" fill="${c.dome}"/>` + finial(cx, sl - w * .08 - w * .8, w * .5, c.trim);
  };
  // projecting balcony window
  const jharokha = (cx, by, w, c) => {
    const h = w * .9;
    return `<path d="M${r1(cx - w * .62)} ${r1(by)} h${r1(w * 1.24)} l${r1(-w * .14)} ${r1(w * .22)} h${r1(-w * .96)} Z" fill="${c.trim}"/>` +
      `<rect x="${r1(cx - w / 2)}" y="${r1(by - h)}" width="${w}" height="${r1(h)}" fill="${c.wall}"/>` +
      `<path d="${archD(cx - w * .34, by - h * .82, w * .68, h * .76)}" fill="${c.hole}"/>` +
      `<rect x="${r1(cx - w * .6)}" y="${r1(by - h - w * .07)}" width="${r1(w * 1.2)}" height="${r1(w * .09)}" fill="${c.trim}"/>` +
      `<path d="M${r1(cx - w * .48)} ${r1(by - h - w * .07)} Q${cx} ${r1(by - h - w * .62)} ${r1(cx + w * .48)} ${r1(by - h - w * .07)} Z" fill="${c.dome}"/>`;
  };
  // jaali (lattice) strip
  const jaali = (x, y, w, h, fill) => {
    let s = '';
    const n = Math.max(2, Math.round(w / 9));
    for (let i = 0; i < n; i++) {
      const cx = x + (i + .5) * w / n;
      s += `<path d="M${r1(cx)} ${r1(y + 1)} l${r1(w / n * .38)} ${r1(h / 2 - 1)} l${r1(-w / n * .38)} ${r1(h / 2 - 1)} l${r1(-w / n * .38)} ${r1(-h / 2 + 1)} Z" fill="${fill}"/>`;
    }
    return s;
  };

  /* ---------- palace (three paper layers) ---------- */
  // ground line at gy, centred on cx, scale k
  function palace(cx, gy, k, layer) {
    const c = {
      back: { wall: '#F7D9C6', hole: '#E9A8B9', trim: '#E8B98A', dome: '#F9E3D3' },
      main: { wall: P.ivory, hole: '#E491AB', trim: P.goldL, dome: '#FFF3E2' },
      front: { wall: '#FCE9D8', hole: '#C95A80', trim: P.gold, dome: P.ivory }
    }[layer];
    const X = v => r1(cx + v * k), Y = v => r1(gy - v * k), S = v => r1(v * k);
    let s = '';
    if (layer === 'back') {
      // tall rear towers and a big central dome
      [[-300, 300, 120], [300, 300, 120], [-190, 360, 90], [190, 360, 90]].forEach(([x, h, w]) => {
        s += `<rect x="${X(x - w / 2)}" y="${Y(h)}" width="${S(w)}" height="${S(h)}" fill="${c.wall}"/>`;
        for (let r = 0; r < 3; r++) s += arches(cx + (x - w / 2) * k, gy - (h - 30 - r * 80) * k, S(w), S(46), 2, S(18), c.hole);
        s += merlons(cx + (x - w / 2) * k, gy - h * k, S(w), 5, c.wall, S(10));
        s += chhatri(X(x), Y(h), S(w * .5), c);
      });
      s += `<rect x="${X(-120)}" y="${Y(330)}" width="${S(240)}" height="${S(330)}" fill="${c.wall}"/>`;
      s += arches(cx - 120 * k, gy - 300 * k, S(240), S(54), 4, S(16), c.hole);
      s += `<path d="${domeD(cx, gy - 330 * k, S(210), S(190))}" fill="${c.dome}"/>` + finial(cx, gy - 520 * k, S(70), c.trim);
      s += `<rect x="${X(-112)}" y="${Y(338)}" width="${S(224)}" height="${S(10)}" fill="${c.trim}"/>`;
      s += chhatri(X(-150), Y(330), S(46), c) + chhatri(X(150), Y(330), S(46), c);
    } else if (layer === 'main') {
      // long facade with two wings, rows of arches, balconies and pavilions
      const wings = [[-460, -230, 190], [230, 460, 190], [-230, 230, 250]];
      wings.forEach(([a, b, h]) => {
        s += `<rect x="${X(a)}" y="${Y(h)}" width="${S(b - a)}" height="${S(h)}" fill="${c.wall}"/>`;
        s += `<rect x="${X(a - 6)}" y="${Y(h + 6)}" width="${S(b - a + 12)}" height="${S(8)}" fill="${c.trim}"/>`;
        s += merlons(cx + a * k, gy - (h + 6) * k, S(b - a), Math.round((b - a) / 26), c.wall, S(12));
        const rows = h > 200 ? 3 : 2;
        for (let r = 0; r < rows; r++) {
          const ry = h - 46 - r * 70;
          s += arches(cx + a * k, gy - ry * k, S(b - a), S(44), Math.round((b - a) / 44), S(12), c.hole);
          s += `<rect x="${X(a)}" y="${Y(ry - 46)}" width="${S(b - a)}" height="${S(4)}" fill="${c.trim}" opacity=".7"/>`;
        }
        s += jaali(cx + a * k, gy - (h - 8) * k, S(b - a), S(14), c.hole);
      });
      [[-340, 190], [340, 190], [-100, 250], [100, 250]].forEach(([x, h]) => { s += jharokha(X(x), Y(h - 100), S(54), c); });
      [[-430, 196], [430, 196], [-260, 196], [260, 196]].forEach(([x, h]) => { s += chhatri(X(x), Y(h), S(52), c); });
      s += `<path d="${domeD(X(-180), gy - 256 * k, S(84), S(76))}" fill="${c.dome}"/>` + finial(X(-180), gy - 332 * k, S(34), c.trim);
      s += `<path d="${domeD(X(180), gy - 256 * k, S(84), S(76))}" fill="${c.dome}"/>` + finial(X(180), gy - 332 * k, S(34), c.trim);
    } else {
      // front gate, ghat steps and corner kiosks
      s += `<rect x="${X(-520)}" y="${Y(36)}" width="${S(1040)}" height="${S(36)}" fill="${c.wall}"/>`;
      for (let i = 0; i < 3; i++) s += `<rect x="${X(-540 - i * 14)}" y="${Y(14 - i * 7 + 7)}" width="${S(1080 + i * 28)}" height="${S(7)}" fill="${i % 2 ? c.wall : '#F3D4BC'}"/>`;
      s += jaali(cx - 520 * k, gy - 30 * k, S(1040), S(16), '#E6B79C');
      // gate
      s += `<rect x="${X(-92)}" y="${Y(178)}" width="${S(184)}" height="${S(178)}" fill="${c.wall}"/>`;
      s += `<path d="${archD(cx - 56 * k, gy - 150 * k, S(112), S(150))}" fill="${c.hole}"/>`;
      s += `<path d="${archD(cx - 44 * k, gy - 136 * k, S(88), S(136))}" fill="#F7B04B"/>`;
      s += `<path d="${archD(cx - 36 * k, gy - 126 * k, S(72), S(126))}" fill="#FFE1A6"/>`;
      s += `<rect x="${X(-100)}" y="${Y(186)}" width="${S(200)}" height="${S(9)}" fill="${c.trim}"/>`;
      s += merlons(cx - 92 * k, gy - 186 * k, S(184), 7, c.wall, S(12));
      s += chhatri(X(-70), Y(186), S(40), c) + chhatri(X(70), Y(186), S(40), c);
      s += `<path d="${domeD(cx, gy - 190 * k, S(70), S(66))}" fill="${c.dome}"/>` + finial(cx, gy - 256 * k, S(30), c.trim);
      // corner kiosks on the ghat
      [-470, 470].forEach(x => { s += chhatri(X(x), Y(36), S(58), c); });
      // gate toran
      for (let i = 0; i < 9; i++) {
        const x = cx + (-48 + i * 12) * k, y = gy - (146 - Math.sin(i / 8 * Math.PI) * 10) * k;
        s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${S(4.2)}" fill="${i % 2 ? P.rani : P.mari}"/>`;
      }
    }
    return s;
  }

  /* ---------- nature ---------- */
  const ridge = (w, y, amp, seed, h) => {
    let d = `M0 ${h} L0 ${y}`;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x0 = i * w / n, x1 = (i + 1) * w / n, ym = y - amp * (.55 + .45 * Math.sin(seed + i * 1.7));
      d += ` Q${r1((x0 + x1) / 2)} ${r1(ym)} ${r1(x1)} ${r1(y - amp * .2 * Math.cos(seed + i))}`;
    }
    return d + ` L${w} ${h} Z`;
  };
  const marigoldD = (cx, cy, r, n = 14) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, a2 = (i + .5) / n * Math.PI * 2;
      const x = cx + Math.cos(a) * r * .86, y = cy + Math.sin(a) * r * .86;
      const qx = cx + Math.cos(a2 - Math.PI / n) * r * 1.08, qy = cy + Math.sin(a2 - Math.PI / n) * r * 1.08;
      d += i ? ` Q${r1(qx)} ${r1(qy)} ${r1(x)} ${r1(y)}` : `M${r1(x)} ${r1(y)}`;
    }
    return d + 'Z';
  };
  const marigold = (cx, cy, r, c1 = P.mari, c2 = P.mariD) =>
    `<path d="${marigoldD(cx, cy, r)}" fill="${c1}"/><path d="${marigoldD(cx, cy, r * .66, 11)}" fill="${c2}"/><path d="${marigoldD(cx, cy, r * .36, 8)}" fill="${c1}"/>`;
  const leafD = (x, y, len, ang, wid = .32) => {
    const a = ang * Math.PI / 180, dx = Math.cos(a) * len, dy = Math.sin(a) * len, nx = -Math.sin(a) * len * wid, ny = Math.cos(a) * len * wid;
    return `M${r1(x)} ${r1(y)} Q${r1(x + dx / 2 + nx)} ${r1(y + dy / 2 + ny)} ${r1(x + dx)} ${r1(y + dy)} Q${r1(x + dx / 2 - nx)} ${r1(y + dy / 2 - ny)} ${r1(x)} ${r1(y)}Z`;
  };
  const lotus = (cx, cy, s, c1 = P.blush, c2 = P.rani) => {
    let o = '';
    [[-62, .8, c2], [62, .8, c2], [-34, .95, c1], [34, .95, c1], [0, 1, '#FCE4EC']].forEach(([a, k, f]) => {
      o += `<path d="${leafD(cx, cy, s * k, -90 + a, .36)}" fill="${f}"/>`;
    });
    return o + `<ellipse cx="${cx}" cy="${r1(cy + s * .04)}" rx="${r1(s * .5)}" ry="${r1(s * .1)}" fill="${P.teal}"/>`;
  };
  const pad = (cx, cy, r) => `<path d="M${cx} ${cy} L${r1(cx + r * .9)} ${r1(cy - r * .12)} A${r} ${r * .34} 0 1 1 ${r1(cx + r * .9)} ${r1(cy + r * .1)} Z" fill="${P.tealL}"/>`;
  const boat = (cx, cy, s, flip) => {
    const f = flip ? -1 : 1;
    return `<g transform="translate(${cx} ${cy}) scale(${f * s} ${s})">
      <path d="M-60 0 Q-40 16 0 16 Q44 16 66 -10 Q40 2 0 2 Q-36 2 -60 0Z" fill="${P.rani}"/>
      <path d="M-30 0 L-30 -26 L26 -26 L26 0 Z" fill="${P.ivory}"/>
      <path d="M-36 -26 Q-2 -46 32 -26 Z" fill="${P.mari}"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${-33 + i * 12.6}" cy="-26" r="3.2" fill="${P.raniD}"/>`).join('')}
      <path d="M38 -2 L60 -34" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>
    </g>`;
  };
  const bird = (x, y, s) => `<path d="M${x} ${y} q${r1(s * .5)} ${r1(-s * .45)} ${s} 0 q${r1(s * .5)} ${r1(-s * .45)} ${s} 0" fill="none" stroke="${P.ink}" stroke-width="${r1(s * .14)}" stroke-linecap="round"/>`;
  const flower = (cx, cy, r, n, c1, c2, c3) => {
    let o = '';
    for (let i = 0; i < n; i++) o += `<path d="${leafD(cx, cy, r, i / n * 360 + 90 / n, .5)}" fill="${c1}"/>`;
    for (let i = 0; i < n; i++) o += `<path d="${leafD(cx, cy, r * .62, i / n * 360 + 270 / n, .52)}" fill="${c2}"/>`;
    return o + `<circle cx="${cx}" cy="${cy}" r="${r1(r * .2)}" fill="${c3}"/>` + `<circle cx="${cx}" cy="${cy}" r="${r1(r * .1)}" fill="${c2}"/>`;
  };
  const sunRays = (cx, cy, r, n, fill) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, b = a + Math.PI / n;
      d += `M${r1(cx + Math.cos(a - .08) * r * .7)} ${r1(cy + Math.sin(a - .08) * r * .7)} L${r1(cx + Math.cos(a + Math.PI / n / 2) * r)} ${r1(cy + Math.sin(a + Math.PI / n / 2) * r)} L${r1(cx + Math.cos(b + .08) * r * .7)} ${r1(cy + Math.sin(b + .08) * r * .7)}Z`;
    }
    return `<path d="${d}" fill="${fill}"/>`;
  };
  // hanging marigold strand
  const strand = (x, y, len, s = 1) => {
    let o = `<path d="M${x} ${y} V${y + len}" stroke="${P.raniD}" stroke-width="${1.6 * s}"/>`;
    const n = Math.floor(len / (15 * s));
    for (let i = 0; i < n; i++) o += marigold(x, y + 10 * s + i * 15 * s, 7.5 * s, i % 3 === 2 ? P.rani : P.mari, i % 3 === 2 ? P.raniD : P.mariD);
    return o + `<path d="${leafD(x, y + len + 2, 18 * s, 90, .36)}" fill="${P.teal}"/>`;
  };
  // swagged toran across the top
  function toran(w, y, sag, s = 1) {
    let o = '';
    const n = Math.round(w / (17 * s));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = t * w, yy = y + Math.sin(t * Math.PI * 3) ** 2 * sag;
      if (i % 2 === 0) o += `<path d="${leafD(x, yy + 6 * s, 26 * s, 90 + (t - .5) * 10, .34)}" fill="${i % 4 ? P.tealL : P.teal}"/>`;
    }
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = t * w, yy = y + Math.sin(t * Math.PI * 3) ** 2 * sag;
      o += marigold(x, yy, 9.5 * s, i % 5 === 0 ? P.rani : P.mari, i % 5 === 0 ? P.raniD : P.mariD);
    }
    return o;
  }

  /* ---------- the hero / pop-up scene ---------- */
  // returns [{name, z, svg}] layers, back to front. view = viewBox string
  function scene(view = '0 0 1600 1000', o = {}) {
    const W = 1600, H = 1000, G = 760, k = o.k || 1;
    const sv = (inner, cls = '', ar = 'xMidYMax slice') => `<svg class="ly ${cls}" viewBox="${view}" preserveAspectRatio="${ar}" aria-hidden="true">${inner}</svg>`;
    const L = [];
    const g1 = id('sg'), g2 = id('sg');
    L.push({ name: 'sun', svg: sv(`<defs><radialGradient id="${g1}"><stop offset="0" stop-color="#FFE7A3"/><stop offset=".6" stop-color="${P.mariL}"/><stop offset="1" stop-color="${P.mari}"/></radialGradient></defs>
      <g class="sunrays" style="transform-origin:800px 470px">${sunRays(800, 470, 250, 28, '#FFD98A')}</g>
      <circle cx="800" cy="470" r="150" fill="url(#${g1})"/>
      ${bird(300, 470, 24)}${bird(350, 445, 16)}${bird(1230, 480, 22)}${bird(1272, 456, 15)}${bird(170, 540, 14)}${bird(1400, 540, 16)}`, 'l-sun') });
    L.push({ name: 'hills', svg: sv(`<path d="${ridge(W, 650, 160, 1.2, H)}" fill="#F3C3CC"/><path d="${ridge(W, 720, 120, 3.3, H)}" fill="#E9A3B5"/>`) });
    L.push({ name: 'palace-back', svg: sv(palace(800, G - 10, k, 'back')) });
    L.push({ name: 'palace', svg: sv(palace(800, G, k, 'main')) });
    L.push({ name: 'palace-front', svg: sv(palace(800, G + 6, k, 'front'), 'l-gate') });
    L.push({ name: 'water', svg: sv(`<defs><linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD6CF"/><stop offset="1" stop-color="#4FA7A2"/></linearGradient></defs>
      <rect x="0" y="${G + 8}" width="${W}" height="${H - G + 200}" fill="url(#${g2})"/>
      <g opacity=".16" transform="translate(0 ${(G + 8) * 2}) scale(1 -1)">${palace(800, G + 6, k, 'main')}</g>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M${r1(80 + (i * 211) % 1460)} ${G + 30 + (i * 37) % 200} h${60 + (i * 13) % 90}" stroke="#E7F6F3" stroke-width="3" stroke-linecap="round" opacity=".8"/>`).join('')}
      ${boat(380, G + 110, 1.2)}${boat(1230, G + 70, .9, true)}`, 'l-water') });
    const sp = o.span || 800, lx = 800 - sp, rx = 800 + sp;
    L.push({ name: 'lotus', svg: sv(`${pad(lx + 110, 940, 70)}${pad(lx + 250, 975, 50)}${pad(rx - 260, 950, 64)}${pad(rx - 120, 915, 42)}${lotus(lx + 170, 925, 62)}${lotus(rx - 190, 935, 58)}${sp > 400 ? lotus(lx + 30, 975, 40, '#FCE4EC', P.rose) : ''}`) });
    return L;
  }

  // big paper flowers for the bottom corners (side: 'l' | 'r')
  function corner(side) {
    const L = side === 'l';
    return `<svg viewBox="0 0 320 300" aria-hidden="true" class="corner corner--${side}">
      <g transform="${L ? '' : 'translate(320 0) scale(-1 1)'}">
      ${[[-30, 230, -48, 200], [10, 300, -20, 170], [-20, 160, -70, 150], [80, 310, -4, 140]].map(([x, y, a, l], i) => `<path d="${leafD(x, y, l, a, .3)}" fill="${i % 2 ? P.tealL : P.teal}"/>`).join('')}
      ${flower(70, 250, 92, 7, L ? P.rani : P.mari, L ? P.blush : P.mariL, L ? P.mari : P.rani)}
      ${flower(190, 292, 58, 6, L ? P.mari : P.rani, L ? P.mariL : P.blush, P.ivory)}
      ${marigold(20, 150, 26)}${marigold(150, 210, 18, P.rani, P.raniD)}
      </g></svg>`;
  }
  function toranStrip(w = 1600) {
    return `<svg viewBox="0 0 ${w} 96" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${toran(w, 16, 40)}</svg>`;
  }

  /* =========================================================
     FLORA · layered paper flowers, bouquets, wreaths, arches
     ========================================================= */
  const ROSE = {
    rani: ['#FF9DBF', '#E2457E', '#B5245A'],
    blush: ['#FFF1F5', '#F8C9D6', '#E99BB4'],
    peach: ['#FFEBD9', '#FFC7A3', '#F29A6E'],
    ivory: ['#FFFFFF', '#FFF3E4', '#EED7BE'],
    mari: ['#FFE08A', '#FFBE3D', '#EE8E14']
  };
  // ranunculus-style paper rose: rings of cupped petals
  function rose(cx, cy, r, c) {
    let o = '';
    const ring = (n, rad, sz, fill, off, edge) => {
      for (let i = 0; i < n; i++) {
        const a = off + i / n * Math.PI * 2, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
        o += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(sz)}" fill="${fill}"/>`;
        if (edge) o += `<path d="M${r1(x - Math.cos(a + 1.2) * sz * .8)} ${r1(y - Math.sin(a + 1.2) * sz * .8)} A${r1(sz)} ${r1(sz)} 0 0 1 ${r1(x + Math.cos(a - 1.2) * sz * .8)} ${r1(y + Math.sin(a - 1.2) * sz * .8)}" fill="none" stroke="${edge}" stroke-width="${r1(Math.max(1, r * .03))}" opacity=".55"/>`;
      }
    };
    ring(7, r * .52, r * .48, c[2], .2, c[1]);
    ring(6, r * .34, r * .4, c[1], .6, c[0]);
    ring(5, r * .17, r * .3, c[0], 1.1, c[1]);
    o += `<circle cx="${cx}" cy="${cy}" r="${r1(r * .2)}" fill="${c[1]}"/>`;
    o += `<path d="M${r1(cx - r * .12)} ${cy} a${r1(r * .12)} ${r1(r * .12)} 0 1 1 ${r1(r * .12)} ${r1(r * .12)}" fill="none" stroke="${c[2]}" stroke-width="${r1(Math.max(1.2, r * .05))}" stroke-linecap="round"/>`;
    return o;
  }
  function jasmine(cx, cy, r, c = '#FFFFFF') {
    let o = '';
    for (let i = 0; i < 5; i++) { const a = i / 5 * 360 - 90; o += `<path d="${leafD(cx, cy, r, a, .42)}" fill="${c}"/>`; }
    return o + `<circle cx="${cx}" cy="${cy}" r="${r1(r * .18)}" fill="${P.mariL}"/>`;
  }
  const bud = (x, y, s, ang, c) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${ang})"><path d="M0 0 C${r1(-s * .5)} ${r1(-s * .4)} ${r1(-s * .3)} ${r1(-s)} 0 ${r1(-s * 1.15)} C${r1(s * .3)} ${r1(-s)} ${r1(s * .5)} ${r1(-s * .4)} 0 0Z" fill="${c}"/><path d="M0 2 l${r1(-s * .35)} ${r1(-s * .35)} M0 2 l${r1(s * .35)} ${r1(-s * .35)}" stroke="${P.teal}" stroke-width="${r1(s * .16)}" stroke-linecap="round"/></g>`;
  const vleaf = (x, y, len, ang, f, wid = .3) => {
    const a = ang * Math.PI / 180;
    return `<path d="${leafD(x, y, len, ang, wid)}" fill="${f}"/><path d="M${r1(x)} ${r1(y)} L${r1(x + Math.cos(a) * len * .85)} ${r1(y + Math.sin(a) * len * .85)}" stroke="rgba(255,255,255,.35)" stroke-width="${r1(Math.max(1, len * .012))}"/>`;
  };
  // a curving stem with little leaves, from (x,y) at angle
  function sprig(x, y, len, ang, f = P.tealL) {
    const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    const mx = (x + ex) / 2 - Math.sin(a) * len * .12, my = (y + ey) / 2 + Math.cos(a) * len * .12;
    let o = `<path d="M${r1(x)} ${r1(y)} Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" stroke="${P.teal}" stroke-width="${r1(len * .02 + 1)}" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i <= 5; i++) {
      const t = i / 6, px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey;
      o += `<path d="${leafD(px, py, len * .2, ang - 40, .4)}" fill="${f}"/><path d="${leafD(px, py, len * .2, ang + 40, .4)}" fill="${f}"/>`;
    }
    return o + `<path d="${leafD(ex, ey, len * .22, ang, .4)}" fill="${f}"/>`;
  }
  // a corner bouquet that fans up and right from its bottom-left corner
  function bouquet(o = {}) {
    const pal = o.pal || 'rani';
    const main = ROSE[pal], second = pal === 'rani' ? ROSE.peach : ROSE.rani, third = ROSE.blush;
    let s = '';
    [[-12, 300, P.teal], [-30, 330, P.tealL], [-50, 320, P.teal], [-70, 290, P.tealL], [-86, 240, P.teal], [-2, 230, P.tealL]].forEach(([a, l, f]) => { s += vleaf(10, 410, l, a, f); });
    s += sprig(40, 400, 230, -60) + sprig(60, 404, 210, -22, P.teal) + sprig(20, 380, 190, -84, P.teal);
    s += [[150, 150, -20], [250, 215, 20], [330, 300, 50], [95, 120, -10]].map(([x, y, a]) => bud(x, y, 22, a, third[2])).join('');
    s += rose(210, 270, 46, third);
    s += marigold(60, 245, 38);
    s += rose(250, 368, 56, second);
    s += rose(112, 322, 80, main);
    s += marigold(345, 392, 28, P.rani, P.raniD);
    [[170, 205, 15], [300, 255, 14], [38, 170, 13], [335, 330, 12], [190, 400, 13], [140, 250, 11]].forEach(([x, y, r]) => { s += jasmine(x, y, r); });
    s += vleaf(150, 400, 120, -8, P.teal, .28) + vleaf(10, 300, 110, -100, P.tealL, .28);
    return `<svg viewBox="0 0 420 420" aria-hidden="true" class="bq">${s}</svg>`;
  }
  // turn any art into gold foil (by lightness)
  function goldify(svg, golds = ['#FCE7B0', '#E9C46A', '#B98A2C']) {
    return svg.replace(/#([0-9A-Fa-f]{6})\b/g, (_, h) => {
      const n = parseInt(h, 16), L = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255;
      return L > .78 ? golds[0] : L > .5 ? golds[1] : golds[2];
    }).replace(/rgba\(255,255,255,\.35\)/g, 'rgba(255,240,200,.4)');
  }
  // a round wreath of leaves and blossoms
  function wreath(r = 90, gold = false) {
    let s = '';
    const n = 30;
    for (let i = 0; i < n; i++) {
      const a = i / n * 360, rad = a * Math.PI / 180, x = 100 + Math.cos(rad) * r, y = 100 + Math.sin(rad) * r;
      s += `<path d="${leafD(x, y, 16, a + 70, .42)}" fill="${i % 2 ? P.teal : P.tealL}"/><path d="${leafD(x, y, 16, a - 110 + 180, .42)}" fill="${i % 2 ? P.tealL : P.teal}"/>`;
    }
    for (let i = 0; i < 8; i++) {
      const rad = (i / 8 * 360 + 22) * Math.PI / 180, x = 100 + Math.cos(rad) * r, y = 100 + Math.sin(rad) * r;
      s += i % 2 ? rose(r1(x), r1(y), 10, ROSE.rani) : jasmine(r1(x), r1(y), 8);
    }
    const out = `<svg viewBox="0 0 200 200" aria-hidden="true">${s}</svg>`;
    return gold ? goldify(out) : out;
  }
  // garland arch: flowers along a half ellipse (for framing text)
  function floralArch(w = 1000, h = 560) {
    const cx = w / 2, rx = w / 2 - 40, ry = h - 60, base = h - 10;
    let s = `<path d="M${cx - rx} ${base} A${rx} ${ry} 0 0 1 ${cx + rx} ${base}" fill="none" stroke="${P.gold}" stroke-width="3" opacity=".8"/>`;
    const N = 30;
    for (let i = 0; i <= N; i++) {
      const t = Math.PI - i / N * Math.PI, x = cx + Math.cos(t) * rx, y = base - Math.sin(t) * ry, deg = -t * 180 / Math.PI;
      s += vleaf(x, y, 46, deg + 55, i % 2 ? P.teal : P.tealL, .36) + vleaf(x, y, 40, deg - 125, i % 2 ? P.tealL : P.teal, .36);
    }
    for (let i = 0; i <= N; i++) {
      const t = Math.PI - i / N * Math.PI, x = r1(cx + Math.cos(t) * rx), y = r1(base - Math.sin(t) * ry);
      const k = i % 6;
      s += k === 0 ? rose(x, y, 34, ROSE.rani) : k === 1 ? jasmine(x, y, 15) : k === 2 ? marigold(x, y, 24) : k === 3 ? rose(x, y, 26, ROSE.blush) : k === 4 ? jasmine(x, y, 13) : rose(x, y, 24, ROSE.peach);
    }
    const ty = base - ry;
    s += vleaf(cx, ty, 90, -150, P.teal) + vleaf(cx, ty, 90, -30, P.tealL) + vleaf(cx, ty, 70, -90, P.teal);
    s += rose(cx - 48, ty + 6, 34, ROSE.peach) + rose(cx + 48, ty + 6, 34, ROSE.blush) + rose(cx, ty - 6, 48, ROSE.rani) + jasmine(cx - 84, ty + 20, 15) + jasmine(cx + 84, ty + 20, 15);
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${s}</svg>`;
  }
  // a low hedge of flowers along the bottom
  function hedge(w = 1600, h = 120, seed = 3) {
    let s = '', rnd = seed;
    const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
    for (let x = -20; x < w + 40; x += 26) s += vleaf(x, h, 80 + R() * 60, -90 + (R() - .5) * 80, R() > .5 ? P.teal : '#2E6F5E', .3);
    for (let x = 0; x < w; x += 40 + R() * 26) {
      const y = h - 34 - R() * 60, k = R();
      s += k < .35 ? rose(r1(x), r1(y), 24 + R() * 12, R() > .5 ? ROSE.rani : ROSE.blush) : k < .65 ? marigold(r1(x), r1(y), 18 + R() * 8) : k < .8 ? rose(r1(x), r1(y), 20, ROSE.peach) : jasmine(r1(x), r1(y), 14);
    }
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  }
  // a fan of paper fireworks
  function fireworks() {
    const fw = (cx, cy, r, c, d) => {
      let p = '';
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; p += `M${r1(cx + Math.cos(a) * r * .22)} ${r1(cy + Math.sin(a) * r * .22)} L${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)} `; }
      let dots = '';
      for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * Math.PI * 2; dots += `<circle cx="${r1(cx + Math.cos(a) * r * 1.08)}" cy="${r1(cy + Math.sin(a) * r * 1.08)}" r="2.6" fill="${c}"/>`; }
      return `<g class="fw" style="transform-origin:${cx}px ${cy}px;animation-delay:${d}s"><path d="${p}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>${dots}</g>`;
    };
    return `<svg viewBox="0 0 1600 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${fw(220, 150, 80, '#FFD978', 0)}${fw(470, 90, 60, '#FFB3C6', 1.1)}${fw(1120, 120, 70, '#A8DAD3', .5)}${fw(1380, 210, 90, '#FFD978', 1.7)}${fw(820, 60, 50, '#FFFFFF', 2.3)}${fw(640, 230, 44, '#FFC2D3', 2.9)}</svg>`;
  }
  // decorative arch frame for event pages
  function pageArch(c = 'rgba(255,255,255,.55)') {
    return `<svg viewBox="0 0 400 520" preserveAspectRatio="none" aria-hidden="true">
      <path d="M40 520 V200 C40 120 110 70 170 58 Q200 30 200 14 Q200 30 230 58 C290 70 360 120 360 200 V520" fill="none" stroke="${c}" stroke-width="3"/>
      <path d="M56 520 V206 C56 134 120 90 176 78 Q200 56 200 40 Q200 56 224 78 C280 90 344 134 344 206 V520" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round"/>
    </svg>`;
  }
  function flowerBed(theme = 'rani') {
    const pals = { haldi: [ROSE.mari, ROSE.ivory], mehendi: [ROSE.rani, ROSE.ivory], sangeet: [ROSE.blush, ROSE.mari], vivah: [ROSE.rani, ROSE.mari], reception: [ROSE.blush, ROSE.ivory] }[theme] || [ROSE.rani, ROSE.peach];
    let s = '';
    [[0, -60], [20, -100], [380, -120], [400, -80], [60, -40], [340, -140]].forEach(([x, a], i) => { s += vleaf(x, 300, 70, a, i % 2 ? P.teal : P.tealL); });
    s += rose(18, 282, 26, pals[0]) + rose(382, 284, 28, pals[1]) + marigold(58, 292, 15) + marigold(342, 294, 14, P.rani, P.raniD);
    s += jasmine(90, 294, 10) + jasmine(312, 290, 10) + rose(44, 252, 14, pals[1]) + rose(360, 250, 15, pals[0]);
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- kalash for the blessing ---------- */
  function kalash() {
    return `<svg viewBox="0 0 200 240" aria-hidden="true">
      ${[-70, -40, -12, 12, 40, 70].map((a, i) => `<path d="${leafD(100, 78, 70, -90 + a, .3)}" fill="${i % 2 ? P.teal : P.tealL}"/>`).join('')}
      <ellipse cx="100" cy="58" rx="30" ry="38" fill="#C98A3A"/><path d="M78 40 Q100 30 122 40" stroke="#8C5A22" stroke-width="3" fill="none"/>
      <path d="M100 20 Q104 6 112 2" stroke="#6E8F3A" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M70 96 h60 l-6 14 h-48 Z" fill="${P.gold}"/>
      <path d="M76 110 C30 126 34 214 100 222 C166 214 170 126 124 110 Z" fill="${P.mari}"/>
      <path d="M60 150 Q100 166 140 150" stroke="${P.rani}" stroke-width="7" fill="none"/>
      <path d="M58 168 Q100 184 142 168" stroke="${P.ivory}" stroke-width="3" fill="none" stroke-dasharray="3 5"/>
      <text x="100" y="205" text-anchor="middle" font-size="30" fill="${P.raniD}" font-family="serif">॥</text>
      <path d="${'M100 128 l7 9 l-7 9 l-7 -9 Z'}" fill="${P.rani}"/>
      <path d="M70 222 h60 l8 10 h-76 Z" fill="${P.gold}"/>
    </svg>`;
  }
  // one mandala petal (drawn pointing up from the origin)
  function petal(ring) {
    const sets = [
      [P.rani, P.blush, P.ivory],
      [P.mari, P.mariL, P.ivory],
      [P.teal, P.tealP, P.ivory]
    ][ring % 3];
    return `<svg viewBox="-50 -120 100 124" aria-hidden="true">
      <path d="M0 0 C-46 -30 -40 -86 0 -116 C40 -86 46 -30 0 0Z" fill="${sets[0]}"/>
      <path d="M0 -10 C-30 -34 -26 -78 0 -100 C26 -78 30 -34 0 -10Z" fill="${sets[1]}"/>
      <path d="M0 -22 C-14 -40 -12 -64 0 -78 C12 -64 14 -40 0 -22Z" fill="${sets[2]}"/>
      <circle cx="0" cy="-90" r="4" fill="${sets[0]}"/>
    </svg>`;
  }

  /* ---------- event dioramas: 3 layers each (back, mid, front) ---------- */
  const ds = inner => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;
  function parasol(cx, cy, r, c1, c2) {
    let sc = '';
    for (let i = 0; i < 8; i++) { const x = cx - r + (i + .5) * (2 * r / 8); sc += `<circle cx="${r1(x)}" cy="${cy}" r="${r1(r / 8)}" fill="${c1}"/>`; }
    return `<path d="M${cx} ${cy} V${r1(cy + r * 1.5)}" stroke="${P.ink}" stroke-width="3"/>` +
      `<path d="M${cx - r} ${cy} A${r} ${r * .8} 0 0 1 ${cx + r} ${cy} Z" fill="${c1}"/>` + sc +
      `<path d="M${cx - r * .6} ${cy} A${r * .6} ${r * .66} 0 0 1 ${cx + r * .6} ${cy} Z" fill="${c2}"/>` +
      `<circle cx="${cx}" cy="${r1(cy - r * .8)}" r="4" fill="${P.gold}"/>`;
  }
  const lantern = (cx, cy, s, c) => `<path d="M${cx} ${r1(cy - 40 * s)} V${cy}" stroke="${P.ink}" stroke-width="1.4"/><path d="M${r1(cx - 9 * s)} ${cy} h${r1(18 * s)} l${r1(5 * s)} ${r1(12 * s)} l${r1(-5 * s)} ${r1(12 * s)} h${r1(-18 * s)} l${r1(-5 * s)} ${r1(-12 * s)} Z" fill="${c}"/><rect x="${r1(cx - 6 * s)}" y="${r1(cy + 24 * s)}" width="${r1(12 * s)}" height="${r1(4 * s)}" fill="${P.gold}"/><path d="M${cx} ${r1(cy + 28 * s)} v${r1(9 * s)}" stroke="${c}" stroke-width="2"/>`;
  const dhol = (cx, cy, s, c) => {
    let z = '';
    for (let i = 0; i < 7; i++) z += `${i ? 'L' : 'M'}${r1(cx - 26 * s + i * 52 * s / 6)} ${r1(cy + (i % 2 ? 20 : -20) * s)} `;
    return `<rect x="${r1(cx - 30 * s)}" y="${r1(cy - 22 * s)}" width="${r1(60 * s)}" height="${r1(44 * s)}" rx="${r1(6 * s)}" fill="${c}"/><path d="${z}" stroke="${P.ivory}" stroke-width="${r1(2.2 * s)}" fill="none"/><ellipse cx="${r1(cx - 30 * s)}" cy="${cy}" rx="${r1(8 * s)}" ry="${r1(23 * s)}" fill="${P.ivory}"/><ellipse cx="${r1(cx + 30 * s)}" cy="${cy}" rx="${r1(8 * s)}" ry="${r1(23 * s)}" fill="${P.cream}"/>`;
  };
  const firework = (cx, cy, r, c) => {
    let d = '';
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; d += `M${r1(cx + Math.cos(a) * r * .25)} ${r1(cy + Math.sin(a) * r * .25)} L${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)} `; }
    let dots = '';
    for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI * 2; dots += `<circle cx="${r1(cx + Math.cos(a) * r * .8)}" cy="${r1(cy + Math.sin(a) * r * .8)}" r="2.2" fill="${c}"/>`; }
    return `<path d="${d}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>${dots}`;
  };
  const banana = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0 C-10 -80 10 -150 60 -190 C40 -120 30 -60 14 0Z" fill="${P.teal}"/><path d="M8 -4 C2 -70 18 -130 52 -176" stroke="${P.tealP}" stroke-width="2.5" fill="none"/>${[1, 2, 3, 4, 5].map(i => `<path d="M${6 + i * 5} ${-i * 30} l${10 + i * 2} ${-8}" stroke="${P.tealP}" stroke-width="1.6"/>`).join('')}</g>`;
  const mandap = (cx, gy, s) => {
    const c = { wall: P.ivory, hole: P.rani, trim: P.gold, dome: '#FFF1DE' };
    let o = '';
    [-80, -26, 26, 80].forEach(x => { o += `<rect x="${r1(cx + (x - 6) * s)}" y="${r1(gy - 150 * s)}" width="${r1(12 * s)}" height="${r1(150 * s)}" fill="${P.gold}"/>`; });
    o += `<rect x="${r1(cx - 100 * s)}" y="${r1(gy - 164 * s)}" width="${r1(200 * s)}" height="${r1(16 * s)}" fill="${P.raniD}"/>`;
    o += `<path d="${domeD(cx, gy - 164 * s, 150 * s, 90 * s)}" fill="${P.rani}"/>` + finial(cx, gy - 254 * s, 28 * s, P.gold);
    o += chhatri(cx - 92 * s, gy - 164 * s, 30 * s, c) + chhatri(cx + 92 * s, gy - 164 * s, 30 * s, c);
    for (let i = 0; i < 11; i++) { const x = cx - 96 * s + i * 19.2 * s; o += `<path d="M${r1(x)} ${r1(gy - 148 * s)} q${r1(9.6 * s)} ${r1(16 * s)} ${r1(19.2 * s)} 0" stroke="${P.mari}" stroke-width="${r1(5 * s)}" fill="none"/>`; }
    return o;
  };

  const DIORAMA = {
    haldi: {
      bg: ['#FFE9A8', '#FFD25E'],
      back: ds(`${sunRays(200, 190, 210, 24, '#FFE08A')}<circle cx="200" cy="190" r="70" fill="#FFF3C6"/>${[30, 75, 120, 280, 325, 370].map((x, i) => strand(x, 0, 120 + (i % 3) * 34, .95)).join('')}`),
      mid: ds(`${banana(34, 300, 1)}${banana(366, 300, 1, true)}${toran(400, 8, 18, .8)}`),
      front: ds(`<ellipse cx="200" cy="268" rx="112" ry="20" fill="${P.gold}"/><path d="M92 254 Q200 330 308 254 Z" fill="#D9A441"/><ellipse cx="200" cy="254" rx="108" ry="18" fill="#F7C531"/>${[150, 182, 214, 246].map((x, i) => marigold(x, 248 - (i % 2) * 6, 13)).join('')}${[110, 290].map(x => `<path d="M${x} 280 q0 -30 -10 -44 h20 q-10 14 -10 44" fill="${P.mariD}"/><path d="M${x} 236 q-6 -10 0 -18 q6 8 0 18" fill="#FFD54F"/>`).join('')}`)
    },
    mehendi: {
      bg: ['#E3F2C9', '#A9D18E'],
      back: ds(`${[40, 110, 180, 250, 320, 380].map((x, i) => lantern(x, 40 + (i % 2) * 30, 1, i % 2 ? P.rani : P.mari)).join('')}<path d="M0 20 Q100 60 200 26 Q300 -4 400 30" stroke="${P.raniD}" stroke-width="1.5" fill="none"/>`),
      mid: ds(`${parasol(100, 150, 70, P.rani, P.mari)}${parasol(300, 140, 76, P.mari, P.rani)}${parasol(200, 120, 56, P.teal, P.mariL)}`),
      front: ds(`<path d="M0 300 V250 Q100 222 200 246 Q300 270 400 238 V300Z" fill="#6FAE5C"/>${[30, 90, 160, 240, 310, 370].map((x, i) => flower(x, 256 + (i % 2) * 10, 22, 6, i % 2 ? P.rani : P.mari, P.ivory, P.rani)).join('')}<path d="M170 300 C160 250 190 220 200 196 C210 220 240 250 230 300Z" fill="${P.teal}"/><path d="M200 210 C188 236 196 270 200 296 M200 240 q-14 -6 -18 -18 M200 262 q14 -6 18 -18" stroke="${P.tealP}" stroke-width="2.4" fill="none"/>`)
    },
    sangeet: {
      bg: ['#FFD6E2', '#F0839F'],
      back: ds(`<circle cx="290" cy="90" r="46" fill="#FFF1D6"/><circle cx="306" cy="80" r="40" fill="#F7A9BE"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${r1(20 + i * 16)}" cy="${r1(40 + Math.sin(i / 23 * Math.PI) * 40)}" r="4" fill="${i % 2 ? '#FFF6C9' : P.mariL}"/>`).join('')}<path d="M10 40 Q200 120 390 40" stroke="${P.ink}" stroke-width="1.2" fill="none" opacity=".5"/>`),
      mid: ds(`${[[60, 130], [120, 100], [280, 160], [340, 120]].map(([x, y], i) => `<path d="M${x} ${y} v-40 l18 -6 v40" stroke="${P.raniD}" stroke-width="4" fill="none"/><ellipse cx="${x - 6}" cy="${y}" rx="8" ry="6" fill="${P.raniD}"/><ellipse cx="${x + 12}" cy="${y - 6}" rx="8" ry="6" fill="${P.raniD}"/>`).join('')}${archD && `<path d="${archD(110, 120, 180, 170)}" fill="${P.raniD}"/><path d="${archD(124, 136, 152, 154)}" fill="#FFB3C6"/>`}`),
      front: ds(`${dhol(120, 252, 1.25, P.rani)}${dhol(280, 252, 1.25, P.mari)}${[200].map(x => `<path d="M${x - 16} 300 L${x - 8} 230 L${x + 8} 230 L${x + 16} 300Z" fill="${P.gold}"/><ellipse cx="${x}" cy="226" rx="20" ry="7" fill="${P.goldL}"/>`).join('')}<rect x="0" y="282" width="400" height="18" fill="${P.raniD}"/>`)
    },
    vivah: {
      bg: ['#FFD9C2', '#F2786B'],
      back: ds(`${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 57} 0 V${70 + (i % 2) * 40}" stroke="${P.mari}" stroke-width="10" stroke-dasharray="10 4"/>`).join('')}<path d="M0 0 H400 V24 Q300 60 200 30 Q100 60 0 24Z" fill="${P.raniD}"/>`),
      mid: ds(mandap(200, 286, 1.05)),
      front: ds(`<path d="M150 300 L164 262 H236 L250 300Z" fill="${P.gold}"/><path d="M182 262 C170 230 196 222 192 196 C214 214 226 236 214 262Z" fill="${P.mari}"/><path d="M190 262 C186 244 202 236 200 220 C212 234 214 250 208 262Z" fill="#FFE08A"/>${[70, 330].map(x => `<path d="M${x - 22} 300 l8 -40 h28 l8 40Z" fill="${P.raniD}"/><circle cx="${x}" cy="252" r="12" fill="${P.gold}"/><path d="M${x} 240 q-6 -10 0 -18 q6 8 0 18" fill="${P.mariL}"/>`).join('')}${[20, 100, 300, 380].map(x => marigold(x, 288, 12)).join('')}`)
    },
    reception: {
      bg: ['#2C5F6E', '#123B48'],
      back: ds(`${firework(90, 70, 46, P.mariL)}${firework(320, 60, 54, '#FFB3C6')}${firework(220, 110, 34, P.tealP)}${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 131) % 400}" cy="${(i * 53) % 150}" r="${i % 3 ? 1.2 : 2}" fill="#FFF6E0"/>`).join('')}`),
      mid: ds(`<g transform="translate(0 -6)">${palace(200, 250, .34, 'main').replace(/#FFF8EE/g, '#F3DDE3').replace(/#E491AB/g, '#FFD27A')}</g>`),
      front: ds(`<rect x="0" y="244" width="400" height="56" fill="#1D4E5A"/>${[60, 130, 200, 270, 340].map((x, i) => `<path d="M${x - 10} ${262 + (i % 2) * 14} h20 l-4 8 h-12Z" fill="${P.mari}"/><path d="M${x} ${258 + (i % 2) * 14} q-4 -7 0 -12 q4 5 0 12" fill="#FFE08A"/>`).join('')}${[40, 360].map(x => `<path d="M${x} 300 V230" stroke="${P.gold}" stroke-width="4"/>${lantern(x, 210, 1.1, P.rani)}`).join('')}`)
    }
  };

  /* ---------- paper baraat procession ---------- */
  function elephant(s, c = P.rani) {
    return `<svg viewBox="0 0 260 230" aria-hidden="true"><g transform="scale(${s})">
      <path d="M40 200 V150 C20 140 18 96 46 78 C70 60 120 58 160 66 C186 52 220 60 228 92 C236 120 226 152 222 186 C220 200 212 214 204 218 C200 210 206 196 208 180 C204 160 200 150 196 146 C190 160 186 172 186 200 H166 V160 C150 164 120 164 104 160 V200 H84 V160 C76 160 70 156 64 152 V200Z" fill="${c}"/>
      <path d="M172 76 C160 100 166 124 186 128 C196 112 196 92 186 78Z" fill="${P.raniD}"/>
      <circle cx="206" cy="92" r="4" fill="${P.ink}"/>
      <path d="M212 120 q14 6 18 22" stroke="${P.ivory}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M70 66 C70 40 150 36 156 66Z" fill="${P.mari}"/><path d="M78 40 h70 l-6 -12 h-58Z" fill="${P.gold}"/><path d="${domeD(113, 30, 60, 40)}" fill="${P.mari}"/>
      <path d="M60 80 h108 l-10 46 h-88Z" fill="${P.mari}"/><path d="M60 80 h108" stroke="${P.gold}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${r1(70 + i * 16)} 126 l8 12 l8 -12" fill="${P.gold}"/>`).join('')}
      <path d="M180 66 C196 58 214 64 220 80 L196 96Z" fill="${P.goldL}"/>
    </g></svg>`;
  }
  function horse(s, c = '#FFE7C2') {
    return `<svg viewBox="0 0 230 240" aria-hidden="true"><g transform="scale(${s})">
      <path d="M50 120 C40 130 36 160 40 196 L34 232 H46 L54 194 C58 176 62 160 70 152 C100 160 130 160 150 152 C152 176 150 200 146 232 H158 L166 190 C170 172 174 150 172 134 C186 116 192 92 200 76 C206 70 214 72 220 80 L226 74 C220 56 206 40 190 38 L184 26 L176 38 C164 48 156 70 148 88 C120 100 70 98 50 120Z" fill="${c}"/>
      <path d="M30 128 C14 140 10 170 18 190 C26 170 30 150 44 136Z" fill="${P.ink}"/>
      <path d="M186 40 C170 54 162 74 156 90" stroke="${P.ink}" stroke-width="6" fill="none"/>
      <path d="M76 98 h70 l-4 44 h-62Z" fill="${P.rani}"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${84 + i * 14}" cy="146" r="4" fill="${P.gold}"/>`).join('')}
      <path d="M96 98 C92 70 98 50 112 46 C126 50 130 70 126 98Z" fill="${P.goldL}"/><circle cx="111" cy="36" r="13" fill="#C98A5A"/>
      <path d="M96 30 C98 10 126 10 128 30 Z" fill="${P.rani}"/><path d="M120 16 q10 -12 4 -20" stroke="${P.gold}" stroke-width="3" fill="none"/>
      <circle cx="206" cy="62" r="3" fill="${P.ink}"/>
    </g></svg>`;
  }
  function person(s, body, head = '#C98A5A', prop = '') {
    return `<svg viewBox="0 -70 90 270" aria-hidden="true"><g transform="scale(${s})">
      <circle cx="45" cy="34" r="15" fill="${head}"/><path d="M30 28 C30 10 60 10 60 28 Z" fill="${body === P.mari ? P.rani : P.mari}"/>
      <path d="M26 56 C30 48 60 48 64 56 L72 136 H18Z" fill="${body}"/>
      <path d="M30 136 L26 196 H38 L44 140 L50 196 H62 L58 136Z" fill="${P.ivory}"/>
      ${prop}
    </g></svg>`;
  }
  function doli(s) {
    return `<svg viewBox="0 0 300 200" aria-hidden="true"><g transform="scale(${s})">
      <path d="M0 60 H300" stroke="${P.gold}" stroke-width="7" stroke-linecap="round"/>
      <path d="M90 60 h120 v90 h-120Z" fill="${P.rani}"/><path d="M104 74 h92 v62 h-92Z" fill="${P.mariL}"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${r1(104 + i * 23)} 74 q11.5 22 23 0" fill="${P.raniD}"/>`).join('')}
      <path d="${domeD(150, 60, 140, 60)}" fill="${P.mari}"/>${finial(150, 0, 24, P.gold)}
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${96 + i * 18}" cy="152" r="5" fill="${P.gold}"/>`).join('')}
    </g></svg>`;
  }

  return { P, ROSE, rose, jasmine, bouquet, goldify, wreath, floralArch, hedge, fireworks, pageArch, flowerBed, scene, corner, toranStrip, strand, marigoldD, boat, pad, palace, kalash, petal, DIORAMA, elephant, horse, person, doli, marigold, flower, leafD, toran, lotus, lantern, dhol, chhatri, domeD, archD, bird };
})();
