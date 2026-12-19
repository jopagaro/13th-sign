"""Puts clips from Quaternius' Universal Animation Library (CC0) onto the hero's 19-bone rig and writes them for the dorm demo.
Each library bone's rotation away from its T-pose is applied, in world space, to the matching hero bone posed the same way; hips follow, scaled to his leg length.
blender hero.blend --python d2_ual.py -- <UAL1_Standard.glb> <UAL1_Standard_RM.glb> <media folder>"""
import bpy,sys,json,numpy as np
GLB,GLBRM,D=sys.argv[sys.argv.index('--')+1:];rig=bpy.data.objects['rig'];sc=bpy.context.scene
CL={'idle':'Idle_Loop','walk':'Walk_Loop','walkf':'Walk_Formal_Loop','run':'Jog_Fwd_Loop','sprint':'Sprint_Loop','talk':'Idle_Talking_Loop','sit':'Sitting_Idle_Loop','drive':'Driving_Loop',
 # Phase 3 moves (appended, so the clips above keep their place in the file)
 'crouch':'Crouch_Idle_Loop','crouchw':'Crouch_Fwd_Loop','sitin':'Sitting_Enter','sitout':'Sitting_Exit','sittalk':'Sitting_Talking_Loop','interact':'Interact','pickup':'PickUp_Table','push':'Push_Loop','jump':'Jump_Start','land':'Jump_Land'}
def imp(p):
    bo=set(bpy.data.objects);ba=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=p)
    objs=[o for o in bpy.data.objects if o not in bo];arm=next(o for o in objs if o.type=='ARMATURE')
    if not arm.animation_data:arm.animation_data_create()
    for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
    return arm,objs,{x.name.split('_Armature')[0]:x for x in bpy.data.actions if x not in ba}
def at(arm,ac,f):
    arm.animation_data.action=ac;sc.frame_set(f);bpy.context.view_layer.update()
arm,objs,acts=imp(GLBRM);dist={}
for k in ('walk','walkf','run','sprint','crouchw'):
    ac=acts[CL[k]];f0,f1=map(int,ac.frame_range);at(arm,ac,f0);p0=(arm.matrix_world@arm.pose.bones['root'].matrix).translation.copy();at(arm,ac,f1);dist[k]=((arm.matrix_world@arm.pose.bones['root'].matrix).translation-p0).length
for o in objs:bpy.data.objects.remove(o)
for x in acts.values():bpy.data.actions.remove(x)
arm,objs,acts=imp(GLB);W=np.array(arm.matrix_world)
def rot(m):
    r=np.array(m)[:3,:3].copy();r/=np.linalg.norm(r,axis=0,keepdims=True);return r
def swing(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
side=lambda t,s,c,S,s2:(t+S,s+s2,c+s2 if c else None)
MAP=[('pelvis','pelvis',None),('spine','spine_02',None),('chest','spine_03',None),('neck','neck_01',None),('head','Head',None)]
for S,s2 in (('L','_l'),('R','_r')):MAP+=[side(*x,S,s2) for x in (('clav','clavicle',None),('uparm','upperarm','lowerarm'),('forearm','lowerarm','hand'),('hand','hand','middle_01'),('thigh','thigh','calf'),('shin','calf','foot'),('foot','foot','ball'))]
M={t:(s,c) for t,s,c in MAP};hb=rig.data.bones;names=[b.name for b in hb];sb=arm.data.bones
shead=lambda n:W[:3,:3]@np.array(sb[n].head_local)+W[:3,3]
rest={n:np.array(hb[n].matrix_local) for n in names};ref={};srest={}
for n in names:
    s,c=M[n];srest[n]=rot(W@np.array(sb[s].matrix_local));R=rest[n][:3,:3]
    if c:R=swing(np.array(hb[n].tail_local-hb[n].head_local),shead(c)-shead(s))@R
    ref[n]=R
leg=lambda a,b,c,f:np.linalg.norm(a-b)+np.linalg.norm(b-c)+(c[2]-f)
h=lambda n:np.array(hb[n].head_local);FLOOR=-.238
r=leg(h('thighL'),h('shinL'),h('footL'),FLOOR)/leg(shead('thigh_l'),shead('calf_l'),shead('foot_l'),0.)
dz=(np.linalg.norm(h('thighL')-h('shinL'))+np.linalg.norm(h('shinL')-h('footL')))-(h('thighL')[2]-h('footL')[2])
sp0=shead('pelvis');clips={};dur={};A=[];off=lambda n:np.linalg.inv(rest[hb[n].parent.name])@rest[n]
for k,src in CL.items():
    ac=acts[src];f0,f1=map(int,ac.frame_range);loop='Loop' in src;F=[]
    for f in range(f0,f1+(0 if loop else 1)):
        at(arm,ac,f);Mw={};fr=[]
        for n in names:
            pb=arm.pose.bones[M[n][0]];Ms=W@np.array(pb.matrix);X=np.eye(4);X[:3,:3]=rot(Ms)@srest[n].T@ref[n]
            X[:3,3]=(Mw[hb[n].parent.name]@off(n))[:3,3] if hb[n].parent else h(n)+r*(Ms[:3,3]-sp0)+(0,0,dz)
            Mw[n]=X;fr.append((X@np.linalg.inv(rest[n]))[:3].ravel())
        F.append(fr)
    F=np.array(F)
    if k in dist:
        i=names.index('footL');y=np.array([(f[i].reshape(3,4)@np.r_[h('footL'),1])[1] for f in F]);F=np.roll(F,-int(y.argmin()),0)   # every gait starts with the left foot forward
    # how far the lowest ankle or toe is from where it rests on the floor, over the clip (a planted foot reads about 0)
    g=[min(min((f[names.index(n)].reshape(3,4)@np.r_[q,1])[2]-q[2] for q in (h(n),np.array(hb[n].tail_local))) for n in ('footL','footR')) for f in F];print('GROUND %-9s frames %3d lowest foot min %+.3f max %+.3f'%(k,len(F),min(g),max(g)))
    clips[k]=[len(A),len(F)];dur[k]=len(F)/sc.render.fps;A+=list(F)
np.array(A,'<f4').tofile(D+'/hero.anim');J=json.load(open(D+'/hero.json'));J.update(clips=clips,dur=dur,dist={k:v*r for k,v in dist.items()});json.dump(J,open(D+'/hero.json','w'))
print('UAL ratio %.3f dz %.3f'%(r,dz),clips,{k:round(v,3) for k,v in dur.items()},{k:(round(v*r,3),round(v*r/dur[k],2)) for k,v in dist.items()})
