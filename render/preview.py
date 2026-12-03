"""Quick studio previews of an imported model from several angles.
blender -b -P render/preview.py -- <model.gltf> <out_prefix>
"""
import bpy, sys, math, os
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'BLENDER_EEVEE'; S.render.resolution_x, S.render.resolution_y = 900, 560
S.view_settings.view_transform = 'AgX'
if src.endswith('.blend'):
    bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; S.render.engine = 'BLENDER_EEVEE'; S.render.resolution_x, S.render.resolution_y = 900, 560; S.view_settings.view_transform = 'AgX'
else:
    bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.data.objects if o.type in ('MESH','FONT')]
bpy.context.view_layer.update()
pts = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]
mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
c = (mn + mx) / 2; r = (mx - mn).length * 0.75
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.2
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3; so = bpy.data.objects.new('s', sun); so.rotation_euler = (math.radians(50), 0, math.radians(30)); S.collection.objects.link(so)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam
t = bpy.data.objects.new('t', None); t.location = c; S.collection.objects.link(t)
k = cam.constraints.new('TRACK_TO'); k.target = t; k.track_axis = 'TRACK_NEGATIVE_Z'; k.up_axis = 'UP_Y'
views = {'px': Vector((1, 0, .25)), 'nx': Vector((-1, 0, .25)), 'py': Vector((0, 1, .25)), 'ny': Vector((0, -1, .25)), 'top': Vector((0.001, 0, 1)), 'q': Vector((1, -1, .6))}
for n, d in views.items():
    cam.location = c + d.normalized() * r * 1.6
    S.render.filepath = f'{out}_{n}.png'; bpy.ops.render.render(write_still=True)
print('BBOX', [round(v, 2) for v in mn], [round(v, 2) for v in mx])
