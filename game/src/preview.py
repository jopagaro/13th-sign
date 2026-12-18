import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open('build.py').read())
sc.render.resolution_percentage=100
for f in (378,170,271,414):
 sc.frame_set(f)
 sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=97
 sc.render.filepath=str(ROOT.parent/'shots'/('blender%d.jpg'%f))
 bpy.ops.render.render(write_still=True)
