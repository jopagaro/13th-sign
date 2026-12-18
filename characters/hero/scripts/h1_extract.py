"""Isolate the chosen bust (basemesh6 + hair6 = m07-9) from the Vincent Freelance collection (CC-BY) and report its parts."""
import bpy,sys,bmesh,numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];f,out=a[0],a[1]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=f)
keep={'basemesh6','hair6'}
for o in list(bpy.data.objects):
    if o.name not in keep:bpy.data.objects.remove(o,do_unlink=True)
for o in bpy.data.objects:
    bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
b=bpy.data.objects['basemesh6'];h=bpy.data.objects['hair6']
print('mats',[m.name if m else None for m in b.data.materials],'uv',[u.name for u in b.data.uv_layers],'hair uv',[u.name for u in h.data.uv_layers])
bm=bmesh.new();bm.from_mesh(b.data);bm.verts.ensure_lookup_table();seen=set();isl=[]
for v in bm.verts:
    if v.index in seen:continue
    st=[v];seen.add(v.index);ix=[]
    while st:
        x=st.pop();ix.append(x.index)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y.index not in seen:seen.add(y.index);st.append(y)
    isl.append(ix)
co=np.array([v.co[:] for v in bm.verts])
for ix in sorted(isl,key=len,reverse=True)[:14]:
    p=co[ix];fm=set()
    for i in ix[:50]:
        for fc in bm.verts[i].link_faces:fm.add(fc.material_index)
    print('island n=%6d lo %s hi %s mats %s'%(len(ix),np.round(p.min(0),3),np.round(p.max(0),3),fm))
print('islands',len(isl))
# hair uv stats
uv=h.data.uv_layers[0].data;U=np.array([d.uv[:] for d in uv]);print('hair uv range',U.min(0),U.max(0));hc=np.array([v.co[:] for v in h.data.vertices]);print('hair lo',hc.min(0),'hi',hc.max(0),'polys',len(h.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=out+'/bust-src.blend')
