"""five branded bottles on the palace dais. court.py <width> <samples> <out> court|courtp ..."""
from studio import *
def court(port=False):
    s=world2(0,'back',(2560,1440),16); m=stone('dais','#1a0e07','#4a2d18','#8a5c34',.35); box(-4.1,4.1,-.75,.65,-.62,-.30,m,.03); box(-3.6,3.6,-.52,.62,-.30,-.02,m,.03); Au=metal('g3','#f0b050',.25); box(-4.11,4.11,-.765,-.75,-.40,-.375,Au,.002); box(-3.61,3.61,-.535,-.52,-.11,-.085,Au,.002)
    for i,l in enumerate(L5):
        FN.clear(); b=set(bottle(l[0],l[1],q=.6))|set(label()); e=place(b,(i-2)*1.42,.12,-.02,0,(.74,.86,1.0,.86,.74)[i]); relight(e,l[2],l[3],.50,.72); gemcol(e,l[2])
    for sx in(-1,1): spot((sx*2.6,-4.2,3.0),(sx*3.5,-.5,.1),320,'#ffd8b8',40,.2)
    studio(1.5,fill=1.2); cam=camera(55,2.6); aim(cam,(0,-13.2,1.75),(0,0,1.45),(0,0,.9)); r=s.render; r.resolution_x,r.resolution_y=2560,1440
    if port: cam.data.sensor_fit='HORIZONTAL'; cam.data.lens=104; cam.data.shift_y=-.18; r.resolution_x,r.resolution_y=1080,2160
    return s
if __name__=='__main__':
    import time; a=sys.argv[1:]
    for job in a[3:]:
        t=time.time(); s=court(job=='courtp'); s.cycles.samples=int(a[1]); s.render.resolution_percentage=int(int(a[0])/2560*100); render(f'{R_}{a[2]}{job}.png'); print('R',job,round(time.time()-t),flush=True)
