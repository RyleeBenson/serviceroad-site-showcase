"""Service Road mark: derrick in the drop. One source for every SVG and inline copy.
python3 tools/brand.py          writes assets/brand/*.svg
python3 tools/brand.py --apply  also swaps the old mark across the site
"""
import sys, re, pathlib, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parent.parent
COPPER, INK, PAPER = '#B8743F', '#0A0A0B', '#F2EDE4'

DROP = 'M32 2.5C32 2.5 10.5 29.5 10.5 42.2 10.5 54 20.1 62.5 32 62.5S53.5 54 53.5 42.2C53.5 29.5 32 2.5 32 2.5Z'

# full mark: lattice derrick knocked out of the drop, legs run off the bottom as the road
def derrick_full(c):
    # legs splay from 30.4/33.6 at the crown (y18) to 20.5/43.5 off the bottom; x(y) = 30.4 - .20625*(y-18)
    return (f'<path d="M32 12.6V16" stroke="{c}" stroke-width="1.1" stroke-linecap="round"/>'
            f'<rect x="28.9" y="15.6" width="6.2" height="2.8" rx=".5" fill="{c}"/>'
            f'<g fill="none" stroke="{c}" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="M20.5 66 30.4 18M43.5 66 33.6 18" stroke-width="2.5"/>'
            f'<path d="M28.13 29H35.87M25.86 40H38.14" stroke-width="1.3"/>'
            f'<path d="M30.4 18 35.87 29M33.6 18 28.13 29M28.13 29 38.14 40M35.87 29 25.86 40" stroke-width=".95"/>'
            f'<path d="M23.4 48.4H40.6" stroke-width="1.9"/>'
            f'<path d="M32 52V53.6" stroke-width="1.2"/><path d="M32 56.6V58.9" stroke-width="1.5"/><path d="M32 62V66" stroke-width="1.9"/>'
            f'</g>')

# small mark (favicon, <=32px): no lattice, heavier strokes
def derrick_small(c):
    return (f'<rect x="28.6" y="15.5" width="6.8" height="4.4" rx=".8" fill="{c}"/>'
            f'<g fill="none" stroke="{c}" stroke-linecap="round">'
            f'<path d="M22.6 66 30.4 19.6M41.4 66 33.6 19.6" stroke-width="4.4"/>'
            f'<path d="M27.6 38.4H36.4" stroke-width="3.4"/>'
            f'<path d="M32 50V54M32 58.5V66" stroke-width="3.4"/></g>')

def masked(der, mid, fill='currentColor', extra=''):
    """Drop with the derrick cut out (true transparency, works on any background)."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"{extra}>'
            f'<defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">'
            f'<path d="{DROP}" fill="#fff"/>{der("#000")}</mask></defs>'
            f'<rect width="64" height="64" fill="{fill}" mask="url(#{mid})"/></svg>')

def favicon():
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{INK}"/>'
            f'<g transform="translate(5 5) scale(.84375)"><path d="{DROP}" fill="{COPPER}"/>{derrick_small(INK)}</g></svg>')

def inline(mid='srm'):
    return masked(derrick_full, mid, extra=' aria-hidden="true" class="srmark"').replace(' xmlns="http://www.w3.org/2000/svg"', '')

def write():
    d = ROOT / 'assets/brand'; d.mkdir(parents=True, exist_ok=True)
    (d / 'mark.svg').write_text(masked(derrick_full, 'm', COPPER))
    (d / 'mark-ink.svg').write_text(masked(derrick_full, 'm', INK))
    (d / 'mark-paper.svg').write_text(masked(derrick_full, 'm', PAPER))
    (d / 'mark-small.svg').write_text(masked(derrick_small, 'm', COPPER))
    (d / 'favicon.svg').write_text(favicon())
    print('wrote', ', '.join(p.name for p in sorted(d.glob('*.svg'))))

OLD_INLINE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 25 L15 7 M17 7 L22 25"/></svg>'
OLD_ICON = re.compile(r'href="data:image/svg\+xml,[^"]*M10 25 L15 7 M17 7 L22 25[^"]*"')

def apply():
    icon = 'href="data:image/svg+xml,' + urllib.parse.quote(favicon().replace('"', "'"), safe=" =:/'.,-()#") .replace('#', '%23') + '"'
    n = 0
    for p in ROOT.rglob('*'):
        if p.suffix not in ('.html', '.py') or any(x in p.parts for x in ('out', 'node_modules', 'ad')) or p.name == 'brand.py':
            continue
        s = p.read_text(); t = s
        k = [0]
        def rep(_):
            k[0] += 1; return inline(f'srm{k[0]}')
        t = t.replace(OLD_INLINE, '\x00')
        t = re.sub('\x00', rep, t)
        t = OLD_ICON.sub(lambda _: icon, t)
        if t != s: p.write_text(t); n += 1; print('updated', p.relative_to(ROOT))
    print(n, 'files')

if __name__ == '__main__':
    write()
    if '--apply' in sys.argv: apply()
