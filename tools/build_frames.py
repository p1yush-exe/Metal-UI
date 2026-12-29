"""python tools/build_frames.py <ppm dir> : encode rendered frames into base64 JS so the site runs from file:// with untainted WebGL textures."""
import sys,json,base64,io,os
from PIL import Image
src=sys.argv[1]; out=os.path.join(os.path.dirname(__file__),'..','frames'); ids=json.load(open(src+'/order.json')); tot=0; th={}
def enc(im,q):
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); return b.getvalue()
for i in ids:
    im=Image.open(f'{src}/{i}.ppm'); q=84; b=enc(im,q)
    while len(b)>420000 and q>40: q-=8; b=enc(im,q)
    tot+=len(b); open(f'{out}/{i}.js','w').write(f'FRAME({json.dumps(i)},"data:image/webp;base64,{base64.b64encode(b).decode()}")')
    th[i]='data:image/webp;base64,'+base64.b64encode(enc(im.resize((384,215),Image.LANCZOS),70)).decode()
open(f'{out}/thumbs.js','w').write('var THUMBS='+json.dumps(th))
print(len(ids),'frames',tot//1024,'KB; thumbs',os.path.getsize(f'{out}/thumbs.js')//1024,'KB')
