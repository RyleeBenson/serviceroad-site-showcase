"""Neutralise the red fleet livery in the semi scan texture (red -> matching grey).

python3 -I render/clean_semi_texture.py
Writes render/assets/semi/textures/tract_baseColor_clean.jpg
"""
import os
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'assets', 'semi', 'textures', 'tract_baseColor.jpeg')
dst = os.path.join(here, 'assets', 'semi', 'textures', 'tract_baseColor_clean.jpg')
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255.0
r, g, b = im[..., 0], im[..., 1], im[..., 2]
mx = im.max(-1); mn = im.min(-1); sat = (mx - mn) / np.maximum(mx, 1e-4)
# reds and pinks: red channel dominant and reasonably saturated
redness = np.clip((r - np.maximum(g, b)) / np.maximum(r, 1e-4), 0, 1)
mask = np.clip((redness - 0.18) / 0.22, 0, 1) * np.clip((sat - 0.2) / 0.2, 0, 1)
# grow the mask slightly so anti-aliased edges go too
from PIL import ImageFilter
m_img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
mask = np.asarray(m_img).astype(np.float32)[..., None] / 255.0
lum = (0.2126 * r + 0.7152 * g + 0.0722 * b)[..., None]
grey = np.repeat(lum, 3, -1)
out = im * (1 - mask) + grey * mask
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(dst, quality=92)
print('cleaned', dst, 'pixels changed %.2f%%' % (100 * (mask > 0.5).mean()))
