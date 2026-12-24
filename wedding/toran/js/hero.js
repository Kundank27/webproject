// The gate: one photograph turned into a 3D scene with its depth map, so the camera can walk into it.
const VS = 'attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }';
const FS = `precision highp float; varying vec2 v;
uniform sampler2D img, dep; uniform vec2 cover, focus, centre, look; uniform float walk, glow, time, zoom, steps;
float D(vec2 u){ return texture2D(dep,u).r; }
void main(){
  vec2 s=(v-.5)*cover/zoom+centre;                      // where a flat photo would be read
  // March from near to far: a point at distance z moves outward by z/(z-walk) as the camera walks in
  vec2 hit=s; float prev=0., found=0.; vec2 pu=s;
  for(int i=0;i<48;i++){ if(float(i)>=steps) break;
    float d=1.-float(i)/(steps-1.);                     // 1 near, 0 far
    float z=1.+(1.-d)*3.2, k=(z-walk)/z;
    vec2 u=focus+(s-focus)*k-look*(d-.35)/zoom;
    float h=D(clamp(u,.001,.999));
    if(h>=d){ float a=h-d, b=prev; hit=mix(u,pu,clamp(a/(a+b+1e-4),0.,1.)); found=1.; break; }
    prev=d-h; pu=u; hit=u;
  }
  vec2 c=clamp(hit,.001,.999); vec3 col=texture2D(img,c).rgb;
  float l=dot(col,vec3(.3,.59,.11));
  float flame=smoothstep(.72,.96,l)*smoothstep(.02,.2,col.r-col.b);
  col*=1.+flame*.16*sin(time*7.+c.x*90.)*sin(time*4.3+c.y*70.);
  float lamp=exp(-distance(s,focus)*5.);
  col+=vec3(1.,.62,.22)*lamp*(.1+.02*sin(time*2.))*(1.+glow*4.);
  col=mix(col,vec3(1.,.93,.83),smoothstep(.0,1.,glow)*smoothstep(1.15-glow*1.5,.0,distance(v,vec2(.5,.56))*.9));
  col=mix(col,vec3(1.,.93,.83),smoothstep(.72,1.,glow));
  gl_FragColor=vec4(col,1.);
}`;

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function createHero(canvas, { photo, depth, focus, centre }) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const [a, b] = await Promise.all([load(photo), load(depth)]);
  const phone = innerWidth < 760, sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['img', 'dep', 'cover', 'focus', 'centre', 'look', 'walk', 'glow', 'time', 'zoom', 'steps']) U[n] = gl.getUniformLocation(pr, n);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [a, b].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val); });
  gl.uniform1i(U.img, 0); gl.uniform1i(U.dep, 1); gl.uniform1f(U.steps, phone ? 26 : 44);
  const o = { walk: 0, glow: 0, x: 0, y: 0, on: true }; let lx = 0, ly = 0, w = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.5); w = canvas.offsetWidth; canvas.width = w * d; canvas.height = canvas.offsetHeight * d; gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener('resize', () => { if (!phone || canvas.offsetWidth !== w) size(); });
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { o.x = e.clientX / innerWidth - .5; o.y = e.clientY / innerHeight - .5; }, { passive: true });
  const t0 = performance.now(), ia = a.width / a.height;
  o.frame = () => {
    const t = (performance.now() - t0) / 1000, ca = canvas.width / canvas.height, cover = ca > ia ? [1, ia / ca] : [ca / ia, 1];
    const idle = phone ? 1 : .35; lx += (o.x + Math.sin(t * .35) * .3 * idle - lx) * .05; ly += (o.y * .6 + Math.cos(t * .27) * .18 * idle - ly) * .05;
    // keep the photo filling the screen: the crop window slides but never leaves the picture
    const zoom = 1.07, half = [cover[0] / 2 / zoom, cover[1] / 2 / zoom];
    const f = [Math.min(1 - half[0], Math.max(half[0], centre[0])), Math.min(1 - half[1], Math.max(half[1], centre[1]))];
    gl.uniform2f(U.cover, ...cover); gl.uniform2f(U.centre, ...f); gl.uniform2f(U.focus, ...focus); gl.uniform2f(U.look, lx * .05, -ly * .04);
    gl.uniform1f(U.walk, o.walk); gl.uniform1f(U.glow, o.glow); gl.uniform1f(U.time, t); gl.uniform1f(U.zoom, zoom);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = () => { if (o.on) { o.frame(); requestAnimationFrame(loop); } else o.asleep = true; };
  o.wake = (v) => { if (v === o.on && !o.asleep) return; o.on = v; if (v && o.asleep) { o.asleep = false; loop(); } };
  loop(); return o;
}
