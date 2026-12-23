/* MAISON VÉRA · GLSL
   All shaders write LINEAR colour: the frame is tone-mapped once, at the end, by OutputPass. */

const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<OCT;i++){ v += a*noise(p); p = p*2.03 + vec2(1.7,9.2); a *= .5; } return v; }
`;

/* ---------- the room: an ivory sweep with window light through blinds (opaque, so the glass refracts it) ---------- */
export const bgVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }`;

export const bgFrag = /* glsl */ `
varying vec2 vUv;
uniform float uTime, uS, uAspect, uShadow, uTintAmt;
uniform vec2 uCenter, uSpots[4];
uniform vec3 uWall[6], uFloor[6], uSun[6], uTint;
uniform float uSunAmt[6];
${NOISE}
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// how much window light lands here (blinds + a little foliage)
float windowLight(vec2 uv, float drift){
  vec2 a = vec2(uv.x*uAspect, uv.y);
  vec2 r = rot(.42)*(a - vec2(uAspect*.6, .56));
  float spot = smoothstep(.62, .36, abs(r.x))*smoothstep(.42, .24, abs(r.y));
  float slats = smoothstep(-.15, .65, sin(r.y*44. + drift));
  float leaves = .72 + .28*smoothstep(.35, .7, fbm(a*2.6 + vec2(uTime*.015, 0.)));
  return spot*slats*leaves;
}

vec3 room(int k, vec2 uv){
  vec3 base = mix(uFloor[k], uWall[k], smoothstep(0., .8, uv.y));
  float L = windowLight(uv, uTime*.05)*uSunAmt[k]*.55;
  vec3 c = base*mix(.8, 1.06, L) + uSun[k]*L*.12;
  c *= .9 + .1*smoothstep(1.2, .2, length(vec2((uv.x - .5)*uAspect, uv.y - .55)));   // soft falloff to the corners
  return c;
}

// how state k gives way to k+1 (t = 0..1); edge = the glowing front
float wipe(int k, vec2 uv, float t, out float edge){
  edge = 0.;
  float n = fbm(uv*vec2(4., 3.) + uTime*.05);
  float v, f;
  if(k == 0){        // morning light opens across the linen
    v = uv.x + (n - .5)*.18; f = t*1.5 - .25;
  } else if(k == 1){ // a sheet of blush silk glides across
    v = uv.x*.75 + uv.y*.45 + sin(uv.y*7. + uv.x*3. + t*4.)*.045 + (n - .5)*.04; f = t*1.6 - .3;
  } else if(k == 2){ // the blinds open slat by slat and gold sun streams in
    float sl = floor(uv.y*16.);
    v = uv.x*.75 + hash(vec2(sl, 2.))*.3; f = t*1.55 - .3;
    edge = exp(-pow((v - f)/.05, 2.))*step(.5, fract(uv.y*16.));
    return 1. - smoothstep(f - .03, f + .03, v);
  } else if(k == 3){ // the sun sets: night falls from above, shadows stretch
    v = 1. - uv.y + (uv.x - .5)*.25 + (n - .5)*.3; f = t*1.6 - .3;
  } else {           // four spotlights come on, one by one
    float m = 0.;
    for(int i = 0; i < 4; i++){
      vec2 q = vec2((uv.x - uSpots[i].x)*uAspect, uv.y - uSpots[i].y);
      float r = max(0., t*1.7 - float(i)*.18)*.55;
      float d = length(q*vec2(1., .7));
      m = max(m, 1. - smoothstep(r*.8, r, d));
      edge += exp(-pow((d - r)/.02, 2.))*step(.001, r)*.6;
    }
    return max(m, smoothstep(.75, 1., t));
  }
  edge = exp(-pow((v - f)/.06, 2.));
  return 1. - smoothstep(f - .06, f + .06, v);
}

void main(){
  vec2 uv = vUv;
  float s = clamp(uS, 0., 5.);
  int k = int(floor(s)); float t = s - float(k);
  if(k >= 5){ k = 5; t = 0.; }
  vec3 col = room(k, uv);
  if(t > .0005 && k < 5){
    float e; float m = max(wipe(k, uv, t, e), smoothstep(.92, 1., t));
    col = mix(col, room(k + 1, uv), m);
    vec3 ec = k == 3 ? vec3(1.2, .55, .25) : uSun[k + 1];
    col += ec*e*.22*sin(t*3.1416);
  }
  // the bottle's long soft shadow on the backdrop (light from the upper left)
  vec2 p = vec2((uv.x - uCenter.x)*uAspect, uv.y - uCenter.y);
  vec2 d = rot(.55)*(p - vec2(.16, -.17));
  col *= 1. - uShadow*.22*exp(-pow(d.x/.3, 2.) - pow(d.y/.07, 2.));
  col = mix(col, col*.7 + uTint*.18, uTintAmt);
  gl_FragColor = vec4(col, 1.);
}`;

/* ---------- the big word behind the bottle (opaque via discard, so the glass bends it) ---------- */
export const wordVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`;

export const wordFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uS, uTime, uShow;
uniform vec3 uWc[6];
${NOISE}
float row(int k){ return texture2D(uMap, vec2(vUv.x, (vUv.y + float(5 - k))/6.)).a; }
void main(){
  float s = clamp(uS, 0., 5.);
  int k = int(floor(s)); float t = s - float(k);
  if(k >= 5){ k = 4; t = 1.; }
  float n = fbm(vUv*vec2(9., 3.) + uTime*.05);
  float m = smoothstep(n - .1, n + .1, t*1.3 - .15);
  float a = mix(row(k), row(min(k + 1, 5)), m);
  if(a < .5 || n > uShow*1.25 - .1) discard;
  gl_FragColor = vec4(mix(uWc[k], uWc[min(k + 1, 5)], m), 1.);
}`;

/* ---------- the perfume inside the bottle ---------- */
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
  float wob = sin(vPos.x*5. + uTime*1.2)*.005 + sin(vPos.z*4. - uTime*.9)*.005;
  if(vPos.y > uLevel + wob) discard;
  float lv = max(uLevel, .05);
  float n = fbm(vec2(vPos.x*2.2 + vPos.z*1.4, vPos.y*3. - uTime*.25));
  float v = vPos.y/lv + (n - .5)*.22;
  float f = uMix*1.8 - .4;
  float m = 1. - smoothstep(f - .1, f + .1, v);
  vec3 base = mix(uA, uB, m);
  float fr = pow(1. - abs(dot(normalize(vN), normalize(vView))), 2.);
  vec3 col = base*(.62 + .25*(1. - vPos.y/lv)) + base*fr*.9 + vec3(1.)*fr*.08;
  col += mix(uB, vec3(1.), .35)*exp(-pow((v - f)/.05, 2.))*.18*sin(uMix*3.1416);   // the dye front glows
  if(!gl_FrontFacing) col = base*.4 + base*fr*.3;                                     // surface seen from above
  gl_FragColor = vec4(col, 1.);
}`;

/* ---------- particles: motes in the light, petals, sparkles and blossoms, incense smoke ---------- */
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
  pos = base*B; size = .02; asp = 1.; rot = 0.; soft = .9; al = .5; col = uCol[mi];
  if(mi == 0 || mi == 5 || mi == 1){       // dust motes drifting in the window light
    pos += vec3(sin(t*.22 + sd.x*6.28)*.35, sin(t*.18 + sd.y*6.28)*.3 + t*.02, cos(t*.15 + sd.z*6.28)*.2);
    pos.y = mod(pos.y + B.y, 2.*B.y) - B.y;
    float tw = .5 + .5*sin(t*(.8 + sd.x*1.5) + sd.y*20.);
    size = mix(.01, .028, sd.w*sd.w)*(mi == 1 ? 1.4 : 1.);
    al = (.25 + .6*tw)*step(sd.z, .5);
  } else if(mi == 2){                      // rose: blush petals falling and turning
    float y = B.y - mod(B.y - base.y*B.y + t*(.18 + sd.x*.14), 2.*B.y);
    pos.y = y; pos.x += sin(t*.6 + sd.y*6.28)*.5; pos.z += cos(t*.45 + sd.z*6.28)*.25;
    if(sd.w < .4){ size = mix(.08, .15, sd.x); asp = .62; rot = t*(.5 + sd.x) + sd.y*6.28; soft = .35; al = .9;
      col = mix(uCol[2], vec3(1., .9, .88), sd.z*.6); }
    else { size = .016; al = .45; col = vec3(1.); }
  } else if(mi == 3){                      // neroli: sun sparkles rising, a few white blossoms
    float y = mod(base.y*B.y + t*(.06 + sd.x*.06) + B.y, 2.*B.y) - B.y;
    pos.y = y; pos.x += sin(t*.3 + sd.y*6.28)*.3;
    if(sd.w < .12){ size = mix(.045, .075, sd.x); asp = .8; rot = sd.z*6.28 + t*.2; soft = .35; al = .95; col = vec3(1.25, 1.2, 1.1); }
    else { size = mix(.012, .032, sd.x); al = .55 + .45*sin(t*2. + sd.y*30.); col = uCol[3]*1.6; }
  } else {                                 // nuit: incense smoke and a few embers
    float y = mod(base.y*B.y + t*(.12 + sd.x*.1) + B.y, 2.*B.y) - B.y;
    float h = (y + B.y)/(2.*B.y);
    pos.y = y; pos.x += sin(y*1.4 + t*.35 + sd.y*6.28)*(.2 + h*.5);
    if(sd.w < .35){ size = mix(.3, .7, sd.x)*(.6 + h*.8); al = .08*sin(h*3.1416); soft = 1.; col = uCol[4]*1.5; }
    else if(sd.w < .4){ size = .025; al = .8*sin(h*3.1416); col = vec3(1.6, .7, .3); }
    else { size = .014; al = .35; col = vec3(.85, .88, 1.); }
  }
}

void main(){
  vec3 pA, pB, cA, cB; float sA, sB, aA, aB, rA, rB, fA, fB, lA, lB;
  mode(uA, position, aSeed, pA, sA, aA, rA, fA, lA, cA);
  mode(uB, position, aSeed, pB, sB, aB, rB, fB, lB, cB);
  float k = smoothstep(aSeed.y*.6, aSeed.y*.6 + .4, uMix);
  vec3 pos = mix(pA, pB, k);
  float ang = sin(k*3.1416)*1.2*(aSeed.z - .5)*2.;
  pos.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang))*pos.xz;
  vec4 mv = modelViewMatrix*vec4(pos, 1.);
  gl_PointSize = min(mix(sA, sB, k)*uViewH/max(-mv.z, .1), uViewH*.05);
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
  gl_FragColor = vec4(vCol*(.85 + .2*(1. - d)), a*vAlpha);
}`;

/* ---------- final pass: fine grain, a soft vignette ---------- */
export const finalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: null } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
varying vec2 vUv;
float rand(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
  vec2 d = vUv - .5; float l = length(d);
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  c *= mix(1., smoothstep(1.25, .3, l), .3);
  c += (rand(vUv*uRes + fract(uTime*7.)) - .5)*.022;
  gl_FragColor = vec4(c, 1.);
}`
};
