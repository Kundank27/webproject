from rooh import *; import time,glob
from bpy_extras.object_utils import world_to_camera_view as wv
T0=time.time(); O=R_+'o/'; os_=__import__('os'); os_.makedirs(O,exist_ok=True)
ok=lambda f: os_.path.exists(f) and os_.path.getsize(f)>2000
def go(f):  # write to a temp name first so a stop never leaves half a file
    t=f.replace(O,O+'tmp_'); render(t); os_.replace(t,f); print('R',f[len(O):],round(time.time()-T0),flush=True)
for k in range(5):
    if not ok(O+f'back{k}.png'): world(k,'back',(1920,1080),12); go(O+f'back{k}.png')
    if not ok(O+f'mid{k}.png'): world(k,'mid',(2560,1440),12); go(O+f'mid{k}.png')
N=30
if not all(ok(O+f'sp{i:02d}.exr') for i in range(N)) or not all(ok(O+f'pt{i}.exr') for i in range(5)):
    e,P=turntable(); s=C.scene; B=[wv(s,s.camera,Vector((x,y,z))) for x in(-.74,.74) for y in(-.5,.5) for z in(-.09,2.80)]; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=min(b.x for b in B),max(b.x for b in B),min(b.y for b in B),max(b.y for b in B)
    for i in range(N):
        f=O+f'sp{i:02d}.exr'
        if ok(f): continue
        e.rotation_euler=(0,0,math.pi*i/N); go(f)
    e.rotation_euler=(0,0,0); C.view_layer.update()
    def cls(o):
        n=o.name.split('.')[0]
        if n in('body','liq'): return 0
        if n in('n0','tube'): return 1
        if n=='collar': return 2
        if n=='n1': return 3
        if n in('dome','fin','gem'): return 4
        return 1 if o.location.z<1.7 else 3
    L=[(o,cls(o)) for o in P]; print('P parts',[sum(c==k for _,c in L) for k in range(5)])
    for k in range(5):
        f=O+f'pt{k}.exr'
        if ok(f): continue
        for o,c in L: o.hide_render=c!=k
        go(f)
for n,fn in(('ing',ingredients),('box',giftbox)):
    if ok(O+n+'.png'): continue
    p=fn(); C.scene.render.resolution_x,C.scene.render.resolution_y=2560,1440; p(0); C.scene.cycles.samples=13; go(O+n+'.png')
print('DONE',flush=True)
