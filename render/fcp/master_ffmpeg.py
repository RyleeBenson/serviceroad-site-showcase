"""Encode the v9 hero masters with ffmpeg, mirroring render/fcp/v9.fcpxml exactly.

  python3 -I render/fcp/master_ffmpeg.py render/out/v9a render/fcp/export

Same timeline as the Final Cut project (make_fcpxml.py): beauty frames graded with the playbook's
render grade (Contrast +10, Saturation -18), the wire pass entering where the FCPXML connects it and
crossfading in with an ease-in over the overlap. Writes hero-desktop.mov / hero-phone.mov (ProRes 422 HQ, 30p).
Exists because computer use may not press File > Share in Final Cut; a Share export from the
Final Cut library replaces these files one for one (same names, same frame counts).
No grain, no vignette, nothing added.
"""
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

FR, OUT = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
SETS = {
    'desktop': dict(beauty=('spine-beauty', range(1, 382, 2)), wire=('spine-wire', range(261, 600, 2))),
    'phone':   dict(beauty=('spine-beauty-p', range(1, 383, 3)), wire=('spine-wire-p', range(262, 599, 3))),
}

def load(p):
    im = np.asarray(Image.open(p)).astype(np.float32)
    im = im / (65535.0 if im.max() > 255 else 255.0)
    return im[..., :3]

def grade(rgb, contrast=0.10, saturation=-0.18):
    # Final Cut Color Adjustments, approximated: contrast pivots on mid grey, saturation mixes toward Rec.709 luma
    out = (rgb - 0.5) * (1 + contrast) + 0.5
    y = (out * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1, keepdims=True)
    out = y + (out - y) * (1 + saturation)
    return np.clip(out, 0, 1)

def ease_in(t): return t * t

for name, s in SETS.items():
    (btag, bfr), (wtag, wfr) = s['beauty'], s['wire']
    bfr, wfr = list(bfr), list(wfr)
    for tag, frs, kind in ((btag, bfr, 'beauty'), (wtag, wfr, 'wire')):
        miss = [f for f in frs if not (FR / tag / f'spine_{kind}_{f:04d}.png').exists()]
        if miss: raise SystemExit(f'{tag}: {len(miss)} frames missing, first {miss[:5]}')
    wstart = bfr.index(wfr[0]); overlap = len(bfr) - wstart; total = wstart + len(wfr)
    with tempfile.TemporaryDirectory() as td:
        for i in range(total):
            if i < len(bfr):
                px = grade(load(FR / btag / f'spine_beauty_{bfr[i]:04d}.png'))
            if i >= wstart:
                w = load(FR / wtag / f'spine_wire_{wfr[i - wstart]:04d}.png')
                a = 1.0 if i >= len(bfr) else ease_in((i - wstart) / overlap)
                px = w if a >= 1 else px * (1 - a) + w * a
            Image.fromarray((np.clip(px, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{td}/{i + 1:04d}.png')
        mov = OUT / f'hero-{name}.mov'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', f'{td}/%04d.png',
                        '-c:v', 'prores_ks', '-profile:v', '3', '-pix_fmt', 'yuv422p10le', '-vendor', 'apl0',
                        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', str(mov)], check=True)
    print(f'{name}: {total} frames (beauty {len(bfr)}, wire from {wstart}, overlap {overlap}) -> {mov}')
