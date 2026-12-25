"""Cut the white opening out of a painted gate and save it as a see-through webp. Prints where the opening is, in parts of the picture.

    tools/.venv/Scripts/python tools/ai-images/gate.py in.png out.webp width [x0,y0,x1,y1] [x,y,x,y,...]

The last value crops the picture first (in its own pixels). The opening is the white area that touches the middle.
When it is not clean white, trace its edge by hand and pass the points last, in pixels of the whole picture.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, to, width = sys.argv[1:4]; im = Image.open(src).convert('RGB')
cut = tuple(map(int, sys.argv[4].split(','))) if len(sys.argv) > 4 else (0, 0, *im.size); im = im.crop(cut)
w, h = im.size
if len(sys.argv) > 5:
    v = [float(x) for x in sys.argv[5].split(',')]; hole = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(hole).polygon([((x - cut[0]) * 4, (y - cut[1]) * 4) for x, y in zip(v[::2], v[1::2])], fill=255); hole = hole.resize((w, h), Image.LANCZOS)
else:
    a = np.asarray(im).astype(int); white = (a.min(2) > 222) & (a.max(2) - a.min(2) < 22)
    m = Image.fromarray((white * 255).astype('uint8')).convert('L'); seed = next((w // 2, int(h * y)) for y in (.6, .5, .7, .45) if m.getpixel((w // 2, int(h * y))) == 255)
    ImageDraw.floodfill(m, seed, 128); hole = Image.fromarray(((np.asarray(m) == 128) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3))
ys, xs = np.where(np.asarray(hole) > 0); print(', '.join(f'{k}: {v:.4f}' for k, v in (('x0', xs.min() / w), ('x1', xs.max() / w), ('y0', ys.min() / h), ('y1', ys.max() / h))))
W = int(width); H = round(h * W / w); out = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2)); out.putalpha(hole.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(W / 1800)).point(lambda v: 255 - v)); out.save(to, quality=86, alpha_quality=92, method=6)
