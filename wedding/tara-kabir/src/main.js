import * as T from 'three';
import { createMusic } from './music.js';
import { makeStar, studio } from './star.js';
import { makeWorlds } from './world.js';

const I = window.INVITE, Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, guest = (Q.get('to') || '').slice(0, 40).trim();

// ---------- the worlds. wy: height of the giant word in the picture, wd: how deep it stands, fy: part kept on wide screens, bits: row of flying pieces
const LOOK = {
  night: { pic: 'night', base: '#070b22', tint: '#ffd68a', full: 1, fy: .3, vy: .44, tw: -1, bits: -1, star: [.5, .43, .46], tstar: [.5, .43, .56] },
  bless: { pic: 'bless', base: '#1c0d05', tint: '#ffd68a', fy: .75, vy: .4, bits: 0, star: [.5, .125, .19] },
  haldi: { pic: 'haldi', base: '#5a2f04', tint: '#ffc21a', fy: .72, vy: .5, wy: .655, wd: .34, tw: .12, bits: 0 },
  mehendi: { pic: 'mehendi', base: '#062a1a', tint: '#ffb3d2', fy: .7, vy: .5, wy: .665, wd: .26, twd: .5, tw: .1, bits: 1 },
  sangeet: { pic: 'sangeet', base: '#1d0630', tint: '#ff8ae0', fy: .7, vy: .5, wy: .655, wd: .34, bits: 2 },
  pheras: { pic: 'pheras', base: '#3a0608', tint: '#ffb24a', fy: .7, vy: .45, wy: .585, wd: .34, ww: .43, bits: 3 },
  reception: { pic: 'reception', base: '#06102c', tint: '#a9c8ff', fy: .7, vy: .5, wy: .655, wd: .34, bits: 4 },
  palace: { pic: 'palace', base: '#1a0a26', tint: '#ffd68a', fy: .5, vy: .4, bits: 4, star: [.095, .135, .17] },
  end: { pic: 'end', base: '#070b22', tint: '#ffd68a', full: 1, fy: 1, vy: .2, tw: -.6, bits: -1, star: [.5, .13, .15], tstar: [.5, .09, .22] },
};
const FN = I.functions.filter((f) => LOOK[f.scene] && f.scene in LOOK);
const fam = (n, f, a, b) => `<h3>${esc(n)}</h3><p>${a} of<b>${esc(f.parents)}</b></p><p>${b} of<b>${esc(f.grandparents)}</b></p>`;
const SEC = [
  { k: 'night', len: 1.7, html: `<div class="open t0" id="open"><p class="to">${guest ? `For ${esc(guest)}` : 'You are invited'}</p><button class="btn" id="light">Light the star</button><button class="link" id="skip">Go straight to the details</button></div>
    <div class="names" id="names"><h1><span class="n1">${esc(I.bride)}</span><i class="amp">and</i><span class="n2">${esc(I.groom)}</span></h1><p>are getting married</p><p class="when">${esc(I.dateLine)}<br>${esc(I.city)}</p></div>` },
  { k: 'bless', len: 2.1, html: `<div class="col l t"><p class="shlok" lang="sa">वक्रतुण्ड महाकाय <br class="w">सूर्यकोटि समप्रभ ।<br>निर्विघ्नं कुरु मे देव <br class="w">सर्वकार्येषु सर्वदा ॥</p><p class="lead">With the blessings of our elders, we invite you to the wedding of our children.</p></div><div class="col r t two">${`<div>${fam(I.bride, I.brideFamily, 'Daughter', 'Granddaughter')}</div><div>${fam(I.groom, I.groomFamily, 'Son', 'Grandson')}</div>`}</div>` },
  ...FN.map((f) => ({ k: f.scene, len: 2.1, word: f.name, html: `<h2 class="sr">${esc(f.name)}</h2><div class="col l t"><p class="hi" lang="hi">${esc(f.hindi)}</p><p class="lead">${esc(f.line)}</p></div><dl class="col r t">${[['When', f.date], ['Time', f.time], ['Where', f.place], ['Wear', f.wear]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b).replace(/ (AM|PM)/g, '&nbsp;$1')}</dd></div>`).join('')}</dl>` })),
  { k: 'palace', len: 2.1, id: 'details', html: `<div class="col l t"><h2>${esc(I.venue.name)}</h2><p class="lead">${esc(I.venue.address)}</p><div class="row"><a class="btn" id="map" target="_blank" rel="noopener">Open in Maps</a><a class="btn line" id="cal" target="_blank" rel="noopener">Add to calendar</a></div></div><div class="col r t"><div class="count" role="timer" aria-label="Time left">${['days', 'hours', 'min', 'sec'].map((x, i) => `<div><b id="c${i}">0</b>${x}</div>`).join('')}</div><dl>${I.travel.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>` },
  { k: 'end', len: 1.7, id: 'rsvp', html: `<div class="wish t"><form id="form"><h2>Add your star to our sky</h2><p>Please reply by ${esc(I.replyBy)}.</p><label class="sr" for="fn">Your name</label><input id="fn" required maxlength="22" autocomplete="name" placeholder="Your name" value="${esc(guest.slice(0, 22))}"><div class="seg"><label><input type="radio" name="go" value="y" checked><span>We're coming</span></label><label><input type="radio" name="go" value="n"><span>Can't make it</span></label></div><div class="num" id="more"><span>Guests</span><button type="button" id="mi" aria-label="One guest fewer">−</button><output id="gn">2</output><button type="button" id="pl" aria-label="One guest more">+</button></div><button class="btn">Send my star up</button></form>
    <div id="sent" hidden><p class="lead"><b class="sr" id="sn"></b>That is you, up there with us.</p><div class="row"><a class="btn" id="send" target="_blank" rel="noopener">Send reply on WhatsApp</a><button class="link" id="again" type="button">Change my reply</button></div></div></div>
    <div class="foot t"><p class="hi" lang="hi">तारों की बारात में आपका इंतज़ार रहेगा</p><p>${esc(I.hashtag)} <button class="link" id="replay">Watch again</button></p><small>A KAIRO demo invitation. Names, places and people are made up; the pictures are illustrations.</small></div>` },
];
const film = $('#film'); let top = 0;
SEC.forEach((s, i) => { const e = document.createElement('section'); e.className = 'sec s-' + s.k; if (s.id) e.id = s.id; e.style.setProperty('--len', s.len); e.innerHTML = `<div class="pin">${s.html}</div>`; film.append(e); s.el = e; s.at = top; top += s.len; s.t = [...e.querySelectorAll('.t')]; s.n = i; });
const N = SEC.length, END = top - 1;

// ---------- small page jobs
$('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(I.venue.mapsQuery);
$('#cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`${I.bride} & ${I.groom}: the wedding`) + `&dates=${I.calendar.start}/${I.calendar.end}&location=` + encodeURIComponent(`${I.venue.name}, ${I.venue.address}`);
const until = +new Date(I.countdownTo), tick = () => { const d = Math.max(0, until - Date.now()) / 1e3; [d / 86400, d / 3600 % 24, d / 60 % 60, d % 60].forEach((v, i) => { $('#c' + i).textContent = Math.floor(v); }); }; tick(); setInterval(tick, 1000);
const music = createMusic(I.song), sound = (v) => { music.set(v); $('#sound').setAttribute('aria-pressed', v); $('#sound').textContent = v ? 'Music on' : 'Music off'; }; $('#sound').onclick = () => sound(!music.on);
const go = (el, soft) => scrollTo({ top: el.offsetTop + (el === film.firstChild ? 0 : innerHeight * .35), behavior: soft && !calm ? 'smooth' : 'instant' });
$('#jump').onclick = () => { open(true); go($('#details')); }; $('#skip').onclick = () => { open(true); go($('#details')); }; $('#replay').onclick = () => scrollTo({ top: 0, behavior: 'instant' });
let opened = false, openT = 0, guests = 2;
function open(quick) { if (opened) return; opened = true; openT = quick ? 9 : 0; document.body.classList.add('lit'); if (quick) return; music.shine(); sound(true); }
$('#light').onclick = () => open(false);
$('#mi').onclick = () => { $('#gn').textContent = guests = Math.max(1, guests - 1); }; $('#pl').onclick = () => { $('#gn').textContent = guests = Math.min(12, guests + 1); };
$$('[name=go]').forEach((r) => { r.onchange = () => { $('#more').style.visibility = $('[name=go]:checked').value === 'y' ? '' : 'hidden'; }; });
$('#form').onsubmit = (e) => { e.preventDefault(); const n = $('#fn').value.trim(); if (!n) return; const yes = $('[name=go]:checked').value === 'y';
  $('#send').href = `https://wa.me/${I.whatsapp}?text=` + encodeURIComponent(yes ? `${n} here. We are coming to ${I.bride} & ${I.groom}'s wedding, ${guests} ${guests > 1 ? 'guests' : 'guest'}.` : `${n} here. We cannot make it to ${I.bride} & ${I.groom}'s wedding, but we send all our love.`);
  $('#sn').textContent = n + '. '; $('#form').hidden = true; $('#sent').hidden = false; music.shine(); wish?.(n); };
$('#again').onclick = () => { $('#form').hidden = false; $('#sent').hidden = true; wish?.(''); };
let wish;

// ---------- picture
function start() {
  const R = new T.WebGLRenderer({ canvas: $('#cv'), antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.autoClear = true;
  const S = new T.Scene, cam = new T.PerspectiveCamera(30, 1, .1, 60); cam.position.z = 12;
  const bad = new Set, world = makeWorlds(R, SEC.map((s) => ({ ...LOOK[s.k], word: s.word })), (e) => { if (!bad.size) console.warn('A picture did not load', e); bad.add(e); }); S.add(world.quad);
  const star = makeStar(studio(R)), J = new T.Group; J.add(star.root); S.add(J); const lamp = new T.PointLight('#ffe2b0', 40, 30); lamp.position.set(2, 3, 6); S.add(lamp);
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,226,160,.55)'); r.addColorStop(.5, 'rgba(255,170,70,.13)'); r.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false };
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...add, uniforms: { k: { value: 0 }, tt: world.u.tt }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,tt;void main(){float r=length(u),a=atan(u.y,u.x);float ray=.6+.4*sin(a*8.+tt*.3)*sin(a*5.-tt*.21);float c=exp(-r*r*7.)*.55+exp(-r*3.2)*.34*ray;gl_FragColor=vec4(vec3(1.,.72,.34)*c*k*(1.-smoothstep(.6,1.,r)),1.);}' })); halo.position.z = -1.2; J.add(halo);
  // star dust
  const DN = 420, dp = new Float32Array(DN * 3), dv = new Float32Array(DN * 3), da = new Float32Array(DN), dl = new Float32Array(DN), dg = new T.BufferGeometry; dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('a', new T.BufferAttribute(da, 1));
  const dm = new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { m: { value: dot }, h: { value: 800 }, tt: world.u.tt }, vertexShader: 'attribute float a;uniform float h,tt;varying float o;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;o=a*(.6+.4*sin(tt*11.+position.x*37.));gl_PointSize=h*.020*(.35+a)*(.6+.6*fract(position.x*91.7));}', fragmentShader: 'uniform sampler2D m;varying float o;void main(){gl_FragColor=vec4(texture2D(m,gl_PointCoord).rgb*texture2D(m,gl_PointCoord).a*o,1.);}' });
  const dust = new T.Points(dg, dm); dust.frustumCulled = false; dust.renderOrder = 60; S.add(dust); let di = 0;
  const puff = (x, y, z, sp, n) => { while (n-- > 0) { const i = di = (di + 1) % DN, a = Math.random() * TAU, v = sp * Math.sqrt(Math.random()); dp.set([x + Math.cos(a) * v * .25, y + Math.sin(a) * v * .25, z], i * 3); dv.set([Math.cos(a) * v, Math.sin(a) * v, (Math.random() - .3) * v], i * 3); dl[i] = 1; } };
  // names written in stars
  const WN = 2600, wp = new Float32Array(WN * 3), wq = new Float32Array(WN * 4), wg = new T.BufferGeometry; wg.setAttribute('position', new T.BufferAttribute(wp, 3)); wg.setAttribute('s', new T.BufferAttribute(wq, 4));
  const wm = new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { m: { value: dot }, k: { value: 0 }, h: dm.uniforms.h, o: { value: new T.Vector3 }, tt: world.u.tt }, vertexShader: 'attribute vec4 s;uniform float k,h,tt;uniform vec3 o;varying float a;void main(){float t=clamp(k*1.6-s.w*.6,0.,1.);t=1.-pow(1.-t,3.);vec3 p=mix(o,position,t);p.xy+=vec2(sin(s.x*40.),cos(s.y*40.))*sin(t*3.1416)*1.1;a=step(.001,k)*(.62+.38*sin(tt*(1.+s.z*3.)+s.x*60.))*(.35+.65*t);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=h*(.0065+.012*s.z*s.z*s.z*s.z);}', fragmentShader: 'uniform sampler2D m;varying float a;void main(){vec4 c=texture2D(m,gl_PointCoord);gl_FragColor=vec4(c.rgb*c.a*max(a,.12)*1.3,1.);}' });
  const sky = new T.Points(wg, wm); sky.frustumCulled = false; sky.renderOrder = 61; sky.visible = false; S.add(sky); let wishT = -1;
  wish = (n) => { if (!n) { wishT = -1; sky.visible = false; return; } const c = document.createElement('canvas'); c.width = 900; c.height = 200; const g = c.getContext('2d', { willReadFrequently: true }); let f = 170; g.font = `${f}px "Pinyon Script"`; f *= Math.min(1, 840 / g.measureText(n).width); g.font = `${f}px "Pinyon Script"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(n, 450, 104);
    const d = g.getImageData(0, 0, 900, 200).data, L = []; for (let y = 0; y < 200; y += 2) for (let x = 0; x < 900; x += 2) if (d[(y * 900 + x) * 4 + 3] > 120) L.push([x, y]); if (!L.length) return;
    const wide = Math.min(vw * .86, vh * 1.05), y0 = vh * (.5 - (tall ? .30 : .335)); for (let i = 0; i < WN; i++) { const [x, y] = L[Math.random() * L.length | 0]; wp.set([(x / 900 - .5) * wide + (Math.random() - .5) * .012, y0 - (y / 200 - .5) * wide * .222, 0], i * 3); wq.set([Math.random(), Math.random(), Math.random(), x / 900], i * 4); } wg.attributes.position.needsUpdate = wg.attributes.s.needsUpdate = true; wishT = 0; sky.visible = true; };
  // a shooting star now and then over the desert
  const fall = new T.Mesh(new T.PlaneGeometry(1, .045).translate(.5, 0, 0), new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float y=abs(u.y-.5)*2.;float w=mix(1.,.12,u.x);float c=smoothstep(w,0.,y)*pow(1.-u.x,2.2)+exp(-(pow(u.x*26.,2.)+y*y*5.))*1.4;gl_FragColor=vec4(vec3(1.,.86,.58)*c*k,1.);}' })); fall.renderOrder = -10; fall.rotation.z = .62; S.add(fall); let ft = 3;
  // flowers and gold that fly past, near ones out of focus
  const PN = 34, bg = new T.InstancedBufferGeometry, pl = new T.PlaneGeometry(1, 1); bg.index = pl.index; bg.setAttribute('position', pl.attributes.position); bg.setAttribute('uv', pl.attributes.uv); const sd = new Float32Array(PN * 4).map(Math.random); bg.setAttribute('sd', new T.InstancedBufferAttribute(sd, 4)); bg.instanceCount = PN;
  const bt = new T.TextureLoader().load('img/bits.webp'); bt.colorSpace = T.NoColorSpace; bt.anisotropy = 4;
  const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, uniforms: { m: { value: bt }, row: { value: 0 }, on: { value: 0 }, low: { value: 0 }, fall: { value: 0 }, tt: world.u.tt, v: { value: new T.Vector2 } }, vertexShader: `attribute vec4 sd;uniform float tt,fall,row,low;uniform vec2 v;varying vec2 u;varying float b,o;
    void main(){float near=step(.80,sd.z);float side=sd.x*2.-1.;float z=mix(-2.+sd.z*3.5,5.6,near);float w=(12.-z)/12.;float span=v.y*w*1.35;float x=sign(side)*(mix(.24,.40,near)+.32*abs(side)*(1.-near*.5))*v.x*w;float y=span*.5-mod(sd.y*span+tt*(.10+.16*sd.w)+fall*(1.+near*1.5),span);
    float s=(.17+.16*sd.w)*mix(1.,1.5,near)*min(1.,.55+v.x*.09);float a=tt*(.3+sd.x*.5)*(sd.w>.5?1.:-1.)+sd.y*20.+fall*.8,t=tt*(.5+sd.w*.6)+sd.x*20.;vec2 p=position.xy;p=vec2(p.x*mix(.55,1.,abs(cos(t))),p.y);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p*s;
    float c=floor(sd.w*3.999);u=(vec2(c,4.-row)+uv)/vec2(4.,5.);b=near*3.2+max(0.,-z)*.4;o=mix(1.,.82,near);gl_Position=projectionMatrix*viewMatrix*vec4(x+sin(tt*.6+sd.y*30.)*.12+p.x,y+p.y,z,1.);o*=mix(1.,smoothstep(-.42,-.12,gl_Position.y/gl_Position.w),low);}`, fragmentShader: 'uniform sampler2D m;uniform float on;varying vec2 u;varying float b,o;void main(){vec4 c=texture2D(m,u,b);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb,c.a*on*o);}' });
  const bits = new T.Mesh(bg, bm); bits.frustumCulled = false; bits.renderOrder = 50; S.add(bits);

  let vw = 1, vh = 1, tall = false, px = 0, py = 0, mx = 0, my = 0, pos = 0, last = 0, lx = 0, ly = 0, spin0 = 0, W0 = 0, H0 = 0;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  function size() { const w = innerWidth, h = $('#cv').clientHeight; if (w === W0 && Math.abs(h - H0) < 2) return; W0 = w; H0 = h; R.setPixelRatio(Math.min(DPR, Math.sqrt(4.2e6 / (w * h)))); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); vh = 2 * 12 * Math.tan(Math.PI / 12); vw = vh * cam.aspect; tall = w / h < .8; world.size(w, h); dm.uniforms.h.value = R.domElement.height; bm.uniforms.v.value.set(vw, vh); bm.uniforms.low.value = tall ? 1 : 0; }
  addEventListener('resize', size); size();
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; } }, { passive: true });
  const anchor = (s) => { const L = LOOK[s.k]; return tall ? L.tstar || [.5, .105, .20] : L.star || [s.n % 2 ? .905 : .095, .23, .22]; };

  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; const tt = world.u.tt.value = now / 1e3 % 1000;
    const want = cl(scrollY / innerHeight, 0, END); if (want > .06 && !opened) open(true); pos = Q.has('snap') || Math.abs(want - pos) > 3 ? want : pos + (want - pos) * (1 - Math.exp(-dt * 7)); if (opened) openT += dt; const bloom = opened ? ss(0, 2.2, openT) : 0;
    mx += (px - mx) * .05; my += (py - my) * .05; const sway = calm ? 0 : 1, wx = (mx * .030 + Math.sin(tt * .23) * .006 * sway), wyy = (-my * .018 + Math.sin(tt * .31) * .004 * sway);
    // which two worlds: the change runs from one screen before a section to a little after its start
    let i = 0; while (i < N - 1 && pos >= SEC[i + 1].at - 1) i++; const s = SEC[i], pv = SEC[i - 1], t = i ? cl((pos - (s.at - 1)) / 1.3) : 1, changing = t < 1;
    const loc = (x) => cl((pos - (x.at - 1)) / (x.len + .3)), cam_ = (x) => ({ z: .015 + .075 * loc(x) * (calm ? .3 : 1), x: wx, y: wyy });
    const wordIn = (x) => ss(.10, 1.3 * .5, pos - x.at + .45) * 1;
    world.u.iris.value = changing ? (t < .22 ? 0 : Math.pow(ss(.22, 1, t), 1.7) * 3.4 + .001) : 0; world.u.spin.value = changing ? (1 - t) * 1.6 : 0;
    const night0 = opened ? .10 + ss(.5, 4.2, openT) * .9 : .10;
    if (changing) { world.set('a', world.W[i - 1], { ...cam_(pv), light: 1, word: 1 }); world.set('b', world.W[i], { ...cam_(s), light: ss(.25, 1, t), word: wordIn(s) }); }
    else world.set('a', world.W[i], { ...cam_(s), light: i ? 1 : night0, word: wordIn(s) });
    // the star: rests above each scene, comes forward and turns once while the worlds change
    const A = anchor(s), P = pv ? anchor(pv) : A, mid = [.5, tall ? .40 : .5, tall ? .92 : .74]; let x, y, z; if (changing) { const k = ss(0, .42, t), m = ss(.46, 1, t); x = mix(mix(P[0], mid[0], k), A[0], m); y = mix(mix(P[1], mid[1], k), A[1], m); z = mix(mix(P[2], mid[2], k), A[2], m); } else[x, y, z] = A;
    if (!i) { z *= mix(1, tall ? .74 : .86, bloom); y = mix(y, tall ? .375 : .40, bloom); }
    y += Math.sin(tt * .9) * .006 * sway; const X = (x - .5) * vw, Y = (.5 - y) * vh, size_ = z * Math.min(vw, vh) / 3.5; J.position.set(X, Y, 0); star.root.scale.setScalar(size_); halo.scale.setScalar(size_ * 9);
    spin0 = changing ? ss(.02, .98, t) * TAU : 0; star.root.rotation.y = spin0 + Math.sin(tt * .5) * .34 * sway + mx * .8 + (i ? 0 : (1 - bloom) * .5 + bloom * TAU); star.root.rotation.x = Math.sin(tt * .37) * .10 * sway + my * .5 + (i ? 0 : (1 - bloom) * -.35); star.body.rotation.z = changing ? -t * Math.PI / 4 : 0; star.drop.rotation.z = Math.sin(tt * 1.6) * .10 + (X - lx) * -1.5;
    star.open(i ? 1 : ss(0, .8, bloom)); const near = changing ? Math.sin(t * Math.PI) : 0; star.glow(.25 + near * .5 + bloom * (i ? 0 : .3) + (i ? 0 : (1 - bloom) * .4 * (.5 + .5 * Math.sin(tt * 2)))); halo.material.uniforms.k.value = i ? .34 + near * .3 : .5 + .25 * Math.sin(tt * 2) * (1 - bloom) + .5 * Math.sin(cl(openT / 1.6) * Math.PI) * 1.6;
    star.hook.children[1].visible = !changing;
    world.u.sp.value.set(x, 1 - y); lamp.position.set(X + 2, Y + 3, 6);
    // dust follows the star
    const mv = Math.hypot(X - lx, Y - ly) + (changing ? Math.abs(want - pos) * .4 : 0); lx = X; ly = Y; if (!calm) { puff(X, Y, -.4, size_ * 1.5, Math.min(9, (Math.random() < .25) + mv * 26 | 0)); if (opened && openT < 1.1) puff(X, Y, .3, 2.6, 5); }
    for (let k = 0; k < DN; k++) if (dl[k] > 0) { dl[k] = Math.max(0, dl[k] - dt * .62); const j = k * 3; dp[j] += dv[j] * dt; dp[j + 1] += (dv[j + 1] - .25) * dt; dp[j + 2] += dv[j + 2] * dt; dv[j] *= .985; dv[j + 1] *= .985; da[k] = ss(0, .5, dl[k]); } dg.attributes.position.needsUpdate = dg.attributes.a.needsUpdate = true;
    const row = LOOK[(changing && t < .5 ? pv : s).k].bits; bm.uniforms.row.value = Math.max(0, row); bm.uniforms.on.value = row < 0 ? 0 : changing ? ss(0, .25, Math.abs(t - .5)) : 1; bm.uniforms.fall.value = pos * 2.6;
    if (wishT >= 0) { wishT += dt; wm.uniforms.k.value = ss(0, 3.2, wishT); wm.uniforms.o.value.set(X, Y, 0); } sky.visible = wishT >= 0 && i === N - 1 && t > .8;
    ft += dt; if (ft > 6.5) { ft = 0; fall.userData.x = (Math.random() * .5 + .30) * (Math.random() < .5 ? -1 : 1); fall.userData.y = .30 + Math.random() * .14; } { const k = ft / 1.15, on = !calm && k < 1 && LOOK[s.k].full && !changing && opened; fall.visible = !!on; if (on) { const L = Math.min(vw, vh) * .55, D = (k - .3) * vh * .62; fall.scale.set(L, L, 1); fall.position.set(fall.userData.x * vw * .8 - D * Math.cos(.62), fall.userData.y * vh - D * Math.sin(.62), -.5); fall.material.uniforms.k.value = Math.sin(k * Math.PI) * .95; } }
    // words
    SEC.forEach((e, n) => { const q = pos - e.at, a = n ? ss(.12, .50, q) : 1, b = n === N - 1 ? 0 : ss(e.len - 1.42, e.len - 1.08, q); const o = a * (1 - b), on = o > .02; if (e.on !== on) { e.on = on; e.el.classList.toggle('on', on); } if (on) e.t.forEach((d, k) => { const oo = n ? cl(ss(.12 + k * .13, .45 + k * .13, q)) * (1 - b) : o; d.style.opacity = oo; d.style.transform = `translateY(${(1 - (n ? ss(.12 + k * .13, .5 + k * .13, q) : 1)) * 34 - b * 26}px)`; }); });
    const nm = $('#names'), no = opened ? ss(1.3, 2.6, openT) * (1 - ss(.22, .55, pos)) : 0; nm.style.opacity = no; nm.style.visibility = no > .01 ? 'visible' : 'hidden'; nm.style.setProperty('--w', ss(1.2, 3.2, openT));
    R.render(S, cam);
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  // the first pictures, then the film starts; the rest come in order
  const F = Promise.all([document.fonts.load('80px "Rozha One"'), document.fonts.load('80px "Pinyon Script"')]).then(() => world.size(W0, H0)).catch(() => {});
  return Promise.all([F, world.load(0), world.load(1)]).then(async () => { if (bad.size) throw [...bad][0]; await R.compileAsync(S, cam); requestAnimationFrame(frame); document.body.classList.add('ready'); if (Q.has('open')) open(true); for (let i = 2; i < N; i++) await world.load(i); window.READY = true; });
}
history.scrollRestoration = 'manual';
start().catch((e) => { console.warn('Showing the simple version', e); document.body.classList.add('ready', 'plain', 'lit'); SEC.forEach((s) => { s.el.style.backgroundImage = `linear-gradient(#0003,#000b),url(img/${LOOK[s.k].pic}.webp)`; }); });
