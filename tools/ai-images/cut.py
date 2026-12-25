"""Cut the background out of pictures.

    python tools/ai-images/cut.py hero   in.png  site/img/h-name       one object -> h-name.webp (1100 px) and h-name-s.webp (520 px)
    python tools/ai-images/cut.py stand  in.png  site/img/h-name       the same, and also removes a pale stand under the object
    python tools/ai-images/cut.py grid   in.png  site/img/s-name       nine things in rows of three, also pale ones on a pale background -> s-name-0.webp to -8
    python tools/ai-images/cut.py pieces in.png  site/img/s-name       many separate things on a plain background -> s-name-0.webp, -1 ...
"""
import os, sys
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

STUDIO = Path(os.environ.get('AI_STUDIO', Path(__file__).resolve().parents[2].parent / 'ai-studio'))


def mask(im):
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; o.log_severity_level = 3; o.enable_cpu_mem_arena = False
    s = ort.InferenceSession(str(STUDIO / 'models/isnet.onnx'), o, providers=['CPUExecutionProvider'])
    a = (np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - .5).transpose(2, 0, 1)[None]
    m = s.run(None, {s.get_inputs()[0].name: a})[0][0, 0]; m = (m - m.min()) / (m.max() - m.min())
    return np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(im.size, Image.LANCZOS), np.float32) / 255


def clean(im, m, bg):       # takes the backdrop colour out of the soft edges
    a = np.asarray(im, np.float32); k = np.clip(m, .05, 1)[..., None]
    return Image.fromarray(np.dstack([np.clip((a - bg * (1 - k)) / k, 0, 255), np.clip((m - .06) / .9, 0, 1) * 255]).astype('uint8'), 'RGBA')


def hero(im, to, stand):
    m = mask(im); a = np.asarray(im, np.float32); h = im.height
    bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0)
    if stand:
        pale = nd.binary_opening((a.max(2) - a.min(2) < 26) & (a.min(2) > 150), iterations=max(1, 6 * h // 1024)); lab, n = nd.label(pale)
        for i in range(1, n + 1):
            q = lab == i
            if q.sum() > h * h * .01 and q[int(h * .55):].sum() > q.sum() * .7: m = m * (1 - nd.gaussian_filter(nd.binary_dilation(q, iterations=3).astype(float), 1.2))
    o = clean(im, m, bg).crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); s = max(o.size)
    c = Image.new('RGBA', (s, s)); c.paste(o, ((s - o.width) // 2, (s - o.height) // 2))
    for px, end in ((1100, ''), (520, '-s')): c.resize((px, px), Image.LANCZOS).save(f'{to}{end}.webp', quality=86)
    print('saved', f'{to}.webp')


def pieces(im, to):
    a = np.asarray(im, np.float32); bg = np.median(a[:10].reshape(-1, 3), 0); m = np.clip((np.abs(a - bg).max(2) - 10) / 34, 0, 1)
    solid = nd.binary_fill_holes(nd.binary_closing(m > .45, iterations=2)); m = np.maximum(m, nd.gaussian_filter(nd.binary_erosion(solid, iterations=2).astype(float), .8))
    lab, _ = nd.label(nd.binary_dilation(solid, iterations=3)); out = []
    for i, s in enumerate(nd.find_objects(lab)):
        q = lab[s] == i + 1
        if (solid[s] & q).sum() > 900: out.append(clean(im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)), m[s] * q, bg))
    out.sort(key=lambda o: -o.width * o.height)
    for i, o in enumerate(out[:12]): o.thumbnail((260, 260)); o.save(f'{to}-{i}.webp', quality=86)
    print('saved', min(len(out), 12), 'pieces')


def grid(im, to):
    w, h = im.width // 3, im.height // 3
    for i in range(9):
        x, y, e = i % 3 * w, i // 3 * h, w // 9; c = im.crop((max(0, x - e), max(0, y - e), min(im.width, x + w + e), min(im.height, y + h + e))); m = mask(c); lab, n = nd.label(m > .4)
        if not n: continue
        keep = lab == 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1)))); m = m * nd.binary_dilation(keep, iterations=3)
        a = np.asarray(c, np.float32); bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3)]), 0)
        o = clean(c, m, bg).crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o.thumbnail((260, 260)); o.save(f'{to}-{i}.webp', quality=86)
    print('saved the grid')


if __name__ == '__main__':
    if len(sys.argv) != 4 or sys.argv[1] not in ('hero', 'stand', 'grid', 'pieces'): sys.exit(__doc__)
    kind, src, to = sys.argv[1:]; im = Image.open(src).convert('RGB')
    {'pieces': pieces, 'grid': grid}[kind](im, to) if kind in ('pieces', 'grid') else hero(im, to, kind == 'stand')
