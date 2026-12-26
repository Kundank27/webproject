"""Give a picture real depth, so a page can move through it in 3D.

    tools/.venv/Scripts/python tools/ai-images/depth.py in.png site/img/name [width]

Saves name.webp (the picture, enlarged with Real-ESRGAN), name-s.webp (for phones: the middle part, full height) and
name-d.webp with red = depth (white is near), green = people in front, blue = lights that may twinkle.
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from cut import STUDIO, mask

PHONE = .62      # share of the width that phones get


def depth(im):
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; o.log_severity_level = 3; o.enable_cpu_mem_arena = False
    s = ort.InferenceSession(str(STUDIO / 'models/depth-anything-v2-small.onnx'), o, providers=['CPUExecutionProvider'])
    w, h = 1036, round(1036 * im.height / im.width / 14) * 14
    a = np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255; a = ((a - [.485, .456, .406]) / [.229, .224, .225]).astype(np.float32).transpose(2, 0, 1)[None]
    d = s.run(None, {s.get_inputs()[0].name: a})[0].squeeze(); lo, hi = np.percentile(d, [.5, 99.5]); return np.clip((d - lo) / (hi - lo), 0, 1)


def guided(guide, p, r, eps):      # pulls the soft map onto the edges of the picture
    b = lambda x: cv2.blur(x, (2 * r + 1, 2 * r + 1)); mg, mp = b(guide), b(p); a = (b(guide * p) - mg * mp) / (b(guide * guide) - mg * mg + eps); return b(a) * guide + b(mp - a * mg)


def main():
    src, to = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 2560; im = Image.open(src).convert('RGB'); H = round(im.height * W / im.width)
    with tempfile.TemporaryDirectory() as t:
        i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
        subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True)
        big = Image.open(o).convert('RGB').resize((W, H), Image.LANCZOS)
    big = Image.blend(big, im.resize((W, H), Image.LANCZOS), .3)       # keeps the natural grain of skin and cloth
    big.save(f'{to}.webp', quality=84, method=6); k = round(W * (1 - PHONE) / 2); s = big.crop((k, 0, W - k, H)); s.resize((round(s.width * 1440 / H), 1440), Image.LANCZOS).save(f'{to}-s.webp', quality=82, method=6)
    w, h = 1536, round(1536 * H / W); small = np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255; g = small.mean(2)
    d = np.clip(guided(g, cv2.resize(depth(im), (w, h), interpolation=cv2.INTER_CUBIC), 6, 1e-4), 0, 1)
    d = cv2.GaussianBlur(cv2.dilate(d.astype(np.float32), np.ones((9, 9))), (0, 0), 1.2)       # near things keep a thin rim, so their edges stay clean when they move
    m = np.asarray(Image.fromarray((mask(im) * 255).astype('uint8')).resize((w, h), Image.LANCZOS), np.float32) / 255
    warm = np.clip((small.max(2) - .82) / .15, 0, 1) * np.clip((g - cv2.GaussianBlur(g, (0, 0), 14) - .12) / .2, 0, 1)
    Image.fromarray((np.dstack([d, m, cv2.GaussianBlur(warm, (0, 0), 1)]) * 255).round().astype('uint8')).save(f'{to}-d.webp', quality=92, method=6); print('saved', to, W, H)


if __name__ == '__main__': main()
