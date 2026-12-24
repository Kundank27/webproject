"""ROOH studio: one plaster niche, one plinth, one sun. Two passes per world (sky / sun) so the page can move the shadows live."""
from palace import *
import rooh
def lotus_paths():
    T=[((50,62),(33,41.3),(50,16),(67,41.3)),((50,62),(49,37.5),(75,27),(73.5,55)),((50,62),(26.5,55),(25,27),(51,37.5)),((50,62),(62.6,42.6),(89.6,42.8),(73.1,64.2)),((50,62),(26.9,64.2),(10.4,42.8),(37.4,42.6))]
    q=lambda a,b,c,t:((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1])
    return [[q(a,b,c,i/14) for i in range(14)]+[q(c,d,a,i/14) for i in range(14)] for a,b,c,d in T]
def line(P,r,m,y,cyc=True,name='lb'):
    c=D.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=2; s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=cyc
    for i,(x,z) in enumerate(P): s.points[i].co=(x,y,z,1)
    o=link(D.objects.new(name,c)); c.materials.append(m); return o
def label(y=-.4235,sides=False):
    """house plate: dark enamel in a cusped gold frame, raised gold letters. Same plate front and back so the turntable still repeats"""
    out=[]; gold=mat('lbg',Base_Color=srgb('#ffcf7e'),Roughness=.34,Metallic=.55,Emission_Color=srgb('#ffc06a'),Emission_Strength=.10); en=mat('lbe',Base_Color=srgb('#0d0605'),Roughness=.30,Coat_Weight=.6,Coat_Roughness=.12)
    P=cusp(0,.265,.86,.455,7,.075); P=[(x,.455+(z-.455)*.93) for x,z in P]
    for s in range(4 if sides else 2):
        L=[poly('lbp',[P],.004,.002,en,y),line(P,.0065,gold,y-.006),line([(x*.90,.480+(z-.455)*.90) for x,z in P],.0022,gold,y-.0075)]
        L.append(text('ROOH',.158,gold,(0,y-.007,.690),.0035,space=1.06,bev=.0012)); L.append(text('ATTAR HOUSE',.0345,gold,(0,y-.006,.590),.0015,space=1.32,bev=.0004)); L.append(line([(-.075,.548),(.075,.548)],.0016,gold,y-.0065,False)); L.append(text('JAIPUR',.027,gold,(0,y-.006,.520),.0012,space=1.5,bev=.0003))
        for p in lotus_paths(): L.append(line([((a-50)*.0021,.812+(62-b)*.0021) for a,b in p],.0021,gold,y-.0065))
        for o in L:
            o.name='lab%d'%s
            if s==1: o.data=o.data.copy(); o.matrix_world=Matrix.Rotation(math.pi,4,'Z')@o.matrix_world
            if s>1: # smaller plate on the narrow faces, so the name is there at every angle
                o.data=o.data.copy(); o.matrix_world=Matrix.Rotation(math.pi/2*(1 if s==2 else -1),4,'Z')@Matrix.Translation((0,-.1372,.73))@Matrix.Diagonal((.80,1,.80,1))@Matrix.Translation((0,0,-.73))@o.matrix_world
        out+=L
    return out
W6=[ # plaster dark/mid/light, plinth, liquid (colour, density), sun, sky
 dict(n='hero',st=('#5e2c1e','#7d3f2c','#96523a'),pl=('#6b3524','#8a4834','#a45f46'),lq=('#ffa628',3.2),sun='#ffd9ae',sky='#c89a86'),
 dict(n='oud',st=('#1d120c','#2b1b12','#3b271b'),pl=('#20140d','#332116','#463022'),lq=('#c8641a',7),sun='#ffc58c',sky='#8d7a70'),
 dict(n='gulab',st=('#5f2030','#772b3c','#8d3b4c'),pl=('#662436','#803042','#984456'),lq=('#f01030',4.4),sun='#ffd8cc',sky='#c78f9c'),
 dict(n='kesar',st=('#824208','#9c560f','#b56d1e'),pl=('#8a4a0e','#a65f18','#be7828'),lq=('#ffa010',4.4),sun='#ffe3b0',sky='#c9a27a'),
 dict(n='neel',st=('#101738','#18224c','#223060'),pl=('#161f4a','#212e62','#2e3f7a'),lq=('#1a3cf0',3.4),sun='#dfe6ff',sky='#7f8fce'),
 dict(n='mitti',st=('#2a3a30','#394c3f','#4b6152'),pl=('#2f4035','#3f5446','#526a5a'),lq=('#18a8a4',3.2),sun='#fff0cf',sky='#93ad9f')]
SHIFT=-.14
def calm(a,b,c): # plaster, not camouflage: pull the tones together
    h=lambda x:[int(x[i:i+2],16) for i in(1,3,5)]; A,B,D_=h(a),h(b),h(c); m=lambda p,k:'#'+''.join('%02x'%round(B[i]+(p[i]-B[i])*k) for i in range(3)); return m(A,.42),b,m(D_,.42)
def niche(w):
    w=dict(w,st=calm(*w['st']),pl=calm(*w['pl']))
    st=stone('st',*w['st'],.86); pl=stone('pl',*w['pl'],.70); Z=-1.02
    arch(Z-.4,1.62,1.92,2.30,.70,(12,9),st,cusps=9,cusp=.075,bev=.035); arch(Z-.4,1.40,1.90,2.95,.60,(4,6),st,cusps=9,cusp=.075,bev=.03)
    mesh('bk',[(-6,3.25,-3),(6,3.25,-3),(6,3.25,8),(-6,3.25,8)],[(0,1,2,3)],st,False); mesh('fl',[(-14,-12,Z),(14,-12,Z),(14,4,Z),(-14,4,Z)],[(0,1,2,3)],pl,False)
    mesh('p1',*loft(rev([(.01,Z),(1.52,Z),(1.55,Z+.02),(1.55,Z+.30),(1.53,Z+.32),(.01,Z+.32)],160)),pl,ang=40); mesh('p2',*loft(rev([(.01,Z+.3),(1.12,Z+.3),(1.12,-.03),(1.10,-.004),(1.08,0),(.01,0)],160)),pl,ang=40)
def lights(w,part):
    bg=C.scene.world.node_tree.nodes['Background']; bg.inputs[0].default_value=srgb(w['sky'])
    if part!='sun':
        bg.inputs[1].default_value=.16; a=area((-6,-6,7),(0,1,.6),5,4,420,srgb(w['sky'])); a.visible_glossy=False; a=area((5,-7,3),(0,1,.6),3,4,110,srgb(w['sky'])); a.visible_glossy=False
    else: bg.inputs[1].default_value=0
    if part!='sky': sunl((.62,1.0,-.62),3.6,srgb(w['sun']),.012)
def props(k,rnd):
    """one honest ingredient beside the bottle, never more"""
    X,Y=-.80,-.42
    if k==1:
        wd=woodmat('#120904','#3a2011','#6e4626')
        for a_,b_,r in(((-1.0,-.24,.07),(-.52,-.68,.08),.10),((-.98,-.56,.07),(-.62,-.16,.10),.085),((-.96,-.34,.21),(-.58,-.60,.25),.08)): splinter(wd,a_,b_,r,rnd.random()*20)
    if k==2: rose2(rosem(),(X,Y,.03),.40,(.75,.30,.4),11,44,.95,10,dewmat())
    if k==3:
        br=metal('br','#d9a24e',.24); o=mesh('bowl',*loft(rev([(.01,.0),(.11,0),(.12,.02),(.10,.04),(.20,.10),(.245,.19),(.25,.20),(.238,.20),(.19,.115),(.09,.06),(.01,.055)],96)),br,ang=50); o.location=(X,Y,0); saffron(saffronmat(),X,Y,.10,.19,.12,900,rnd,.12)
    if k==4: lotus2(lotm(),mat('st4',Base_Color=srgb('#ffc53a'),Roughness=.5),(X,Y,.02),.36,(.35,.12,.3),2,1,dewmat(),8)
    if k==5:
        cl=stone('cl','#8a4a2c','#a8603c','#c27a52',.8)
        for x,y,q,ry in((X-.02,Y+.06,1.0,0),):
            o=mesh('kul',*loft(rev([(.01,0),(.115,0),(.125,.015),(.135,.10),(.165,.24),(.185,.33),(.182,.345),(.168,.345),(.150,.24),(.118,.04),(.01,.035)],96)),cl,ang=50); o.location=(x,y,0); o.scale=(q,)*3
def cam():
    c=rooh.stagecam(22); c.data.dof.use_dof=False; c.data.shift_x=SHIFT; return c
def cam_p():
    """same eye point, taller frame, bottle in the upper half: the phone picture"""
    c=rooh.stagecam(22); c.data.dof.use_dof=False; c.data.sensor_fit='VERTICAL'; c.data.sensor_height=24.3; c.data.lens=48; c.data.shift_y=-.113; C.scene.render.resolution_x,C.scene.render.resolution_y=1000,2000; return c
def scene(k,part,res,spp,show=False,port=False):
    s,bg=begin(res,spp); s.view_settings.view_transform='Standard'; s.view_settings.exposure=0; w=W6[k]; keep=set(D.objects)
    niche(w); lights(w,part); props(k,random.Random(k))
    K=set(D.objects); b=bottle(w['lq'][0],w['lq'][1],q=1 if show else .4); b=set(b)|set(label()); e=place(b)
    if show:
        relight(e,W6[k]['lq'][0],1.0,.5,.72); gemcol(e,w['lq'][0]); studio(1.0,fill=0)
    else:
        for o in D.objects:
            if o not in K: o.visible_camera=False
    cam_p() if port else cam(); return s
def screen(M,power=0):
    """a real carved window between the sun and the wall"""
    j=jali(0,mat('jj',Base_Color=(.02,.02,.02,1)),n=23,pitch=.62); d=Vector((.62,1.0,-.62)).normalized(); j.location=Vector(M)-d*9; j.rotation_euler=d.to_track_quat('Z','Y').to_euler(); j.visible_camera=False; j.visible_glossy=False; j.visible_transmission=False; j.visible_diffuse=False; return j
def filled(k,x,y,z,sc=1,a=0,q=.6):
    w=W6[k]; b0=set(D.objects); FN.clear(); b=set(bottle(w['lq'][0],w['lq'][1],q=q))|set(label()); e=place(b,x,y,z,a,sc); relight(e,w['lq'][0],.8,.5,.72); gemcol(e,w['lq'][0]); return e
def five(res,spp,port=False):
    s,bg=begin(res,spp); s.view_settings.view_transform='Standard'; s.view_settings.exposure=0; w=W6[0]; W=dict(w,st=calm(*w['st']),pl=calm(*w['pl'])); st=stone('st',*W['st'],.86); pl=stone('pl',*W['pl'],.70); lights(w,'all'); Z=-1.0
    mesh('bk',[(-14,2.3,-3),(14,2.3,-3),(14,2.3,10),(-14,2.3,10)],[(0,1,2,3)],st,False); mesh('fl',[(-14,-12,Z),(14,-12,Z),(14,4,Z),(-14,4,Z)],[(0,1,2,3)],pl,False)
    for x,h in zip((-3.0,-1.5,0,1.5,3.0),(0,.34,.68,.34,0)): box(x-.76,x+.76,-.75,.85,Z,h,pl,.03)
    for i,(x,h) in enumerate(zip((-3.0,-1.5,0,1.5,3.0),(0,.34,.68,.34,0))): filled((1,3,2,4,5)[i],x,0,h,1,(.10,.05,0,-.05,-.10)[i],.5)
    screen((0,1.5,2.2)); studio(1.0,fill=0); cam_=camera(48,22); aim(cam_,(0,-13.6,2.2),(0,0,1.95)); cam_.data.dof.use_dof=False
    if port: cam_.data.sensor_fit='HORIZONTAL'; cam_.data.lens=58; cam_.data.shift_y=.12; s.render.resolution_x,s.render.resolution_y=1080,2160
    return s
def close(k,which,res,spp):
    s,bg=begin(res,spp); s.view_settings.view_transform='Standard'; s.view_settings.exposure=0; w=W6[k]; niche(w); lights(w,'all'); filled(k,0,0,0,1,{'dome':.2,'plate':-.30,'foot':.62}[which],1.0); studio(1.0,fill=0); c=camera({'dome':120,'plate':112,'foot':112}[which],8)
    loc,t,f={'dome':((1.6,-5.4,2.9),(-.02,0,2.12),(.0,-.33,2.15)),'plate':((-1.7,-5.0,1.35),(.02,0,.86),(0,-.42,.72)),'foot':((2.4,-4.6,.95),(.0,0,.44),(.12,-.42,.4))}[which]; aim(c,loc,t,f); return s
STUDIO={'five':lambda r,p:five(r,p),'fivep':lambda r,p:five(r,p,True),'d-dome':lambda r,p:close(2,'dome',(r[0]*35//64,r[0]*40//64),p),'d-plate':lambda r,p:close(1,'plate',(r[0]*32//64,r[0]*40//64),p),'d-foot':lambda r,p:close(4,'foot',(r[0]*45//64,r[0]*30//64),p)}
def turn(spp,sc=1.0):
    """the bottle inside a white copy of the set: glass bends the real niche, the page tints it with each wall colour"""
    s,bg=begin((int(3328*sc),int(1872*sc)),spp); s.view_settings.view_transform='Standard'; s.view_settings.exposure=0; W=dict(st=('#9c9c9c','#b4b4b4','#c8c8c8'),pl=('#a4a4a4','#bcbcbc','#d0d0d0'),sun='#ffffff',sky='#ffffff'); niche(W); lights(W,'all'); K=set(D.objects)
    for o in K: o.visible_camera=False
    b=bottle('#ffffff',.0001); v=[n for n in D.materials['lq'].node_tree.nodes if n.type=='VOLUME_ABSORPTION'][0]; v.inputs['Color'].default_value=(1,1,0,1); v.inputs['Density'].default_value=1.15
    q=D.materials['sap'].node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=(.8,.8,.8,1); q.inputs['Emission Color'].default_value=(1,1,1,1); q.inputs['Emission Strength'].default_value=.35
    L=label(sides=True); P=set(b)|set(L); e=place(P); base_=link(D.objects.new('static',None)); relight(base_,'#ffffff',1.0,.5,.72); studio(1.0,srgb('#ffffff'),srgb('#ffffff'),fill=0)
    s.render.film_transparent=True; s.cycles.film_transparent_glass=False; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; rooh.stagecam(22).data.dof.use_dof=False; C.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view as wv
    B=[wv(s,s.camera,Vector((x,y,z))) for x in(-.74,.74) for y in(-.5,.5) for z in(-.09,2.80)]; r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=min(b.x for b in B),max(b.x for b in B),min(b.y for b in B),max(b.y for b in B); s.render.use_persistent_data=True
    return e,P
def sprayer():
    """the pump under the cap: crimp, stem, gold head with a nozzle, top of the dip tube"""
    st=set(D.objects); Au=metal('spg','#f2b654',.16); Hi=metal('sph','#ffd890',.08); dk=mat('spk',Base_Color=srgb('#120a06'),Roughness=.5)
    mesh('spr',*loft(rev([(.02,1.40),(.215,1.40),(.232,1.412),(.232,1.468),(.222,1.476),(.222,1.486),(.232,1.494),(.232,1.522),(.215,1.535),(.115,1.545),(.105,1.56),(.105,1.60),(.02,1.60)],96)),Au,ang=35)
    mesh('spr',*loft(rev([(.02,1.58),(.062,1.58),(.062,1.665),(.02,1.665)],48)),Hi,ang=35)
    mesh('spr',*loft(rev([(.02,1.645),(.150,1.645),(.160,1.655),(.160,1.668),(.150,1.678),(.150,1.862),(.143,1.880),(.128,1.888),(.105,1.882),(.05,1.868),(.02,1.866)],96)),Au,ang=35)
    for i in range(36):
        a=TAU*i/36; v,f=loft(cyl(.0052,1.405,1.465,.001,8)); o=mesh('spr',v,f,Hi); o.location=(.233*math.cos(a),.233*math.sin(a),0)
    for rad,y0,y1,m in((.036,-.166,-.140,Hi),(.024,-.170,-.150,dk),(.008,-.174,-.150,Hi)):
        v,f=loft(cyl(rad,y0,y1,.002,32)); o=mesh('spr',v,f,m); o.rotation_euler=(-math.pi/2,0,0); o.location=(0,0,1.785); o.data.transform(Matrix.Identity(4))
    v,f=loft(cyl(.02,1.05,1.41,.002,20)); mesh('spr',v,f,D.materials['tb'])
    return list(set(D.objects)-st)
def cls(o):
    n=o.name.split('.')[0]
    if n=='spr': return 5
    if n=='tube': return 0
    if n in('body','liq') or n[:3]=='lab': return 0
    if n in('n0','tube'): return 1
    if n=='collar': return 2
    if n=='n1': return 3
    if n in('dome','fin','gem'): return 4
    return 1 if o.location.z<1.7 else 3
def turntable2(out,spp,sc,frames,parts):
    import time; from os.path import exists; e,P=turn(spp,sc); t=time.time()
    S=sprayer(); 
    for o in S: o.parent=e; o.hide_render=True
    # the parts first: each one alone, then where the front plate is
    for k in parts:
        f=f'{R_}{out}pt{k}.exr'
        if exists(f): continue
        for o in P+type(P)(S) if isinstance(P,list) else P|set(S): o.hide_render=cls(o)!=k
        render(f); print('R pt',k,round(time.time()-t),flush=True)
    A=list(P)
    def masks(fr):
        sv=C.scene.cycles.samples; C.scene.cycles.samples=16
        for i in fr:
            f=f'{R_}{out}lm{i:02d}.exr'
            if exists(f): continue
            e.rotation_euler=(0,0,math.pi*i/30)
            for o in A: o.hide_render=o.name[:4] not in ('lab0' if math.cos(math.pi*i/30)>0 else 'lab1','lab3' if i%60 and i else 'none')
            render(f)
        C.scene.cycles.samples=sv
    for o in S: o.hide_render=True
    masks(frames); print('R lm',round(time.time()-t),flush=True)
    for o in A: o.hide_render=False
    for i in frames:
        f=f'{R_}{out}sp{i:02d}.exr'
        if exists(f): continue
        e.rotation_euler=(0,0,math.pi*i/30); render(f+'.tmp.exr'); __import__('os').replace(f+'.tmp.exr',f); print('R sp',i,round(time.time()-t),flush=True)
if __name__=='__main__':
    import time; a=sys.argv[1:]; res=tuple(map(int,a[0].split('x'))); spp=int(a[1]); out=a[2]
    if a[3]=='turn': turntable2(out,spp,float(a[4]),[int(x) for x in a[5].split(',')],[int(x) for x in a[6].split(',')] if len(a)>6 else []); sys.exit()
    for job in a[3:]:
        t=time.time()
        if job in STUDIO: STUDIO[job](res,spp); render(f'{R_}{out}{job}.png'); print('R',job,round(time.time()-t),flush=True); continue
        k,part=job.split('-'); show=part=='show'; scene(int(k),'all' if show else part.replace('P',''),res,spp,show,'P' in part); render(f'{R_}{out}{job}.png'); print('R',job,round(time.time()-t),flush=True)
