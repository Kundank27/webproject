import cv2,numpy as np
def post(i,sat=.93,gain=1.16,bloom=.5,con=.42):
    f=(i.astype(np.float32)/255)*gain; h,w=f.shape[:2]; s=cv2.resize(np.maximum(f-.62,0),(w//4,h//4),interpolation=cv2.INTER_AREA); b=sum(cv2.GaussianBlur(s,(0,0),w/4*k)*g for k,g in((.006,.5),(.02,.35),(.06,.3))); f=f+cv2.resize(b,(w,h))*bloom*np.array([.55,.85,1.1],np.float32)
    f=np.clip(f,0,None); f=1-np.exp(-f*1.35) if False else f/(1+np.maximum(f-1,0)); f=np.clip(f,0,1); f=f*(1-con)+con*f*f*(3-2*f); l=f@np.array([.11,.59,.3],np.float32); f=l[...,None]+(f-l[...,None])*sat; return (np.clip(f,0,1)*255+np.random.default_rng(1).random(l.shape,np.float32)[...,None]-.5).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    import sys
    for p in sys.argv[1:]: cv2.imwrite(p.replace('t_','g_'),post(cv2.imread(p)))
