# motion-core audit: a small software renderer for the forged cast (castkit/forge.py sets: .json/.bin/.webp) so single clips and blends can be judged by eye
# without a browser. Painter's algorithm over the look's triangles, colour from the atlas, one light. World: x right, y forward... we keep the engine's model space
# (x to his left hand, y backwards, z up) and place the person at (X, Y, Z) with heading h like the game: 0 = +y.
import json,numpy as np
from PIL import Image,ImageDraw
DT=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4),('m','u1',4)])
class Set:
    def __init__(s,base,look):
        s.I=I=json.load(open(base+'.json'));raw=open(base+'.bin','rb').read();n=I['verts'];s.V=np.frombuffer(raw,DT,n);s.IX=np.frombuffer(raw,'<u4',offset=n*32)
        L=I['looks'][look];s.tall=L['tall'];of=I['outfits'][L['outfit']];rs=list(of) if isinstance(of[0],list) else [of]
        f=I['faces'][L['face']];rs.append(f['range']);h=I['hairdos'].get(L['hairdo']) if L.get('hairdo') else None
        if h:rs.append(h)
        s.T=np.concatenate([s.IX[a:a+c] for a,c in rs if c]).reshape(-1,3)
        at=np.asarray(Image.open(base+'.webp').convert('RGB'),float)/255;uv=s.V['uv'].astype(float)/65535;H,W=at.shape[:2]
        s.col=at[np.clip((uv[:,1]*(H-1)).astype(int),0,H-1),np.clip((uv[:,0]*(W-1)).astype(int),0,W-1)]**1.0
        s.w=s.V['w'].astype(float)/255;s.j=s.V['j'].astype(int);s.p=s.V['p'].astype(float);s.nrm=s.V['n'][:,:3].astype(float)/127
    def skin(s,M):                                   # M (bones,3,4) skinning matrices in model space
        A=np.einsum('vk,vkab->vab',s.w,M[s.j]);P=np.einsum('vab,vb->va',A[...,:3],s.p)+A[...,3];N=np.einsum('vab,vb->va',A[...,:3],s.nrm);return P,N
SC=1.088;CX,FLOOR=1.25,-.238
def place(P,tall,X,Y,Z,h):
    """model space -> world (metres): as motion.js toWorld: a=PI-h"""
    a=np.pi-h;c,d=np.cos(a),np.sin(a);S=SC*tall;x=P[...,0]-CX;y=P[...,1]
    return np.stack([X+(c*x-d*y)*S,Y+(d*x+c*y)*S,Z+(P[...,2]-FLOOR)*S],-1)
def rot_n(N,h):a=np.pi-h;c,d=np.cos(a),np.sin(a);return np.stack([c*N[:,0]-d*N[:,1],d*N[:,0]+c*N[:,1],N[:,2]],-1)
def draw(S,W,N,view,size=(220,300),centre=(0,0,.9),span=2.2,ground=None,marks=()):
    """view 'front' looks along -y (from +y towards the person walking +y), 'side' looks along +x. ground(x,y) for a floor profile line."""
    w,h=size;img=Image.new('RGB',size,(236,234,228));dr=ImageDraw.Draw(img);k=h/span
    if view=='front':u=-(W[:,0]-centre[0]);dep=W[:,1];L=np.array([-.4,.7,.6])
    else:u=W[:,1]-centre[1];dep=-W[:,0];L=np.array([.6,-.4,.7])
    v=W[:,2]-centre[2];X=w/2+u*k;Yp=h/2-v*k
    # floor
    if ground is not None:
        xs=np.linspace(-span,span,200);pts=[]
        for t in xs:
            gx,gy=(centre[0]-t,centre[1]) if view=='front' else (centre[0],centre[1]+t)
            pts.append((w/2+t*k,h/2-(ground(gx,gy)-centre[2])*k))
        dr.line(pts,fill=(120,110,95),width=2)
    for m in marks:                                  # little ticks on the floor, every 25 cm, to judge sliding
        t=m-(centre[1] if view=='side' else 0);dr.line([(w/2+t*k,h/2-(-centre[2])*k-3),(w/2+t*k,h/2-(-centre[2])*k+3)],fill=(90,80,70))
    L=L/np.linalg.norm(L);N=np.nan_to_num(N);sh=np.clip((N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6))@L,0,1)*.7+.35
    T=S.T;d=dep[T].mean(1);o=np.argsort(d)          # dep grows towards the camera: far triangles first
    col=(np.clip(S.col*sh[:,None],0,1)*255).astype(int)
    for t in T[o]:
        c=col[t].mean(0).astype(int);dr.polygon([(X[t[0]],Yp[t[0]]),(X[t[1]],Yp[t[1]]),(X[t[2]],Yp[t[2]])],fill=tuple(c))
    return img
def sheet(rows,label=None):
    W=sum(i.size[0] for i in rows[0]);H=sum(r[0].size[1] for r in rows);out=Image.new('RGB',(W,H+(16 if label else 0)),(255,255,255));y=16 if label else 0
    for r in rows:
        x=0
        for i in r:out.paste(i,(x,y));x+=i.size[0]
        y+=r[0].size[1]
    if label:ImageDraw.Draw(out).text((4,2),label,fill=(0,0,0))
    return out
