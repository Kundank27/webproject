import cv2,numpy as np,os,sys; sys.path.insert(0,'/home/claude/rooh2/src')
from look import rd; from post import post
R='/home/claude/rooh2/r/o/'; S='/home/claude/rooh2/site/img/'; os.makedirs(S+'m',exist_ok=True); W=lambda f,i,q:cv2.imwrite(S+f,i,[cv2.IMWRITE_WEBP_QUALITY,q])
sh=lambda i,k=.4:cv2.addWeighted(i,1+k,cv2.GaussianBlur(i,(0,0),1),-k,0)
def bottle(f):
    m=rd(f); a=np.clip(m[...,3],0,1); al=cv2.GaussianBlur(cv2.medianBlur((a*255).astype(np.uint8),5),(0,0),2.2)/255.; ed=cv2.erode((cv2.morphologyEx((a>.2).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41)))),np.ones((9,9))).astype(np.float32); ed=cv2.GaussianBlur(ed,(0,0),2); a=(a*(1-ed)+al*ed).astype(np.float32); B,G,Rr=m[...,0],m[...,1],m[...,2]
    n=(Rr-G)/(np.maximum(Rr,.02)); gold=np.clip(n*6-.6,0,1); H=gold.shape[0]; y=np.arange(H)[:,None]/H; gold=np.where(y>.47,0,gold); g2=cv2.medianBlur((gold*255).astype(np.uint8),5)/255.; gold=np.where(y<.455,np.maximum(g2,cv2.morphologyEx((g2*255).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))/255.),g2)
    gold=np.where((y>=.10)&(y<.455),1,gold); path=-np.log(np.clip((B+.004)/(np.maximum(Rr,G)+.004),.02,1))*(1-gold); path=cv2.bilateralFilter(path.astype(np.float32),5,.15,3)
    rgb=m[...,:3].copy(); gray=np.maximum(Rr,G)[...,None]; rgb=rgb*gold[...,None]+gray*(1-gold[...,None]); one=np.sqrt(np.clip(rgb/4,0,1)); two=np.stack([gold,a,np.clip(path/1.6,0,1)],-1); return np.hstack([one,two])
if __name__=='__main__':
    for k in range(5):
        b=R+f'back{k}.png'; c=R+f'mid{k}.png'
        if os.path.exists(b): i=post(cv2.imread(b),con=.35); W(f'back{k}.webp',i,86); W(f'm/back{k}.webp',cv2.resize(i,(1280,720),interpolation=cv2.INTER_AREA),82)
        if os.path.exists(c):
            m=cv2.imread(c,-1); i=np.dstack([post(sh(m[...,:3]),con=.35,bloom=.0),m[...,3]])
            for f,w,q in(('',2048,86),('m/',1280,80)): W(f+f'mid{k}.webp',cv2.resize(i,(w,w*9//16),interpolation=cv2.INTER_AREA),q)
    for n in('ing','box'):
        if os.path.exists(R+n+'.png'): i=post(sh(cv2.imread(R+n+'.png'))); W(n+'.webp',i,86); W('m/'+n+'.webp',cv2.resize(i,(1280,720),interpolation=cv2.INTER_AREA),80); W('p-'+('set' if n=='box' else n)+'.webp',cv2.resize(i,(1600,900),interpolation=cv2.INTER_AREA),84)
    F=[f'sp{i:02d}' for i in range(30)]+[f'pt{i}' for i in range(5)]; L=[]
    for f in F:
        if not os.path.exists(R+f+'.exr'): L.append(None); continue
        i=(bottle(R+f+'.exr')*255+.5).astype(np.uint8); W(f+'.webp',i,88); W('m/'+f+'.webp',cv2.resize(i,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA),84); L.append(cv2.cvtColor(i[:,:i.shape[1]//2],cv2.COLOR_BGR2GRAY))
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(0)
    for k in range(30):
        a,b=L[k],L[(k+1)%30]
        if a is None or b is None: continue
        fl=d.calc(a,b,None); fl=cv2.GaussianBlur(cv2.medianBlur(fl.astype(np.float32),5),(0,0),4); fl=cv2.resize(fl,(288,562),interpolation=cv2.INTER_AREA); o=np.zeros((562,288,3),np.uint8); o[...,2]=np.clip(fl[...,0]/64*255+128.5,0,255); o[...,1]=np.clip(fl[...,1]/64*255+128.5,0,255); cv2.imwrite(S+f'fl{k:02d}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,101])
