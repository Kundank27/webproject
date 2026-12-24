"""palace renders -> site images. packp.py <renders> <site img> [prefix of the gift set render]"""
import cv2,numpy as np,os,sys
R,S=sys.argv[1:3]; P=sys.argv[3] if len(sys.argv)>3 else 'b_'
for d in('m','t'): os.makedirs(f'{S}/{d}',exist_ok=True)
W=lambda f,i,q:cv2.imwrite(f'{S}/{f}',i,[cv2.IMWRITE_WEBP_QUALITY,q]); rs=lambda i,w,h:cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA if i.shape[1]>=w else cv2.INTER_CUBIC)
def grade(i,gam,sharp,bloom=0,con=.12):
    a=i[...,3:] if i.shape[2]==4 else None; f=i[...,:3].astype(np.float32)/255; f=f+sharp*(f-cv2.GaussianBlur(f,(0,0),1.1)); f=np.clip(f,0,1)**gam
    if bloom: w=f.shape[1]; s=np.maximum(f-.6,0); f=f+bloom*(cv2.GaussianBlur(s,(0,0),w*.008)+.6*cv2.GaussianBlur(s,(0,0),w*.03))
    f=np.clip(f,0,1); f=f*(1-con)+con*f*f*(3-2*f); o=(f*255+np.random.default_rng(1).random(f.shape[:2],np.float32)[...,None]-.5).clip(0,255).astype(np.uint8); return o if a is None else np.dstack([o,a])
def crop(i): w=i.shape[1]; x=int(w*.28125); return i[:,x:x+int(w*.4375)]
def first(n): return next((f for f in(f'{R}/g_{n}.png',f'{R}/f_{n}.png') if os.path.exists(f)),None)
for k in range(6):
    f=first(f'back{k}')
    if f: b=grade(cv2.imread(f)[...,:3],.90,.55); W(f'back{k}.webp',b,88); W(f'm/back{k}.webp',rs(b,1440,810),84); W(f't/back{k}.webp',crop(b),86)
    f=first(f'mid{k}')
    if f: m=grade(cv2.imread(f,-1),.88,.5); W(f'mid{k}.webp',rs(m,2048,1152),86); W(f'm/mid{k}.webp',rs(m,1280,720),80); c=crop(m); W(f't/mid{k}.webp',c,84)
f=f'{R}/{P}court.png'
if os.path.exists(f): i=grade(cv2.imread(f)[...,:3],.90,.35,.25); W('five.webp',rs(i,2560,1440),88); W('m/five.webp',rs(i,1440,810),84); W('p-set.webp',rs(i[:,320:-320],1280,960),86)
f=f'{R}/{P}courtp.png'
if os.path.exists(f): W('t/five.webp',grade(cv2.imread(f)[...,:3],.90,.35,.25),86)
print('packed palace')
