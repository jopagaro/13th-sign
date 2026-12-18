"""Poses the rigged hero in the 911's driving seat (limbs solved to the wheel and pedals) and writes his meshes in car space.
blender hero.blend --python g1_bake.py -- <out.npy> [preview.png]"""
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];rig=bpy.data.objects['rig'];pb=rig.pose.bones;sc=bpy.context.scene
SEAT=Vector((-.338,-.10,.495));SC=1.0;HIP0=Vector((1.25,.005,.60))
rig.animation_data_clear()
for o in bpy.data.objects:
    if o.type=='MESH' and o.data.shape_keys:
        o.data.shape_keys.animation_data_clear()
        for k in o.data.shape_keys.key_blocks:k.value=0
for b in pb:b.matrix_basis=Matrix()
rig.matrix_world=Matrix.Translation(SEAT)@Matrix.Rotation(math.pi,4,'Z')@Matrix.Scale(SC,4)@Matrix.Translation(-HIP0);bpy.context.view_layer.update()
def rot(nm,axis,deg):
    b=pb[nm];M=b.matrix.copy();l=M.to_translation();b.matrix=Matrix.Translation(l)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-l)@M;bpy.context.view_layer.update()
rot('pelvis','X',-15);rot('spine','X',3);rot('neck','X',7);rot('head','X',5)
def ik(bone,pos):
    e=bpy.data.objects.new('ik_'+bone,None);sc.collection.objects.link(e);e.location=pos;c=pb[bone].constraints.new('IK');c.target=e;c.chain_count=2;c.iterations=200
for sg,n in ((1,'R'),(-1,'L')):          # the hero's left is the car's -x after the half turn
    rot('thigh'+n,'X',-62);rot('thigh'+n,'Y',-sg*6);rot('shin'+n,'X',55);rot('uparm'+n,'Y',-sg*24);rot('uparm'+n,'X',-45);rot('forearm'+n,'X',-25)
    ik('forearm'+n,(SEAT.x+sg*.165,.255,.865));ik('shin'+n,(SEAT.x+sg*.105,.46,.335))
bpy.context.view_layer.update()
for n in 'RL':rot('foot'+n,'X',-25)
dg=bpy.context.evaluated_depsgraph_get();out={}
for o in bpy.data.objects:
    if o.type!='MESH' or o.name=='mouth_parts':continue
    ev=o.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();me.calc_normals_split();M=np.array(ev.matrix_world);n=len(me.loop_triangles)
    co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);lv=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',lv)
    ln=np.empty(len(me.loops)*3,np.float32);me.loops.foreach_get('normal',ln);ln=ln.reshape(-1,3);tl=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('loops',tl)
    uv=np.zeros((len(me.loops),2),np.float32)
    if me.uv_layers.active:t=np.empty(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',t);uv=t.reshape(-1,2)
    P=co[lv[tl]]@M[:3,:3].T+M[:3,3];N=ln[tl]@np.linalg.inv(M[:3,:3]);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    out[o.name]=dict(P=P.astype(np.float32),N=N.astype(np.float32),UV=uv[tl]);ev.to_mesh_clear()
hb=pb['head'];out['_neck']=np.array(rig.matrix_world@hb.head);out['_headtop']=np.array(rig.matrix_world@hb.tail)
np.save(a[0],out,allow_pickle=True);print('BAKED',{k:len(v['P'])//3 for k,v in out.items() if isinstance(v,dict)},'neck',out['_neck'].round(3),'top',out['_headtop'].round(3))
if len(a)>1:
    cam=bpy.data.objects['cam'];sun=bpy.data.objects['sun'];C=Vector((SEAT.x,.1,.75));cam.data.ortho_scale=1.5;sc.render.resolution_x=sc.render.resolution_y=800
    for nm,d in (('s',Vector((1,0,0))),('q',Vector((.6,.7,.3)))):
        p=C+d.normalized()*4;cam.location=p;cam.rotation_euler=(C-p).to_track_quat('-Z','Y').to_euler();sun.rotation_euler=(-(d+Vector((0,.3,.6)))).to_track_quat('-Z','Y').to_euler();sc.render.filepath=a[1]+nm+'.png';bpy.ops.render.render(write_still=True)
