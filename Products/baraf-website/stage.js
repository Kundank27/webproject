/* BARAF stage: one WebGL canvas. Every picture is on the graphics card before the page opens, so scrolling never waits. */
window.Stage=async function(cv,{lite,onProgress,words}){
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
const COMMON=`float h1(float p){return fract(sin(p*127.1+3.7)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(234.3,435.3));p+=dot(p,p+34.2);return fract(p.x*p.y);}
float vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
uniform float t,asp,tr;
// the melt: next colour runs down the screen like thick cream. >0 inside
float run(float x,float w,float sd,float amt){float c=x/w,i=floor(c),r=0.;for(float k=-1.;k<=1.;k++){float j=i+k,cx=j+.5+(h1(j+sd)-.5)*.34,hw=.30+.16*h1(j+sd+9.),L=amt*(.12+.95*h1(j*1.7+sd));float d=(c-cx)/hw;d*=d;r+=L*exp(-d*d*.55);}return r;}
float melt(vec2 s){if(tr<=0.)return -1.;if(tr>=1.)return 1.;float x=s.x*asp;float bell=sin(min(1.,tr*1.05)*3.14159);float p=tr*1.75-.62;float y=p+.05*sin(x*2.1+.6)+.035*sin(x*4.7+t*.5);float a=run(x,.30,3.,.50*bell),b=run(x+.13,.13,17.,.30*bell);float m=a+b*.55;return y+m-s.y;}
`;
const VS=`#version 300 es
in vec2 p;out vec2 s;out vec2 v;uniform vec4 q;uniform float rot,sasp;void main(){v=p;vec2 c=(p-.5)*q.zw;c.x*=sasp;float a=cos(rot),b=sin(rot);c=vec2(c.x*a-c.y*b,c.x*b+c.y*a);c.x/=sasp;s=q.xy+c;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`;
const mkP=fs=>{const mk=(k,x)=>{const o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},g=gl.createProgram();gl.attachShader(g,mk(gl.VERTEX_SHADER,VS));gl.attachShader(g,mk(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 s;in vec2 v;out vec4 o_;'+fs));gl.bindAttribLocation(g,0,'p');gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(g));const u={};for(let i=0,c=gl.getProgramParameter(g,gl.ACTIVE_UNIFORMS);i<c;i++){const a=gl.getActiveUniform(g,i);u[a.name]=gl.getUniformLocation(g,a.name)}return{g,u}};
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const FRAME=`uniform sampler2D a,fl;uniform vec4 g;uniform vec2 px;uniform float f,bias;// g: cols, rows, frame, next
vec2 cell(vec2 u,float k){return (vec2(mod(k,g.x),floor(k/g.x))+clamp(u,.004,.996))/g.xy;}
vec4 fr(vec2 u){vec4 F=texture(fl,cell(clamp(u,.01,.99),g.z));vec2 d=(F.rg-.50196)*1.008*px;vec4 A=texture(a,cell(u-d*f,g.z),bias),B=texture(a,cell(u+d*(1.-f),g.w),bias);return mix(A,B,f);}`;
const P={
 bg:mkP(COMMON+`uniform vec3 a1,a2,b1,b2;uniform vec2 c;uniform float lift;
 vec3 wall(vec3 x,vec3 y){float d=length((s-c)*vec2(asp,1.));vec3 k=mix(x,y,smoothstep(.02,1.,d*.92+s.y*.26));k+=x*.20*exp(-d*d*6.);float w=n2(s*vec2(asp,1.)*1.6+vec2(t*.05,-t*.04))-.5;k*=1.+w*.08;vec2 e=vec2((s.x-.5)*asp,s.y+.55);float an=atan(e.x,e.y);float ry=n2(vec2(an*13.+t*.05,t*.07))*.65+n2(vec2(an*31.-t*.04,3.))*.35;k+=x*(ry-.42)*.34*(1.-smoothstep(.05,.95,s.y));k*=mix(1.,.62,smoothstep(.50,1.30,d));return k/max(1.,max(k.r,max(k.g,k.b)));}
 void main(){float m=melt(s);vec3 A=wall(a1,a2),B=wall(b1,b2);vec3 k;
  if(m<=-1.)k=A;else if(m>=1.)k=B;else{float e=.0015;float mx=melt(s+vec2(e,0.))-melt(s-vec2(e,0.));vec2 gr=vec2(clamp(mx/(2.*e*asp),-9.,9.),-1.);float d=m/length(gr);float in_=smoothstep(-.0016,.0016,d);
   float sh=exp(-max(0.,-d-.004)*22.)*.30*step(d,0.);A*=1.-sh;
   float r=clamp(d/.052,0.,1.);float hgt=sqrt(1.-(1.-r)*(1.-r));vec3 N=normalize(vec3(-gr/length(gr)*(1.-r)*1.15,.35+hgt));vec3 L=normalize(vec3(-.45,-.65,.62));float df=dot(N,L);float sp=pow(max(0.,dot(reflect(-L,N),vec3(0,0,1))),26.);float rim=pow(1.-hgt,2.);
   vec3 q=B*(1.+(df-.60)*.42)+vec3(1.)*sp*.85+B*rim*-.22;B=mix(q,B,smoothstep(.75,1.,r));k=mix(A,B,in_);}
  k+=(h2(s*913.+fract(t))-.5)*.012;o_=vec4(k*lift,1.);}`),
 word:mkP(COMMON+`uniform sampler2D a;uniform vec3 c;uniform vec3 dk;uniform float o,side,drip,sh;void main(){float x=v.x*9.;float col=.35+.65*vn(x*2.3+side*7.);float d=drip*(.25+col*col);vec2 u=v;float y0=.50;if(v.y>y0){float g=1.+d*1.05;u.y=y0+(v.y-y0)/mix(1.,g,smoothstep(0.,.10,v.y-y0));}float al=sh>.5?textureLod(a,u,4.2).r:texture(a,u).r;float m=melt(s);float w=smoothstep(-.0016,.0016,m);al*=(side>.5?w:1.-w)*o;float hi=textureLod(a,u+vec2(.004,.014),2.6).r-textureLod(a,u-vec2(.004,.014),2.6).r;vec3 q=mix(c,dk,.30*smoothstep(.24,.80,v.y));q=mix(q,vec3(1.),clamp(hi,0.,1.)*.62);q=mix(q,dk*.8,clamp(-hi,0.,1.)*.62);if(sh>.5)q=c;o_=vec4(q*al,al);}`),
 spr:mkP(FRAME+`uniform vec4 tint;uniform float o,dk;uniform vec3 amb;void main(){vec4 x=fr(v);float l=x.g/max(x.a,.01);vec3 c=mix(x.rgb,mix(tint.rgb*.72,vec3(1.),smoothstep(.45,1.,l))*x.a,tint.a);c=mix(c,c*amb*1.15,.22);{float A_=max(x.a,.01);vec3 z=clamp(c/A_,0.,1.);z=mix(z,z*z*(3.-2.*z),.42);float L=dot(z,vec3(.3,.59,.11));z=clamp(mix(vec3(L),z,1.16),0.,1.);c=z*x.a;}o_=vec4(c*dk,x.a)*o;}`),
 // liquid: light, thickness and "in front of the bar" side by side
 liq:mkP(`uniform sampler2D a,b,fl;uniform vec4 g;uniform float f,o,front,cut;uniform vec3 d0,d1,d2;
 vec3 one(sampler2D k,vec2 u){u=clamp(u,.003,.997);return vec3(texture(k,vec2(u.x/3.,u.y)).r,texture(k,vec2((1.+u.x)/3.,u.y)).r,texture(k,vec2((2.+u.x)/3.,u.y)).r);}
 void main(){vec2 u=v;vec2 F=(texture(fl,(vec2(mod(g.z,g.x),floor(g.z/g.x))+clamp(u,.01,.99))/g.xy).rg-.50196)*1.008*vec2(48./1000.,48./860.);vec3 q=mix(one(a,u-F*f),one(b,u+F*(1.-f)),f);float l=smoothstep(.30,.86,q.x);vec3 c=l<.55?mix(d0,d1,l/.55):mix(d1,d2,(l-.55)/.45);c+=vec3(1.)*smoothstep(.86,1.,q.x)*.35;float al=q.y*(front>.5?smoothstep(.35,.65,q.z):1.)*o*(1.-smoothstep(cut-.06,cut,v.y));o_=vec4(c*al,al);}`),
 // cold air over everything: mist at the foot, slow ice dust, dark corners
 air:mkP(COMMON+`uniform vec3 c;void main(){vec2 P=(s-.5)*vec2(asp,1.);float f=n2(vec2(P.x*2.2-t*.10,s.y*5.+t*.05))*.6+n2(vec2(P.x*5.+t*.13,s.y*9.-t*.08))*.4;float m=smoothstep(.80,1.02,s.y)*smoothstep(.22,.75,f)*exp(-P.x*P.x*3.2)*.50;float k=0.;for(float i=0.;i<2.;i++){vec2 g=P*(9.+i*7.)+vec2(sin(t*.2+i)*.5,-t*(.10+i*.07));vec2 q=floor(g),r=fract(g)-.5;float h=h2(q+i*31.);vec2 off=(vec2(h2(q+3.),h2(q+7.))-.5)*.7;float e=length(r-off);k+=step(.80,h)*(.5+.5*sin(t*(1.+h*2.)+h*40.))*(exp(-e*e*900.)+.22*exp(-e*e*90.));}float vg=smoothstep(.55,1.25,length(P*vec2(.86,1.15)))*.34;vg=1.-(1.-vg)*(1.-.50*smoothstep(.66,.95,s.y)*(1.-smoothstep(.7,1.,asp)));vec3 a_=mix(c,vec3(1.),.65);float w=clamp(m+k*.75,0.,1.);o_=vec4(a_*w,1.-(1.-w)*(1.-vg));}`),
 soft:mkP(`uniform vec3 c;uniform float o;void main(){vec2 d=v*2.-1.;float r=dot(d,d);float k=exp(-r*3.6)*(1.-smoothstep(.6,1.,r))*o;o_=vec4(c*k,k);}`)};
const tex=(src,{r=0,mip=0,pm=0}={})=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pm);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);r?gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return o};
const img=u=>new Promise((y,n)=>{const m=new Image;m.onload=()=>(m.decode?m.decode():Promise.resolve()).then(()=>y(m),()=>y(m));m.onerror=()=>n(Error(u));m.src=u});
const D=lite?'img/m/':'img/',T={bar:[],flb:[],s:[],f:{},ff:{}},jobs=[];const FN=['straw','strawh','mango','hedge','cube','pista','kernel','saf','jam','jamh','mint','choc','almond','blob'];
for(let i=0;i<5;i++)jobs.push(async()=>{T.bar[i]=tex(await img(`${D}bar${i}.webp`),{pm:1,mip:1})},async()=>{T.flb[i]=tex(await img(`img/flb${i}.webp`))});
for(let i=0;i<28;i++)jobs.push(async()=>{T.s[i]=tex(await img(`${D}s${String(i).padStart(2,'0')}.webp`),{r:1})});jobs.push(async()=>{T.fls=tex(await img('img/fls.webp'))});
for(const n of FN)jobs.push(async()=>{T.f[n]=tex(await img(`${D}f-${n}.webp`),{pm:1,mip:1})},async()=>{T.ff[n]=tex(await img(`img/ff-${n}.webp`))});
let done=0,k=0;await Promise.all([0,1,2,3,4,5].map(async()=>{while(k<jobs.length){const j=jobs[k++];await j();onProgress(++done/jobs.length)}}));
try{await document.fonts.load('100px Bagel','BARAF')}catch(e){}
T.w=words.map(w=>{const c=document.createElement('canvas');c.width=lite?1024:2048;c.height=c.width*.36|0;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';x.font='200px Bagel,Impact,sans-serif';const m=x.measureText(w).width,f=Math.min(200*c.width*.97/m,c.height*.86);x.font=f+'px Bagel,Impact,sans-serif';const wd=m*f/200;x.fillText(w,c.width/2,c.height*.66);return{t:tex(c,{r:1,mip:1}),w:wd/c.width}});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let W=0,H=0,A=1,cur,time=0,q=lite?1.6:1.5;const size=()=>{const d=Math.min(devicePixelRatio||1,q),w=cv.clientWidth*d|0,h=cv.clientHeight*d|0;if(w===W&&h===H||!w)return;W=cv.width=w;H=cv.height=h;A=W/H;gl.viewport(0,0,W,H)};size();
const use=p=>{cur=p;gl.useProgram(p.g);const u=p.u;gl.uniform1f(u.sasp,A);u.t&&gl.uniform1f(u.t,time);u.asp&&gl.uniform1f(u.asp,A);u.tr&&gl.uniform1f(u.tr,S.tr)},tx=(n,x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(cur.u[n],i)},f1=(n,x)=>gl.uniform1f(cur.u[n],x),f2=(n,x,y)=>gl.uniform2f(cur.u[n],x,y),f3=(n,v)=>gl.uniform3fv(cur.u[n],v),f4=(n,a,b,c,d)=>gl.uniform4f(cur.u[n],a,b,c,d),quad=(x,y,w,h,r=0)=>{f4('q',x,y,w,h);f1('rot',r);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
let S={tr:0};
// unit = height of one 3D unit on screen (part of screen height). bar picture: 320x840 px at 896 px per 2.40 units
const BW=320/896*2.4,BH=840/896*2.4,BC=.45+(448-444)/896*2.4;
const bar=(k,ang,x,y,un,o=1,dk=1,amb=[1,1,1],roll=0)=>{let a=Math.max(0,Math.min(23.999,(ang+90)/7.5));const i=a|0;use(P.spr);tx('a',T.bar[k],0);tx('fl',T.flb[k],1);f4('g',5,5,i,Math.min(24,i+1));f1('f',a-i);f2('px',96/320,96/840);f1('bias',0);f4('tint',0,0,0,0);f1('o',o);f1('dk',dk);f3('amb',amb);quad(x,y-BC*un,BW*un/A,BH*un,roll)};
const fruit=(n,fr,x,y,sz,rot,o,bias,dk,amb,tint)=>{const N=n==='blob'?12:24;fr=((fr%N)+N)%N;const i=fr|0;use(P.spr);tx('a',T.f[n],0);tx('fl',T.ff[n],1);f4('g',6,N/6,i,(i+1)%N);f1('f',fr-i);f2('px',96/256,96/256);f1('bias',bias);f4('tint',...(tint||[0,0,0]),tint?1:0);f1('o',o);f1('dk',dk);f3('amb',amb);quad(x,y,sz/A,sz,rot)};
const liq=(fr,x,y,un,c,front,o=1,cut=2)=>{fr=Math.max(0,Math.min(26.999,fr));const i=fr|0;use(P.liq);tx('a',T.s[i],0);tx('b',T.s[i+1],1);tx('fl',T.fls,2);f4('g',7,4,i,0);f1('f',fr-i);f1('front',front);f1('o',o);f1('cut',cut);f3('d0',c[0]);f3('d1',c[1]);f3('d2',c[2]);const h=3.5*un;quad(x,y-.62*un,h*1000/860/A,h)};
const soft=(x,y,w,h,c,o)=>{use(P.soft);f3('c',c);f1('o',o);quad(x,y,w/A,h)};
return{size,get A(){return A},T,bar,fruit,liq,soft,lower(){q=Math.max(.75,q*.8);size()},
 begin(s,dt){S=s;time+=dt;use(P.bg);f3('a1',s.a.c1);f3('a2',s.a.c2);f3('b1',s.b.c1);f3('b2',s.b.c2);f2('c',s.cx,s.cy-.02);f1('lift',1);gl.disable(gl.BLEND);quad(.5,.5,1,1);gl.enable(gl.BLEND)},
 word(i,side,col,x,y,w,o,drip){if(o<.004)return;const t=T.w[i];use(P.word);tx('a',t.t,0);f3('c',col);f1('o',o);f1('side',side);f1('drip',drip);const ww=w/t.w,yy=y+ww*A*.36*.14;f1('sh',1);f3('c',S.a.c2.map((v,j)=>(side?S.b:S.a).c2[j]*.30));f1('o',o*.55);quad(x+.004,yy+.022,ww,ww*A*.36);f1('sh',0);f3('c',col);f3('dk',(side?S.b:S.a).c2);f1('o',o);quad(x,yy,ww,ww*A*.36)},
 air(c){use(P.air);f3('c',c);quad(.5,.5,1,1)}}};
