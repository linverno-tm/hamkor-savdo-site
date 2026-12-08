import bpy, sys, os, math
from mathutils import Vector
d,out=sys.argv[sys.argv.index('--')+1:][:2]
os.makedirs(out,exist_ok=True)
# Blender o'qlarida (Z — tepa). Maqsad: haqiqiy o'lcham, metr. None — model o'zi metrda.
SCALE={'divan':None,'kreslo':None,'muzlatgich':None,'kir-mashina':0.001,'mikroto-lqin':0.01,'televizor':1.23/13.0,'konditsioner':0.80/2.051}
for id_,k in SCALE.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'{d}/{id_}-m.glb')
    root=bpy.data.objects.new('root',None); bpy.context.scene.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    if k: root.scale=(k,k,k)
    bpy.context.view_layer.update()
    ms=[o for o in bpy.data.objects if o.type=='MESH']
    mn=Vector((1e9,)*3); mx=Vector((-1e9,)*3)
    for o in ms:
        for c in o.bound_box:
            w=o.matrix_world@Vector(c); mn=Vector(map(min,mn,w)); mx=Vector(map(max,mx,w))
    # Pastki markaz — (0,0,0): AR'da polga (yoki devorga) to'g'ri qo'yiladi.
    root.location=(-(mn.x+mx.x)/2, -(mn.y+mx.y)/2, -mn.z)
    bpy.context.view_layer.update()
    dim=mx-mn
    print('## %s  eni=%.2f chuqurligi=%.2f bo\'yi=%.2f m' % (id_, dim.x, dim.y, dim.z))
    bpy.ops.export_scene.gltf(filepath=f'{out}/{id_}.glb', export_format='GLB', export_image_format='JPEG', export_jpeg_quality=80, export_draco_mesh_compression_enable=False, export_apply=True)
    try:
        bpy.ops.wm.usd_export(filepath=f'{out}/{id_}.usdz', export_materials=True, generate_preview_surface=True, convert_orientation=True, export_global_forward_selection='NEGATIVE_Z', export_global_up_selection='Y', usdz_downscale_size='1024', triangulate_meshes=True)
        print('## usdz ok', id_)
    except Exception as e:
        print('## usdz XATO', id_, e)
