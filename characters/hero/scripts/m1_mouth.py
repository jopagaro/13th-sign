"""Mouth and eyelid shapes for the hero's head, computed on the artist's mesh: jaw open, O, EE, blink. Also paints the inside of the mouth.
python3 m1_mouth.py <out>"""
import sys,heapq,math,numpy as np
from PIL import Image,ImageDraw
D=sys.argv[1];h=np.load(D+'/headmesh.npz');v=h['v'];F=h['F'];CX=1.25;x=v[:,0]-CX;y=v[:,1];z=v[:,2];n=len(v)
sm=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
E_=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);L=np.linalg.norm(v[E_[:,0]]-v[E_[:,1]],axis=1);adj=[[] for _ in range(n)]
for (a,b),l in zip(E_,L):adj[a].append((b,l));adj[b].append((a,l))
def geo(seeds,lim=.2):
    d=np.full(n,9.);pq=[(0.,int(s)) for s in seeds]
    for s in seeds:d[s]=0
    while pq:
        dd,i=heapq.heappop(pq)
        if dd>d[i] or dd>lim:continue
        for j,l in adj[i]:
            if dd+l<d[j]:d[j]=dd+l;heapq.heappush(pq,(dd+l,j))
    return d
up=np.where((np.abs(x)<.012)&(z>1.288)&(z<1.297)&(y<-.09))[0];lo=np.where((np.abs(x)<.012)&(z>1.256)&(z<1.268)&(y<-.082))[0]
du=geo(up);dl=geo(lo);print('seeds',len(up),len(lo),'surface distance upper lip -> lower lip %.3f m (straight line about 0.028)'%du[lo].min())
s=du/(du+dl+1e-9);w=sm(.38,.62,s)
w*=sm(.0,-.045,y)                                   # nothing behind the jaw hinge moves
w*=np.where(z<1.236,sm(1.205,1.236,z)*.9+.0,1)      # neck under the chin follows only partly
side=sm(.03,.06,np.abs(x))*sm(1.262,1.285,z);w*=1-side     # cheeks above the jaw line stay with the skull
HY,HZ=-.012,1.335
def jaw(p,deg):
    a=math.radians(deg);q=p.copy();yy=p[:,1]-HY;zz=p[:,2]-HZ;q[:,1]=HY+yy*math.cos(a)-zz*math.sin(a);q[:,2]=HZ+yy*math.sin(a)+zz*math.cos(a);return q
dopen=(jaw(v,11)-v)*w[:,None]
lr=np.exp(-((x/.03)**2+((z-1.278)/.018)**2))*sm(-.055,-.075,y)
dO=dopen*.55+lr[:,None]*np.stack([-.38*x,np.full(n,-.0045),np.zeros(n)],1)
dE=dopen*.22+lr[:,None]*np.stack([.2*x,.003*np.abs(x)/.03,.002*np.abs(x)/.03],1)
# blink: the upper lid slides down over the eyeball
db=np.zeros((n,3));YC,ZC=-.0654,1.3431
for sx in (-1,1):
    xe=x-sx*.0279;yy=y-YC;zz=z-ZC;r3=np.sqrt(xe**2+yy**2+zz**2);th=np.degrees(np.arctan2(zz,-yy));ryz=np.hypot(yy,zz)
    k=(r3<.021)&(yy<-.004)&(th>-4)&(th<72);g=sm(.0185,.011,np.abs(xe))*sm(72,38,th)*sm(.021,.017,r3);t2=np.radians(th-34*g);rr=np.maximum(ryz,np.sqrt(np.maximum(.0139**2-xe**2,0)))
    ny=YC-rr*np.cos(t2);nz=ZC+rr*np.sin(t2);db[k,1]=(ny-y)[k]*np.minimum(g[k]*3,1);db[k,2]=(nz-z)[k]*np.minimum(g[k]*3,1)
    print('lid verts moved',int((k&(g>.05)).sum()))
np.savez(D+'/mouth.npz',open=dopen,O=dO,EE=dE,blink=db,w=w)
# inside of the mouth: dark red
hn=np.load(D+'/hero.npz');U=hn['U'][hn['head']].copy();U[...,0]-=1
G=.0015;gi=np.round(x/G).astype(int)+60;gj=np.round((z-1.2)/G).astype(int);fy=np.full((121,121),9.);ok_=(gi>=0)&(gi<121)&(gj>=0)&(gj<121)
np.minimum.at(fy,(gi[ok_],gj[ok_]),y[ok_]);pad=np.pad(fy,1,constant_values=9.);fy=np.min([pad[1+a_:122+a_,1+b_:122+b_] for a_ in (-1,0,1) for b_ in (-1,0,1)],0)   # most-forward surface near each point
front=np.full(n,9.);front[ok_]=fy[gi[ok_],gj[ok_]]
box=(np.abs(x)<.032)&(z>1.256)&(z<1.30)&(y<-.03)&(y>front+.006);tri=box[F].all(1);im=Image.open(D+'/face-nomouth.png').convert('RGB');S=im.size[0];dr=ImageDraw.Draw(im)
for uv,f in zip(U[tri],F[tri]):
    dp=np.clip((-v[f,1].mean()-.045)/.04,0,1);c=(int(38+60*dp),int(10+16*dp),int(12+16*dp));dr.polygon([(float(a)*S,float(1-b)*S) for a,b in uv],fill=c,outline=c)
im.save(D+'/face.png');print('mouth-interior triangles painted',int(tri.sum()),'| jaw weight: full on',int((w>.9).sum()),'partial',int(((w>.05)&(w<=.9)).sum()))
