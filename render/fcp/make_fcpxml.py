"""Build the Final Cut Pro project for the v9 homepage hero.

  python3 -I render/fcp/make_fcpxml.py render/out/v9a render/fcp

Inputs (from render/cloud/run_v9.sh, pulled into <frames>/<tag>/):
  spine-beauty    odd frames 1..381     (desktop 1920x1080)   -> 191 frames
  spine-wire      odd frames 261..599   (desktop)             -> 170 frames
  spine-beauty-p  every 3rd 1..382      (phone 1080x1350)     -> 128 frames
  spine-wire-p    every 3rd 262..598    (phone)               -> 113 frames
Writes <out>/media/*.mov (ProRes 422 HQ, 30p) and <out>/v9.fcpxml (FCPXML 1.15):
  each project = beauty on the primary storyline with a Color Adjustments grade (renders: Contrast +10,
  Saturation -18, per the playbook), and the wire pass as a connected clip whose opacity rises 0 -> 1
  across the overlap, i.e. the photoreal truck crosses into the copper world. 300 / 200 frames long.
Fails loudly if any expected frame is missing (no partial projects).
"""
import os, re, subprocess, sys
from pathlib import Path
from urllib.parse import quote

FR, OUT = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
TPL = Path.home() / 'Desktop/serviceroad-ios/demo-video/film/tools/color-adjustments.xml'
MEDIA = OUT / 'media'; MEDIA.mkdir(parents=True, exist_ok=True)

SETS = {
    'd': dict(w=1920, h=1080, beauty=('spine-beauty', range(1, 382, 2)), wire=('spine-wire', range(261, 600, 2))),
    'm': dict(w=1080, h=1350, beauty=('spine-beauty-p', range(1, 383, 3)), wire=('spine-wire-p', range(262, 599, 3))),
}

def tc(frames): return f'{frames * 100}/3000s'   # 30p, frame-snapped

def master(tag, frames, kind):
    src = FR / tag
    if os.environ.get('REUSE') == '1' and (MEDIA / f'{tag}.mov').exists():   # grade-only iteration: keep the ingest masters
        return MEDIA / f'{tag}.mov'
    missing = [f for f in frames if not (src / f'spine_{kind}_{f:04d}.png').exists()]
    if missing: raise SystemExit(f'{tag}: {len(missing)} frames missing, first {missing[:5]}')
    lst = MEDIA / f'{tag}.txt'
    lst.write_text(''.join(f"file '{src / f'spine_{kind}_{f:04d}.png'}'\nduration {1/30:.6f}\n" for f in frames))
    mov = MEDIA / f'{tag}.mov'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-r', '30',
                    '-c:v', 'prores_ks', '-profile:v', '3', '-pix_fmt', 'yuv422p10le', '-vendor', 'apl0',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', str(mov)], check=True)
    lst.unlink()
    return mov

# The look, graded in Final Cut's Color Adjustments on the renders only (UI is never graded).
# Hard contrast and crushed blacks, steel-cool shadows, warm dusk highlights, colour pulled down:
# the grade carries the mood, nothing is added on top (no grain, vignette, glow or bars).
LOOK = {'Exposure': -4, 'Contrast': 45, 'Black Point': -14, 'Shadows': -16, 'Highlights': 16, 'Saturation': -28,
        'Shadows Warmth': -50, 'Shadows Tint': -35, 'Midtones Warmth': -10, 'Midtones Tint': -22, 'Highlights Warmth': 40, 'Highlights Tint': -8}
# the copper world: the wire pass renders cream; warm it to copper and keep its blacks clean
WIRE_LOOK = {'Contrast': 15, 'Black Point': -6, 'Saturation': 20, 'Highlights Warmth': 45, 'Midtones Warmth': 35, 'Highlights Tint': 6}

def grade(look=None):
    g = TPL.read_text().replace('ref="r11"', 'ref="e1"')
    for k, v in (look or LOOK).items():
        g = re.sub(rf'(<param name="{k}" key="\d+" value=")[^"]*"', rf'\g<1>{v}"', g)
    return g

assets, projects = [], []
for key, s in SETS.items():
    fmt = f'f{key}'
    btag, bfr = s['beauty']; wtag, wfr = s['wire']
    bmov, wmov = master(btag, bfr, 'beauty'), master(wtag, wfr, 'wire')
    nb, nw = len(bfr), len(wfr)
    wstart = list(bfr).index(wfr[0])          # where the wire pass begins on the beauty timeline
    overlap = nb - wstart
    total = wstart + nw
    for aid, mov, n in ((f'a{key}b', bmov, nb), (f'a{key}w', wmov, nw)):
        assets.append(f'<asset id="{aid}" name="{mov.stem}" start="0s" duration="{tc(n)}" hasVideo="1" format="{fmt}" videoSources="1">'
                      f'<media-rep kind="original-media" src="file://{quote(str(mov))}"/></asset>')
    fade = (f'<adjust-blend amount="1"><param name="amount"><keyframeAnimation>'
            f'<keyframe time="0s" value="0" interp="easeIn"/><keyframe time="{tc(overlap)}" value="1"/>'
            f'</keyframeAnimation></param></adjust-blend>')
    name = 'Hero v9 desktop 1920x1080' if key == 'd' else 'Hero v9 phone 1080x1350'
    projects.append(
        f'<project name="{name}">\n<sequence format="{fmt}" duration="{tc(total)}" tcStart="0s" tcFormat="NDF">\n<spine>\n'
        f'<asset-clip ref="a{key}b" offset="0s" name="{btag}" start="0s" duration="{tc(nb)}" videoRole="Video">'
        f'<asset-clip ref="a{key}w" lane="1" offset="{tc(wstart)}" name="{wtag}" start="0s" duration="{tc(nw)}" videoRole="Graphics">{fade}{grade(WIRE_LOOK)}</asset-clip>'
        f'<chapter-marker start="0s" duration="100/3000s" value="Truck at dusk"/>'
        f'<chapter-marker start="{tc(wstart)}" duration="100/3000s" value="Copper world"/>'
        f'{grade()}'
        f'</asset-clip>\n'
        f'<gap name="tail" offset="{tc(nb)}" duration="{tc(total - nb)}" start="0s"/>\n'
        f'</spine>\n</sequence>\n</project>')
    print(f'{key}: beauty {nb}, wire {nw} from {wstart}, overlap {overlap}, total {total} frames')

formats = '\n'.join(f'<format id="f{k}" frameDuration="100/3000s" width="{s["w"]}" height="{s["h"]}" colorSpace="1-1-1 (Rec. 709)"/>' for k, s in SETS.items())
xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.15">
<resources>
{formats}
<effect id="e1" name="Color Adjustments" uid="FxPlug:7E2022A5-202B-4EEB-A311-AC2B585D01B0"/>
{chr(10).join(assets)}
</resources>
<library>
<event name="Homepage hero v9">
{chr(10).join(projects)}
</event>
</library>
</fcpxml>
'''
(OUT / 'v9.fcpxml').write_text(xml); print('wrote', OUT / 'v9.fcpxml')
