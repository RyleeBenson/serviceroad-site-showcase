"""Bake the copper scan into the hero frames and encode them for the site.

  python3 render/composite.py --src render/out/v3 --dst assets/hero/d --width 1920 --q 70
  python3 render/composite.py --src render/out/v3p --dst assets/hero/m --width 720 --q 66

Reads beauty_NNNN.png (every frame) and wire_NNNN.png (scan start onward) from --src.
Frames before the scan are beauty, frames after it are the copper twin, and frames in
between are wiped left to right with a soft copper edge, the same look the site used to
draw live, now baked in so the browser only shows one image per frame.
"""
import argparse, glob, os, subprocess, tempfile
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--src', required=True); ap.add_argument('--dst', required=True)
ap.add_argument('--width', type=int, default=1920); ap.add_argument('--q', type=int, default=70)
ap.add_argument('--scan', default='0.56,0.74', help='scan start,end as fractions of the shot')
ap.add_argument('--only', default='', help='comma list of frame numbers to process')
ap.add_argument('--total', type=int, default=0, help='frames in the shot (default: count of beauty files)')
a = ap.parse_args()

beauty = sorted(glob.glob(os.path.join(a.src, 'beauty_*.png')))
N = a.total or len(beauty)
s0, s1 = [float(v) for v in a.scan.split(',')]
A_, B_ = 1 + s0 * (N - 1), 1 + s1 * (N - 1)
os.makedirs(a.dst, exist_ok=True)
tmp = tempfile.mkdtemp()

def load8(path, w):
    """16-bit PNG -> error-diffusion dithered 8-bit RGB at the target width (ffmpeg does this well)."""
    out = os.path.join(tmp, 'x.png')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-vf', f'scale={w}:-2:flags=lanczos,format=rgb24',
                    '-sws_dither', 'ed', out], check=True)
    return np.asarray(Image.open(out).convert('RGB')).astype(np.float32)

def ease(t): return 2 * t * t if t < .5 else 1 - (-2 * t + 2) ** 2 / 2

only = set(int(v) for v in a.only.split(',') if v)
for path in beauty:
    n = int(os.path.basename(path)[7:11])
    if only and n not in only: continue
    wire = os.path.join(a.src, f'wire_{n:04d}.png')
    if n < A_ or not os.path.exists(wire):
        img = load8(path, a.width)
    elif n >= B_:
        img = load8(wire, a.width)
    else:
        b = load8(path, a.width); w = load8(wire, a.width)
        H, W, _ = b.shape
        x = ease((n - A_) / (B_ - A_)) * W
        cols = np.arange(W, dtype=np.float32)
        mask = np.clip(x - cols + 0.5, 0, 1)[None, :, None]           # 1 left of the edge = copper twin
        img = w * mask + b * (1 - mask)
        band = 120 * W / 1440
        g = np.clip(1 - (x - cols) / band, 0, 1) * (cols <= x)        # glow trailing the edge
        glow = (g ** 1.6 * 0.55)[None, :, None] * np.array([217, 162, 115], np.float32)
        img = img + glow * (1 - img / 255) * 1.2
        lw = max(1.0, 2 * W / 1440)
        line = np.clip(1 - np.abs(cols - x) / lw, 0, 1)[None, :, None]
        img = img * (1 - line) + np.array([241, 210, 176], np.float32) * line
    png = os.path.join(tmp, 'o.png')
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(png)
    subprocess.run(['cwebp', '-quiet', '-q', str(a.q), '-m', '6', '-sharp_yuv', png, '-o', os.path.join(a.dst, f'{n:04d}.webp')], check=True)
    if n % 25 == 0: print('composited', n, flush=True)
print('DONE', a.dst, N)
