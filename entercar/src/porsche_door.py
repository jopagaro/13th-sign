"""Splits the race demo's 911 into a body and a separate, hinged driver's door, and gives it a cabin that can be looked into.
Run from anywhere:  python3 src/porsche_door.py
Reads ../game/media (never writes there). Writes media/porsche.bin + media/porsche.json:
  one vertex buffer (16 bytes: int16 x,y,z = metres * 9000; int8 normal * 126; pad; uint8 r,g,b; uint8 kind), one uint32 index buffer,
  and for each of "body" and "door" the ranges [first index, count] of its opaque and glass triangles.
The outside is the race car's own surface, cut, not remodelled: closed, it looks the same.
Car space: metres, +Y forward, +Z up, origin on the ground under the middle of the car; the driver sits at x = -0.34."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from carlib import *
np.seterr(all='ignore')
PAINT=(118,20,41,4);BLK=(17,15,26,0);DARK=(13,12,17,0);METAL=(129,125,131,2);IRON=(68,67,78,3);SADDLE=(152,101,73,8);HIDE=(36,31,42,8);BROWN=(87,43,28,0);CARPET=(31,26,28,0);SEAM=(128,84,60,8);MAT=(46,40,40,0);STITCH=(95,63,52,0);LINING=(62,54,50,0);RUBBER=(14,13,18,1)
# motion-interior (w3, 23 Dec): the cabin is ../../cars/src/cabin911.py's (the race rig's too): seats, dash, binnacle and gauges, wheel, console, trims.
# This file keeps its own door card (in the cabin's colours, and mirrored onto the right door), sill, floor, pedals and headliner. EC_OLDCABIN=1: the old one.
import os,importlib.util
CAB=not os.environ.get('EC_OLDCABIN')
if CAB:
    _sp=importlib.util.spec_from_file_location('cabin911',Path(__file__).resolve().parents[2]/'cars'/'src'/'cabin911.py');cabin911=importlib.util.module_from_spec(_sp);_sp.loader.exec_module(cabin911)
    SADDLE=cabin911.HIDE;BROWN=cabin911.PIPE[:3]+(0,);CARPET=cabin911.CARPET[:3]+(0,);MAT=cabin911.MAT[:3]+(0,);LINING=cabin911.LINER[:3]+(0,);STITCH=(74,40,26,0);HIDE=(30,26,28,8)
    MATT={cabin911.CARPET,cabin911.MAT,cabin911.LINER}   # here the street lights kind 8 as it is (no gamma): carpet and headliner go through the car material (kind 0), as they did
# the opening, in car space
Y0,Y1,Z0=-.6255,.6265,.283          # edges of the door's skin
B0,B1,BZ=-.6345,.6355,.2765         # edges left on the body (the race car's dark seam lines fill the gap)
HINGE=(-.735,.650);OPEN=55          # hinge axis (x, y) and how far the door swings, degrees
INNER=-.665                         # the plane of the door's inner steel
T=2*np.pi

# ---------- small mesh kit ----------
class Mesh:
    def __init__(s):s.t=[]
    def add(s,P,N,C):
        P=np.asarray(P,float).reshape(-1,3,3);N=np.asarray(N,float).reshape(-1,3,3)
        C=np.broadcast_to(np.asarray(C),(len(P),4));s.t.append((P,N,C));return s
    def all(s):return tuple(np.concatenate([x[k] for x in s.t]) for k in range(3))
    def quad(s,a,b,c,d,col,out=None):
        a,b,c,d=(np.asarray(v,float) for v in (a,b,c,d));n=np.cross(c-a,d-b);l=np.linalg.norm(n)
        if l<1e-12:return
        n/=l
        if out is not None and n@np.asarray(out,float)<0:a,b,c,d=d,c,b,a;n=-n
        s.add([[a,b,c],[a,c,d]],np.tile(n,(2,3,1)),col)
    def box(s,x0,x1,y0,y1,z0,z1,col,skip=''):
        c=lambda i,j,k:((x0,x1)[i],(y0,y1)[j],(z0,z1)[k])
        F={'-x':((0,0,0),(0,0,1),(0,1,1),(0,1,0),(-1,0,0)),'+x':((1,0,0),(1,1,0),(1,1,1),(1,0,1),(1,0,0)),'-y':((0,0,0),(1,0,0),(1,0,1),(0,0,1),(0,-1,0)),'+y':((0,1,0),(0,1,1),(1,1,1),(1,1,0),(0,1,0)),'-z':((0,0,0),(0,1,0),(1,1,0),(1,0,0),(0,0,-1)),'+z':((0,0,1),(1,0,1),(1,1,1),(0,1,1),(0,0,1))}
        for k,(a,b,d,e,n) in F.items():
            if k not in skip.split():s.quad(c(*a),c(*b),c(*d),c(*e),col,n)
    def grid(s,R,col,flip=False):
        """rows of points -> smooth sheet"""
        R=np.asarray(R,float);du=np.gradient(R,axis=1);dv=np.gradient(R,axis=0)
        if np.allclose(R[:,0],R[:,-1]):du[:,0]=du[:,-1]=(R[:,1]-R[:,-2])/2
        n=np.cross(du,dv);l=np.linalg.norm(n,axis=2,keepdims=True)
        for j in (0,-1):      # pinched ends take the next row's direction
            bad=l[j,:,0]<1e-9
            if bad.any():n[j,bad]=R[j,bad]-R[1 if j==0 else -2].mean(0);l=np.linalg.norm(n,axis=2,keepdims=True)
        n/=np.maximum(l,1e-12)
        if flip:n=-n
        a,b,c,d=(R[:-1,:-1],R[:-1,1:],R[1:,1:],R[1:,:-1]);na,nb,nc,nd=(n[:-1,:-1],n[:-1,1:],n[1:,1:],n[1:,:-1])
        P=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);N=np.concatenate([np.stack([na,nb,nc],2).reshape(-1,3,3),np.stack([na,nc,nd],2).reshape(-1,3,3)])
        if flip:P=P[:,::-1];N=N[:,::-1]
        s.add(P,N,col)
    def path(s,pts,r,col,n=8):
        pts=np.asarray(pts,float);rows=[];u=None
        for i,p in enumerate(pts):
            w=pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)];w/=np.linalg.norm(w)
            if u is None:u=np.cross(w,[0,0,1.] if abs(w[2])<.92 else [0,1.,0]);u/=np.linalg.norm(u);v=np.cross(w,u)
            else:v=np.cross(w,u);v/=np.linalg.norm(v);u=np.cross(v,w)
            ra,rb=r if isinstance(r,tuple) else (r,r);rows.append([p+u*ra*np.cos(T*j/n)+v*rb*np.sin(T*j/n) for j in range(n+1)])
        s.grid(rows,col)
        for k,q in ((0,-1),(-1,1)):     # flat ends
            c=np.mean(rows[k][:-1],0);w=q*(pts[-1]-pts[-2] if k else pts[1]-pts[0]);w=w/np.linalg.norm(w)
            for j in range(n):s.quad(c,rows[k][j],rows[k][j+1],rows[k][j+1],col,w) if 0 else s.add([[c,rows[k][j],rows[k][j+1]]],np.tile(w,(1,3,1)),col)
    def ball(s,c,r,col,n=20,w=12,k=1,rot=None):
        """superellipsoid; small k gives a padded, rounded box"""
        pw=lambda x:np.sign(x)*np.abs(x)**k
        a=np.linspace(0,T,n+1);b=np.linspace(-.5,.5,w+1)[:,None]*np.pi
        P=np.stack([r[0]*pw(np.cos(a)*np.cos(b)),r[1]*pw(np.sin(a)*np.cos(b)),r[2]*pw(np.sin(b))*np.ones_like(a)],2)
        if rot is not None:P=P@np.asarray(rot).T
        s.grid(P+np.asarray(c,float),col)
def rotx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def split(tri,ax,v):
    """cuts triangles at the plane coordinate[ax] = v -> (below, above)"""
    P,N,C=tri;d=P[:,:,ax]-v;lo=(d<=0).all(1);hi=(d>=0).all(1)&~lo;res=[[(P[lo],N[lo],C[lo])],[(P[hi],N[hi],C[hi])]]
    for i in np.where(~lo&~hi)[0]:
        for side,sg in ((0,-1),(1,1)):
            poly=[]
            for k in range(3):
                a,b=k,(k+1)%3;da,db=d[i,a]*sg,d[i,b]*sg
                if da>=0:poly.append((P[i,a],N[i,a]))
                if da*db<0:t=da/(da-db);poly.append((P[i,a]+(P[i,b]-P[i,a])*t,N[i,a]+(N[i,b]-N[i,a])*t))
            for k in range(1,len(poly)-1):
                q=[poly[0],poly[k],poly[k+1]];res[side].append((np.array([[x[0] for x in q]]),np.array([[x[1] for x in q]]),C[i:i+1]))
    return tuple(tuple(np.concatenate([r[k] for r in R]) for k in range(3)) for R in res)
pick=lambda tri,m:tuple(x[m] for x in tri)
cat=lambda *L:tuple(np.concatenate([l[k] for l in L]) for k in range(3))
def window(tri,y0,y1,z0):
    """-> (inside y0..y1 above z0, outside)"""
    a,b=split(tri,1,y0);b,c=split(b,1,y1);lo,hi=split(b,2,z0);return hi,cat(a,c,lo)

# ---------- the race car, taken apart ----------
dials=0;body,door,bodyg,doorg=Mesh(),Mesh(),Mesh(),Mesh();skin=None
def ratio(y):
    """height z at which the roof's edge stands over y, and its x (both from the race car's roofline)"""
    bez=lambda t:[-.654*(1-t)**3-.561*3*t*(1-t)**2-.577*3*t*t*(1-t)-.573*t**3,-1.594*(1-t)**3-.594*3*t*(1-t)**2-.418*3*t*t*(1-t)+.074*t**3,.794*(1-t)**3+1.431*3*t*(1-t)**2+1.293*3*t*t*(1-t)+1.256*t**3]
    if y>.074:f=(y-.074)/(.717-.074);return np.array([-.573-.109*f,y,1.256-.461*f])
    lo,hi=0,1
    for _ in range(40):m=(lo+hi)/2;lo,hi=(m,hi) if bez(m)[1]<y else (lo,m)
    return np.array([bez(lo)[0],y,bez(lo)[2]])
for i,key,P,N,C in load():
    tri=(P,N,C)
    if key=='g':
        fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12);cen=P.mean(1)
        m=(abs(fn[:,0])>.8)&(cen[:,0]<-.5)&(cen[:,1]>-.41);bodyg.add(*pick(tri,~m));g=pick(tri,m)
        doorg.add(*window(g,-.376,.604,0)[0]);continue
    if CAB and i in (12,13,14,15):continue                                            # motion-interior: the rig's old cabin goes; ../../cars/src/cabin911.py's comes in below
    if i<10 or i>15:body.add(*tri);continue
    if i==14:body.add(*tri);continue
    l=comps(P,C)
    for c in range(l.max()+1):
        t=pick(tri,l==c);q=t[0].reshape(-1,3);a,b=q.min(0),q.max(0);left=b[0]<-.45
        if i==10 and c in (0,1,2,11,12):door.add(*t)                                   # mirror, handle and its recess
        elif i==10 and c==5:                                                         # the body shell: cut both doors' inner ledges, hang the left skin on the door
            L,Rr=split(t,0,-.5);hi,out=window(L,Y0,Y1,Z0);keep,_=split(hi,0,INNER);skin=keep
            _,o2=window(L,B0,B1,BZ);body.add(*o2)
            hiR,outR=window(Rr,B0,B1,.5);keepR=split(hiR,0,.66)[1];body.add(*outR);body.add(*keepR)
        elif i==10 and c in (8,10):
            hi,_=window(t,Y0,Y1,0);door.add(*hi);_,o=window(t,B0,B1,0);body.add(*o)                  # rub strip along the flank
        elif i==10 and c==78:pass                                                    # the solid block that filled the cabin floor: rebuilt below with a footwell
        elif i==11 and c==0:
            hi,_=window(t,Y0,Y1,0);door.add(*hi);_,o=window(t,B0,B1,0);body.add(*o)                  # ledge under the side window
        elif i==11 and c==4:
            hi,_=window(t,-.40,.61,0);door.add(*hi);_,o=window(t,-.41,.62,0);body.add(*o)                # belt rail
        elif i==11 and c==6:door.add(*t)                                             # quarterlight post
        elif i==12 and len(t[0])==2 and C[l==c][0][0]>250:                              # the dials are a picture in the race: drawn here as discs, rings, ticks and needles
            m=(a+b)/2;m[1]=a[1];body.quad(*[(m[0]+u*.052,m[1],m[2]+v*.052) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],DARK,(0,-1,0))
            ring=lambda r,w,y,col,n=28,a0=0,a1=T:[body.quad(*[(m[0]+q*np.cos(h),m[1]-y,m[2]+q*np.sin(h)) for q,h in ((r,g),(r+w,g),(r+w,g2),(r,g2))],col,(0,-1,0)) for g,g2 in zip(np.linspace(a0,a1,n+1)[:-1],np.linspace(a0,a1,n+1)[1:])]
            ring(.044,.004,.004,METAL);ring(0,.044,.002,(15,15,17,0))
            for g in np.linspace(-.7,np.pi+.7,11):ring(.033,.007,.003,(196,192,172,0),1,g-.035,g+.035)
            g=.9+dials*.55;dials+=1;ring(.002,.030,.0036,(206,92,40,0),1,g-.05,g+.05);ring(0,.006,.0042,BLK,12)
        elif i==12 and c==7 or i==12 and abs(a[2]-.33)<.004 and b[1]>.2 and len(t[0])==320:pass          # cushions: rebuilt lower
        elif left and i in (12,15) and c in ((0,1,2) if i==12 else (0,1,2,5)):
            if i==12 and c==0:body.add(*split(t,1,-.64)[0])                          # side wall: only behind the door
            elif c in (0,2) or i==15:
                if not(i==15 and c==5):body.add(*split(t,1,-.64)[0])
        else:body.add(*t)

# ---------- door ----------
door.add(*skin)
def edge(tri,ax,v,eps=1e-6):
    """segments of the cut edge lying in the plane coordinate[ax] = v"""
    P=tri[0];out=[]
    for k in range(3):
        a,b=P[:,k],P[:,(k+1)%3];m=(abs(a[:,ax]-v)<eps)&(abs(b[:,ax]-v)<eps)&(np.linalg.norm(a-b,axis=1)>1e-5);out+=list(zip(a[m],b[m]))
    return out
def outline(ax,v):
    s=edge(skin,ax,v);s=[(p,q) if p[2]+p[1]<q[2]+q[1] else (q,p) for p,q in s];return s
def returned(M,segs,x1,out,col):
    for p,q in segs:M.quad(p,q,[x1,q[1],q[2]],[x1,p[1],p[2]],col,out)
returned(door,outline(1,Y0),INNER,(0,-1,0),PAINT);returned(door,outline(1,Y1),INNER,(0,1,0),PAINT);returned(door,outline(2,Z0),INNER,(0,0,-1),PAINT)
ZT=.792
door.quad((INNER,Y0,Z0),(INNER,Y1,Z0),(INNER,Y1,ZT),(INNER,Y0,ZT),PAINT,(1,0,0))
# door card: vinyl panel, padded roll, leather band, pocket, armrest, pull, lever and window winder. Nothing of it reaches behind y = -0.40, where the B post stands
_n0=len(door.t)
door.ball((INNER+.004,.095,.535),(.014,.485,.215),HIDE,28,10,k=.22)
door.ball((-.645,.095,.752),(.027,.490,.024),HIDE,24,10,k=.4)
door.ball((-.648,.055,.706),(.020,.445,.024),BROWN,24,8,k=.35)
door.ball((-.640,.050,.470),(.026,.430,.118),SADDLE,32,12,k=.34)
door.ball((-.634,.050,.592),(.033,.436,.014),HIDE,28,8,k=.45)
for y in np.linspace(-.30,.40,8):door.path([(-.6125,y,.375),(-.6110,y,.47),(-.6125,y,.565)],.0016,STITCH,5)
door.ball((-.632,-.195,.655),(.036,.175,.022),HIDE,24,10,k=.45)
PULL=(-.597,.085,.668)
door.path([(-.640,-.035,.652),(-.612,-.030,.660),(-.598,.0,.668),(-.594,.085,.672),(-.598,.170,.668),(-.612,.200,.660),(-.640,.205,.652)],(.009,.013),HIDE,10)
for y in (-.035,.205):door.ball((-.642,y,.652),(.010,.017,.019),METAL,14,8)
door.ball((-.646,.300,.690),(.010,.034,.016),METAL,14,8,k=.6);door.path([(-.640,.300,.692),(-.628,.272,.692),(-.626,.245,.690)],.005,METAL,8)
door.ball((-.638,.330,.545),(.012,.024,.024),METAL,16,8);door.path([(-.627,.330,.545),(-.620,.300,.500),(-.618,.286,.478)],.0055,METAL,8);door.ball((-.604,.284,.474),(.016,.012,.012),BLK,12,8)
door.path([(INNER+.006,y,.784) for y in np.linspace(-.385,.590,9)],(.004,.010),METAL,6)
if CAB:   # motion-interior: the same card, mirrored, on the passenger's door (the rig's card that stood there has gone with its old cabin)
    for P_,N_,C_ in door.t[_n0:]:body.add(P_[:,::-1]*[-1,1,1],N_[:,::-1]*[-1,1,1],C_)
    body.quad((-INNER,Y0,Z0),(-INNER,Y1,Z0),(-INNER,Y1,ZT),(-INNER,Y0,ZT),PAINT,(-1,0,0))
# perimeter seal, latch and hinge leaves
door.path([(INNER-.006,-.600,.772),(INNER-.004,-.606,.5),(INNER-.004,-.596,.325),(INNER-.004,-.560,.303),(INNER-.004,.565,.303),(INNER-.004,.604,.335),(INNER-.004,.606,.772)],.0065,RUBBER,6)
door.box(-.742,-.690,Y0-.004,Y0+.03,.585,.665,IRON);door.ball((-.716,Y0-.006,.625),(.016,.007,.022),METAL,12,8)
for z in (.38,.66):door.box(-.742,-.712,Y1-.01,.645,z-.032,z+.032,IRON)
# window frame, just inside the body's own black seal
wy=[-.376,-.30,-.2,-.1,0,.06,.11,.2,.3,.4,.5,.604];f=[]
for y in wy:
    q=ratio(y);n=np.array([-.583,-.813]) if y>.10 else np.array([0,-1.]) if y<.05 else np.array([-.3,-.954]);p=np.array([y,q[2]])+n*.046
    if y==.604:p=np.array([.604,ratio(.604+.027)[2]-.037])
    f.append(p)
def wx(y,z):q=ratio(y);return q[0]+(-.687-q[0])*np.clip((q[2]-z)/(q[2]-.798),0,1)
f=[(-.399,.80)]+[tuple(p) for p in f]+[(.604,.80)];fr=[(wx(y,z)-.002,y,z) for y,z in f]
door.path(fr,(.011,.011),BLK,8);door.path([(x-.010,y,z) for x,y,z in fr],.0035,IRON,6)
# the glass is trimmed to the frame
gl=doorg.all();keep=[];zt=lambda y:np.interp(y,[p[0] for p in f[1:-1]],[p[1] for p in f[1:-1]])
P=gl[0].copy();top=np.array([zt(y) for y in P[:,:,1].ravel()]).reshape(P.shape[:2]);over=P[:,:,2]>top;P[:,:,2]=np.where(over,top,P[:,:,2])
P[:,:,0]=np.where(over,np.array([wx(y,z) for y,z in zip(P[:,:,1].ravel(),P[:,:,2].ravel())]).reshape(top.shape),P[:,:,0]);doorg.t=[(P,gl[1],gl[2])]

# ---------- what the open door shows of the body ----------
bskin=[(p,q) for p,q in outline(1,Y0)]
def shut(y,segs,x1,out):returned(body,[(np.r_[p[0],y,p[2]],np.r_[q[0],y,q[2]]) for p,q in segs],x1,out,PAINT);z0=min(p[2] for p,q in segs);xx=segs[0][0][0];body.quad((xx,y,BZ-.01),(x1,y,BZ-.01),(x1,y,z0),(xx,y,z0),PAINT,out)
shut(B0,outline(1,Y0),-.60,(0,1,0));shut(B1,outline(1,Y1),-.60,(0,-1,0))
body.box(-.655,-.60,B0,-.412,.235,.797,PAINT);body.box(-.606,-.596,-.66,-.405,.235,.79,HIDE)        # B post under the quarter window, trimmed inside
body.box(-.80+.02,-.655,B0,B1,BZ-.03,BZ,PAINT,'-z -x');body.box(-.655,-.590,-.63,.65,.235,.315,PAINT)   # sill: low outside, a raised inner lip
body.ball((-.622,.0,.317),(.032,.50,.005),METAL,24,6,k=.2)
for y in np.linspace(-.40,.40,17):body.ball((-.622,y,.3215),(.024,.006,.002),RUBBER,10,4,k=.5)
body.path([(-.661,-.425,.790),(-.661,-.425,.345),(-.661,-.400,.322),(-.661,.585,.322),(-.661,.618,.350),(-.661,.622,.76)],.007,RUBBER,6)
sl=[(wx(y,z)+.026,y,z+.012) for y,z in f[1:-1]];body.path([(-.655,-.425,.80)]+sl+[(-.660,.640,.80)],.006,RUBBER,6)      # seal round the window opening
body.box(-.742,-.690,B0-.006,B0+.0015,.580,.670,IRON);body.path([(-.716,B0,.632),(-.716,B0+.006,.632)],.012,METAL,10)     # striker
for z in (.38,.66):body.path([(HINGE[0],HINGE[1]-.004,z-.04),(HINGE[0],HINGE[1]-.004,z+.04)],.0095,IRON,10)
body.path([(-.70,B1+.004,.52),(-.690,.60,.52)],.006,IRON,6)
# underbody and cabin tub
for y0,y1 in ((-1.98,-.72),(.92,1.98)):body.box(-.564,.564,y0,y1,.165,.525,BLK)
body.box(-.600,.600,-.72,.92,.165,.235,BLK,'+z');body.quad((-.60,-.72,.236),(.60,-.72,.236),(.60,.80,.236),(-.60,.80,.236),CARPET,(0,0,1))
body.quad((-.60,.78,.236),(.60,.78,.236),(.60,.90,.46),(-.60,.90,.46),CARPET,(0,-1,1));body.quad((-.60,.90,.46),(.60,.90,.46),(.60,.88,.84),(-.60,.88,.84),DARK,(0,-1,0))
body.box(-.655,-.585,.65,.92,.235,.79,CARPET);body.box(.585,.655,-.72,.92,.235,.392,CARPET);body.box(.585,.655,.65,.92,.39,.79,CARPET)
body.quad((-.60,-.721,.23),(.60,-.721,.23),(.60,-.721,.53),(-.60,-.721,.53),CARPET,(0,1,0))
if not CAB:body.ball((0,.10,.33),(.105,.83,.115),CARPET,24,10,k=.35)                                  # tunnel under the race car's leather one
for s in (-1,1):
    x=.346*s
    body.ball((x,.42,.243),(.205,.28,.007),MAT,24,6,k=.25)                                            # floor mat
    if CAB:continue                                                                                   # motion-interior: the cabin's own seats below
    # cushion: low and raked, side bolsters, piping, runners
    body.ball((x,-.125,.268),(.170,.315,.048),SADDLE,30,14,k=.5,rot=rotx(.13))
    for k in (-1,1):
        body.ball((x+k*.192,-.125,.292),(.047,.315,.060),SADDLE,18,12,k=.62,rot=rotx(.13))
        body.path([(x+k*.145,-.40,.283),(x+k*.146,-.2,.306),(x+k*.146,0,.332),(x+k*.138,.14,.344)],.0024,SEAM,6)
        body.box(x+k*.17-.012,x+k*.17+.012,-.40,.22,.236,.252,IRON)
    for j in range(-2,3):body.path([(x+j*.052,-.36,.291),(x+j*.052,-.1,.3265),(x+j*.052,.12,.353)],.0014,SEAM,6)
    body.ball((x,-.395,.430),(.185,.075,.16),HIDE,20,10,k=.5,rot=rotx(.16))
# dash underside, column shroud, three hanging pedals, handbrake
body.quad((-.62,.515,.685),(.62,.515,.685),(.62,.88,.62),(-.62,.88,.62),DARK,(0,0,-1))
body.ball((-.337,.50,.745),(.052,.13,.050),BLK,18,10,k=.6,rot=rotx(-.39))
body.path([(-.385,.400,.800),(-.470,.385,.812)],.006,BLK,8);body.path([(-.290,.400,.800),(-.205,.385,.812)],.006,BLK,8)
for x,w in ((-.455,.030),(-.345,.030),(-.235,.024)):
    body.path([(x,.80,.60),(x,.745,.45),(x,.725,.385)],.007,IRON,8);body.ball((x,.718,.378),(w,.010,.040),RUBBER,14,8,k=.4,rot=rotx(-.5))
if not CAB:body.path([(.045,-.28,.45),(.045,-.12,.50),(.045,-.03,.520)],.011,IRON,10);body.ball((.045,.015,.529),(.015,.06,.015),BLK,14,8,rot=rotx(.2))
# headlining under the race car's roof skin, and the lamp in it
for i,key,P,N,C in load():
    if i==11 and key=='s':
        l=comps(P,C)
        for c in range(l.max()+1):
            t=P[l==c]
            if len(t)==960 and t[:,:,1].max()<.2:
                n=N[l==c];u=np.sign(n[...,2:3]);Q=t-n*u*.02;Q[...,0]*=.985;body.add(Q[:,::-1],-(n*u)[:,::-1],LINING)
body.ball((-.10,-.27,1.308),(.045,.028,.009),METAL,18,8,k=.6);DOME=(-.10,-.27,1.297)
body.ball((-.10,-.27,1.303),(.036,.020,.010),(252,236,200,7),18,8,k=.6)
# motion-interior: the cabin (cars/src/cabin911.py) without the floor, the pedals and the headliner this file makes for its own body; the gauges' ticks
# are drawn here (the race paints them on with its dial picture) and glow with the lamps, as the needles do (kind 7)
if CAB:
    G_,DIALS_=cabin911.build(floor=False,cards=False,liner=False,under=False)
    def cab_(P_,N_,C_):
        C_=C_.copy();m_=np.array([tuple(c) in MATT for c in C_.tolist()],bool);C_[m_,3]=0;return P_,N_,C_
    for g_ in ('tub','seats','roof'):body.add(*cab_(*cabin911.tris(G_[g_])))
    (pv_,ang_)=cabin911.PIVOT;body.add(*cab_(*cabin911.tris(G_['wheel'],rotx(ang_),pv_)))
    for d_ in DIALS_:
        m=np.array(d_['c']);r_=d_['r']
        for j_,g in enumerate(np.linspace(-.7,np.pi+.7,11)):
            q0,q1=r_*(.62 if j_%2==0 else .68),r_*.80;e=.045 if j_%2==0 else .03
            body.quad(*[(m[0]+q*np.cos(h),m[1]-.0012,m[2]+q*np.sin(h)) for q,h in ((q0,g-e),(q1,g-e),(q1,g+e),(q0,g+e))],(58,54,44,7),(0,-1,0))

# ---------- write ----------
blob=[];idx=[];out={};nv=ni=0
for name,S,Gl in (('body',body,bodyg),('door',door,doorg)):
    r={}
    for part,M in (('opaque',S),('glass',Gl)):
        P,N,C=M.all();P=P.reshape(-1,3);N=N.reshape(-1,3);N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);v=np.zeros(len(P),np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('c','u1',4)]))
        v['p']=np.round(P*9000);v['n']=np.round(N*126);v['c']=np.repeat(C,3,0);u,inv=np.unique(v.view('V14') if v.dtype.itemsize==14 else v,return_inverse=True)
        r[part]=[ni,len(inv)];blob.append(np.frombuffer(u.tobytes(),v.dtype));idx.append(inv.ravel()+nv);nv+=len(u);ni+=len(inv)
    out[name]=r
V=np.concatenate(blob);w=np.zeros(len(V),np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('c','u1',4),('x','u1',2)]))
for k in 'pnc':w[k]=V[k]
# 16-byte stride: x y z (6), nx ny nz 0 (4), r g b kind (4, at offset 10), 2 spare
buf=np.zeros((len(V),16),np.uint8);raw=np.frombuffer(V.tobytes(),np.uint8).reshape(len(V),-1);buf[:,:9]=raw[:,:9];buf[:,10:14]=raw[:,10:14]
(here/'media'/'porsche.bin').write_bytes(buf.tobytes()+np.concatenate(idx).astype('<u4').tobytes())
ph=V['p']/9000;info={'verts':len(V),'indices':ni,**out,'hinge':list(HINGE),'open':OPEN,'handle':[-.818,-.46,.698],'pull':list(PULL),'dome':list(DOME),'head':[[-.645,2.02,.69],[.645,2.02,.69]],'tail':[[-.589,-2.12,.563],[.589,-2.12,.563]],'min':ph.min(0).round(3).tolist(),'max':ph.max(0).round(3).tolist()}
(here/'media'/'porsche.json').write_text(json.dumps(info));print(info,len(buf)*16//1024+ni*4//1024,'kB')
