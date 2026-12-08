import bpy, math, os
HDRI_DIR=[os.path.join(os.path.dirname(bpy.app.binary_path),d,'datafiles','studiolights','world') for d in os.listdir(os.path.dirname(bpy.app.binary_path)) if os.path.isdir(os.path.join(os.path.dirname(bpy.app.binary_path),d,'datafiles'))][0]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.samples=96; sc.cycles.use_denoising=True
    sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0.35
    return sc
def world(name='interior.exr', strength=1.2, rot=0.0):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    nt=w.node_tree; nt.nodes.clear()
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2]=rot
    env=nt.nodes.new('ShaderNodeTexEnvironment'); env.image=bpy.data.images.load(os.path.join(HDRI_DIR,name))
    bg=nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value=strength
    out=nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],env.inputs['Vector'])
    nt.links.new(env.outputs['Color'],bg.inputs['Color']); nt.links.new(bg.outputs['Background'],out.inputs['Surface'])
def gold(name='Oltin'):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(1.0,0.70,0.28,1); b.inputs['Metallic'].default_value=1.0; b.inputs['Roughness'].default_value=0.2
    return m
def stone(name='Tosh'):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(1,1,1,1); b.inputs['Roughness'].default_value=0.0
    b.inputs['Transmission Weight'].default_value=1.0; b.inputs['IOR'].default_value=2.42
    try: b.inputs['Thin Film Thickness'].default_value=0
    except: pass
    return m
def cam_ortho(scale, loc=(0,-5,0), rot=(math.pi/2,0,0)):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale
    o=bpy.data.objects.new('cam',c); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    bpy.context.scene.camera=o; return o
def render(path, w, h=None):
    sc=bpy.context.scene; sc.render.resolution_x=w; sc.render.resolution_y=h or w; sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=path; bpy.ops.render.render(write_still=True)
