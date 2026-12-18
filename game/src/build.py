import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for src in ['core','car','moto','heads','actors','phone']:exec(compile(open(src+'.py').read(),src+'.py','exec'))
for j in range(58,182):perform(j/8,0,0)
for obj in list(sc.objects):
 if obj.type=='FONT':
  pass
  obj.data.resolution_u=3;obj.data.bevel_depth=0;obj.data.extrude=0;dep=bpy.context.evaluated_depsgraph_get()
  m=bpy.data.meshes.new_from_object(obj.evaluated_get(dep))
  a=bpy.data.objects.new(obj.name+' outline',m)
  obj.users_collection[0].objects.link(a);a.parent=obj.parent;a.matrix_basis=obj.matrix_basis
  bpy.data.objects.remove(obj,do_unlink=True)
exec(open('export.py').read())
