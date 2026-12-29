"""Xerox the artwork into black-and-white tour-poster plates (screen-blended over black in CSS)."""
import numpy as np, cv2, os
from PIL import Image
R=np.random.default_rng(666); here=os.path.dirname(os.path.abspath(__file__)); src=os.path.join(here,'..','..'); out=os.path.join(here,'..','assets','art')
def load(p):
    im=Image.open(os.path.join(src,p)).convert('RGBA'); a=np.asarray(im).astype(np.float32)/255; return a[...,:3],a[...,3]
def xerox(rgb,al,lo=.06,hi=.62,bloom=.75,red=None,grain=.16,g=.8):
    y=(rgb@np.array([.4,.45,.15],np.float32))*al
    v=np.clip((y-lo)/(hi-lo),0,1)**g
    n=R.normal(0,1,y.shape).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),.7); v=np.clip(v+n*grain*(v>.03)*al,0,1)
    b=cv2.GaussianBlur(np.clip(v-.55,0,1)*2,(0,0),max(6,y.shape[1]/40))
    v=1-(1-v)*(1-np.clip(b*bloom,0,1)); o=np.dstack([v,v*.985,v*.965])
    if red is not None:
        m=np.clip((rgb[...,0]-np.maximum(rgb[...,1],rgb[...,2])-red)*4,0,1)*al; m=cv2.GaussianBlur(m,(0,0),1.2)
        o=o*(1-m[...,None])+np.dstack([np.clip(v*1.35+.1,0,1),v*.06,v*.07])*m[...,None]
    # film scratches
    h,w=y.shape
    for _ in range(9):
        x0=R.uniform(0,w);c=R.uniform(.2,.7);x1=x0+R.normal(0,w*.05);L=np.zeros((h,w),np.float32);cv2.line(L,(int(x0),int(R.uniform(0,h*.5))),(int(x1),int(R.uniform(h*.5,h))),float(c),1,cv2.LINE_AA);o=np.maximum(o,(L*(v>.02))[...,None]*.6)
    return np.clip(o,0,1)
def fade(o,l=0,r=0,t=0,b=0):
    h,w=o.shape[:2];x=np.linspace(0,1,w);y=np.linspace(0,1,h);m=np.ones((h,w))
    if l:m*=np.clip(x/l,0,1)
    if r:m*=np.clip((1-x)/r,0,1)
    if t:m*=np.clip(y/t,0,1)[:,None]
    if b:m*=np.clip((1-y)/b,0,1)[:,None]
    return o*(m**1.3)[...,None]
def save(o,n,q=82):
    Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save(os.path.join(out,n+'.webp'),'WEBP',quality=q,method=6); print(n,o.shape)
def up(c,a,k): return cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC).clip(0,1),cv2.resize(a,None,fx=k,fy=k).clip(0,1)
g,ga=load('artwork/guts black swordsman.png'); save(xerox(g,ga,.03,.5),'guts'); save(fade(xerox(*up(g[40:600,290:1024],ga[40:600,290:1024],1.3),.03,.48),b=.35,r=.1,l=.16,t=.05),'guts_bust')
a,aa=load('artwork/color berserk armor.png'); e=xerox(*up(a[0:880],aa[0:880],1.5),.04,.5,red=.16); save(fade(e,l=.08,r=.22,t=.1,b=.16),'armor'); e=xerox(*up(a[230:640,20:520],aa[230:640,20:520],2),.03,.46,red=.3); save(fade(e,l=.18,r=.18,t=.2,b=.25),'armor_face')
i,ia=load('artwork/guts intestine horror.png'); save(xerox(i,ia,.1,.72,red=.14),'entrails')
m,ma=load('image.png'); save(fade(xerox(*up(m[260:560,560:860],ma[260:560,560:860],2.6),.05,.55,grain=.2),l=.2,r=.2,t=.2,b=.25),'struggler'); save(fade(xerox(*up(m[0:330,330:1010],ma[0:330,330:1010],1.6),.08,.6,red=.3,grain=.2),l=.2,r=.2,b=.3),'eclipse'); save(fade(xerox(*up(m[300:720,0:430],ma[300:720,0:430],2.2),.04,.42,red=.22,grain=.2),r=.25,t=.2,b=.2),'apostle'); save(fade(xerox(*up(m[320:660,980:1342],ma[320:660,980:1342],2.4),.04,.5,red=.22,grain=.2),l=.25,t=.2,b=.2,r=.05),'witness')
# scratch / dust overlay
h,w=1080,1920; o=np.zeros((h,w),np.float32)
for _ in range(70):
    x,y=R.uniform(0,w),R.uniform(0,h);L=R.exponential(160);th=R.normal(np.pi/2,.5) if R.random()<.6 else R.uniform(0,6.28);l=np.zeros_like(o);cv2.line(l,(int(x),int(y)),(int(x+L*np.cos(th)),int(y+L*np.sin(th))),float(R.uniform(.12,.6)),1,cv2.LINE_AA);l*=(cv2.resize(R.random((34,60)).astype(np.float32),(w,h))>.35);o=np.maximum(o,l)
for _ in range(900): cv2.circle(o,(int(R.uniform(0,w)),int(R.uniform(0,h))),int(R.choice([0,0,0,1,1,2])),float(R.uniform(.15,.75)),-1,cv2.LINE_AA)
for _ in range(26):
    x,y=int(R.uniform(0,w)),int(R.uniform(0,h));cv2.line(o,(x-5,y),(x+5,y),.4,1);cv2.line(o,(x,y-5),(x,y+5),.4,1)
fog=cv2.resize(R.random((9,16)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);fog=np.clip(fog-.5,0,1)*.16; o=np.maximum(o,fog)+np.clip(R.normal(0,.035,(h,w)),0,1)
save(np.dstack([o]*3),'scratches',70)
