import bpy, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from common import *
out=sys.argv[sys.argv.index('--')+1]
for nom,mat,hdri in [('tilla',gold,'interior.exr'),('tosh',stone,'interior.exr')]:
    reset(); world(hdri,1.6)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1); s=bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(mat())
    cam_ortho(2.0); bpy.context.scene.render.film_transparent=False
    render(os.path.join(out,'matcap-'+nom+'.png'),256)
