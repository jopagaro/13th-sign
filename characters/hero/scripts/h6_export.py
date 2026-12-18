import bpy,sys
X=sys.argv[sys.argv.index('--')+1]
def sel(names):
    bpy.ops.object.select_all(action='DESELECT')
    for n in names:bpy.data.objects[n].select_set(True)
    bpy.context.view_layer.objects.active=bpy.data.objects[names[0]]
for o in bpy.data.objects:
    if o.type=='MESH':print('PART',o.name,'verts',len(o.data.vertices),'tris',sum(len(p.vertices)-2 for p in o.data.polygons))
sel(['head','eyes','hair','torso']);bpy.ops.wm.obj_export(filepath=X+'/hero-full.obj',export_selected_objects=True,export_materials=True,path_mode='COPY',forward_axis='NEGATIVE_Z',up_axis='Y')
bpy.ops.export_scene.fbx(filepath=X+'/hero-full.fbx',use_selection=True,path_mode='COPY',embed_textures=True)
bpy.ops.export_scene.gltf(filepath=X+'/hero-full.glb',use_selection=True,export_format='GLB')
sel(['head']);bpy.ops.wm.obj_export(filepath=X+'/head-only.obj',export_selected_objects=True,export_materials=True,path_mode='COPY',forward_axis='NEGATIVE_Z',up_axis='Y')
sel(['head','eyes']);bpy.ops.wm.obj_export(filepath=X+'/head-and-eyes-no-hair.obj',export_selected_objects=True,export_materials=True,path_mode='COPY',forward_axis='NEGATIVE_Z',up_axis='Y')
