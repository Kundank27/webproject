(()=>{const C=window.SITE,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k,hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),TAU=Math.PI*2;
$$('[data-t]').forEach(e=>e.textContent=C[e.dataset.t]);$$('[data-v]').forEach(e=>e.textContent=C.visit[e.dataset.v]);
const wa=t=>`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;$('#wp').href=wa(`Hello ${C.brand}, I would like the cart at my event.\nDate: \nGuests: `);$('#map').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(C.visit.address);if(C.instagram){$('#ig').hidden=false;$('#ig').href=C.instagram}if(C.phone){$('#ph').hidden=false;$('#ph').href='tel:'+C.phone}
// ---------- the box
const F=C.flavours,box=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;const count=i=>box.filter(x=>x===i).length;
$('#pick').innerHTML=F.map((f,i)=>`<li><img src="img/one${f.bar}.webp" alt="" width="320" height="840"><span><b>${f.name}</b><small>${C.currency}${f.price}</small></span><span class="q"><button type="button" data-m="${i}" aria-label="One less ${f.name}">−</button><span id="c${i}">0</span><button type="button" data-p="${i}" aria-label="One more ${f.name}">+</button></span></li>`).join('');
$('#tray').innerHTML=Array(C.boxSize).fill('<button type="button"></button>').join('');
let seen=[];const paint=()=>{const n=C.boxSize,t=box.reduce((a,i)=>a+F[i].price,0),full=box.length>=n&&box.length%n===0,pay=full?Math.round(t*(1-C.boxDiscount/100)):t;const page=box.length?Math.floor((box.length-1)/n)*n:0;
 [...$('#tray').children].forEach((b,j)=>{const i=box[page+j],k=page+':'+j+':'+i;if(seen[j]!==k){seen[j]=k;b.innerHTML=i==null?`<img class="gh" src="img/one${F[j%F.length].bar}.webp" alt="">`:`<img src="img/one${F[i].bar}.webp" alt="${F[i].name}">`}b.setAttribute('aria-label',i==null?'Empty space':'Take out '+F[i].name);b.onclick=()=>{if(i!=null){box.splice(page+j,1);paint()}}});
 F.forEach((_,i)=>$('#c'+i).textContent=count(i));$('#n').textContent=box.length;const left=(n-box.length%n)%n;$('#msg').textContent=!box.length?'Your box is empty. Tap + to drop a bar in.':full?`Full box. ${C.boxDiscount}% off is already taken away.`:`${left} more for ${C.boxDiscount}% off.`;$('#tot').innerHTML=C.currency+pay+(full?`<s>${C.currency}${t}</s>`:'');
 $('#wa').href=wa(`Hello ${C.brand}, I would like to order:\n`+(F.map((f,i)=>count(i)?`${count(i)} x ${f.name}`:'').filter(Boolean).join('\n')||'(tell us what you like)')+`\nTotal: ${C.currency}${pay}`)};
const add=i=>{box.push(i);paint();const c=$('.cart');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')};
document.addEventListener('click',e=>{const p=e.target.closest('[data-p]'),m=e.target.closest('[data-m]'),g=e.target.closest('[data-go]');if(p)add(+p.dataset.p);if(m){const j=box.lastIndexOf(+m.dataset.m);if(j>-1){box.splice(j,1);paint()}}if(g){e.preventDefault();go(+g.dataset.go)}});$('#clr').onclick=()=>{box.length=0;paint()};
// one tap: fills the box, a different flavour each time round
let mixAt=0;$('#mix').onclick=()=>{const n=C.boxSize,k=box.length%n?n-box.length%n:n;for(let j=0;j<k;j++)setTimeout(()=>add(mixAt++%F.length),still?0:j*110)};paint();
// ---------- the film: one colour world per stop
const L=(a,b,c)=>[hx(a),hx(b),hx(c)];
const LOOK={0:{c1:'#ffb414',c2:'#d65500',w:'#fff1c2',t:'#fff8e4',k:'#8f3600',liq:L('#e07d00','#ffd15a','#fff3c4'),amb:[1,.93,.78]},
 2:{c1:'#86b84a',c2:'#1f6136',w:'#f4ffd8',t:'#fbffe9',k:'#24561f',liq:L('#6d9a2e','#cbe38c','#f8ffdf'),amb:[.92,1,.85]},
 3:{c1:'#8440cf',c2:'#280a63',w:'#edd2ff',t:'#fbf0ff',k:'#3c1386',liq:L('#6d2fb4','#c793f2','#fbeeff'),amb:[.92,.86,1]},
 4:{c1:'#cf7f3c',c2:'#5c260e',w:'#ffe7c4',t:'#fff5e6',k:'#5c2a0e',liq:L('#2b1006','#5d2c14','#a86a3c'),amb:[1,.92,.84]},
 1:{c1:'#ff8aa6',c2:'#cf2458',w:'#fff4f3',t:'#fff3f4',k:'#a30f3c',liq:L('#c80f2c','#f2405a','#ffc2c6'),amb:[1,.92,.94]},
 home:{c1:'#f73c4c',c2:'#97071f',w:'#ffeedb',t:'#fff2e2',k:'#c0142f',liq:L('#d9808c','#ffdcd8','#ffffff'),amb:[1,.90,.90]},
 make:{c1:'#ffb866',c2:'#b8431a',w:'#a8201a',t:'#fff4e2',k:'#7a2410',liq:L('#cfa184','#ffeeda','#ffffff'),amb:[1,.96,.90]},
 five:{c1:'#35b4c4',c2:'#07536d',w:'#e6fdff',t:'#effeff',k:'#06465c',liq:L('#8fc7d6','#e8fbff','#ffffff'),amb:[.92,1,1]}};
for(const k in LOOK){const l=LOOK[k];for(const q of['c1','c2','w'])l[q]=hx(l[q])}
const SEG=[{look:'home',bar:1,word:'BARAF',len:1.25},...F.map((f,i)=>({look:f.bar,bar:f.bar,word:f.big,len:1.55,f:i})),{look:'make',word:'MALAI',len:3.0,make:1},{look:'five',word:'PICK',len:3.2,five:1}];let acc=0;for(const s of SEG){s.s=acc;acc+=s.len;s.L=LOOK[s.look]}const TOTAL=acc;
const buy=(f,i)=>`<div class="buy"><b>${C.currency}${f.price}</b><button class="btn" type="button" data-p="${i}">Add to box</button></div>`;
$('#pans').innerHTML=SEG.map((s,i)=>{const st=`style="--c:${s.L.t};--k:${s.L.k};--bg:rgb(${s.L.c2.map(x=>x*255|0)})${s.bar==null?'':`;--one:url(img/one${s.bar}.webp)`}"`;if(i===0)return`<div class="pan" ${st}><div class="l"><h1>Real fruit and malai, frozen on a stick</h1></div><div class="r"><p>Made by hand every morning in ${C.city}. Scroll to taste all ${['zero','one','two','three','four','five','six','seven'][F.length]||F.length}.</p></div></div>`;
 if(s.make)return[['Cut the fruit','It is washed and sliced the same morning. Nothing comes out of a tin.'],['Pour the malai','Milk cooks down slowly until it is thick and sweet by itself.'],['Freeze it fast','Six hours in the mould, a wooden stick, and it is ready.']].map((x,j)=>`<div class="pan steps" data-mk="${j}" ${st}><div class="l"><h2>${x[0]}</h2><p>${x[1]}</p></div></div>`).join('');
 if(s.five)return`<div class="pan" ${st}><div class="l"><h2 id="fn"></h2><p id="fl"></p></div><div class="r" id="fb"></div></div>`;const f=F[s.f];
 return`<div class="pan" ${st}><div class="l"><h2>${f.name}</h2><p>${f.line}</p></div><div class="r"><ul>${f.inside.map(x=>`<li>${x}</li>`).join('')}</ul>${buy(f,s.f)}</div></div>`}).join('');
const PAN=$$('.pan'),panOf=[...Array(1+F.length).keys()],mk=PAN.filter(p=>p.dataset.mk),pFive=PAN[PAN.length-1];
$('#dots').innerHTML=SEG.map(()=>'<i></i>').join('');const dots=$$('#dots i');
const film=$('.film'),pin=$('.pin');let vh=1;const lay=()=>{vh=pin.offsetHeight||innerHeight;film.style.height=(TOTAL*vh+vh*.0+vh)+'px'};
const go=i=>scrollTo({top:film.offsetTop+(SEG[i].s+(i?SEG[i].len*(SEG[i].len>2?.16:.5):0))*vh,behavior:'smooth'});
const lite=Math.min(innerWidth,innerHeight)<700||/Android|iPhone|iPad/i.test(navigator.userAgent);
// what flies in each world: name, x (-1..1 of half width), y (0 top..1), size, spin, depth 0 back 1 front, blur
const FLY={home:[['strawh',-.44,.30,.20,1],['straw',.46,.24,.21,-1],['straw',-.70,.55,.17,-1,1],['strawh',.70,.50,.19,1,1],['blob',-.27,.17,.06,1],['blob',.27,.14,.05,1],['straw',-1.05,.60,.34,1,1,2],['strawh',.98,.44,.42,-1,1,2.2],['mint',.24,.36,.08,1],['mint',-.58,.13,.09,-1]],
 0:[['hedge',-.52,.30,.30,1],['mango',.52,.27,.30,-1],['cube',-.76,.52,.15,1,1],['cube',.74,.52,.14,-1,1],['cube',-.27,.15,.09,1],['cube',.28,.17,.08,-1],['mango',1.0,.44,.52,1,1,2.2],['cube',-1.05,.60,.26,1,1,2],['mint',.36,.44,.09,1],['blob',-.36,.46,.05,1]],
 2:[['pista',-.48,.28,.17,1],['pista',.50,.25,.19,-1],['kernel',-.72,.50,.12,1,1],['kernel',.71,.52,.12,-1,1],['saf',-.27,.17,.15,1],['saf',.30,.15,.14,-1],['pista',-1.05,.60,.36,1,1,2.2],['kernel',.98,.44,.34,-1,1,2.2],['kernel',.30,.42,.08,1],['saf',-.60,.13,.13,-1],['pista',.76,.16,.11,1]],
 3:[['jam',-.46,.27,.18,1],['jamh',.48,.24,.19,-1],['jamh',-.72,.50,.16,1,1],['jam',.70,.50,.17,-1,1],['mint',-.27,.17,.12,1],['mint',.30,.14,.13,-1],['jam',-1.05,.60,.36,1,1,2.2],['jamh',.99,.44,.42,1,1,2.2],['blob',.30,.40,.05,1],['mint',-.66,.17,.14,-1]],
 4:[['choc',-.50,.28,.24,1],['almond',.46,.24,.16,-1],['almond',-.72,.52,.14,1,1],['choc',.72,.48,.22,-1,1],['almond',-.26,.16,.09,1],['almond',.27,.15,.08,-1],['choc',-1.05,.60,.42,1,1,2.2],['almond',.98,.44,.40,1,1,2.2],['blob',.30,.42,.05,1],['almond',.80,.15,.12,1]],
 1:[['straw',-.48,.26,.22,1],['strawh',.50,.28,.22,-1],['strawh',-.74,.50,.17,1,1],['straw',.72,.52,.17,-1,1],['blob',-.27,.15,.07,1],['blob',.26,.18,.06,-1],['strawh',-1.05,.60,.36,1,1,2.2],['straw',.98,.44,.44,-1,1,2.2],['mint',.34,.13,.10,1],['strawh',.27,.44,.08,1]]};
const RING=['straw','hedge','jam','pista','mint','strawh','cube','jamh','almond','mango','choc','kernel'];
let ST=null;
const fail=()=>{document.documentElement.classList.add('flat','ready');film.style.height='auto';PAN.at(-1).remove();scrollTo(0,0)};
const hash=(location.hash||'').match(/^#at=([\d.]+)/);if('scrollRestoration'in history)history.scrollRestoration='manual';
// a phone that is short of memory can refuse the 3D picture once: try again on a fresh canvas, then show the flat page
const start=()=>Stage($('#cv'),{lite,words:SEG.map(s=>s.word),onProgress:p=>$('#load u').style.width=p*100+'%'});start().catch(()=>new Promise(y=>setTimeout(y,1200)).then(()=>{$('#cv').replaceWith($('#cv').cloneNode());return start()})).then(X=>{ST=X;$('#cv').addEventListener('webglcontextlost',()=>{window.__hold=1;fail()});
 lay();let sc=0,first=true,last=0,cur=-1,sw=0,mx=0,my=0,px=0,py=0,clock=0,mkS=-1,front=-1,slow=0,frames=0,on=true;
 addEventListener('resize',()=>{lay();X.size()});addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
 const target=()=>cl((scrollY-film.offsetTop)/vh,0,TOTAL);
 const spf=t=>t<=0?0:t<1.05?10.5*(1-Math.pow(1-t/1.05,2.1)):10.5+3.2*(1-Math.exp(-(t-1.05)*.30));
 const step=(dt,force)=>{clock+=dt;const y=scrollY,vis=y<film.offsetTop+TOTAL*vh+vh;const hc=y>film.offsetTop+(TOTAL+.93)*vh;
  $('#top').style.visibility=y>film.offsetTop+(TOTAL+.9)*vh?'hidden':'';if(!vis&&!force){sc=target();return}
  const tg=target();if(first||still){sc=tg;first=false}else sc+=(tg-sc)*(1-Math.exp(-dt*5.2));px+=(mx-px)*(1-Math.exp(-dt*3));py+=(my-py)*(1-Math.exp(-dt*3));
  let i=SEG.length-1;while(i>0&&sc<SEG[i].s)i--;const s=SEG[i],K=s.L,A=X.A,tall=A<.8;if(i!==cur){cur=i;sw=0;mkS=-1;dots.forEach((d,j)=>d.classList.toggle('on',j===i));$('#top').style.setProperty('--hc',K.t)}sw+=dt;
  const p=sc-s.s,l=cl(p/s.len),tin=i?cl(p/.62):1,tout=i<SEG.length-1?cl((p-s.len+.62)/.62):0;
  // colour front around the nearest border
  const H=.38;let a=i,b=i,tr=0;if(i&&p<H){a=i-1;tr=.5+p/H*.5}else if(i<SEG.length-1&&s.len-p<H){b=i+1;tr=.5-(s.len-p)/H*.5}if(tr>0){if(a===i)b=i+1;else b=i}
  const cx=.5,un=tall?Math.min(.252,.56*A):Math.min(.335,A*.24),cy=tall?.445:.485,barY=cy+.44*un;
  X.begin({a:SEG[a].L,b:SEG[b].L,tr:tr>=1?0:tr,cx,cy},dt);
  const ww=tall?.94:Math.min(.93,1.5/A*1.02),wy=tall?.150:.36,dr=j=>{const q=SEG[j];return .12+.88*ss((sc-q.s+.2)/(q.len+.2))+.05*Math.sin(clock*.8)};
  if(tr>0&&a!==b){X.word(a,0,SEG[a].L.w,cx-px*.006,wy-py*.004,ww,1,dr(a));X.word(b,1,SEG[b].L.w,cx-px*.006,wy-py*.004,ww,1,dr(b))}else X.word(i,0,K.w,cx-px*.006,wy-py*.004,ww,1,dr(i));
  X.soft(cx,cy+.02,un*3.4,un*3.2,K.c1.map(v=>Math.min(1,v*1.06+.05)),.34);
  const burst=1-Math.exp(-Math.max(0,sw-.02)*3.6),gone=ss(tout*1.15);
  if(!s.make&&!s.five){const e=1-Math.pow(1-tin,2.6),o=Math.pow(tout,2.4),ang=cl(-90*(1-e)+90*o+(mix(-20,20,l)+px*9+4*Math.sin(clock*.9))*e*(1-o),-90,90),bob=.012*Math.sin(clock*1.1);
   const rise=i===0&&sw<3?Math.pow(1-cl(sw/1.1),3)*.9:0,by=barY+bob+rise-py*.006,bx=cx-px*.012;
   const fly=(lay)=>{for(let j=0;j<FLY[s.look].length;j++){const[n,fx,fy,sz,sp,f=0,bl=0]=FLY[s.look][j];if(f!==lay)continue;if(tall&&(bl||Math.abs(fx)>.8&&!bl))continue;const z=f?1.3:.7,hw=tall?1.02:Math.min(1,1.9/A),tx=cx+fx*.5*hw+(bl&&!tall?Math.sign(fx)*(1-hw)*.5:0),ty=tall?mix(.10,.66,fy*1.08):fy;const k=bl?ss(burst*1.2):burst,arc=-.16*Math.sin(Math.PI*k)*(1-k);
     const x=mix(cx+fx*.05,tx,k)-px*.022*z,yy=mix(.80,ty,k)+arc+gone*gone*(1.05-ty*.55)*z*.9+.013*Math.sin(clock*(.8+j*.07)+j*1.7)-(l-.5)*.13*z-py*.012*z;
     X.fruit(n,clock*sp*2.2+j*5+sp*(1-k)*18+sc*sp*5,x,yy,sz*(bl?.70:tall?.78:1)*1.5*(.55+.45*k),Math.sin(clock*.3+j)*.25,cl(k*4)*(bl?.96:1),bl,f?1:.96,K.amb,n==='blob'?K.liq[1]:null)}};
   const fr=spf(sw-.05-(i===0?.25:0)),ly=barY+un*(tall?.05:.20)+gone*un*2.4+(sw<.0?1:0)-py*.009,lu=un*(tall?.80:1.0),lx=cx-px*.016;
   fly(0);X.liq(fr,lx,ly,lu,K.liq,0);X.bar(s.bar,ang,bx,by,un,1,1,K.amb,.05*Math.sin(clock*.7)*(1-o)*e-px*.02);X.liq(fr,lx,ly,lu,K.liq,1);fly(1)}
  if(s.make){const q=l*s.len,s1=ss((q-.95)/.7),s2=ss((q-1.75)/.75);if(q>1.05&&mkS<0)mkS=0;if(q<.95)mkS=-1;if(mkS>=0)mkS+=dt;const ly=barY+un*(tall?.05:.30)+gone*un*2.2,mu=un*(tall?.80:1.06),R=tall?.36*A:.60,fr=mkS<0?0:spf(mkS);
   const it=RING.map((n,j)=>{const th=j/RING.length*TAU+clock*.35+q*1.5+s1*2.5,r=R*mix(1,.10,s1)*(.35+.65*burst);return{n,j,x:cx+Math.cos(th)*r/A,y:mix(cy-.02,barY+un*.2,s1*s1)+Math.sin(th)*r*.30+gone*.0,z:Math.sin(th)}});
   const dr_=z=>it.filter(o=>z?o.z>=0:o.z<0).sort((a,b)=>a.z-b.z).forEach(o=>{const k=1+.32*o.z,sz=(o.n==='mango'||o.n==='hedge'?.27:o.n==='kernel'||o.n==='almond'?.15:.19)*(tall?.62:1)*1.3*k*(1-.75*s1);X.fruit(o.n,clock*3+o.j*7,o.x,o.y+.02*Math.sin(clock+o.j),sz,o.j,cl(burst*3)*(1-ss((s1-.72)/.28))*(1-gone),0,mix(.86,1,o.z*.5+.5),K.amb,null)});
   dr_(0);if(mkS>=0)X.liq(fr,cx,ly,mu,K.liq,0);if(s2>0)X.bar(1,mix(-90,16,s2)+4*Math.sin(clock)*s2+gone*74,cx-px*.01,barY+(1-s2)*un*1.6,un,1,1,K.amb);dr_(1);if(mkS>=0)X.liq(fr,cx,ly,mu,K.liq,1);
   mk.forEach((e,j)=>{const c=[[.12,.98],[1.1,1.78],[1.95,2.95]][j],o=ss((q-c[0])/.14)*(1-ss((q-c[1])/.12));vis_(e,o)})}else mk.forEach(e=>vis_(e,0));
  if(s.five){const n=F.length,rot=-cl((p-.45)/(s.len-.75))*(n-1)/n*TAU,R=tall?.30*A*1.25:.62,e=1-Math.pow(1-tin,2.2);let near=0,bz=-9;
   const it=F.map((f,j)=>{let sn=rot*n/TAU+j;const d=sn-Math.round(sn);const pull=Math.round(sn)+Math.sign(d)*Math.pow(Math.abs(d)*2,1.7)/2;const th=pull/n*TAU,z=Math.cos(th),x=Math.sin(th);if(z>bz){bz=z;near=j}return{j,f,th,z,x}}).sort((a,b)=>a.z-b.z);
   for(const o of it){const sc_=mix(.52,1.0,(o.z+1)/2),u=un*sc_*(.6+.4*e);let an=((o.th*180/Math.PI+540)%360)-180;if(an>90)an-=180;if(an<-90)an+=180;X.soft(cx+o.x*R/A,barY+un*.98*mix(.80,1.05,(o.z+1)/2)-.02,u*1.1,u*.16,[.02,.25,.32],.42*e);X.bar(o.f.bar,cl(an*.8+5*Math.sin(clock+o.j),-90,90),cx+o.x*R/A-px*.01*(1+o.z),barY+un*.30*o.z*.35+(1-e)*(.9+.12*o.j)+.008*Math.sin(clock*1.2+o.j),u,1,mix(.80,1,(o.z+1)/2),K.amb)}
   if(near!==front){front=near;const f=F[near];$('#fn').textContent=f.name;$('#fl').textContent=f.line;$('#fb').innerHTML=buy(f,near)}vis_(pFive,ss((p-.25)/.25))}else vis_(pFive,0);
  X.air(K.c1);
  panOf.forEach(j=>{const q=SEG[j],pp=sc-q.s;vis_(PAN[j],j===i?(j?ss((pp-.24)/.2):1)*(1-ss((pp-q.len+.46)/.2)):0)});
 };
 const vis_=(e,o)=>{if(e._o===o)return;e._o=o;e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.classList.toggle('on',o>.6);e.firstElementChild&&[...e.children].forEach((c,j)=>c.style.translate=`0 ${(1-o)*26*(j+1)}px`)};
 const loop=n=>{const raw=(n-last)/1000,dt=cl(raw,0,.05);last=n;if(!window.__hold){step(dt);if(++frames>40){slow=slow*.95+raw*.05;if(slow>.030&&raw<.2){X.lower();slow=.016;frames=0}}}requestAnimationFrame(loop)};
 window.__step=step;window.__seg=SEG;if(hash)scrollTo(0,film.offsetTop+hash[1]*vh);step(0);document.documentElement.classList.add('ready');requestAnimationFrame(n=>{last=n;loop(n)});
}).catch(e=>{console.error(e);fail()})})();
