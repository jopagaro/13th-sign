import bpy,sys,math,numpy as np
from mathutils import Vector
D=sys.argv[sys.argv.index('--')+1];d=np.load(D+'/hero.npz');V=d['V'];T=d['T'];U=d['U']
bpy.ops.wm.read_factory_settings(use_empty=True)
def mk(name,v,T,uv):
    used=np.unique(T);re=-np.ones(len(v),int);re[used]=np.arange(len(used));me=bpy.data.meshes.new(name);me.from_pydata([tuple(p) for p in v[used]],[],[tuple(int(re[i]) for i in t) for t in T]);me.update()
    l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1));
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def mat(o,img,alpha=False,rough=.7,spec=.15,flat=None):
    m=bpy.data.materials.new(o.name);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=rough;bs.inputs['Specular'].default_value=spec
    if flat:bs.inputs['Base Color'].default_value=flat+(1,)
    else:
        tx=nt.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(D+'/'+img);nt.links.new(tx.outputs[0],bs.inputs['Base Color'])
        if alpha:nt.links.new(tx.outputs[1],bs.inputs['Alpha']);m.blend_method='CLIP';m.alpha_threshold=.5;m.shadow_method='CLIP';m.use_backface_culling=False
    o.data.materials.append(m)
hd=d['head'];bd=d['body']&~hd;ey=d['eyes'];cards=~d['body']&~ey
Uh=U[hd].copy();Uh[...,0]-=1
head=mk('head',V,T[hd],Uh);mat(head,'face.png');torso=mk('torso',V,T[bd],U[bd]);mat(torso,'skin.png')
eyes=mk('eyes',V,T[ey],d['EU']);mat(eyes,'eye.png',rough=.25,spec=.5)

hv=d['hv'];hT=d['hT'];hair=mk('hair',hv,hT,d['hUV'][hT]);mat(hair,'hair.png',alpha=True,rough=.6,spec=.12)
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE';sc.view_settings.view_transform='Standard';sc.eevee.taa_render_samples=32;sc.eevee.use_gtao=True;sc.eevee.gtao_distance=.02;sc.eevee.use_soft_shadows=True
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.43,.46,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.5
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=1.9;sun.data.angle=.4;sc.collection.objects.link(sun)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO'
C=Vector((1.25,0,1.345))
def shot(nm,az,scale=.34,res=800,dz=0,clay=False):
    cam.data.ortho_scale=scale;sc.render.resolution_x=sc.render.resolution_y=res;A=math.radians(az);c=C+Vector((0,0,dz));p=c+Vector((math.sin(A),-math.cos(A),.0))*2;cam.location=p;cam.rotation_euler=(c-p).to_track_quat('-Z','Y').to_euler()
    l=Vector((math.sin(A-.6),-math.cos(A-.6),.55));sun.rotation_euler=(-l).to_track_quat('-Z','Y').to_euler();sc.render.filepath='%s/h-%s.png'%(D,nm);bpy.ops.render.render(write_still=True)
shot('f',0);shot('q',35);shot('s',90);shot('b',180);shot('fc',0,scale=.2,res=900,dz=-.03);shot('qc',35,scale=.2,res=900,dz=-.03)
bpy.ops.wm.save_as_mainfile(filepath=D+'/hero.blend')
