"""Download the Poly Haven (CC0) assets used by the hero render into render/assets/.

Run with:  python3 -I render/fetch_assets.py
"""
import json, os, sys, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
UA = {'User-Agent': 'serviceroad-render/1.0'}
HDRIS = ['belfast_sunset']
TEXTURES = ['asphalt_02', 'gravel_road', 'concrete_floor_worn_001']
MODELS = ['street_lamp_01', 'modular_electricity_poles', 'modular_chainlink_fence', 'concrete_road_barrier']
MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor', 'Rough': 'rough', 'AO': 'ao', 'Displacement': 'disp'}


def get_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r:
        return json.load(r)


def fetch(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return 0
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r, open(dest, 'wb') as f:
        data = r.read(); f.write(data)
    return len(data)


total = 0
for h in HDRIS:
    files = get_json(f'https://api.polyhaven.com/files/{h}')
    total += fetch(files['hdri']['2k']['exr']['url'], os.path.join(ROOT, 'hdri', f'{h}_2k.exr'))
    print('hdri', h)
for t in TEXTURES:
    files = get_json(f'https://api.polyhaven.com/files/{t}')
    for key, short in MAPS.items():
        if key in files and '2k' in files[key]:
            fmt = 'jpg' if 'jpg' in files[key]['2k'] else next(iter(files[key]['2k']))
            total += fetch(files[key]['2k'][fmt]['url'], os.path.join(ROOT, 'tex', t, f'{short}.{fmt}'))
    print('texture', t)
for m in MODELS:
    g = get_json(f'https://api.polyhaven.com/files/{m}')['gltf']['2k']['gltf']
    base = os.path.join(ROOT, 'models', m)
    total += fetch(g['url'], os.path.join(base, os.path.basename(g['url'])))
    for rel, inc in g.get('include', {}).items():
        total += fetch(inc['url'], os.path.join(base, rel))
    print('model', m)
print(f'done, {total / 1e6:.1f} MB downloaded')
