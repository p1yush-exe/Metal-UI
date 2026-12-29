"""Render every slide page named in js/slides.js to slides/<deck>/<page>.webp, trimming blank white margins."""
import fitz,re,os,glob,io
import numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(here,'..','..'); out=os.path.join(here,'..','slides'); src=open(os.path.join(here,'..','js','slides.js'),encoding='utf8').read()
need={}
for spec in re.findall(r"\w+:'([0-9:;,\-]+)'",src):
    for p in spec.split(';'):
        d,r=p.split(':')
        for q in r.split(','):
            a,*b=map(int,q.split('-')); need.setdefault(int(d),set()).update(range(a,(b[0] if b else a)+1))
tot=n=0
for f in sorted(glob.glob(os.path.join(root,'[0-9]*_*.pdf'))):
    k=int(os.path.basename(f).split('_')[0]); doc=fitz.open(f); os.makedirs(f'{out}/{k}',exist_ok=True)
    for pg in sorted(need.get(k,())):
        assert pg<=len(doc),(f,pg,len(doc)); p=doc[pg-1]; z=1800/p.rect.width; pm=p.get_pixmap(matrix=fitz.Matrix(z,z)); im=Image.frombytes('RGB',(pm.width,pm.height),pm.samples)
        a=np.asarray(im.convert('L')); m=(a<244); h,w=a.shape; edge=np.concatenate([m[:6].ravel(),m[-6:].ravel(),m[:,:6].ravel(),m[:,-6:].ravel()]).mean()
        if edge<.02 and m.any():
            ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; pad=int(w*.025); im=im.crop((max(0,xs[0]-pad),max(0,ys[0]-pad),min(w,xs[-1]+pad),min(h,ys[-1]+pad)))
        if im.width>1440: im=im.resize((1440,round(im.height*1440/im.width)),Image.LANCZOS)
        b=io.BytesIO(); im.save(b,'WEBP',quality=62,method=5); open(f'{out}/{k}/{pg}.webp','wb').write(b.getvalue()); tot+=len(b.getvalue()); n+=1
    print(k,len(doc),p.rect.width/p.rect.height)
print(n,'slides',tot//1024,'KB')
