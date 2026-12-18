"""Movement set for the rigged hero: motorcycle pose (frame 5), idle (50-97), walk (100-131), run (140-161).
Legs are solved so each foot follows a planted path on the ground instead of swinging freely."""
import bpy,sys,math
from mathutils import Vector,Matrix
D=sys.argv[sys.argv.index('--')+1];rig=bpy.data.objects['rig'];pb=rig.pose.bones;sc=bpy.context.scene;CX=1.25
def rot(nm,axis,deg):
    b=pb[nm];M=b.matrix.copy();l=M.to_translation();b.matrix=Matrix.Translation(l)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-l)@M;bpy.context.view_layer.update()
def move(nm,v):
    b=pb[nm];b.matrix=Matrix.Translation(v)@b.matrix;bpy.context.view_layer.update()
def key(f):
    for b in pb:b.keyframe_insert('rotation_quaternion',frame=f);b.keyframe_insert('location',frame=f)
def reset():
    for b in pb:b.matrix_basis=Matrix()
    bpy.context.view_layer.update()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
reset();L1=pb['thighL'].length;L2=pb['shinL'].length;D0=pb['thighL'].head.z-pb['footL'].head.z
def leg(n,f,down,pitch):
    c=min(math.hypot(f,down),L1+L2-.004);k=c/math.hypot(f,down);f*=k;down*=k
    al=math.atan2(f,down)+math.acos((L1*L1+c*c-L2*L2)/(2*L1*c));flex=math.pi-math.acos((L1*L1+L2*L2-c*c)/(2*L1*L2))
    rot('thigh'+n,'X',-math.degrees(al));rot('shin'+n,'X',math.degrees(flex));rot('foot'+n,'X',math.degrees(al-flex)+pitch)
def arms(swL,swR,out,bend,bsw,back=13):
    for sg,n,sw in ((-1,'R',swR),(1,'L',swL)):       # sw: +1 = arm forward
        rot('uparm'+n,'Y',sg*out);rot('uparm'+n,'X',back-sw[0]*sw[1]);rot('forearm'+n,'X',-(bend+bsw*max(0,sw[0])))
def gait(f0,N,S,st,lift,drop,bob,ulow,sway,yaw,lean,arm,out,bend,bsw,heel=.05,back=13):
    for i in range(N+1):
        reset();u=i/N;dn=D0-drop-bob*math.cos(4*math.pi*(u-ulow))
        move('pelvis',(sway*math.sin(2*math.pi*u),0,-(D0-dn)));rot('pelvis','Z',yaw*math.cos(2*math.pi*u));rot('pelvis','Y',-2.5*math.sin(2*math.pi*u))
        rot('spine','X',lean);rot('spine','Y',2.5*math.sin(2*math.pi*u));rot('chest','Z',-1.9*yaw*math.cos(2*math.pi*u));rot('neck','X',-lean*.6);rot('neck','Z',.9*yaw*math.cos(2*math.pi*u))
        fw={}
        for n,ul in (('L',u%1),('R',(u+.5)%1)):
            if ul<st:
                t=ul/st;f=S/2-S*t;z=heel*sm(.72,1,t);p=-12*(1-sm(0,.16,t))+30*sm(.7,1,t)
            else:
                t=(ul-st)/(1-st);f=-S/2+S*(.5-.5*math.cos(math.pi*t));z=lift*math.sin(math.pi*t)**.9+heel*(1-t)**2;p=30+(-42)*sm(.15,.95,t)
            leg(n,f,dn-z,p);fw[n]=math.cos(2*math.pi*(ul-.04))
        arms((-fw['L'],arm),(-fw['R'],arm),out,bend,bsw,back);key(f0+i)
# motorcycle pose
rot('pelvis','X',12);rot('spine','X',16);rot('chest','X',10);rot('neck','X',-22);rot('head','X',-10)
for sg,n in ((-1,'R'),(1,'L')):
    rot('thigh'+n,'Y',sg*-6);rot('thigh'+n,'X',-72);rot('shin'+n,'X',104);rot('shin'+n,'Y',sg*8);rot('foot'+n,'X',-18)
    rot('uparm'+n,'Y',sg*26);rot('uparm'+n,'X',-62);rot('forearm'+n,'X',-16);rot('forearm'+n,'Z',sg*-8)
key(5)
# idle: breathing and a slow weight shift
for i in range(49):
    reset();u=i/48;b=math.sin(2*math.pi*u);w=math.sin(2*math.pi*u/1)
    move('pelvis',(.008*w,0,-.004));rot('pelvis','Y',-1.2*w);rot('spine','Y',1.2*w);rot('chest','X',-1.2*b);rot('neck','X',.8*b)
    for n in 'LR':leg(n,0,D0-.004,0)
    arms((0,0),(0,0),34+.6*b,5+1.5*b,0);key(50+i)
gait(100,32,S=.47,st=.60,lift=.07,drop=.010,bob=.011,ulow=0,sway=.016,yaw=5,lean=2,arm=19,out=34,bend=4,bsw=12)
gait(140,22,S=.86,st=.38,lift=.24,drop=.045,bob=.03,ulow=.19,sway=.008,yaw=8,lean=9,arm=38,out=30,bend=78,bsw=14,heel=.09,back=4)
for fc in rig.animation_data.action.fcurves:
    for k in fc.keyframe_points:k.interpolation='LINEAR'
cam=bpy.data.objects['cam'];sun=bpy.data.objects['sun']
def shot(path,az,C,scale,rx_,ry_):
    cam.data.ortho_scale=scale;sc.render.resolution_x=rx_;sc.render.resolution_y=ry_;A=math.radians(az);p=C+Vector((math.sin(A),-math.cos(A),0))*4;cam.location=p;cam.rotation_euler=(C-p).to_track_quat('-Z','Y').to_euler();l=Vector((math.sin(A-.6),-math.cos(A-.6),.55));sun.rotation_euler=(-l).to_track_quat('-Z','Y').to_euler();sc.render.filepath=path;bpy.ops.render.render(write_still=True)
sc.eevee.taa_render_samples=12
for tag,f0,N in (('walk',100,32),('run',140,22),('idle',50,48)):
    for i in range(0,N,2 if tag=='idle' else 1):
        sc.frame_set(f0+i)
        for nm,az in (('s',90),('q',35),('f',0)):shot('%s/%s/%s%02d.png'%(D,tag,nm,i),az,Vector((CX,0,.6)),1.95,440,640)
sc.frame_set(1);sc.frame_start=100;sc.frame_end=131;sc.render.filepath='//';bpy.ops.wm.save_as_mainfile(filepath=D+'/hero-animated.blend')
