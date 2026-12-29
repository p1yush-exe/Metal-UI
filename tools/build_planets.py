"""artwork/planet/*.png -> assets/planets/*.webp, cropped to the disc, plus three recoloured strays for the far orbits."""
import os
import numpy as np
from PIL import Image, ImageEnhance
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, '..', '..', 'artwork', 'planet'); out = os.path.join(here, '..', 'assets', 'planets')
os.makedirs(out, exist_ok=True)
def load(n):
    im = Image.open(f'{src}/{n}.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 60; y = np.where(a.any(1))[0]; x = np.where(a.any(0))[0]
    return im.crop((x[0], y[0], x[-1] + 1, y[-1] + 1)).resize((360, 360), Image.LANCZOS)
def save(im, n):
    im.save(f'{out}/{n}.webp', 'WEBP', quality=86, method=6); print(n, os.path.getsize(f'{out}/{n}.webp'))
def stray(im, sat, bri, tint):
    a = im.getchannel('A'); r = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(1.25)).enhance(bri)
    r = Image.fromarray(np.clip(np.asarray(r).astype(float) * np.array(tint), 0, 255).astype('uint8')); r.putalpha(a); return r.transpose(Image.FLIP_LEFT_RIGHT)
P = {n: load(n) for n in ['blue', 'gray', 'green', 'lava', 'red']}
for n in P: save(P[n], n)
save(stray(P['red'], .15, .95, (1, .96, .9)), 'bone'); save(stray(P['lava'], .5, .9, (1, .35, .75)), 'bruise'); save(stray(P['green'], .1, .85, (1.15, .3, .3)), 'clot')
