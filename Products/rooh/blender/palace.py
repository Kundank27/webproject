"""ROOH palace: three cusped arches, wet marble, lanterns, six worlds and real flowers. Uses the old kit (rooh.py)."""
from rooh import *
def sm(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def gpu():
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='CUDA'; p.get_devices()
    for d in p.devices: d.use=d.type=='CUDA'
def begin(res,spp):
    s,bg=start(res,spp); gpu(); c=s.cycles; c.device='GPU'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.adaptive_min_samples=16; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; s.render.threads_mode='FIXED'; s.render.threads=6; c.denoising_use_gpu=True; c.denoising_prefilter='FAST'; s.render.use_persistent_data=False; c.diffuse_bounces=3; c.sample_clamp_indirect=4; s.view_settings.exposure=.45
    return s,bg
def bake(o):
    """apply modifiers so copies are true instances"""
    C.view_layer.update(); d=D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=d; return o
def inst(o,loc,rot,sc): q=link(D.objects.new(o.name,o.data)); q.location=loc; q.rotation_euler=rot; q.scale=(sc,)*3 if not isinstance(sc,tuple) else sc; return q
def attr(o,k,a): t=o.data.attributes.new(k,'FLOAT','POINT'); t.data.foreach_set('value',a)
# ---------- petals that look alive
def petalmat(name,ramp,sheen='#ff9aa0',rough=.5,sss=.10,rad=(.25,.03,.03),trans=.20,vein=.16,sh=.22):
    m=mat(name,Roughness=rough,Subsurface_Weight=sss,Subsurface_Radius=rad,Subsurface_Scale=.08,Sheen_Weight=sh,Sheen_Roughness=.35,Specular_IOR_Level=.3); t=m.node_tree; L=t.links.new; P=t.nodes['Principled BSDF']; P.inputs['Sheen Tint'].default_value=srgb(sheen)
    a=nd(m,'ShaderNodeAttribute',attribute_name='e'); u=nd(m,'ShaderNodeAttribute',attribute_name='u'); r=nd(m,'ShaderNodeValToRGB'); E=r.color_ramp.elements
    E[0].position,E[0].color=ramp[0][0],srgb(ramp[0][1]); E[1].position,E[1].color=ramp[-1][0],srgb(ramp[-1][1])
    for p,c in ramp[1:-1]: x=E.new(p); x.color=srgb(c)
    cb=nd(m,'ShaderNodeCombineXYZ'); L(u.outputs['Fac'],cb.inputs[0]); L(a.outputs['Fac'],cb.inputs[1]); mp=nd(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(26,1.0,1); L(cb.outputs[0],mp.inputs[0]); n=nd(m,'ShaderNodeTexNoise',Scale=1.6,Detail=5,Distortion=.5); L(mp.outputs[0],n.inputs['Vector'])
    ad=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD'); ad.inputs[1].default_value=.16; L(n.outputs['Fac'],ad.inputs[0]); sb=nd(m,'ShaderNodeMath',operation='SUBTRACT'); sb.inputs[1].default_value=.08; L(a.outputs['Fac'],sb.inputs[0]); L(sb.outputs[0],ad.inputs[2]); L(ad.outputs[0],r.inputs[0]); L(r.outputs[0],P.inputs['Base Color'])
    b=nd(m,'ShaderNodeBump',Strength=vein,Distance=.012); L(n.outputs['Fac'],b.inputs['Height']); L(b.outputs[0],P.inputs['Normal'])
    tr=nd(m,'ShaderNodeBsdfTranslucent'); L(r.outputs[0],tr.inputs[0]); mx=nd(m,'ShaderNodeMixShader'); mx.inputs[0].default_value=trans; L(P.outputs[0],mx.inputs[1]); L(tr.outputs[0],mx.inputs[2]); o=[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0]; L(mx.outputs[0],o.inputs[0]); return m
ROSE=[(0,'#0c0002'),(.35,'#300109'),(.70,'#780318'),(1,'#bd1030')]
def rosem(r=ROSE,**k): return petalmat('rose',r,**k)
def rose2(m,loc,sc,rot,seed=0,n=44,bloom=1.0,dew=0,dm=None):
    """each petal is grown along its own curve: cups up from the base, then rolls back at the lip"""
    rnd=random.Random(seed); V=[];F=[];E=[];U=[]; nu,nv=18,18; ang=0; spots=[]
    for k in range(n):
        t=.05+.95*k/(n-1); ang+=2.3999+rnd.uniform(-.16,.16); W=.24+.44*t**.7*rnd.uniform(.9,1.1); Ln=.52+.30*t*rnd.uniform(.92,1.08); th0=math.radians(38+44*t); th1=math.radians(-13+66*t**1.6*bloom+rnd.uniform(-4,4)); cur=math.radians(12+118*t**.9*rnd.uniform(.75,1.15)); R0=.012+.05*t; Rc=.085+.44*t; ph=rnd.random()*9; asym=rnd.uniform(-.18,.18); o=len(V)
        prof=[(R0,0.)]; N=nv*3
        for i in range(N): v=(i+.5)/N; a=th0+(th1-th0)*sm(v/.42)+cur*sm((v-.70)/.30)**1.3; r,z=prof[-1]; prof.append((r+math.sin(a)*Ln/N,z+math.cos(a)*Ln/N))
        for i in range(nv+1):
            v=i/nv; w=W*(.20+.80*math.sin(math.pi*min(1,(v*.70+.02)))**.85)
            for j in range(nu+1):
                u=j/nu*2-1; vv=v*(1-.20*abs(u)**2.6-.04*u*asym*4)+.018*math.sin(u*9+ph)*v**4*(.4+t); q=max(0,min(N-1e-4,vv*N)); a=int(q); f=q-a; r=prof[a][0]+(prof[a+1][0]-prof[a][0])*f; z=prof[a][1]+(prof[a+1][1]-prof[a][1])*f
                fi=u*w/Rc; fi=max(-2.6,min(2.6,fi)); side=(abs(u)**3)*v*t*.10; x=r-Rc*(1-math.cos(fi))*(.92-.30*t)+side; y=Rc*math.sin(fi); z+=.022*math.sin(u*5.5+ph)*v*v*(.3+t)-side*.5; x+=.018*math.sin(u*4+ph*2)*v*v*t; c_,s_=math.cos(ang),math.sin(ang); V.append((x*c_-y*s_,x*s_+y*c_,z-.10*t)); E.append(min(1,max(0,.04+.90*v**1.5*(.42+.58*t)+.10*abs(u)**4*v))); U.append(u+k*3.1)
        q=nu+1; F+=[(o+i*q+j,o+i*q+j+1,o+(i+1)*q+j+1,o+(i+1)*q+j) for i in range(nv) for j in range(nu)]
        if t>.45: spots+= [o+rnd.randrange(int(nv*.62),nv-1)*q+rnd.randrange(3,nu-3) for _ in range(3)]
    ob=mesh('rose',V,F,m); attr(ob,'e',E); attr(ob,'u',U); so=ob.modifiers.new('s','SOLIDIFY'); so.thickness=.007; so.offset=0; b=ob.modifiers.new('b','SUBSURF'); b.levels=b.render_levels=1; ob.location=loc; ob.scale=(sc,)*3; ob.rotation_euler=rot
    if dew: C.view_layer.update(); drops(dm,[(ob.matrix_world@Vector(V[i]),ob.matrix_world.to_3x3()@ob.data.vertices[i].normal) for i in rnd.sample(spots,min(dew,len(spots)))],rnd,.021*sc**.5)
    return ob
def drops(dm,P,rnd,r):
    b=D.meshes.get('dewm')
    if b is None: bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1); o=C.object; o.data.name='dewm'; o.data.shade_smooth(); o.data.materials.append(dm); b=o.data; o.hide_render=True
    for p,nr in P: q=link(D.objects.new('dew',b)); nr=nr.normalized(); nr=nr if nr.z>-.1 else -nr; s=r*rnd.uniform(.5,1.35); q.location=p+nr*s*.35; q.scale=(s,s,s*.72); q.rotation_euler=nr.to_track_quat('Z','Y').to_euler()
def dewmat(): return glass('dew',ior=1.33,shadow=.97)
def leafm2(a='#0e2a12',b='#2f6a2a',c_='#7fae5a',rough=.34):
    m=mat('leaf2',Roughness=rough,Specular_IOR_Level=.5,Coat_Weight=.25,Coat_Roughness=.25); t=m.node_tree; L=t.links.new; P=t.nodes['Principled BSDF']; e=nd(m,'ShaderNodeAttribute',attribute_name='h'); r=nd(m,'ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].color=srgb(a); E[1].color=srgb(c_); x=E.new(.6); x.color=srgb(b); L(e.outputs['Fac'],r.inputs[0]); L(r.outputs[0],P.inputs['Base Color']); tr=nd(m,'ShaderNodeBsdfTranslucent'); L(r.outputs[0],tr.inputs[0]); mx=nd(m,'ShaderNodeMixShader'); mx.inputs[0].default_value=.22; L(P.outputs[0],mx.inputs[1]); L(tr.outputs[0],mx.inputs[2]); o=[q for q in t.nodes if q.type=='OUTPUT_MATERIAL'][0]; L(mx.outputs[0],o.inputs[0]); return m
def leaf2(m,loc,l,w,rot,seed=0,ser=.05):
    """folded along the rib, with side veins and a cut edge"""
    rnd=random.Random(seed); V=[];F=[];H=[]; nu,nv=28,40; bend=rnd.uniform(.12,.5); tw=rnd.uniform(-.4,.4)
    for i in range(nv+1):
        t=i/nv; ww=w*math.sin(math.pi*min(1,t**.82*.985+.012))**.9*(1+ser*(((t*13)%1)-.5)*(1 if .06<t<.94 else 0))
        for j in range(nu+1):
            s=j/nu*2-1; a=abs(s); vn=abs(((t*8-a*2.1)%1)-.5)*2; ve=math.exp(-((1-vn)/.16)**2)*(1-a)**.4; rib=math.exp(-(a/.05)**2); h=.25+.42*(1-ve)*(.6+.4*vn); z=.42*a*ww-bend*l*t*t+.010*l*(-ve)+.012*l*math.sin(t*9+s*3+seed); x=s*ww; an=tw*t; V.append((x*math.cos(an)-z*math.sin(an),l*t,x*math.sin(an)+z*math.cos(an))); H.append(min(1,h*.75+max(ve*.42,rib*.6)))
    q=nu+1; F=[(i*q+j,i*q+j+1,(i+1)*q+j+1,(i+1)*q+j) for i in range(nv) for j in range(nu)]; o=mesh('leaf',V,F,m); attr(o,'h',H); o.location=loc; o.rotation_euler=rot; return o
def lotus2(m,cm,loc,sc,rot,seed=0,opn=1.0,dm=None,dew=0):
    rnd=random.Random(seed); V=[];F=[];E=[];U=[]; S=18; kk=0; spots=[]
    for n,l,lift,w in((8,1.02,.16,.27),(9,1.0,.42,.27),(9,.96,.70,.255),(8,.88,.98,.235),(7,.76,1.22,.20),(5,.60,1.42,.15)):
        lift=lift+(1-opn)*.45
        for k in range(n):
            a=TAU*(k+.5*(n%2)+rnd.uniform(-.09,.09))/n+l*7; M=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(min(1.5,lift+rnd.uniform(-.07,.07)),3,'X')@Matrix.Rotation(rnd.uniform(-.10,.10),3,'Y'); o=len(V); L=l*rnd.uniform(.94,1.06); kk+=1; ph=rnd.random()*9
            for i in range(S+1):
                t=i/S; ww=w*math.sin(math.pi*min(.999,(t*.93+.05)**1.22))**.82; ww*=1-.35*sm((t-.8)/.2)
                for j in range(S+1): s=j/S*2-1; V.append(M@Vector((s*ww,L*t+.04,(.42)*s*s*ww+.24*t*t*L*.75-.05*sm((t-.86)/.14)+.008*math.sin(s*6+t*5+ph)))); E.append(min(1,max(0,t+.10*abs(s)**3))); U.append(s+kk*3.1)
            q=S+1; F+=[(o+i*q+j,o+i*q+j+1,o+(i+1)*q+j+1,o+(i+1)*q+j) for i in range(S) for j in range(S)]; spots.append(o+rnd.randrange(7,15)*q+rnd.randrange(5,13))
    ob=mesh('lotusfl',V,F,m); attr(ob,'e',E); attr(ob,'u',U); so=ob.modifiers.new('s','SOLIDIFY'); so.thickness=.009; so.offset=0; P=[ob]
    v,f=loft(rev([(.01,.0),(.07,.02),(.11,.13),(.12,.17),(.10,.18),(.01,.17)],40)); P.append(mesh('pod',v,f,mat('pod',Base_Color=srgb('#c9b23a'),Roughness=.5)))
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.0065,depth=.24); st=C.object; st.data.materials.append(cm)
    for i in range(70):
        a=TAU*i/70+rnd.random(); r=rnd.uniform(.11,.19); c=st if i==0 else link(D.objects.new('stm',st.data)); c.location=(r*math.cos(a),r*math.sin(a),.13+rnd.random()*.05); c.rotation_euler=(Matrix.Rotation(a,3,'Z')@Matrix.Rotation(.35+rnd.uniform(-.2,.25),3,'Y')).to_euler(); P.append(c)
    e=place(P,*loc,rot,sc); 
    if dew: C.view_layer.update(); drops(dm,[(ob.matrix_world@Vector(V[i]),ob.matrix_world.to_3x3()@ob.data.vertices[i].normal) for i in rnd.sample(spots,min(dew,len(spots)))],rnd,.012)
    return e
def lotm(): return petalmat('lot',[(0,'#fff6e0'),(.42,'#f3f5ff'),(.68,'#c2ceff'),(.90,'#5f7cf6'),(1,'#2338d8')],'#c8d4ff',.42,.18,(.03,.06,.25),.28,.30,.12)
def pad(m,loc,r,rot,seed=0):
    rnd=random.Random(seed); V=[(0,0,0)];H=[.8];F=[]; n=72; R=10; cut=.16
    for i in range(1,R+1):
        for j in range(n+1): a=cut+(TAU-2*cut)*j/n; k=i/R; rr=k*r*(1+.03*math.sin(a*5+seed)); V.append((rr*math.cos(a),rr*math.sin(a),.05*r*k**6*(1.2+math.sin(a*4+seed))+.02*r*math.sin(a*3)*k)); H.append(.35+.55*math.exp(-(((a*10/ math.pi)%1-.5)/.12)**2)*k**.3)
    q=n+1
    for j in range(n): F.append((0,1+j,2+j))
    for i in range(R-1):
        for j in range(n): o=1+i*q; F.append((o+j,o+q+j,o+q+j+1,o+j+1))
    o=mesh('pad',V,F,m); attr(o,'h',H); o.location=loc; o.rotation_euler=(0,0,rot); return o
def marigold(m,seed=0):
    rnd=random.Random(seed); V=[];F=[];E=[];U=[]
    for k in range(95):
        t=k/94; a=k*2.39996; lift=1.50-1.45*t**.85; l=.20+.32*t; w=.085+.05*t; M=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(lift+rnd.uniform(-.1,.1),3,'X'); o=len(V)
        for i in range(6):
            v=i/5
            for j in range(6): s=j/5*2-1; V.append(M@Vector((s*w*(.35+.65*v),l*v,.05*s*s+.035*math.sin(s*7+k)*v+.05*v*v))); E.append(min(1,.15+.85*v)); U.append(s+k)
        F+=[(o+i*6+j,o+i*6+j+1,o+i*6+j+7,o+i*6+j+6) for i in range(5) for j in range(5)]
    o=mesh('mari',V,F,m); attr(o,'e',E); attr(o,'u',U); return o
# ---------- architecture
def cusp(cx,w,h,z0,n=9,cus=.085):
    P=[(cx-w,z0)]
    for i in range(181): u=i/180; a=math.pi*(1-u); x=w*math.cos(a); pk=(1-abs(math.cos(a)))**2.4*.30*w; z=h+w*.96*math.sin(a)+pk; k=abs(math.sin(n*math.pi*u))**.75; r=1-cus*(1-k); P.append((cx+x*r,h+(z-h)*r))
    return P+[(cx+w,z0)]
def poly(name,Q,ex,bev,m,y):
    c=D.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=ex; c.bevel_depth=bev; c.bevel_resolution=3
    for q in Q:
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for i,(x,z) in enumerate(q): s.points[i].co=(x,z,0,1)
    o=link(D.objects.new(name,c)); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0); c.materials.append(m); return o
def trim(P,r,m,y):
    c=D.curves.new('trim','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for i,(x,z) in enumerate(P): s.points[i].co=(x,y,z,1)
    c.materials.append(m); return link(D.objects.new('trim',c))
OPN=[(0,1.30,1.42,9),(-3.30,1.02,1.52,7),(3.30,1.02,1.52,7)]
def facade(y,m,m2,Au,z0=-.7,gold=True,depth=.26,lines=True):
    A=[]; big=[(-14,z0-.5),(14,z0-.5),(14,9),(-14,9)]
    A.append(poly('wall',[big]+[cusp(c,w+.16,h,z0-.3,n,.05) for c,w,h,n in OPN],depth,.03,m,y)); A.append(poly('inner',[cusp(c,w+.34,h,z0-.3,n,.04) for c,w,h,n in OPN]+[cusp(c,w,h,z0-.3,n) for c,w,h,n in OPN],.09,.022,m2,y+.04))
    if gold:
        for c,w,h,n in OPN: A.append(trim(cusp(c,w+.165,h,z0,n,.05),.017,Au,y-depth-.012)); 
    if lines:
        for sx in(-1,1):
            for x in(1.74,):
                pr=[(.02,z0),(.25,z0),(.25,z0+.10),(.20,z0+.16),(.23,z0+.22),(.17,z0+.30),(.155,z0+.38),(.145,1.05),(.16,1.10),(.20,1.16),(.16,1.22),(.18,1.28),(.25,1.40),(.25,1.46),(.02,1.46)]; v,f=loft(rev(pr,96,16,.05)); o=mesh('col',v,f,m2,ang=40); o.location=(sx*x,y-depth-.16,0); A.append(o); A.append(trim([(sx*x+.21*math.cos(a/40*TAU),1.16+0*a) for a in range(2)],.001,Au,y)) if False else None
                A.append(box(sx*x-.27,sx*x+.27,y-depth-.44,y-depth+.02,1.46,1.56,m2,.02))
        # carved roses in the corners above the arches
        fl=[]
        for x,z,s in((-1.72,2.62,.24),(1.72,2.62,.24),(-1.72,3.35,.15),(1.72,3.35,.15),(-1.72,2.02,.11),(1.72,2.02,.11)): 
            v=[];f=[]
            for k in range(12):
                a=TAU*k/12; pv,pf=petal(.24,1,.5,-.1,8); M=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(.30,3,'X'); o=len(v); v+=[M@Vector(p) for p in pv]; f+=[tuple(i+o for i in q) for q in pf]
            o=mesh('ros',v,f,m2); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05; o.scale=(s,)*3; o.rotation_euler=(math.pi/2,0,0); o.location=(x,y-depth-.02,z); A.append(o)
    return A
def lantern(loc,s,Au,col='#ffa040',p=9,light=26):
    x,y,z=loc; e=D.materials.new('lan'); e.use_nodes=True; P=e.node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value=srgb(col); P.inputs['Emission Color'].default_value=srgb(col); P.inputs['Emission Strength'].default_value=p*.115; P.inputs['Roughness'].default_value=.3; O=[]
    O.append(mesh('lg',*loft(rev([(.02,-.30),(.13,-.28),(.20,-.12),(.21,.04),(.16,.20),(.10,.28),(.02,.29)],48)),e)); 
    for k in range(8):
        a=TAU*k/8; c=D.curves.new('rib','CURVE'); c.dimensions='3D'; c.bevel_depth=.012; q=c.splines.new('BEZIER'); pr=[(.10,-.32),(.215,-.12),(.225,.05),(.17,.21),(.09,.32)]; q.bezier_points.add(len(pr)-1)
        for i,(r,h) in enumerate(pr): b=q.bezier_points[i]; b.co=(r*math.cos(a),r*math.sin(a),h); b.handle_left_type=b.handle_right_type='AUTO'
        c.materials.append(Au); O.append(link(D.objects.new('rib',c)))
    for pr in([(.02,.27),(.15,.27),(.17,.29),(.13,.34),(.11,.42),(.05,.50),(.03,.56),(.02,.57)],[(.02,-.44),(.03,-.42),(.05,-.36),(.13,-.33),(.14,-.30),(.02,-.29)],[(.01,.55),(.0085,.56),(.0085,5),(.001,5)],[(.225,-.06),(.24,-.045),(.24,-.03),(.225,-.015)]): O.append(mesh('lb',*loft(rev(pr,48)),Au,ang=40))
    l=D.lights.new('l','POINT'); l.energy=light*s; l.color=srgb(col)[:3]; l.shadow_soft_size=.16*s; q=link(D.objects.new('l',l)); q.visible_glossy=False; q.location=(0,-.32,0); O.append(q); place(O,x,y,z,0,s); return O
def water(z,col,rough=.05,bump=.10,scale=2.4,y0=-9,y1=26):
    m=mat('water',Base_Color=srgb(col),Roughness=rough,Specular_IOR_Level=.8,Coat_Weight=1,Coat_Roughness=.02); n,mp=bumped(m,scale,bump,4,.05,(1,.35,1)); return mesh('water',[(-20,y0,z),(20,y0,z),(20,y1,z),(-20,y1,z)],[(0,1,2,3)],m,False)
def domes(y,z,col,s=1.0,x0=0):
    m=emi('sil',col); O=[]
    def dm(x,r,h):
        pr=[(r*1.02,-1),(r*1.02,h),(r*1.12,h+.03),(r*1.12,h+.08),(r*.92,h+.12)]+[(r*(1.0+.12*math.sin(math.pi*min(1,t*1.6)))*math.cos(t*math.pi/2)**.75+.004,h+.12+r*1.45*t**.92) for t in[i/20 for i in range(1,21)]]+[(.02*s,h+.12+r*1.9),(.001,h+.12+r*2.0)]; O.append(mesh('dm',*loft(rev([(a*s,b*s) for a,b in pr],48)),m)); O[-1].location=(x0+x*s,y,z)
    for x,r,h in((0,.95,1.5),(-1.55,.42,1.25),(1.55,.42,1.25),(-2.7,.26,1.75),(2.7,.26,1.75),(-3.8,.5,.75),(3.8,.5,.75),(-5.2,.24,1.3),(5.2,.24,1.3),(-6.6,.62,.6),(6.6,.62,.6)): dm(x,r,h)
    O.append(box(x0-7.6*s,x0+7.6*s,y,y+1,z-1,z+.62*s,m,.01)); w=D.materials.new('win'); w.use_nodes=True; P=w.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value=srgb('#ffb050'); P.inputs['Emission Strength'].default_value=3.2
    for i in range(-14,15):
        if i%4: O.append(mesh('w',[(x0+(i*.5-.07)*s,y-.02,z+.16*s),(x0+(i*.5+.07)*s,y-.02,z+.16*s),(x0+(i*.5+.07)*s,y-.02,z+.36*s),(x0+i*.5*s,y-.02,z+.46*s),(x0+(i*.5-.07)*s,y-.02,z+.36*s)],[(0,1,2,3,4)],w,False))
    return O
def spot(loc,tgt,p,col,an=60,soft=.25,gl=False):
    l=D.lights.new('sp','SPOT'); l.energy=p; l.color=srgb(col)[:3]; l.spot_size=math.radians(an); l.spot_blend=1; l.shadow_soft_size=soft; o=link(D.objects.new('sp',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_glossy=gl; return o
def diya(loc,s=1):
    cl=mat('clay',Base_Color=srgb('#8a3c18'),Roughness=.7); O=[mesh('di',*loft(rev([(.01,0),(.10,0),(.17,.05),(.20,.10),(.185,.105),(.14,.06),(.01,.05)],48)),cl)]; fl=D.materials.new('fl'); fl.use_nodes=True; P=fl.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value=(1,.40,.08,1); P.inputs['Emission Strength'].default_value=12; O.append(mesh('flame',*loft(rev([(.002,.08),(.022,.11),(.030,.15),(.018,.21),(.006,.26),(.001,.29)],24)),fl)); l=D.lights.new('p','POINT'); l.energy=3.2*s; l.color=(1,.5,.18); l.shadow_soft_size=.05; q=link(D.objects.new('p',l)); q.location=(0,-.05,.24); q.visible_glossy=False; O.append(q); return place(O,*loc,0,s)
def fern(m,loc,l,rot,n=11,seed=0):
    O=[]
    for i in range(n):
        t=(i+1)/n
        for sx in(-1,1): o=leaf2(m,(sx*.01,l*t,-.35*l*t*t),l*.42*math.sin(math.pi*min(.95,t*.8+.18)),l*.075,(-.2,0,-sx*(1.05-.35*t)),seed+i,.0); O.append(o)
    return place(O,*loc,rot,1)
def farjali(m,y=14.5,sc=1.0):
    c=D.curves.new('fj','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.05; Q=[[(-9,-2),(9,-2),(9,8),(-9,8)]]; p=.50
    for i in range(-14,15):
        for j in range(-2,14):
            for ox,oy,R,k in((0,0,.215,8),(.5,.5,.10,4)): Q.append([((i+ox)*p+R*(.78+.26*abs(math.cos(k*a/64*TAU/2)))*math.cos(a/64*TAU),(j+oy)*p+R*(.78+.26*abs(math.cos(k*a/64*TAU/2)))*math.sin(a/64*TAU)) for a in range(64)])
    for q in Q:
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for i,(x,z) in enumerate(q): s.points[i].co=(x,z,0,1)
    o=link(D.objects.new('fj',c)); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0); o.scale=(sc,)*3; c.materials.append(m); return o
def emi(name,col,p=1):
    m=D.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=nd(m,'ShaderNodeEmission'); e.inputs[0].default_value=srgb(col); e.inputs[1].default_value=p; o=nd(m,'ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); return m
# ---------- worlds: 0 hero 1 oud 2 gulab 3 kesar 4 neel 5 mitti
WW=[dict(st=('#1a0e07','#3d2413','#6b4526'),ar=('#4a2d16','#84582e','#c08a4e'),hall='#ff9c40',far=('#2a0f03','#ff9a3c',1.5),key='#ffc890',kp=150,rim='#ff8c30',fl='#0b0503',rk=('#0b0807','#2a1c14','#5a4030'),gl='#ffb050',sp=None,f=1.15,lan='#ffae3c'),
 dict(st=('#100805','#291509','#4a2a14'),ar=('#2c160a','#5a3318','#94602f'),hall='#ff6a1c',far=('#160501','#e2560f',1.15),key='#ffb070',kp=95,rim='#ff6a1c',fl='#070302',rk=('#0b0705','#2a190f','#5a3a22'),gl='#ff8a30',sp='#ffd0a0',f=1.2,lan='#ffae3c'),
 dict(st=('#1c0408','#460c18','#7c2434'),ar=('#4a0f1c','#8f2f42','#d97888'),hall='#ff3c5c',far=('#2a0008','#ff4a6c',1.25),key='#ffb0a8',kp=130,rim='#ff3050',fl='#0c0205',rk=('#12060a','#33141c','#6a343c'),gl='#ff5068',sp='#ffd4cc',f=1.15,lan='#ffae3c'),
 dict(st=('#2a1204','#6a3609','#a8641c'),ar=('#6a3a0c','#b87420','#f0b450'),hall='#ffb030',far=('#4a1a00','#ffb836',1.6),key='#ffdc98',kp=170,rim='#ffa020',fl='#0f0601',rk=('#1c0c03','#4c250b','#8a4e1c'),gl='#ffb030',sp='#ffe0a8',f=1.25,lan='#ffae3c'),
 dict(st=('#060a1c','#142048','#2c4280'),ar=('#101c4a','#2c479a','#6c8cf0'),hall='#5a80ff',far=None,key='#a8bcff',kp=120,rim='#4a78ff',fl='#02040f',rk=('#05070f','#141c36','#34406e'),gl='#5a84ff',sp='#eef2ff',f=1.5,lan='#ffae3c'),
 dict(st=('#0c1210','#243430','#4c645a'),ar=('#2a1a10','#6e4024','#b87a4c'),hall='#6fc8b4',far=None,key='#c0e8dc',kp=120,rim='#50c0a8',fl='#030807',rk=('#0a0d0b','#28332c','#5a6a58'),gl='#50d8c0',sp='#e6fff6',f=1.4,lan='#ffae3c')]
def world2(k,layer,res,spp):
    s,bg=begin(res,spp); w=WW[k]; rnd=random.Random(70+k); A=[]; keep=set(D.objects); dm=dewmat(); Au=metal('goldp','#f0b050',.24)
    if layer in('back','card'):
        st=stone('st',*w['st'],.62); ar=stone('ar',*w['ar'],.5); facade(2.1,st,ar,Au); W0=water(-.60,w['fl'],.10 if k!=4 else .03,.10 if k not in(4,5) else .16,2.2)
        spot((-6.2,-1.4,5.2),(-2.4,2.0,1.5),w['kp']*9,w['key'],64,.15); spot((6.2,-1.4,5.2),(2.4,2.0,1.5),w['kp']*9,w['key'],64,.15); spot((0,-2.6,5.2),(0,2.1,2.8),w['kp']*3.4,w['key'],56)
        for x in(-1.74,1.74): spot((x*1.05,.3,-.5),(x,2.0,2.6),150,w['rim'],75,.1)
        if w['far']:
            for i,y in enumerate((5.4,8.8,12.2)): facade(y,st,ar,Au,gold=i<1,lines=False)
            mesh('fa',[(-16,16,-1),(16,16,-1),(16,16,9),(-16,16,9)],[(0,1,2,3)],None,False).data.materials.append(sk:=D.materials.new('fa')) if False else (backdrop(w['far'][0],w['far'][1],0,2.0,5.2,17,w['far'][2]),farjali(st))
            for i,y in enumerate((3.8,7.2,10.6)):
                for x in(-3.3,0,3.3): a=area((x,y,4.4),(x,y,0),1.6,1.0,(95,80,60)[i]*(1.0 if x else 1.3),srgb(w['hall'])); a.visible_glossy=False
            for x in(-3.3,3.3): lantern((x,3.6,2.32),1.0,Au,w['lan'],9,34)
            for x in(-3.0,3.0,0): lantern((x,7.4,2.75),.95,Au,w['lan'],9,24)
        elif k==4:
            sky('#03061c','#0c1c58','#3a5ac8',srgb('#0c1c58'),-90,5.0,.1,1.0,.0,30); domes(27,-.6,'#0b1a4c',.98); domes(24,-.6,'#070f30',.62,-8.6); domes(24,-.6,'#070f30',.62,8.6); 
            mo=mesh('moon',*loft(rev([(.66*math.sin(math.pi*i/24)+.0005,-.66*math.cos(math.pi*i/24)) for i in range(25)],64)),emi('moon','#f2ecd8',1.0)); mo.location=(-1.95,28.6,2.95); mg=backglow((-1.95,28.9,2.95),2.3,2.3,srgb('#6a90ff'),.75); mg.scale=(1.9,1,1.9); em=D.materials.new('star'); em.use_nodes=True; P=em.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value=(.8,.88,1,1); P.inputs['Emission Strength'].default_value=5; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.02); s0=C.object; s0.data.materials.append(em)
            for i in range(260): q=link(D.objects.new('star',s0.data)); q.location=(rnd.uniform(-14,14),29,rnd.uniform(1.8,8.5)); e=rnd.uniform(.4,1.5); q.scale=(e,)*3
            a=area((-4,14,7),(0,2,0),6,3,900,srgb('#8aa6ff')); a.visible_glossy=False
            for x in(-3.3,3.3): a=area((x,4.6,4.2),(x,2.4,1),1.4,1.4,130,srgb('#5a80ff')); a.visible_glossy=False
            a=area((0,4.6,4.2),(0,2.4,1),1.4,1.4,150,srgb('#5a80ff')); a.visible_glossy=False
            for x in(-3.3,3.3): lantern((x,2.5,2.42),.85,Au,w['lan'],8,16)
            lm=leafm2('#04140c','#12402e','#3a8060')
            for i in range(22): x=rnd.uniform(-7,7); pad(lm,(x,rnd.uniform(3.2,12),-.585),rnd.uniform(.25,.55),rnd.random()*6,i)
            lt=lotm(); cm=mat('st4',Base_Color=srgb('#ffc53a'),Roughness=.5,Emission_Color=srgb('#ffb020'),Emission_Strength=.4)
            for x,y,q in((-2.9,3.6,.42),(3.5,4.2,.42),(-3.9,5.6,.4),(2.7,6.4,.4)): lotus2(lt,cm,(x,y,-.56),q,(0,0,x),int(x*9),.7)
        else:
            sky('#1c3c3a','#4c8a80','#c4ecd8',srgb('#f0fff8'),3.2,4.6,.01,.80,.5,34)
            hm=[emi('hill%d'%i,c) for i,c in enumerate(('#0c2a24','#1c4c44','#48847a'))]
            for i,(y,h) in enumerate(((13,.9),(18,2.2),(24,4.2))): v=[];f=[]; [v.extend([(x*.5-14,y,-1),(x*.5-14,y,-.4+h*(.55+.75*noise.noise(Vector((x*.13+i*7,i*3,0)))))]) for x in range(57)]; [f.append((2*x,2*x+2,2*x+3,2*x+1)) for x in range(56)]; mesh('hill',v,f,hm[i],False)
            a=area((0,12,8),(0,4,0),9,4,1500,srgb('#a8e8d4')); a.visible_glossy=False
            for x in(-3.3,0,3.3): a=area((x,4.6,4.2),(x,2.4,1),1.4,1.4,120,srgb('#8fe0cc')); a.visible_glossy=False
            for x in(-3.3,3.3): lantern((x,2.5,2.42),.85,Au,w['lan'],8,20)
            lm=leafm2('#06200e','#1e5a26','#6aa84e')
            for i in range(15): sx=rnd.choice((-1,1)); fern(lm,(sx*rnd.uniform(2.2,4.9),rnd.uniform(3.0,5.2),rnd.uniform(-.6,-.3)),rnd.uniform(1.0,1.9),(rnd.uniform(.7,1.2),rnd.uniform(-.2,.2),rnd.uniform(-1.1,1.1)),9,i*20)
        if k==2: # roses climb the arch
            lm=leafm2(); R=[bake(rose2(rosem(),(0,0,-50),1,(0,0,0),30+i,30,.9)) for i in range(4)]; Lf=[leaf2(lm,(0,0,-50),1,.33,(0,0,0),i,.10) for i in range(4)]
            for c,ww,h,n in OPN:
                P=cusp(c,ww+.24,h,-.6,n,.04)
                for q in range(150 if c==0 else 80):
                    i=rnd.randrange(len(P)-1); f=rnd.random(); x=P[i][0]+(P[i+1][0]-P[i][0])*f; z=P[i][1]+(P[i+1][1]-P[i][1])*f; g=rnd.gauss(0,.10); d=1 if x>c else -1; x+=g*.8+.05*d; z+=rnd.gauss(0,.09)
                    if q%3==0: inst(rnd.choice(R),(x,1.74+rnd.uniform(-.08,.05),z),(1.35+rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.random()*6),rnd.uniform(.15,.27))
                    else: inst(rnd.choice(Lf),(x,1.78+rnd.uniform(-.06,.05),z),(rnd.uniform(.5,1.6),rnd.uniform(-.6,.6),rnd.random()*6),rnd.uniform(.20,.34))
        if k in(0,3): # marigold strings
            mm=petalmat('mari',[(0,'#5a1400'),(.4,'#c84a02'),(.8,'#ff9410'),(1,'#ffc84a')],'#ffd890',.55,.1,(.3,.12,.02),.22,.2,.2); mw=petalmat('mari2',[(0,'#6a3000'),(.4,'#d88a04'),(1,'#ffe07a')],'#fff0b0',.55,.1,(.3,.12,.02),.22,.2,.2); G=[marigold(mm,1),marigold(mw,2)]
            for g in G: g.location=(0,0,-50)
            def string(P,sc):
                for i,(x,z) in enumerate(P): inst(G[(i//3)%2],(x,1.66+rnd.uniform(-.02,.02),z),(1.4+rnd.uniform(-.6,.6),rnd.uniform(-.6,.6),rnd.random()*6),sc*rnd.uniform(.9,1.1))
            if k==3:
                for x0,x1,z,d in((-5.4,-2.1,3.72,.42),(2.1,5.4,3.72,.42),(-1.9,0,3.66,.30),(0,1.9,3.66,.30)): n=int((x1-x0)/.115); string([(x0+(x1-x0)*i/n,z-d*(1-(2*i/n-1)**2)) for i in range(n+1)],.17)
                for x in(-4.5,-2.1,2.1,4.5): string([(x,3.6-i*.115) for i in range(17)],.16)
            for sx in(-1,1): string([(sx*1.98,3.7-i*.115) for i in range(14 if k==3 else 0)],.15)
        if k in(0,3):
            for x,y in((-2.6,1.2),(-3.4,.9),(2.6,1.2),(3.4,.9),(-4.2,1.25),(4.2,1.25)): diya((x,y,-.60),1.1)
    if layer!='back':
        if layer=='card': CARD(k)
        else:
            bot=place(bottle('#ffffff',.01,q=.4),0,0,0,0)
            for o in list(D.objects):
                if o not in keep and(o.parent==bot or o.name.startswith('bead')): o.visible_camera=False
            s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
        rm_=rockmat(*w['rk'],rough=.34 if k<4 else .14); rock(rm_,(0,0,-.62),2.35,1.15,.62,3)
        l=D.lights.new('p','POINT'); l.energy=8; l.color=srgb(w['gl'])[:3]; l.shadow_soft_size=.5; o=link(D.objects.new('p',l)); o.location=(0,-.95,.75); o.visible_glossy=False
        lm=leafm2()
        def rl(x,y,z,l,rz,i,rx=.35): leaf2(lm,(x,y,z),l,l*.36,(rx,rnd.uniform(-.3,.3),rz),i,.10)
        def bouquet(L,rm):
            for i,(x,y,z,sc,rx,ry,rz,bl) in enumerate(L):
                rose2(rm,(x,y,z),sc,(rx,ry,rz),11+i*3+k,46,bl,int(16*sc),dm)
                for q in range(4): a=rnd.uniform(0,TAU); rl(x+.18*sc*math.cos(a),y+.10,z+.02,sc*rnd.uniform(.55,.85),a-math.pi/2,i*5+q,rnd.uniform(.05,.5))
        if k==0:
            rm=rosem(); bouquet([(-1.24,-.36,.10,.92,1.00,.08,-.40,1),(-.84,-.92,.00,.52,1.05,.2,.6,.8),(-1.88,-.58,-.04,.60,1.0,-.35,-.8,1),(-1.62,.25,.30,.6,.95,-.1,.5,.8)],rm); saffron(saffronmat(),1.26,-.36,-.02,.68,.36,3200,rnd)
            for x,y,z,sc,r in((1.95,-.75,.02,.2,(.4,.5,1.2)),(.12,-1.02,.03,.18,(1.4,.3,.6)),(.5,-1.04,.02,.15,(.2,.3,2)),(-.35,-1.06,.02,.16,(.2,-.3,4))): loosepetal(rm,(x,y,z),sc,r,int(x*9)); 
            for o in D.objects:
                if o.name.startswith('petal'): attr(o,'u',[0]*len(o.data.vertices))
        if k==1:
            wd=woodmat()
            for a_,b_,rr in(((-2.35,.2,.10),(-.80,-.05,.46),.25),((-2.15,-.5,.08),(-.85,.35,.26),.22),((-1.8,-.80,.06),(-.72,-.45,.13),.17),((.82,-.65,.06),(1.55,-.40,.12),.16),((-2.3,-.1,.36),(-1.1,.3,.72),.18),((-2.0,.4,.5),(-1.3,.2,1.05),.12)): splinter(wd,a_,b_,rr,rnd.random()*20)
            # brass incense burner with live coal
            br=metal('brass','#c98a3c',.27); M=[mesh('bu',*loft(rev([(.02,0),(.34,0),(.36,.03),(.30,.07),(.12,.12),(.09,.22),(.13,.28),(.30,.34),(.40,.46),(.42,.60),(.44,.62),(.42,.64),(.37,.61),(.33,.48),(.02,.44)],96,12,.03)),br,ang=40)]
            cm=mat('coal',Base_Color=srgb('#0a0605'),Roughness=.9); t=cm.node_tree; n=nd(cm,'ShaderNodeTexNoise',Scale=9,Detail=5); r=nd(cm,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.50; r.color_ramp.elements[0].color=(0,0,0,1); r.color_ramp.elements[1].position=.66; r.color_ramp.elements[1].color=(1,.33,.03,1); t.links.new(n.outputs['Fac'],r.inputs[0]); P=t.nodes['Principled BSDF']; t.links.new(r.outputs[0],P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value=3.2
            for i in range(26): a=rnd.random()*TAU; q=.31*math.sqrt(rnd.random()); o=rock(cm,(q*math.cos(a),q*math.sin(a),.50+.12*(1-q/.31)+rnd.uniform(-.02,.03)),.075,.065,.07,i*3+1,det=26,rough=.4); o.rotation_euler=(rnd.random(),rnd.random(),rnd.random()*6); M.append(o)
            l=D.lights.new('c','POINT'); l.energy=5; l.color=(1,.26,.05); l.shadow_soft_size=.12; o=link(D.objects.new('c',l)); o.location=(0,-.1,.80); o.visible_glossy=False; M.append(o); place(M,1.62,-.02,-.02,0,1.05)
            am=glass('amb',srgb('#ff9a30'),rough=.05,ior=1.54)
            for x,y,r_ in((-.72,-.86,.075),(-.58,-.95,.05),(.70,-.86,.085),(.86,-.95,.055),(1.12,-.88,.06)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r_,location=(x,y,r_*.75)); c=C.object; c.scale=(1.2,.9,.8); c.rotation_euler=(x,y,3*x); c.data.materials.append(am)
        if k==2:
            rm=rosem([(0,'#160004'),(.32,'#4a0316'),(.66,'#a00a30'),(1,'#ea3a5e')]); pk=rosem([(0,'#3a0410'),(.35,'#a02048'),(.7,'#e87a98'),(1,'#ffd0d8')],sheen='#ffe0e6')
            bouquet([(-1.28,-.25,.12,1.02,1.02,.08,-.25,1),(1.30,-.12,.08,.94,1.0,0,.45,1),(-2.02,-.42,-.04,.66,1.0,-.2,-.6,1),(2.04,-.35,-.05,.68,1.0,.1,.7,.9),(-1.72,.42,.36,.66,.95,.1,.3,.9),(1.78,.42,.34,.6,.95,.1,1.3,.8)],rm); bouquet([(.96,-.86,-.02,.50,1.05,.2,.2,.9),(-.86,-.93,-.03,.44,1.05,.1,.1,.8)],pk)
            for i in range(11): loosepetal(rm if i%3 else pk,(rnd.uniform(-1.6,1.6),rnd.uniform(-1.08,-.8),.02),rnd.uniform(.13,.19),(rnd.uniform(-.3,.4),rnd.uniform(-.3,.3),rnd.random()*6),i)
            for o in D.objects:
                if o.name.startswith('petal'): attr(o,'u',[0]*len(o.data.vertices))
        if k==3:
            sf=saffronmat(); saffron(sf,-1.16,-.40,-.02,.66,.42,3200,rnd); saffron(sf,1.10,-.52,-.02,.50,.26,1800,rnd); lw=woodmat('#5a2c12','#a05c2c','#dca060'); le=woodmat('#9a6a38','#d0a060','#f0c88a'); log(lw,le,(1.30,.15,.13),(2.35,-.10,.16),.15); log(lw,le,(1.45,.35,.36),(2.25,.12,.40),.13); log(lw,le,(1.35,-.42,.10),(2.15,-.50,.11),.10)
            cp=petalmat('croc',[(0,'#f0dcff'),(.35,'#b088e8'),(.8,'#7a3fd0'),(1,'#5a22b0')],'#e8d0ff',.45,.15,(.1,.05,.25),.3,.5,.15); cs=mat('cst',Base_Color=srgb('#e03a06'),Roughness=.45)
            for j,(x,y,z,sc,rx,rz) in enumerate(((-1.75,-.35,.18,.44,.55,.3),(-.72,-.88,.06,.34,.6,-.3),(-2.05,.05,.12,.40,.5,.9),(-1.45,.30,.42,.40,.45,-.4),(1.52,-.80,.05,.32,.62,.4))): # crocus, where saffron comes from
                V=[];F=[];E=[];U=[]
                for q in range(6):
                    a=TAU*q/6; M_=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(.95 if q%2 else .72,3,'X'); o=len(V)
                    for i in range(15):
                        t=i/14; ww=.24*math.sin(math.pi*min(.99,(t*.9+.05)**1.25))**.8
                        for h in range(13): u=h/6-1; V.append(M_@Vector((u*ww,t,.5*u*u*ww+.25*t*t))); E.append(t); U.append(u+q*3)
                    F+=[(o+i*13+h,o+i*13+h+1,o+i*13+h+14,o+i*13+h+13) for i in range(14) for h in range(12)]
                ob=mesh('croc',V,F,cp); attr(ob,'e',E); attr(ob,'u',U); so=ob.modifiers.new('s','SOLIDIFY'); so.thickness=.01; so.offset=0; P=[ob]
                for q in range(3): a=TAU*q/3+.4; c=D.curves.new('sg','CURVE'); c.dimensions='3D'; c.bevel_depth=.022; p=c.splines.new('BEZIER'); p.bezier_points.add(2); [setattr(p.bezier_points[i],'co',v) for i,v in enumerate(((0,0,.1),(.08*math.cos(a),.08*math.sin(a),.5),(.24*math.cos(a),.24*math.sin(a),.80)))]; [setattr(b,'handle_left_type','AUTO') or setattr(b,'handle_right_type','AUTO') for b in p.bezier_points]; c.materials.append(cs); P.append(link(D.objects.new('sg',c)))
                place(P,x,y,z,(rx,.1*(-1)**j,rz),sc)
        if k==4:
            lt=lotm(); cm=mat('st4',Base_Color=srgb('#ffc53a'),Roughness=.5,Emission_Color=srgb('#ffb020'),Emission_Strength=.25); pm=leafm2('#04140c','#12402e','#3a8060',.25)
            for i,(x,y,z,sc,rx,ry,rz,op) in enumerate(((-1.32,-.30,.06,.76,.52,.05,.2,1),(1.34,-.22,.05,.70,.50,-.08,.9,.95),(.94,-.95,.02,.36,.55,.1,.3,.8),(-2.08,-.40,-.02,.46,.5,.15,1.4,.85),(2.12,-.45,-.03,.46,.5,-.2,2.0,.9),(-.92,-.98,0,.28,.5,0,.5,.6))): lotus2(lt,cm,(x,y,z),sc,(rx,ry,rz),i+1,op,dm,int(12*sc))
            for i,(x,y,z,r) in enumerate(((-1.75,-.75,.02,.36),(1.75,-.78,.02,.34),(.55,-1.02,.012,.17),(-1.0,-.55,.03,.3))): pad(pm,(x,y,z),r,i*2.1,i)
        if k==5:
            tc=mat('terra',Base_Color=srgb('#9a4a22'),Roughness=.72); bumped(tc,9,.25,6,.02); 
            def pot(x,y,z,sc,rot): O=[mesh('pot',*loft(rev([(.02,0),(.20,0),(.24,.03),(.42,.24),(.46,.42),(.38,.60),(.24,.70),(.22,.76),(.29,.84),(.30,.88),(.27,.88),(.19,.78),(.20,.70),(.34,.58),(.41,.42),(.02,.10)],96)),tc,ang=50)]; O+=[mesh('ln',*loft(rev([(r-.004,h-.01),(r+.008,h-.01),(r+.008,h+.01),(r-.004,h+.01)],96)),mat('wh',Base_Color=srgb('#e8d8b8'),Roughness=.8)) for r,h in((.452,.36),(.460,.42),(.452,.48))]; return place(O,x,y,z,rot,sc)
            pot(1.55,.02,-.02,1.0,(0,0,0)); pot(1.02,-.72,.16,.44,(1.35,.0,.9)); pot(2.10,-.45,-.05,.60,(0,.12,1)); lm5=leafm2('#06200e','#1e6a2a','#7ac05a')
            for i in range(13): a=rnd.uniform(-1.1,1.1); fern(lm5,(-1.45+rnd.uniform(-.35,.35),.05+rnd.uniform(-.35,.25),.0),rnd.uniform(.75,1.25),(rnd.uniform(.55,1.25),rnd.uniform(-.2,.2),a),9,i*20)
            for i in range(9): leaf2(lm5,(rnd.uniform(-2.0,-.75),rnd.uniform(-1.0,-.6),.02),rnd.uniform(.25,.42),.12,(rnd.uniform(.0,.25),rnd.uniform(-.2,.2),rnd.random()*6),i,.06)
            jm=mat('jm',Base_Color=srgb('#f7f2e6'),Roughness=.45,Subsurface_Weight=.25,Subsurface_Radius=(.1,.08,.05),Subsurface_Scale=.2); jc=mat('jc',Base_Color=srgb('#e0a018'),Roughness=.6)
            for x,y,z,sc,ro,sd in((-1.10,-.72,.12,.26,(.9,.2,-.4),1),(-1.62,-.62,.22,.28,(1.0,-.1,.3),2),(-.70,-.98,.05,.18,(.7,.1,.1),3),(-1.98,-.35,.40,.24,(1.0,.2,.5),4)): jasmine(jm,jc,(x,y,z),sc,ro,sd)
        if k in(4,5):
            P=[(Vector((rnd.uniform(-1.8,1.8),rnd.uniform(-1.04,-.5),.012)),Vector((0,0,1))) for i in range(130)]; drops(dm,P,rnd,.016)
        studio(1.6,fill=w['f'],sc=srgb(w['sp']) if w['sp'] else None)
    stagecam(16 if layer=='back' else 11 if layer=='card' else 7); return s
def fgl(k,res,spp):
    """soft flowers right in front of the lens; the page slides them past the camera"""
    s,bg=begin(res,spp); w=WW[k]; rnd=random.Random(5+k); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; lm=leafm2(); Y=-6.4
    def ros(L,rm):
        for i,(x,z,sc,rx,ry,rz) in enumerate(L):
            rose2(rm,(x,Y+.1*i,z),sc,(rx,ry,rz),50+i,40,1)
            for q in range(4): a=rnd.random()*TAU; leaf2(lm,(x+.25*sc*math.cos(a),Y+.35,z+.25*sc*math.sin(a)),sc*.8,sc*.3,(1.3,rnd.uniform(-.5,.5),a-1.57),q,.1).rotation_euler=(math.pi/2,0,a-1.57)
    if k in(0,2): ros([(-1.98,.72,.52,1.2,.2,.3),(-1.55,.46,.36,1.1,.1,1.3),(2.05,.52,.46,1.2,-.3,.9)]+([(1.95,2.62,.44,1.9,-.2,.2),(-2.02,2.60,.36,1.9,.2,.2)] if k==2 else []),rosem())
    if k==1:
        wd=woodmat(); [splinter(wd,(x0,Y,z0),(x1,Y+.3,z1),r,i*3) for i,(x0,z0,x1,z1,r) in enumerate(((-2.4,.75,-1.35,.42,.13),(-2.4,.45,-1.2,.30,.12),(1.45,.36,2.5,.80,.14)))]
    if k==3:
        mm=petalmat('mari',[(0,'#5a1400'),(.4,'#c84a02'),(.8,'#ff9410'),(1,'#ffc84a')],'#ffd890',.55,.1,(.3,.12,.02),.22,.2,.2); G=marigold(mm,1); G.location=(0,0,-50)
        for x,n in((-1.95,9),(-1.70,6),(1.98,8),(1.74,5)):
            for i in range(n): inst(G,(x+rnd.uniform(-.015,.015),Y,2.85-i*.13),(1.4+rnd.uniform(-.6,.6),rnd.uniform(-.6,.6),rnd.random()*6),.19)
        for x,z in((-1.95,.50),(-1.68,.42),(2.0,.46),(-2.05,.70)): inst(G,(x,Y,z),(1.1,.2,x),.36)
    if k==4:
        lt=lotm(); cm=mat('st4',Base_Color=srgb('#ffc53a'),Roughness=.5); lotus2(lt,cm,(-1.95,Y,.42),.56,(.55,.15,.3),1); lotus2(lt,cm,(2.05,Y,.38),.48,(.5,-.2,1.3),2); pm=leafm2('#04140c','#12402e','#3a8060'); pad(pm,(-1.2,Y,.38),.4,1,1)
    if k==5:
        for i in range(9): sx=-1 if i<5 else 1; fern(lm,(sx*2.25,Y+rnd.uniform(-.2,.3),2.75+rnd.uniform(-.1,.1)),rnd.uniform(.8,1.2),(-1.9+rnd.uniform(-.3,.3),0,sx*rnd.uniform(-.5,.3)),9,i*9)
        for i in range(5): sx=-1 if i<3 else 1; fern(lm,(sx*2.1,Y,.35),rnd.uniform(.6,.9),(1.1,0,sx*rnd.uniform(-.5,.9)),9,i*9+3)
    spot((-3.4,-7.8,4.6),(-1.9,Y,1.0),130,w['key'],70,.3); spot((3.4,-7.8,4.6),(1.9,Y,1.0),130,w['key'],70,.3); spot((-1.0,-3.6,2.6),(-1.9,Y,.7),150,w['rim'],70); spot((1.0,-3.6,2.6),(1.9,Y,.7),150,w['rim'],70)
    stagecam(.42); return s
def gemcol(e,col):
    for o in e.children:
        if o.name.startswith('gem'): P=o.data.materials[0].node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value=srgb(col); P.inputs['Emission Color'].default_value=srgb(col); P.inputs['Emission Strength'].default_value=.25
L5=[('#c8641a',7,'#ffa040',1.6),('#f01030',4.6,'#ff4058',1.7),('#ffa010',4.6,'#ffc050',1.6),('#1a3cf0',3.6,'#5c80ff',2.2),('#18a8a4',3.6,'#4ae0dc',1.6)]
def newrose(fn):
    """old scenes (gift box, ingredients) get the new flower"""
    import rooh
    rooh.rosemat=lambda *a,**k:rosem(); rooh.rose=lambda m,l,sc,rot,seed=0,full=1.0:rose2(m,l,sc,rot,seed,46,full,int(18*sc),dewmat()); lp=rooh.loosepetal
    def lpt(*a,**k): o=lp0(*a,**k); attr(o,'u',[0]*len(o.data.vertices)); return o
    lp0=lp; rooh.loosepetal=lpt; rooh.start=begin; p=fn(); rooh.loosepetal=lp0; p(0)
def boxed():
    s,bg=begin((1400,780),16); rnd=random.Random(5); backdrop('#040201','#4a2814',.2,1.0,5,5.5,.9); st=stone('gr','#140b07','#33201a','#5e3f2c',.42); rock(st,(0,.6,-.6),5.6,3.4,.6,31,rough=.07,det=260); H=1.86
    bx=mat('box',Base_Color=srgb('#0f0a0b'),Roughness=.38,Specular_IOR_Level=.5,Coat_Weight=.3,Coat_Roughness=.3); bumped(bx,220,.08,3,.003); fo=petalmat('velvet',[(0,'#1c0206'),(1,'#4a0612')],'#ff6070',.8,.0,(.1,.1,.1),0,.05,.8); Au=metal('goldp2','#f2b455',.22); B0=set(D.objects)
    for q in((-H,H,-.85,.85,0,.10),(-H,H,-.85,-.79,0,.46),(-H,H,.79,.85,0,.46),(-H,-H+.06,-.85,.85,0,.46),(H-.06,H,-.85,.85,0,.46)): box(*q,bx,.012)
    box(-H+.06,H-.06,-.79,.79,.08,.26,mat('vel',Base_Color=srgb('#2a040b'),Roughness=.9,Sheen_Weight=.8),.03); box(-H-.004,H+.004,-.856,-.853,.36,.375,Au,.001)
    rig=place(set(D.objects)-B0,0,0,0,0)
    for i,l in enumerate(L5):
        b=place(bottle(l[0],l[1],q=.45),(i-2)*.68,-.66,.40,(-math.pi/2+.10,0,0),.50); b.parent=rig; gemcol(b,l[2]); g=glow((0,0,0),.34,.42,srgb(l[2]),l[3],.8); g.parent=rig; g.location=((i-2)*.68,-.30,.272); g.rotation_euler=(-math.pi/2,0,0)
    LD=set(D.objects); box(-H-.03,H+.03,-.03,.03,0,1.74,bx,.012); box(-H-.03,H+.03,-.36,0,1.70,1.74,bx,.01); box(-H-.03,-H+.01,-.36,0,0,1.74,bx,.01); box(H-.01,H+.03,-.36,0,0,1.74,bx,.01); t=text('ROOH',.46,Au,(0,-.034,.68),.003,space=1.12); lotus(Au,(0,-.036,.98),.28,(math.pi/2,0,0))
    P=cusp(0,.80,.92,.22,9,.07); f=trim(P+[P[0]],.008,Au,-.034)
    lid=place(set(D.objects)-LD,0,.90,.30,(-.80,0,0)); lid.parent=rig; rig.rotation_euler=(0,0,-.26); rig.location=(0,.1,.02)
    rm=rosem(); lm=leafm2(); dm=dewmat(); rose2(rm,(-2.42,-.70,.12),.52,(.75,.1,.3),3,46,1,16,dm); rose2(rm,(-2.02,-1.22,.05),.36,(.7,.2,1.3),4,44,.9,10,dm); [leaf2(lm,(-2.5+.2*i,-.8,.05),.5,.17,(.2,0,1.1+i*.9),i,.1) for i in range(4)]
    for x,y,sc,ro in((1.95,-1.0,.30,(.35,-.2,1.1)),(2.35,-.45,.28,(.2,.4,2.4)),(1.35,-1.45,.26,(-.2,.2,.2)),(-1.25,-1.45,.26,(.2,.2,3))): o=loosepetal(rm,(x,y,.06),sc,ro,int(x*7+20)); attr(o,'u',[0]*len(o.data.vertices))
    studio(1.25,WHT,WHT,1.0,2.0); a=area((0,-1.0,4.2),(0,0,.4),2.4,1.0,110,WHT); a.visible_transmission=False; cam=camera(41,4); cam.data.shift_x=.19; aim(cam,(0,-6.5,6.7),(0,.72,.50),(0,-.3,.4)); return s
def finale():
    s=world2(0,'back',(2560,1200),16); rnd=random.Random(3); m=stone('dais','#1a0e07','#4a2d18','#8a5c34',.35); box(-4.1,4.1,-.75,.65,-.62,-.30,m,.03); box(-3.6,3.6,-.52,.62,-.30,-.02,m,.03); Au=metal('g3','#f0b050',.25); box(-4.11,4.11,-.765,-.75,-.40,-.375,Au,.002); box(-3.61,3.61,-.535,-.52,-.11,-.085,Au,.002)
    for i,l in enumerate(L5): x=(i-2)*1.42; sc=(.74,.86,1.0,.86,.74)[i]; e=place(bottle(l[0],l[1],q=.6),x,.12,-.02,0,sc); relight(e,l[2],l[3],.50,.72); gemcol(e,l[2])
    for sx in(-1,1): spot((sx*2.6,-4.2,3.0),(sx*3.5,-.5,.1),320,'#ffd8b8',40,.2)
    rm=rosem(); lm=leafm2(); dm=dewmat()
    for i,(x,y,z,sc,r) in enumerate(((-3.55,-.60,-.18,.62,.3),(-3.95,-.35,-.05,.48,1.2),(-3.05,-.86,-.36,.44,2),(3.55,-.60,-.18,.60,.8),(3.98,-.35,-.05,.46,.1),(3.08,-.86,-.36,.42,1.6))):
        rose2(rm,(x,y,z),sc,(1.0,0,r),60+i,46,1,12,dm)
        for q in range(3): a=rnd.random()*TAU; leaf2(lm,(x+.2*sc*math.cos(a),y+.1,z),sc*.75,sc*.26,(.4,0,a),q,.1)
    for i in range(26): x=rnd.uniform(-2.9,2.9); f=rnd.random()<.5; o=loosepetal(rm,(x,rnd.uniform(-.50,-.40) if f else rnd.uniform(-.74,-.58),.0 if f else -.285),rnd.uniform(.12,.18),(rnd.uniform(-.2,.4),rnd.uniform(-.3,.3),rnd.random()*6),i); attr(o,'u',[0]*len(o.data.vertices))
    studio(1.5,fill=1.2); cam=camera(50,2.6); aim(cam,(0,-13.2,1.55),(0,0,1.18),(0,0,.9)); return s
def room(col,far,p=1): 
    s,bg=begin((1080,1350),16); st=stone('st',*WW[1]['st'],.7); ar=stone('ar',*WW[0]['ar'],.55); poly('w',[[(-9,-2),(9,-2),(9,9),(-9,9)],cusp(.9,1.15,1.5,-1,9)],.2,.03,st,2.6); backdrop(far[0],far[1],.9,1.4,3.2,6,far[2]); farjali(st,4.6,.52); trim(cusp(.9,1.18,1.5,-1,9),.018,metal('ga','#f0b050',.25),2.38); water(-.02,'#0e0704',.22,.12,3); spot((-3.5,-2.5,5),(0,.3,.4),620,col,55,.3,True); spot((3.4,1.2,3.6),(0,0,.5),420,'#ff8a3a',55,.2,True); a=area((0,-4.5,3.5),(0,0,.6),2.2,1.6,90,srgb('#ffe0c0')); spot((-4,1,4),(-2,2.5,1.6),260,'#ffb070',60); global br; br=metal('brass','#d09a48',.24); return s
def craft(k):
    rnd=random.Random(9+k)
    if k==0: # brass bowl of roses before sunrise
        s=room('#ffc8a0',('#1a0508','#ff9a5a',1.1)); mesh('urli',*loft(rev([(.02,0),(.42,0),(.46,.03),(.42,.07),(.78,.20),(1.12,.44),(1.22,.60),(1.34,.62),(1.35,.66),(1.22,.68),(1.05,.48),(.02,.30)],160)),br,ang=40); rm=rosem(); pk=rosem([(0,'#3a0410'),(.35,'#a02048'),(.7,'#e87a98'),(1,'#ffd0d8')],sheen='#ffe0e6'); dm=dewmat(); lm=leafm2(); n=0
        for r,c,sc in((0,1,.62),(.60,6,.54),(1.0,10,.40)):
            for i in range(c): a=TAU*i/c+r*3; n+=1; rose2(pk if n%4==0 else rm,(r*math.cos(a),r*math.sin(a),.66+.26*(1-r)-(.04 if r>.9 else 0)),sc*rnd.uniform(.9,1.1),(.62-.42*r*math.sin(a),.42*math.cos(a)*r,rnd.random()*6),n,42,1,8,dm)
        for i in range(14): a=rnd.uniform(-2.9,-.2); q=rnd.uniform(1.35,2.0); o=loosepetal(rm if i%3 else pk,(q*math.cos(a),q*math.sin(a),.02),rnd.uniform(.18,.26),(rnd.uniform(-.2,.4),rnd.uniform(-.3,.3),rnd.random()*6),i); attr(o,'u',[0]*len(o.data.vertices))
        cam=camera(58,2.8); aim(cam,(-.5,-7.0,4.7),(0,.42,.92),(0,-.6,.8))
    if k==1: # the copper still: deg, bamboo pipe, bhapka
        s=room('#ffc090',('#0c0402','#d8702a',.9)); cu=metal('cu','#c8683a',.26); bumped(cu,7,.12,3,.02); cl=mat('clay',Base_Color=srgb('#5a2e18'),Roughness=.85); bumped(cl,8,.5,7,.03); x0=-.55
        mesh('oven',*loft(rev([(.02,0),(1.0,0),(1.02,.10),(.94,.50),(.90,.62),(.70,.64),(.68,.2),(.02,.1)],96)),cl).location=(x0,.2,0); mesh('deg',*loft(rev([(.02,.42),(.45,.44),(.80,.66),(.94,1.0),(.88,1.32),(.62,1.56),(.44,1.66),(.42,1.84),(.52,1.90),(.52,1.95),(.02,1.95)],128)),cu,ang=50).location=(x0,.2,0); mesh('lid',*loft(rev([(.02,1.90),(.50,1.93),(.52,2.0),(.46,2.06),(.34,2.20),(.14,2.28),(.10,2.36),(.15,2.42),(.02,2.46)],96)),cu,ang=50).location=(x0,.2,0); mesh('seal',*loft(rev([(.40,1.86),(.56,1.88),(.58,1.96),(.52,2.02),(.40,2.0)],96)),cl).location=(x0,.2,0)
        mesh('mouth',*loft([[(x,z,0) for x,z in cusp(0,.26,.22,0,5,.05)],[(x,z,.06) for x,z in cusp(0,.26,.22,0,5,.05)]]),emi('fire','#ffa22c',1.15)).rotation_euler=(math.pi/2,0,0); D.objects['mouth'].location=(x0,-.80,.02); l=D.lights.new('fi','POINT'); l.energy=60; l.color=(1,.32,.06); l.shadow_soft_size=.15; o=link(D.objects.new('fi',l)); o.location=(x0,-1.2,.25); wd=woodmat(); [splinter(wd,(x0+dx,-1.75,.06),(x0+dx*.4,-.80,.14),.07,i*3) for i,dx in enumerate((-.25,.02,.3))]
        bm=mat('bam',Base_Color=srgb('#b8853c'),Roughness=.45); c=D.curves.new('pipe','CURVE'); c.dimensions='3D'; c.bevel_depth=.062; p=c.splines.new('BEZIER'); p.bezier_points.add(2)
        for i,v in enumerate(((x0+.28,.2,2.20),(.55,.05,2.02),(1.42,-.1,.98))): b=p.bezier_points[i]; b.co=v; b.handle_left_type=b.handle_right_type='AUTO'
        c.materials.append(bm); link(D.objects.new('pipe',c)); mesh('bh',*loft(rev([(.02,.12),(.30,.14),(.46,.36),(.42,.62),(.18,.80),(.11,.90),(.11,1.02),(.15,1.05),(.02,1.05)],96)),cu,ang=50).location=(1.42,-.1,0); mesh('tub',*loft(rev([(.02,0),(.60,0),(.72,.42),(.75,.45),(.69,.45),(.62,.36),(.02,.34)],96)),cl).location=(1.42,-.1,0); rm=rosem(); [rose2(rm,(x,y,z),sc,(1.0,0,x),i,44,1) for i,(x,y,z,sc) in enumerate(((.45,-1.15,.10,.36),(.82,-1.35,.05,.28),(.18,-1.5,.04,.24)))]
        cam=camera(56,3.2); aim(cam,(.3,-9.6,2.1),(.32,0,1.16),(0,-.5,1.0))
    if k==2: # resting: glass on a dark shelf
        s=room('#ffd0a0',('#0c0402','#c8702a',.7)); wd=woodmat('#120804','#3a1c0c','#7a4522'); box(-2.6,2.6,-.5,.7,-.12,0,wd,.02); box(-2.6,2.6,.0,1.0,1.42,1.54,wd,.02); [box(x-.06,x+.06,.1,1.0,-.1,3.2,wd,.02) for x in(-1.95,1.95)]; G=glass('dg',(1,.985,.96,1),shadow=.92)
        def dec(x,y,z,sc,col,d,h=1.0,fl=.7):
            out=[(.02,0),(.27,0),(.31,.03),(.33,.20),(.33,.55*h),(.24,.74*h),(.10,.86*h),(.085,1.02*h),(.13,1.05*h),(.13,1.08*h)]; inn=[(.06,1.08*h),(.055,.88*h),(.20,.72*h),(.29,.54*h),(.29,.10),(.25,.06),(.01,.06)]; O=[mesh('dc',*loft(rev(out+inn,64)),G,ang=60)]; lv=.10+(.54*h-.10)*fl; O.append(mesh('dl',*loft(rev([(.01,.066),(.246,.066),(.286,.105),(.286,lv),(.01,lv)],64)),glass('dq',ior=1.36,vol=srgb(col),dens=d),ang=60)); O.append(mesh('st',*loft(rev([(.01,.98*h),(.056,.98*h),(.06,1.09*h),(.12,1.10*h),(.14,1.16*h),(.12,1.24*h),(.05,1.30*h),(.01,1.32*h)],48)),br,ang=40)); e=place(O,x,y,z,0,sc); g=glow((0,.42,.36),.30,.34,srgb(col),2.2,.8); g.parent=e
        for x,y,z,sc,c,d,h,f in((-1.25,.05,0,.98,'#c8641a',6,1,.8),(-.45,-.05,0,1.12,'#ffa628',3,1.05,.7),(.42,0,0,1.0,'#e01838',4,1.15,.9),(1.22,.05,0,.92,'#ffb030',3,1,.55),(-1.35,.5,1.54,.8,'#ffa628',3,1,.6),(-.62,.5,1.54,.88,'#d0701c',6,1.1,.8),(.15,.5,1.54,.8,'#ffa628',3,1,.7),(.9,.5,1.54,.9,'#e01838',4,1,.5),(1.55,.5,1.54,.76,'#c8641a',5,1,.8)): dec(x,y,z,sc,c,d,h,f)
        diya((-.02,-.42,0),.8); diya((.84,-.44,0),.7); cam=camera(62,2.8); aim(cam,(-.4,-9.4,1.95),(0,0,1.22),(0,-.05,.6))
    return s
def sprite(k):
    """one whole flower on nothing, for the floods"""
    s,bg=begin((640,640),32); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; bg.inputs[1].default_value=.35; dm=dewmat()
    if k<3: rose2([rosem,lambda:rosem([(0,'#160004'),(.32,'#4a0316'),(.66,'#a00a30'),(1,'#ea3a5e')]),lambda:rosem([(0,'#3a0410'),(.35,'#a02048'),(.7,'#e87a98'),(1,'#ffd0d8')],sheen='#ffe0e6')][k](),(0,0,-.35),1.0,((0,.25,0),(.5,-.2,1),(.25,.35,2))[k],90+k,46,1,16,dm); R=.98
    if k in(3,4): lotus2(lotm(),mat('st4',Base_Color=srgb('#ffc53a'),Roughness=.5,Emission_Color=srgb('#ffb020'),Emission_Strength=.25),(0,0,-.3),1.0,((.0,.15,0),(.75,0,.4))[k-3],k,1,dm,10); R=1.22
    if k==5: marigold(petalmat('mari',[(0,'#5a1400'),(.4,'#c84a02'),(.8,'#ff9410'),(1,'#ffc84a')],'#ffd890',.55,.1,(.3,.12,.02),.22,.2,.2),1).rotation_euler=(.3,.2,0); R=.66
    if k==6: jasmine(mat('jm',Base_Color=srgb('#f7f2e6'),Roughness=.45,Subsurface_Weight=.25,Subsurface_Radius=(.1,.08,.05),Subsurface_Scale=.2),mat('jc',Base_Color=srgb('#e0a018'),Roughness=.6),(0,0,0),1.0,(.2,.2,0),1); R=1.12
    if k==7: fern(leafm2('#06200e','#1e6a2a','#7ac05a'),(0,-1.0,0),2.0,(0,0,0),12,3); R=1.12
    for p,e,c in(((-3,2.5,5),520,'#ffe8d0'),((3.4,-1,3.2),260,'#ffffff'),((0,-4,2.5),160,'#ffd8c0')): spot(p,(0,0,0),e,c,60,.5,True)
    c=D.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=R*2; o=link(D.objects.new('c',c)); o.location=(0,0,8); C.scene.camera=o; return s
def wide(k):
    s=craft(k); c=C.scene.camera; c.data.lens*=.64; c.data.shift_x=-.20; c.data.dof.aperture_fstop=9; return s
STILL=dict([(f'spr{k}',(lambda k=k:sprite(k),(640,640))) for k in range(8)]+[(f'wide{k}',(lambda k=k:wide(k),(2560,1440))) for k in range(3)],box=(boxed,(2560,1440)),ing=(lambda:newrose(ingredients),(2560,1440)),fin=(finale,(2560,1200)),craft0=(lambda:craft(0),(1080,1350)),craft1=(lambda:craft(1),(1080,1350)),craft2=(lambda:craft(2),(1080,1350)))
def shoot(f): render(f)
if __name__=='__main__':
    import time
    a=sys.argv[1:]; res=tuple(map(int,a[0].split('x'))); spp=int(a[1]); out=a[2]
    for job in a[3:]:
        t=time.time()
        if job in STILL: fn,r2=STILL[job]; fn(); k=res[0]/2560; C.scene.render.resolution_x,C.scene.render.resolution_y=[int(v*k*(1 if r2[0]>2000 else 1.4)) for v in r2] if r2[0]!=640 else (640,640); C.scene.cycles.samples=spp; shoot(f'{R_}{out}{job}.png')
        else:
            n,k=job.rsplit('-',1); (fgl(int(k),res,spp) if n=='fg' else world2(int(k),n,res,spp)); shoot(f'{R_}{out}{n}{k}.png')
        print('R',job,round(time.time()-t),flush=True)
