/* The film: painted gates you walk through, and behind them the real hotel photos, lit by the graphics card.
   house: draw the front of the hotel (sky, fireworks, windows, bulbs). pics: { name: file } more pictures, see-through where they are cut. */
window.Film = async function (cv, { lite, house = true, pics = {} }) {
  const opt = { alpha: false, antialias: false, powerPreference: 'high-performance' }, gl = cv.getContext('webgl2', opt) || cv.getContext('webgl', opt); if (!gl) throw Error('no webgl');
  const VS = 'attribute vec2 p;varying vec2 s;uniform vec4 q;void main(){s=q.xy+p*q.zw;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}';
  const NOISE = 'float h(vec2 p){p=fract(p*vec2(234.3,435.3));p+=dot(p,p+34.2);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float r=0.,k=.5;for(int i=0;i<4;i++){r+=k*n(p);p=p*2.03+7.3;k*=.5;}return r;}';
  const prog = (vs, fs, at) => { const mk = (k, x) => { const o = gl.createShader(k); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, g = gl.createProgram(); gl.attachShader(g, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(g, mk(gl.FRAGMENT_SHADER, 'precision highp float;' + fs)); at.forEach((a, i) => gl.bindAttribLocation(g, i, a)); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(g)); const u = {}; for (let i = 0, c = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i < c; i++) { const a = gl.getActiveUniform(g, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(g, a.name); } return { g, u }; };
  // lamps in the photo: x, y, reach, in the order they come on
  const LAMP = [[278, 338, 150], [921, 338, 150], [598, 300, 120], [592, 560, 190], [938, 538, 120], [288, 522, 120], [606, 96, 330]];
  const P = {
    pic: prog(VS, `varying vec2 s;uniform sampler2D a;uniform vec4 q,clip;uniform vec3 tint;uniform float o,dark,soft,asp;uniform vec4 L[5];uniform vec3 lc;void main(){vec2 v=(s-q.xy)/q.zw;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)discard;vec2 e=(s-clip.xy)/clip.zw;float k=1.;if(soft>0.){vec2 d=min(e,1.-e);k=smoothstep(0.,soft,d.x)*smoothstep(0.,soft,d.y);}vec4 c=texture2D(a,v,dark>.5?5.:0.);if(dark>.5){gl_FragColor=vec4(0.,0.,0.,c.a*o*k);return;}vec3 l=tint,g=vec3(0.);for(int i=0;i<5;i++){vec2 d=(v-L[i].xy)*vec2(1.,asp)/max(L[i].z,.001);float r=dot(d,d);l+=lc*L[i].w*exp(-r*2.2);g+=vec3(1.,.72,.36)*L[i].w*exp(-r*160.)*.9;}vec3 x=c.rgb*l;gl_FragColor=vec4(x+g*c.a,c.a)*o*k;}`, ['p'])
  }; if (house) Object.assign(P, {
    sky: prog(VS, NOISE + `varying vec2 s;uniform float t,asp,night,flash;uniform vec3 fc;void main(){float y=s.y;
      vec3 a=mix(vec3(.16,.12,.40),vec3(.80,.24,.40),smoothstep(0.,.34,y));a=mix(a,vec3(1.,.55,.24),smoothstep(.24,.62,y));
      vec3 b=mix(vec3(.012,.018,.085),vec3(.075,.060,.22),smoothstep(0.,.45,y));b=mix(b,vec3(.30,.11,.22),smoothstep(.30,.72,y));
      vec3 c=mix(a,b,night);vec2 p=vec2(s.x*asp,s.y);float cl=smoothstep(.50,.78,fb(p*vec2(1.6,5.)+vec2(t*.012,0.)))*(1.-smoothstep(.45,.7,y));c=mix(c,mix(vec3(1.,.50,.42),vec3(.16,.10,.27),night),cl*.55);
      vec2 g=p*46.;vec2 i=floor(g),f=fract(g)-.5;float k=h(i);vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7;float st=step(.90,k)*exp(-dot(f-o,f-o)*130.)*(.55+.45*sin(t*(1.+k*3.)+k*50.));c+=st*night*(1.-smoothstep(.2,.6,y));
      c+=fc*flash*.16*(1.-y);c+=(h(s*917.+fract(t))-.5)*.014;gl_FragColor=vec4(c,1.);}`, ['p']),
    house: prog(VS, NOISE + `varying vec2 s;uniform sampler2D a,m;uniform vec3 cam;uniform vec2 res;uniform float t,night,sign_,flash;uniform vec3 fc;uniform vec3 L[7];uniform float on[7];
      void main(){vec2 i=(s*res-res*.5)/cam.z+cam.xy;vec2 u=i/vec2(1200.,900.);if(u.y<0.)discard;vec2 uc=vec2(u.x<0.?-u.x:u.x>1.?2.-u.x:u.x,min(u.y,.998));vec4 M=texture2D(m,uc);if(M.r<.01)discard;vec3 c=texture2D(a,uc).rgb;c=c*c;
      float up=1.-u.y;vec3 amb=mix(vec3(.86,.50,.46)*(.50+.62*up),vec3(.055,.070,.20)*(.75+.9*up),night);vec3 l=amb+fc*flash*(.10+.35*up);
      float e=0.,best=1e9;for(int k=0;k<7;k++){vec2 d=(i-L[k].xy)/L[k].z;d.x*=k==6?.42:1.;float r=dot(d,d);float g=on[k]*(1.+.03*sin(t*(3.+float(k))));l+=vec3(1.,.50,.17)*g*1.25/(1.+r*5.5)*exp(-r*.55);if(k<6&&r<best){best=r;e=g;}}
      vec2 d=(i-vec2(596.,500.))/vec2(330.,190.);float r=dot(d,d);l+=vec3(1.,.58,.26)*sign_*(.30+.75*night)*exp(-r*1.5);
      c*=l;c+=vec3(1.,.60,.22)*M.g*e*(.80+.55*n(i*.06))*mix(.55,1.25,night);c+=vec3(1.,.90,.74)*M.b*sign_*mix(.35,1.05,night);
      c=c*(1.+c*.25)/(1.+c*.62);c=sqrt(max(c,0.));c+=(h(s*733.+fract(t))-.5)*.012;gl_FragColor=vec4(c*M.r,M.r);}`, ['p']),
    bulb: prog('attribute vec3 p;uniform vec3 cam;uniform vec2 res;uniform float t,on,px;varying float b;void main(){vec2 s=((p.xy-cam.xy)*cam.z+res*.5)/res;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);float k=fract(sin(p.z*91.7)*437.5);b=smoothstep(k*.7,k*.7+.25,on)*(.78+.22*sin(t*(1.+k*2.5)+k*30.));gl_PointSize=clamp(cam.z*19.,8.*px,64.*px);}',
      'varying float b;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);float g=exp(-r*5.)*.34+smoothstep(.10,.03,r);gl_FragColor=vec4(mix(vec3(1.,.52,.16),vec3(1.,.90,.66),smoothstep(.12,.02,r))*g*b*(1.-smoothstep(.7,1.,r)),0.);}', ['p']),
    fire: prog('attribute vec4 p;uniform vec4 f[6];uniform vec3 fcol[6];uniform float t,asp,px;varying vec4 c;void main(){int k=int(p.w+.5);vec4 o=vec4(0.,0.,-9.,0.);vec3 q=vec3(1.);for(int i=0;i<6;i++)if(i==k){o=f[i];q=fcol[i];}float tr=floor(p.z);float a=(t-o.z)*.62-tr*.022,r=fract(p.z);if(a<0.||a>1.){gl_Position=vec4(9.);gl_PointSize=1.;c=vec4(0.);return;}float R=o.w*p.y*(1.-exp(-4.2*a));vec2 s=o.xy+vec2(cos(p.x)/asp,sin(p.x))*R+vec2(0.,.15*a*a);gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);float al=pow(1.-a,1.4)*(1.-tr*.20)*(a>.55?.55+.45*sin(t*38.+r*60.):1.);c=vec4(mix(vec3(1.,.95,.8),q,smoothstep(0.,.22,a)),al);gl_PointSize=px*(3.6-tr*.5)*(1.-a*.4)*(.7+r*.6);}',
      'varying vec4 c;void main(){vec2 d=gl_PointCoord*2.-1.;gl_FragColor=vec4(c.rgb*c.a*exp(-dot(d,d)*2.2),0.);}', ['p'])
  });
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const quadB = buf([0, 0, 1, 0, 0, 1, 1, 1]); gl.enableVertexAttribArray(0);
  // strings of bulbs, hung on the real edges of the building
  const B = [], str = (x0, y0, x1, y1, n, sag, swags) => { for (let i = 0; i <= n; i++) { const u = i / n, w = (u * swags) % 1; B.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 4 * sag * w * (1 - w), B.length + 1); } };
  str(214, 436, 598, 314, 20, 7, 4); str(598, 314, 984, 440, 20, 7, 4); str(180, 72, 368, 70, 11, 9, 2); str(402, 58, 812, 58, 22, 10, 4); str(842, 72, 1042, 70, 11, 9, 2); str(0, 548, 420, 562, 18, 8, 3); str(864, 566, 1200, 574, 15, 8, 3);
  const bulbB = house && buf(B), F = []; for (let k = 0; k < 6; k++) for (let i = 0; i < (lite ? 64 : 110); i++) { const a = Math.random() * 6.283, v = Math.sqrt(Math.random()) * .55 + .45, r = Math.random() * .99; for (let j = 0; j < 4; j++) F.push(a, v, j + r, k); } const fireB = house && buf(F);
  const img = (u) => new Promise((ok, no) => { const m = new Image(); m.onload = () => (m.decode ? m.decode() : Promise.resolve()).then(() => ok(m), () => ok(m)); m.onerror = () => no(Error(u)); m.src = u; });
  const tex = (src, see) => { const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!see); const f = see ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src); const small = !!window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext; if (small) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return o; };
  const names = Object.keys(pics), got = await Promise.all([...names.map((n) => img(pics[n])), ...(house ? [img(lite ? 'img/house-m.webp' : 'img/house-4k.webp'), img('img/house-map.webp')] : [])]), T = {}; names.forEach((n, i) => { T[n] = { t: tex(got[i], true), r: got[i].naturalHeight / got[i].naturalWidth }; }); const TA = house && tex(got[names.length]), TM = house && tex(got[names.length + 1]);
  let W = 0, H = 0, D = 1, q = lite ? 2.5 : 2; const size = () => { D = Math.min(devicePixelRatio || 1, q); const w = cv.clientWidth * D | 0, h = cv.clientHeight * D | 0; if (!w || (w === W && h === H)) return; W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, W, H); }; size();
  const slots = Array.from({ length: 6 }, () => [.5, .2, -9, .3]), cols = [[1, .35, .30], [1, .72, .25], [.45, .62, 1], [1, .45, .75], [.45, 1, .72], [1, .85, .55]]; let next = 0, sk = 0;
  gl.enable(gl.BLEND);
  const use = (p, b, n) => { gl.useProgram(p.g); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); return p.u; }, tx = (u, o, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, o); gl.uniform1i(u, i); };
  const none = new Float32Array(20);
  return { size, ratio: (n) => T[n].r,
    clear() { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); },
    // one picture. box: [x, y, w, h] on the screen, 0..1. o: how solid, tint: its light, lamps: [x, y, reach, power] x5, clip + soft: fade out at the edge of another box, dark: only its shadow
    pic(n, box, { o = 1, tint = [1, 1, 1], lamps = none, lc = [1, .62, .28], clip = box, soft = 0, dark = 0 } = {}) {
      if (o < .004) return; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const u = use(P.pic, quadB, 2), x0 = Math.max(0, box[0]), y0 = Math.max(0, box[1]); if (x0 >= 1 || y0 >= 1) return;
      gl.uniform4fv(u.q, box); gl.uniform4fv(u.clip, clip); gl.uniform3fv(u.tint, tint); gl.uniform1f(u.o, o); gl.uniform1f(u.dark, dark); gl.uniform1f(u.soft, soft); gl.uniform1f(u.asp, T[n].r); gl.uniform4fv(u.L, lamps); gl.uniform3fv(u.lc, lc); tx(u.a, T[n].t, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // the front. s: cam [x, y, css px per photo px], night 0..1, on[7], sign, bulbs, fire 0..1
    front(s, t) {
      const asp = W / H, cam = [s.cam[0], s.cam[1], s.cam[2] * D]; if (s.fire > .05 && t > next) { const k = sk++ % 6, side = sk % 2 ? 1 : -1; slots[k] = [.5 + side * (.10 + Math.random() * .34), .10 + Math.random() * .20, t, (asp < 1 ? .17 : .30) + Math.random() * .14]; next = t + (.22 + Math.random() * .38) / Math.max(.7, s.fire); }
      let flash = 0, fc = [0, 0, 0]; slots.forEach((f, k) => { const a = (t - f[2]) * .62; if (a > 0 && a < 1) { const b = Math.exp(-a * 5); flash += b; fc = fc.map((v, i) => v + cols[k][i] * b); } }); fc = fc.map((v) => v / Math.max(flash, .001));
      gl.disable(gl.BLEND); let u = use(P.sky, quadB, 2); gl.uniform4f(u.q, 0, 0, 1, 1); gl.uniform1f(u.t, t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.night, s.night); gl.uniform1f(u.flash, flash); gl.uniform3fv(u.fc, fc); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (flash > .001) { u = use(P.fire, fireB, 4); gl.uniform4fv(u.f, slots.flat()); gl.uniform3fv(u.fcol, cols.flat()); gl.uniform1f(u.t, t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.px, D * (lite ? 1.4 : 1.9)); gl.drawArrays(gl.POINTS, 0, F.length / 4); }
      u = use(P.house, quadB, 2); gl.uniform4f(u.q, 0, 0, 1, 1); tx(u.a, TA, 0); tx(u.m, TM, 1); gl.uniform3fv(u.cam, cam); gl.uniform2f(u.res, W, H); gl.uniform1f(u.t, t); gl.uniform1f(u.night, s.night); gl.uniform1f(u.sign_, s.sign); gl.uniform1f(u.flash, flash * .8); gl.uniform3fv(u.fc, fc); gl.uniform3fv(u.L, LAMP.flat()); gl.uniform1fv(u.on, s.on); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (s.bulbs > .01) { u = use(P.bulb, bulbB, 3); gl.uniform3fv(u.cam, cam); gl.uniform2f(u.res, W, H); gl.uniform1f(u.t, t); gl.uniform1f(u.on, s.bulbs); gl.uniform1f(u.px, D); gl.drawArrays(gl.POINTS, 0, B.length / 3); }
    } };
};
