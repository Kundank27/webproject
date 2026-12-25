"""studio renders -> site images. pack3.py <what> <renders> <site img> [prefix]   what: halls | bottle | stills"""
import cv2,numpy as np,os,sys
what,R,S=sys.argv[1:4]; pre=sys.argv[4] if len(sys.argv)>4 else 'b_'
for d in('m','t'): os.makedirs(f'{S}/{d}',exist_ok=True)
W=lambda f,i,q:cv2.imwrite(f'{S}/{f}',i,[cv2.IMWRITE_WEBP_QUALITY,q]); rs=lambda i,w,h:cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA if i.shape[1]>=w else cv2.INTER_CUBIC)
def dither(f): return (f*255+np.random.default_rng(1).random(f.shape[:2],np.float32)[...,None]-.5).clip(0,255).astype(np.uint8)
def grade(i,k=1.12,sh=.35):
    f=i[...,:3].astype(np.float32)/255; f=np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4)*k*1.5; f=(f*(2.51*f+.03))/(f*(2.43*f+.59)+.14)*.98+f*.06; f=np.clip(f,0,1)**.4545; f=f+sh*(f-cv2.GaussianBlur(f,(0,0),1.0)); return dither(np.clip(f,0,1))
if what=='halls':
    for k in range(6):
        for p in('sky','sun'):
            f=f'{R}/{pre}{k}-{p}.png'
            if not os.path.exists(f): continue
            i=cv2.imread(f)[...,:3]; h,w=i.shape[:2]; big=i if w<=2560 else rs(i,2560,1440); W(f'{p}{k}.webp',big,88); W(f'm/{p}{k}.webp',rs(i,1440,810),84)
            q=f'{R}/{pre}{k}-P{p}.png'
            if os.path.exists(q): W(f't/{p}{k}.webp',cv2.imread(q)[...,:3],88)
if what=='bottle':
    import bpy
    def rd(f):
        i=bpy.data.images.load(os.path.abspath(f)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h,w,4)[::-1][...,[2,1,0,3]].copy()
    def pack(m,lab,allg=False):
        H=m.shape[0]; y=np.arange(H)[:,None]/H; a=np.clip(m[...,3],0,1); B,G,Rr=m[...,0],m[...,1],m[...,2]; metal=np.where((y>=.10)&(y<.455),1.,0.)*np.ones_like(a); gold=np.ones_like(a) if allg else np.maximum(metal,lab)
        mx=np.maximum(Rr,G); path=-np.log(np.clip((B+.004)/(mx+.004),.02,1))*(1-gold); path=np.where(y>.45,path,0); path=cv2.bilateralFilter(path.astype(np.float32),5,.12,2)
        g=gold[...,None]; rgb=m[...,:3]*g+mx[...,None]*(1-g); return np.hstack([np.sqrt(np.clip(rgb/4,0,1)),np.stack([gold,a,np.clip(path/1.6,0,1)],-1)])
    L=[None]*30
    for k in range(30):
        f=f'{R}/{pre}sp{k:02d}.exr'
        if not os.path.exists(f): continue
        q=f'{R}/{pre}lm{k:02d}.exr'; m=rd(f); lab=np.clip(rd(q)[...,3],0,1) if os.path.exists(q) else 0*m[...,3]
        i=(pack(m,lab)*255+.5).astype(np.uint8); W(f'sp{k:02d}.webp',i,90); W(f'm/sp{k:02d}.webp',cv2.resize(i,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA),86); L[k]=cv2.cvtColor(i[:,:i.shape[1]//2],cv2.COLOR_BGR2GRAY)
    for k in range(6):
        f=f'{R}/{pre}pt{k}.exr'
        if not os.path.exists(f): continue
        q=f'{R}/{pre}lm00.exr'; m=rd(f); lab=np.clip(rd(q)[...,3],0,1) if k==0 and os.path.exists(q) else 0*m[...,3]; i=(pack(m,lab,k==5)*255+.5).astype(np.uint8); W(f'pt{k}.webp',i,90); W(f'm/pt{k}.webp',cv2.resize(i,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA),86)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(0)
    for k in range(30):
        a,b=L[k],L[(k+1)%30]
        if a is None or b is None: continue
        fl=d.calc(a,b,None); fl=cv2.GaussianBlur(cv2.medianBlur(fl.astype(np.float32),5),(0,0),4); fl=cv2.resize(fl,(288,562),interpolation=cv2.INTER_AREA); o=np.zeros((562,288,3),np.uint8); o[...,2]=np.clip(fl[...,0]/64*255+128.5,0,255); o[...,1]=np.clip(fl[...,1]/64*255+128.5,0,255); W(f'fl{k:02d}.webp',o,101)
if what=='stills':
    for n,w,h,mw in(('five',2560,1440,1280),('d-dome',1400,1600,900),('d-plate',1200,1500,820),('d-foot',1800,1200,900)):
        f=f'{R}/{pre}{n}.png'
        if not os.path.exists(f): continue
        i=grade(cv2.imread(f)); W(n+'.webp',rs(i,w,h),86); W(f'm/{n}.webp',rs(i,mw,mw*h//w),82)
        if n=='five': W('p-set.webp',rs(i,1600,900),82)
if what=='stills' and os.path.exists(f'{R}/{pre}fivep.png'): W('t/five.webp',rs(grade(cv2.imread(f'{R}/{pre}fivep.png')),1000,2000),86)
def flames(i):
    # diya flames: warm core instead of plain white, with a soft glow round each
    f=grade(i).astype(np.float32)/255; h,w=f.shape[:2]; m=np.clip((i[...,:3].min(-1).astype(np.float32)/255-.50)/.3,0,1); m[:int(h*.76)]=0
    m=cv2.GaussianBlur(m,(0,0),w/2600); y=np.arange(h)[:,None]; g=cv2.GaussianBlur(m,(0,0),w/140)*1.1+cv2.GaussianBlur(m,(0,0),w/45)*1.6
    f=f*(1-m[...,None])+m[...,None]*np.array([.52,.86,1.],'f4'); f=1-(1-f)*(1-np.clip(g,0,.8)[...,None]*np.array([.10,.42,.85],'f4')); return dither(np.clip(f,0,1))
if what=='darbar':
    for n,w,h,o in(('darbar',2560,1440,'darbar'),('darbarp',1000,2000,'m/darbar')):
        f=f'{R}/{pre}{n}.png'
        if os.path.exists(f): W(o+'.webp',rs(flames(cv2.imread(f)),w,h),86)
if what=='mahal':
    for n,w,h,o,q in(('hall',3840,2160,'hall',84),('hallp',1440,2880,'m/hall',84),('door',3840,2160,'door',82),('doorp',1248,2700,'m/door',82)):
        f=f'{R}/{pre}{n}.png'
        if os.path.exists(f): i=cv2.imread(f); i=i[...,:3] if i.shape[1]==w else rs(i[...,:3],w,h); f=i.astype(np.float32)/255; f=f+.45*(f-cv2.GaussianBlur(f,(0,0),1.3)); g=grade(i,1.0).astype(np.float32)/255; W(o+'.webp',dither(np.clip(f*.78+g*.22,0,1)),q)
def glow(i):
    # collection cards: light pooled in the arch behind the bottle, soft bloom round the bright parts
    h,w=i.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); r=np.exp(-(((x/w-.5)/.27)**2+((y/h-.5)/.36)**2))[...,None]
    f=(i[...,:3].astype(np.float32)/255)**2.2*(.95+.75*r); f=np.clip(f/(1+.3*f),0,1)**(1/2.2)
    g=grade(f*255,.95,.25).astype(np.float32)/255; s=cv2.resize(g,(w//8,h//8),interpolation=cv2.INTER_AREA); s=np.clip(s-.45,0,1); b=cv2.GaussianBlur(s,(0,0),w/8/90)*.18+cv2.GaussianBlur(s,(0,0),w/8/22)*.42
    return dither(np.clip(1-(1-g)*(1-np.clip(cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC),0,.8)),0,1))
if what=='cards':
    for k,n in enumerate(('hero','oud','gulab','kesar','neel','mitti')):
        f=f'{R}/{pre}card{k}.png'
        if not os.path.exists(f): continue
        i=glow(cv2.imread(f)); W(f'w-{n}.webp',rs(i,3840,2816),84); W(f'm/w-{n}.webp',rs(i,1600,1173),84); W(f't/w-{n}.webp',rs(i,440,323),84)
print('packed',what)
