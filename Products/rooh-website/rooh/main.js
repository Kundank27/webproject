(()=>{
const C=window.ROOH,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches,AR='<svg><use href="#ar"/></svg>';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),by=id=>C.perfumes.find(p=>p.id===id);
// ---------- content
$('#collection').innerHTML=C.perfumes.map(p=>`<article class="card"><canvas data-p="${p.id}" aria-hidden="true"></canvas><h3>${esc(p.name)}</h3><p>${p.tags.map(esc).join(' &bull; ')}</p><button type="button" data-d="${p.id}" aria-label="Discover ${esc(p.name)}">Discover ${AR}</button></article>`).join('');
$$('[data-s]').forEach(a=>{const u=C.social[a.dataset.s];u?a.href=u:a.remove()});
// ---------- scenes. sm = smoke plumes [x, base y, height, tilt, strength, flip]
const P={
 hero:{N:61,seq:'hero',hi:'hero',ia:2880/1178,fx:.5,fy:.5,tint:[1,.70,.47],haze:.62,lamp:[.784,.80],lampR:.09,mask:[.5,.55,.068,.40],pet:9,dust:26,
  sm:[[.70,.98,1.15,.50,1.05,1],[.90,1.12,1.35,-.06,1.35,0],[.60,.72,.62,.75,.70,0],[.05,1.10,.95,.10,.75,1],[.985,1.05,1.0,.12,.85,1]]},
 oud:{N:19,seq:'c0',hi:'c0',tint:[1,.80,.62],haze:.35,sm:[[.12,.80,.85,.15,1.1,0],[.80,.72,.75,-.12,.8,1],[.55,.72,.6,.2,.35,0]],bot:[.035,.02,.012],dust:16},
 gulab:{N:19,seq:'c1',hi:'c1',tint:[1,.34,.46],haze:.7,sm:[[.82,.80,.85,-.1,1.0,1],[.14,.70,.75,.15,.75,0]],bot:[.10,.006,.018],pet:3,dust:10},
 kesar:{N:19,seq:'c2',hi:'c2',tint:[1,.74,.36],haze:.7,sm:[[.80,.80,.85,.05,1.0,0],[.12,.74,.8,.1,.8,1]],bot:[.10,.040,.010],dust:18},
 mitti:{N:19,seq:'c3',hi:'c3',tint:[.62,.95,.95],haze:.6,sm:[[.80,.78,.8,-.1,.9,1],[.36,.70,.65,.2,.5,0]],bot:[.010,.030,.030],rain:46},
 ing:{N:19,seq:'ing',hi:'ing',ia:1960/1064,fy:.62,tint:[1,.82,.70],haze:.3,sm:[[.52,.52,.62,-.12,.8,0],[.66,.50,.55,.2,.55,1]],dust:10},
 box:{N:19,seq:'box',hi:'box',ia:2.1,fy:.5,tint:[1,.80,.66],haze:.35,sm:[[.80,.62,.75,.1,.65,1],[.08,.80,.8,.15,.45,0]],pet:2,dust:6}};
for(const k of['oud','gulab','kesar','mitti']){P[k].ia=1.05;P[k].card=1;P[k].mask=[.5,.40,.15,.40]}
const FS=`precision highp float;varying vec2 v;uniform sampler2D a,h,s;uniform float hk,t,lit,haze,card,seed;uniform vec2 res;uniform vec4 uv0,lamp,mk;uniform vec3 tint,bot;uniform vec4 S0[5];uniform vec2 S1[5];uniform vec2 pt;
float h1(vec2 p){p=fract(p*vec2(234.3,435.3));p+=dot(p,p+34.2);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float r=0.,k=.5;for(int i=0;i<4;i++){r+=k*n(p);p=p*2.03+7.3;k*=.5;}return r;}
void main(){float asp=res.x/res.y;vec2 q=v;float fl=.5+.5*n(vec2(t*5.,seed));
 vec2 iv=q;if(card>.5)iv.y=q.y/card;vec2 u=uv0.xy+iv*uv0.zw;vec3 c=mix(texture2D(a,clamp(u,.002,.998)).rgb,texture2D(h,clamp(u,.002,.998)).rgb,hk);
 vec2 md=(u-mk.xy)/mk.zw;float keep=1.-smoothstep(.55,1.,length(md));
 // light breathes in the glass and on the gold; follows the pointer a little
 float lum=dot(c,vec3(.3,.6,.1));c*=1.+keep*(.10*fl+.05)*smoothstep(.15,.7,lum)+.22*exp(-dot((q-pt)*vec2(asp,1.),(q-pt)*vec2(asp,1.))*14.)*smoothstep(.25,.9,lum);
 if(lamp.z>0.){vec2 d=(u-lamp.xy)*vec2(1.7778,1.);c+=vec3(1.,.50,.16)*exp(-dot(d,d)/(lamp.z*lamp.z))*(.10+.30*(fl-.5));}
 float sm=0.;for(int i=0;i<5;i++){vec4 p=S0[i];vec2 k=S1[i];if(k.x<=0.)continue;vec2 d=(q-p.xy)*vec2(asp,1.);float ca=cos(p.w),sa=sin(p.w);d=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/p.z;d.x+=.09*sin(d.y*4.+t*.3+p.x*20.)*(-d.y);d.x/=1.55;vec2 w=vec2(k.y>.5?.5-d.x:.5+d.x,1.+d.y);
  if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float e=smoothstep(0.,.10,w.x)*smoothstep(1.,.90,w.x)*smoothstep(0.,.22,w.y)*smoothstep(1.,.86,w.y);float bl=.012+.05*smoothstep(.45,1.,w.y);float wob=(fb(vec2(d.x*3.+p.x*9.,d.y*3.-t*.12))-.47);vec2 w1=w+vec2(wob*.16,wob*.05);
   float x=texture2D(s,w1).r*.5+(texture2D(s,w1+vec2(bl,.012)).r+texture2D(s,w1-vec2(bl,.012)).r+texture2D(s,w1+vec2(bl*2.2,-.02)).r+texture2D(s,w1-vec2(bl*2.2,.02)).r)*.2;
   vec2 w2=vec2(1.08-w1.x*1.10,w1.y*.82+.12);x+=texture2D(s,w2+vec2(wob*.10,0.)).r*.55;x=max(0.,x-.03);sm+=x*e*k.x;}}
 float hz=fb(vec2(q.x*asp*1.5-t*.035,q.y*2.4+t*.05)+fb(q*3.+t*.03)*.9+seed);hz=smoothstep(.40,.85,hz)*haze*(card>.5?.55:smoothstep(.25,1.,q.y)*.5+.10);
 float k=1.-keep*.86;sm=(1.-exp(-sm*1.15))*.80;vec3 g=tint*(sm+hz*.42)*k;c=c+g*(1.-min(c,1.)*.75);
 if(card>.5)c=mix(c,bot,smoothstep(card-.27,card,q.y)*mix(1.,.9,step(.85,card)));
 // lights come up from the bottle outwards
 float L=smoothstep(0.,1.,lit*2.3-length((u-mk.xy)*vec2(1.5,1.))*1.5);c*=L;
 c+=(h1(q*res+fract(t)*61.)-.5)*.014;gl_FragColor=vec4(c,1.);}`;
let gl,cv,U={},T=[],ok=false;const vid=document.createElement('video');
const initGL=()=>{cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');const mk=(w,x)=>{const o=gl.createShader(w);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},g=gl.createProgram();
 gl.attachShader(g,mk(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));gl.attachShader(g,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(g));gl.useProgram(g);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(g,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 'a h s hk t lit haze card seed res uv0 lamp mk tint bot S0 S1 pt'.split(' ').forEach(k=>U[k]=gl.getUniformLocation(g,k));gl.uniform1i(U.a,0);gl.uniform1i(U.h,1);gl.uniform1i(U.s,2);T[2]=tx();ok=true};
const tx=()=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));return o};
const up=(o,src)=>{gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)};
// ---------- one panel per canvas
const lite=innerWidth<860,petal=new Image;petal.src='img/petals.webp';const R=(a,b)=>a+Math.random()*(b-a);
const panels=$$('canvas[data-p]').map((el,i)=>{const c=P[el.dataset.p],p={el,c,g:el.getContext('2d',{alpha:false}),i,vis:false,o:-.9,to:0,lit:0,hk:0,fr:[],hi:null,want:-1,W:0,H:0,px:.5,py:.4,tx:.5,ty:.4,idle:9,mid:(c.N-1)/2};
 p.parts=[...Array(lite?Math.ceil((c.pet||0)*.6):c.pet||0)].map((_,k)=>({k:0,x:R(.42,1.02),y:R(-.1,1.1),z:R(.45,1.25),f:R(0,24),w:R(5,11)*(k%2?1:-1),s:R(.030,.060),d:R(0,6)})).concat([...Array(c.dust||0)].map(()=>({k:1,x:R(0,1),y:R(0,1),z:R(.3,1),s:R(.01,.03),d:R(0,6)})),[...Array(c.rain||0)].map(()=>({k:2,x:R(0,1.1),y:R(0,1),z:R(.4,1),s:R(1.1,1.9)})));return p});
const img=u=>new Promise((y,n)=>{const m=new Image;m.onload=()=>(m.decode?m.decode():Promise.resolve()).then(()=>y(m),()=>y(m));m.onerror=()=>n(Error(u));m.src=u});
const load=async(p,first)=>{if(p.ld)return;p.ld=1;const c=p.c;p.tex=ok?tx():0;p.th=ok?tx():0;try{p.hi=await img(`img/${c.hi}.webp`);ok&&up(p.th,p.hi)}catch(e){}p.ready=1;first&&first();if(!ok||still)return;const st=lite?2:1,q=[];for(let i=0;i<c.N;i+=st)q.push(i);q.sort((a,b)=>Math.abs(a-p.mid)-Math.abs(b-p.mid));let k=0;await Promise.all([1,2,3,4].map(async()=>{while(k<q.length){const i=q[k++];try{p.fr[i]=await img(`img/f/${c.seq}-${String(i).padStart(2,'0')}.webp`)}catch(e){}}}))};
const near=(p,i)=>{for(let d=0;d<p.c.N;d++){if(p.fr[i-d])return i-d;if(p.fr[i+d])return i+d}return -1};
const size=p=>{const r=p.el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,lite?2:1.6);w=Math.max(2,r.width*d|0),h=Math.max(2,r.height*d|0);if(w!==p.W)p.W=p.el.width=w;if(h!==p.H)p.H=p.el.height=h};
const cf=()=>innerWidth<=860?.74:.90,crop=p=>{const c=p.c,pa=p.W/(p.H*(c.card?cf():1));let w=1,h=1;if(pa>c.ia)h=c.ia/pa;else w=pa/c.ia;const z=1.008+.03*Math.abs(p.o)*(c.N>50?1:.4);w/=z;h/=z;const fx=c.fx??.5,fy=c.fy??.30;return[clamp(fx-w/2,0,1-w),clamp((1-h)*fy,0,1-h),w,h]};
const draw=(p,t,dt)=>{const c=p.c,g=p.g;if(!p.ready)return;const v=crop(p);
 if(!ok){g.drawImage(p.hi,v[0]*p.hi.width,v[1]*p.hi.height,v[2]*p.hi.width,v[3]*p.hi.height,0,0,p.W,p.H);return}
 p.idle+=dt;p.lit=still?1:Math.min(1.3,p.lit+dt/1.5);let goal=p.idle>2.2?0:p.to;if(touch&&p.idle>1){const r=p.el.getBoundingClientRect();goal=clamp((r.top+r.height/2-innerHeight/2)/innerHeight*1.5+(p.i?0:.12),-1,1)*-1;p.idle=2}p.o+=(goal-p.o)*(1-Math.exp(-dt*(p.idle>2.2?1.5:4.5)));p.px+=(p.tx-p.px)*.08;p.py+=(p.ty-p.py)*.08;
 const i=clamp(Math.round((p.o+1)/2*(c.N-1)),0,c.N-1),j=near(p,i),calm=j<0||Math.abs(p.o)<.5/(p.mid);p.hk=clamp(p.hk+(calm&&p.hi?dt*4:-dt*6));if(j<0)p.hk=1;
 if(j>=0&&p.want!==j){p.want=j;gl.activeTexture(gl.TEXTURE0);up(p.tex,p.fr[j])}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,p.th);
 gl.viewport(0,cv.height-p.H,p.W,p.H);gl.uniform1f(U.hk,p.hk);gl.uniform1f(U.t,t);gl.uniform1f(U.lit,p.lit);gl.uniform1f(U.haze,c.haze||0);gl.uniform1f(U.card,c.card?cf():0);gl.uniform1f(U.seed,p.i*3.7);gl.uniform2f(U.res,p.W,p.H);gl.uniform4fv(U.uv0,v);gl.uniform4f(U.lamp,...(c.lamp||[0,0]),c.lampR||0,0);gl.uniform4fv(U.mk,c.mask||[.5,.5,.001,.001]);gl.uniform3fv(U.tint,c.tint);gl.uniform3fv(U.bot,c.bot||[0,0,0]);gl.uniform2f(U.pt,p.px,p.py);
 const A=new Float32Array(20),B=new Float32Array(10);c.sm.forEach((s,k)=>{A.set([s[0]+p.o*.03,s[1],s[2],s[3]],k*4);B.set([s[4],s[5]],k*2)});gl.uniform4fv(U.S0,A);gl.uniform2fv(U.S1,B);gl.drawArrays(gl.TRIANGLES,0,3);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(cv,0,0,p.W,p.H,0,0,p.W,p.H);
 // petals, gold dust, rain
 const m=Math.min(p.W,p.H*1.6);for(const q of p.parts){if(q.k===0){if(!petal.naturalWidth)continue;q.y+=q.s*dt*(1.1+q.z);q.x-=dt*.012*q.z;q.f+=q.w*dt;if(q.y>1.15){q.y=-.12;q.x=R(.42,1.02)}const e=m*.092*q.z,f=((q.f%24)+24)%24|0;g.globalAlpha=clamp(p.lit)*(q.z>1.05?.86:1);g.drawImage(petal,f*180,(q.w>0?0:1)*180,180,180,(q.x+.02*Math.sin(t*.8+q.d)+p.o*-.05*q.z)*p.W-e/2,q.y*p.H-e/2,e,e)}
  else if(q.k===1){q.y-=q.s*dt;if(q.y<-.02)q.y=1.02;g.globalCompositeOperation='lighter';g.globalAlpha=clamp(p.lit)*(.25+.55*Math.abs(Math.sin(t*.9+q.d)))*q.z;g.fillStyle='#ffbe6a';const e=m*.0022*q.z+.4;g.beginPath();g.arc((q.x+.02*Math.sin(t*.4+q.d))*p.W,q.y*p.H,e,0,7);g.fill();g.globalCompositeOperation='source-over'}
  else{q.y+=q.s*dt;if(q.y>1){q.y=-.08;q.x=R(0,1.1)}g.globalAlpha=.10+.22*q.z;g.strokeStyle='#c9fff8';g.lineWidth=Math.max(1,p.W*.0022*q.z);g.beginPath();g.moveTo(q.x*p.W,q.y*p.H);g.lineTo((q.x-.008)*p.W,(q.y+.05*q.z)*p.H);g.stroke()}}
 g.globalAlpha=1};
// ---------- pointer turns the bottle
panels.forEach(p=>{const host=p.c===P.hero?$('#home'):p.el.closest('.card')||p.el.parentElement;host.addEventListener('pointermove',e=>{const r=p.el.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);p.to=(x*2-1)*(p.c.N>50?1:.9);p.tx=x;p.ty=y;p.idle=0},{passive:true});host.addEventListener('pointerleave',()=>p.idle=9)});
const io=new IntersectionObserver(es=>es.forEach(e=>{const p=panels.find(q=>q.el===e.target);p.vis=e.isIntersecting;if(p.vis){load(p);if(!p.seen){p.seen=1;p.o=-.85}}}),{rootMargin:'160px'});
let last=0,time=0,slow=0,cnt=0;const loop=now=>{const raw=Math.max(0,now-last),dt=Math.min(.05,raw/1000);last=now;if(!window.__hold)step(dt);if(raw<300){slow+=raw;if(++cnt===90){if(slow/cnt>40&&!window.__lo){window.__lo=1;panels.forEach(p=>{p.W=p.el.width=p.W*.66|0;p.H=p.el.height=p.H*.66|0})}slow=cnt=0}}requestAnimationFrame(loop)};
const step=dt=>{time+=dt;if(ok&&vid.readyState>1){gl.activeTexture(gl.TEXTURE2);if(vid._t!==vid.currentTime){vid._t=vid.currentTime;up(T[2],vid)}else gl.bindTexture(gl.TEXTURE_2D,T[2])}const v=panels.filter(p=>p.vis);if(ok&&v.length){const w=Math.max(...v.map(p=>p.W)),h=Math.max(...v.map(p=>p.H));if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}}v.forEach(p=>draw(p,time,dt))};
addEventListener('resize',()=>panels.forEach(size));
window.__rooh={panels,step,vid};
// ---------- dialogs
const dg=$('#dg'),db=$('#db'),open=h=>{db.innerHTML=h;if(!dg.open)dg.showModal();dg.scrollTop=0};$('#dg .x').onclick=()=>dg.close();dg.onclick=e=>{if(e.target===dg)dg.close()};
const bag={};let n=0;const add=(k,name)=>{(bag[k]=bag[k]||{name,q:0}).q++;count()},count=()=>{n=Object.values(bag).reduce((a,b)=>a+b.q,0);$('#bn').hidden=!n;$('#bn').textContent=n;$('#bb').setAttribute('aria-label',`Open bag, ${n} items`)};
const pic=id=>`img/${P[id].hi}.webp`,SET='The ROOH Discovery Set';
const product=(id,lead)=>{const p=by(id);open(`<div class="pd"><img src="${pic(id)}" alt="${esc(p.name)} bottle"><div>${lead?`<p>${lead}</p>`:''}<h2>${esc(p.name)}</h2><p>${esc(p.text)}</p><dl>${p.notes.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${p.price?`<p>${esc(p.price)}</p>`:''}<button class="pill" type="button" data-add="${id}">Add to bag ${AR}</button></div></div>`)};
const showBag=()=>{const L=Object.entries(bag).filter(x=>x[1].q>0);if(!L.length)return open(`<div class="bx"><h2>Your bag is empty</h2><p>Pick a fragrance and it will wait for you here.</p><button class="pill" type="button" data-go="#collection">See the collection ${AR}</button></div>`);const msg='Hello ROOH, I would like to order:\n'+L.map(([,b])=>`${b.q} x ${b.name}`).join('\n');
 open(`<div class="bx"><h2>Your bag</h2>${L.map(([k,b])=>`<div class="rw"><img src="${k==='set'?'img/box.webp':pic(k)}" alt=""><span><b>${esc(b.name)}</b></span><div class="qt"><button type="button" data-q="${k}" data-n="-1" aria-label="One less ${esc(b.name)}">&minus;</button>${b.q}<button type="button" data-q="${k}" data-n="1" aria-label="One more ${esc(b.name)}">+</button></div></div>`).join('')}<a class="pill" target="_blank" rel="noopener" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}">Order on WhatsApp ${AR}</a></div>`)};
const search=()=>{open(`<div class="bx"><h2>Find a fragrance</h2><input id="q" type="search" placeholder="Rose, oud, rain..." aria-label="Search fragrances"><div id="qr"></div></div>`);const f=()=>{const q=$('#q').value.trim().toLowerCase(),L=C.perfumes.filter(p=>!q||JSON.stringify([p.name,p.tags,p.text,p.notes]).toLowerCase().includes(q));$('#qr').innerHTML=L.map(p=>`<button class="rw" type="button" data-d="${p.id}"><img src="${pic(p.id)}" alt=""><span><b>${esc(p.name)}</b>${p.tags.map(esc).join(', ')}</span></button>`).join('')||'<p>Nothing matches that. Try rose, oud, saffron or rain.</p>'};$('#q').oninput=f;f();$('#q').focus()};
const Q=[['How do you want to feel?',[['Calm',{mitti:3,kesar:1}],['Energetic',{kesar:3,mitti:1}],['Romantic',{gulab:3,oud:1}],['Powerful',{oud:3,kesar:1}]]],['When will you wear it?',[['Morning',{mitti:2,gulab:1}],['Office',{mitti:1,kesar:2}],['Evening',{gulab:2,oud:1}],['Wedding night',{oud:2,gulab:1}]]],['Which smell stops you?',[['First rain',{mitti:3}],['A garland of roses',{gulab:3}],['Warm kheer with saffron',{kesar:3}],['Wood smoke',{oud:3}]]]];
let sc={},qi=0;const quiz=()=>{const q=Q[qi];open(`<div class="bx"><h2>${q[0]}</h2><p>Question ${qi+1} of ${Q.length}</p><div class="op">${q[1].map((o,i)=>`<button type="button" data-o="${i}">${o[0]}</button>`).join('')}</div></div>`)};
$('#qz').onclick=()=>{sc={};qi=0;quiz()};$('#set').onclick=()=>{add('set',SET);showBag()};$('#bb').onclick=showBag;$('#bs').onclick=search;$$('.moods button').forEach(b=>b.onclick=()=>product(b.dataset.m,`For a ${b.textContent.trim().toLowerCase()} mood`));
$('#craft').onclick=()=>open(`<div class="pd"><img src="img/ing.webp" alt="Rose, oud, saffron and jasmine"><div><h2>Our craft</h2><p>Attar is perfume without alcohol. Petals, wood and spice are steamed slowly, and the vapour is caught in sandalwood oil.</p><dl><dt>Pick</dt><dd>Flowers before sunrise</dd><dt>Distil</dt><dd>In copper, on a low fire</dd><dt>Rest</dt><dd>Until the oil settles</dd></dl></div></div>`);
const INFO={Privacy:'This demo site stores nothing. Your bag is cleared when you close the page.',Terms:'Sample website for ROOH Attar House. Add the real shop terms here before going live.',Contact:'ROOH Attar House, Jaipur. Add the shop address, phone and hours here.'};$$('[data-i]').forEach(b=>b.onclick=()=>open(`<div class="bx"><h2>${b.dataset.i}</h2><p>${INFO[b.dataset.i]}</p></div>`));
document.addEventListener('click',e=>{const t=e.target.closest('[data-d],[data-add],[data-q],[data-o],[data-go]');if(!t)return;const d=t.dataset;if(d.d)product(d.d);else if(d.add){add(d.add,by(d.add).name);showBag()}else if(d.q){bag[d.q].q+=+d.n;if(bag[d.q].q<1)delete bag[d.q];count();showBag()}else if(d.o){const w=Q[qi][1][d.o][1];for(const k in w)sc[k]=(sc[k]||0)+w[k];if(++qi<Q.length)quiz();else product(Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0],'Your match is')}else if(d.go){dg.close();$(d.go).scrollIntoView()}});
// ---------- reviews, menu
let ri=0;const bq=$('blockquote'),rev=k=>{ri=(ri+k+C.reviews.length)%C.reviews.length;const r=C.reviews[ri];bq.innerHTML=`“${esc(r.text)}”<span class="st" aria-hidden="true">★★★★★</span><cite>— ${esc(r.by)}</cite>${C.sampleReviews?'<small>Sample review</small>':''}`};rev(0);$('#rp').onclick=()=>rev(-1);$('#rx').onclick=()=>rev(1);
$('#bm').onclick=()=>$('#bm').setAttribute('aria-expanded',root.classList.toggle('open'));$$('#menu a').forEach(a=>a.onclick=()=>{root.classList.remove('open');$$('#menu a').forEach(b=>b.classList.toggle('on',b===a))});
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{threshold:.15});$$('.tx,.moods,#reviews,.card h3,.card p').forEach(e=>{e.classList.add('rv');ro.observe(e)});
// ---------- start
(async()=>{try{initGL()}catch(e){console.warn(e);ok=false}panels.forEach(size);vid.muted=vid.loop=vid.playsInline=true;vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.preload='auto';vid.src='img/smoke.mp4';vid.playbackRate=.7;const play=()=>vid.play().catch(()=>{});if(!still)play();addEventListener('pointerdown',play,{once:true});document.addEventListener('visibilitychange',()=>document.hidden?vid.pause():play());
 let p=8;const v=$('#veil'),tk=setInterval(()=>v.style.setProperty('--p',(p+=(92-p)*.08)+'%'),90);const go=()=>{clearInterval(tk);v.style.setProperty('--p','100%');setTimeout(()=>v.classList.add('off'),180);last=performance.now();requestAnimationFrame(loop);panels.forEach(q=>io.observe(q.el))};
 const h=panels[0];h.vis=true;h.seen=1;let done=false;const once=()=>{if(!done){done=true;go()}};load(h,once);setTimeout(once,9000)})();
})();
