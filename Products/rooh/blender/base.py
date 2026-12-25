# PEHAR: one arch, four times of day, four bottles. Cycles.
import bpy, math, os, random, sys
from mathutils import Vector, noise, Matrix
import numpy as np
W='/home/claude/pehar/work/'
D=bpy.data; C=bpy.context
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o): C.scene.collection.objects.link(o); return o
def srgb(h):
    h=h.lstrip('#'); f=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
# ---------- materials
def mat(name,**k):
    m=D.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def nd(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,v in k.items():
        if a in n.inputs: n.inputs[a].default_value=v
        else: setattr(n,a,v)
    return n
def glass(name,tint=(1,1,1,1),rough=0.0,ior=1.5,shadow=.9,vol=None,dens=0):
    m=D.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new
    o=nd(m,'ShaderNodeOutputMaterial'); g=nd(m,'ShaderNodeBsdfGlass'); g.inputs['Color'].default_value=tint; g.inputs['Roughness'].default_value=rough; g.inputs['IOR'].default_value=ior
    tr=nd(m,'ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=tuple(shadow*c for c in tint[:3])+(1,); lp=nd(m,'ShaderNodeLightPath'); mx=nd(m,'ShaderNodeMixShader')
    L(lp.outputs['Is Shadow Ray'],mx.inputs[0]); L(g.outputs[0],mx.inputs[1]); L(tr.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs['Surface'])
    if vol: v=nd(m,'ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value=vol; v.inputs['Density'].default_value=dens; L(v.outputs[0],o.inputs['Volume'])
    return m
def bumped(m,scale,strength,detail=6,dist=.02,stretch=None,coord='Object'):
    t=m.node_tree; L=t.links.new; b=t.nodes['Principled BSDF']; tc=nd(m,'ShaderNodeTexCoord'); mp=nd(m,'ShaderNodeMapping'); 
    if stretch: mp.inputs['Scale'].default_value=stretch
    n=nd(m,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; bp=nd(m,'ShaderNodeBump'); bp.inputs['Strength'].default_value=strength; bp.inputs['Distance'].default_value=dist
    L(tc.outputs[coord],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); L(n.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); return n,mp
def stone(name,a,b,c,rough=.78):
    m=mat(name,Roughness=rough); t=m.node_tree; L=t.links.new; P=t.nodes['Principled BSDF']
    tc=nd(m,'ShaderNodeTexCoord'); big=nd(m,'ShaderNodeTexNoise',Scale=.9,Detail=8); mp=nd(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5,.5,3.2); st=nd(m,'ShaderNodeTexNoise',Scale=1.6,Detail=9,Roughness=.65); r=nd(m,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.33; e[0].color=srgb(a); e[1].position=.68; e[1].color=srgb(c); x=r.color_ramp.elements.new(.5); x.color=srgb(b)
    L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],st.inputs['Vector']); L(tc.outputs['Object'],big.inputs['Vector']); mx=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD'); L(st.outputs['Fac'],mx.inputs[0]); mx.inputs[1].default_value=.7; ml=nd(m,'ShaderNodeMath',operation='MULTIPLY'); L(big.outputs['Fac'],ml.inputs[0]); ml.inputs[1].default_value=.3; L(ml.outputs[0],mx.inputs[2]); L(mx.outputs[0],r.inputs[0]); L(r.outputs[0],P.inputs['Base Color'])
    fine=nd(m,'ShaderNodeTexNoise',Scale=70,Detail=5); md=nd(m,'ShaderNodeTexNoise',Scale=9,Detail=6); ad=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD'); L(tc.outputs['Object'],fine.inputs['Vector']); L(tc.outputs['Object'],md.inputs['Vector']); L(fine.outputs['Fac'],ad.inputs[0]); ad.inputs[1].default_value=.35; L(md.outputs['Fac'],ad.inputs[2]); bp=nd(m,'ShaderNodeBump',Strength=.45,Distance=.02); L(ad.outputs[0],bp.inputs['Height']); L(bp.outputs[0],P.inputs['Normal']); return m
def metal(name,col,rough=.18,brush=None):
    m=mat(name,Base_Color=srgb(col),Metallic=1.0,Roughness=rough)
    if brush: bumped(m,60,.06,3,.004,brush)
    return m
# ---------- geometry
def mesh(name,v,f,m=None,smooth=True,ang=None):
    me=D.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],f); me.update(); o=link(D.objects.new(name,me))
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if ang:
        me.set_sharp_from_angle(angle=math.radians(ang))
    return o
def loft(rings,cap=(True,True),flip=False):
    n=len(rings[0]); v=[p for r in rings for p in r]; f=[]
    for i in range(len(rings)-1):
        for j in range(n):
            a=i*n+j; b=i*n+(j+1)%n; q=(a,b,b+n,a+n); f.append(q[::-1] if flip else q)
    if cap[0]: q=tuple(range(n))[::-1]; f.append(q[::-1] if flip else q)
    if cap[1]: k=(len(rings)-1)*n; q=tuple(range(k,k+n)); f.append(q[::-1] if flip else q)
    return v,f
def rrect(w,d,r,N=24):  # rounded rectangle, half sizes
    r=min(r,w-1e-4,d-1e-4); P=[]
    for cx,cy,a0 in((w-r,d-r,0),(-w+r,d-r,90),(-w+r,-d+r,180),(w-r,-d+r,270)):
        for i in range(N+1): a=math.radians(a0+90*i/N); P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return P
def dens(P,k=6): # subdivide long sides
    out=[]
    for i,p in enumerate(P):
        q=P[(i+1)%len(P)]; n=k if math.dist(p,q)>.08 else 1
        out+=[(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n) for j in range(n)]
    return out
def edge(z0,z1,r,N=8,sub=6): # (z, inset) with rounded ends
    a=[(z0+r-r*math.cos(t),r-r*math.sin(t)) for t in [math.pi/2*i/N for i in range(N+1)]]; b=[(z1-r+r*math.sin(t),r-r*math.cos(t)) for t in [math.pi/2*i/N for i in range(N+1)]]
    m=[(z0+r+(z1-z0-2*r)*i/sub,0) for i in range(1,sub)]; return a+m+b
def join(a,b):
    n=len(a[0]); return a[0]+b[0],a[1]+[tuple(i+n for i in q) for q in b[1]]
def prism(shape,z0,z1,r): # shape(inset)->pts
    return [[(x,y,z) for x,y in shape(i)] for z,i in edge(z0,z1,r)]
def cyl(r,z0,z1,e=.01,seg=96,fl=0,amp=0,x=0,y=0):
    return [[(x+(r-i)*(1+amp*math.cos(fl*2*math.pi*k/seg))*math.cos(2*math.pi*k/seg),y+(r-i)*(1+amp*math.cos(fl*2*math.pi*k/seg))*math.sin(2*math.pi*k/seg),z) for k in range(seg)] for z,i in edge(z0,z1,e)]
def rev(prof,seg=128,fl=0,amp=0,p=2.0):
    R=[]
    for r,z in prof:
        ring=[]
        for k in range(seg):
            t=2*math.pi*k/seg; s=1+amp*(abs(math.cos(fl*t/2))-.6) if fl else 1; ring.append((r*s*math.cos(t),r*s*math.sin(t),z))
        R.append(ring)
    return R
FN={}
def text(s,size,m,loc,ext=.004,dev=False,space=1,bev=.0012,target=None,off=.004):
    k='d' if dev else 'l'
    if k not in FN or FN[k] is None: FN[k]=D.fonts.load(os.path.abspath('serif.ttf'))
    c=D.curves.new('t','FONT'); c.body=s; c.font=FN[k]; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=bev; c.space_character=space; c.resolution_u=6
    o=link(D.objects.new('t',c)); o.rotation_euler=(math.pi/2,0,0); o.location=loc; C.view_layer.update()
    me=D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); me.transform(o.matrix_world); D.objects.remove(o); o=link(D.objects.new('txt',me)); me.materials.clear(); me.materials.append(m)
    if target: # wrap onto curved glass: y = f(x,z)
        for v in me.vertices: v.co.y=target(v.co.x,v.co.z)-off+(v.co.y-loc[1])
    return o
def petal(w,l,cup,curl,seg=10,wav=.0):
    v=[];f=[]
    for i in range(seg+1):
        t=i/seg; ww=w*math.sin(math.pi*min(1,t*.86+.09))**.75
        for j in range(seg+1):
            s=j/seg*2-1; x=s*ww; y=l*t; z=cup*(s*s)*ww*1.4+curl*t*t*l+wav*math.sin(s*5+t*7)*t*w; v.append((x,y,z))
    n=seg+1
    for i in range(seg):
        for j in range(seg): a=i*n+j; f.append((a,a+1,a+n+1,a+n))
    return v,f
def flower(m,loc,sc,rnd,layers=((9,1,.25),(8,.82,.75),(6,.55,1.25)),w=.30):
    V=[];F=[]
    for n,l,lift in layers:
        for k in range(n):
            a=2*math.pi*(k+rnd.random()*.25)/n+l*3; v,f=petal(w*l*rnd.uniform(.9,1.1),l,.55,rnd.uniform(-.18,.05)); M=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(lift+rnd.uniform(-.08,.08),3,'X'); o=len(V); V+=[M@Vector(p) for p in v]; F+=[tuple(i+o for i in q) for q in f]
    o=mesh('flower',V,F,m); o.location=loc; o.scale=(sc,)*3; o.rotation_euler=(rnd.uniform(-.35,.35),rnd.uniform(-.35,.35),rnd.random()*6); return o
# ---------- arch
def arch(z0,w,h,y,depth,outer,m,cusps=9,cusp=.10,bev=.03):
    P=[(-w,z0),]; N=cusps; c0=Vector((0,h)); 
    pts=[]
    for i in range(241):
        u=i/240; a=math.pi*(1-u); x=w*math.cos(a); pk=(1-abs(math.cos(a)))**2.4*.26*w; z=h+w*.98*math.sin(a)+pk; k=abs(math.sin(N*math.pi*u))**.8; r=1-cusp*(1-k); pts.append((x*r,h+(z-h)*r))
    P+=pts+[(w,z0)]
    c=D.curves.new('arch','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=depth/2; c.bevel_depth=bev; c.bevel_resolution=3
    ow,oh=outer
    for q in([(-ow,z0),(ow,z0),(ow,oh),(-ow,oh)],P):
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for i,(x,z) in enumerate(q): s.points[i].co=(x,z,0,1)
    o=link(D.objects.new('arch',c)); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0); c.materials.append(m); return o
def box(x0,x1,y0,y1,z0,z1,m,b=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=C.object; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(scale=True); mo=o.modifiers.new('b','BEVEL'); mo.width=b; mo.segments=3; o.data.materials.append(m); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.6); return o
def sky(top,mid,low,sun,sx,sz,sr,power,glow,y=14):
    m=D.materials.new('sky'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new; o=nd(m,'ShaderNodeOutputMaterial'); e=nd(m,'ShaderNodeEmission'); g=nd(m,'ShaderNodeNewGeometry'); s=nd(m,'ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0])
    mr=nd(m,'ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1; mr.inputs['From Max'].default_value=8; L(s.outputs['Z'],mr.inputs[0]); r=nd(m,'ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].color=srgb(low); E[1].color=srgb(top); x=E.new(.38); x.color=srgb(mid); L(mr.outputs[0],r.inputs[0])
    d=nd(m,'ShaderNodeVectorMath',operation='DISTANCE'); L(g.outputs['Position'],d.inputs[0]); d.inputs[1].default_value=(sx,y,sz); dr=nd(m,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); dr.inputs['From Min'].default_value=sr*1.03; dr.inputs['From Max'].default_value=sr*.97; L(d.outputs['Value'],dr.inputs[0]); ex=nd(m,'ShaderNodeMath',operation='MULTIPLY'); ex.inputs[1].default_value=-1.1/sr; L(d.outputs['Value'],ex.inputs[0]); ep=nd(m,'ShaderNodeMath',operation='EXPONENT'); L(ex.outputs[0],ep.inputs[0]); gl=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD'); gl.inputs[1].default_value=glow; L(ep.outputs[0],gl.inputs[0]); L(dr.outputs[0],gl.inputs[2])
    mx=nd(m,'ShaderNodeMix',data_type='RGBA'); L(gl.outputs[0],mx.inputs['Factor']); mx.clamp_factor=False; L(r.outputs[0],[i for i in mx.inputs if i.name=='A' and i.type=='RGBA'][0]); [i for i in mx.inputs if i.name=='B' and i.type=='RGBA'][0].default_value=sun; L([q for q in mx.outputs if q.type=='RGBA'][0],e.inputs[0]); e.inputs[1].default_value=power; L(e.outputs[0],o.inputs[0])
    p=mesh('sky',[(-20,y,-6),(20,y,-6),(20,y,16),(-20,y,16)],[(0,1,2,3)],m,False); return m,d
def area(loc,tgt,w,h,power,col=(1,1,1),cam=False,gloss=True):
    l=D.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=w; l.size_y=h; l.energy=power; l.color=col[:3]; o=link(D.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=cam; o.visible_glossy=gloss; return o
def glow(loc,w,h,col,power,edge=1.0):
    m=D.materials.new('glow'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new; o=nd(m,'ShaderNodeOutputMaterial'); e=nd(m,'ShaderNodeEmission'); tc=nd(m,'ShaderNodeTexCoord'); g=nd(m,'ShaderNodeTexGradient',gradient_type='SPHERICAL'); mp=nd(m,'ShaderNodeMapping'); L(tc.outputs['Object'],mp.inputs[0]); mp.inputs['Scale'].default_value=(1/w,1,1/h); L(mp.outputs[0],g.inputs[0]); pw=nd(m,'ShaderNodeMath',operation='POWER'); pw.inputs[1].default_value=edge; L(g.outputs[1],pw.inputs[0]); mu=nd(m,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=power; L(pw.outputs[0],mu.inputs[0]); L(mu.outputs[0],e.inputs[1]); e.inputs[0].default_value=col; tr=nd(m,'ShaderNodeBsdfTransparent'); ad=nd(m,'ShaderNodeAddShader'); L(e.outputs[0],ad.inputs[0]); L(tr.outputs[0],ad.inputs[1]); L(ad.outputs[0],o.inputs[0])
    p=mesh('glow',[(-w,0,-h),(w,0,-h),(w,0,h),(-w,0,h)],[(0,1,2,3)],m,False); p.location=loc; p.visible_camera=False; p.visible_glossy=False; p.visible_diffuse=False; p.visible_shadow=False; return p
def flag(loc,tgt,w,h):  # black card: gives glass a dark, readable edge
    m=mat('flag',Base_Color=(0,0,0,1),Roughness=1,Specular_IOR_Level=0); p=mesh('flag',[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],m,False); p.location=loc; p.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); p.visible_camera=False; p.visible_diffuse=False; p.visible_shadow=False; p.visible_glossy=False; return p
def sunl(direction,power,col,angle=.02):
    l=D.lights.new('s','SUN'); l.energy=power; l.color=col[:3]; l.angle=angle; o=link(D.objects.new('s',l)); o.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler(); return o
# ---------- bottles. All stand on z=0, face -Y
def tube(m,top,bot,x=0): 
    v,f=loft(cyl(.022,bot,top,.002,24)); return mesh('tube',v,f,m)
def bottle_subah():  # river pebble, pearl cap
    G=glass('gA',(.985,.99,1,1)); H=1.06
    def sup(a,b,h,z0,sq=2.35,n=128,m=56,flat=.0):
        R=[]
        for i in range(m+1):
            t=-math.pi/2+math.pi*i/m; ct=max(1e-4,math.cos(t))**(2/2.35); st=math.copysign(abs(math.sin(t))**(2/2.35),math.sin(t)); z=z0+h/2+h/2*st
            R.append([(a*ct*math.copysign(abs(math.cos(k*2*math.pi/n))**(2/sq),math.cos(k*2*math.pi/n)),b*ct*math.copysign(abs(math.sin(k*2*math.pi/n))**(2/sq),math.sin(k*2*math.pi/n)),max(z,z0+flat)) for k in range(n)])
        return R
    out=sup(.62,.36,H+.02,-.02,flat=.02); inn=sup(.50,.245,H-.23,.115); mesh('glassA',*join(loft(out),loft(inn,flip=True)),G)
    liq=[[ (x*1.006,y*1.01,min(z,.80)) for x,y,z in r] for r in sup(.50,.245,H-.23,.114)]; mesh('liqA',*loft(liq),glass('lA',ior=1.36,vol=srgb('#ffb9a6'),dens=2.6))
    S=metal('silver','#dfe0e4',.1); mesh('neckA',*loft(cyl(.135,H-.03,H+.085,.012)),S,ang=40); mesh('neckA2',*loft(cyl(.165,H+.05,H+.082,.01)),S,ang=40)
    P=mat('pearl',Base_Color=srgb('#f6ece6'),Roughness=.16,Coat_Weight=1.0,Coat_Roughness=.03,Subsurface_Weight=.25,Subsurface_Radius=(.2,.12,.1),Sheen_Weight=.2); P.node_tree.nodes['Principled BSDF'].inputs['Thin Film Thickness'].default_value=380; P.node_tree.nodes['Principled BSDF'].inputs['Thin Film IOR'].default_value=1.45
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=.215,location=(0,0,H+.285)); C.object.data.materials.append(P); C.object.data.shade_smooth()
    tube(glass('tb',ior=1.42),H-.05,.17); ink=mat('inkA',Base_Color=srgb('#7a2f3c'),Roughness=.3,Metallic=.5)
    def y(x,z): 
        e=2.35; zz=min(.9999,abs((z-.02-H/2+.02)/((H+.02)/2))); q=(1-zz**e); q=max(1e-4,q)**(1/e); r=min(.999,abs(x)/(.62*q)); return -.36*q*(1-r**e)**(1/e)
    text('पहर',.20,ink,(0,0,.60),.002,True,target=y); text('SUBAH',.062,ink,(0,0,.405),.0015,space=1.35,bev=.0006,target=y)
    # dew
    rnd=random.Random(4); dg=glass('dew',ior=1.33); V=[];F=[]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); ico=C.object; iv=[v.co.copy() for v in ico.data.vertices]; iff=[tuple(p.vertices) for p in ico.data.polygons]; D.objects.remove(ico)
    for _ in range(330):
        z=rnd.uniform(.06,H-.06); x=rnd.uniform(-.6,.6); q=(1-min(.999,abs((z-H/2)/(H/2+.01)))**2.35)**(1/2.35)
        if abs(x)>.60*q or (abs(x)<.27 and .33<z<.75): continue
        r=.0045+.016*rnd.random()**3.5; yy=y(x,z); o=len(V); V+=[(x+p.x*r,yy+p.y*r*.62,z+p.z*r*1.08) for p in iv]; F+=[tuple(i+o for i in t) for t in iff]
    mesh('dew',V,F,dg); return H+.5
def bottle_dopahar(): # tall green slab, brass cube
    G=glass('gB',(.96,1,.965,1)); H=1.32; a,b=.40,.25; sh=lambda i:dens(rrect(a-i,b-i,.035))
    si=lambda i:dens(rrect(a-.075-i,b-.075-i,.03)); mesh('glassB',*join(loft(prism(sh,0,H,.022)),loft(prism(si,.20,H-.09,.03),flip=True)),G,ang=50)
    sl=lambda i:[(x*1.004,y*1.006) for x,y in si(i)]; mesh('liqB',*loft(prism(sl,.199,H-.24,.012)),glass('lB',ior=1.36,vol=srgb('#5f9e2c'),dens=6.5),ang=50)
    B=metal('brass','#d8a848',.2,(1,1,60)); mesh('neckB',*loft(cyl(.13,H-.01,H+.05,.008)),B,ang=40); cp=lambda i:dens(rrect(.215-i,.215-i,.02)); mesh('capB',*loft(prism(cp,H+.045,H+.44,.014)),B,ang=50); g=metal('brassd','#7c5a20',.3); mesh('grv',*loft(prism(lambda i:dens(rrect(.217-i,.217-i,.02)),H+.12,H+.128,.001)),g)
    tube(glass('tb',ior=1.42),H-.05,.23)
    pl=lambda i:dens(rrect(.225-i,.012,.011)); v,f=loft(prism(lambda i:rrect(.23-i,.30-i,.02),0,.014,.004)); o=mesh('plate',v,f,metal('platem','#e0b355',.24,(60,1,1)),ang=40); o.rotation_euler=(math.pi/2,0,0); o.location=(0,-b+.0005,.70)
    k=mat('enamel',Base_Color=srgb('#12301a'),Roughness=.25); text('पहर',.19,k,(0,-b-.0145,.765),.0012,True); text('DOPAHAR',.056,k,(0,-b-.0145,.53),.001,space=1.25,bev=.0005); return H+.44
def bottle_saanjh(): # fluted column, copper dome
    G=glass('gC',(1,.985,.965,1)); H=1.08; R=.40; prof=[(R-i,z) for z,i in edge(0,H,.05,10,10)]; inn=[(R-.09-i,z) for z,i in edge(.15,H-.08,.06,10,10)]
    mesh('glassC',*join(loft(rev(prof,384,32,.075)),loft(rev(inn,384),flip=True)),G)
    mesh('liqC',*loft(rev([(r*1.004,min(z,H-.2)) for r,z in inn],384)),glass('lC',ior=1.36,vol=srgb('#f0601c'),dens=3.6))
    K=metal('copper','#e2895a',.15); mesh('neckC',*loft(cyl(.17,H-.02,H+.06,.01)),K,ang=40)
    dome=[(.235,H+.05),(.25,H+.06),(.25,H+.10)]+[(.25*math.cos(t)**.8,H+.10+.30*math.sin(t)) for t in [math.pi/2*i/40 for i in range(1,40)]]; mesh('capC',*loft(rev(dome,320,20,.07)),K)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.045,location=(0,0,H+.425)); C.object.data.materials.append(K); C.object.data.shade_smooth()
    band=[(R+.012,.44),(R+.018,.446),(R+.018,.734),(R+.012,.74),(R-.02,.74),(R-.02,.44)]; mesh('band',*loft(rev(band,256),cap=(False,False)),metal('bandm','#d97f50',.22,(1,1,40)),ang=40)
    for z in(.462,.718): mesh('ln',*loft(rev([(R+.0185,z-.003),(R+.021,z),(R+.0185,z+.003)],256),cap=(False,False)),K)
    tube(glass('tb',ior=1.42),H-.05,.19); y=lambda x,z:-math.sqrt(max(1e-4,(R+.018)**2-x*x)); k=mat('enamelC',Base_Color=srgb('#fff0da'),Roughness=.35); text('पहर',.165,k,(0,0,.625),.001,True,target=y,off=.0012,bev=.0006); text('SAANJH',.052,k,(0,0,.51),.0008,space=1.3,bev=.0004,target=y,off=.0012); return H+.47
def bottle_raat(): # cut octagon in smoked glass, ebony cap, gold inlay
    H=1.14; ch=.17
    def octo(w,d,c,i): w-=i;d-=i;P=[(w,-d+c),(w,d-c),(w-c,d),(-w+c,d),(-w,d-c),(-w,-d+c),(-w+c,-d),(w-c,-d)]; return dens(P,8)
    def ringz(i,z): return [(x,y,z) for x,y in i]
    A=.47;B=.29; out=[ringz(octo(A,B,ch,.012),0),ringz(octo(A,B,ch,0),.012),ringz(octo(A,B,ch,0),.80),ringz(octo(A,B,ch,.004),.806),ringz(octo(A-.19,B-.09,ch*.62,0),H-.006),ringz(octo(A-.20,B-.10,ch*.6,0),H)]
    inn=[ringz(octo(A-.08,B-.08,ch*.85,.02),.17),ringz(octo(A-.08,B-.08,ch*.85,0),.19),ringz(octo(A-.08,B-.08,ch*.85,0),.77),ringz(octo(A-.27,B-.17,ch*.35,0),H-.07)]
    mesh('glassD',*join(loft(out),loft(inn,flip=True)),glass('gD',(.90,.86,.84,1)),ang=12); lq=[[(x*1.004,y*1.006,z) for x,y,z in r] for r in inn[:3]]; lq[2]=[(x,y,.72) for x,y,z in lq[2]]; mesh('liqD',*loft(lq),glass('lD',ior=1.36,vol=srgb('#c4641a'),dens=5.0),ang=12)
    Au=metal('gold','#f7c56a',.26); mesh('neckD',*loft(cyl(.135,H-.01,H+.07,.008)),Au,ang=40)
    W_=mat('ebony',Base_Color=srgb('#20130e'),Roughness=.34,Coat_Weight=.6,Coat_Roughness=.12); t=W_.node_tree; n,mp=bumped(W_,14,.25,8,.01,(9,9,.7)); r=nd(W_,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[0].color=srgb('#0d0706'); r.color_ramp.elements[1].position=.66; r.color_ramp.elements[1].color=srgb('#4a2a19'); t.links.new(n.outputs['Fac'],r.inputs[0]); t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    mesh('capD',*loft([ringz(octo(.225,.225,.09,i),z) for z,i in edge(H+.06,H+.42,.014)]),W_,ang=20); mesh('ringD',*loft([ringz(octo(.230,.230,.092,i),z) for z,i in edge(H+.10,H+.125,.003)]),Au,ang=20)
    tube(glass('tb',ior=1.42),H-.05,.22)
    Ag=mat('goldt',Base_Color=srgb('#ffd98c'),Roughness=.38,Metallic=.35,Emission_Color=srgb('#ffc870'),Emission_Strength=.16); text('पहर',.22,Ag,(0,-B-.002,.50),.004,True); text('RAAT',.066,Ag,(0,-B-.002,.285),.003,space=1.5,bev=.0006)
    for z in(.10,.74):
        c=[(x*1.003,y*1.003,zz) for zz in (z-.004,z+.004) for x,y in octo(A,B,ch,0)]; n=len(c)//2; mesh('inlay',c,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],Au,False)
    return H+.42
BOT=[bottle_subah,bottle_dopahar,bottle_saanjh,bottle_raat]
# ---------- shots
def ease(t): return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def common(shot,res=(1920,1080),spp=40):
    s=C.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.adaptive_min_samples=12; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'; c.denoising_quality='HIGH'
    c.max_bounces=11; c.diffuse_bounces=2; c.glossy_bounces=5; c.transmission_bounces=11; c.transparent_max_bounces=10; c.volume_bounces=0; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6; c.sample_clamp_direct=30; c.seed=7; c.blur_glossy=.3
    s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100; s.render.threads_mode='FIXED'; s.render.threads=2; s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - High Contrast'; s.render.image_settings.file_format='PNG'
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; return s,w.node_tree.nodes['Background']
def camera(lens=72,f=2.2):
    c=D.cameras.new('c'); c.lens=lens; c.sensor_width=36; c.dof.use_dof=True; c.dof.aperture_fstop=f; o=link(D.objects.new('c',c)); C.scene.camera=o; return o
def aim(cam,loc,tgt,foc=None,roll=0):
    cam.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); cam.rotation_euler=q.to_euler(); cam.data.dof.focus_distance=(Vector(foc or tgt)-Vector(loc)).length
def silk(m):
    N=380; v=[];f=[]
    for i in range(N+1):
        for j in range(N+1):
            x=(j/N-.5)*13; y=-5.6+i/N*9; r=math.hypot(x,y); q=noise.noise(Vector((x*.35+3,y*.5,1)))*2.2; a=math.sin((x*.9+y*1.5+q*1.6)*2.1); b=noise.noise(Vector((x*1.1-y*.7,y*.5+x*.3,4))); fl=min(1,max(0,(r-.60)/1.3)); fl=fl*fl*(3-2*fl); z=((1-math.sqrt(a*a+.035))*.34+b*.16+.02)*fl*(1 if y>-.2 else max(.42,1+(y+.2)*.55)); v.append((x,y,z-.0))
    n=N+1; return mesh('silk',v,[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(N) for j in range(N)],m)
def jali(y,m,z0=2.2,n=9,pitch=.52):
    c=D.curves.new('jali','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.04; w=n*pitch/2+.2
    s=c.splines.new('POLY'); q=[(-w,-w),(w,-w),(w,w),(-w,w)]; s.points.add(3); s.use_cyclic_u=True
    for i,p in enumerate(q): s.points[i].co=(*p,0,1)
    for i in range(n):
        for j in range(n):
            for (ox,oy,R,k) in((0,0,.20*pitch/.52,8),(.5,.5,.085*pitch/.52,4)):
                if ox and(i==n-1 or j==n-1): continue
                cx=(i-(n-1)/2+ox)*pitch; cy=(j-(n-1)/2+oy)*pitch; s=c.splines.new('POLY'); M=k*8; s.points.add(M-1); s.use_cyclic_u=True
                for a in range(M): t=2*math.pi*a/M; r=R*(.80+.24*abs(math.cos(k*t/2))); s.points[a].co=(cx+r*math.cos(t),cy+r*math.sin(t),0,1)
    o=link(D.objects.new('jali',c)); c.materials.append(m); return o
def build(shot):
    """returns fn(t) that poses camera and light for t in 0..1"""
    reset(); FN.clear(); s,bg=common(shot); rnd=random.Random(shot+11); cam=camera(64,2.0); cam.data.shift_x=-.105
    if shot==0:
        st=stone('st','#b57f78','#d3a398','#e8c6ba'); arch(-.4,1.55,1.75,2.6,.5,(9,9),st); arch(-.4,1.95,1.75,2.15,.35,(9,9),st)
        skym,sd=sky('#4f7db8','#eaa795','#ffcfa0',(1.0,.66,.36,1),.55,1.7,1.0,1.35,.75); bg.inputs[0].default_value=srgb('#b9cbe6'); bg.inputs[1].default_value=.55
        w=mat('water',Base_Color=srgb('#8b7f88'),Roughness=.025,Specular_IOR_Level=.9); n,mp=bumped(w,1.5,.28,3,.10); mesh('floor',[(-12,-8,0),(12,-8,0),(12,16,0),(-12,16,0)],[(0,1,2,3)],w,False)
        v,f=loft(rev([(1.02-i,z) for z,i in edge(-.06,.075,.03)],160)); sl=mesh('plinth',v,f,stone('s2','#cfa79a','#e6cabd','#f3e0d6',.45),ang=50); H=bottle_subah()
        for o in list(D.objects):
            if o.type in('MESH',) and o.name.split('.')[0] in('glassA','liqA','neckA','neckA2','Sphere','tube','txt','dew'): o.location.z+=.076
        fm=mat('mogra',Base_Color=srgb('#fffaf0'),Roughness=.5,Subsurface_Weight=.5,Subsurface_Radius=(.12,.1,.06),Subsurface_Scale=.3,Sheen_Weight=.3)
        for x,y,z,k in((-.78,-.42,.13,.17),(-.52,-.70,.12,.13),(.80,-.38,.14,.18),(-1.55,-.9,.03,.20),(1.55,-1.1,.03,.22),(1.9,.4,.03,.2),(-2.0,.5,.03,.2),(-1.15,-1.9,.03,.2),(.62,-.72,.115,.10),(2.5,-.5,.03,.18),(-2.7,-.4,.03,.2),(1.1,1.5,.03,.2)): flower(fm,(x,y,z),k,rnd)
        area((1.2,-5,2.2),(0,0,.2),2.6,1.6,150,srgb('#ffd9b8'),gloss=False); key=sunl((-.35,-1,-.32),3.2,srgb('#ffc59a'),.05); area((-3.2,-1.5,2.6),(0,0,.6),1.0,3.6,130,srgb('#cfe0ff')); area((3.0,-2.4,1.6),(0,0,.6),.5,3.0,70,srgb('#ffe6d2')); area((0,-1,5),(0,0,0),3,2,40,srgb('#dfe8ff')); flag((-1.25,.35,.7),(0,0,.6),.5,2.4); flag((1.25,.35,.7),(0,0,.6),.5,2.4)
        def pose(t):
            e=ease(t); a=lerp(-.42,.10,e); r=lerp(9.6,7.0,e); aim(cam,(r*math.sin(a),-r*math.cos(a),lerp(.34,1.02,e)),(lerp(.25,0,e),0,lerp(1.15,.84,e)),(0,-.3,.65)); sd.inputs[1].default_value=(.55-.3*e,14,lerp(-.2,2.9,e)); key.rotation_euler=Vector((-.45+.25*e,-1,lerp(-.12,-.42,e))).to_track_quat('-Z','Y').to_euler(); key.data.energy=lerp(1.4,3.6,e); mp.inputs['Location'].default_value=(t*.25,t*.15,t*.35); bg.inputs[1].default_value=lerp(.22,.42,e)
    if shot==1:
        st=stone('st','#c98a55','#e2ab74','#f0c795'); box(-9,9,.95,1.5,-1,9,st); box(-9,9,-6,3,-1,0,st,.01); box(-1.5,1.05,-.75,1.0,0,.26,st,.025); box(-2.6,-1.05,-.2,1.0,.0,.72,st,.025); box(1.35,3.2,-.1,1,0,.98,st,.025); box(1.9,4,.2,1,.9,1.75,st,.025)
        skym,sd=sky('#5aa0dd','#9cc9ea','#d8e9f0',(1,1,1,1),0,30,1,1,.0); bg.inputs[0].default_value=srgb('#a9cdf0'); bg.inputs[1].default_value=.75
        H=bottle_dopahar()
        for o in list(D.objects):
            if o.type=='MESH' and o.name.split('.')[0] in('glassB','liqB','neckB','capB','grv','tube','plate','txt'): o.location.z+=.262
        J=jali(0,st); J.visible_camera=False; J.visible_glossy=False
        area((0,-6.5,2.6),(0,0,1.2),5,2.6,95,srgb('#ffe2b4')); key=sunl((.8,.9,-1.15),7.5,srgb('#ffe9c4'),.009); area((-2.8,-2.6,2.2),(0,0,.9),.7,3.4,70,srgb('#ffffff')); area((2.4,-1.6,1.4),(0,0,.9),.5,2.8,45,srgb('#fff0d8')); glow((0,.62,.95),.62,1.0,srgb('#e9ffc0'),2.2,.8); flag((-.95,.3,.95),(0,0,.95),.35,2.4); flag((.95,.3,.95),(0,0,.95),.35,2.4); flag((-.5,-4.2,3.2),(0,0,1),1.2,.8)
        lf=mat('leaf',Base_Color=srgb('#4f7d23'),Roughness=.38,Subsurface_Weight=.2,Subsurface_Radius=(.05,.1,.02)); 
        for bx,by,bz,n,k in((-1.9,-.35,.73,16,.62),(2.35,.0,1.0,14,.5)):
            for i in range(n):
                v,f=petal(.035*rnd.uniform(.7,1.2),rnd.uniform(1.3,2.3),.5,rnd.uniform(-.55,-.15),14); o=mesh('blade',v,f,lf); o.location=(bx+rnd.uniform(-.1,.1),by+rnd.uniform(-.1,.1),bz-.05); o.rotation_euler=(rnd.uniform(1.0,1.5),0,rnd.uniform(0,6.28)); o.scale=(1,k,k)
        lm=mat('lime',Base_Color=srgb('#8fae1f'),Roughness=.32,Subsurface_Weight=.3,Subsurface_Radius=(.1,.12,.03)); bumped(lm,34,.35,3,.01)
        for x,y,r in((.78,-.42,.165),(-.92,-.5,.15)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=48,radius=r,location=(x,y,.26+r*.93)); o=C.object; o.scale=(1.13,1,.94); o.rotation_euler=(.2,.3,x); o.data.materials.append(lm); o.data.shade_smooth()
        def pose(t):
            e=ease(t); a=lerp(.52,-.12,e); r=lerp(9.2,7.3,e); aim(cam,(r*math.sin(a),-r*math.cos(a),lerp(2.5,1.35,e)),(0,0,lerp(.98,1.06,e)),(0,-.26,.95)); d=Vector((lerp(1.25,.45,e),.95,lerp(-.9,-1.25,e))).normalized(); key.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); J.location=Vector((.35,.2,1.0))-d*3.6; J.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    if shot==2:
        st=stone('st','#7e2f2a','#a8483a','#c56a4e'); arch(-.6,1.75,1.55,2.9,.5,(9,9),st); arch(-.6,2.15,1.55,2.45,.35,(9,9),st)
        skym,sd=sky('#5b2a55','#e8643a','#ffb04a',(1,.62,.20,1),0,1.8,1.45,1.9,.6); bg.inputs[0].default_value=srgb('#6d3a63'); bg.inputs[1].default_value=.5
        sm=mat('silk',Base_Color=srgb('#b3132f'),Roughness=.34,Sheen_Weight=.5,Sheen_Roughness=.3,Anisotropic=.5,Specular_IOR_Level=.7); bumped(sm,160,.05,2,.004); silk(sm); H=bottle_saanjh()
        pm=mat('rose',Base_Color=srgb('#d0244a'),Roughness=.45,Subsurface_Weight=.35,Subsurface_Radius=(.2,.05,.05),Subsurface_Scale=.2,Sheen_Weight=.4); P=[]
        for i in range(34):
            v,f=petal(.13,.24,.7,rnd.uniform(-.1,.5),10,.02); o=mesh('petal',v,f,pm); air=i<15
            x=rnd.uniform(.55,2.1)*rnd.choice((-1,1)); y=rnd.uniform(-1.5,.9); z=rnd.uniform(.5,2.7) if air else .16+rnd.random()*.14; o.rotation_euler=[rnd.uniform(-3,3) for _ in range(3)] if air else (rnd.uniform(-.4,.4),rnd.uniform(-.4,.4),rnd.random()*6); o.location=(x,y,z); o.scale=(rnd.uniform(.7,1.05),)*3; air and P.append((o,Vector((x,y,z)),Vector(o.rotation_euler),rnd.uniform(.5,1.2)))
        key=sunl((-.25,-1,-.30),4.6,srgb('#ff9a4a'),.04); area((-3,-1.6,2.0),(0,0,.6),.8,3.4,120,srgb('#ffb58a')); area((3.1,-1.9,1.8),(0,0,.6),.45,3.2,95,srgb('#ffd7c0')); flag((-1.05,.35,.6),(0,0,.6),.35,2.2); flag((1.05,.35,.6),(0,0,.6),.35,2.2); glow((0,.62,.62),.6,.9,srgb('#ff9a45'),1.6,.8); area((0,-3.5,4.4),(0,0,.3),2.4,1.2,60,srgb('#ff9d8a'))
        def pose(t):
            e=ease(t); a=lerp(-.30,.16,e); r=lerp(5.0,7.0,e); aim(cam,(r*math.sin(a),-r*math.cos(a),lerp(1.55,.92,e)),(0,0,lerp(1.0,.84,e)),(0,-.4,.6)); sd.inputs[1].default_value=(lerp(-.5,.15,e),14,lerp(3.6,1.55,e)); key.rotation_euler=Vector((lerp(-.05,-.35,e),-1,lerp(-.5,-.2,e))).to_track_quat('-Z','Y').to_euler()
            for o,p,q,k in P: o.location=p+Vector((.25*math.sin(t*3*k+p.x*5),-.1*t,-.75*t*k)); o.rotation_euler=q+Vector((2.2*k*t,1.6*k*t,.8*t))
    if shot==3:
        st=stone('st','#23264a','#363a68','#50558c',.6); arch(-.6,1.65,1.75,2.7,.5,(9,9),st); arch(-.6,2.05,1.75,2.25,.35,(9,9),st)
        skym,sd=sky('#070818','#141a48','#2c3a86',(.80,.86,1,1),.3,3.0,.92,1.35,.32)
        bg.inputs[0].default_value=srgb('#1c2350'); bg.inputs[1].default_value=.8
        w=mat('wet',Base_Color=srgb('#07070d'),Roughness=.06,Specular_IOR_Level=.7); n,mp=bumped(w,3.2,.16,7,.05); t_=w.node_tree; rr=nd(w,'ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.42; rr.color_ramp.elements[0].color=(.02,)*3+(1,); rr.color_ramp.elements[1].position=.62; rr.color_ramp.elements[1].color=(.34,)*3+(1,); t_.links.new(n.outputs['Fac'],rr.inputs[0]); t_.links.new(rr.outputs[0],t_.nodes['Principled BSDF'].inputs['Roughness']); mesh('floor',[(-12,-8,0),(12,-8,0),(12,16,0),(-12,16,0)],[(0,1,2,3)],w,False)
        H=bottle_raat(); wd=mat('oud',Base_Color=srgb('#2a160d'),Roughness=.7); n2,_=bumped(wd,12,.8,8,.03,(1,1,8)); r2=nd(wd,'ShaderNodeValToRGB'); r2.color_ramp.elements[0].color=srgb('#120805'); r2.color_ramp.elements[1].color=srgb('#8a5230'); wd.node_tree.links.new(n2.outputs['Fac'],r2.inputs[0]); wd.node_tree.links.new(r2.outputs[0],wd.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
        for x,y,l,a in((-.95,-.35,.62,.3),(-1.15,-.62,.45,1.1),(.98,-.42,.55,-.5),(1.3,-.15,.7,.4),(.80,-.78,.30,1.4)):
            N=18; R=[]
            for i in range(9): R.append([((.075+.035*noise.noise(Vector((k*.7,i*.5,x*9))))*math.cos(2*math.pi*k/N),(.055+.03*noise.noise(Vector((k*.7,i*.5,x*9+4))))*math.sin(2*math.pi*k/N),(i/8-.5)*l) for k in range(N)])
            o=mesh('chip',*loft(R),wd,ang=35); o.rotation_euler=(math.pi/2,0,a); o.location=(x,y,.055)
        em=D.materials.new('ember'); em.use_nodes=True; em.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.23,.03,1); em.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=26
        for i in range(10):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=rnd.uniform(.006,.013),location=(-1.0+rnd.uniform(-.25,.25),-.48+rnd.uniform(-.14,.14),.115+rnd.uniform(-.02,.02))); C.object.data.materials.append(em)
        key=sunl((-.2,-1,-.45),1.1,srgb('#a9bcff'),.03); area((-2.7,-1.2,1.8),(0,0,.6),.55,3.4,105,srgb('#ffbe7a')); area((2.9,-1.5,1.9),(0,0,.6),.45,3.4,95,srgb('#8ea6ff')); area((0,-2.2,4.2),(0,0,.4),1.6,.8,45,srgb('#ffdcae')); glow((0,.62,.42),.62,.72,srgb('#ff9a3c'),2.6,1.0); area((.3,-4.6,2.4),(0,0,.6),2.2,1.0,60,srgb('#ffd9a8'))
        def pose(t):
            e=ease(t); a=lerp(.40,-.10,e); r=lerp(9.0,6.9,e); aim(cam,(r*math.sin(a),-r*math.cos(a),lerp(.30,.98,e)),(0,0,lerp(1.0,.82,e)),(0,-.3,.6)); sd.inputs[1].default_value=(lerp(1.7,.25,e),14,lerp(1.2,3.5,e)); key.rotation_euler=Vector((lerp(-.6,-.05,e),-1,-.4)).to_track_quat('-Z','Y').to_euler()
    if shot==4:
        st=stone('st','#a5645a','#c98d7c','#e6b9a2'); arch(-.4,2.75,1.35,2.9,.5,(12,9),st); arch(-.4,3.2,1.35,2.45,.35,(12,9),st)
        skym,sd=sky('#3d5c9c','#e79a86','#ffc98e',(1,.68,.36,1),0,2.6,1.7,1.35,.6); bg.inputs[0].default_value=srgb('#b9b4d8'); bg.inputs[1].default_value=.42; cam.data.shift_x=0
        w=mat('water',Base_Color=srgb('#5d4a5c'),Roughness=.03,Specular_IOR_Level=.9); bumped(w,1.6,.22,3,.08); mesh('floor',[(-14,-8,0),(14,-8,0),(14,16,0),(-14,16,0)],[(0,1,2,3)],w,False)
        for fn,x,y,z,a in((bottle_subah,-1.95,-.25,.16,.10),(bottle_dopahar,-.66,.28,.42,.05),(bottle_saanjh,.62,-.05,.30,0),(bottle_raat,1.92,-.30,.12,-.08)):
            b4=set(D.objects); fn(); M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')
            C.view_layer.update()
            for o in set(D.objects)-b4: o.matrix_world=M@o.matrix_world
            v,f=loft(rev([(.74-i,q) for q,i in edge(-.06,z-.001,.025)],160)); p=mesh('pl',v,f,st,ang=50); p.location=(x,y,0)
            glow((x,y+.62,z+.6),.6,.9,srgb('#ffc890'),1.0,.8)
        area((0,-6.5,3.2),(0,0,.8),6,2.6,190,srgb('#ffe0c0')); sunl((-.3,-1,-.34),3.2,srgb('#ffb27a'),.05); area((-4.6,-1.6,2.4),(-1,0,.7),.9,3.6,150,srgb('#cfdcff')); area((4.6,-1.8,2.2),(1,0,.7),.6,3.4,130,srgb('#ffd8c0'))
        def pose(t): aim(cam,(0,-10.2,1.35),(0,0,1.12),(0,-.4,.8)); cam.data.dof.aperture_fstop=4
    pose.scene=s; return pose
def render(path,res=None,spp=None):
    s=C.scene
    if res: s.render.resolution_x,s.render.resolution_y=res
    if spp: s.cycles.samples=spp
    s.render.filepath=path; bpy.ops.render.render(write_still=True)
