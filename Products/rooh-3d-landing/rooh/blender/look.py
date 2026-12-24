import os; os.environ["OPENCV_IO_ENABLE_OPENEXR"]="1"
import cv2,numpy as np,OpenEXR
def rd(f):
    c=OpenEXR.File(f).channels(); a=c['RGBA'].pixels if 'RGBA' in c else np.stack([c[k].pixels for k in 'RGBA'],-1); return a[...,[2,1,0,3]].astype(np.float32)
R='/home/claude/rooh2/r/'
def color(m,li,sig,k=1.0):
    a=m[...,3]; B,G,Rr=m[...,0],m[...,1],m[...,2]; gold=np.clip((Rr-G)/(Rr+1e-3)*6-.6,0,1); path=-np.log(np.clip((B+.004)/(np.maximum(Rr,G)+.004),.02,1))*(1-gold); n=np.stack([Rr]*3,-1)
    li=np.array(li)[::-1]; sig=np.array(sig)[::-1]; liqd=np.clip(path*3,0,1)[...,None]; c=n*(liqd*li+(1-liqd)*(li*.35+.65))*np.exp(-path[...,None]*sig); out=c*(1-gold[...,None])+m[...,:3]*gold[...,None]; return out,a,path,gold
if __name__=='__main__':
    O=[]
    for f in('tt0','tt1'):
        m=rd(R+f+'.exr'); print(m.shape,m[...,:3].max())
        for li,s in(((1,.62,.2),(.05,.9,3.2)),((1,.25,.35),(.1,3.2,2.2)),((.45,.6,1),(3.0,1.7,.12))):
            c,a,p,g=color(m,li,s); c=c*1.0; c=c/(1+np.maximum(c-1,0)); O.append((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8))
        O.append(cv2.merge([(g*255)]*3).astype(np.uint8)); O.append(cv2.merge([np.clip(p*150,0,255)]*3).astype(np.uint8))
    cv2.imwrite(R+'l.png',cv2.resize(np.vstack([np.hstack(O[:5]),np.hstack(O[5:])]),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
