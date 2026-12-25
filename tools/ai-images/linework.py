"""Make the unpainted version of a painting: brown outlines on bare plaster. A page can then fill it with colour.

    tools/.venv/Scripts/python tools/ai-images/linework.py in.png out-folder name width
"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

src, to, name, width = sys.argv[1:5]; im = Image.open(src).convert('RGB'); W = int(width); im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
im.filter(ImageFilter.UnsharpMask(1.2, 45, 2)).save(f'{to}/{name}.webp', quality=86, method=6)
g = ImageOps.grayscale(im); a = np.asarray(g, float); b = np.asarray(g.filter(ImageFilter.GaussianBlur(W / 130)), float)
k = np.clip((np.minimum(1, (a + 8) / (b + 8)) - .52) / .44, 0, 1)[..., None]                       # 0 on a line, 1 on bare wall
wall = np.array([240, 222, 184.]) + (a - a.mean())[..., None] * .05; line = np.array([116, 44, 30.])
Image.fromarray(np.clip(wall * k + line * (1 - k), 0, 255).astype('uint8')).save(f'{to}/{name}-line.webp', quality=78, method=6)
