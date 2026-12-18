"""Adds the mouth/blink shape keys, teeth and tongue to the rigged hero, renders each shape and a short talking clip."""
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
D=sys.argv[sys.argv.index('--')+1];m=np.load(D+'/mouth.npz');CX=1.25;sc=bpy.context.scene
head=bpy.data.objects['head'];rig=bpy.data.objects['rig'];assert len(head.data.vertices)==len(m['open'])
for im in bpy.data.images:
    if im.name.startswith('face'):im.filepath=D+'/face.png';im.reload()
base=np.array([v.co[:] for v in head.data.vertices]);head.shape_key_add(name='Basis')
for nm in ('open','O','EE','blink'):
    k=head.shape_key_add(name=nm);k.data.foreach_set('co',(base+m[nm]).astype(np.float32).ravel())
# teeth and tongue
HY,HZ=-.012,1.335
def jaw(p,deg):
    a=math.radians(deg);q=np.array(p,float);yy=q[:,1]-HY;zz=q[:,2]-HZ;q[:,1]=HY+yy*math.cos(a)-zz*math.sin(a);q[:,2]=HZ+yy*math.sin(a)+zz*math.cos(a);return q
vs=[];fs=[];low=[];mats=[]
def arc(R,yf,z0,z1,isl):
    b=len(vs);N=14
    for i in range(N+1):
        a=math.radians(-62+124*i/N)
        for zz,rr in ((z0,R),(z1,R)):vs.append((CX+R*math.sin(a),yf+R*.95*(1-math.cos(a)),zz));low.append(isl)
        if i:c=b+2*i;fs.append((c-2,c,c+1,c-1));mats.append(0)
arc(.0205,-.0865,1.2765,1.290,0);arc(.019,-.0850,1.2680,1.2795,1)
b=len(vs);NU,NV=10,6
for i in range(NU+1):
    for j in range(NV+1):
        u=math.pi*i/NU;t=2*math.pi*j/NV;vs.append((CX+.013*math.sin(u)*math.cos(t),-.064-.022*math.cos(u),1.2685+.0045*math.sin(u)*math.sin(t)));low.append(1)
for i in range(NU):
    for j in range(NV):a=b+i*(NV+1)+j;fs.append((a,a+1,a+NV+2,a+NV+1));mats.append(1)
me=bpy.data.meshes.new('mouth_parts');me.from_pydata(vs,[],fs);me.update();mp=bpy.data.objects.new('mouth_parts',me);bpy.context.collection.objects.link(mp)
for col,nm,ro in (((.80,.78,.72),'teeth',.3),((.55,.2,.2),'tongue',.5)):
    mt=bpy.data.materials.new(nm);mt.use_nodes=True;bs=mt.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=col+(1,);bs.inputs['Roughness'].default_value=ro;mt.use_backface_culling=False;me.materials.append(mt)
for p,mi in zip(me.polygons,mats):p.material_index=mi;p.use_smooth=True
P=np.array(vs);lw=np.array(low,float)[:,None];mp.shape_key_add(name='Basis')
for nm,fr in (('open',1),('O',.55),('EE',.22),('blink',0)):
    k=mp.shape_key_add(name=nm);k.data.foreach_set('co',(P+(jaw(P,11*fr)-P)*lw).astype(np.float32).ravel())
g=mp.vertex_groups.new(name='head');g.add(list(range(len(vs))),1,'REPLACE');mo=mp.modifiers.new('rig','ARMATURE');mo.object=rig;mp.parent=rig
def setk(vals,f=None):
    for o in (head,mp):
        for nm in ('open','O','EE','blink'):
            kb=o.data.shape_keys.key_blocks[nm];kb.value=vals.get(nm,0)
            if f is not None:kb.keyframe_insert('value',frame=f)
pb=rig.pose.bones;sc.frame_set(2)
for b in pb:
    for f in (200,290):b.keyframe_insert('rotation_quaternion',frame=f);b.keyframe_insert('location',frame=f)
cam=bpy.data.objects['cam'];sun=bpy.data.objects['sun']
def shot(path,az,C,scale,res):
    cam.data.ortho_scale=scale;sc.render.resolution_x=sc.render.resolution_y=res;A=math.radians(az);p=C+Vector((math.sin(A),-math.cos(A),0))*4;cam.location=p;cam.rotation_euler=(C-p).to_track_quat('-Z','Y').to_euler();l=Vector((math.sin(A-.6),-math.cos(A-.6),.55));sun.rotation_euler=(-l).to_track_quat('-Z','Y').to_euler();sc.render.filepath=path;bpy.ops.render.render(write_still=True)
sc.frame_set(200);C=Vector((CX,0,1.315))
for nm,vals in (('rest',{}),('open',{'open':1}),('O',{'O':1}),('EE',{'EE':1}),('blink',{'blink':1})):
    setk(vals);shot('%s/m-%s-f.png'%(D,nm),0,C,.2,700);shot('%s/m-%s-q.png'%(D,nm),35,C,.2,700)
# talking clip: frames 200-271
seq=[(200,{}),(206,{'open':.7}),(211,{'EE':.8}),(216,{'O':.9}),(221,{'open':.3}),(226,{}),(232,{'EE':.6,'open':.2}),(237,{'open':.9}),(242,{'O':.7}),(247,{'EE':.5}),(252,{}),(258,{'open':.6}),(263,{'O':.5}),(268,{}),(271,{})]
bl=[(230,0),(233,1),(236,0),(264,0),(267,1),(270,0)]
for f,vals in seq:
    setk(vals)
    for o in (head,mp):
        for nm in ('open','O','EE'):o.data.shape_keys.key_blocks[nm].keyframe_insert('value',frame=f)
for f,val in bl:
    for o in (head,mp):kb=o.data.shape_keys.key_blocks['blink'];kb.value=val;kb.keyframe_insert('value',frame=f)
sc.eevee.taa_render_samples=12
for f in range(200,272):
    sc.frame_set(f);shot('%s/talk/q%03d.png'%(D,f-200),28,Vector((CX,0,1.29)),.3,560)
sc.frame_set(1);sc.render.filepath='//';bpy.ops.wm.save_as_mainfile(filepath=D+'/hero-talking.blend')
