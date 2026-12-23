/* ROOH · GLSL
   All shaders write LINEAR colour: the frame is tone-mapped once, at the end, by OutputPass. */

const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<OCT;i++){ v += a*noise(p); p = p*2.03 + vec2(1.7,9.2); a *= .5; } return v; }
`;

/* ---------- the photo world: two photos and the transition between them ----------
   Opaque full-screen quad, so the crystal refracts it. */
export const bgVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }`;

export const bgFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uTexA, uTexB;
uniform vec4 uCovA, uCovB, uShadow;
uniform float uTime, uS, uAspect, uY0, uSide, uDark;
uniform vec2 uCenter;
uniform vec3 uEdge;
${NOISE}

vec3 photo(sampler2D tex, vec4 cov, vec2 uv){
  float ry = (uv.y - uY0)/(1. - uY0);
  vec2 r = vec2(uv.x, clamp(ry, 0., 1.));
  r += (vec2(noise(r*5. + uTime*.08), noise(r*5. - uTime*.07)) - .5)*.003;   // warm air shimmer
  vec3 c = texture2D(tex, cov.zw + r*cov.xy).rgb;
  return c*smoothstep(-.16, .08, ry);
}

// how world k gives way to world k+1 (t = 0..1); edge = glowing front
float wipe(int k, vec2 uv, vec2 p, float t, out float edge){
  edge = 0.;
  float n = fbm(p*3. + vec2(0., -uTime*.15));
  float v, f;
  if(k == 0){        // oud smoke climbs up and swallows the scene
    v = uv.y + (n - .5)*.6; f = t*1.8 - .4;
  } else if(k == 1){ // crimson blooms out from the bottle like dye in water
    v = length(p)*.95 + (n - .5)*.55; f = t*1.7 - .3;
  } else if(k == 2){ // a sunrise sweeps across
    v = uv.x*.5 + uv.y*.75 + (n - .5)*.14; f = t*1.75 - .35;
  } else {           // monsoon drops land and ripple out
    float m = 0.;
    vec2 q = vec2((uv.x - .5)*uAspect, uv.y - .5);
    for(int i = 0; i < 11; i++){
      float fi = float(i);
      vec2 c = (vec2(hash(vec2(fi, 1.3)), hash(vec2(fi, 7.1))) - .5)*vec2(uAspect*1.1, 1.1);
      float r = max(0., t - hash(vec2(fi, 4.7))*.55)*1.9;
      float d = length(q - c);
      m = max(m, 1. - smoothstep(r - .012, r, d));
      edge += (exp(-pow((d - r)/.01, 2.)) + .5*exp(-pow((d - r*.72)/.006, 2.)))*step(.001, r)*(1. - t);
    }
    return m;
  }
  edge = exp(-pow((v - f)/.07, 2.));
  return 1. - smoothstep(f - .07, f + .07, v);
}

void main(){
  vec2 uv = vUv;
  vec2 p = vec2((uv.x - uCenter.x)*uAspect, uv.y - uCenter.y);
  float s = clamp(uS, 0., 4.);
  int k = int(floor(s)); float t = s - float(k);
  vec3 col = photo(uTexA, uCovA, uv);
  if(t > .0005 && k < 4){
    float e; float m = max(wipe(k, uv, p, t, e), smoothstep(.9, 1., t));
    col = mix(col, photo(uTexB, uCovB, uv), m);
    col += uEdge*e*(k == 2 ? .45 : .35)*sin(t*3.1416);
  }
  // contact shadow under the bottle
  vec2 q = vec2((uv.x - uShadow.x)*uAspect, uv.y - uShadow.y);
  float w = uShadow.z;
  col *= 1. - uShadow.w*exp(-(q.x*q.x/(w*w) + q.y*q.y/(w*w*.05))*1.6);
  // keep the copy readable: darker on the text side
  if(uDark > .5) col *= uSide > .5 ? mix(.42, 1., smoothstep(.02, .5, uv.x)) : mix(.5, 1., smoothstep(.0, .35, uv.y));
  gl_FragColor = vec4(col, 1.);
}`;

/* ---------- the attar inside the bottle ---------- */
export const liquidVert = /* glsl */ `
varying vec3 vPos, vN, vView;
void main(){
  vPos = position;
  vec4 mv = modelViewMatrix*vec4(position, 1.);
  vN = normalize(normalMatrix*normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix*mv;
}`;

export const liquidFrag = /* glsl */ `
varying vec3 vPos, vN, vView;
uniform vec3 uA, uB;
uniform float uMix, uTime, uLevel;
${NOISE}
void main(){
  float wob = sin(vPos.x*7. + uTime*1.6)*.012 + sin(vPos.z*6. - uTime*1.3)*.012;
  if(vPos.y > uLevel + wob) discard;
  float lv = max(uLevel, .05);
  float n = fbm(vec2(vPos.x*2.2 + vPos.z*1.4, vPos.y*3. - uTime*.25));
  float v = vPos.y/lv + (n - .5)*.7;
  float f = uMix*1.8 - .4;
  float m = 1. - smoothstep(f - .14, f + .14, v);
  vec3 base = mix(uA, uB, m);
  float fr = pow(1. - abs(dot(normalize(vN), normalize(vView))), 2.);
  vec3 col = base*(.42 + .4*(1. - vPos.y/lv)) + base*fr*1.5 + vec3(1., .88, .66)*fr*.05;
  col += mix(uB, vec3(1.), .35)*exp(-pow((v - f)/.06, 2.))*.6*sin(uMix*3.1416);   // the dye front glows
  if(!gl_FrontFacing) col = base*.4 + base*fr*.3;                                     // surface seen from above
  gl_FragColor = vec4(col, 1.);
}`;

/* ---------- particles: one cloud that becomes smoke, petals, saffron, rain, fireflies ---------- */
export const partVert = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime, uA, uB, uMix, uViewH, uAlpha;
uniform vec3 uBox, uGold;
uniform vec3 uCol[6];
varying vec3 vCol;
varying float vAlpha, vAspect, vRot, vSoft;

void mode(float m, vec3 base, vec4 sd, out vec3 pos, out float size, out float asp, out float rot, out float soft, out float al, out vec3 col){
  float t = uTime; vec3 B = uBox;
  int mi = int(m + .5);
  pos = base*B; size = .02; asp = 1.; rot = 0.; soft = .9; al = .6; col = uGold;
  if(mi == 0 || mi == 5){                  // gold dust / fireflies
    pos += vec3(sin(t*.3 + sd.x*6.28)*.3, sin(t*.25 + sd.y*6.28)*.3, cos(t*.2 + sd.z*6.28)*.2);
    float tw = .5 + .5*sin(t*(1. + sd.x*2.) + sd.y*20.);
    size = mix(.012, .03, sd.w*sd.w)*(mi == 5 ? 1.5 : 1.);
    al = (mi == 5 ? .3 + .7*tw : .2 + .5*tw)*step(sd.z, .45);   // fewer motes
    if(sd.w > .965){ size = .14 + sd.x*.1; soft = 1.; al *= mi == 5 ? .1 : .16; }  // a few soft bokeh discs
    col = uCol[mi];
    if(mi == 0 && sd.w < .09){            // a few rose petals drifting down through the hero
      float y = B.y - mod(B.y - base.y*B.y + t*(.16 + sd.x*.12), 2.*B.y);
      pos = vec3(base.x*B.x + sin(t*.6 + sd.y*6.28)*.5, y, base.z*B.z);
      size = mix(.08, .13, sd.x); asp = .58; rot = t*(.5 + sd.x) + sd.y*6.28; soft = .3; al = .95;
      col = vec3(.55, .02, .06);
    }
  } else if(mi == 1){                      // oud: smoke + rising embers
    float y = mod(base.y*B.y + t*(.16 + sd.x*.14) + B.y, 2.*B.y) - B.y;
    float h = (y + B.y)/(2.*B.y);
    pos.y = y;
    pos.x += sin(y*1.3 + t*.4 + sd.y*6.28)*(.2 + h*.6);
    pos.z += cos(y*1.1 + t*.3 + sd.z*6.28)*.3;
    if(sd.w < .3){ size = mix(.4, 1., sd.x)*(.6 + h*.8); al = .09*sin(h*3.1416); soft = 1.; col = uCol[1]; }
    else { size = mix(.012, .03, sd.x); al = .8*sin(h*3.1416); col = uGold*1.4; }
  } else if(mi == 2){                      // gulab: petals fall and sway
    float y = B.y - mod(B.y - base.y*B.y + t*(.2 + sd.x*.16), 2.*B.y);
    pos.y = y;
    pos.x += sin(t*.7 + sd.y*6.28)*.45;
    pos.z += cos(t*.5 + sd.z*6.28)*.25;
    if(sd.w < .55){ size = mix(.07, .13, sd.x); asp = .58; rot = t*(.6 + sd.x) + sd.y*6.28; soft = .3; al = .95;
      col = mix(uCol[2], uCol[2]*vec3(1.4, .7, .8), sd.z); }
    else { size = .018; al = .5; col = uGold; }
  } else if(mi == 3){                      // kesar: saffron strands on warm air
    float y = mod(base.y*B.y + t*(.07 + sd.x*.07) + B.y, 2.*B.y) - B.y;
    pos.y = y;
    pos.x += sin(t*.35 + sd.y*6.28)*.35;
    if(sd.w < .5){ size = mix(.09, .17, sd.x); asp = .1; rot = sd.z*6.28 + t*.25*(sd.x - .5); soft = .35; al = .95; col = uCol[3]; }
    else { size = mix(.012, .03, sd.x); al = .7; col = uGold*vec3(1.2, .95, .7); }
  } else {                                 // mitti: monsoon rain
    float y = B.y - mod(B.y - base.y*B.y + t*(2.4 + sd.x*1.5), 2.*B.y);
    pos.y = y;
    size = mix(.12, .26, sd.w); asp = .045; rot = .1; soft = .45; al = .4; col = uCol[4];
  }
}

void main(){
  vec3 pA, pB, cA, cB; float sA, sB, aA, aB, rA, rB, fA, fB, lA, lB;
  mode(uA, position, aSeed, pA, sA, aA, rA, fA, lA, cA);
  mode(uB, position, aSeed, pB, sB, aB, rB, fB, lB, cB);
  float k = smoothstep(aSeed.y*.6, aSeed.y*.6 + .4, uMix);
  vec3 pos = mix(pA, pB, k);
  float ang = sin(k*3.1416)*1.4*(aSeed.z - .5)*2.;        // particles swirl round the bottle while they change
  pos.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang))*pos.xz;
  vec4 mv = modelViewMatrix*vec4(pos, 1.);
  gl_PointSize = mix(sA, sB, k)*uViewH/max(-mv.z, .1);
  gl_Position = projectionMatrix*mv;
  vCol = mix(cA, cB, k);
  vAlpha = mix(lA, lB, k)*uAlpha;
  vAspect = mix(aA, aB, k); vRot = mix(rA, rB, k); vSoft = mix(fA, fB, k);
}`;

export const partFrag = /* glsl */ `
varying vec3 vCol;
varying float vAlpha, vAspect, vRot, vSoft;
void main(){
  vec2 p = gl_PointCoord*2. - 1.;
  float c = cos(vRot), s = sin(vRot);
  p = mat2(c, -s, s, c)*p;
  p.x /= vAspect;
  float d = length(p);
  float a = 1. - smoothstep(1. - vSoft, 1., d);
  if(a < .01) discard;
  gl_FragColor = vec4(vCol*(.75 + .4*(1. - d)), a*vAlpha);
}`;

/* ---------- final pass: grain, vignette, a hint of chromatic aberration ---------- */
export const finalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: null } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
varying vec2 vUv;
float rand(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
  vec2 d = vUv - .5; float l = length(d);
  float k = (.1 + l)*.008;
  vec3 c = vec3(texture2D(tDiffuse, vUv - d*k).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + d*k).b);
  c *= mix(1., smoothstep(1.1, .25, l), .5);
  c += (rand(vUv*uRes + fract(uTime*7.)) - .5)*.035;
  gl_FragColor = vec4(c, 1.);
}`
};
