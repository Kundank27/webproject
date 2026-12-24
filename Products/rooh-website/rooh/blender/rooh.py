import sys; sys.path.insert(0,'/home/claude/rooh/src')
from base import *
import base
R_='/home/claude/rooh/r/'
TAU=2*math.pi
def grid(name,fn,nu,nv,m,closeu=False,smooth=True):
    v=[];f=[]
    for i in range(nv+1):
        for j in range(nu+(0 if closeu else 1)): v.append(fn(j/nu,i/nv))
    n=nu+(0 if closeu else 1)
    for i in range(nv):
        for j in range(nu): k=(j+1)%n if closeu else j+1; f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    return mesh(name,v,f,m,smooth)
# ---------- gold filigree
def goldmat(dark=True):
    m=metal('gold','#f0b050',.2); 
    if dark:
        t=m.node_tree; a=nd(m,'ShaderNodeAttribute',attribute_name='h'); r=nd(m,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.12; e[0].color=srgb('#5a2c0c'); e[1].position=.5; e[1].color=srgb('#f5b95c'); P=t.nodes['Principled BSDF']; t.links.new(a.outputs['Fac'],r.inputs[0]); t.links.new(r.outputs[0],P.inputs['Base Color'])
        q=nd(m,'ShaderNodeMapRange'); q.inputs['To Min'].default_value=.55; q.inputs['To Max'].default_value=.17; t.links.new(a.outputs['Fac'],q.inputs[0]); t.links.new(q.outputs[0],P.inputs['Roughness'])
    return m
def ridge(d,w): return math.exp(-(d/w)**2)
def motif(x,y):
    """arabesque tile, x,y in -.5..0.5: ogee frame, five petal flower, four curls"""
    h=0; ay=abs(y); ax=abs(x)
    ogee=.40*(math.cos(math.pi*min(1,ay/.5))*.5+.5)**.8+.045; h=max(h,ridge(ax-ogee,.048))
    r=math.hypot(x,y-.02); a=math.atan2(y-.02,x); pet=.115+.045*math.cos(5*a+math.pi/2*5); h=max(h,ridge(r-pet,.036),ridge(r,.05))
    for sx in(-1,1):
        for cy,s in((.245,1),(-.235,-1)):
            dx=(x*sx-.105); dy=(y-cy)*s; rr=math.hypot(dx,dy); aa=(math.atan2(dy,dx)+math.pi)/TAU; k=min(abs(rr-.026*(aa+n)) for n in(0,1,2,3)); 
            if rr<.098: h=max(h,ridge(k,.0115))
    for sx in(-1,1):
        for sy in(-1,1):
            dx=x-.5*sx; dy=y-.0*sy; rr=math.hypot(dx,dy); h=max(h,ridge(rr,.065),ridge(rr-.125,.028))
    return min(1,h)
def filigree(name,prof,nu,nv,cols,rows,amp,m):
    """prof(t)->(r,z), outward displaced by the motif, stagger rows"""
    H=[]
    v=[];f=[]
    P=[prof(i/nv) for i in range(nv+1)]
    for i in range(nv+1):
        a=P[max(0,i-1)]; b=P[min(nv,i+1)]; tx,tz=b[0]-a[0],b[1]-a[1]; L=math.hypot(tx,tz) or 1; nr,nz=tz/L,-tx/L; r,z=P[i]; t=i/nv*rows; row=int(min(rows-1e-6,t)); y=t-row-.5
        for j in range(nu):
            u=j/nu*cols+(.5 if row%2 else 0); h=motif((u%1)-.5,y); fade=min(1,8*min(i/nv,1-i/nv)); h*=fade; H.append(h); th=TAU*j/nu; d=amp*(h-.25); v.append(((r+nr*d)*math.cos(th),(r+nr*d)*math.sin(th),z+nz*d))
    for i in range(nv):
        for j in range(nu): k=(j+1)%nu; f.append((i*nu+j,i*nu+k,(i+1)*nu+k,(i+1)*nu+j))
    o=mesh(name,v,f,m); at=o.data.attributes.new('h','FLOAT','POINT'); at.data.foreach_set('value',H); return o
def beads(r,z,n,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=s); b=C.object; b.data.shade_smooth(); b.data.materials.append(m); d=b.data
    for i in range(n): o=b if i==0 else link(D.objects.new('bead',d)); o.location=(r*math.cos(TAU*i/n),r*math.sin(TAU*i/n),z)
# ---------- the bottle. z=0 base, about 2.28 tall
def bottle(liq='#ffa628',dens_=3.0,tint=(1,.985,.95,1),q=1.0,logo=False):
    start=set(D.objects)
    G=glass('gl',tint,shadow=.92); W2,DD,ch=.70,.46,.20
    def oct8(w,d,c):
        w*=.80; d*=.92; c*=.84
        return [(w,-d+c),(w,d-c),(w-c,d),(-w+c,d),(-w,d-c),(-w,-d+c),(-w+c,-d),(w-c,-d)]
    def sub(P,k): return [(P[i][0]+(P[(i+1)%8][0]-P[i][0])*j/k,P[i][1]+(P[(i+1)%8][1]-P[i][1])*j/k) for i in range(8) for j in range(k)]
    # outer shell: eight sides, cut foot, sloped shoulder. every ring has 32 points, middles pushed in or out make the facets
    def ring(w,d,c,z,mid=0,zz=0):
        P=sub(oct8(w,d,c),4); out=[]
        for i,(x,y) in enumerate(P): k=(0,.5,1,.5)[i%4]; s=1+mid*k; out.append((x*s,y*s,z+zz*k))
        return out
    O=[ring(.52,.32,.15,0),ring(.60,.38,.17,.018),ring(.70,.46,.20,.17,-.035,.05),ring(.725,.48,.205,.30,.0,.07),ring(.70,.46,.20,.42,0,.03),ring(.70,.46,.20,1.10,0,.0),ring(.725,.48,.205,1.17,0,.0),ring(.685,.45,.20,1.235,0,.02),ring(.30,.27,.105,1.43),ring(.27,.25,.10,1.47)]
    def gem(s,z): # inner cavity: turned rings give long diamond facets
        return z
    N=8; inn=[]
    for w,d,z,ph in((.27,.19,.25,0),(.45,.32,.45,.5),(.475,.34,.78,0),(.45,.325,1.10,.5),(.20,.17,1.34,0)):
        inn.append([(w*math.cos(TAU*(i+ph)/N)*1.0,d*math.sin(TAU*(i+ph)/N),z) for i in range(N)])
    def tri(R,flip): # antiprism strips
        v=[p for r in R for p in r]; f=[tuple(range(N))[::-1]]
        for k in range(len(R)-1):
            for i in range(N):
                a=k*N+i; b=k*N+(i+1)%N; c=a+N; d=b+N
                f+= [(a,b,c),(b,d,c)] if k%2==0 else [(a,b,d),(a,d,c)]
        f.append(tuple(range((len(R)-1)*N,len(R)*N))); return v,[x[::-1] for x in f] if flip else f
    mesh('body',*join(loft(O),tri(inn,True)),G,False)
    L=[[(x*1.005,y*1.007,z) for x,y,z in r] for r in inn]; L=L[:4]; mesh('liq',*tri(L,False),glass('lq',ior=1.36,vol=srgb(liq),dens=dens_),False)
    Au=metal('goldp','#f2b455',.16); F=goldmat()
    mesh('n0',*loft(rev([(r,z) for r,z in((.02,1.45),(.285,1.45),(.30,1.462),(.30,1.50),(.285,1.512),(.255,1.52),(.255,1.55),(.275,1.56),(.28,1.572),(.275,1.584),(.25,1.59),(.02,1.59))],96)),Au,ang=35)
    filigree('collar',lambda t:(.245+.012*math.sin(math.pi*t),1.585+.20*t),int(420*q),int(60*q),14,1,.022,F)
    mesh('n1',*loft(rev([(.02,1.775),(.262,1.775),(.28,1.785),(.285,1.80),(.28,1.815),(.262,1.822),(.23,1.828),(.23,1.85),(.262,1.856),(.268,1.868),(.262,1.88),(.02,1.885)],96)),Au,ang=35); beads(.272,1.842,40,.0125,Au); beads(.292,1.536,44,.012,Au)
    def dome(t):  # onion
        a=t; r=.255+.125*math.sin(min(1,a/.42)*math.pi/2) if a<.42 else .38*max(0,math.cos((a-.42)/.58*math.pi/2))**.72; r=max(r,.035); return r,1.88+.62*(a**.93)
    filigree('dome',dome,int(1200*q),int(560*q),9,4,.034,F)
    mesh('fin',*loft(rev([(.02,2.47),(.075,2.475),(.085,2.49),(.075,2.505),(.045,2.515),(.04,2.535),(.062,2.55),(.066,2.565),(.02,2.57)],64)),Au,ang=35)
    sap=mat('sap',Base_Color=srgb('#1a2f9c'),Roughness=.06,Coat_Weight=1,Emission_Color=srgb('#3050c0'),Emission_Strength=.05); gv=[[(r*math.cos(TAU*(i+ph)/10),r*math.sin(TAU*(i+ph)/10),z) for i in range(10)] for r,z,ph in((.03,2.555,0),(.062,2.60,.5),(.045,2.65,0),(.004,2.70,.5))]; mesh('gem',*loft(gv),sap,False)
    v,f=loft(cyl(.02,.32,1.40,.002,20)); mesh('tube',v,f,glass('tb',ior=1.42))
    return set(D.objects)-start
def place(objs,x=0,y=0,z=0,a=0,s=1):
    e=link(D.objects.new('rig',None))
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,a) if not isinstance(a,tuple) else a; e.scale=(s,)*3; return e
def relight(e,col,power,w=.75,h=.95):
    
    for x,z,ww,hh,p,ed in((0,.66,w,h,power,1.5),(-.34,.80,.07,.62,power*3.2,.7),(.30,.62,.05,.70,power*3.6,.7),(.05,1.18,.34,.07,power*2.6,.8),(-.10,.18,.40,.05,power*3.2,.8),(.52,.95,.05,.30,power*2.4,.7)):
        g=glow((x,.60,z),ww,hh,srgb(col),p,ed); g.parent=e
# ---------- nature
def rosemat(col='#5e0216',tip='#a80e30'):
    m=mat('rose',Base_Color=srgb(col),Roughness=.6,Subsurface_Weight=.12,Subsurface_Radius=(.25,.03,.03),Subsurface_Scale=.12,Sheen_Weight=.12,Sheen_Roughness=.4,Specular_IOR_Level=.22); m.node_tree.nodes['Principled BSDF'].inputs['Sheen Tint'].default_value=srgb('#ff8a90'); t=m.node_tree
    a=nd(m,'ShaderNodeAttribute',attribute_name='e'); r=nd(m,'ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb('#200006'); r.color_ramp.elements[1].color=srgb(tip); x=r.color_ramp.elements.new(.55); x.color=srgb(col); t.links.new(a.outputs['Fac'],r.inputs[0]); t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    n=nd(m,'ShaderNodeTexNoise',Scale=17,Detail=7,Distortion=1.5); bp=nd(m,'ShaderNodeBump',Strength=.18,Distance=.015); t.links.new(n.outputs['Fac'],bp.inputs['Height']); t.links.new(bp.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']); return m
def rose(m,loc,sc,rot,seed=0,full=1.0):
    """petals wrapped one by one round a bud, opening outward"""
    rnd=random.Random(seed); V=[];F=[];E=[]; nu,nv=16,14; ang=0
    for k in range(46):
        t=k/45; ang+=2.399+rnd.uniform(-.2,.2); R=.045+.42*t**1.1; H=.60-.20*t; op=(.02+.80*t**1.7)*full; wd=(1.9-1.12*t)*(.9+.2*rnd.random()); curl=.07+.42*t; o=len(V); wob=rnd.random()*9
        for i in range(nv+1):
            v=i/nv
            for j in range(nu+1):
                u=j/nu*2-1; edge=(1-abs(u)**2.6*.32*v); rr=R*(.35+.65*v**.55)+op*v**1.7*.34*(1-.15*u*u); z=H*(v**.9)*edge*(1-.38*op*v*v); c=max(0,(v-.72)/.28)**2*curl; rr+=c*.30; z-=c*c*.42*(.6+.4*math.cos(u*2.2)); rr+=.016*math.sin(u*5+wob)*v*v*(1+t); z+=.014*math.sin(u*7+wob*2)*v; th=ang+u*wd*(.45+.55*math.sin(math.pi*min(.98,.18+.62*v)))/ (1+.4*t)
                pt=.035*max(0,1-abs(u)*3)*v**6; V.append((rr*math.cos(th),rr*math.sin(th),z+pt)); E.append(min(1,.12+.95*v**1.4*(.45+.55*t)+.1*rnd.random()))
        n=nu+1; F+=[(o+i*n+j,o+i*n+j+1,o+(i+1)*n+j+1,o+(i+1)*n+j) for i in range(nv) for j in range(nu)]
    ob=mesh('rose',V,F,m); a=ob.data.attributes.new('e','FLOAT','POINT'); a.data.foreach_set('value',E); s=ob.modifiers.new('s','SOLIDIFY'); s.thickness=.007; sb=ob.modifiers.new('ss','SUBSURF'); sb.levels=sb.render_levels=1; ob.location=loc; ob.scale=(sc,)*3; ob.rotation_euler=rot; return ob
def loosepetal(m,loc,sc,rot,seed=0):
    rnd=random.Random(seed); v=[];f=[];E=[]; n=20; w=rnd.uniform(.8,1.05)
    for i in range(n+1):
        t=i/n; ww=w*(.16+.84*math.sin(math.pi*min(1,t*.80+.03))**.7)*(1 if t<.93 else 1-(t-.93)*3)
        for j in range(n+1): s=j/n*2-1; v.append((s*ww*.5,t-.5-.05*(1-abs(s))*0,.30*(s*s)*ww+.22*(t-.4)**2+.03*math.sin(4*s+6*t+seed)*t)); E.append(.35+.6*t)
    k=n+1; ob=mesh('petal',v,[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(n) for j in range(n)],m); a=ob.data.attributes.new('e','FLOAT','POINT'); a.data.foreach_set('value',E); so=ob.modifiers.new('s','SOLIDIFY'); so.thickness=.012; ob.location=loc; ob.scale=(sc,)*3; ob.rotation_euler=rot; return ob
def saffronmat():
    m=mat('saf',Base_Color=srgb('#c02806'),Roughness=.42,Subsurface_Weight=.3,Subsurface_Radius=(.3,.08,.02),Subsurface_Scale=.05); t=m.node_tree; o=nd(m,'ShaderNodeObjectInfo'); r=nd(m,'ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb('#7a0803'); r.color_ramp.elements[1].color=srgb('#ef5208'); t.links.new(o.outputs['Random'],r.inputs[0]); t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']); return m
def saffron(m,cx,cy,z0,rad,h,n,rnd,ln=.34):
    base_=[]
    for k in range(9):
        c=D.curves.new('st','CURVE'); c.dimensions='3D'; c.bevel_depth=.0044; c.bevel_resolution=1; c.resolution_u=5; s=c.splines.new('BEZIER'); s.bezier_points.add(3); bx=rnd.uniform(-.5,.5); by=rnd.uniform(-.5,.5)
        for i,p in enumerate(s.bezier_points): t=i/3; p.co=((t-.5)*ln,ln*bx*math.sin(math.pi*t)*.8+rnd.uniform(-.02,.02),ln*by*math.sin(math.pi*t*1.3)*.5+rnd.uniform(-.02,.02)); p.handle_left_type=p.handle_right_type='AUTO'; p.radius=(.55,.7,1.0,1.9)[i]
        c.materials.append(m); base_.append(c)
    for i in range(n):
        r=rad*math.sqrt(rnd.random()); a=rnd.random()*TAU; top=h*(1-(r/rad)**1.5); z=z0+top*(1-.55*rnd.random()**2.2)+.012; o=link(D.objects.new('st',rnd.choice(base_))); o.location=(cx+r*math.cos(a),cy+r*math.sin(a),z); o.rotation_euler=(rnd.uniform(-.5,.5),rnd.uniform(-.55,.55),rnd.random()*TAU); q=rnd.uniform(.6,1.15); o.scale=(q,q,q)
    v,f=loft(rev([(rad*.86*(1-t)**.6+.001,z0+h*.86*t) for t in [i/8 for i in range(9)]],48)); mesh('core',v,f,mat('safc',Base_Color=srgb('#5a0e04'),Roughness=.8)).location=(cx,cy,0)
def rockmat(a='#0b0807',b='#2a1c14',c_='#5a4030',rough=.5):
    m=stone('rock',a,b,c_,rough); P=m.node_tree.nodes['Principled BSDF']; P.inputs['Specular IOR Level'].default_value=.6; return m
def rock(m,loc,sx,sy,h,seed,flat=.75,det=200,rough=.20):
    def fn(u,v):
        th=u*TAU; 
        if v<.5: t=v/.5; r=t**.8; z=1
        else: t=(v-.5)/.5; r=1+.06*math.sin(math.pi*t)-.18*t; z=1-t*1.0
        x=r*math.cos(th); y=r*math.sin(th); p=Vector((x*2.1+seed,y*2.1,z*1.6)); n=noise.hetero_terrain(p,.9,2.1,6,.7)-.7; n2=noise.noise(p*2.7); edge=min(1,max(0,(r-.35)/.5)); k=1+rough*(n*.55+n2*.45)*edge
        q=noise.noise(Vector((x*5+seed,y*5,z*4))); zz=h*(z*(1-.10*edge*abs(n2)*2)+rough*.38*n*edge*(z>.0)+.03*q*edge)-(0 if v<.5 else 0)
        return (x*k*sx,y*k*sy,zz)
    o=grid('rock',fn,det,det//2+20,m,True); o.location=loc; return o
def woodmat(a='#1a0c06',b='#5c3317',c_='#b0713a'):
    m=mat('wood',Roughness=.62,Specular_IOR_Level=.35); t=m.node_tree; L=t.links.new; tc=nd(m,'ShaderNodeTexCoord'); mp=nd(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(9,9,.9); n=nd(m,'ShaderNodeTexNoise',Scale=3.2,Detail=10,Roughness=.68,Distortion=.6); L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); r=nd(m,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.33; e[0].color=srgb(a); e[1].position=.70; e[1].color=srgb(c_); x=e.new(.5); x.color=srgb(b); L(n.outputs['Fac'],r.inputs[0]); L(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']); bp=nd(m,'ShaderNodeBump',Strength=.9,Distance=.03); L(n.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']); return m
def splinter(m,a,b,r,seed): # split oud wood between two points
    a=Vector(a);b=Vector(b); L=(b-a).length
    def fn(u,v):
        th=u*TAU; p=Vector((math.cos(th)*1.3+seed*3.1,math.sin(th)*1.3,v*1.1)); k=1+.42*noise.noise(p)+.13*noise.noise(Vector((math.cos(th)*4+seed,math.sin(th)*4,v*3)))+.10*noise.noise(Vector((math.cos(th)*2,seed,v*7))); k*=(.55+.45*math.sin(math.pi*min(.98,max(.03,v)))**.45); e=.16*noise.noise(Vector((math.cos(th)*3,math.sin(th)*3,seed+(5 if v>.5 else 0)))); z=v+(e if v>.93 or v<.07 else 0)*1.2; return (r*k*math.cos(th),r*.72*k*math.sin(th),z*L)
    o=grid('splinter',fn,72,40,m,True); o.location=a; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    n=72; bm=o.data; return o
def log(m,me,a,b,r): # sawn sandalwood
    a=Vector(a);b=Vector(b);L=(b-a).length; v,f=loft([[(x*(1+.04*noise.noise(Vector((x*9,y*9,z)))),y*(1+.04*noise.noise(Vector((x*9,y*9,z+3)))),z) for x,y,z in q] for q in cyl(r,0,L,.012,64)]); o=mesh('log',v,f,m,ang=40); o.location=a; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.data.materials.append(me)
    for p in o.data.polygons:
        if len(p.vertices)>4: p.material_index=1
    return o
def jasmine(m,cm,loc,sc,rot,seed=0):
    rnd=random.Random(seed); V=[];F=[]
    for k in range(5):
        a=TAU*k/5+rnd.uniform(-.1,.1); v,f=petal(.23,1,.55,rnd.uniform(-.22,-.05),12,.02); M=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(rnd.uniform(.12,.34),3,'X'); o=len(V); V+=[M@Vector(p) for p in v]; F+=[tuple(i+o for i in q) for q in f]
    o=mesh('jas',V,F,m); e=[o]
    for i in range(6):
        a=TAU*i/6; bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.055); c=C.object; c.scale=(.7,.7,2); c.location=(.06*math.cos(a),.06*math.sin(a),.12); c.data.materials.append(cm); c.data.shade_smooth(); e.append(c)
    return place(e,*loc,rot,sc)
def leaf(m,loc,l,w,rot,seed=0):
    v,f=petal(w,l,.35,-.18+.1*math.sin(seed),16,.02); o=mesh('leaf',v,f,m); o.location=loc; o.rotation_euler=rot; return o
def leafmat():
    m=mat('leafm',Base_Color=srgb('#2c7a28'),Roughness=.42,Specular_IOR_Level=.35,Subsurface_Weight=.15,Subsurface_Radius=(.05,.2,.02)); t=m.node_tree; tc=nd(m,'ShaderNodeTexCoord'); w=nd(m,'ShaderNodeTexWave',Scale=9,Distortion=1.2); bp=nd(m,'ShaderNodeBump',Strength=.25,Distance=.01); t.links.new(tc.outputs['Object'],w.inputs['Vector']); t.links.new(w.outputs['Fac'],bp.inputs['Height']); t.links.new(bp.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']); return m
def backdrop(c0,c1,cx,cz,rad,y=6,power=1.0): # soft radial glow, seen directly
    m=D.materials.new('bd'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new; o=nd(m,'ShaderNodeOutputMaterial'); e=nd(m,'ShaderNodeEmission'); g=nd(m,'ShaderNodeNewGeometry'); d=nd(m,'ShaderNodeVectorMath',operation='DISTANCE'); d.inputs[1].default_value=(cx,y,cz); L(g.outputs['Position'],d.inputs[0]); mr=nd(m,'ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); mr.inputs['From Min'].default_value=0; mr.inputs['From Max'].default_value=rad; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0; L(d.outputs['Value'],mr.inputs[0]); n=nd(m,'ShaderNodeTexNoise',Scale=.7,Detail=5); L(g.outputs['Position'],n.inputs['Vector']); mu=nd(m,'ShaderNodeMath',operation='MULTIPLY'); L(mr.outputs[0],mu.inputs[0]); ad=nd(m,'ShaderNodeMath',operation='ADD'); ad.inputs[1].default_value=.45; L(n.outputs['Fac'],ad.inputs[0]); L(ad.outputs[0],mu.inputs[1]); r=nd(m,'ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb(c0); r.color_ramp.elements[1].color=srgb(c1); L(mu.outputs[0],r.inputs[0]); L(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=power; L(e.outputs[0],o.inputs[0]); return mesh('bd',[(-16,y,-8),(16,y,-8),(16,y,12),(-16,y,12)],[(0,1,2,3)],m,False)
def start(res,spp,look='AgX - High Contrast'):
    reset(); base.FN.clear(); s,bg=common(0,res,spp); s.cycles.use_adaptive_sampling=False; s.view_settings.look='None'; s.view_settings.view_transform='Khronos PBR Neutral'; bg.inputs[0].default_value=srgb('#3a1e10'); bg.inputs[1].default_value=.12; return s,bg
WARM=srgb('#ffb066'); WHT=srgb('#ffe6c8')
def studio(k=1.7,cl=WHT,cr=WHT,z=1.2,fill=1.7,sc=None):
    WA=sc or WARM
    """strips draw the bright lines on cut glass and gold, separate small lights model the props"""
    for loc,w,h,p,c in(((-2.4,-1.7,z+.5),.16,2.6,30,cl),((2.4,-1.5,z+.4),.13,2.6,30,cr),((-1.5,-3.6,z+1.5),.5,.9,16,cl),((1.2,-4.6,z+.2),.35,2.0,12,WHT),((-1.5,2.0,z+.6),.35,2.4,34,cl),((1.5,2.0,z+.6),.35,2.4,34,WARM),((0,-1.2,4.4),.9,.5,20,WHT)):
        a=area(loc,(0,0,z-.1),w,h,p*k,c); a.visible_diffuse=False; a.visible_transmission=False
    for loc,p,c,an in(((-3.4,.5,3.0),420,WA,62),((3.4,.5,2.8),420,WA,62),((-2.6,-3.6,3.8),330,sc or WHT,50),((2.6,-3.4,3.0),190,sc or WHT,50)):
        l=D.lights.new('sp','SPOT'); l.energy=p*fill; l.color=c[:3]; l.spot_size=math.radians(an); l.spot_blend=1; l.shadow_soft_size=.18; o=link(D.objects.new('sp',l)); o.location=loc; o.rotation_euler=(Vector((0,-.5,.0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_transmission=False
def hero():
    s,bg=start((1600,900),16); bot=bottle(); e=place(bot,0,0,.0,.0); relight(e,'#ffb648',1.7,.50,.72)
    rnd=random.Random(3); wall=stone('wall','#0d0704','#1c0f08','#2c190d',.8)
    a1=arch(-1.5,1.12,1.95,2.1,.30,(1.34,9),stone('ar','#8a6a48','#c09a6c','#e8cda0',.5),cusps=7,cusp=.10,bev=.045); a1.data.splines[0].points[2].co=(1.34,9,0,1)
    arch(-1.5,1.30,2.02,1.7,.30,(9,9),stone('ar2','#3a2010','#5e3a1e','#8a5a30',.6),cusps=7,cusp=.10,bev=.05); arch(-1.5,1.62,2.1,1.35,.25,(9,9),wall,cusps=7,cusp=.10,bev=.05)
    backdrop('#050201','#9a5212',0,.9,2.5,5.4,.85)
    a=area((0,3.6,1.2),(0,1.5,1.6),1.5,2.6,230,srgb('#ffb468')); a.visible_transmission=False; a=area((0,.75,.3),(0,2.2,1.9),1.8,.3,90,srgb('#ffbc78'),gloss=False); a.visible_transmission=False
    rk=rock(rockmat(),(0,0,-.62),2.35,1.15,.62,3)
    rm=rosemat(); rose(rm,(-1.28,-.40,.16),.92,(.95,.10,-.40),1); rose(rm,(-.78,-.92,.03),.58,(1.05,.2,.30),2,.9); rose(rm,(-1.86,-.62,-.02),.55,(1.0,-.35,-.8),5)
    saffron(saffronmat(),1.22,-.36,-.02,.68,.36,2600,rnd); 
    for i in range(70):  # strays
        o=link(D.objects.new('st',D.curves[rnd.randrange(3)] if False else [c for c in D.curves if c.name.startswith('st')][rnd.randrange(9)])); o.location=(rnd.uniform(.55,2.1),rnd.uniform(-1.0,.1),.012); o.rotation_euler=(0,rnd.uniform(-.2,.2),rnd.random()*6)
    for x,y,z,sc,r in((.10,-1.02,.03,.18,(1.4,.3,.6)),(-.42,-1.08,.0,.16,(.3,.2,2)),(1.95,-.75,.0,.2,(.4,.5,1.2))): loosepetal(rm,(x,y,z),sc,r,int(x*9))
    # little brass lamp
    Au=metal('lamp','#c98a3c',.28); mesh('lamp',*loft(rev([(.02,0),(.20,0),(.22,.02),(.20,.05),(.12,.08),(.10,.12),(.17,.17),(.21,.24),(.21,.42),(.19,.46),(.12,.48),(.05,.50),(.045,.53),(.02,.535)],64)),Au,ang=40).location=(3.15,1.0,-.55); fl=D.materials.new('fl'); fl.use_nodes=True; P=fl.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value=(1,.42,.09,1); P.inputs['Emission Strength'].default_value=14; mesh('flame',*loft(rev([(.004,0),(.035,.04),(.045,.09),(.03,.17),(.012,.24),(.002,.29)],24)),fl).location=(3.15,1.0,-.02)
    l=D.lights.new('p','POINT'); l.energy=10; l.color=(1,.5,.18); l.shadow_soft_size=.08; o=link(D.objects.new('p',l)); o.location=(3.15,.9,.2)
    studio(1.7,fill=1.15); cam=camera(42,2.0)
    def pose(t): # t -1..1 orbit
        a=t*.26; r=11.9; aim(cam,(r*math.sin(a),-r*math.cos(a),1.80),(0,0,1.50),(0,-.35,.9)); cam.data.shift_x=-.0
    return pose

def shelf(z=0): pass
def card(k):
    s,bg=start((840,800),16); rnd=random.Random(20+k)
    L=[('#b85a18',7.5,'#ffa648',2.6),('#f01030',4.6,'#ff4058',1.9),('#ffa628',3.0,'#ffb648',1.8),('#18a8a4',3.6,'#4ae0dc',1.6)][k]
    e=place(bottle(L[0],L[1]),0,0,0,0); relight(e,L[2],L[3],.55,.75)
    B=[('#060302','#5a3010',.75),('#1a0006','#a0062a',1.1),('#2a0c01','#d8740c',1.0),('#010d0f','#0d5a5c',.95)][k]; backdrop(B[0],B[1],[-.6,.9,.3,.5][k],1.6,4.6,4.2,B[2])
    rc=[('#0b0705','#2a190f','#5a3a22'),('#1a0206','#4a0814','#7a1a26'),('#2a1004','#6a300c','#a85a1c'),('#0a0f0c','#26302a','#5a6a58')][k]
    rock(rockmat(*rc,rough=.5 if k<3 else .18),(0,-.2,-.66),2.5 if k!=3 else 1.9,1.35,.66,5+k*3,rough=.20 if k!=3 else .26)
    if k==0:
        w=woodmat(); 
        for a,b,rr in(((-2.3,.2,.12),(-.72,-.1,.50),.27),((-2.1,-.5,.10),(-.75,.35,.30),.23),((-1.7,-.75,.08),(-.62,-.35,.12),.13),((.70,-.2,.10),(2.1,.1,.40),.26),((.75,-.65,.07),(1.9,-.35,.16),.20),((-2.4,-.1,.35),(-1.0,.3,.72),.20),((1.1,.4,.1),(2.3,.5,.55),.13)): splinter(w,a,b,rr,rnd.random()*20)
    if k==1:
        m=rosemat(); rose(m,(-1.20,-.10,.20),1.16,(1.05,.08,-.15),11); rose(m,(1.26,.15,.10),.98,(1.0,.0,.5),12); rose(m,(1.72,-.75,-.12),.62,(1.0,.2,.4),13); rose(m,(-1.85,.7,.45),.8,(1.0,-.1,-.5),14); rose(m,(2.0,.9,.2),.8,(1.1,.0,.3),15); loosepetal(m,(-.75,-1.0,1.75),.20,(.9,.6,.4),3); loosepetal(m,(.75,-1.05,.02),.2,(.3,.2,1),5)
    if k==2:
        sm=saffronmat(); saffron(sm,-1.20,-.15,-.02,.70,.56,2600,rnd); saffron(sm,1.22,-.20,-.02,.68,.46,2300,rnd)
    if k==3:
        lm=leafmat(); 
        for i in range(46): 
            side=-1 if i<34 else 1; a=rnd.uniform(-.9,.9); leaf(lm,(side*rnd.uniform(1.05,1.75),rnd.uniform(-.5,.7),rnd.uniform(-.05,1.25 if side<0 else .15)),rnd.uniform(.42,.70),rnd.uniform(.17,.26),(rnd.uniform(.2,1.1),rnd.uniform(-.5,.5),side*rnd.uniform(.2,2.2)+a),i)
        dw=glass('dw',ior=1.33)
        for i in range(70):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=rnd.uniform(.008,.026)) if i==0 else None
            if i==0: d0=C.object; d0.data.materials.append(dw); d0.data.shade_smooth(); o=d0
            else: o=link(D.objects.new('dr',d0.data)); q=rnd.uniform(.4,1.2); o.scale=(q,q,q*.6)
            a=rnd.random()*TAU; q=rnd.uniform(.72,1.2); o.location=(q*math.cos(a)*1.1,q*math.sin(a)*.8-.15,.015)
    cl=[WARM,srgb('#ff8a90'),WARM,srgb('#a8fff4')][k]; studio(1.6,WHT,WHT,1.2,[1.5,1.15,1.4,1.5][k],[None,srgb('#ffc8c0'),None,srgb('#c8fff0')][k])
    for x in(-2.4,2.4): 
        a=area((x,2.6,1.6),(0,0,.7),1.0,2.0,90,cl); a.visible_transmission=False; a.visible_glossy=False
    cam=camera(62,2.8)
    def pose(t): a=t*.34; r=7.7; aim(cam,(r*math.sin(a),-r*math.cos(a),1.45),(0,0,.90),(0,-.35,.9))
    return pose
def ingredients():
    s,bg=start((1400,760),16); rnd=random.Random(8); backdrop('#040201','#2e1a0e',0,.6,5,5,.8)
    rock(rockmat(),(-.2,0,-.5),2.9,1.25,.5,9); rock(rockmat(),(-1.75,-.55,-.12),.75,.5,.42,14,rough=.32); rock(rockmat(),(-.55,-.15,-.05),.7,.5,.42,17,rough=.32)
    w=woodmat(); 
    for a,b,rr in(((-1.55,-.40,.34),(-.15,-.05,.66),.16),((-1.05,-.05,.42),(.55,.10,1.05),.17),((-.45,.35,.75),(.15,.4,1.42),.14),((-.6,-.45,.30),(.30,-.25,.40),.15),((-1.9,.3,.2),(-.6,.5,.75),.14)): splinter(w,a,b,rr,rnd.random()*20)
    lw=woodmat('#4a2410','#8a4c22','#c98a4e'); le=woodmat('#8a5a30','#c08a50','#e0b57a'); log(lw,le,(1.05,-.62,.13),(1.95,.05,.42),.16); log(lw,le,(1.55,-.70,.12),(2.45,-.45,.14),.135); log(lw,le,(1.35,-.15,.12),(2.35,.1,.16),.14)
    rm=rosemat(); rose(rm,(-.98,-.05,.72),.80,(.95,.05,-.1),21)
    bw=woodmat('#120804','#2c160b','#5a3018'); bw.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.38; p=[(.02,.0),(.24,.0),(.27,.03),(.42,.14),(.53,.30),(.555,.40),(.535,.405),(.50,.30),(.38,.16),(.02,.12)]; mesh('bowl',*loft(rev(p,96)),bw).location=(.42,-.72,.02); saffron(saffronmat(),.42,-.72,.34,.49,.30,2200,rnd,.32)
    sm=saffronmat(); 
    for i in range(160):
        c=[c for c in D.curves if c.name.startswith('st')]; o=link(D.objects.new('st',rnd.choice(c))); o.location=(rnd.gauss(.35,.6),rnd.uniform(-1.05,.2),rnd.uniform(.02,.05)); o.rotation_euler=(0,0,rnd.random()*6)
    o=saffron(sm,.60,.25,.45,.42,.35,900,rnd)
    jm=mat('jm',Base_Color=srgb('#f7eddc'),Roughness=.45,Subsurface_Weight=.25,Subsurface_Radius=(.1,.08,.05),Subsurface_Scale=.2); cm=mat('jc',Base_Color=srgb('#e0a018'),Roughness=.6)
    for x,y,z,sc,ro,sd in((-1.55,-.55,.62,.30,(1.1,.2,-.4),1),(1.30,-.10,.92,.36,(1.15,-.1,.3),2),(-.42,-1.08,.18,.34,(1.0,.1,.1),3),(.95,.15,1.12,.24,(.9,.2,.5),4),(-1.85,-.1,.55,.22,(1.0,.3,-.8),5)): jasmine(jm,cm,(x,y,z),sc,ro,sd)
    lm=leafmat(); leaf(lm,(.95,-.52,.42),.55,.20,(.35,.2,-1.35),1); leaf(lm,(1.0,-.2,.75),.4,.14,(.6,.2,-.6),2)
    studio(1.3,WHT,WHT,1.0,1.6); cam=camera(62,3.2)
    def pose(t): a=t*.22; r=8.4; aim(cam,(r*math.sin(a),-r*math.cos(a),1.9),(.12,0,.66),(0,-.5,.5))
    return pose
def lotus(m,loc,sz,rot):
    V=[];F=[]
    for a,l,w in((0,1,.24),(.55,.92,.22),(-.55,.92,.22),(1.05,.86,.18),(-1.05,.86,.18)):
        P=[(w*math.sin(math.pi*t)*(1-.25*t),l*t) for t in [i/16 for i in range(17)]]; P+= [(-x,y) for x,y in P[::-1]]; o=len(V); n=len(P)
        for x,y in P: V.append((x*math.cos(a)+y*math.sin(a),-x*math.sin(a)+y*math.cos(a),0))
        for q in range(n): 
            b=P[q]; V.append((V[o+q][0],V[o+q][1],.0))
        # outline strip: inner copy pulled to petal centre
        cx=math.sin(a)*l*.5; cy=math.cos(a)*l*.5
        for q in range(n): x,y,z=V[o+q]; dx,dy=cx-x,cy-y; d=math.hypot(dx,dy) or 1; V[o+n+q]=(x+dx/d*.045,y+dy/d*.045,0)
        F+=[(o+q,o+(q+1)%n,o+n+(q+1)%n,o+n+q) for q in range(n)]
    ob=mesh('lotus',V,F,m,False); so=ob.modifiers.new('s','SOLIDIFY'); so.thickness=.02; ob.location=loc; ob.scale=(sz,)*3; ob.rotation_euler=rot; return ob
def giftbox():
    s,bg=start((1400,780),16); rnd=random.Random(5); backdrop('#040201','#3a2114',.2,1.0,5,5.5,.8)
    st=stone('gr','#1a0f0a','#3e271a','#6e4a34',.62); rock(st,(0,.6,-.6),5.2,3.4,.6,31,rough=.07,det=260)
    bx=mat('box',Base_Color=srgb('#120d0e'),Roughness=.42,Specular_IOR_Level=.5); bumped(bx,220,.10,3,.003); fo=mat('foam',Base_Color=srgb('#070506'),Roughness=.8,Sheen_Weight=.3); Au=metal('goldp2','#f2b455',.24); BX=set(D.objects)
    box(-1.55,1.55,-.85,.85,0,.10,bx,.012); box(-1.55,1.55,-.85,-.79,.0,.46,bx,.012); box(-1.55,1.55,.79,.85,.0,.46,bx,.012); box(-1.55,-1.49,-.85,.85,.0,.46,bx,.012); box(1.49,1.55,-.85,.85,.0,.46,bx,.012); box(-1.49,1.49,-.79,.79,.08,.26,fo,.03)
    objs=set(D.objects)-BX
    LQ=[('#c8641a',7,'#ffa040',1.6),('#f01030',4.6,'#ff4058',1.7),('#ffa628',3.0,'#ffb648',1.6),('#18a8a4',3.6,'#4ae0dc',1.4)]
    rig=place(objs,0,0,0,0)
    for i,l in enumerate(LQ):
        b=place(bottle(l[0],l[1],q=.45),(i-1.5)*.70,-.66,.40,(-math.pi/2,0,0),.50); b.rotation_euler=(-math.pi/2+.10,0,0); b.parent=rig
        # light from under the glass so the colour glows
        g=glow((0,0,0),.34,.42,srgb(l[2]),l[3],.8); g.parent=rig; g.location=((i-1.5)*.70,-.30,.272); g.rotation_euler=(-math.pi/2,0,0)
    LD=set(D.objects); box(-1.58,1.58,-.03,.03,0,1.74,bx,.012); box(-1.58,1.58,-.36,.0,1.70,1.74,bx,.01); box(-1.58,-1.54,-.36,0,0,1.74,bx,.01); box(1.54,1.58,-.36,0,0,1.74,bx,.01); t=text('ROOH',.42,Au,(0,-.034,.74),.003,space=1.12); lotus(Au,(0,-.036,1.0),.24,(math.pi/2,0,0))
    lid=place(set(D.objects)-LD,0,.90,.30,(-.86,0,0)); lid.parent=rig; rig.rotation_euler=(0,0,-.30); rig.location=(0,.1,.02)
    rm=rosemat(); 
    for x,y,z,sc,ro in((-2.15,-.65,.06,.34,(.3,.2,.6)),(-2.0,-1.05,.05,.26,(-.2,.3,2)),(1.85,-.75,.07,.36,(.35,-.2,1.1)),(2.15,-.35,.06,.32,(.2,.4,2.4)),(1.75,-1.35,.05,.30,(-.2,.2,.2))): loosepetal(rm,(x,y,z),sc,ro,int(x*7+20))
    studio(1.2,WHT,WHT,1.0,1.7); a=area((0,-1.0,4.2),(0,0,.4),2.4,1.0,90,WHT); a.visible_transmission=False; cam=camera(45,4)
    def pose(t): a=t*.22; r=6.3; aim(cam,(r*math.sin(a),-r*math.cos(a),6.9),(0,.72,.50),(0,-.3,.4))
    return pose
