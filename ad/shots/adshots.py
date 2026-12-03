"""New 3D shots for the ad, filmed in the hero's yard world with new cameras.
  blender -b -P ad/shots/adshots.py -- --shot open --frames 1,75,150 --res 960x960 --samples 16
Builds the world by running render/hero.py with no frames, then re-keys the camera."""
import sys, os, math, runpy
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index(n) + 1] if n in argv else d
SHOT = arg('--shot', 'open'); FR = arg('--frames', '1'); RES = arg('--res', '1920x1920'); SAMPLES = arg('--samples', '48')
END = int(arg('--end', '150'))
OUT = arg('--out', os.path.join(ROOT, 'ad', 'out', 'shots', SHOT))
sys.argv = [sys.argv[0], '--', '--frames', 'none', '--end', str(END), '--res', RES, '--samples', SAMPLES, '--out', OUT]
G = runpy.run_path(os.path.join(ROOT, 'render', 'hero.py'), run_name='__main__')
import bpy
from mathutils import Vector
S, cam, tgt, cd, Y, hero = G['S'], G['cam'], G['tgt'], G['cd'], G['Y'], G['hero']
print('PROBE Y', tuple(Y), 'SX', G['SX'], 'front', G['front'])
S.render.fps = 30
for ob in (cam, tgt, cd):
    if ob.animation_data: ob.animation_data_clear()

def smooth(t): return t * t * t * (t * (6 * t - 15) + 10)
def lerp(a, b, t): return [x + (y - x) * t for x, y in zip(a, b)]

if SHOT == 'probe':
    cam.location = (Y.x, Y.y, 140); tgt.location = (Y.x, Y.y + 0.01, 0); cd.lens = 30
elif SHOT == 'open':
    # telephoto, low, across the service road: the truck rolls toward the lens and eases to a stop
    if hero.animation_data: hero.animation_data_clear()
    for f in range(1, END + 1):
        u = (f - 1) / (END - 1)
        x = -34 + 58 * (1 - (1 - u) ** 2.2)
        hero.location = (x, 4, 0); hero.keyframe_insert('location', frame=f)
    for f in range(1, END + 1):
        u = smooth((f - 1) / (END - 1))
        cam.location = lerp((46, 9.5, 1.15), (44, 11.5, 1.9), u); cam.keyframe_insert('location', frame=f)
        tx = -34 + 58 * (1 - (1 - (f - 1) / (END - 1)) ** 2.2)
        tgt.location = (tx * 0.85 + 2, 3.2, 1.25); tgt.keyframe_insert('location', frame=f)
        cd.lens = 85 + 20 * u; cd.keyframe_insert('lens', frame=f)
    cd.dof.use_dof = True; cd.dof.aperture_fstop = 1.8; cd.dof.focus_object = hero
    # blue hour: cooler, darker sky so the headlights and yard lights carry the frame
    G['W'].node_tree.nodes['Background'].inputs['Strength'].default_value = 0.16
    G['sun'].energy = 0.35
    S.view_settings.exposure = -0.2
    lamp = bpy.data.materials.new('headlamp'); lamp.use_nodes = True
    b = lamp.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1.0, 0.93, 0.8, 1); b.inputs['Emission Strength'].default_value = 60
    for sx in (-0.80, 0.80):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(0, 0, 0)); o = bpy.context.active_object
        o.parent = hero; o.location = (sx, -3.02, 1.12); o.scale = (1, 0.35, 0.75); o.data.materials.append(lamp); o.name = 'lamp'
elif SHOT == 'close':
    # overhead at night: start low over the shop, rise and unwind
    for f in range(1, END + 1):
        u = smooth((f - 1) / (END - 1))
        h = 30 + 62 * u; rot = math.radians(32 * (1 - u))
        cx, cy = Y.x - 2, Y.y + 6
        cam.location = (cx, cy, h); cam.keyframe_insert('location', frame=f)
        tgt.location = (cx + 0.01 * math.sin(rot), cy + 0.01 * math.cos(rot), 0); tgt.keyframe_insert('location', frame=f)
        cd.lens = 32; cd.keyframe_insert('lens', frame=f)
    cd.dof.use_dof = False
    G['W'].node_tree.nodes['Background'].inputs['Strength'].default_value = 0.2
    G['sun'].energy = 0.3
for ob in (cam, tgt, cd, hero):
    ad = ob.animation_data
    if ad and ad.action and hasattr(ad.action, 'fcurves'):
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
if os.environ.get('AD_CYCLES') == '1':
    S.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for dt in ('OPTIX', 'CUDA', 'METAL'):
        try:
            prefs.compute_device_type = dt; prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == dt]
            if devs:
                for d in prefs.devices: d.use = d.type == dt
                print('GPU DEVICE', dt, [d.name for d in devs]); break
        except Exception as e: print('GPU DEVICE fail', dt, e)
    S.cycles.device = 'GPU'; S.cycles.samples = int(SAMPLES); S.cycles.use_denoising = True
    S.cycles.use_adaptive_sampling = True; S.cycles.max_bounces = 6
S.render.filepath = OUT
os.makedirs(OUT, exist_ok=True)
# FRAMELIST env overrides --frames (lets the cloud job re-render scattered frames)
FR = os.environ.get('FRAMELIST') or FR
TMP = os.path.join(OUT, 'tmp'); os.makedirs(TMP, exist_ok=True)
for f in [int(x) for x in FR.split(',')]:
    name = f'{SHOT}_{f:04d}.png'
    S.frame_set(f); S.render.filepath = os.path.join(TMP, name); bpy.ops.render.render(write_still=True)
    os.replace(os.path.join(TMP, name), os.path.join(OUT, name)); print('RENDERED', name)  # atomic: uploader never sees a half-written PNG
