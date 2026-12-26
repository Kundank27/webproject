// The picture worlds: each photo has a depth picture, so the camera really moves through it. Two worlds meet in a star-shaped opening.
import * as T from 'three';

const F = `
precision highp float;
varying vec2 q;
uniform sampler2D aC,aD,aW,bC,bD,bW;uniform vec4 aM,bM,aS,bS,aP,bP;uniform vec3 aB,bB,aT,bT;uniform vec4 aR,bR;
uniform float tt,asp,iris,spin,tall,cw;uniform vec2 sp;
float hash(vec2 p){p=fract(p*vec2(234.3,435.3));p+=dot(p,p+34.2);return fract(p.x*p.y);}
// M: screen to picture (scale xy, shift xy)   S: forward move, sideways xy, light 0..1   P: word middle y, word height, word depth, word shown   R: word rect half width, vanishing point y, base fade, stars
vec4 trace(sampler2D D,vec2 im,vec4 S,vec4 R){vec2 vp=vec2(.5,R.y),c=im;float d=1.,h=0.,st=1./14.;
  for(int i=0;i<15;i++){c=vp+(im-vp)*(1.-S.x*d)-S.yz*(d-.35);h=texture2D(D,c).r;if(h>=d-.02)break;d-=st;}
  float lo=d,hi=min(1.,d+st);for(int i=0;i<5;i++){float m=(lo+hi)*.5;vec2 e=vp+(im-vp)*(1.-S.x*m)-S.yz*(m-.35);if(texture2D(D,e).r>=m-.02){lo=m;c=e;}else hi=m;}
  return vec4(c,texture2D(D,c).rg);}
vec3 world(sampler2D C,sampler2D D,sampler2D W,vec4 M,vec4 S,vec4 P,vec3 base,vec3 tint,vec4 R){
  vec2 im=q*M.xy+M.zw;vec4 h=trace(D,im,S,R);float d=h.z;
  // the giant word stands inside the picture, behind the people
  float a=0.,sh=0.;vec3 gold=tint;
  if(P.w>.001){vec2 w=vec2((q.x-.5)/R.x*.5+.5,((q.y-P.x)/P.y)+.5);w.y+=(1.-P.w)*.9;w.x+=S.y*1.2;
    if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float on=smoothstep(0.,.35,P.w);a=texture2D(W,w).r*on;sh=texture2D(W,w+vec2(-.004,.03),3.5).r*.42*P.w;
      gold=mix(tint,vec3(1.,.99,.94),smoothstep(.15,.85,w.y));gold*=.98+.10*smoothstep(.03,.0,abs(fract(w.x*.7+w.y*.25-tt*.05)-.5)-.02);}}
  // edges get four samples so they stay smooth, the rest one
  vec3 k=vec3(0.);float n=1.;vec2 px=vec2(dFdx(im.x),dFdy(im.y));if(fwidth(d)>.018)n=4.;
  for(int i=0;i<4;i++){if(float(i)>=n)break;vec4 e=h;if(i>0)e=trace(D,im+px*(i==1?vec2(.5,.12):i==2?vec2(-.12,.5):vec2(-.5,-.38)),S,R);
    float back=(1.-smoothstep(.25,.6,e.w*step(P.z-.12,e.z)))*(1.-smoothstep(P.z-.02,P.z+.03,e.z));vec3 f=texture2D(C,vec2((e.x-.5)*cw+.5,e.y)).rgb;f*=1.-sh*back;k+=mix(f,gold,a*back);}
  k/=n;float g=texture2D(D,h.xy).b*(1.-a);float tw=.55+.45*sin(tt*3.+hash(floor(h.xy*vec2(150.,100.)))*40.)*sin(tt*1.7+h.x*60.);k+=vec3(1.,.72,.36)*g*tw*.55*S.w*abs(R.w);
  if(R.w<0.&&d<.06){vec2 e=h.xy*vec2(150.,100.),f=floor(e);float z=hash(f);vec2 o=fract(e)-.5-(vec2(hash(f+3.1),hash(f+7.7))-.5)*.92;float u=step(.925,z)*smoothstep(.42,.62,h.y);k+=vec3(.86,.92,1.)*u*exp(-dot(o,o)*(90.+260.*fract(z*71.)))*(.45+.55*sin(tt*(1.+fract(z*37.)*2.5)+z*900.))*.9;}
  // starlight arrives as a wave, near things first
  vec2 r=(q-sp)*vec2(asp,1.);float wave=S.w*2.3-length(r)*.75-(1.-d)*.45;float lit=smoothstep(-.05,.45,wave);
  float l=dot(k,vec3(.3,.55,.15));vec3 night=vec3(l)*vec3(.16,.20,.42)+k*.07;k=mix(night,k,lit);k+=vec3(1.,.78,.42)*exp(-pow((wave-.12)*5.5,2.))*.34*(.25+l)*step(S.w,.995);
  // tall screens: the picture ends in a soft dark ground for the words
  float ft=smoothstep(R.z,R.z-.20,q.y);k=mix(k,base,ft*tall);
  return k;}
float star8(vec2 p,float r){float an=3.14159265/8.,en=3.14159265/3.1;vec2 ac=vec2(cos(an),sin(an)),ec=vec2(cos(en),sin(en));float b=mod(atan(p.x,p.y),2.*an)-an;p=length(p)*vec2(cos(b),abs(sin(b)));p-=r*ac;p+=ec*clamp(-dot(p,ec),0.,r*ac.y/ec.y);return length(p)*sign(p.x);}
void main(){
  float e=1.;vec2 p=(q-sp)*vec2(asp,1.);float cs=cos(spin),sn=sin(spin);p=mat2(cs,-sn,sn,cs)*p;
  if(iris>0.)e=star8(p,iris);
  vec3 c;
  if(iris<=0.)c=world(aC,aD,aW,aM,aS,aP,aB,aT,aR);
  else if(iris>5.9)c=world(bC,bD,bW,bM,bS,bP,bB,bT,bR);
  else{float m=smoothstep(.0015,-.0015,e);c=vec3(0.);if(m<1.)c+=(1.-m)*world(aC,aD,aW,aM,aS,aP,aB,aT,aR)*(1.-.35*smoothstep(.10,.0,e));if(m>0.)c+=m*world(bC,bD,bW,bM,bS,bP,bB,bT,bR);
    float w=.006+.006*min(iris,1.);float rim=smoothstep(w,w*.4,abs(e));float sh=.55+.45*sin(atan(p.y,p.x)*8.+e*260.+spin*3.);c=mix(c,mix(vec3(.62,.34,.07),vec3(1.,.90,.58),sh),rim);c+=vec3(1.,.66,.26)*exp(-abs(e)*16.)*.42;}
  vec2 v=q-.5;c*=1.-dot(v,v)*.42;c+=(hash(q*913.+fract(tt))-.5)*.014;
  gl_FragColor=vec4(c,1.);}`;

const PHONE = .62;                      // phones get the middle part of each picture
export function makeWorlds(R, list, fail) {
  const blank = new T.DataTexture(new Uint8Array([10, 10, 28, 255]), 1, 1), none = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = none.needsUpdate = true;
  const u = { tt: { value: 0 }, asp: { value: 1 }, iris: { value: 0 }, spin: { value: 0 }, tall: { value: 0 }, cw: { value: 1 }, sp: { value: new T.Vector2(.5, .5) } };
  for (const k of 'ab') { for (const n of 'CDW') u[k + n] = { value: n === 'C' ? blank : none }; for (const n of 'MSPR') u[k + n] = { value: new T.Vector4 }; u[k + 'B'] = { value: new T.Vector3 }; u[k + 'T'] = { value: new T.Vector3 }; }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: F })); quad.frustumCulled = false; quad.renderOrder = -1000;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return new T.Vector3(n >> 16, n >> 8 & 255, n & 255).divideScalar(255); };
  const tex = async (url, mip) => { const b = await (await fetch(url).then((r) => { if (!r.ok) throw Error(url); return r; })).blob(), im = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new T.Texture(im); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? 4 : 1; t.needsUpdate = true; R.initTexture(t); im.close(); return t; };
  const W = list.map((s) => ({ ...s, C: blank, D: none, W: none, b: rgb(s.base), t: rgb(s.tint), job: null }));
  const load = (i) => W[i] && (W[i].job ??= Promise.all([tex(`img/${W[i].pic}${lite ? '-s' : ''}.webp`, true), tex(`img/${W[i].pic}-d.webp`, false)]).then(([c, d]) => { W[i].C = c; W[i].D = d; W[i].ready = true; }).catch(fail));
  let lite = innerWidth / innerHeight < PHONE; u.cw.value = lite ? 1 / PHONE : 1;
  const cv = document.createElement('canvas');
  function word(w, W0, H0) {             // the word, drawn once for this screen
    if (!w.word) return; const px = Math.min(2048, W0 * 2 | 0), wide = W0 < H0 * .85; cv.width = px; cv.height = px * .34 | 0; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let f = cv.height * .92; g.font = `${f}px "Rozha One"`; const max = cv.width * (wide ? .93 : w.ww || .66), m = g.measureText(w.word).width; if (m > max) f *= max / m; g.font = `${f}px "Rozha One"`; g.fillText(w.word, cv.width / 2, cv.height * .5 + f * .33);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; if (w.W !== none) w.W.dispose(); R.initTexture(t); w.W = t;
  }
  let sw = 1, sh = 1;
  return {
    quad, u, W, load,
    size(w, h) { sw = w; sh = h;
      if (lite && w / h >= PHONE) { lite = false; W.forEach((s, i) => { if (s.job) { s.job = null; load(i).then(() => { if (W.every((x) => !x.job || x.ready)) u.cw.value = 1; }); } }); u.cw.value = 1; }
      u.asp.value = w / h; const tall = w / h < .8; u.tall.value = tall ? 1 : 0; W.forEach((s) => word(s, w, h)); },
    // k = 'a' or 'b', s = scene, m = { z, x, y, light, word }
    set(k, s, m) {
      // picture y counts from the bottom; on wide screens fy says which part to keep, on tall ones the picture sits at the top
      const tall = sw / sh < .8, top = tall && !s.full, ph = Math.max(sh * (top ? .72 : 1), sw / 1.5) * (1.04 + m.z * .8), sx = sw / (ph * 1.5), sy = sh / ph, by = top ? .98 - sy : (1 - sy) * (1 - (s.fy ?? .6));
      u[k + 'M'].value.set(sx, sy, .5 - sx / 2, by);
      u[k + 'C'].value = s.C; u[k + 'D'].value = s.D; u[k + 'W'].value = s.W; u[k + 'S'].value.set(m.z, m.x, m.y, m.light);
      const wy = (s.wy - by) / sy; u[k + 'P'].value.set(wy, sw * .34 / sh, (tall && s.twd) || (s.wd ?? .3), s.word ? m.word : 0); u[k + 'R'].value.set(.5, s.vy ?? .5, top ? .44 : -1, s.tw ?? 1);
      u[k + 'B'].value.copy(s.b); u[k + 'T'].value.copy(s.t);
    },
  };
}
