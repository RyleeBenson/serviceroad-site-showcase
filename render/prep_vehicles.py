"""Clean and brand the downloaded trucks, saving ready-to-append .blend files.

  blender -b -P render/prep_vehicles.py

Outputs render/assets/clean/f350.blend and render/assets/clean/semi.blend.
- F350: removes Ford ovals and F-350 nameplates, adds Service Road door marks, copper beacon bar.
- Semi (photogrammetry): aligns to +X, puts wheels on z=0, deletes the scanned ground patch,
  and covers the original fleet livery with clean panels carrying the Service Road wordmark.
Credits (CC BY 4.0): "F350 Superduty Highpoly" by Luquita; "18 Wheeler Truck / Tractor Trailer
Photogrammetry" by Air Digital, both via Sketchfab.
"""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, 'assets'); OUT = os.path.join(A, 'clean'); os.makedirs(OUT, exist_ok=True)
COPPER = (0.722, 0.455, 0.247)

def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m

def wordmark(name, text, size, loc, rot, m, parent, extrude=0.002, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = text; cu.size = size; cu.extrude = extrude
    cu.align_x = align; cu.align_y = 'CENTER'
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(m); o.parent = parent
    return o

def mark(name, size, loc, rot, m, parent):
    """Service Road mark: two converging strokes (a road in perspective), built as thin boxes."""
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    root.location = loc; root.rotation_euler = rot; root.parent = parent
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.active_object
        b.scale = (size * 0.12, size, 0.004); b.rotation_euler = (0, 0, s * math.radians(-17))
        b.location = (s * size * 0.17, 0, 0); b.data.materials.append(m); b.parent = root
    return root

def save(path):
    for o in list(bpy.context.scene.objects):
        o.select_set(False)
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)
    print('SAVED', path)

# ------------------------------------------------------------------ F350
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'vehicle', 'f350', 'scene.gltf'))
bpy.context.view_layer.update()
removed = []
for o in list(bpy.data.objects):
    if o.type != 'MESH': continue
    ms = [s.material.name for s in o.material_slots if s.material]
    d = o.dimensions
    if 'blue' in ms or ('chrome' in ms and max(d) < 0.25):
        removed.append(o.name); bpy.data.objects.remove(o, do_unlink=True)
print('F350 badges removed:', removed)
root = bpy.data.objects.new('F350', None); bpy.context.scene.collection.objects.link(root)
for o in bpy.data.objects:
    if o is not root and o.parent is None: o.parent = root
# brand: door marks + wordmark on both sides, tailgate wordmark
ink = mat('sr_ink', (0.04, 0.04, 0.045), 0.4)
cop = mat('sr_copper', COPPER, 0.3, 1.0)
bpy.context.view_layer.update()
def side_x(y, z):
    best = 0
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.material_slots or o.material_slots[0].material is None or o.material_slots[0].material.name != 'carpaint': continue
        for v in o.data.vertices:
            w = o.matrix_world @ v.co
            if abs(w.y - y) < 0.12 and abs(w.z - z) < 0.12: best = max(best, abs(w.x))
    return best
dy, dz = -0.8, 1.12
xs = side_x(dy, dz) or 1.0
print('F350 door surface x', round(xs, 3))
for s in (-1, 1):
    rot = (math.radians(90), 0, math.radians(90 if s > 0 else -90))
    wordmark(f'door_word{s}', 'SERVICE ROAD', 0.085, (s * (xs + 0.016), dy, dz), rot, ink, root)
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.active_object; b.name = f'door_rule{s}'
    b.scale = (0.003, 0.5, 0.012); b.location = (s * (xs + 0.016), dy, dz - 0.08); b.data.materials.append(cop); b.parent = root
wordmark('tailgate_word', 'SERVICE ROAD', 0.12, (0, 3.135, 1.05), (math.radians(90), 0, 0), ink, root)
save(os.path.join(OUT, 'f350.blend'))

# ------------------------------------------------------------------ Semi (photogrammetry)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'semi', 'scene.gltf'))
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1: bpy.ops.object.join()
semi = bpy.context.active_object; semi.name = 'SEMI_scan'
clean_tex = os.path.join(A, 'semi', 'textures', 'tract_baseColor_clean.jpg')
if os.path.exists(clean_tex):
    new_img = bpy.data.images.load(clean_tex); new_img.pack()
    for m in bpy.data.materials:
        if m.node_tree:
            for nd in m.node_tree.nodes:
                if nd.type == 'TEX_IMAGE' and nd.image and 'tract' in nd.image.name and nd.image is not new_img:
                    nd.image = new_img
    print('SEMI texture swapped to clean version')
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o is not semi: bpy.data.objects.remove(o, do_unlink=True)

me = semi.data; vs = [v.co.copy() for v in me.vertices]
# ground plane = the scanned patch: find dominant plane by fitting the lowest 15% of points
zs = sorted(v.z for v in vs); z0 = zs[int(len(zs) * 0.02)]
# heading: principal axis of XY spread
n = len(vs); cx = sum(v.x for v in vs) / n; cy = sum(v.y for v in vs) / n
sxx = sum((v.x - cx) ** 2 for v in vs) / n; syy = sum((v.y - cy) ** 2 for v in vs) / n; sxy = sum((v.x - cx) * (v.y - cy) for v in vs) / n
ang = 0.5 * math.atan2(2 * sxy, sxx - syy)
M = Matrix.Rotation(-ang, 4, 'Z') @ Matrix.Translation((-cx, -cy, -z0))
me.transform(M); me.update()
# delete the ground patch: faces lying flat and low
bm = bmesh.new(); bm.from_mesh(me)
body = [v.co for v in bm.verts if v.co.z > 1.0]
bx0, bx1 = min(c.x for c in body), max(c.x for c in body)
by = sorted(abs(c.y) for c in body)[int(len(body) * 0.995)]
def is_ground(f):
    c = f.calc_center_median(); zmax = max(v.co.z for v in f.verts)
    if zmax < 0.06: return True                       # flat patch under the truck
    if zmax < 0.9 and (abs(c.y) > by + 0.05 or c.x < bx0 - 0.1 or c.x > bx1 + 0.1): return True  # patch around it
    return False
low = [f for f in bm.faces if is_ground(f)]
bmesh.ops.delete(bm, geom=low, context='FACES')
loose = [v for v in bm.verts if not v.link_faces]
bmesh.ops.delete(bm, geom=loose, context='VERTS')
bm.to_mesh(me); bm.free(); me.update()
xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zz = [v.co.z for v in me.vertices]
L = max(xs) - min(xs)
print('SEMI length %.2f width %.2f height %.2f' % (L, max(ys) - min(ys), max(zz) - min(zz)))
# real tractor-trailers are ~21-23 m long; rescale if the scan isn't metric
scale = 1.0  # scan is metric (≈4.1 m tall)
me.transform(Matrix.Scale(scale, 4)); me.update()
xs = [v.co.x for v in me.vertices]; minx, maxx = min(xs), max(xs)
# which end is the cab? the cab end is lower on average near its tip than the trailer box top
def mean_z(sel): return sum(sel) / max(len(sel), 1)
endA = mean_z([v.co.z for v in me.vertices if v.co.x > maxx - 3]); endB = mean_z([v.co.z for v in me.vertices if v.co.x < minx + 3])
if endA > endB:  # put the cab at +X
    me.transform(Matrix.Rotation(math.pi, 4, 'Z')); me.update()
xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zz = [v.co.z for v in me.vertices]
minx, maxx, miny, maxy, maxz = min(xs), max(xs), min(ys), max(ys), max(zz)
me.transform(Matrix.Translation((-(minx + maxx) / 2, -(miny + maxy) / 2, -min(zz)))); me.update()
xs = [v.co.x for v in me.vertices]; minx, maxx = min(xs), max(xs)
root = bpy.data.objects.new('SEMI', None); bpy.context.scene.collection.objects.link(root); semi.parent = root

# cover the original livery, measured from the scan itself
V = [v.co.copy() for v in me.vertices]
xs = [v.x for v in V]; minx, maxx = min(xs), max(xs)
def pct(vals, q):
    vals = sorted(vals); return vals[min(len(vals) - 1, int(len(vals) * q))] if vals else 0
# trailer box: find it from the height profile along X (the cab is lower than the box)
bins = {}
for v in V:
    k = int((v.x - minx) / 0.25); bins[k] = max(bins.get(k, 0), v.z)
top = max(bins.values()); keys = sorted(bins)
box_keys = [k for k in keys if bins[k] > top - 0.18]
tr_min = minx + box_keys[0] * 0.25; tr_max = minx + (box_keys[-1] + 1) * 0.25
box_y = pct([abs(v.y) for v in V if tr_min + 1 < v.x < tr_max - 1 and 1.8 < v.z < top - 0.3], 0.9)
box_bot = pct([v.z for v in V if tr_min + 1 < v.x < tr_max - 1 and abs(v.y) > box_y - 0.1 and v.z > 0.9], 0.04)
box_top = top
print('SEMI trailer x %.2f..%.2f halfwidth %.2f z %.2f..%.2f' % (tr_min, tr_max, box_y, box_bot, box_top))
skin = mat('trailer_skin', (0.70, 0.72, 0.74), 0.55, 0.05)
ink = mat('sr_ink', (0.05, 0.05, 0.055), 0.4)
cop = mat('sr_copper', COPPER, 0.3, 1.0)
skirt = mat('skirt', (0.55, 0.55, 0.56), 0.4, 0.6)
tr_min = minx + 0.02; L = tr_max - tr_min; cx = (tr_min + tr_max) / 2; H = box_top - box_bot; cz = (box_top + box_bot) / 2
for s in (-1, 1):
    y = s * (box_y + 0.07)
    bpy.ops.mesh.primitive_cube_add(size=1); p = bpy.context.active_object; p.name = f'panel{s}'
    p.scale = (L - 0.05, 0.02, H - 0.1); p.location = (cx, y, cz); p.data.materials.append(skin); p.parent = root
    rot = (math.radians(90), 0, 0 if s < 0 else math.pi)
    yo = s * (box_y + 0.079)
    wordmark(f'trailer_word{s}', 'SERVICE ROAD', H * 0.2, (cx, yo, cz + H * 0.06), rot, ink, root)
    wordmark(f'trailer_sub{s}', 'BUSINESS SOLUTIONS', H * 0.065, (cx, yo, cz - H * 0.13), rot, ink, root)
    bpy.ops.mesh.primitive_cube_add(size=1); r_ = bpy.context.active_object; r_.name = f'trailer_rule{s}'
    r_.scale = (L * 0.36, 0.004, H * 0.012); r_.location = (cx, yo, cz - H * 0.05); r_.data.materials.append(cop); r_.parent = root
    # side skirt between the axle groups carries a web address: cover it
    sk_y = pct([abs(v.y) for v in V if tr_min + 5 < v.x < tr_max - 4 and 0.4 < v.z < box_bot - 0.1], 0.95)
    bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.active_object; k.name = f'skirt{s}'
    k.scale = (L * 0.42, 0.01, max(0.3, box_bot - 0.55)); k.location = (cx + L * 0.05, s * (sk_y + 0.015), (box_bot + 0.45) / 2 + 0.05); k.data.materials.append(skirt); k.parent = root
save(os.path.join(OUT, 'semi.blend'))
