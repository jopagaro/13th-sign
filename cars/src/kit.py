# Shared car-building blocks. Run after core.py in the same namespace.
# Units metres, +Y forward, +Z up, origin on the ground at mid length (as the 911 in game/src/car.py).
import bisect
CREATED=[]
_node0=node
def node(name,kind=None,parent=None,loc=O):
 o=_node0(name,kind,parent,loc);CREATED.append(o);return o
# material -> id read by the vehicle shader in engine.js (0 matte, 1 enamel, 2 chrome, 3 satin metal,
# 4 warm red paint, 5 glass, 6 tail/brake lamp, 7 head/amber lamp, 8 leather)
MID={}
for _m,_k in [(metal,2),(polish,2),(iron,3),(gold,3),(cherry,4),(scarlet,4),(glass,5),(redlight,6),(amber,7),(lamp,7),(leather,8),(carbon,1)]:MID[_m]=_k
def M(name,c,spec=0,mid=0,glow=0):
 m=material(name,c,spec,glow=glow);MID[m]=mid;return m
def mesh(points,faces,mats,smooth=True):
 n=len(B.v);B.v.extend(points)
 for f,m in zip(faces,mats):
  B.f.append([x+n for x in f]);B.mat.append(mat(m));B.s.append(smooth);B.uv.extend([(0,0)]*len(f))
# ---- r-cars (racing wave, 23 Dec): shared detail for every kit car ----
# k 19: a clear lamp cover (engine.js draws it as thin glass: mostly see-through, a reflection by Fresnel), exported with the glass
cover=M('Lamp cover • clear','dfe6ee',.6,19);tailcover=M('Lamp cover • red','b07070',.6,19)
discm=M('Brake disc','6a6764',.3,3);hatm=M('Disc hat','26262a',.2,1);drillm=M('Disc • drilling','08080a',.02,0)
grooves=M('Tyre • tread groove','08070a',.01,0);wallm=M('Tyre • wall band','2c2a33',.02,0)
platech=M('Plate • letters','16224a',.05,0);platered=M('Plate • script','8e1a1e',.05,0)
CALIPER='8a1218'   # a car without its own `calip` material gets this colour (gt.py: S CALIP)
LASTW=None         # the last wheel mkwheel built (r, half width, rim radius, side, face): done() hangs its caliper on the same hub
def caliper_(w,front,m):
 # a fixed four-pot caliper round the top of the disc, behind the axle: it steers with the hub and never turns with the wheel
 r,ww,rr,side,off=w;di=off-side*.078;R0=rr*.84;a=pi*(.86 if front else .80)
 rows=[]
 for k in range(9):
  b=a+(k/8-.5)*.66;u=Y*cos(b)+Z*sin(b)
  rows.append([X*(di-side*.034)+u*(R0-.040),X*(di-side*.034)+u*(R0+.010),X*(di+side*.030)+u*(R0+.010),X*(di+side*.030)+u*(R0-.040)])
 for j in range(3):grid([q[j:j+2] for q in rows],m,smooth=False)
 for j in (0,8):B.patch(rows[j],[(0,1,2,3)],m,False)
 for k in (-1,1):
  b=a+k*.24;u=Y*cos(b)+Z*sin(b);tube(X*(di-side*.038)+u*(R0-.004),X*(di+side*.034)+u*(R0-.004),.0055,polish,6)
 # the maker's band across the face: a pale stripe
 b0=a-.20;b1=a+.20;grid([[X*(di+side*.0305)+(Y*cos(lerp(b0,b1,i/6))+Z*sin(lerp(b0,b1,i/6)))*q for i in range(7)] for q in (R0-.022,R0-.010)],'d8d4cc',smooth=False)
_done0=done
def done(name,parent=None,loc=O):
 global LASTW
 o=_done0(name,parent,loc)
 if LASTW and parent is not None and parent.name.startswith('Hub') and not name.startswith('@'):
  PENDING.append((LASTW,parent));LASTW=None   # built at export, after every other part, so the part numbers pages rely on (doors: 10 body, 11 roof, 12 interior) stay as they were
 return o
PENDING=[]
def calipers_():
 g=globals()
 if 'calip' not in g:g['calip']=M('Caliper',g.get('CALIP') or CALIPER,.2,1)
 for w,parent in PENDING:caliper_(w,'front' in parent.name,g['calip']);_done0('@caliper',parent)
 PENDING.clear()
# plates: a stroke font (x 0..4, y 0..6) for the numbers on the plates; California-style, a red script line along the top
GLYPH={'0':[[(0,0),(4,0),(4,6),(0,6),(0,0)],[(0,0),(4,6)]],'1':[[(1,5),(2,6),(2,0)],[(1,0),(3,0)]],'2':[[(0,6),(4,6),(4,3),(0,3),(0,0),(4,0)]],'3':[[(0,6),(4,6),(4,0),(0,0)],[(1,3),(4,3)]],
 '4':[[(0,6),(0,3),(4,3)],[(3,6),(3,0)]],'5':[[(4,6),(0,6),(0,3),(4,3),(4,0),(0,0)]],'6':[[(4,6),(0,6),(0,0),(4,0),(4,3),(0,3)]],'7':[[(0,6),(4,6),(1,0)]],'8':[[(0,0),(4,0),(4,6),(0,6),(0,0)],[(0,3),(4,3)]],'9':[[(4,3),(0,3),(0,6),(4,6),(4,0),(0,0)]],
 'A':[[(0,0),(0,4),(2,6),(4,4),(4,0)],[(0,2.5),(4,2.5)]],'B':[[(0,0),(0,6),(3,6),(4,5),(3,3.2),(0,3.2)],[(3,3.2),(4,2),(4,1),(3,0),(0,0)]],'C':[[(4,6),(0,6),(0,0),(4,0)]],'D':[[(0,0),(0,6),(2.6,6),(4,4.5),(4,1.5),(2.6,0),(0,0)]],
 'E':[[(4,6),(0,6),(0,0),(4,0)],[(0,3),(3,3)]],'F':[[(4,6),(0,6),(0,0)],[(0,3),(3,3)]],'G':[[(4,6),(0,6),(0,0),(4,0),(4,3),(2,3)]],'H':[[(0,6),(0,0)],[(4,6),(4,0)],[(0,3),(4,3)]],'I':[[(1,6),(3,6)],[(2,6),(2,0)],[(1,0),(3,0)]],
 'K':[[(0,6),(0,0)],[(4,6),(0,2.5)],[(1.3,3.5),(4,0)]],'L':[[(0,6),(0,0),(4,0)]],'M':[[(0,0),(0,6),(2,3),(4,6),(4,0)]],'N':[[(0,0),(0,6),(4,0),(4,6)]],'P':[[(0,0),(0,6),(4,6),(4,3),(0,3)]],
 'R':[[(0,0),(0,6),(4,6),(4,3),(0,3),(4,0)]],'O':[[(0,0),(4,0),(4,6),(0,6),(0,0)]],'Q':[[(0,0),(4,0),(4,6),(0,6),(0,0)],[(2.4,1.6),(4.4,-.6)]],'U':[[(0,6),(0,0),(4,0),(4,6)]],'J':[[(4,6),(4,0),(0,0),(0,2)]],'S':[[(4,6),(0,6),(0,3),(4,3),(4,0),(0,0)]],'T':[[(0,6),(4,6)],[(2,6),(2,0)]],'V':[[(0,6),(2,0),(4,6)]],'W':[[(0,6),(1,0),(2,3),(3,0),(4,6)]],'X':[[(0,6),(4,0)],[(0,0),(4,6)]],'Y':[[(0,6),(2,3),(4,6)],[(2,3),(2,0)]],'Z':[[(0,6),(4,6),(0,0),(4,0)]],' ':[]}
def platetext(txt,pt,cx,cz,h,rear=True,script=True):
 # txt laid on a plate whose surface point at (x,z) is pt(x,z) (a little proud of it); characters h high, read from behind (rear) or in front
 sc=h/6;lw=h*.115;adv=5.2*sc;x0=-adv*(len(txt)-1)/2-2*sc;d=1 if rear else -1
 for i,ch in enumerate(txt.upper()):
  for stroke in GLYPH.get(ch,[]):
   for (a,b),(c,e) in zip(stroke,stroke[1:]):
    ax,az=x0+i*adv+a*sc,cz-h/2+b*sc;bx,bz=x0+i*adv+c*sc,cz-h/2+e*sc;L=max(1e-6,hypot2(bx-ax,bz-az));nx,nz=-(bz-az)/L*lw/2,(bx-ax)/L*lw/2
    tx,tz=(bx-ax)/L*lw*.45,(bz-az)/L*lw*.45
    q=[(ax-tx+nx,az-tz+nz),(bx+tx+nx,bz+tz+nz),(bx+tx-nx,bz+tz-nz),(ax-tx-nx,az-tz-nz)]
    quad(*[pt(cx+d*x,z) for x,z in q],platech)
 if script:
  w=adv*len(txt)*.42;q=[(-w,cz+h*.80),(w,cz+h*.80),(w,cz+h*.88),(-w,cz+h*.88)];quad(*[pt(cx+d*x,z) for x,z in q],platered)
def spline(knots,cr=False):
 xs=[float(k[0]) for k in knots];ys=[float(k[1]) for k in knots];n=len(xs)
 if n==1:return lambda x:ys[0]
 d=[(ys[i+1]-ys[i])/(xs[i+1]-xs[i]) for i in range(n-1)]
 if cr:m=[d[0]]+[(ys[i+1]-ys[i-1])/(xs[i+1]-xs[i-1]) for i in range(1,n-1)]+[d[-1]]
 else:m=[d[0]]+[0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[d[-1]]
 def f(x):
  if x<=xs[0]:return ys[0]
  if x>=xs[-1]:return ys[-1]
  i=bisect.bisect_right(xs,x)-1;h=xs[i+1]-xs[i];t=(x-xs[i])/h
  return (2*t**3-3*t*t+1)*ys[i]+(t**3-2*t*t+t)*h*m[i]+(-2*t**3+3*t*t)*ys[i+1]+(t**3-t*t)*h*m[i+1]
 return f
def fn(a,cr=False):
 if callable(a):return a
 if isinstance(a,(int,float)):return lambda y:a
 return spline(a,cr)
class Hull:
 # Lofted body shell. Half section at station y: crowned top from the centre line (height ZC, exponent P)
 # out to knot 0 (the shoulder), then straight runs between the knots (shoulder, waist, ..., sill) with
 # rounded corners. knots=[(X,Z,r),...]: half width, height, corner radius, each a number, a list of
 # (y,value) or a function of y. arches=[(y,z,R),...] cut round wheel openings.
 def __init__(s,y0,y1,ZC,P,knots,arches=(),nt=8,nf=3,ne=None,N=60,extra=(),dent=None,na=14,wellx=.56,topx=None,dome=None):
  # topx: where the points of the crowned top lie (0 centre line .. 1 shoulder); dome(y,u): extra height there (a bonnet bulge)
  s.topx,s.dome=topx,dome
  s.wellx=wellx
  s.y0,s.y1,s.ZC,s.P=y0,y1,fn(ZC),fn(P)
  s.knots=[tuple(fn(a) for a in k) for k in knots]
  s.arches=list(arches);s.nt,s.nf,s.N,s.na=nt,nf,N,na
  s.ne=ne or [2]*(len(knots)-1);s.extra=list(extra);s.dent=dent;s.cache={};s.lips={}
  s.nh=nt+sum(nf+e for e in s.ne)
 def archz(s,y):
  best=None
  for i,(cy,cz,R) in enumerate(s.arches):
   if abs(y-cy)<R:
    return i,cz+sqrt(R*R-(y-cy)**2)
  return None,None
 def raw(s,y):
  zc=s.ZC(y);p=s.P(y);K=[V((k[0](y),k[1](y))) for k in s.knots];rad=[k[2](y) for k in s.knots]
  xs,zs=K[0];nk=len(K);cuts=[]
  for i in range(nk-1):
   Lin=xs if i==0 else (K[i]-K[i-1]).length
   cuts.append(max(1e-5,min(rad[i],.45*Lin,.45*(K[i+1]-K[i]).length)))
  xa=xs-cuts[0];pts=[]
  for j in range(s.nt):
   u=s.topx[j] if s.topx else j/(s.nt-1);x=xa*u;pts.append(V((x,zc+(zs-zc)*(x/xs)**p+(s.dome(y,u) if s.dome else 0))))
  for i in range(nk-1):
   a,b=K[i],K[i+1];u=(b-a).normalized();A=pts[-1];Bp=a+u*cuts[i]
   for j in range(1,s.nf+1):
    t=j/s.nf;pts.append(A*(1-t)**2+a*(2*t*(1-t))+Bp*(t*t))
   E=b-u*(cuts[i+1] if i+1<nk-1 else 0)
   for j in range(1,s.ne[i]+1):pts.append(Bp.lerp(E,j/s.ne[i]))
  if s.dent:
   for q in pts[s.nt:]:q.x-=s.dent(y,q.y)
  return pts
 def half(s,y):
  key=round(y,5)
  if key in s.cache:return s.cache[key]
  pts=s.raw(y);ia,za=s.archz(y)
  if za!=None and za>pts[-1].y:
   j=len(pts)-1
   while j>0 and pts[j].y<za:j-=1
   if j<len(pts)-1:
    a,b=pts[j],pts[j+1];t=(a.y-za)/max(1e-9,a.y-b.y);c=a.lerp(b,sat(t))
    for q in range(j+1,len(pts)):pts[q]=c.copy()
  r=[(q.x,q.y) for q in pts];s.cache[key]=r;return r
 def X(s,y,z):
  h=s.raw(y);best=None
  for a,b in zip(h[s.nt-1:],h[s.nt:]):
   if min(a.y,b.y)-1e-9<=z<=max(a.y,b.y)+1e-9:
    t=0 if abs(a.y-b.y)<1e-9 else (z-a.y)/(b.y-a.y);x=a.x+(b.x-a.x)*t
    if best==None or x>best:best=x
  return best if best!=None else (h[-1].x if z<h[-1].y else h[s.nt-1].x)
 def Zt(s,y,x):
  h=s.raw(y);x=abs(x);best=None
  for a,b in zip(h,h[1:]):
   if a.x-1e-9<=x<=b.x+1e-9 and b.x>a.x:
    z=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)
    if best==None or z>best:best=z
  return best if best!=None else h[-1].y
 def inside(s,y,x,z):
  h=s.raw(y);x=abs(x);poly=[(0,h[-1].y)]+[(q.x,q.y) for q in h];c=False;n=len(poly)
  for i in range(n):
   (x1,z1),(x2,z2)=poly[i],poly[(i+1)%n]
   if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1:c=not c
  return c
 def Yend(s,x,z,front=True,depth=.9):
  # where a ray travelling along the car from outside first meets the shell at (x,z)
  a=s.y1 if front else s.y0;d=-1 if front else 1
  if s.inside(a,x,z):return a
  b=a+d*depth
  if not s.inside(b,x,z):return None
  for i in range(22):
   m=(a+b)/2
   if s.inside(m,x,z):b=m
   else:a=m
  return b
 def stations(s):
  ys=set(round(s.y0+(s.y1-s.y0)*i/s.N,5) for i in range(s.N+1))
  for cy,cz,R in s.arches:
   near=[y for y in ys if abs(y-cy)<R+.03]
   for y in near:ys.discard(y)
   for k in range(s.na+1):ys.add(round(cy+R*cos(pi*k/s.na),5))
   for e in (-1,1):ys.add(round(cy+e*(R+.012),5))
  ys|=set(round(y,5) for y in s.extra)
  return sorted(y for y in ys if s.y0-1e-6<=y<=s.y1+1e-6)
 def build(s,paint,matfn=None,floor=None,caps=None,lip=.011,lipmat=None,well=None,soft=False):
  # soft: the flat ends are closed with rings of the same mesh, so nose and tail run into them without a hard edge
  ys=s.stations();s.ys=ys;nh=s.nh;rows=[]
  for y in ys:
   h=s.half(y);rows.append([(-x,y,z) for x,z in h[:0:-1]]+[(x,y,z) for x,z in h])
  n=2*nh-1;pts=[p for r in rows for p in r];faces=[];mats=[]
  if soft:
   for r,first in ((rows[0],True),(rows[-1],False)):
    zm=(min(p[2] for p in r)+max(p[2] for p in r))/2;b=len(pts);a0=0 if first else (len(ys)-1)*n
    for k in (.90,.5,.0):pts+=[(p[0]*k,p[1],zm+(p[2]-zm)*k) for p in r]
    for j in range(3):
     for c in range(n):
      p0=(a0 if j==0 else b+(j-1)*n);q0=b+j*n;e=(c+1)%n;f=(p0+c,p0+e,q0+e,q0+c);faces.append(f[::-1] if first else f);mats.append(paint)
  for i in range(len(ys)-1):
   for c in range(n-1):
    q=min(abs(c-(nh-1)),abs(c+1-(nh-1)));side=1 if c>=nh-1 else -1
    m=matfn(ys[i],ys[i+1],q,side,rows[i][c+1 if side>0 else c]) if matfn else paint
    if m is None:continue
    a=i*n+c;faces.append((a,a+1,a+n+1,a+n));mats.append(m)
  mesh(pts,faces,mats)
  # underside, and the roofs of the wheel housings
  fp=[];ff=[];fm=[]
  def cut(y):return s.archz(y)[1]!=None and s.archz(y)[1]>s.raw(y)[-1].y
  for y,row in zip(ys,rows):
   X_,z=row[-1][0],row[-1][2];xi=min(X_-.02,s.wellx);low=s.raw(y)[-1].y;zi=max(low,min(z,s.Zt(y,xi)-.035)) if cut(y) else low
   fp+=[(-X_,y,z),(-xi,y,zi),(-xi,y,low),(xi,y,low),(xi,y,zi),(X_,y,z)]
  for i in range(len(ys)-1):
   ym=(ys[i]+ys[i+1])/2;w=cut(ym);fl=floor(ym) if floor else blk
   for c in range(5):
    if c in (1,3) and not w:continue
    ff.append((6*i+c,6*i+c+1,6*i+c+7,6*i+c+6));fm.append((well or blk) if w and c!=2 else fl)
  mesh(fp,ff,fm,False)
  for r,m in zip([rows[0],rows[-1]],caps or [paint,paint]):
   if m and not soft:B.patch(r,[tuple(range(len(r)))],m,False)
  # arch lips
  for cy,cz,R in s.arches:
   for sd in (-1,1):
    if lip=='fold':
     # a flat folded edge, 8 mm proud, that fades out on the way down to the sill
     e=[(cy-R,lerp(s.raw(cy-R)[-1].y,cz,i/5),-1,0) for i in range(5)]+[(cy-R*cos(pi*i/28),cz+R*sin(pi*i/28),-cos(pi*i/28),sin(pi*i/28)) for i in range(29)]+[(cy+R,lerp(cz,s.raw(cy+R)[-1].y,i/5),1,0) for i in range(1,6)]
     rows_=[]
     for d,up,inn in ((.015,-.002,0),(.011,.008,0),(-.004,.008,0),(-.004,0,.045)):
      r=[]
      for i,(y,z,a,b) in enumerate(e):
       k=sat(min(i,len(e)-1-i)/5);low=s.raw(y+a*max(d,0))[-1].y;zz=max(low,z+b*d);r.append(V((sd*(s.X(y+a*max(d,0),max(low,z+b*max(d,0)))+up*max(k,.45)-inn),y+a*d,zz)))
      rows_.append(r)
     grid(rows_,lipmat or paint);s.lips[(cy,sd)]=rows_[2];continue
    arc=[V((sd*s.half(y)[-1][0],y,s.half(y)[-1][1])) for y in ys if abs(y-cy)<=R+1e-6 and s.archz(y)[1]!=None and s.archz(y)[1]>s.raw(y)[-1].y-1e-6]
    if len(arc)>2 and lip:path3(arc,lip,lipmat or paint,6)
    s.lips[(cy,sd)]=arc
  return rows
 # ---- draped details -------------------------------------------------
 def side_pt(s,y,z,sd=1,out=.004):
  return V((sd*(s.X(y,z)+out),y,z))
 def top_pt(s,x,y,out=.004):
  return V((x,y,s.Zt(y,x)+out))
 def end_pt(s,x,z,front=True,out=.004):
  y=s.Yend(x,z,front)
  if y==None:y=(s.y1 if front else s.y0)-(.9 if front else -.9)
  return V((x,y+(out if front else -out),z))
 def drape(s,kind,rows2,m,sd=1,out=.004,smooth=True,front=True):
  # rows2: grid of 2D points. kind 'side': (y,z); 'top': (x,y); 'end': (x,z)
  f={'side':lambda a,b:s.side_pt(a,b,sd,out),'top':lambda a,b:s.top_pt(a,b,out),'end':lambda a,b:s.end_pt(a,b,front,out)}[kind]
  r=[[f(a,b) for a,b in row] for row in rows2];grid(r,m,smooth=smooth);return r
 def rect(s,kind,a0,a1,b0,b1,m,na=6,nb=3,**k):
  return s.drape(kind,[[(lerp(a0,a1,i/na),lerp(b0,b1,j/nb)) for i in range(na+1)] for j in range(nb+1)],m,**k)
 def line(s,kind,pts2,r,m,sd=1,out=.001,front=True,n=5,sub=6):
  f={'side':lambda a,b:s.side_pt(a,b,sd,out),'top':lambda a,b:s.top_pt(a,b,out),'end':lambda a,b:s.end_pt(a,b,front,out)}[kind]
  dense=[]
  for p,q in zip(pts2,pts2[1:]):
   for i in range(sub):dense.append((lerp(p[0],q[0],i/sub),lerp(p[1],q[1],i/sub)))
  dense.append(pts2[-1])
  path3([f(a,b) for a,b in dense],r,m,n)
class Cabin:
 # Glasshouse. RZ, RX: height and half width of the roof edge (cantrail) as functions of y, between
 # y0 (rear base) and y1 (front base, the cowl). belt(y)->(x,z) where the side glass meets the body.
 # marks: y of rear-glass bottom/top and windscreen top/bottom. crown(y), bulge(y) shape the cross arcs.
 def __init__(s,y0,y1,RZ,RX,belt,crown,bulge,rows=44,nu=12):
  s.y0,s.y1,s.RZ,s.RX,s.belt,s.crown,s.bulge,s.nu=y0,y1,fn(RZ),fn(RX),belt,fn(crown),fn(bulge),nu
  d=[(y0+(y1-y0)*i/400) for i in range(401)];L=[0]
  for a,b in zip(d,d[1:]):L.append(L[-1]+hypot2(b-a,s.RZ(b)-s.RZ(a)))
  s.ys=[];k=0
  for i in range(rows+1):
   t=L[-1]*i/rows
   while k<399 and L[k+1]<t:k+=1
   f=0 if L[k+1]==L[k] else (t-L[k])/(L[k+1]-L[k]);s.ys.append(d[k]+(d[k+1]-d[k])*sat(f))
 def rail(s,y,sd=1):return V((sd*s.RX(y),y,s.RZ(y)))
 def arc(s,y,u):return V((s.RX(y)*u,y+(u*u-1)*s.bulge(y),s.RZ(y)+s.crown(y)*(1-u*u)))
 def ylist(s,a,b,more=()):
  return sorted(set([a,b]+[y for y in s.ys if a<y<b]+[y for y in more if a<y<b]))
 def span(s,a,b,m,more=()):
  ys=s.ylist(a,b,more);n=s.nu
  grid([[s.arc(y,(i-n)/n) for i in range(2*n+1)] for y in ys],m);return ys
 def side(s,a,b,m,sd,more=(),inset=0):
  ys=s.ylist(a,b,more)
  grid([[s.rail(y,sd)-X*sd*inset,V((sd*(s.belt(y)[0]-inset),y,s.belt(y)[1]))] for y in ys],m)
 def frame(s,y,r,m,lift=0):
  n=s.nu;path3([s.arc(y,(i-n)/n)+Z*lift for i in range(2*n+1)],r,m,6)
 def railtube(s,a,b,r,m,sd,more=(),n=8,off=O):
  path3([s.rail(y,sd)+V((off[0]*sd,off[1],off[2])) for y in s.ylist(a,b,more)],r,m,n)
 def belttube(s,a,b,r,m,sd,n=6,dz=0):
  path3([V((sd*s.belt(y)[0],y,s.belt(y)[1]+dz)) for y in s.ylist(a,b)],r,m,n)
 def post(s,y,r,m,sd,lean=0,foot=None):
  p=s.rail(y+lean,sd);b=s.belt(y);tube(p,(sd*b[0],y,b[1]) if foot==None else foot,r,m,8)
def hypot2(a,b):return sqrt(a*a+b*b)
def mkwheel(r,w,rr,style,side,n=40,rim=None,spoke=None,disc=True,lite=False,face=None,capm=None):
 # r tyre radius, w half width, rr rim radius, side +1/-1 = which way the wheel face looks
 rim=rim or metal;spoke=spoke or rim
 if lite:prof=[(-w*.62,rr),(-w,rr+.02),(-w*.93,r-.02),(-w*.6,r),(.6*w,r),(.93*w,r-.02),(w,rr+.02),(.62*w,rr)]
 else:prof=[(-w*.6,rr-.005),(-w,rr+.008),(-w,rr+.045),(-w*.94,r-.027),(-w*.79,r-.004),(-w*.53,r),(.53*w,r),(.79*w,r-.004),(.94*w,r-.027),(w,rr+.045),(w,rr+.008),(.6*w,rr-.005)]
 grid([[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in prof],tire)
 off=side*(w*.62 if face==None else face)
 global LASTW;LASTW=(r,w,rr,side,off)
 if not lite:
  # r-cars: three grooves round the tread and a band on the outer wall (no lettering)
  for g0 in (-.40,0,.40):grid([[(g0*w+e*.0055,(r+.0007)*cos(i*T/n),(r+.0007)*sin(i*T/n)) for i in range(n+1)] for e in (-1,1)],grooves,smooth=False)
  grid([[(side*w*1.004,q*cos(i*T/n),q*sin(i*T/n)) for i in range(n+1)] for q in (rr+.055,rr+.062)],wallm,smooth=False)
 # rim lip and barrel
 ring((side*w*.94,0,0),X,rr,.008,rim,n,5)
 grid([[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in [(side*w*.96,rr),(side*w*.5,.93*rr),(-side*w*.7,.9*rr),(-side*w,.97*rr)]],rim)
 if disc:
  # r-cars: a cross-drilled disc with a dark edge (vented) and a hat out to the hub, behind the spokes
  dn=max(24,n//2+4);di=off-side*.078;R0=rr*.84
  tube((di-side*.012,0,0),(di+side*.012,0,0),R0,discm,dn)
  tube((di-side*.0045,0,0),(di+side*.0045,0,0),R0+.001,drillm,dn,cap=False)
  for j,q in enumerate((.60,.73,.86)):
   for i in range(16):
    g=T*(i+j*.33)/16;c_=X*(di+side*.0128)+(Y*cos(g)+Z*sin(g))*R0*q;u_,v_=perp(X);B.patch([c_+(u_*cos(k*T/6)+v_*sin(k*T/6))*.0068 for k in range(6)],[tuple(range(6))],drillm,False)
  tube((di+side*.012,0,0),(di+side*.040,0,0),rr*.42,hatm,20)
  tube((off-side*.05,0,0),(off-side*.105,0,0),rr*.30,blk,dn)
 else:tube((off-side*.06,0,0),(off-side*.075,0,0),rr*.95,blk,max(12,n//2))
 def spokes(k,profile,m,ns=6,tw=0,pair=0,r0=.03):
  for i in range(k):
   for e in ((-1,1) if pair else (0,)):
    a=T*i/k+e*pair
    def d(t,b=0):
     ang=a+tw*t+b;return Y*cos(ang)+Z*sin(ang)
    pts=[];rad=[]
    for t,ax,tg,dx in profile:
     rr2=r0+(rr-.004-r0)*t;pts.append(X*(off+side*dx)+d(t,-e*pair*t*.6 if pair else 0)*rr2);rad.append((ax,tg))
    path3(pts,rad,m,ns)
 if style=='star5':
  spokes(5,[(0,.018,.05,.012),(.25,.02,.05,.016),(.6,.017,.036,.008),(.88,.015,.03,-.006),(1,.016,.034,-.014)],spoke,8)
  tube((off+side*.004,0,0),(off+side*.03,0,0),.075,spoke,20,.06)
  tube((off+side*.03,0,0),(off+side*.034,0,0),.036,capm or gold,14)
  for i in range(5):
   a=T*(i+.5)/5;p=X*(off+side*.026)+(Y*cos(a)+Z*sin(a))*.055;tube(p,p+X*side*.008,.008,iron,6)
 elif style=='twin5':
  spokes(5,[(0,.015,.02,.01),(.3,.015,.018,.014),(.7,.014,.017,.006),(1,.015,.02,-.012)],spoke,6,pair=.17)
  tube((off+side*.0,0,0),(off+side*.026,0,0),.07,spoke,18,.055);tube((off+side*.026,0,0),(off+side*.03,0,0),.033,capm or blk,12)
 elif style=='pair5':
  # five pairs of straight spokes with flat faces and sharp edges
  q0,q1=.036,rr*.968
  for i in range(5):
   a=T*i/5;d=Y*cos(a)+Z*sin(a);p=X.cross(d)
   for e in (-1,1):
    secs=[]
    for t in (0,.35,.75,1):
     hw=lerp(.0125,.0105,t);c=d*lerp(q0,q1,t)+p*e*lerp(.0185,.036,t);f=off+side*(.012-.004*t-.016*t**4);b=f-side*.022
     secs.append([c+p*u+X*x for u,x in ((-hw,b),(-hw,f-side*.003),(-hw+.003,f),(hw-.003,f),(hw,f-side*.003),(hw,b))])
    grid(secs,spoke,smooth=False)
  tube((off-side*.012,0,0),(off+side*.010,0,0),.062,spoke,20,.058);tube((off+side*.010,0,0),(off+side*.015,0,0),.030,capm or blk,16,.027)
  for i in range(5):
   g=T*(i+.5)/5;p=X*(off+side*.008)+(Y*cos(g)+Z*sin(g))*.044;tube(p,p+X*side*.005,.006,iron,6)
 elif style=='split5':
  # five spokes that fork into two on the way to the rim
  spokes(5,[(0,.020,.044,.006),(.22,.020,.042,.014),(.42,.018,.036,.016),(.52,.008,.016,.010)],spoke,6)
  for i in range(5):
   for e in (-1,1):
    pts=[];rad=[]
    for t,ax,tg,dx,b in [(.30,.017,.018,.015,.03),(.50,.016,.018,.015,.085),(.75,.015,.017,.007,.17),(1,.016,.023,-.012,.235)]:
     g=T*i/5+e*b;pts.append(X*(off+side*dx)+(Y*cos(g)+Z*sin(g))*(.03+(rr-.034)*t));rad.append((ax,tg))
    path3(pts,rad,spoke,6)
  tube((off,0,0),(off+side*.022,0,0),.062,spoke,18,.05);tube((off+side*.022,0,0),(off+side*.026,0,0),.030,capm or blk,12)
  for i in range(5):
   g=T*(i+.5)/5;p=X*(off+side*.006)+(Y*cos(g)+Z*sin(g))*.052;tube(p,p+X*side*.012,.007,iron,6)
 elif style=='ten':
  spokes(10,[(0,.014,.019,.008),(.4,.014,.016,.012),(1,.014,.02,-.012)],spoke,6)
  tube((off+side*.0,0,0),(off+side*.024,0,0),.068,spoke,18,.052);tube((off+side*.024,0,0),(off+side*.028,0,0),.03,capm or blk,12)
 elif style=='seven':
  spokes(7,[(0,.014,.03,.006),(.5,.014,.024,.012),(1,.014,.03,-.01)],spoke,5)
  tube((off,0,0),(off+side*.022,0,0),.066,spoke,14,.05);tube((off+side*.022,0,0),(off+side*.025,0,0),.03,capm or blk,10)
 elif style=='six':
  spokes(6,[(0,.018,.045,.004),(.5,.018,.04,.012),(1,.018,.05,-.012)],spoke,5)
  tube((off,0,0),(off+side*.026,0,0),.085,spoke,14,.065);tube((off+side*.026,0,0),(off+side*.03,0,0),.04,capm or blk,10)
 elif style=='cap':
  tube((off-side*.02,0,0),(off-side*.005,0,0),rr*.97,spoke,max(12,n//2))
  ball((off-side*.004,0,0),(.03,rr*.56,rr*.56),capm or polish,14,6)
  for i in range(8):
   a=T*i/8;p=X*(off-side*.004)+(Y*cos(a)+Z*sin(a))*rr*.78;tube(p,p+X*side*.004,.016,blk,6)
def seat(x,y,z,m,n=12,w=8,sc=1,rec=.14):
 ball((x,y-.344*sc,z+.271*sc),(.234*sc,.096*sc,.376*sc),m,n,w,R(x=rec),.52)
 ball((x,y-.358*sc-.03,z+.63*sc),(.13*sc,.07*sc,.115*sc),m,n,max(4,w-2),k=.6)
 ball((x,y,z),(.247*sc,.353*sc,.081*sc),m,n,max(4,w-2),k=.56)
def steering(parent,pos,name,rim=.172,tilt=-.39,n=28):
 st=pivot('Steering column',parent,pos);st.rotation_euler.x=tilt
 ring(O,Y,rim,.014,blk,n,6);box(O,(.2,.03,.08),leather)
 for sd in (-1,1):tube((sd*.04,0,-.02),(sd*.08,0,-.14),.02,blk,6)
 tube(O,Y*.24,.03,blk,8)
 return st,done(name,st)
def textmesh(txt,pos,sz,m,rot=(pi/2,0,0),font='DIN Alternate Bold.ttf',spacing=1.1):
 # flat glyphs merged into the current batch (no separate object)
 d=bpy.data.curves.new('t','FONT');d.body=txt;d.size=sz;d.space_character=spacing;d.align_x='CENTER';d.align_y='CENTER';d.resolution_u=2
 try:d.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/'+font,check_existing=True)
 except Exception:pass
 ob=bpy.data.objects.new('t',d);sc.collection.objects.link(ob);ob.location=pos;ob.rotation_euler=rot
 dep=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dep));mw=ob.matrix_world.copy()
 if ob.location.length_squared>=0:
  from mathutils import Euler
  mw=Matrix.Translation(V(pos))@Euler(rot).to_matrix().to_4x4()
 vs=[mw@v.co for v in me.vertices]
 B.patch(vs,[tuple(p.vertices) for p in me.polygons],m,False)
 bpy.data.objects.remove(ob,do_unlink=True);bpy.data.meshes.remove(me);bpy.data.curves.remove(d)
def disc(c,axis,r,m,n=16,r2=0,depth=0):
 # filled circle (or annulus) facing axis, at centre c
 c=V(c);w=V(axis).normalized();u,v=perp(w)
 if r2:grid([[c+(u*cos(i*T/n)+v*sin(i*T/n))*q for i in range(n+1)] for q in (r2,r)],m,smooth=False)
 else:B.patch([c+(u*cos(i*T/n)+v*sin(i*T/n))*r for i in range(n)],[tuple(range(n))],m,False)
def roundlamp(c,axis,r,lens,bezel=None,core=None,n=18,depth=.012):
 c=V(c);w=V(axis).normalized()
 if bezel:ring(c,w,r,.007,bezel,n,5)
 disc(c+w*depth*.3,w,r,lens,n,r*.42 if core else 0)
 if core:ball(c+w*depth*.2,(r*.44,)*3,core,n,6)
def export_car(name,meta,folder=None):
 import struct,json
 calipers_();folder=folder or (ROOT.parent/'media');obs=CREATED[:]   # r-cars: the calipers last
 file=open(folder/(name+'.dat'),'wb');lst=[];tris=0
 def matinfo(m):
  c=[int(255*sat((1.055*t**(1/2.4)-.055))) for t in m.diffuse_color[:3]];return (*c,MID.get(m,0))
 def matrix(m):return [round(a,5) for v in m.transposed()[:3] for a in v[:3]]+[round(v,5) for v in m.translation]
 for i,o in enumerate(obs):
  a={'n':o.name,'p':obs.index(o.parent) if o.parent in obs else -1,'m':matrix(o.matrix_basis)};lst.append(a)
  if o.type!='MESH':continue
  d=o.data;d.calc_loop_triangles();d.calc_normals_split();normals=d.loops
  for trans in [False,True]:
   vs={};ind=[]
   for tri in d.loop_triangles:
    m=d.materials[tri.material_index]
    if (MID.get(m,0) in (5,19))!=trans:continue   # r-cars: k 19 lamp covers are drawn with the glass
    color=matinfo(m)
    for k in tri.loops:
     l=normals[k];co=d.vertices[l.vertex_index].co
     q=struct.pack('<hhhbbbBHHBBBB',*(int(round(j*9000)) for j in co),*(int(j*126) for j in l.normal),0,0,65535,*color)
     ind.append(vs.setdefault(q,len(vs)))
   if not ind:continue
   assert len(vs)<65536,(o.name,len(vs))
   a['g' if trans else 's']=[file.tell(),len(vs),len(ind)];tris+=len(ind)//3
   file.write(b''.join(vs));file.write(struct.pack('<'+'H'*len(ind),*ind))
 size=file.tell();file.close()
 meta=dict(meta);meta['optional']={k:[o.name for o in obs].index(v) for k,v in meta.get('optional',{}).items()};meta.update(name=name,tris=tris,bytes=size,parts=lst)
 json.dump(meta,open(folder/(name+'.json'),'w'),separators=(',',':'))
 print('EXPORT',name,'tris',tris,'bytes',size,'parts',len(lst));return tris
