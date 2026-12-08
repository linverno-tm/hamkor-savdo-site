import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(__file__)); from common import *
from mathutils import Vector
d,out,which=sys.argv[sys.argv.index('--')+1:][:3]
N=36
def bbox(objs):
    mn=Vector((1e9,)*3); mx=Vector((-1e9,)*3)
    for p in objs:
        for c in p.bound_box:
            w=p.matrix_world@Vector(c); mn=Vector(map(min,mn,w)); mx=Vector(map(max,mx,w))
    return mn,mx
def pivot_all(objs):
    e=bpy.data.objects.new('pivot',None); bpy.context.scene.collection.objects.link(e)
    for p in objs:
        if p.parent is None: p.parent=e
    return e
def cam(loc,target,lens=50):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_end=100
    co=bpy.data.objects.new('cam',c); bpy.context.scene.collection.objects.link(co); co.location=loc
    t=co.constraints.new('TRACK_TO'); e=bpy.data.objects.new('tg',None); bpy.context.scene.collection.objects.link(e); e.location=target
    t.target=e; t.track_axis='TRACK_NEGATIVE_Z'; t.up_axis='UP_Y'; bpy.context.scene.camera=co
if which in ('uzuk','zanjir'):
    reset(); world('interior.exr',1.5); bpy.context.scene.cycles.samples=64
    bpy.ops.import_scene.gltf(filepath=f'{d}/{which}-m.glb')
    ms=[o for o in bpy.data.objects if o.type=='MESH']
    g=gold(); t=stone()
    if which=='uzuk':
        o=ms[0]; bpy.context.view_layer.objects.active=o; o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
        ms=[o for o in bpy.data.objects if o.type=='MESH']
        for p in ms:
            mn,mx=bbox([p]); c=(mn+mx)/2
            p.data.materials.clear(); p.data.materials.append(t if (c.z>0.7 and abs(c.x)<0.1 and abs(c.y)<0.12) else g)
    else:
        for p in ms: p.data.materials.clear(); p.data.materials.append(g)
    mn,mx=bbox(ms); ctr=(mn+mx)/2; size=max(mx-mn)
    piv=pivot_all(ms); piv.location=(0,0,0)
    for p in ms: p.location-= ctr if p.parent==piv and False else Vector((0,0,0))
    piv.location=-ctr
    root=bpy.data.objects.new('root',None); bpy.context.scene.collection.objects.link(root); piv.parent=root
    if which=='zanjir':
        # zanjir: tik osilgan holda, oldidan
        pass
    dist=size*2.6
    cam((dist*0.94,0,dist*0.34) if which=='uzuk' else (0,-dist,dist*0.15),(0,0,0),60)
    os.makedirs(f'{out}/{which}',exist_ok=True)
    for i in range(N):
        root.rotation_euler=(0,0,2*math.pi*i/N)
        render(f'{out}/{which}/{i:02d}.png',520)
else:
    reset(); world('interior.exr',1.3); bpy.context.scene.cycles.samples=48
    bpy.ops.import_scene.gltf(filepath=f'{d}/kir-mashina-m.glb')
    ms=[o for o in bpy.data.objects if o.type=='MESH']
    door=[o for o in ms if o.name in ('Object_8','Object_9')]
    mn,mx=bbox(door)
    hinge=bpy.data.objects.new('hinge',None); bpy.context.scene.collection.objects.link(hinge)
    hinge.location=(mx.x-10, mn.y+8, (mn.z+mx.z)/2)
    for o in door:
        mw=o.matrix_world.copy(); o.parent=hinge; o.matrix_world=mw
    amn,amx=bbox(ms); ctr=(amn+amx)/2; size=max(amx-amn)
    cam((ctr.x+size*1.75, ctr.y+size*0.95, ctr.z+size*0.35),(ctr.x+60,ctr.y-40,ctr.z-20),50)
    bpy.context.scene.camera.data.clip_end=20000
    os.makedirs(f'{out}/kir',exist_ok=True)
    for i in range(N):
        a=i/(N-1); e=a*a*(3-2*a)
        hinge.rotation_euler=(0,0,-math.radians(105)*e)
        render(f'{out}/kir/{i:02d}.png',960,720)
