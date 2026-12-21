import os,sys,bpy,random,math
from mathutils import Vector as V,Matrix,Quaternion
from math import sin,cos,atan2,asin,atan,tan,exp,sqrt,pi,acos,radians as rad
from collections import defaultdict
from pathlib import Path
ROOT=Path(os.path.abspath(__file__)).parent
os.chdir(ROOT)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.device='CPU'
sc.cycles.samples=2
sc.cycles.use_denoising=False
sc.cycles.use_adaptive_sampling=False
sc.cycles.max_bounces=0
sc.cycles.transparent_max_bounces=8
sc.cycles.pixel_filter_type='BLACKMAN_HARRIS'
sc.cycles.filter_width=1.15
sc.render.use_persistent_data=True
sc.render.resolution_x=1600;sc.render.resolution_y=700;sc.render.resolution_percentage=100
sc.render.fps=24
sc.frame_start=1;sc.frame_end=1044
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.image_settings.compression=12
sc.view_settings.view_transform='Standard'
sc.render.filepath='//frames/'
sc.world=bpy.data.worlds.new('Pacific · midnight')
sc.world.color=(.015,.023,.055)
random.seed(93)
T=pi*2
X=V((1,0,0));Y=V((0,1,0));Z=V((0,0,1));O=V((0,0,0))
def sat(x): return max(0,min(1,x))
def step(a,b,x):
 t=sat((x-a)/(b-a));return t*t*(3-2*t)
def ga(x):return exp(-x*x)
def lerp(a,b,t):return a+(b-a)*t
def interp(data,t):
 if t<=data[0][0]:return data[0][1]
 for (a,b),(c,d) in zip(data,data[1:]):
  if t<=c:return lerp(b,d,(t-a)/(c-a))
 return data[-1][1]
def lin(c):
 if type(c)!=str:return c
 return tuple(((int(c[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4))
def makecol(name):
 global col
 col=bpy.data.collections.new(name);sc.collection.children.link(col)
makecol('00 • Photography')
def node(name,kind=None,parent=None,loc=O):
 o=bpy.data.objects.new(name,kind);col.objects.link(o);o.parent=parent;o.location=loc
 if not kind:o.empty_display_type='PLAIN_AXES';o.empty_display_size=.14
 return o
def pivot(name,parent=None,loc=O):return node(name,None,parent,loc)
def put(o,p,r=None):
 o.location=p
 if r!=None:o.rotation_euler=r
def key(o,t,items=('location','rotation_euler')):
 for path in items:o.keyframe_insert(data_path=path,frame=1+24*t)
def sizekey(o,t,x):
 o.scale=(x,)*3;key(o,t,['scale'])
def active(o,a,b):
 for t,f in [(0,.00001),(a-1/24,.00001),(a,1),(b-1/24,1),(b,.00001)]:sizekey(o,t,f)
def img(file):
 return bpy.data.images.load(str(ROOT.parent/'media'/(file+'.png')),check_existing=True)
class Nodes:
 def __init__(self,nt):
  self.nt=nt;nt.nodes.clear();self.i=0
 def n(self,k,*args,**props):
  n=self.nt.nodes.new('ShaderNode'+k)
  n.location=((self.i%6)*220,(self.i//6)*-345);self.i+=1
  for k,v in props.items():setattr(n,k,v)
  for j,v in enumerate(args):
   if v!=None:self.set(n.inputs[j],v)
  return n
 def set(self,s,v):
  if isinstance(v,bpy.types.NodeSocket):self.nt.links.new(v,s)
  elif isinstance(v,(list,tuple)) and s.type=='RGBA':s.default_value=(*v[:3],1)
  else:s.default_value=v
 def math(self,op,a,b):return self.n('Math',a,b,operation=op).outputs[0]
 def vec(self,op,a,b):return self.n('VectorMath',a,b,operation=op).outputs[1 if op=='DOT_PRODUCT' else 0]
 def mix(self,a,b,x=1,op='MIX'):return self.n('MixRGB',float(x) if isinstance(x,int) else x,a,b,blend_type=op).outputs[0]
 def ramp(self,x,seq):
  r=self.n('ValToRGB',x);c=r.color_ramp;c.elements.remove(c.elements[1]);c.interpolation='EASE'
  for j,(p,v) in enumerate(seq):
   e=c.elements.new(p) if j else c.elements[0];e.position=p;e.color=(*lin(v),1)
  return r.outputs[0]
 def mul(self,a,b):return self.mix(a,b,1,'MULTIPLY')
 def add(self,a,b):return self.mix(a,b,1,'ADD')
 def emit(self,c,power=1):return self.n('Emission',c,float(power)).outputs[0]
 def end(self,c):self.n('OutputMaterial',c)
 def coord(self,ob):return self.n('TexCoord',object=ob).outputs['Object']
 def scale(self,x,s):return self.math('MULTIPLY',x,s)
 def plus(self,x,s):return self.math('ADD',x,s)
 def fade(self,c,d1=40,d2=182):
  z=self.n('CameraData').outputs[1]
  f=self.math('MAXIMUM',0.,self.scale(self.plus(z,-d1),.99/(d2-d1)))
  return self.mix(c,(.052,.071,.125),self.math('MINIMUM',.89,f))
def material(name,c,spec=0,tex=None,glow=0,fog=False,skin=False,glass=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*lin(c),1);g=Nodes(m.node_tree)
 geom=g.n('NewGeometry');N=geom.outputs['Normal'];I=geom.outputs['Incoming']
 base=lin(c)
 if tex:base=g.mul(base,g.n('TexImage',image=img(tex)).outputs[0])
 if not glow:
  n=g.vec('DOT_PRODUCT',N,(.43,.57,.70));u=g.plus(g.scale(n,.5),.5)
  a=g.ramp(u,[(0,'777BA5'),(.38,'877E97'),(.51,'b29aaa'),(.70,'ead5c8'),(1,(1.32,1.09,.89))] if skin else [(0,'5c6489'),(.37,'807d9e'),(.57,'aaa6bc'),(.8,'e0d1c4'),(1,(1.16,1.07,1.0))])
  color=g.mul(base,a)
  if spec:
   R=g.vec('REFLECT',g.vec('MULTIPLY',I,(-1,-1,-1)),N)
   k=g.plus(g.scale(g.vec('DOT_PRODUCT',R,(.09,-.06,.97)),.5),.5)
   refl=g.ramp(k,[(0,'16131e'),(.40,'191a20'),(.465,'774636'),(.485,'241829'),(.538,'17142a'),(.56,'99a7db'),(.686,'26375c'),(.81,'11182f'),(.94,'657aac'),(1,'465385')])
   l=g.math('POWER',g.math('MAXIMUM',g.vec('DOT_PRODUCT',R,(.83,.32,.453)),0.),27.)
   r=g.math('POWER',g.math('MAXIMUM',g.vec('DOT_PRODUCT',R,(-.52,-.665,.536)),0.),44.)
   refl=g.add(refl,g.add(g.mul((2.3,1.17,.42),l),g.mul((1.22,1.55,2.47),r)))
   if skin:refl=g.mul((.86,.54,.4),refl)
   color=g.add(color,g.mul((spec,)*3,refl))
  if skin:
   rim=g.math('POWER',g.math('MAXIMUM',g.plus(g.scale(g.vec('DOT_PRODUCT',N,I),-1.),1.),.0),3.)
   color=g.add(color,g.mul((.13,.067,.029),rim))
 else:color=base
 if fog:color=g.fade(color)
 if glass:
  g.end(g.n('AddShader',g.n('BsdfTransparent',(.71,.8,.9)).outputs[0],g.emit(color)).outputs[0])
 else:g.end(g.emit(color,glow or 1))
 return m
def neon(name,c,k):return material(name,c,glow=k)
cache={}
def mat(m):
 if type(m)==str:
  if m not in cache:cache[m]=material(m,m)
  return cache[m]
 return m
# Mesh batches keep rigid assemblies and pivots editable.
class Batch:
 def __init__(self):self.v=[];self.f=[];self.uv=[];self.mat=[];self.s=[]
 def patch(self,points,faces,m,s=True,uvs=None):
  n=len(self.v);self.v.extend(points);m=mat(m)
  for f in faces:
   self.f.append([x+n for x in f]);self.mat.append(m);self.s.append(s)
   if uvs!=None:self.uv.extend(uvs[i] for i in f)
   else:self.uv.extend([(0,0),(1,0),(1,1),(0,1)][:len(f)] if len(f)<=4 else [(0,0)]*len(f))
 def build(self,name,parent=None,loc=O):
  d=bpy.data.meshes.new(name);d.from_pydata(self.v,[],self.f);d.update()
  mats={m:i for i,m in enumerate(dict.fromkeys(self.mat))}
  for m in mats:d.materials.append(m)
  d.polygons.foreach_set('material_index',[mats[m] for m in self.mat]);d.polygons.foreach_set('use_smooth',self.s)
  if self.uv:
   layer=d.uv_layers.new();layer.data.foreach_set('uv',[v for a,b in self.uv for v in (a,b)])
  return node(name,d,parent,loc)
def start():
 global B
 B=Batch()
def done(name,parent=None,loc=O):
 ob=B.build(name,parent,loc);start();return ob
start()
def quad(a,b,c,d,m,us=1,vs=1):B.patch([a,b,c,d],[(0,1,2,3)],m,False,[(0,0),(us,0),(us,vs),(0,vs)])
def panel(c,u,v,m,s=1,t=1):
 c=V(c);u=V(u)*.5;v=V(v)*.5
 quad(c-u-v,c+u-v,c+u+v,c-u+v,m,s,t)
def grid(rows,m,uv=None,smooth=True,rev=False):
 h=len(rows);w=len(rows[0]);faces=[]
 for j in range(h-1):
  for i in range(w-1):
   a=j*w+i;f=(a,a+1,a+w+1,a+w);faces.append(f[::-1] if rev else f)
 B.patch([v for row in rows for v in row],faces,m,smooth,[uv(i,j) if uv else (i/(w-1),j/(h-1)) for j in range(h) for i in range(w)])
def box(c,size,m,rot=None):
 a,b,d=[f*.5 for f in size];c=V(c)
 p=[c+(rot@V((x,y,z)) if rot else V((x,y,z))) for z in (-d,d) for x,y in [(-a,-b),(a,-b),(a,b),(-a,b)]]
 B.patch(p,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False)
def perp(w):
 w=V(w).normalized();u=w.cross(Z if abs(w.z)<.92 else Y).normalized()
 return u,w.cross(u)
def tube(a,b,r,m,n=10,r2=None,cap=True):
 a,b=V(a),V(b)
 if (a-b).length<1e-6:return
 u,v=perp(b-a);vs=[u*cos(T*i/n)+v*sin(T*i/n) for i in range(n+1)]
 rows=[[a+q*r for q in vs],[b+q*(r if r2==None else r2) for q in vs]]
 grid(rows,m)
 if cap:
  B.patch(rows[0][:-1],[tuple(reversed(range(n)))],m,False);B.patch(rows[1][:-1],[tuple(range(n))],m,False)
def pipe(points,r,m,n=8):
 for a,b in zip(points,points[1:]):tube(a,b,r,m,n)
def ring(p,axis,R,r,m,N=36,n=8,wide=1):
 p=V(p);w=V(axis).normalized();u,v=perp(w)
 grid([[p+(cos(i*T/N)*u+sin(i*T/N)*v)*(R+r*cos(j*T/n))+w*(wide*r*sin(j*T/n)) for i in range(N+1)] for j in range(n+1)],m)
def power(x,p):return math.copysign(abs(x)**p,x)
def loft(rings,m,n=24,k=1):
 # z, horizontal radius, depth radius, center y, center x
 grid([[(r[1]*power(cos(T*i/n),k)+(r[4] if len(r)>4 else 0),r[2]*power(sin(T*i/n),k)+(r[3] if len(r)>3 else 0),r[0]) for i in range(n+1)] for r in rings],m)
def ball(c,r,m,n=16,w=10,rot=None,k=1):
 c=V(c);u,v,z=r
 def point(i,j):
  a=i*T/n;b=(j/w-.5)*pi
  p=V((u*power(cos(a)*cos(b),k),v*power(sin(a)*cos(b),k),z*power(sin(b),k)))
  return c+(rot@p if rot else p)
 grid([[point(i,j) for i in range(n+1)] for j in range(w+1)],m)
def R(x=0,y=0,z=0):
 from mathutils import Euler
 return Euler((x,y,z)).to_matrix()
def path3(pt,radii,m,n=10):
 pts=[V(a) for a in pt];rows=[]
 for i,p in enumerate(pts):
  w=(pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)]).normalized()
  if i==0:u,v=perp(w)
  else:v=w.cross(u).normalized();u=v.cross(w).normalized()
  r=radii[i] if type(radii)==list else radii
  a,b=(r,r) if type(r)!=tuple else r
  rows.append([p+u*(a*cos(j*T/n))+v*(b*sin(j*T/n)) for j in range(n+1)])
 grid(rows,m)
blk=material('Rubber • satin','11101b',.014)
tire=material('Tire side wall','1c1920',.012)
metal=material('Brushed alloy','817e83',.76)
polish=material('Polished metal','91867c',1.26)
iron=material('Cast iron','45444e',.20)
gold=material('Anodized brass','a96a35',.61)
cherry=material('Garnet • 911','771429',.29)
scarlet=material('Rosso • 996','cd1b21',.22)
carbon=material('Enamel black','121425',.31)
glass=material('Glass • smoke','030512',.064,glass=True)
redlight=neon('Brake light','ff230b',2.2);amber=neon('Amber','ff871c',1.3)
lamp=neon('Tungsten','ffbd75',3.1)
leather=material('Hide','251f2b',.04)
def label(name,txt,pos,sz,m,par,rot=(pi/2,0,0),font=None,spacing=1):
 d=bpy.data.curves.new(name,'FONT');d.body=txt;d.size=sz;d.space_character=spacing;d.align_x='CENTER';d.align_y='CENTER';d.extrude=sz*.009;d.bevel_depth=sz*.002;d.materials.append(mat(m))
 if font:d.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/'+font,check_existing=True)
 ob=node(name,d,par,pos);ob.rotation_euler=rot;return ob
def animatePower(mat,data):
 n=next(q for q in mat.node_tree.nodes if q.type=='EMISSION')
 for t,a in data:n.inputs[1].default_value=a;n.inputs[1].keyframe_insert('default_value',frame=t*24+1)
def wheel(moto,front,side=1):
 n=56 if not moto else 48
 r=.304 if moto else .318
 w=(.057 if front else .093) if moto else (.104 if front else .121)
 rr=.218 if moto else .201
 profile=[(-w*.6,rr-.005),(-w,rr+.008),(-w,rr+.045),(-w*.94,r-.027),(-w*.79,r-.004),(-w*.53,r),(.53*w,r),(.79*w,r-.004),(.94*w,r-.027),(w,rr+.045),(w,rr+.008),(.6*w,rr-.005)]
 if moto:profile=[(-w*cos(pi*i/12),rr+.012+(r-rr-.012)*sin(pi*i/12)**.76) for i in range(13)]
 grid([[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in profile],tire)
 for s in [-1,1]:
  ring((s*w*.94,0,0),X,rr,.009,iron if moto else polish,n)
  if not moto:ring((s*w*1.003,0,0),X,rr+.023,.0025,blk,44,5)
 grid([[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in [(-w,rr),(-w,.94*rr),(.7*w,.94*rr),(w,rr)]],metal if not moto else iron)
 tube(-X*w*.78,X*w*.78,.049,metal if moto else blk,24)
 if moto:
  for s in ([-1,1] if front else [-1]):
   v=X*s*w
   ring(v,X,.124 if front else .087,.022,metal,40,6,.23)
   ring(v,X,.1 if front else .06,.009,gold,38,5,.52)
   for i in range(15):
    u=(Y*cos(i*T/15)+Z*sin(i*T/15))*(.125 if front else .087)
    tube(v+u,v+u+s*X*.007,.004,blk,6)
   for i in range(6):
    tube(v,v+(Y*cos(i*T/6)+Z*sin(i*T/6))*.1,.011,gold,6)
 else:
  tube(-X*.062,X*.062,.147,iron,36)
  tube(side*X*.065,side*X*.08,.105,blk,36)
  grid([[(side*a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in [(w*.72,rr*.93),(w*.93,rr-.004),(w*1.0,rr+.011),(w*.985,rr+.02)]],polish,rev=side<0)
  tube(side*X*.09,side*X*.114,.048,carbon,28)
  tube(side*X*.115,side*X*.116,.019,gold,14)
 for i in range(5 if not moto else 3):
  angle=T*i/(5 if not moto else 3)
  d=Y*cos(angle)+Z*sin(angle);p=X.cross(d)
  off=X*(0 if moto else .083*side)
  if moto:path3([off+d*.027,off+d*.057,off+d*(rr-.04),off+d*rr],[.024,.024,.015,.024],iron,8)
  # Fuchs petals: broad forged spokes that merge at the hub and leave teardrop windows at the rim
  else:path3([X*.07*side+d*.02,X*.08*side+d*.06,X*.086*side+d*.12,X*.09*side+d*(rr-.035),X*.092*side+d*(rr+.004)],[(.02,.05),(.019,.052),(.016,.058),(.015,.074),(.018,.092)],carbon,10)
  if not moto:tube(off+d*.057,off+d*.057+X*.022*side,.009,metal,8)
def camera(name,pos,target,lens):
 data=bpy.data.cameras.new(name);data.lens=lens;data.clip_start=.008;data.clip_end=1200
 ob=node(name,data,None,pos);ob.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler();sc.camera=ob;return ob
def snap(name,pos,target,lens=45,percent=60):
 camera(name,pos,target,lens)
 sc.render.resolution_percentage=percent;sc.render.filepath=str(ROOT/'preview'/name)+'.png';bpy.ops.render.render(write_still=True)
