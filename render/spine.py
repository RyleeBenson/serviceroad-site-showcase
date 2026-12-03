"""v9 homepage hero: one continuous move through the yard world, plus product loops.

  blender -b -P render/spine.py -- --shot spine --pass beauty --frames 1,300,600 --res 1920x1080 --samples 128 --out DIR
  blender -b -P render/spine.py -- --shot spine --pass wire   --frames 1,300,600 --res 1080x1350 --portrait --out DIR
  blender -b -P render/spine.py -- --shot spine --frames none --nodes DIR/nodes-d.json --out DIR
  shots: spine (600f @60fps), yardloop (150f @30fps, wire), idleloop (150f @30fps, beauty)

Builds the world by running render/hero.py with no frames (same pattern as ad/shots/adshots.py),
then re-keys the hero truck and the camera. AD_CYCLES=1 switches to Cycles on the GPU (Azure T4).
Files: <shot>_<pass>_NNNN.png (16-bit), written atomically so the cloud uploader never sees half a PNG.
"""
import re, sys, os, math, runpy, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from spine_path import flow_at, key_at, smooth

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index(n) + 1] if n in argv else d
SHOT = arg('--shot', 'spine'); PASS = arg('--pass', 'beauty'); FR = arg('--frames', '1')
RES = arg('--res', '1920x1080'); SAMPLES = int(arg('--samples', '128')); OUT = arg('--out', os.path.join(HERE, 'out', 'v9'))
PORTRAIT = '--portrait' in argv; NODES = arg('--nodes', '')
END = int(arg('--end', '600' if SHOT == 'spine' else '150'))
FPS = 60 if SHOT == 'spine' else 30
ENV_ROT = float(arg('--env-rot', '205')); SUN_Z = float(arg('--sun-z', '-90')); SUN_EL = float(arg('--sun-el', '4')); ENV_STR = float(arg('--env', '0.22'))

fwd = ['--', '--frames', 'none', '--end', str(END), '--res', RES, '--samples', str(SAMPLES), '--pass', PASS, '--out', OUT]
if PORTRAIT: fwd.append('--portrait')
sys.argv = [sys.argv[0]] + fwd
G = runpy.run_path(os.path.join(HERE, 'hero.py'), run_name='__main__')
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
S, cam, tgt, cd, Y, hero = G['S'], G['cam'], G['tgt'], G['cd'], G['Y'], G['hero']
S.render.fps = FPS
S.frame_start, S.frame_end = 1, END
for ob in (cam, tgt, cd, hero):
    if ob.animation_data: ob.animation_data_clear()

# ---- light: a low sun in the west backlights the opening profile; the sky carries the frame
W = G['W']; wn = W.node_tree.nodes
for nd in wn:
    if nd.type == 'MAPPING': nd.inputs['Rotation'].default_value = (0, 0, math.radians(ENV_ROT))
if PASS == 'beauty': wn['Background'].inputs['Strength'].default_value = ENV_STR
# camera rays see a graded dusk sky (art-directed), lighting still comes from the HDRI and the sun
def dusk_sky():
    nt = W.node_tree; N_ = nt.nodes; L_ = nt.links
    out = next(n for n in N_ if n.type == 'OUTPUT_WORLD'); bg = N_['Background']
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); L_.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = N_.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'EASE'
    stops = [(0.0, (0.012, 0.010, 0.009)), (0.47, (0.030, 0.022, 0.018)), (0.50, (0.95, 0.42, 0.16)),
             (0.525, (0.55, 0.22, 0.11)), (0.58, (0.10, 0.07, 0.08)), (0.75, (0.020, 0.026, 0.045)), (1.0, (0.006, 0.008, 0.016))]
    cr.elements[0].position, cr.elements[0].color = stops[0][0], (*stops[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = cr.elements.new(pos); e.color = (*col, 1)
    zmap = N_.new('ShaderNodeMapRange'); zmap.inputs['From Min'].default_value = -1; zmap.inputs['From Max'].default_value = 1
    L_.new(sep.outputs['Z'], zmap.inputs['Value']); L_.new(zmap.outputs['Result'], ramp.inputs['Fac'])
    # warmest toward the sun (west), cooler behind: dot(view, sun direction)
    a = math.radians(SUN_Z)
    dot = N_.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = (math.sin(a), -math.cos(a), 0)
    L_.new(tc.outputs['Generated'], dot.inputs[0])
    gm = N_.new('ShaderNodeMapRange'); gm.inputs['From Min'].default_value = -1; gm.inputs['From Max'].default_value = 1
    gm.inputs['To Min'].default_value = 0.25; gm.inputs['To Max'].default_value = 1.6; L_.new(dot.outputs['Value'], gm.inputs['Value'])
    mul = N_.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
    L_.new(ramp.outputs['Color'], mul.inputs[6]); L_.new(gm.outputs['Result'], mul.inputs[7])
    sky_bg = N_.new('ShaderNodeBackground'); sky_bg.inputs['Strength'].default_value = 1.0; L_.new(mul.outputs[2], sky_bg.inputs['Color'])
    lp = N_.new('ShaderNodeLightPath'); mix = N_.new('ShaderNodeMixShader')
    L_.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac']); L_.new(bg.outputs['Background'], mix.inputs[1]); L_.new(sky_bg.outputs['Background'], mix.inputs[2])
    L_.new(mix.outputs['Shader'], out.inputs['Surface'])
if PASS == 'beauty': dusk_sky()
sun_ob = bpy.data.objects.get('sun')
if sun_ob:
    sun_ob.rotation_euler = (math.radians(90 - SUN_EL), 0, math.radians(SUN_Z)); G['sun'].energy = 2.2; G['sun'].angle = math.radians(0.8)
# the yard light heads blow out when the camera passes under them: keep the light, tame the lens
hm = bpy.data.materials.get('head')
if hm and hm.node_tree:
    b = hm.node_tree.nodes.get('Principled BSDF')
    if b and 'Emission Strength' in b.inputs: b.inputs['Emission Strength'].default_value = min(b.inputs['Emission Strength'].default_value, 6.0)

GATE_X = Y.x + 18          # the gap in the fence (hero.py perimeter)
ROAD_Y = 4.0               # service road centreline

def truck_at(u):
    """HV-204 has just turned out of the yard onto the service road; it waits, then rolls east and away."""
    if u < 0.12:
        return (GATE_X + 12, ROAD_Y, 0.0), math.pi / 2
    s = (u - 0.12) / 0.88
    return (GATE_X + 12 + 212 * s ** 1.6, ROAD_Y, 0.0), math.pi / 2

TX = GATE_X + 12
#        u      camera                    target                   lens
SPINE = [(0.45, (TX + 38, -10.5, 8.95),   (TX + 45.5, 4, 0.8),     32),   # hand-off from the tracking shot (crossfade to copper starts)
         (0.62, (TX + 51, -30, 30),       (TX + 84, 4, 0),         30),   # high behind it, in the copper world
         (0.80, (TX + 36, -60, 70),       (TX + 56, -10, 0),       29),   # swing back over the yard as its roads draw
         (1.00, (GATE_X - 4, -96, 118),   (GATE_X - 4, -14, 0),    28)]   # wide: the yard, the road, the network

def track_at(u):
    """u < 0.45: the camera holds on the profile until HV-204 moves, then tracks it, easing up and back."""
    tx = truck_at(u)[0][0]
    s_ = min(1.0, max(0.0, (u - 0.12) / 0.33)); e = smooth(s_)
    cam_ = (tx - 6 * s_ ** 1.2, -6.5 - 4 * e, 0.95 + 8 * e ** 1.5)
    tgt_ = (tx + 1.5 * s_, 4, 1.95 - 1.15 * e)
    return cam_, tgt_, 35 - 3 * e

# the crane move starts exactly where the tracking shot is, moving as fast as it was moving: no stop, no lurch
SPINE[0] = (0.45,) + tuple(track_at(0.45))
def _handoff_velocity(h=1e-4):
    a, b = track_at(0.45 - 2 * h), track_at(0.45 - h)
    return (tuple((y - x) / h for x, y in zip(a[0], b[0])), tuple((y - x) / h for x, y in zip(a[1], b[1])), (b[2] - a[2]) / h)
V0 = _handoff_velocity()

def semi_keys():
    road = bpy.data.objects.get('semiRoad')
    if not road: return
    if road.animation_data: road.animation_data_clear()
    road.location = (TX + 51, 20, 0); road.keyframe_insert('location', frame=1)
    road.location = (TX - 64, 20, 0); road.keyframe_insert('location', frame=round(0.366 * (END - 1)) + 1)
    road.location = (TX - 262, 20, 0); road.keyframe_insert('location', frame=END)
    for fc in (road.animation_data.action.fcurves if hasattr(road.animation_data.action, 'fcurves') else []):
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

def drive_keys():
    for f in range(1, END + 1):
        u = (f - 1) / (END - 1)
        p, rz = truck_at(u)
        hero.location = p; hero.rotation_euler = (0, 0, rz)
        hero.keyframe_insert('location', frame=f); hero.keyframe_insert('rotation_euler', frame=f)

def cam_keys(keys, lens_mul):
    for f in range(1, END + 1):
        u = (f - 1) / (END - 1)
        c, t, lens = (track_at(u) if u < 0.45 else flow_at(u, keys, *V0)) if keys is SPINE else key_at(u, keys)
        cam.location = c; tgt.location = t; cd.lens = lens * lens_mul
        cam.keyframe_insert('location', frame=f); tgt.keyframe_insert('location', frame=f); cd.keyframe_insert('lens', frame=f)

if SHOT == 'spine':
    drive_keys(); semi_keys()
    cam_keys(SPINE, 0.7 if PORTRAIT else 1.0)
    if PORTRAIT:   # keep the truck in the lower third of a tall frame: aim a little above it
        for fc in (tgt.animation_data.action.fcurves if hasattr(tgt.animation_data.action, 'fcurves') else []):
            if fc.data_path == 'location' and fc.array_index == 2:
                for kp in fc.keyframe_points: kp.co.y += 1.2
    cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.8; cd.dof.focus_object = hero
    # hero.py's "network" arcs (curves rising 14 m off the yard hub, ending in wireframe balls) read as clutter
    # sticking out of the shop roof; the copper road polylines and the point field carry the network instead
    for ob in bpy.data.objects:
        if re.fullmatch(r'road\d+', ob.name) or ob.name.startswith('Icosphere'):
            ob.hide_render = True; ob.hide_viewport = True
elif SHOT == 'yardloop':
    # overhead night orbit over the yard; ping-ponged into a seamless loop in render/fcp/slice.sh
    c0 = Vector((Y.x - 2, Y.y + 6, 0))
    for f in range(1, END + 1):
        a = math.radians(-15 + 30 * smooth((f - 1) / (END - 1)))
        cam.location = (c0.x + 70 * math.sin(a), c0.y - 70 * math.cos(a), 78); tgt.location = c0; cd.lens = 32
        cam.keyframe_insert('location', frame=f); tgt.keyframe_insert('location', frame=f); cd.keyframe_insert('lens', frame=f)
    cd.dof.use_dof = False
    hero.location = (GATE_X + 12, ROAD_Y, 0); hero.rotation_euler = (0, 0, math.pi / 2)
elif SHOT == 'idleloop':
    # HV-204 idling on the service road at first light, slow push-in (ping-ponged into a loop)
    hero.location = (GATE_X + 30, ROAD_Y, 0); hero.rotation_euler = (0, 0, math.pi / 2)
    for f in range(1, END + 1):
        e = smooth((f - 1) / (END - 1))
        cam.location = (GATE_X + 42 - 2.5 * e, ROAD_Y - 9 + 1.5 * e, 1.6); tgt.location = (GATE_X + 30, ROAD_Y, 1.3); cd.lens = 70 + 10 * e
        cam.keyframe_insert('location', frame=f); tgt.keyframe_insert('location', frame=f); cd.keyframe_insert('lens', frame=f)
    cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.0; cd.dof.focus_object = hero
else:
    raise SystemExit(f'unknown --shot {SHOT}')

# distant berms read as a black wall on the horizon at this camera height
for o in bpy.data.objects:
    if o.name.startswith('berm'): o.hide_render = True

if PASS == 'wire':
    COP = G['COPPER']; COP_HI = G['COPPER_HI']
    # the truck scan is too dense for a wireframe shader: decimate it so its edges read as lines
    def desc(o):
        for c in o.children:
            yield c; yield from desc(c)
    for o in desc(hero):
        if o.type != 'MESH': continue
        n_ = len(o.data.polygons)
        if n_ > 400:
            m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = max(0.006, min(0.3, 1500 / n_))
    # fences and far clutter step back so the truck and the copper roads carry the frame
    dim = bpy.data.materials.get('wire_dim')
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith(('modular_chainlink', 'concrete_road', 'ypole', 'yarm', 'yhead')) and dim:
            o.data.materials.clear(); o.data.materials.append(dim)
    # long flat planes fill in grey under a wireframe shader at grazing angles: replace them with copper edge lines
    hot = bpy.data.materials.get('wirehot')
    for nm in ('highway', 'serviceroad', 'pad', 'apron', 'drive'):
        o = bpy.data.objects.get(nm)
        if o: o.hide_render = True
    def polyline(name, pts, mat, bevel=0.05):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = bevel
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
        ob = bpy.data.objects.new(name, cu); S.collection.objects.link(ob); ob.data.materials.append(mat)
    edge_m = dim or hot
    for y in (13.5, 22.5, 1.25, 6.75):
        polyline(f'redge{y}', [(-800, y, 0.06), (800, y, 0.06)], edge_m, 0.05)
    px0, px1, py0, py1 = Y.x - 36, Y.x + 36, Y.y - 24, Y.y + 24
    polyline('padline', [(px0, py0, 0.1), (px1, py0, 0.1), (px1, py1, 0.1), (px0, py1, 0.1), (px0, py0, 0.1)], hot or edge_m, 0.08)
    # a sparse field of points on the ground, the way Terminal's scan world sits on a dotted plane
    gn = bpy.data.node_groups.new('pts', 'GeometryNodeTree')
    gn.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    n = gn.nodes; L = gn.links
    out = n.new('NodeGroupOutput'); grid = n.new('GeometryNodeMeshGrid')
    grid.inputs['Size X'].default_value = 480; grid.inputs['Size Y'].default_value = 480
    grid.inputs['Vertices X'].default_value = 161; grid.inputs['Vertices Y'].default_value = 161
    pts = n.new('GeometryNodeMeshToPoints'); pts.inputs['Radius'].default_value = 0.07
    sm = n.new('GeometryNodeSetMaterial')
    pm = bpy.data.materials.new('ptmat'); pm.use_nodes = True; nt = pm.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*COP, 1); em.inputs['Strength'].default_value = 0.6
    mo = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], mo.inputs[0])
    sm.inputs['Material'].default_value = pm
    L.new(grid.outputs['Mesh'], pts.inputs['Mesh']); L.new(pts.outputs['Points'], sm.inputs['Geometry']); L.new(sm.outputs['Geometry'], out.inputs['Geometry'])
    me = bpy.data.meshes.new('ptfield'); po = bpy.data.objects.new('ptfield', me); S.collection.objects.link(po)
    po.location = (GATE_X + 10, -20, 0.02); mod = po.modifiers.new('pts', 'NODES'); mod.node_group = gn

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
    S.cycles.device = 'GPU'; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True
    S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.use_adaptive_sampling = True; S.cycles.max_bounces = 8

os.makedirs(OUT, exist_ok=True)
if NODES:
    # screen positions (0..1, top-left origin) of the truck cab and the gate, per frame, for the HTML labels
    rows = []
    for f in range(1, END + 1):
        S.frame_set(f)
        pts = [hero.matrix_world @ Vector((0, 0, 2.6)), Vector((Y.x - 10, Y.y - 10, 9.0))]
        row = []
        for p in pts:
            v = world_to_camera_view(S, cam, p); row.append([round(v.x, 4), round(1 - v.y, 4), 1 if v.z > 0 else 0])
        rows.append(row)
    with open(NODES, 'w') as fh: json.dump({'frames': END, 'labels': ['truck', 'yard'], 'nodes': rows}, fh, separators=(',', ':'))
    print('NODES', NODES)

tag = f'{SHOT}_{PASS}'
TMP = os.path.join(OUT, 'tmp'); os.makedirs(TMP, exist_ok=True)
frames = [] if FR == 'none' else (list(range(1, END + 1)) if FR == 'all' else [int(x) for x in FR.split(',')])
for f in frames:
    name = f'{tag}_{f:04d}.png'
    S.frame_set(f); S.render.filepath = os.path.join(TMP, name); bpy.ops.render.render(write_still=True)
    os.replace(os.path.join(TMP, name), os.path.join(OUT, name)); print('RENDERED', name)
