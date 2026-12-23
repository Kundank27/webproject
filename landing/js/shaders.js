/* KAIRO landing · GLSL
   The scene is tone-mapped (ACES) by an OutputPass, so custom shaders write linear colour (lin()). */

// Ashima Arts 3D simplex noise (MIT)
export const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

// brand palette: violet → cyan → peach → gold
const PALETTE = /* glsl */ `
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 brand(float h){
  h=fract(h);
  vec3 c1=vec3(.50,.36,1.0), c2=vec3(.22,.86,1.0), c3=vec3(1.0,.62,.50), c4=vec3(.95,.78,.45);
  if(h<.25) return mix(c1,c2,h*4.);
  if(h<.5)  return mix(c2,c3,(h-.25)*4.);
  if(h<.75) return mix(c3,c4,(h-.5)*4.);
  return mix(c4,c1,(h-.75)*4.);
}`;

/* ---------- particles that morph between shapes ---------- */
export const particleVert = /* glsl */ `
uniform float uTime, uMorph, uPR, uSize, uAssemble, uAlpha, uMouseStr, uBokeh;
uniform vec3 uMouse;
attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3;
attribute vec4 aRnd; // x: stagger, y: size, z: hue, w: phase
varying vec3 vColor; varying float vAlpha; varying float vBok;
${NOISE}
${PALETTE}
vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 rotZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 pick(float i){
  if(i<.5) return aP0;
  if(i<1.5) return rotY(aP1, uTime*.045);
  if(i<2.5) return aP2;
  return rotZ(aP3, uTime*.08);
}
void main(){
  float m = clamp(uMorph + (aRnd.x-.5)*.55*sin(3.14159*fract(uMorph)), 0., 3.);
  float i = min(floor(m), 2.);
  float f = smoothstep(0.,1., m-i);
  vec3 p = mix(pick(i), pick(i+1.), f);
  float turb = sin(3.14159*f);
  vec3 q = p*.22 + aRnd.w*4.;
  vec3 n = vec3(snoise(q+vec3(uTime*.07,0.,0.)), snoise(q+vec3(0.,uTime*.07,9.)), snoise(q+vec3(5.,0.,uTime*.07)));
  p += n*(.07 + turb*1.9);
  // intro: fly in from a wide shell and assemble
  vec3 dir = normalize(aP1 + vec3(.001));
  vec3 far = dir*(18. + aRnd.x*16.) + vec3(0.,0.,-6.);
  p = mix(far, p, smoothstep(aRnd.x*.55, aRnd.x*.55+.45, uAssemble));
  vec4 wp = modelMatrix*vec4(p,1.);
  vec2 d = wp.xy - uMouse.xy; float dl = length(d);
  wp.xy += (d/(dl+.0001)) * uMouseStr * smoothstep(2.4,0.,dl) * .9;
  vec4 mv = viewMatrix*wp;
  gl_Position = projectionMatrix*mv;
  // a few particles become out-of-focus bokeh discs while they float free
  vBok = uBokeh*step(.965, aRnd.x)*step(-1.5, -abs(wp.z+2.));
  gl_PointSize = uSize*aRnd.y*uPR*(10./max(-mv.z,.5))*(1.+vBok*11.);
  vColor = lin(brand(aRnd.z + uTime*.015 + p.y*.02))*1.5;
  vAlpha = uAlpha*(.6+.4*sin(uTime*1.3+aRnd.w*6.2832))*(1.-vBok*.72);
}`;

export const particleFrag = /* glsl */ `
varying vec3 vColor; varying float vAlpha; varying float vBok;
void main(){
  float d = length(gl_PointCoord-.5);
  float glow = smoothstep(.5,0.,d); glow *= glow;
  float disc = smoothstep(.5,.46,d)*(.35+.65*smoothstep(.3,.47,d));
  float a = mix(glow, disc, vBok);
  gl_FragColor = vec4(vColor, a*vAlpha);
}`;

/* ---------- project cards in the tunnel ---------- */
export const cardVert = /* glsl */ `
uniform float uVel;
varying vec2 vUv; varying float vDepth;
void main(){
  vUv = uv;
  vec3 p = position;
  p.z -= sin(uv.x*3.14159)*clamp(uVel,-3.,3.)*.35;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  vDepth = -mv.z;
  gl_Position = projectionMatrix*mv;
}`;

export const cardFrag = /* glsl */ `
uniform sampler2D uTex; uniform float uVel, uAlpha, uFocus, uAspect;
varying vec2 vUv; varying float vDepth;
float rbox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  float s = clamp(uVel,-3.,3.)*.006;
  vec3 c = vec3(texture2D(uTex,vUv+vec2(s,0.)).r, texture2D(uTex,vUv).g, texture2D(uTex,vUv-vec2(s,0.)).b);
  vec2 p = (vUv-.5)*vec2(uAspect,1.);
  float d = rbox(p, vec2(.5*uAspect,.5), .045);
  float a = smoothstep(.004,-.004,d);
  float rim = smoothstep(-.012,0.,d)*a;
  float fog = smoothstep(64.,10.,vDepth)*smoothstep(.8,3.2,vDepth);
  c *= .5+.55*uFocus;
  c += vec3(.55,.5,.9)*rim*(.35+.65*uFocus);
  gl_FragColor = vec4(c, a*fog*uAlpha);
}`;

/* ---------- deep-space backdrop ---------- */
export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

export const skyFrag = /* glsl */ `
uniform float uTime, uHue;
varying vec3 vDir;
${NOISE}
${PALETTE}
void main(){
  vec3 d = normalize(vDir);
  float n = snoise(d*1.6 + vec3(0.,0.,uTime*.02))*.5 + snoise(d*3.4 - vec3(uTime*.015))*.25;
  float neb = smoothstep(-.1,.8,n);
  vec3 col = vec3(.012,.012,.022);
  col += brand(.05 + n*.35 + uHue)*neb*.11;
  col += vec3(.06,.04,.12)*smoothstep(.2,-.6,d.y);
  gl_FragColor = vec4(lin(col)*1.4,1.);
}`;

/* ---------- final pass: lens aberration, vignette, grain ---------- */
export const finalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 1 }, uRes: { value: null }, uFlash: { value: 0 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform float uTime, uCA, uFlash; uniform vec2 uRes;
varying vec2 vUv;
float rand(vec2 c){ return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d = vUv-.5; float l = length(d);
  float k = uCA*(.12+l)*.011;
  vec3 c = vec3(texture2D(tDiffuse,vUv-d*k).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv+d*k).b);
  c *= mix(1., smoothstep(1.05,.2,l), .45);
  c += (rand(vUv*uRes+fract(uTime*7.))-.5)*.04;
  c = mix(c, vec3(1.,.97,1.), uFlash);
  gl_FragColor = vec4(c,1.);
}`
};
