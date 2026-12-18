import bpy,sys,os
X=sys.argv[sys.argv.index('--')+1]
for im in bpy.data.images:
    if im.filepath and im.source=='FILE':im.filepath=X+'/tex/'+os.path.basename(im.filepath);im.reload()
bpy.ops.file.pack_all()
for im in bpy.data.images:
    if im.filepath:im.filepath='//tex/'+os.path.basename(im.filepath)
    for pf in im.packed_files:pf.filepath='//tex/'+os.path.basename(pf.filepath)
bpy.context.scene.render.filepath='//'
bpy.ops.wm.save_as_mainfile(filepath=X+'/hero.blend',relative_remap=False)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=X+'/hero.glb',use_selection=True,export_format='GLB',export_apply=True)
print('TRIS',sum(len(p.vertices)-2 for o in bpy.data.objects if o.type=='MESH' for p in o.data.polygons))
