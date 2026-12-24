"""4K pictures for the collection: each hall with its own bottle, rendered in one go. cards.py <width> <samples> <out> <0-5> ..."""
import palace
from studio import *
LQ=[('#ffa628',4.0,'#ffb850',1.6)]+[tuple(l) for l in L5]
def card(k):
    l=LQ[k]; b=set(bottle(l[0],l[1]))|set(label(sides=True)); e=place(b,0,0,0,0); relight(e,l[2],l[3],.50,.72); gemcol(e,l[2])
palace.CARD=card
if __name__=='__main__':
    import time; a=sys.argv[1:]
    for k in map(int,a[3:]):
        t=time.time(); FN.clear(); s=palace.world2(k,'card',(3840,2816),int(a[1])); C.scene.camera.data.lens*=1.304; s.render.resolution_x,s.render.resolution_y=3840,2816; s.render.resolution_percentage=round(int(a[0])/38.4); render(f'{R_}{a[2]}card{k}.png'); print('R card',k,round(time.time()-t),flush=True)
