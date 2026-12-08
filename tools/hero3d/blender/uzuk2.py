import bpy, sys
from mathutils import Vector
d,out=sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=d+'/uzuk-m.glb')
o=[o for o in bpy.data.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
g=bpy.data.materials.new('oltin'); t=bpy.data.materials.new('tosh')
for m,c in ((g,(1,.7,.28,1)),(t,(1,1,1,1))):
    m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=c
ms=[p for p in bpy.data.objects if p.type=='MESH']
for p in ms:
    ws=[p.matrix_world@Vector(c) for c in p.bound_box]; mn=Vector(map(min,*ws)); mx=Vector(map(max,*ws)); c=(mn+mx)/2
    p.data.materials.clear(); p.data.materials.append(t if (c.z>0.7 and abs(c.x)<0.1 and abs(c.y)<0.12) else g)
bpy.ops.object.select_all(action='DESELECT')
for p in ms: p.select_set(True)
bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_materials='EXPORT', export_image_format='NONE')
