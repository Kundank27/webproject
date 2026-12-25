// The milk crown the bar stands in. One photo (img/milk.webp: red = light and shade, green = the half in front of the bar, alpha = milk)
// is bent by a shader: each column shoots up on its own beat, sways, and sinks back into the pool when the flavour leaves.
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform sampler2D a;uniform vec2 size;uniform vec4 at;uniform vec3 lo,hi;uniform float up,t,front,flip,sway;
const float POOL=.835;
void main(){
  vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);                          // px from the top left
  float x=(q.x-at.x)/at.z,y=POOL+(q.y-at.y)/at.w;                             // place in the photo; at = middle, pool level, width, height
  float wave=(sin(x*7.+t*1.1)*.006+sin(x*15.-t*1.7)*.003)*sway;
  float over=max(0.,POOL-y);
  float beat=.5+.5*sin(x*19.+1.3)*cos(x*7.7);                                 // columns do not rise together
  float h=clamp(up*1.32-beat*.32,0.,1.6);h=max(h*(1.+.02*sin(t*1.3+x*9.)*sway),.02);
  x/=mix(.72,1.,min(up,1.15))*(1.+over*.10*(up-1.));x+=sin(over*9.-t*1.5)*.006*over*3.*sway;
  x*=flip;float s=sign(x),d=abs(x);if(d>.43)d=.43+.065*(1.-exp(-(d-.43)/.09)); // outside the photo the pool runs on to the edges
  float v=y<POOL?POOL-over/h:POOL+(y-POOL);v+=wave*smoothstep(.0,.05,y-POOL+.05);
  float deep=smoothstep(.93,1.02,v);if(v<0.)discard;
  vec4 m=texture2D(a,vec2(.5+s*d,min(v,.985)));
  float l=mix(m.r,.90,deep),k=mix(1.,m.g,front)*m.a;if(v>.95)k=1.;
  vec3 c=mix(lo,hi,smoothstep(.50,.88,l));c+=smoothstep(.90,1.,l)*.22*(1.-hi);
  gl_FragColor=vec4(c*k,k);}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export async function createMilk(canvases, src) {
  const im = new Image(); im.src = src; await im.decode();
  const L = canvases.map((cv) => {
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) throw Error('no webgl');
    const g = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(g, o); }
    gl.linkProgram(g); gl.useProgram(g); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(g, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(g, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { cv, gl, u: (n) => gl.getUniformLocation(g, n) };
  });
  const names = ['size', 'at', 'lo', 'hi', 'up', 't', 'front', 'flip', 'sway']; for (const l of L) l.at = Object.fromEntries(names.map((n) => [n, l.u(n)]));
  return {
    size(w, h) { for (const { cv, gl } of L) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } },
    // at: [middle x, pool y, width] in canvas pixels
    draw({ at, lo, hi, up, t, flip, sway }) { L.forEach(({ cv, gl, at: u }, i) => { gl.uniform2f(u.size, cv.width, cv.height); gl.uniform4f(u.at, at[0], at[1], at[2], at[2] * im.height / im.width); gl.uniform3fv(u.lo, lo); gl.uniform3fv(u.hi, hi); gl.uniform1f(u.up, up); gl.uniform1f(u.t, t); gl.uniform1f(u.front, i); gl.uniform1f(u.flip, flip); gl.uniform1f(u.sway, sway); gl.drawArrays(gl.TRIANGLES, 0, 3); }); }
  };
}
export { rgb };
