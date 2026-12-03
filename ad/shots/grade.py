"""Grade the Blender plates for the ad: bloom on the lights, gentle filmic curve, export JPEGs.
python3 -I ad/shots/grade.py <src dir of PNGs> <dst dir> [width]"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]; width = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
os.makedirs(dst, exist_ok=True)
for i, f in enumerate(sorted(glob.glob(os.path.join(src, '*.png')))):
    im = Image.open(f).convert('RGB').resize((width, width), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    lum = a @ np.array([.2126, .7152, .0722], np.float32)
    hi = (np.clip((lum - .5) / .5, 0, 1) ** 1.5)[..., None] * a
    hiI = Image.fromarray((hi * 255).astype(np.uint8))
    bloom = sum(np.asarray(hiI.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255 * w for r, w in ((6, .5), (22, .45), (60, .35)))
    warm = np.array([1.0, .86, .7], np.float32)
    out = a + bloom * warm * 2.4
    out = out / (1 + out * .18) * 1.12                      # soft shoulder
    out = np.clip(out, 0, 1) ** np.array([1.0, 1.0, .97])   # a touch of blue in the shadows
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(os.path.join(dst, f'{i + 1:04d}.jpg'), quality=90)
print('graded', i + 1, 'frames ->', dst)
