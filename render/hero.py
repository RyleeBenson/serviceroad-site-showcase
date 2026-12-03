"""Service Road hero shot for Blender 5.1 (EEVEE), built from CC0 Poly Haven assets.

  blender -b -P render/hero.py -- --pass beauty --frames 20,70,100 --out render/out/look --res 1600x1000
  blender -b -P render/hero.py -- --pass wire   --frames 128        --out render/out/look

Assets live in render/assets/ (see fetch_assets.py). If a purchased vehicle exists in
render/assets/vehicle/ (.glb/.gltf/.fbx/.blend), it replaces the placeholder truck.
"""
import bpy, bmesh, math, sys, os, glob, random
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, 'assets')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index(n) + 1] if n in argv else d
PASS = arg('--pass', 'beauty')
FR = arg('--frames', '1')
OUT = arg('--out', os.path.join(HERE, 'out', 'look'))
RES = [int(v) for v in arg('--res', '1600x1000').split('x')]
SAMPLES = int(arg('--samples', '64'))
END = int(arg('--end', '400'))          # total frames in the shot
PORTRAIT = '--portrait' in argv          # phone framing: tall frame, wider lens
NODES_JSON = arg('--nodes', '')          # write per-frame screen positions of the copper nodes
MBLUR = '--no-blur' not in argv
SHARP_AT = [int(v) for v in arg('--sharp-at', '').split(',') if v]  # stop frames: motion blur ramps to zero here
RAMP = int(arg('--ramp', '10'))        # frames over which the blur fades back in
def T(u): return max(1, round(1 + u * (END - 1)))   # shot fraction -> frame number
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'BLENDER_EEVEE'
S.frame_start, S.frame_end = 1, END
S.render.resolution_x, S.render.resolution_y = RES
S.render.fps = 60
if MBLUR:
    S.render.use_motion_blur = True
    S.render.motion_blur_shutter = 0.5
S.view_settings.view_transform = 'AgX'
S.view_settings.look = 'AgX - Medium High Contrast'
S.view_settings.exposure = 0.0
ee = S.eevee
for k, v in [('taa_render_samples', SAMPLES), ('use_shadows', True), ('use_raytracing', True), ('shadow_resolution_scale', 1.0)]:
    if hasattr(ee, k):
        try: setattr(ee, k, v)
        except Exception: pass

COPPER = (0.722, 0.455, 0.247); COPPER_HI = (0.851, 0.635, 0.451)

# ------------------------------------------------------------------ materials
def principled(name, color=(0.5, 0.5, 0.5), rough=0.6, metal=0.0, emit=None, strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat and 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m

def pbr(name, folder, scale=1.0, tint=None, bump=0.4, rough_mul=1.0):
    """World-space tiled PBR material from a Poly Haven texture folder."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(file, non_color=False):
        p = glob.glob(os.path.join(A, 'tex', folder, file + '.*'))
        if not p: return None
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p[0], check_existing=True)
        if non_color: t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = img('diff')
    if d:
        if tint:
            mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
            mix.inputs[7].default_value = (*tint, 1)
            L.new(d.outputs['Color'], mix.inputs[6]); L.new(mix.outputs[2], b.inputs['Base Color'])
        else:
            L.new(d.outputs['Color'], b.inputs['Base Color'])
    r = img('rough', True)
    if r:
        mt = N.new('ShaderNodeMath'); mt.operation = 'MULTIPLY'; mt.inputs[1].default_value = rough_mul
        L.new(r.outputs['Color'], mt.inputs[0]); L.new(mt.outputs[0], b.inputs['Roughness'])
    n = img('nor', True)
    if n:
        nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump
        L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m

def corrugated(name, color, rough=0.45, metal=0.85, freq=9.0):
    m = principled(name, color, rough, metal)
    N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'
    w.inputs['Scale'].default_value = freq; w.inputs['Distortion'].default_value = 0
    L.new(tc.outputs['Object'], w.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35
    L.new(w.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

M = {
    'asphalt':  pbr('asphalt', 'asphalt_02', 0.22, (0.55, 0.55, 0.58), 0.5),
    'gravel':   pbr('gravel', 'gravel_road', 0.35, (0.55, 0.52, 0.48), 0.7),
    'dirt':     pbr('dirt', 'gravel_road', 0.08, (0.2, 0.19, 0.18), 0.5),
    'concrete': pbr('concrete', 'concrete_floor_worn_001', 0.18, (0.9, 0.88, 0.84), 0.35),
    'paint':    principled('paint', (0.8, 0.78, 0.72), 0.5),
    'cladding': corrugated('cladding', (0.62, 0.6, 0.56), 0.42, 0.9),
    'roofing':  corrugated('roofing', (0.12, 0.125, 0.13), 0.38, 0.9, 14),
    'trim':     principled('trim', (0.06, 0.062, 0.068), 0.4, 0.6),
    'body':     principled('body', (0.82, 0.8, 0.76), 0.22, 0.0, coat=1.0),
    'black':    principled('black', (0.02, 0.02, 0.022), 0.35, 0.3),
    'chrome':   principled('chrome', (0.8, 0.8, 0.82), 0.12, 1.0),
    'glass':    principled('glass', (0.01, 0.011, 0.013), 0.04, 0.0, coat=1.0),
    'tire':     principled('tire', (0.018, 0.018, 0.018), 0.85),
    'copper':   principled('copper', COPPER, 0.28, 1.0),
    'head':     principled('head', (1, 1, 1), 0.2, 0, (1.0, 0.88, 0.72), 80),
    'tail':     principled('tail', (0.4, 0.01, 0.01), 0.3, 0, (1.0, 0.06, 0.03), 22),
    'window':   principled('window', (0.04, 0.03, 0.02), 0.25, 0, (1.0, 0.74, 0.46), 5),
    'doorglow': principled('doorglow', (0.03, 0.025, 0.02), 0.6, 0, (1.0, 0.62, 0.34), 1.1),
}

# ------------------------------------------------------------------ helpers
def box(name, size, loc, m, bevel=0.03, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def cyl(name, r, depth, loc, m, rot=(0, 0, 0), verts=48, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts); o = bpy.context.active_object; o.name = name
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if parent: o.parent = parent
    return o

def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); o.location = loc; S.collection.objects.link(o); return o

LIB = {}
def load_model(key, prefix=None):
    """Import a Poly Haven glTF once into a hidden library collection; return its objects."""
    if key in LIB: return LIB[key]
    f = glob.glob(os.path.join(A, 'models', key, '*.gltf'))[0]
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f)
    new = [o for o in bpy.data.objects if o not in before]
    keep = [o for o in new if (prefix is None or o.name.startswith(prefix))]
    for o in new:
        if o not in keep: bpy.data.objects.remove(o, do_unlink=True)
    # recentre the group on its own origin
    if keep:
        cx = sum(o.location.x for o in keep) / len(keep); cy = sum(o.location.y for o in keep) / len(keep)
        for o in keep: o.location.x -= cx; o.location.y -= cy
    for o in keep:
        for c in o.users_collection: c.objects.unlink(o)
    LIB[key] = keep; return keep

def place(key, loc, rotz=0.0, scale=1.0, prefix=None):
    parts = load_model(key, prefix); root = empty(f'{key}_inst', loc); root.rotation_euler = (0, 0, rotz); root.scale = (scale,) * 3
    for p in parts:
        d = p.copy(); d.data = p.data; S.collection.objects.link(d); d.parent = root
    return root

# ------------------------------------------------------------------ world: real dusk HDRI
W = bpy.data.worlds.new('dusk'); S.world = W; W.use_nodes = True
N = W.node_tree.nodes; L = W.node_tree.links; bg = N['Background']
hdr = glob.glob(os.path.join(A, 'hdri', '*.exr'))
if hdr:
    env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hdr[0])
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(205))
    L.new(tc.outputs['Generated'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], env.inputs['Vector']); L.new(env.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.34
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 1.3; sun.color = (1.0, 0.6, 0.34); sun.angle = math.radians(1.5)
so = bpy.data.objects.new('sun', sun); so.rotation_euler = Euler((math.radians(86), 0, math.radians(-70)), 'XYZ'); S.collection.objects.link(so)

# ------------------------------------------------------------------ land
def prairie():
    m = M['dirt']; nt = m.node_tree; N_ = nt.nodes; L_ = nt.links; b = N_['Principled BSDF']
    src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    tc = N_.new('ShaderNodeTexCoord')
    nz = N_.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.012; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = 0.6
    L_.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N_.new('ShaderNodeValToRGB'); cr = ramp.color_ramp
    cr.elements[0].position = 0.35; cr.elements[0].color = (0.085, 0.07, 0.055, 1)
    cr.elements[1].position = 0.65; cr.elements[1].color = (0.26, 0.21, 0.13, 1)
    mid = cr.elements.new(0.5); mid.color = (0.17, 0.14, 0.1, 1)
    L_.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    fine = N_.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 0.6; fine.inputs['Detail'].default_value = 8
    L_.new(tc.outputs['Object'], fine.inputs['Vector'])
    mixf = N_.new('ShaderNodeMix'); mixf.data_type = 'RGBA'; mixf.blend_type = 'OVERLAY'; mixf.inputs['Factor'].default_value = 0.35
    L_.new(ramp.outputs['Color'], mixf.inputs[6]); L_.new(fine.outputs['Color'], mixf.inputs[7])
    if src:
        mix2 = N_.new('ShaderNodeMix'); mix2.data_type = 'RGBA'; mix2.blend_type = 'MULTIPLY'; mix2.inputs['Factor'].default_value = 0.55
        L_.new(mixf.outputs[2], mix2.inputs[6]); L_.new(src, mix2.inputs[7]); L_.new(mix2.outputs[2], b.inputs['Base Color'])
    else:
        L_.new(mixf.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.95
prairie()
bpy.ops.mesh.primitive_plane_add(size=1600); g = bpy.context.active_object; g.name = 'ground'; g.data.materials.append(M['dirt'])
box('highway', (1600, 9, 0.05), (0, 18, 0.025), M['asphalt'], 0)
for i in range(-80, 80): box(f'dash{i}', (3, 0.14, 0.006), (i * 10, 18, 0.053), M['paint'], 0)
for y in (13.65, 22.35): box(f'edge{y}', (1600, 0.12, 0.006), (0, y, 0.053), M['paint'], 0)
box('serviceroad', (1600, 5.5, 0.04), (0, 4, 0.02), M['gravel'], 0)
for i in range(16):
    box(f'berm{i}', (random.uniform(80, 180), random.uniform(30, 60), random.uniform(2, 6)), (random.uniform(-700, 700), random.uniform(180, 420), 0), M['dirt'], 1.0)

# power line along the highway: real poles + sagging wires
pole_x = [i * 42 for i in range(-14, 15)]
for x in pole_x: place('modular_electricity_poles', (x, 27, 0), math.radians(90), 1.35, prefix='preset_01')
for h in (7.6, 7.9):
    for a, b in zip(pole_x, pole_x[1:]):
        cu = bpy.data.curves.new('wire', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.012
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1); p0, p1 = sp.bezier_points
        p0.co = (a, 27, h); p1.co = (b, 27, h)
        p0.handle_right = (a + 14, 27, h - 1.1); p0.handle_left = (a - 1, 27, h)
        p1.handle_left = (b - 14, 27, h - 1.1); p1.handle_right = (b + 1, 27, h)
        ob = bpy.data.objects.new('wire', cu); S.collection.objects.link(ob); ob.data.materials.append(M['black'])

# ------------------------------------------------------------------ the yard
Y = Vector((14, -32, 0))
box('pad', (72, 48, 0.08), (Y.x, Y.y, 0.04), M['concrete'], 0)
box('apron', (30, 9, 0.1), (Y.x - 10, Y.y + 2, 0.05), M['concrete'], 0)

# --- yard model library: CC BY Sketchfab models, normalised to real size and instanced
YARD_LIB = {}
def yard_model(key, scale):
    if key in YARD_LIB: return YARD_LIB[key]
    f = glob.glob(os.path.join(A, 'yard', key, '*.gltf'))[0]
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f)
    new_objs = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new('lib_' + key); S.collection.children.link(col)
    for o in new_objs:
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new_objs if o.type == 'MESH' for c in o.bound_box]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    col.instance_offset = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    S.collection.children.unlink(col)
    YARD_LIB[key] = (col, scale, mx - mn); return YARD_LIB[key]

def yard_place(key, scale, loc, rotz=0.0, tint=None):
    col, s_, dims = yard_model(key, scale)
    e = bpy.data.objects.new(f'{key}_i', None); e.instance_type = 'COLLECTION'; e.instance_collection = col
    e.location = loc; e.rotation_euler = (0, 0, rotz); e.scale = (s_,) * 3; S.collection.objects.link(e)
    return e

# --- the shop: ribbed steel cladding, fascia, gutters, doors, wall packs
def ribs(name, length, height, loc, along_x):
    bpy.ops.mesh.primitive_cube_add(size=1); r = bpy.context.active_object; r.name = name
    r.scale = (0.05, 0.06, height) if along_x else (0.06, 0.05, height); bpy.ops.object.transform_apply(scale=True)
    arr = r.modifiers.new('arr', 'ARRAY'); arr.count = int(length / 0.305); arr.use_relative_offset = False; arr.use_constant_offset = True
    arr.constant_offset_displace = (0.305, 0, 0) if along_x else (0, 0.305, 0)
    r.location = loc; r.data.materials.append(M['cladding']); return r

def shop(cx, cy, w, d, h, rise):
    box('shopwalls', (w, d, h), (cx, cy, h / 2), M['cladding'], 0.02)
    for sy in (-1, 1): ribs(f'ribX{sy}', w - 0.2, h - 1.0, (cx - w / 2 + 0.15, cy + sy * (d / 2 + 0.03), (h + 0.9) / 2), True)
    for sx in (-1, 1): ribs(f'ribY{sx}', d - 0.2, h - 1.0, (cx + sx * (w / 2 + 0.03), cy - d / 2 + 0.15, (h + 0.9) / 2), False)
    me = bpy.data.meshes.new('roof'); hw, hd = w / 2 + 0.45, d / 2 + 0.6
    v = [(-hw, -hd, h), (hw, -hd, h), (hw, hd, h), (-hw, hd, h), (-hw, 0, h + rise), (hw, 0, h + rise)]
    f = [(0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)]
    me.from_pydata(v, [], f); me.update(); ro = bpy.data.objects.new('roof', me); S.collection.objects.link(ro)
    sol = ro.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.14; ro.data.materials.append(M['roofing']); ro.location = (cx, cy, 0)
    for sy in (-1, 1):
        box(f'gutter{sy}', (w + 0.9, 0.18, 0.18), (cx, cy + sy * (d / 2 + 0.62), h - 0.05), M['trim'], 0.02)
        for sx in (-1, 1): box(f'down{sx}{sy}', (0.1, 0.1, h), (cx + sx * (w / 2 + 0.2), cy + sy * (d / 2 + 0.62), h / 2), M['trim'], 0.01)
    box('ridgecap', (w + 0.9, 0.35, 0.1), (cx, cy, h + rise + 0.1), M['trim'], 0.02)
    box('wainscot', (w + 0.02, d + 0.02, 0.9), (cx, cy, 0.45), M['trim'], 0.01)
    return ro
SX, SY, SW, SD, SH = Y.x - 10, Y.y - 10, 26, 15, 7.5
shop(SX, SY, SW, SD, SH, 2.4)
front = SY + SD / 2 + 0.05
for k in range(3):
    x = SX - 9 + k * 9
    lit = k != 1
    if not lit: box(f'door{k}', (4.8, 0.1, 5.2), (x, front, 2.6), M['trim'], 0)
    if not lit:
        for g in range(6): box(f'doorseg{k}{g}', (4.8, 0.13, 0.03), (x, front + 0.02, 0.85 * (g + 1)), M['cladding'], 0)
    box(f'jambL{k}', (0.18, 0.2, 5.4), (x - 2.5, front, 2.7), M['trim'], 0.01)
    box(f'jambR{k}', (0.18, 0.2, 5.4), (x + 2.5, front, 2.7), M['trim'], 0.01)
    box(f'header{k}', (5.2, 0.2, 0.22), (x, front, 5.35), M['trim'], 0.01)
    box(f'wallpack{k}', (0.5, 0.25, 0.3), (x, front + 0.12, 6.3), M['head'], 0.02)
    lp = bpy.data.lights.new(f'wp{k}', 'SPOT'); lp.energy = 1400; lp.color = (1.0, 0.8, 0.6); lp.spot_size = math.radians(110); lp.spot_blend = 0.9
    lo = bpy.data.objects.new(f'wp{k}', lp); lo.location = (x, front + 0.4, 6.2); lo.rotation_euler = (math.radians(25), 0, 0); S.collection.objects.link(lo)
# open bays: cut real openings and build lit work bays inside
interior_wall = principled('interiorwall', (0.62, 0.6, 0.56), 0.7)
rack_mat = principled('rack', (0.75, 0.32, 0.08), 0.5, 0.4)
bin_mat = principled('bins', (0.12, 0.25, 0.45), 0.6)
strip = principled('strip', (1, 1, 1), 0.3, 0, (1.0, 0.92, 0.8), 25)
for k in (0, 2):
    x = SX - 9 + k * 9; depth = 9.0
    bpy.ops.mesh.primitive_cube_add(size=1); cut = bpy.context.active_object; cut.name = f'cut{k}'
    cut.scale = (4.8, depth * 2, 5.2); cut.location = (x, front, 2.5); cut.hide_render = True; cut.display_type = 'WIRE'
    for tgt in ('shopwalls', 'ribX1', 'wainscot'):
        o = bpy.data.objects.get(tgt)
        if o:
            bo = o.modifiers.new(f'cut{k}', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cut; bo.solver = 'EXACT'
    # line the bay so it reads as a lit room
    back = front - depth
    box(f'bayback{k}', (4.7, 0.1, 5.1), (x, back + 0.06, 2.55), interior_wall, 0)
    for sx in (-1, 1): box(f'bayside{k}{sx}', (0.1, depth, 5.1), (x + sx * 2.34, front - depth / 2, 2.55), interior_wall, 0)
    box(f'bayceil{k}', (4.7, depth, 0.1), (x, front - depth / 2, 5.12), interior_wall, 0)
    # racking down one side, bench and bins on the other
    for j in range(3):
        ry = front - 1.6 - j * 2.4
        for zz in (0.9, 2.0, 3.1): box(f'shelf{k}{j}{zz}', (0.9, 2.2, 0.06), (x - 1.75, ry, zz), rack_mat, 0.01)
        for dy_ in (-1.05, 1.05): box(f'upr{k}{j}{dy_}', (0.08, 0.08, 3.4), (x - 1.75, ry + dy_, 1.7), rack_mat, 0)
        for zz in (0.9, 2.0):
            for b_ in range(3): box(f'bin{k}{j}{zz}{b_}', (0.6, 0.5, 0.45), (x - 1.75, ry - 0.7 + b_ * 0.7, zz + 0.26), bin_mat, 0.02)
    box(f'bench{k}', (0.8, 3.0, 0.9), (x + 1.8, back + 2.2, 0.45), M['trim'], 0.02)
    box(f'benchtop{k}', (0.9, 3.1, 0.06), (x + 1.8, back + 2.2, 0.93), M['concrete'], 0.01)
    for j in range(3): box(f'strip{k}{j}', (0.12, 2.2, 0.05), (x, front - 1.5 - j * 2.8, 5.0), strip, 0)
    al = bpy.data.lights.new(f'bay{k}', 'AREA'); al.energy = 900; al.size = 4.0; al.size_y = 7.5; al.shape = 'RECTANGLE'; al.color = (1.0, 0.82, 0.6)
    ao = bpy.data.objects.new(f'bay{k}', al); ao.location = (x, front - depth / 2, 4.9); S.collection.objects.link(ao)
# a service truck pulled into the left bay
box('mandoor', (1.0, 0.1, 2.2), (SX + 11.2, front, 1.1), M['trim'], 0.01)
for k in range(6): box(f'band{k}', (1.6, 0.08, 0.7), (SX - 11 + k * 4.2, SY - SD / 2 - 0.04, 5.6), M['window'], 0)

# office with windows and canopy
box('office', (11, 8, 3.8), (Y.x + 15, Y.y - 14, 1.9), M['cladding'], 0.02)
ribs('officeribs', 10.8, 3.7, (Y.x + 9.6, Y.y - 9.97, 1.9), True)
box('officeroof', (11.8, 8.8, 0.3), (Y.x + 15, Y.y - 14, 3.95), M['trim'], 0.02)
for k in range(4): box(f'win{k}', (1.7, 0.12, 1.2), (Y.x + 11 + k * 2.6, Y.y - 9.94, 2.2), M['window'], 0)
box('canopy', (4, 1.6, 0.12), (Y.x + 20, Y.y - 9.2, 2.9), M['trim'], 0.02)

# rental equipment: steel frac-style tanks with bands and ladders
steel_paint = principled('tankpaint', (0.55, 0.53, 0.5), 0.45, 0.35)
for k in range(5):
    tx = Y.x + 6 + k * 3.8; ty = Y.y + 6
    cyl(f'tank{k}', 1.6, 12, (tx, ty, 1.75), steel_paint, rot=(math.radians(90), 0, 0), bevel=0.08)
    for b_ in (-4.5, -1.5, 1.5, 4.5): cyl(f'band{k}{b_}', 1.64, 0.12, (tx, ty + b_, 1.75), M['trim'], rot=(math.radians(90), 0, 0))
    box(f'skid{k}', (2.6, 12.4, 0.25), (tx, ty, 0.12), M['trim'], 0.02)
    box(f'ladder{k}', (0.5, 0.06, 3.4), (tx + 1.2, ty - 6.05, 1.7), M['trim'], 0.01)
for k in range(4): box(f'mat{k}', (12.2, 2.44, 0.3), (Y.x - 8, Y.y + 16.5, 0.15 + k * 0.32), M['trim'], 0.02)

# real models
for k, (x, y, z, r) in enumerate([(Y.x - 31, Y.y + 2, 0.08, 90), (Y.x - 31, Y.y + 9.5, 0.08, 90), (Y.x - 31, Y.y + 2, 2.72, 90), (Y.x - 27.6, Y.y + 13, 0.08, 90)]):
    yard_place('container', 1.03, (x, y, z), math.radians(r))
for k, y in enumerate((-8, 0, 8)):
    lt = yard_place('lighttower', 3.4, (Y.x + 31, Y.y + y, 0.08), math.radians(90))
    sp = bpy.data.lights.new(f'lt{k}', 'SPOT'); sp.energy = 4500; sp.color = (1.0, 0.86, 0.68); sp.spot_size = math.radians(85); sp.spot_blend = 0.7
    so_ = bpy.data.objects.new(f'lt{k}', sp); so_.location = (Y.x + 30.4, Y.y + y, 6.9); so_.rotation_euler = (0, math.radians(-40), 0); S.collection.objects.link(so_)
for k in range(2): yard_place('generator', 1.0, (Y.x + 7 + k * 2.2, Y.y - 5.5, 0.08), math.radians(180))
yard_place('pallets', 1.0, (Y.x - 20, Y.y + 2.5, 0.1), math.radians(0))
yard_place('forklift', 0.01, (Y.x - 15.5, Y.y + 5.5, 0.1), math.radians(150))
for k in range(4): yard_place('porta', 1.15, (Y.x + 22 + k * 1.4, Y.y - 21, 0.08), math.radians(180))

# perimeter: yard lights, fence, barriers, drive
for k in range(5):
    x = Y.x - 30 + k * 15
    box(f'ypole{k}', (0.18, 0.18, 8), (x, Y.y + 21, 4), M['trim'], 0.01)
    box(f'yarm{k}', (0.12, 1.4, 0.12), (x, Y.y + 20.4, 7.9), M['trim'], 0.01)
    box(f'yhead{k}', (0.7, 0.45, 0.14), (x, Y.y + 19.8, 7.85), M['head'], 0.02)
    lp = bpy.data.lights.new(f'yl{k}', 'SPOT'); lp.energy = 2200; lp.color = (1.0, 0.78, 0.55); lp.spot_size = math.radians(95); lp.spot_blend = 0.8
    lo = bpy.data.objects.new(f'yl{k}', lp); lo.location = (x, Y.y + 19.8, 7.6); S.collection.objects.link(lo)
for k in range(76):
    x = Y.x - 36 + k * 0.93
    if abs(x - (Y.x + 18)) < 4.5: continue
    place('modular_chainlink_fence', (x, Y.y + 24, 0.08), 0, 1.0, prefix='modular_chainlink_fence')
for k in range(4): place('concrete_road_barrier', (Y.x + 13.5 + (k % 2) * 9, Y.y + 26 + (k // 2) * 2, 0.04), math.radians(90))
box('drive', (9, 10, 0.03), (Y.x + 18, Y.y + 28.5, 0.02), M['gravel'], 0)

# ------------------------------------------------------------------ vehicles
def placeholder_truck(name, loc, rotz=0.0, lights=True):
    r = empty(name, loc); r.rotation_euler = (0, 0, rotz)
    box(name + 'frame', (6.2, 1.9, 0.35), (0, 0, 0.78), M['black'], 0.03, parent=r)
    box(name + 'cab', (2.4, 2.05, 1.3), (1.15, 0, 1.78), M['body'], 0.16, parent=r)
    box(name + 'hood', (1.7, 2.02, 0.85), (2.95, 0, 1.42), M['body'], 0.14, parent=r)
    box(name + 'grille', (0.08, 1.6, 0.6), (3.82, 0, 1.3), M['black'], 0.02, parent=r)
    box(name + 'ws', (0.04, 1.8, 0.78), (2.36, 0, 2.08), M['glass'], 0.02, rot=(0, math.radians(-30), 0), parent=r)
    box(name + 'sw', (1.5, 2.08, 0.62), (1.05, 0, 2.08), M['glass'], 0.02, parent=r)
    box(name + 'body', (3.3, 2.15, 1.3), (-1.75, 0, 1.62), M['body'], 0.05, parent=r)
    for s in (-1, 1):
        for k in range(3): box(name + f'cmp{s}{k}', (0.98, 0.015, 1.05), (-2.85 + k * 1.08, s * 1.08, 1.62), M['trim'], 0.005, parent=r)
        box(name + f'hl{s}', (0.05, 0.42, 0.16), (3.83, s * 0.72, 1.52), M['head'], 0.01, parent=r)
        box(name + f'tl{s}', (0.05, 0.18, 0.5), (-3.42, s * 0.92, 1.55), M['tail'], 0.01, parent=r)
        for x in (2.65, -2.05):
            cyl(name + f'w{s}{x}', 0.5, 0.36, (x, s * 0.97, 0.5), M['tire'], rot=(math.radians(90), 0, 0), parent=r, bevel=0.08)
            cyl(name + f'h{s}{x}', 0.27, 0.38, (x, s * 0.97, 0.5), M['chrome'], rot=(math.radians(90), 0, 0), parent=r)
    box(name + 'rack', (3.3, 2.1, 0.05), (-1.75, 0, 2.6), M['chrome'], 0, parent=r)
    box(name + 'beacon', (0.35, 1.3, 0.1), (1.0, 0, 2.5), M['copper'], 0.02, parent=r)
    if lights:
        for s in (-1, 1):
            sp = bpy.data.lights.new(name + f'beam{s}', 'SPOT'); sp.energy = 3000; sp.color = (1.0, 0.9, 0.74); sp.spot_size = math.radians(36); sp.spot_blend = 0.55
            lo = bpy.data.objects.new(name + f'beam{s}', sp); lo.location = (3.9, s * 0.72, 1.52); lo.rotation_euler = (0, math.radians(94), 0); lo.parent = r; S.collection.objects.link(lo)
    return r

def append_clean(path, root_name, name, loc, rotz=0.0):
    """Append a cleaned, branded truck (from prep_vehicles.py) and parent it to a placed root."""
    if not os.path.exists(path): return None
    with bpy.data.libraries.load(path, link=False) as (src, dst): dst.objects = list(src.objects)
    objs = [o for o in dst.objects if o]
    for o in objs: S.collection.objects.link(o)
    src_root = next((o for o in objs if o.name.startswith(root_name)), None)
    r = empty(name, loc); r.rotation_euler = (0, 0, rotz)
    for o in objs:
        if o.parent is None: o.parent = r
    return r

def headlights(root, front_local, half_track, aim_local_rot):
    for s_ in (-1, 1):
        sp = bpy.data.lights.new(root.name + f'beam{s_}', 'SPOT'); sp.energy = 3500; sp.color = (1.0, 0.9, 0.74)
        sp.spot_size = math.radians(38); sp.spot_blend = 0.55
        lo = bpy.data.objects.new(root.name + f'beam{s_}', sp); S.collection.objects.link(lo); lo.parent = root
        lo.location = (front_local[0] + s_ * half_track[0], front_local[1] + s_ * half_track[1], front_local[2]); lo.rotation_euler = aim_local_rot

F350 = os.path.join(A, 'clean', 'f350.blend'); SEMI = os.path.join(A, 'clean', 'semi.blend')
# hero: the cleaned F350 (nose is local -Y, so +90deg about Z drives it along +X)
hero = append_clean(F350, 'F350', 'hero', (-40, 4, 0), math.radians(90))
if hero:
    headlights(hero, (0, -3.1, 0.95), (0.7, 0), (math.radians(92), 0, 0))
else:
    hero = placeholder_truck('hero', (-40, 4, 0))
hero.keyframe_insert('location', frame=1)
hero.location = (Y.x + 18 - 3.6, 4, 0); hero.keyframe_insert('location', frame=T(0.56))
for fc in (hero.animation_data.action.fcurves if hasattr(hero.animation_data.action, 'fcurves') else []):
    k0, k1 = fc.keyframe_points[0], fc.keyframe_points[-1]
    k0.interpolation = 'BEZIER'; k0.easing = 'EASE_OUT'   # roll in at speed, ease to a stop at the yard
# a branded semi parked along the yard's back edge, and one running the highway
parked = append_clean(SEMI, 'SEMI', 'semiYard', (Y.x + 2, Y.y - 21, 0.08), 0.0) or placeholder_truck('parkA', (Y.x - 1, Y.y - 1, 0), math.radians(90), False)
road = append_clean(SEMI, 'SEMI', 'semiRoad', (60, 20, 0), math.pi)
if road:
    road.keyframe_insert('location', frame=1); road.location = (-120, 20, 0); road.keyframe_insert('location', frame=END)
for k in range(3):
    c = append_clean(F350, 'F350', f'traffic{k}', (random.uniform(-220, 220), 16, 0), math.radians(90)) or placeholder_truck(f'traffic{k}', (random.uniform(-220, 220), 16, 0))
append_clean(F350, 'F350', 'bayTruck', (SX - 9, front - 4.3, 0.08), 0.0)  # nose-in, tailgate wordmark faces the yard
yard_place('generator', 1.0, (SX + 9.9, front - 2.4, 0.1), math.radians(160))
yard_place('pallets', 0.8, (SX + 9.4, front - 6.0, 0.1), math.radians(90))
yard_place('lighttower', 2.6, (SX + 8.0, front - 3.6, 0.1), math.radians(-10))
placeholder_truck('parkB', (Y.x + 3.4, Y.y - 1, 0), math.radians(90), False).hide_render = True

# ------------------------------------------------------------------ camera path (4 phases)
cd = bpy.data.cameras.new('cam'); cd.lens = 40; cd.clip_end = 3000; cd.sensor_width = 36
cd.dof.use_dof = True; cd.dof.aperture_fstop = 4.0
cam = bpy.data.objects.new('cam', cd); S.collection.objects.link(cam); S.camera = cam
tgt = empty('target'); con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
cd.dof.focus_object = tgt
# One continuous move, sampled from a Catmull-Rom spline through these poses and keyed on
# every frame, so the camera never stops mid-shot and never whips. The yaw turn from the road
# to the yard happens while the camera is high and pitched down, where it reads as a drone turn.
#        u      camera              target             lens
POSES = [(0.00, (-34, -5, 1.0),     (-34, 4, 1.7),     30),   # silhouette on the service road
         (0.15, (-18, -6, 1.6),     (-14, 4, 1.9),     30),   # tracking the truck in
         (0.30, (-9, -7, 10),       (-3, 2, 0.6),      30),   # crane up over the truck
         (0.44, (-8, 16, 28),       (16, -10, 0),      30),   # over the road: truck and yard in one frame
         (0.58, (-26, 20, 36),      (10, -28, 0),      32),   # 3/4 aerial of the lit yard (scan starts)
         (0.78, (-18, 30, 34),      (11, -32, 0),      32),   # slow drift while the copper roads draw
         (1.00, (SX, front + 9, 3.0), (SX, front - 6, 2.6), 26)]  # dive to the shop door
def _cr(p0, p1, p2, p3, t0, t1, t2, t3, t):
    # non-uniform Catmull-Rom (Barry-Goldman), C1 in time
    def L(a, b, ta, tb): return [a[i] + (b[i] - a[i]) * ((t - ta) / (tb - ta) if tb != ta else 0) for i in range(len(a))]
    a1 = L(p0, p1, t0, t1); a2 = L(p1, p2, t1, t2); a3 = L(p2, p3, t2, t3)
    b1 = L(a1, a2, t0, t2); b2 = L(a2, a3, t1, t3)
    return L(b1, b2, t1, t2)
def pose_at(u):
    us = [p[0] for p in POSES]
    vals = [list(p[1]) + list(p[2]) + [p[3]] for p in POSES]
    # phantom end points so the curve starts and ends tangent to the first/last segment
    us = [2 * us[0] - us[1]] + us + [2 * us[-1] - us[-2]]
    vals = [[2 * a - b for a, b in zip(vals[0], vals[1])]] + vals + [[2 * a - b for a, b in zip(vals[-1], vals[-2])]]
    i = 1
    while i < len(us) - 3 and u > us[i + 1]: i += 1
    v = _cr(vals[i - 1], vals[i], vals[i + 1], vals[i + 2], us[i - 1], us[i], us[i + 1], us[i + 2], u)
    return v[0:3], v[3:6], v[6]
def shot_ease(t):
    # mostly linear, gentle ease at the very start and end only
    s = t * t * (3 - 2 * t)
    return 0.75 * t + 0.25 * s
lens_mul = 0.8 if PORTRAIT else 1.0
for f in range(1, END + 1):
    u = shot_ease((f - 1) / (END - 1))
    c, t, lens = pose_at(u)
    cam.location = c; cam.keyframe_insert('location', frame=f)
    tgt.location = t; tgt.keyframe_insert('location', frame=f)
    cd.lens = lens * lens_mul; cd.keyframe_insert('lens', frame=f)
for ob in (cam, tgt, cd):
    ad = ob.animation_data
    if ad and ad.action and hasattr(ad.action, 'fcurves'):
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

# copper hub (the shop) and the six system nodes the new roads reach; the site labels these
HUB = Vector((Y.x - 10, Y.y - 10, 10))
# Nodes are placed where they should sit on screen at the frame-316 stop (all six roads drawn),
# then back-projected into the world, so the labels never fall outside the frame.
# Lower-left is kept clear for the headline.
SCREEN_NODES = ([(0.16, 0.24), (0.40, 0.17), (0.75, 0.17), (0.85, 0.40), (0.74, 0.60), (0.42, 0.42)] if not PORTRAIT else
                [(0.22, 0.18), (0.60, 0.14), (0.82, 0.29), (0.78, 0.50), (0.28, 0.37), (0.56, 0.60)])
NODE_H = [16, 19, 18, 15, 13, 17]
def _back_project(sx, sy, h):
    S.frame_set(316); bpy.context.view_layer.update()
    mw = cam.matrix_world; tr, br, bl, tl = cd.view_frame(scene=S)
    top = tl.lerp(tr, sx); bot = bl.lerp(br, sx); p = top.lerp(bot, sy)
    o = mw.translation.copy(); d = (mw @ p) - o
    k = (h - o.z) / d.z if abs(d.z) > 1e-6 else 60.0
    if k <= 0: k = 60.0
    return o + d * k
ENDS = [_back_project(sx, sy, h) for (sx, sy), h in zip(SCREEN_NODES, NODE_H)]
hub = HUB

# ------------------------------------------------------------------ copper wire twin
if PASS == 'wire':
    W.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
    S.view_settings.look = 'None'
    hot = principled('wirehot', (0, 0, 0), 1, 0, COPPER_HI, 5)  # solid emission for the new roads and nodes
    def wire_mat(name, color, strength, px):
        # draw edges with the Wireframe shader node: no extra geometry, so dense scans stay fast
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); wf = nt.nodes.new('ShaderNodeWireframe')
        wf.use_pixel_size = True; wf.inputs['Size'].default_value = px
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
        nt.links.new(wf.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], em.inputs['Strength'])
        em.inputs['Color'].default_value = (*color, 1); nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
        return m
    wire_hot = wire_mat('wire_hot', COPPER_HI, 2.2, 1.1)
    wire_dim = wire_mat('wire_dim', COPPER, 0.9, 0.9)
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT': o.hide_render = True
        if o.type in ('MESH', 'CURVE', 'FONT'):
            if o.name in ('ground',) or o.name.startswith(('berm',)): o.hide_render = True; continue
            far = o.name.startswith(('dash', 'edge', 'highway', 'wire', 'preset', 'modular', 'traffic', 'SEMI', 'semi', 'Object_', 'rib', 'officeribs', 'doorseg', 'shelf', 'bin'))
            m = wire_dim if far else wire_hot
            if o.type == 'MESH':
                o.data.materials.clear(); o.data.materials.append(m)
            else:
                o.data.materials.clear(); o.data.materials.append(hot if o.type == 'CURVE' else m)
    for i, n in enumerate(ENDS):
        cu = bpy.data.curves.new(f'road{i}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.1; cu.bevel_resolution = 4
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1); a, b = sp.bezier_points
        a.co = hub; b.co = n; a.handle_right = hub + Vector((0, 0, 14)); a.handle_left = hub; b.handle_left = n + Vector((0, 0, -10)); b.handle_right = n
        ob = bpy.data.objects.new(f'road{i}', cu); S.collection.objects.link(ob); ob.data.materials.append(hot)
        cu.bevel_factor_end = 0.0; cu.keyframe_insert('bevel_factor_end', frame=T(0.61 + i * 0.018))
        cu.bevel_factor_end = 1.0; cu.keyframe_insert('bevel_factor_end', frame=T(0.70 + i * 0.022))
        bpy.ops.mesh.primitive_ico_sphere_add(radius=1.4, subdivisions=2, location=n); s = bpy.context.active_object; s.data.materials.append(hot)
        wm = s.modifiers.new('w', 'WIREFRAME'); wm.thickness = 0.05

# ------------------------------------------------------------------ render
os.makedirs(OUT, exist_ok=True)
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.dither_intensity = 1.5
frames = list(range(1, END + 1)) if FR == 'all' else ([] if FR == 'none' else [int(f) for f in FR.split(',')])
if NODES_JSON:
    # screen positions (0..1, origin top-left) of the hub and each node, per frame, for the HTML labels
    import json
    from bpy_extras.object_utils import world_to_camera_view
    data = []
    for f in range(1, END + 1):
        S.frame_set(f); row = []
        for p in [HUB] + ENDS:
            v = world_to_camera_view(S, cam, p)
            row.append([round(v.x, 4), round(1 - v.y, 4), 1 if v.z > 0 else 0])
        data.append(row)
    with open(NODES_JSON, 'w') as fh: json.dump({'frames': END, 'nodes': data}, fh, separators=(',', ':'))
    print('NODES', NODES_JSON); frames = [] if FR == 'none' else frames
def shutter_for(f):
    if not SHARP_AT: return 0.5
    d = min(abs(f - s) for s in SHARP_AT)
    return 0.5 * min(1.0, d / RAMP)
for f in frames:
    if MBLUR:
        sh = shutter_for(f)
        S.render.use_motion_blur = sh > 0.01
        S.render.motion_blur_shutter = max(sh, 0.01)
    S.frame_set(f); S.render.filepath = os.path.join(OUT, f'{PASS}_{f:04d}.png'); bpy.ops.render.render(write_still=True); print('RENDERED', S.render.filepath)
