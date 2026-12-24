"""last page: carved gold doors, and the mirror palace behind them. mahal.py <width> <samples> <out> hall hallp door doorp ..."""
from studio import *
from bpy_extras.object_utils import world_to_camera_view as wv
def sheesh(name,a,b,scale=9,tilt=.42):
    """mirror mosaic: every little tile leans its own way, so each one catches a different flame"""
    m=mat(name,Metallic=1.0,Roughness=.09); t=m.node_tree; L=t.links.new; P=t.nodes['Principled BSDF']; g=nd(m,'ShaderNodeNewGeometry'); tc=nd(m,'ShaderNodeTexCoord')
    v=nd(m,'ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=scale; v.inputs['Randomness'].default_value=.55; e=nd(m,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); e.inputs['Scale'].default_value=scale; e.inputs['Randomness'].default_value=.55
    for q in(v,e): L(tc.outputs['Object'],q.inputs['Vector'])
    s=nd(m,'ShaderNodeVectorMath',operation='SUBTRACT'); s.inputs[1].default_value=(.5,.5,.5); L(v.outputs['Color'],s.inputs[0]); k=nd(m,'ShaderNodeVectorMath',operation='SCALE'); k.inputs['Scale'].default_value=tilt; L(s.outputs[0],k.inputs[0]); ad=nd(m,'ShaderNodeVectorMath',operation='ADD'); L(g.outputs['Normal'],ad.inputs[0]); L(k.outputs[0],ad.inputs[1]); n=nd(m,'ShaderNodeVectorMath',operation='NORMALIZE'); L(ad.outputs[0],n.inputs[0]); L(n.outputs[0],P.inputs['Normal'])
    r=nd(m,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.02; r.color_ramp.elements[0].color=srgb('#1a0a04'); r.color_ramp.elements[1].position=.045; r.color_ramp.elements[1].color=(1,1,1,1); L(e.outputs['Distance'],r.inputs[0])
    sp=nd(m,'ShaderNodeSeparateColor'); L(v.outputs['Color'],sp.inputs[0]); c=nd(m,'ShaderNodeValToRGB'); c.color_ramp.elements[0].color=srgb(a); c.color_ramp.elements[1].color=srgb(b); c.color_ramp.elements[0].position=.35; c.color_ramp.elements[1].position=.75; L(sp.outputs[0],c.inputs[0])
    mx=nd(m,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mx.inputs[0].default_value=1; L(c.outputs[0],mx.inputs[6]); L(r.outputs[0],mx.inputs[7]); L(mx.outputs[2],P.inputs['Base Color']); q=nd(m,'ShaderNodeMapRange'); q.inputs['From Max'].default_value=.05; q.inputs['To Min'].default_value=.7; q.inputs['To Max'].default_value=.08; L(e.outputs['Distance'],q.inputs[0]); L(q.outputs[0],P.inputs['Roughness']); return m
def ringline(R,z,m,r=.010,n=160,star=0,dep=.0):
    c=D.curves.new('rl','CURVE'); c.dimensions='3D'; c.bevel_depth=r; s=c.splines.new('POLY'); s.points.add(n-1); s.use_cyclic_u=True
    for i in range(n): a=TAU*i/n; q=R*(1-dep*abs(math.sin(star*a/2))) if star else R; s.points[i].co=(q*math.cos(a),q*math.sin(a),z,1)
    c.materials.append(m); return link(D.objects.new('rl',c))
def flame_mats():
    f=D.materials.new('fl2'); f.use_nodes=True; P=f.node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value=(0,0,0,1); P.inputs['Emission Color'].default_value=(1,.50,.13,1); P.inputs['Emission Strength'].default_value=9; return f
def candle(loc,h,fl,wax,Au,s=1,lamp=0):
    v,f=loft(cyl(.035*s,0,h,.006,20)); o=mesh('cn',v,f,wax); o.location=loc; q=mesh('cf',*loft(rev([(.002,.0),(.013,.025),(.017,.055),(.010,.10),(.003,.135),(.001,.15)],16)),fl); q.location=(loc[0],loc[1],loc[2]+h+.012); q.scale=(s*1.15,)*3
    o=mesh('cb',*loft(rev([(.005,-.03),(.045,-.028),(.062,-.004),(.066,.012),(.05,.014),(.005,.012)],24)),Au); o.location=loc; o.scale=(s,)*3
    if lamp: l=D.lights.new('p','POINT'); l.energy=lamp; l.color=(1,.58,.24); l.shadow_soft_size=.06; p=link(D.objects.new('p',l)); p.location=(loc[0],loc[1],loc[2]+h+.14*s); p.visible_glossy=False
def chandelier(x,y,z,s,Au,fl,wax,Cg):
    cr=mesh('cr',*loft([[(r*math.cos(TAU*i/6),r*math.sin(TAU*i/6),q) for i in range(6)] for r,q in((.001,.5),(.30,.12),(.34,0),(.22,-.2),(.001,-.62))]),Cg,False); cr.location=(0,0,-60)
    def hang(p,q): inst(cr,(x+p[0]*s,y+p[1]*s,z+p[2]*s),(0,0,p[0]*9),q*s)
    o=mesh('ch',*loft(rev([(.01,-.62),(.05,-.60),(.10,-.50),(.05,-.40),(.04,-.30),(.16,-.18),(.20,-.05),(.12,.06),(.05,.12),(.05,.34),(.12,.42),(.14,.50),(.06,.58),(.04,.80),(.09,.88),(.04,.96),(.02,3.4),(.001,3.4)],64)),Au,ang=40); o.location=(x,y,z); o.scale=(s,)*3; hang((0,0,-.72),.16)
    for R,h,n in((1.12,-.02,16),(.78,.46,12),(.42,.88,8)):
        o=ringline(R*s,0,Au,.022*s,128); o.location=(x,y,z+h*s); o=ringline(R*s*.97,0,Au,.012*s,128); o.location=(x,y,z+(h-.07)*s)
        for i in range(n):
            a=TAU*(i+.5)/n; cx,cy=R*math.cos(a),R*math.sin(a); candle((x+cx*s,y+cy*s,z+(h+.06)*s),.17*s,fl,wax,Au,1.25*s)
            c=D.curves.new('ar','CURVE'); c.dimensions='3D'; c.bevel_depth=.012*s; b=c.splines.new('BEZIER'); b.bezier_points.add(2)
            for j,p in enumerate(((.05,h+.10),(R*.55,h-.20),(R,h))): q=b.bezier_points[j]; q.co=(p[0]*math.cos(a)*s,p[0]*math.sin(a)*s,p[1]*s); q.handle_left_type=q.handle_right_type='AUTO'
            c.materials.append(Au); link(D.objects.new('ar',c)).location=(x,y,z)
            a2=TAU*(i+1.5)/n; hang((cx,cy,h-.17),.085)
            for j in range(1,8): # swag of crystals to the next arm
                t=j/8; aa=a+(a2-a)*t; hang((R*math.cos(aa),R*math.sin(aa),h-.12-.30*R**.5*(1-(2*t-1)**2)),.045)
            for j in range(1,9): # and up to the next ring
                t=j/9; rr=R*(1-t)+(R-.34)*t; hang((rr*math.cos(a),rr*math.sin(a),h+.02+.48*t-.14*math.sin(math.pi*t)),.036)
    l=D.lights.new('p','POINT'); l.energy=210*s*s; l.color=(1,.66,.34); l.shadow_soft_size=.5; p=link(D.objects.new('p',l)); p.location=(x,y,z+.2*s); p.visible_glossy=False; p.visible_transmission=False
def hall(port=False):
    s,bg=begin((2560,1440),16); bg.inputs[0].default_value=srgb('#2a1420'); bg.inputs[1].default_value=.10; rnd=random.Random(9); s.cycles.sample_clamp_indirect=5
    Au=metal('goldp','#f2b455',.20); Ah=metal('gh','#ffd58c',.10); mb=stone('mb','#c8a680','#ecd8b8','#fff6e6',.18); mw=stone('mw','#b08a62','#dcbf98','#f6e8d0',.30); red=mat('red',Base_Color=srgb('#3a060c'),Roughness=.42,Coat_Weight=.35,Coat_Roughness=.2); bumped(red,30,.04,4,.004); sh=sheesh('sh','#ffd9a0','#f0a850',7.5); sh2=sheesh('sh2','#ffe9cc','#e8b070',11,.5); fl=flame_mats(); wax=mat('wax',Base_Color=srgb('#fff0d8'),Roughness=.5,Subsurface_Weight=.4,Subsurface_Radius=(.1,.06,.03),Emission_Color=(1,.55,.25,1),Emission_Strength=.25); Cg=glass('cg',(1,.99,.97,1),shadow=.96)
    # floor: black marble like still water, gold inlay
    fm=mat('fm',Base_Color=srgb('#160608'),Roughness=.05,Coat_Weight=1,Coat_Roughness=.02,Specular_IOR_Level=.8)
    mesh('fl',[(-14,-16,0),(14,-16,0),(14,18,0),(-14,18,0)],[(0,1,2,3)],fm,False)
    for R,st,dp in((1.72,0,0),(1.80,0,0),(2.55,16,.26),(2.62,0,0),(3.30,24,.16),(3.40,0,0)): ringline(R,.001,Au,.011,768 if st else 200,st,dp)
    for x in(-1.52,1.52):
        for y0,y1 in((-13,-3.4),(3.4,17)): c=D.curves.new('ln','CURVE'); c.dimensions='3D'; c.bevel_depth=.012; q=c.splines.new('POLY'); q.points.add(1); q.points[0].co=(x,y0,.001,1); q.points[1].co=(x,y1,.001,1); c.materials.append(Au); link(D.objects.new('ln',c))
    # five mirror arches, one behind another
    for i,y in enumerate((2.4,5.4,8.4,11.4,14.4)):
        A=cusp(0,1.95,2.35,-.1,9,.075); B=cusp(0,2.20,2.35,-.1,9,.05); O=[(-14,-.2),(14,-.2),(14,9.5),(-14,9.5)]
        poly('wl',[O,B],.10,.02,red if i==0 else mw,y); poly('in',[cusp(0,2.46,2.35,-.1,9,.05),A],.16,.03,mw,y); trim(cusp(0,2.48,2.35,0,9,.05),.028,Au,y-.20); trim(cusp(0,1.97,2.35,0,9,.075),.020,Ah,y-.20); trim(cusp(0,2.22,2.35,0,9,.055),.010,Ah,y-.21)
        for sx in(-1,1):
            pr=[(.02,0),(.36,0),(.36,.10),(.30,.15),(.33,.22),(.24,.32),(.20,.42),(.185,2.10),(.20,2.14),(.25,2.20),(.21,2.26),(.24,2.34),(.34,2.52),(.35,2.60),(.02,2.60)]; o=mesh('col',*loft(rev(pr,96,16,.07)),mb,ang=40); o.location=(sx*2.80,y-.62,0)
            for z,r in((.10,.365),(.32,.25),(2.12,.205),(2.20,.258),(2.60,.352)): q=ringline(r,z,Au,.020,96); q.location=(sx*2.80,y-.62,0)
            box(sx*2.80-.40,sx*2.80+.40,y-1.02,y-.05,2.60,2.74,mw,.02); box(sx*2.80-.42,sx*2.80+.42,y-1.04,y-.05,2.655,2.685,Au,.004)
        if i<2:
            if i==0: # gold jaal on the red lacquer: two families of waves make pointed cells, a flower in each
                p,q=.62,.86; c=D.curves.new('jl','CURVE'); c.dimensions='3D'; c.bevel_depth=.0115; fc=[]; cb=lambda x,z:(abs(x)<2.62 and z<2.75) or (z>=2.6 and (x/2.66)**2+((z-2.6)/2.75)**2<1)
                for sx in(-1,1):
                    for k in range(-2,16):
                        for h in(-1,1):
                            run=[]
                            for t in range(420):
                                z=t*.0235; x=sx*(1.6+k*p/1)+h*p/2*math.cos(math.pi*z/q)*(1-.18*math.cos(2*math.pi*z/q)); ok=not cb(x,z) and abs(x)<8.2
                                if ok: run.append((x,y-.135,z))
                                if (not ok or t==419) and len(run)>2:
                                    g=c.splines.new('POLY'); g.points.add(len(run)-1); [setattr(g.points[n],'co',(*v,1)) for n,v in enumerate(run)]; run=[]
                                elif not ok: run=[]
                        for m_ in range(12):
                            for of in(0,1):
                                X,Z=sx*(1.6+k*p+of*p/2),(m_*2+of)*q/1+ (0 if of else 0); 
                                if not cb(X*.95,Z-.1) and abs(X)<8: fc.append((X,Z))
                gl=mat('gjl',Base_Color=srgb('#f0b860'),Roughness=.38,Metallic=.45,Emission_Color=srgb('#ffb050'),Emission_Strength=.05); c.materials.append(gl); link(D.objects.new('jl',c)); Q=[]
                for X,Z in fc:
                    for g in range(8): a=TAU*g/8; Q.append([(X+.17*(u*math.cos(a)-v*math.sin(a)),Z+.17*(u*math.sin(a)+v*math.cos(a))) for u,v in((.22,0),(.5,.17),(.78,.15),(1,0),(.78,-.15),(.5,-.17))])
                poly('jf',Q,.012,.007,gl,y-.125)
        a=area((0,y+1.4,5.2),(0,y+1.2,0),2.6,.8,(190,190,170,150,130)[i],srgb('#ffd6a0')); a.visible_glossy=False
        for sx in(-1,1): a=area((sx*3.6,y-1.4,3.8),(sx*2.9,y,1.6),.5,.5,38,srgb('#ffa858')); a.visible_glossy=False
    backdrop('#a04a10','#ffe6b4',0,1.8,3.4,17.4,1.7); farjali(mw,16.2,.62)
    # side walls of mirror
    for sx in(-1,1):
        o=box(sx*7.6-.05,sx*7.6+.05,-10,18,0,9.5,red,.01)
    # throne: three steps, gold lotus plate
    for r,z0,z1 in((1.34,0,.20),(1.10,.20,.40),(.88,.40,.60)):
        mesh('st',*loft(rev([(.01,z0),(r-.03,z0),(r,z0+.03),(r,z1-.03),(r-.03,z1),(.01,z1)],192)),mb,ang=35); ringline(r+.004,z1-.045,Au,.015,192); ringline(r+.004,z0+.040,Ah,.008,192)
        for i in range(int(r*44)): a=TAU*i/int(r*44); q=inst(D.objects.get('bd0') or bd0(Ah),(r*1.004*math.cos(a),r*1.004*math.sin(a),(z0+z1)/2),(0,0,0),.017)
    mesh('dr',*loft(rev([(.01,.60),(.52,.60),(.56,.63),(.50,.69),(.40,.74),(.38,.80),(.44,.86),(.60,.92),(.68,.97),(.69,1.0),(.66,1.012),(.01,1.012)],192)),Au,ang=35)
    for n,rr,z,l,lean,w in((22,.42,.80,.36,1.02,.085),(22,.36,.80,.30,.72,.075)):
        for i in range(n):
            a=TAU*(i+(.5 if l<.33 else 0))/n; V=[];F=[]
            for j in range(11):
                t=j/10; ww=w*math.sin(math.pi*min(.98,t**.8*.92+.06))**.7*1.25
                for h in range(7): u=h/3-1; V.append((u*ww,-(rr+l*math.sin(lean)*t+.05*t*t),z+l*math.cos(lean)*t-.03*u*u+.02))
            F=[(j*7+h,j*7+h+1,j*7+h+8,j*7+h+7) for j in range(10) for h in range(6)]; o=mesh('lp',V,F,Ah if l<.33 else Au); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; o.rotation_euler=(0,0,a)
    # roses, petals, lamps
    rm=rosem(); lm=leafm2(); dm=dewmat()
    for sx in(-1,1):
        for i,(x,y,z,sc) in enumerate(((1.22,-.62,.20,.46),(1.52,-.30,.05,.54),(.98,-1.02,.06,.40),(1.42,-.92,.02,.36),(1.70,.15,.04,.42))):
            rose2(rm,(sx*x,y,z),sc,(.85,sx*.18,sx*(.3+i)),60+i+(5 if sx>0 else 0),44,1,10,dm)
            for q in range(4): a=rnd.random()*TAU; leaf2(lm,(sx*x+.2*sc*math.cos(a),y+.08,z+.02),sc*.8,sc*.28,(.35,0,a),q,.1)
    for i in range(46): r=rnd.uniform(1.5,3.6); a=rnd.uniform(math.pi*1.02,math.pi*1.98); o=loosepetal(rm,(r*math.cos(a),r*math.sin(a),.02),rnd.uniform(.10,.16),(rnd.uniform(-.2,.4),rnd.uniform(-.3,.3),rnd.random()*6),i); attr(o,'u',[0]*len(o.data.vertices))
    for sx in(-1,1):
        for i in range(9): y=-6.4+i*.85+(3.4 if i>6 else 0); candle((sx*(1.86 if not port else 1.36),y,.03),(.17,.27,.21)[i%3],fl,wax,Au,1.25,3.5 if i%2 else 0)
        for i in range(4): a=math.pi*1.5+sx*(.42+i*.24); candle((1.0*math.cos(a),1.0*math.sin(a),.43),(.12,.17,.10,.14)[i],fl,wax,Au,.85,2.2 if i%2 else 0)
        for i in range(5): y=3.4+i*3; candle((sx*1.45,y,.03),.34,fl,wax,Au,1.3,6)
    # flames nobody sees directly, only in the mirrors
    for i in range(190):
        q=link(D.objects.new('hf',D.objects['cf'].data)); q.location=(rnd.uniform(-7,7),rnd.uniform(-20,-9.5),rnd.uniform(.3,8)); q.scale=(2.6,)*3; q.visible_camera=False; q.visible_diffuse=False
    chandelier(0,.9,4.36 if not port else 4.45,.90 if not port else .74,Au,fl,wax,Cg)
    for y,sc in((6.9,.62),(12.9,.6)): chandelier(0,y,3.75,sc,Au,fl,wax,Cg)
    spot((0,-5.6,4.6),(0,0,.8),700,'#fff0d8',30,.3); area((0,-5.5,3.6),(0,0,.8),2.6,.5,130,srgb('#fff2dc')); area((-2.6,-3.2,1.6),(0,0,.8),.25,1.6,60,srgb('#ffe0b0')); area((2.6,-3.2,1.6),(0,0,.8),.25,1.6,60,srgb('#ffe0b0')); spot((-4,-4,4),(-.9,-.4,.3),260,'#ffb878',36,.2); spot((4,-4,4),(.9,-.4,.3),260,'#ffb878',36,.2)
    for sx in(-1,1): spot((sx*1.4,-4.5,3.2),(sx*3.6,2.3,3.0),1150,'#ffd8a6',78,.3); spot((sx*3.6,.2,.3),(sx*3.4,2.4,4.6),320,'#ffb870',70,.2)
    cam=camera(44.5,5.6); aim(cam,(0,-13.0,1.95),(0,0,2.42),(0,0,1.3)); r=s.render; r.resolution_x,r.resolution_y=3840,2160
    if port: cam.data.sensor_fit='HORIZONTAL'; cam.data.lens=112; cam.data.shift_y=-.12; r.resolution_x,r.resolution_y=1440,2880
    C.view_layer.update(); a=wv(s,cam,Vector((0,-.30,1.012))); b=wv(s,cam,Vector((0,0,1.012+2.80*.82))); e=wv(s,cam,Vector((.70,0,1.012))); print('PLACE','port' if port else 'land','base',round(1-a.y,4),'top',round(1-b.y,4),'halfw',round(e.x-.5,4),flush=True); return s
def bd0(m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1); b=C.object; b.name='bd0'; b.data.shade_smooth(); b.data.materials.append(m); b.location=(0,0,-80); return b
def door(port=False):
    W=2.08 if port else 8.0; H=9.0; s,bg=begin((2560,1440),16); bg.inputs[0].default_value=srgb('#ffb878'); bg.inputs[1].default_value=.05; Au=metal('goldp','#eeb052',.25); Ah=metal('gh','#ffd48a',.13); Ad=metal('gd','#a8672a',.38); wd=stone('wd','#1c0506','#340a0c','#54161a',.34); en=stone('en','#0c0405','#1c0709','#301014',.22)
    box(-W-.4,-.012,0,.3,-.4,H+.4,wd,.012); box(.012,W+.4,0,.3,-.4,H+.4,wd,.012); BD=[]
    def bead(x,z,r,y=-.05): BD.append((x,y,z,r))
    def frame(x0,x1,z0,z1,w,m,y=.0,d=.07):
        for q in((x0,x1,z0,z0+w),(x0,x1,z1-w,z1),(x0,x0+w,z0,z1),(x1-w,x1,z0,z1)): box(q[0],q[1],y-d,y,q[2],q[3],m,min(w,d)*.42)
    def beadrect(x0,x1,z0,z1,r):
        p=r*2.35; n=round((x1-x0)/p); k=round((z1-z0)/p)
        for i in range(n+1): bead(x0+(x1-x0)*i/n,z0,r); bead(x0+(x1-x0)*i/n,z1,r)
        for i in range(1,k): bead(x0,z0+(z1-z0)*i/k,r); bead(x1,z0+(z1-z0)*i/k,r)
    def flower(x,z,sc,n,m,y,l0=.24,w=.17):
        T=(.12,.25,.4,.55,.7,.82,.92); f=lambda t:w*math.sin(math.pi*t**.85)**.8; U=[(l0,0)]+[(l0+(1-l0)*t,f(t)) for t in T]+[(1,0)]+[(l0+(1-l0)*t,-f(t)) for t in T[::-1]]
        poly('pt',[[(x+sc*(u*math.cos(a)-v*math.sin(a)),z+sc*(u*math.sin(a)+v*math.cos(a))) for u,v in U] for a in(TAU*k/n for k in range(n))],.02*sc+.004,.028*sc,m,y)
        if sc<1: q=mesh('kn',*loft(rev([(.001,.20),(.10,.17),(.19,.08),(.22,.0),(.02,-.02)],32)),Ah); q.scale=(sc,)*3; q.rotation_euler=(math.pi/2,0,0); q.location=(x,y,z)
    cols,rows=(1,5) if port else (3,4)
    for sx in(-1,1):
        lo,hi=(.06,W-.02) if sx>0 else (-W+.02,-.06); frame(lo,hi,.04,H-.04,.13,Au); beadrect(lo+.19,hi-.19,.23,H-.23,.034); frame(lo+.25,hi-.25,.29,H-.29,.05,Ad,d=.05)
        x0,x1,z0,z1=lo+.36,hi-.36,.40,H-.40; pw,ph=(x1-x0)/cols,(z1-z0)/rows
        for i in range(cols):
            for j in range(rows):
                cx,cz=x0+pw*(i+.5),z0+ph*(j+.5); a,b=pw/2-.07,ph/2-.07; box(cx-a,cx+a,-.02,.0,cz-b,cz+b,en,.01); frame(cx-a,cx+a,cz-b,cz+b,.045,Au,d=.075); w=a*.74; h=cz+b*.10
                poly('nich',[[(cx-a+.05,cz-b+.05),(cx+a-.05,cz-b+.05),(cx+a-.05,cz+b-.05),(cx-a+.05,cz+b-.05)],cusp(cx,w,h,cz-b*.80,7,.07)],.022,.012,Ad,-.02); trim(cusp(cx,w,h,cz-b*.80,7,.07)+[(cx-w,cz-b*.80)],.018,Ah,-.055)
                flower(cx,cz-b*.10,min(w*.80,b*.50),16,Au,-.03); flower(cx,cz-b*.10,min(w*.80,b*.50)*.62,12,Ah,-.06)
                for qx in(-1,1): flower(cx+qx*a*.80,cz+b*.80,a*.15,8,Ah,-.05)
                for k in range(5): bead(cx+(k-2)*a*.28,cz-b*.90,.026,-.05)
    R=1.62 if port else 2.42; cz=H*.53; y=-.10
    def disc(r0,r1,d,m,yy): q=mesh('ds',*loft(rev([(max(r0,.002),0),(r1,0),(r1,d*.6),(r1-d*.5,d),(max(r0,.002),d)],256)),m,ang=35); q.rotation_euler=(math.pi/2,0,0); q.location=(0,yy,cz)
    disc(0,R,.09,Ad,0); disc(0,R*.985,.10,en,-.01)
    def ring(r,t,m,yy): q=ringline(r,0,m,t,256); q.rotation_euler=(math.pi/2,0,0); q.location=(0,yy,cz)
    ring(R,.050,Au,-.09); ring(R*.90,.020,Ah,-.11); ring(R*.61,.034,Au,-.13); ring(R*.565,.012,Ah,-.12)
    for i in range(int(R*34)): a=TAU*(i+.5)/int(R*34); bead(R*.95*math.cos(a),cz+R*.95*math.sin(a),R*.018,-.11)
    flower(0,cz,R*.885,32,Au,-.115,.70,.062); flower(0,cz,R*.80,32,Ah,-.135,.78,.045); disc(0,R*.56,.05,en,-.11)
    for k in range(40): a=TAU*(k+.5)/40; bead(R*.588*math.cos(a),cz+R*.588*math.sin(a),R*.010,-.135)
    u=R*.0076; lg=mat('lgt',Base_Color=srgb('#ffd894'),Roughness=.32,Metallic=.5,Emission_Color=srgb('#ffc46a'),Emission_Strength=.22)
    for p in lotus_paths(): trim([((a-50)*u,cz+R*.10+(62-b)*u) for a,b in p+p[:1]],R*.0100,lg,-.165)
    FN.clear(); o=text('ROOH',R*.33,lg,(0,-.165,cz-R*.24),.03,space=1.08,bev=.006)
    for sx in(-1,1): # ring handles
        x=sx*(R+(.0 if port else .62)); 
        if not port:
            flower(x,cz+.30,.26,12,Ah,-.12); q=ringline(.36,0,Au,.045,96); q.rotation_euler=(math.pi/2+.10,0,0); q.location=(x,-.20,cz-.06)
    V=[];F=[]; su,sv=14,8 # every bead in one mesh
    for x,y,z,q in BD:
        o=len(V); V+=[(x+q*math.cos(TAU*a/su)*math.sin(math.pi*b/sv),y-q*.8*math.cos(math.pi*b/sv),z+q*math.sin(TAU*a/su)*math.sin(math.pi*b/sv)) for b in range(sv+1) for a in range(su)]; F+=[(o+b*su+a,o+b*su+(a+1)%su,o+(b+1)*su+(a+1)%su,o+(b+1)*su+a) for b in range(sv) for a in range(su)]
    mesh('bds',V,F,Ah)
    box(-.010,.010,-.02,.1,-.4,H+.4,mat('gap',Base_Color=(0,0,0,1),Roughness=1),.002)
    for x,z,p in((-W*.8-1,H+2,1500),(W*.8+1,H+2,1500),(0,H+3,900)): spot((x,-6.5,z),(x*.35,0,cz-.6),p*(1 if port else 2.4),'#ffdcae',86,.6)
    spot((0,-9,cz+1),(0,0,cz),1500 if not port else 700,'#ffe9cc',36 if not port else 26,.5); area((0,-8,H+3.5),(0,0,cz),W*2.2,1.6,900 if not port else 420,srgb('#fff0d8')); area((-W*1.3,-7,cz),(0,0,cz),.8,H,420,srgb('#ffe2b8')); area((W*1.3,-7,cz),(0,0,cz),.8,H,420,srgb('#ffe2b8'))
    c=D.cameras.new('c'); c.type='ORTHO'; cam=link(D.objects.new('c',c)); cam.location=(0,-20,H/2); cam.rotation_euler=(math.pi/2,0,0); s.camera=cam; r=s.render
    if port: c.sensor_fit='HORIZONTAL'; c.ortho_scale=2*W; r.resolution_x,r.resolution_y=1248,2700
    else: c.ortho_scale=16; r.resolution_x,r.resolution_y=3840,2160
    return s
if __name__=='__main__':
    import time; a=sys.argv[1:]
    for job in a[3:]:
        t=time.time(); s=globals()[job.rstrip('p')](job.endswith('p')); s.cycles.samples=int(a[1]); s.render.resolution_percentage=round(int(a[0])/3840*100); render(f'{R_}{a[2]}{job}.png'); print('R',job,round(time.time()-t),flush=True)
