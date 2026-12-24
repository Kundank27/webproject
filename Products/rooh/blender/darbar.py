"""last page: the bottle on a velvet cushion, on a dais between tied curtains. darbar.py <width> <samples> <out> darbar|darbarp"""
from studio import *
def velvet(name,a,b,sheen): return petalmat(name,[(0,a),(1,b)],sheen,.85,.0,(.1,.1,.1),0,.05,.9)
def sg(v,p): return math.copysign(abs(v)**p,v)
def cushion(m,Au,z,a=.98,b=.66,h=.20):
    V=[];F=[];nu,nv=128,48
    for j in range(nv+1):
        t=-math.pi/2+math.pi*j/nv
        for i in range(nu):
            f=TAU*i/nu; k=max(0,math.cos(t))**.42; x=sg(math.cos(f),.42)*k; y=sg(math.sin(f),.42)*k; c=abs(x*y); pin=1+.10*c-.05*(1-c)*max(abs(x),abs(y)); dip=.055*math.exp(-(x*x*3+y*y*2.4)) if t>0 else 0; wr=.008*math.sin(x*22+y*9)*c
            V.append((x*a*pin,y*b*pin,z+h+(h*(1-.55*c**2)*sg(math.sin(t),.75))-dip+wr))
    for j in range(nv):
        for i in range(nu): F.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
    o=mesh('cush',V,F,m); ue=[abs(math.sin(math.pi*(i//nu)/nv))*.9 for i in range(len(V))]; attr(o,'u',ue); attr(o,'e',ue)
    P=V[(nv//2)*nu:(nv//2+1)*nu]; c=D.curves.new('pip','CURVE'); c.dimensions='3D'; c.bevel_depth=.017; c.bevel_resolution=3; s=c.splines.new('POLY'); s.points.add(nu-1); s.use_cyclic_u=True
    for i,p in enumerate(P): s.points[i].co=(p[0]*1.004,p[1]*1.004,p[2],1)
    link(D.objects.new('pip',c)); c.materials.append(Au)
    for sx in(-1,1):
        for sy in(-1,1): tassel((sx*a*1.09,sy*b*1.09,z+h),.62,Au)
def tassel(p,s,Au):
    x,y,z=p; b=mesh('ts',*loft(rev([(.004,.02),(.04*s,.0),(.06*s,-.05*s),(.045*s,-.10*s),(.03*s,-.115*s),(.05*s,-.135*s),(.055*s,-.16*s)],32)),Au); b.location=p
    v,f=loft(rev([(.03*s,-.14*s),(.055*s,-.20*s),(.072*s,-.34*s),(.078*s,-.42*s),(.02*s,-.42*s)],72,24,.09)); o=mesh('ts',v,f,Au); o.location=p
def curtain(sx,m,Au,top=8.0,dx=0,dy=0,am=1.55):
    V=[];F=[];U=[];nu,nv=360,200; zt=.98
    def edge_(z):
        if z>zt: k=min(1,(z-zt)/3.2); e=1-(1-k)**2.6; return 3.62-dx-am*e,4.62-dx+.55*e
        k=min(1,(zt-z)/1.7); e=1-(1-k)**2; return 3.62-dx-.42*min(1,am)*e,4.62-dx+.30*e
    for j in range(nv+1):
        z=-1.0+(top+1.0)*j/nv; a,b=edge_(z); g=1-math.exp(-((z-zt)/.42)**2); 
        for i in range(nu+1):
            u=i/nu; w=u*TAU*8.5+.7*math.sin(u*9)+.5*math.sin(z*.9+u*4); f=math.sin(w)+.35*math.sin(2*w+1.1); V.append((sx*(a+(b-a)*(u+.012*math.sin(w*2))),dy-.35+(.055+.115*g)*f+.10*(1-g),z)); U.append(min(1,max(0,.5+.40*f)))
    for j in range(nv):
        for i in range(nu): q=(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i); F.append(q if sx>0 else q[::-1])
    o=mesh('cur',V,F,m); attr(o,'u',U); attr(o,'e',U)
    # gold braid down the inner edge, cord and tassel at the tie
    P=[(V[j*(nu+1)][0]-sx*.012,V[j*(nu+1)][1]-.03,V[j*(nu+1)][2]) for j in range(nv+1)]; c=D.curves.new('br','CURVE'); c.dimensions='3D'; c.bevel_depth=.030; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for i,p in enumerate(P): s.points[i].co=(*p,1)
    link(D.objects.new('br',c)); c.materials.append(Au)
    for dz in(-.045,.045):
        c=D.curves.new('cd','CURVE'); c.dimensions='3D'; c.bevel_depth=.036; s=c.splines.new('POLY'); s.points.add(40)
        for i in range(41): t=math.pi*i/40; s.points[i].co=(sx*(4.12-dx-.60*math.cos(t)),dy-.32-.30*math.sin(t),zt+dz-.10*math.sin(t),1)
        link(D.objects.new('cd',c)); c.materials.append(Au)
    tassel((sx*(3.70-dx),dy-.64,zt-.10),2.1,Au); tassel((sx*(3.92-dx),dy-.70,zt-.12),2.1,Au)
def darbar(port=False):
    s=world2(0,'back',(2560,1440),16); m=stone('dais','#1a0e07','#4a2d18','#8a5c34',.32); Au=metal('g3','#f0b050',.22)
    for x,y,z0,z1 in((3.1,.95,-.62,-.36),(2.45,.78,-.36,-.10),(1.75,.66,-.10,.16)):
        box(-x,x,-y,.70,z0,z1,m,.025); box(-x-.012,x+.012,-y-.014,-y,z1-.075,z1-.05,Au,.002); box(-x-.012,x+.012,-y-.014,-y,z0+.035,z0+.050,Au,.002)
    rv=velvet('rv','#2a0207','#7a0818','#ff5a68'); cv=velvet('cv','#240206','#6e0916','#ff4a58')
    cushion(cv,Au,.16)
    FN.clear(); b=set(bottle('#ffa010',4.2,q=1))|set(label()); e=place(b,0,-.02,.485,0,.80); relight(e,'#ffc050',1.5,.50,.72); gemcol(e,'#c01030')
    dx,dy,am=(2.22,-.95,.62) if port else (0,0,1.55)
    for sx in(-1,1):
        curtain(sx,rv,Au,8.0,dx,dy,am); spot((sx*(.6 if port else 1.2),-5.5,3.6),(sx*(3.9-dx),dy-.3,1.6),620,'#ffd0a8',46,.35); spot((sx*(2.4-dx*.5),-2.2+dy,5.2),(sx*(3.8-dx),dy-.2,.6),260,'#ff9a70',50,.2)
        if port: spot((sx*.5,-5.0,3.0),(sx*1.5,dy-.3,4.9),420,'#ffb890',44,.4)
        for x,y,z in(((.62,-1.22,-.62),(1.06,-1.30,-.62)) if port else((2.05,-.42,-.10),(2.78,-.58,-.36))): diya((sx*x,y,z),1.0 if port else 1.15)
    spot((0,-5.0,3.4),(0,-.1,.4),300,'#ffe0b8',22,.25); spot((0,-4.6,2.2),(0,-.6,-.2),160,'#ffc890',40,.4)
    if port: spot((0,-3.4,2.6),(0,1.6,4.4),420,'#ffb060',60,.6)
    studio(1.4,fill=1.25); cam=camera(56,3.2); aim(cam,(0,-13.2,1.75),(0,0,1.62),(0,-.3,1.2)); r=s.render; r.resolution_x,r.resolution_y=2560,1440; cam.data.shift_y=.035
    if port: cam.data.sensor_fit='HORIZONTAL'; cam.data.lens=132; cam.data.shift_y=.18; r.resolution_x,r.resolution_y=1080,2160
    return s
if __name__=='__main__':
    import time; a=sys.argv[1:]
    for job in a[3:]:
        t=time.time(); s=darbar(job=='darbarp'); s.cycles.samples=int(a[1]); s.render.resolution_percentage=int(int(a[0])/2560*100); render(f'{R_}{a[2]}{job}.png'); print('R',job,round(time.time()-t),flush=True)
