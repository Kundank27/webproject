"""Make a real photo larger and sharper with the local image maker. The photo stays the same photo.

    tools/.venv/Scripts/python tools/ai-images/enlarge.py in.webp out.webp 4096 "sharp photo of a brick hotel front" [strength] [x,y]

The photo is enlarged, cut into 1024 px tiles, and each tile is redrawn a little (strength 0.3). Colours and light always come
from the photo. With x,y only the tile at that place is made and saved as out-before and out-after, to judge the strength first.
Finished tiles are kept in tools/out/tiles, so a stopped run carries on.
"""
import base64, io, sys, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from make import OUT, image_server

T, LAP = 1024, 160
starts = lambda n: [0] if n <= T else [round(i * (n - T) / k) for k in [-(-(n - T) // (T - LAP))] for i in range(k + 1)]


def main():
    src, to, width, prompt = sys.argv[1:5]; strength = float(sys.argv[5]) if len(sys.argv) > 5 else .3; one = tuple(map(int, sys.argv[6].split(','))) if len(sys.argv) > 6 else None
    im = Image.open(src).convert('RGB'); W = int(width); H = round(im.height * W / im.width); big = im.resize((W, H), Image.LANCZOS)
    keep = OUT / 'tiles' / f'{Path(src).stem}-{W}-{strength}'; keep.mkdir(parents=True, exist_ok=True); total = np.zeros((H, W, 3), np.float32); weight = np.zeros((H, W, 1), np.float32)
    ramp = lambda n: np.minimum(1, np.minimum(np.arange(n) + 1, n - np.arange(n)) / LAP); places = [one] if one else [(x, y) for y in starts(H) for x in starts(W)]
    with image_server() as ask:
        for k, (x, y) in enumerate(places):
            f, t, tile = keep / f'{x}-{y}.png', time.time(), big.crop((x, y, min(W, x + T), min(H, y + T))); full = Image.new('RGB', (T, T)); full.paste(tile)
            if tile.size != (T, T): a = np.asarray(tile); full = Image.fromarray(np.pad(a, ((0, T - a.shape[0]), (0, T - a.shape[1]), (0, 0)), 'reflect'))
            if not f.exists():
                b = io.BytesIO(); full.save(b, 'PNG')
                f.write_bytes(ask('img2img', {'prompt': prompt, 'init_images': [base64.b64encode(b.getvalue()).decode()], 'denoising_strength': strength, 'width': T, 'height': T, 'steps': 8, 'cfg_scale': 1.0, 'seed': 7, 'batch_size': 1}))
                print(f'tile {k + 1} of {len(places)}: {time.time() - t:.0f} s', flush=True)
            new = Image.open(f).convert('RGB'); soft = ImageFilter.GaussianBlur(14)
            a = np.asarray(new, np.float32) - np.asarray(new.filter(soft), np.float32) + np.asarray(full.filter(soft), np.float32); a = a[:tile.height, :tile.width]
            if one: full.save(f'{to}-before.png'); Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{to}-after.png'); return
            w = (ramp(a.shape[0])[:, None] * ramp(a.shape[1])[None])[..., None]; total[y:y + a.shape[0], x:x + a.shape[1]] += a * w; weight[y:y + a.shape[0], x:x + a.shape[1]] += w
    Image.fromarray(np.clip(total / weight, 0, 255).astype('uint8')).save(to, quality=86, method=6); print('saved', to, W, H)


if __name__ == '__main__': main()
