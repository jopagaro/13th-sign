"""Skeleton for the hero: bones placed from the body's own measurements, distance-based skin weights for every part, and three stored poses
(frame 1 = A-pose as built, 2 = standing relaxed, 3 = seated driving)."""
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
D=sys.argv[sys.argv.index('--')+1];d=np.load(D+'/hero.npz');V=d['V'].astype(float);T=d['T'];CX=1.25
ids=np.unique(T[d['body']&~d['head']]);P=V[ids];dx=np.abs(P[:,0]-CX);z=P[:,2];sd=np.sign(P[:,0]-CX)
isarm=lambda dx,z:(z<.96)&(dx>.19+(.96-z)*.6)
arm=isarm(dx,z);s=(dx-.19)*.555+(1.17-z)*.832;J={}
for s_,n in ((-1,'R'),(1,'L')):
    k=arm&(sd==s_)&(s<.56);Q=P[k];c0=Q.mean(0);a=np.linalg.svd(Q-c0,full_matrices=False)[2][0];a=a if a[2]<0 else -a;t=(Q-c0)@a;tw=np.median(t[(s[k]>.52)&(s[k]<.55)]);t0=t.min()-.05
    J['sh'+n]=c0+a*t0;J['el'+n]=c0+a*(t0+(tw-t0)*.5);J['wr'+n]=c0+a*tw;J['ha'+n]=c0+a*(tw+.09)
    k=~arm&(sd==s_)&(z>-.15)&(z<.5);px=np.polyfit(z[k],P[k,0],1);py=np.polyfit(z[k],P[k,1],1);at=lambda zz:np.array([np.polyval(px,zz),np.polyval(py,zz),zz])
    J['hip'+n]=at(.60);J['kn'+n]=at(.20);J['an'+n]=at(-.17);J['toe'+n]=at(-.17)+np.array([0,-.14,-.05])
    J['cl'+n]=np.array([CX+s_*.03,J['sh'+n][1],1.165])
yc=.005;B=[('pelvis',None,(CX,yc,.62),(CX,yc,.78)),('spine','pelvis',(CX,yc,.78),(CX,yc,.98)),('chest','spine',(CX,yc,.98),(CX,yc+.01,1.18)),('neck','chest',(CX,yc+.01,1.18),(CX,.012,1.262)),('head','neck',(CX,.012,1.262),(CX,.012,1.44))]
for n in 'RL':
    B+=[('clav'+n,'chest',J['cl'+n],J['sh'+n]),('uparm'+n,'clav'+n,J['sh'+n],J['el'+n]),('forearm'+n,'uparm'+n,J['el'+n],J['wr'+n]),('hand'+n,'forearm'+n,J['wr'+n],J['ha'+n]),
        ('thigh'+n,'pelvis',J['hip'+n],J['kn'+n]),('shin'+n,'thigh'+n,J['kn'+n],J['an'+n]),('foot'+n,'shin'+n,J['an'+n],J['toe'+n])]
ad=bpy.data.armatures.new('rig');rig=bpy.data.objects.new('rig',ad);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
for nm,par,h,t in B:
    b=ad.edit_bones.new(nm);b.head=Vector([float(q) for q in h]);b.tail=Vector([float(q) for q in t])
    if par:b.parent=ad.edit_bones[par]
bpy.ops.object.mode_set(mode='OBJECT')
names=[b[0] for b in B];H0=np.array([b[2] for b in B],float);T0=np.array([b[3] for b in B],float);bi={n:i for i,n in enumerate(names)}
def segd(p,a,b):
    ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-(a+t[:,None]*ab),axis=1)
def weights(p,mode):
    n=len(p);Wt=np.zeros((n,len(names)))
    if mode=='head':
        w=np.clip((p[:,2]-1.20)/.07,0,1);Wt[:,bi['head']]=w;Wt[:,bi['neck']]=1-w;return Wt
    dx=np.abs(p[:,0]-CX);z=p[:,2];side=np.where(p[:,0]>=CX,'L','R');a_=isarm(dx,z);leg=~a_&(z<.56)
    Dm=np.stack([segd(p,H0[i],T0[i]) for i in range(len(names))],1);inv=1/(Dm**2+1e-5)**2;allow=np.zeros_like(inv,bool)
    for sn in 'RL':
        m=side==sn;o='L' if sn=='R' else 'R'
        for nm in ('clav','uparm','forearm','hand'):allow[np.ix_(m&a_,[bi[nm+sn]])]=True
        for nm in ('thigh','shin','foot'):allow[np.ix_(m&leg,[bi[nm+sn]])]=True
        for nm in ('clav','uparm','thigh'):allow[np.ix_(m&~a_&~leg,[bi[nm+sn]])]=True
    allow[np.ix_(leg,[bi['pelvis']])]=True
    for nm in ('pelvis','spine','chest','neck','head'):allow[np.ix_(~a_&~leg,[bi[nm]])]=True
    if mode=='foot':
        allow[:]=False
        for sn in 'RL':allow[np.ix_(side==sn,[bi['foot'+sn]])]=True
    Wt=inv*allow;Wt[Wt<Wt.max(1,keepdims=True)*.03]=0;return Wt/Wt.sum(1,keepdims=True)
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    p=np.array([v.co[:] for v in o.data.vertices]);mode='head' if o.name in('head','eyes','hair','lashes') else 'foot' if o.name.startswith(('shoe','sole')) else 'body';Wt=weights(p,mode)
    for i,nm in enumerate(names):
        idx=np.nonzero(Wt[:,i]>0)[0]
        if len(idx):
            g=o.vertex_groups.new(name=nm)
            for j in idx:g.add([int(j)],float(Wt[j,i]),'REPLACE')
    m=o.modifiers.new('rig','ARMATURE');m.object=rig;o.parent=rig
# ---- poses
pb=rig.pose.bones
def rot(nm,axis,deg):
    b=pb[nm];M=b.matrix.copy();l=M.to_translation();b.matrix=Matrix.Translation(l)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-l)@M;bpy.context.view_layer.update()
def key(f):
    for b in pb:b.rotation_mode='QUATERNION';b.keyframe_insert('rotation_quaternion',frame=f);b.keyframe_insert('location',frame=f)
def reset():
    for b in pb:b.matrix_basis=Matrix()
    bpy.context.view_layer.update()
key(1)
for sg,n in ((-1,'R'),(1,'L')):
    rot('uparm'+n,'Y',sg*31);rot('forearm'+n,'X',-12);rot('forearm'+n,'Y',sg*3)
key(2);reset()
rot('pelvis','X',-14);rot('spine','X',4);rot('neck','X',8)
for sg,n in ((-1,'R'),(1,'L')):
    rot('thigh'+n,'X',-68);rot('thigh'+n,'Z',sg*-6);rot('shin'+n,'X',62);rot('foot'+n,'X',-12)
    rot('uparm'+n,'Y',sg*22);rot('uparm'+n,'X',-38);rot('forearm'+n,'X',-20);rot('forearm'+n,'Z',sg*-14)
key(3)
sc=bpy.context.scene;cam=bpy.data.objects['cam'];sun=bpy.data.objects['sun']
def shot(nm,az,C,scale,rx_,ry_):
    cam.data.ortho_scale=scale;sc.render.resolution_x=rx_;sc.render.resolution_y=ry_;A=math.radians(az);p=C+Vector((math.sin(A),-math.cos(A),0))*4;cam.location=p;cam.rotation_euler=(C-p).to_track_quat('-Z','Y').to_euler();l=Vector((math.sin(A-.6),-math.cos(A-.6),.55));sun.rotation_euler=(-l).to_track_quat('-Z','Y').to_euler();sc.render.filepath='%s/p-%s.png'%(D,nm);bpy.ops.render.render(write_still=True)
sc.frame_set(2)
for nm,az in (('sf',0),('sq',40),('ss',90),('sb',180)):shot(nm,az,Vector((CX,0,.6)),1.95,700,1000)
sc.frame_set(3)
for nm,az in (('df',0),('dq',40),('ds',90)):shot(nm,az,Vector((CX,-.15,.75)),1.6,800,1000)
sc.frame_set(1);sc.render.filepath='//';bpy.ops.wm.save_as_mainfile(filepath=D+'/hero-rigged.blend')
