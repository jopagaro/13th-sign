"""The new cast in the street races: riders on the motorcycles, drivers in the cars and people on the pavements, made from the cast's models.
   python3 -B castkit/race.py <folder with the cast's .glb models> [vera] [eli] ...      without a name: everybody
writes racekit/media/cast/<name>.json, .bin, .webp, read by racekit/rider.js and packed by racekit/pack.py (only the people a road needs). Afterwards build the roads again.
Everybody keeps the skeleton, proportions, clothes and face of the model. The mesh is stored in the pose of the model's own clip (Ride, Drive), so that the race bends it only a little further;
fingers are curled round a handlebar or a wheel rim. Kit axes: x right, y forward, z up, metres. A rider's bones are driven live by riderBones() in rider.js from J, the joints at rest;
a driver sits in the 911's own coordinates (a car with another wheel says in its json how far to move them, `seat`) in five poses with the wheel turned from left to right."""
import sys,warnings
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True;warnings.filterwarnings('ignore')
from forge import *
from PIL import ImageFilter
np.seterr(all='ignore')
OUT=Path(__file__).parent.parent/'racekit/media/cast';B=np.array([[-1,0,0],[0,0,1],[0,1,0]],float)
SIDES='LR'
BONES=['pelvis','spine','chest','neck','head','lid','visor','tail1','tail2','tail3']+[n+s for n in('clav','uparm','fore','hand','fing','tip','thumb','thigh','shin','foot','toe') for s in SIDES];BI={n:i for i,n in enumerate(BONES)}
def bone_of(n):
    m=re.match(r'(.+)\.([LR])$',n);b,s=(m[1],m[2]) if m else (n,'')
    if b.startswith('Pony'):return 'tail'+n[-1]
    b={'Root':'pelvis','Hips':'pelvis','Spine':'spine','Chest':'chest','Neck':'neck','Visor':'visor','Lid':'lid','Clavicle':'clav','UpperArm':'uparm','Forearm':'fore','Hand':'hand','Index':'fing','Middle':'fing','Ring':'fing','Little':'fing','Thumb':'thumb','Thigh':'thigh','Shin':'shin','Foot':'foot','Toe':'toe'}.get(b,'head')
    return b if b in('head','lid') else b+s
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def about(a,t):
    x,y,z=unit(a);c,s=np.cos(t),np.sin(t);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
class Body:
    """a model: its joints at rest in kit axes, its hands' own axes, and its pieces"""
    def __init__(s,f):
        g=s.g=Glb(f);s.n=g.jn;s.i={n:k for k,n in enumerate(s.n)};s.par=g.par;s.p=g.rest@B.T;s.pieces=[]
        for p in g.g['meshes'][0]['primitives']:
            a=p['attributes'];m=g.g['materials'][p['material']];pb=m['pbrMetallicRoughness'];f0=np.array(pb.get('baseColorFactor',[1,1,1,1])[:3],float);n=g.g['accessors'][a['POSITION']]['count'];col=g.acc(a['COLOR_0'])[:,:3].astype(float) if 'COLOR_0' in a else None;im=None
            if 'baseColorTexture' in pb:
                v=g.g['bufferViews'][g.g['images'][g.g['textures'][pb['baseColorTexture']['index']]['source']]['bufferView']];im=np.asarray(Image.open(io.BytesIO(g.b[g.o+v.get('byteOffset',0):][:v['byteLength']])).convert('RGB'),float)/255
                if min(f0)<.999:im=srgb(np.clip(lin(im)*f0,0,1))
            if im is not None and col is not None:        # a pale picture coloured by its corners: the colour goes into the picture, light and dark stay in the corners
                c=np.median(col,0);c=c/max(c.max(),1e-6) if c.max()>.5 else c;im=srgb(np.clip(lin(im)*c,0,1));col=np.clip(col/np.maximum(c,1e-4),0,1)
            W=g.acc(a['WEIGHTS_0']).astype(float)
            s.pieces.append(dict(name=m['name'],P=g.acc(a['POSITION']).astype(float)@B.T,N=g.acc(a['NORMAL']).astype(float)@B.T,uv=striped(m['name'],g,a,g.acc(a['POSITION']).astype(float),np.clip(g.acc(a['TEXCOORD_0']).astype(float),0,1)),im=im,C=(np.ones((n,3)) if im is not None else np.tile(f0,(n,1))) if col is None else col*(1 if im is not None else f0),
              W=W/W.sum(1,keepdims=True),J=g.acc(a['JOINTS_0']).astype(int),T=g.acc(p['indices'])[:,0].astype(int).reshape(-1,3),rough=pb.get('roughnessFactor',1),metal=pb.get('metallicFactor',0)))
        s.hand={}
        for d in SIDES:
            w=s.p[s.i['Hand.'+d]];f=[s.p[s.i[q+'.'+d]] for q in('Index','Middle','Ring','Little')];k=np.mean(f,0);F=unit(k-w);A=f[0]-f[3];A=unit(A-F*(A@F));b=np.cross(F,A);b*=np.sign(b[0]*(-1 if d=='L' else 1));s.hand[d]=dict(w=w,k=k,f=F,a=A,b=b,len=float(np.linalg.norm(k-w)))
    def clip(s,name,t=0):
        """turns and places of the joints, in kit axes"""
        S,_=s.g.skin(name,8);S=S[t];G=B@S[:,:,:3]@B.T;T=np.einsum('jab,jb->ja',G,s.p)+S[:,:,3]@B.T;return G,T
    def curl(s,r,thumb=(0,0,0)):
        """fingers bent round a tube of radius r (to the middle of the finger): from the knuckles on, each length of finger goes on along the circle. Then their bones have the hand's own turn at rest.
        The outer half of each finger gets the bone `tip`, so that a hand off the bar can open"""
        s.r=r
        for d in SIDES:
            h=s.hand[d];F=[s.i[q+'.'+d] for q in('Index','Middle','Ring','Little')];th=s.i['Thumb.'+d];Rt=about(h['f'],thumb[0]*(1 if d=='L' else -1))@about(h['a'],thumb[1]*(1 if d=='L' else -1))@about(h['b'],thumb[2]*(1 if d=='L' else -1));pt=s.p[th]
            fl=[q for q in s.pieces if np.isin(q['J'],F).any()];x=np.concatenate([q['P'][np.where(np.isin(q['J'],F),q['W'],0).sum(1)>.6] for q in fl]);ex=(x-h['k'])@h['f'];base=np.median(((x-h['k'])@h['b'])[ex<=np.quantile(ex,.3)])
            for q in s.pieces:
                w=np.where(np.isin(q['J'],F),q['W'],0).sum(1);on=w>.02;v=q['P'][on]-h['k'];e=v@h['f'];o=v@h['b']-base;a=v@h['a'];m=np.clip((e+.012)/.02,0,1);m=m*m*(3-2*m);t=np.where(e>0,e,0)/r;wo=w[on]
                P=h['k']+h['a']*a[:,None]+h['b']*base+np.where(e[:,None]>0,h['f']*((r+o)*np.sin(t))[:,None]+h['b']*((r+o)*np.cos(t)-r)[:,None],h['f']*e[:,None]+h['b']*o[:,None])
                n=q['N'][on];nf,nb,na=n@h['f'],n@h['b'],n@h['a'];N=h['a']*na[:,None]+h['f']*(nf*np.cos(t)+nb*np.sin(t))[:,None]+h['b']*(nb*np.cos(t)-nf*np.sin(t))[:,None]
                q['P'][on]=P;q['N'][on]=N;q.setdefault('tip',np.zeros(len(q['P'])))[on]=np.clip((t-.75)/.7,0,1)*wo
                w=np.where(q['J']==th,q['W'],0).sum(1)[:,None];q['P']=q['P']*(1-w)+((q['P']-pt)@Rt.T+pt)*w;q['N']=q['N']*(1-w)+(q['N']@Rt.T)*w
def reach(s,G,T,a,k,e,to,pole=None):
    """two bones reach for a point; the bend stays where it was, or goes towards pole"""
    a,k,e=[s.i[n] for n in(a,k,e)];A,K,E=T[a].copy(),T[k].copy(),T[e].copy();l1,l2=np.linalg.norm(K-A),np.linalg.norm(E-K);d=to-A;n=np.linalg.norm(d);L=np.clip(n,abs(l1-l2)+.01,(l1+l2)*.9995);d=d/n
    p=(K-A if pole is None else np.asarray(pole,float));p=unit(p-d*(p@d));c=(l1*l1-l2*l2+L*L)/(2*L);K2=A+d*c+p*np.sqrt(max(0,l1*l1-c*c));E2=A+d*L
    h0=np.cross(K-A,E-K);h1=np.cross(K2-A,E2-K2)
    def turn(u,v):                                    # along the bone, and the hinge onto the hinge
        F=lambda x,h:np.stack([unit(x),unit(np.cross(h,x)),unit(np.cross(x,np.cross(h,x)))],1);return F(v,h1)@F(u,h0).T
    r1,r2=turn(K-A,K2-A),turn(E-K,E2-K2);mv=E2-E;G[a]=r1@G[a];G[k]=r2@G[k];T[k]=K2
    def sub(j):
        T[j]+=mv;[sub(q) for q,x in enumerate(s.par) if x==j]
    sub(e);return n-L
def place(s,G,T,j,R):
    """joint j and everything on it turned by R about j"""
    c=T[j].copy()
    def sub(q):
        G[q]=R@G[q];T[q]=c+R@(T[q]-c);[sub(k) for k,x in enumerate(s.par) if x==q]
    sub(j)
def matrices(s,G,T):return np.concatenate([G,(T-np.einsum('jab,jb->ja',G,s.p))[...,None]],-1)
def merged(s,S):
    """one matrix for each bone of BONES"""
    O=np.tile(np.eye(4)[:3],(len(BONES),1,1))
    for n in reversed(s.n[1:]):O[BI[bone_of(n)]]=S[s.i[n]]
    for d in SIDES:O[BI['fing'+d]]=O[BI['tip'+d]]=O[BI['thumb'+d]]=O[BI['hand'+d]]
    O[BI['head']]=O[BI['lid']]=S[s.i['Head']]
    if 'Visor' not in s.i:O[BI['visor']]=O[BI['head']];O[BI['tail1']]=O[BI['tail2']]=O[BI['tail3']]=O[BI['chest']]
    return O
def weights(s,q):
    """four bones of BONES for every vertex"""
    n=len(q['P']);W=np.zeros((n,len(BONES)));ix=np.array([BI[bone_of(x)] for x in s.n])
    for k in range(4):np.add.at(W,(np.arange(n),ix[q['J'][:,k]]),q['W'][:,k])
    if 'tip' in q:
        for d in SIDES:f,t=BI['fing'+d],BI['tip'+d];m=np.minimum(W[:,f],q['tip']);W[:,f]-=m;W[:,t]+=m
    J=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,J,1);return J,w/w.sum(1,keepdims=True)
# ---- choosing and changing pieces
def keep(q,on):
    """only the triangles whose corners are all in `on`"""
    T=q['T'][on[q['T']].all(1)];u=np.unique(T);r=-np.ones(len(q['P']),int);r[u]=np.arange(len(u));o={**q,'T':r[T]}
    for k in('P','N','uv','C','W','J','tip'):
        if k in q:o[k]=q[k][u].copy()
    if 'JW' in q:o['JW']=tuple(x[u] for x in q['JW'])
    return o
def parts(q):
    """a number for every corner: which connected piece of the mesh it belongs to"""
    v=np.unique(np.round(q['P']*1e4).astype(int),axis=0,return_inverse=True)[1].reshape(-1);p=np.arange(v.max()+1);T=v[q['T']]
    while 1:
        n=p.copy();[np.minimum.at(n,T[:,k],p[T].min(1)) for k in range(3)];n=n[n]
        if (n==p).all():return p[v]
        p=n
def cut(q,d):
    """the triangles divided along d=0 (d: one number for each corner), so that every one lies on one side"""
    T=q['T'];s=d[T]>0;m=s.any(1)&~s.all(1);o=[T[~m]];keys=[k for k in('P','N','uv','C','tip') if k in q];new={k:[] for k in keys};nj=[];n=len(q['P']);made={}
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in made:
            t=d[a]/(d[a]-d[b]);made[k]=n+len(made);[new[x].append(q[x][a]*(1-t)+q[x][b]*t) for x in keys];nj.append(a)
        return made[k]
    for a,b,c in T[m]:
        for _ in range(3):
            if (d[a]>0)!=(d[b]>0) and (d[a]>0)!=(d[c]>0):break
            a,b,c=b,c,a
        x,y=mid(a,b),mid(a,c);o.append(np.array([[a,x,y],[x,b,c],[x,c,y]]))
    r={**q,'T':np.concatenate(o)};j=np.array(nj,int)
    if len(j):
        for k in keys:r[k]=np.concatenate([q[k],np.array(new[k])])
        for k in('W','J'):r[k]=np.r_[q[k],q[k][j]]
        if 'JW' in q:r['JW']=tuple(np.r_[x,x[j]] for x in q['JW'])
    return r
def on(s,q,*names):
    ix=[k for k,n in enumerate(s.n) if re.match('('+'|'.join(names)+')',n)];return np.where(np.isin(q['J'],ix),q['W'],0).sum(1)
def smooth(q):
    """every triangle in four, the new corners on a curved surface between the old ones (Phong tessellation): rounder outlines close by"""
    P,N,T=q['P'],q['N'],q['T'];_,first,inv=np.unique(np.round(P*1e5).astype(int),axis=0,return_index=True,return_inverse=True)
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);lo,hi=e.min(1),e.max(1);ed,ix=np.unique(np.c_[lo,hi],axis=0,return_inverse=True);ix=ix.reshape(-1);a,b=ed.T;m=(P[a]+P[b])/2
    pr=lambda k:m-N[k]*(((m-P[k])*N[k]).sum(1,keepdims=True));c=(pr(a)+pr(b))/2;d=c-m;l=np.linalg.norm(d,axis=1);L=np.linalg.norm(P[a]-P[b],axis=1);same=(N[a]*N[b]).sum(1)>.2;M=m+d*(.75*same*np.minimum(1,.16*L/np.maximum(l,1e-9)))[:,None]
    n=len(T);i=ix+len(P);x,y,z=i[:n],i[n:2*n],i[2*n:];A,B_,C_=T.T;o={**q,'P':np.r_[P,M],'T':np.concatenate([np.c_[A,x,z],np.c_[x,B_,y],np.c_[z,y,C_],np.c_[x,y,z]])}
    nn=N[a]+N[b];o['N']=np.r_[N,nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)]
    for k in('uv','C','tip'):
        if k in q:o[k]=np.r_[q[k],(q[k][a]+q[k][b])/2]
    if 'JW' in q:
        J,w=q['JW'];W=np.zeros((len(a),len(BONES)));[np.add.at(W,(np.arange(len(a)),J[v][:,k]),w[v][:,k]/2) for v in(a,b) for k in range(4)];j=np.argsort(-W,1)[:,:4];x=np.take_along_axis(W,j,1);o['JW']=(np.r_[J,j],np.r_[w,x/x.sum(1,keepdims=True)])
    return o
def shade(P,N,T,cell=.02):
    """how much of the sky each point sees past the body itself (0..1), from a coarse block picture of it"""
    lo=P.min(0)-.3;n=np.ceil((P.max(0)+.3-lo)/cell).astype(int);V=np.zeros(n,bool);t=P[T]
    for u,v in((1/3,1/3),(.6,.2),(.2,.6),(.2,.2),(0,0),(1,0),(0,1),(.5,0),(0,.5),(.5,.5)):c=t[:,0]*(1-u-v)+t[:,1]*u+t[:,2]*v;V[tuple(((c-lo)/cell).astype(int).T)]=1
    k=np.arange(40)+.5;ph=np.arccos(1-2*k/40);th=np.pi*(1+5**.5)*k;D=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)];s=np.zeros(len(P));w=np.zeros(len(P))
    for d in D:
        c=np.clip(N@d,0,1)*(.6+.4*(d[2]>-.2));hit=np.zeros(len(P))
        for r in(.045,.07,.10,.14,.19,.25):q=((P+N*.012+d*r-lo)/cell).astype(int);hit=np.maximum(hit,V[tuple(np.clip(q,0,n-1).T)]*(1-r/.32))
        s+=c*(1-hit);w+=c
    return s/np.maximum(w,1e-6)
KIND=dict(cloth=0,skin=1,hair=2,leather=3,lacquer=4,metal=5,visor=6)
def write(name,s,pieces,base,info,cap=512,first=0,cells=((.014,.022),(.034,.055)),fine=True):
    """pieces: dicts with kind, group (body, head, glass), JW. base: the pose the mesh is stored in, one matrix for each bone. first: leave out the finest level(s), for people seen from afar"""
    at=Atlas();A=np.concatenate([base,np.tile([[[0,0,0,1.]]],(len(base),1,1))],1);inv=np.linalg.inv(A);L={g:[] for g in('body','head','glass')}
    for q in pieces:
        if not len(q['T']):continue
        J,w=q['JW'];M=np.einsum('vk,vkab->vab',w,base[J]);q=dict(q);q['P']=np.einsum('vab,vb->va',M[:,:,:3],q['P'])+M[:,:,3];n=np.einsum('vab,vb->va',M[:,:,:3],q['N']);q['N']=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        if fine and q.get('round'):q=smooth(q)
        q['pic']=at.pic(Image.fromarray((np.clip(q['im'],0,1)*255+.5).astype('u1')),(1,1,1),cap) if q['im'] is not None else None
        c=np.clip(q['C'],0,1)
        if q['pic'] is None:c=np.round(srgb(c)*40)/40;q['sw']=[at.colour(lin(x)) for x in c]
        q['dark']=np.clip(c@[.3,.5,.2],0,1) if q['pic'] is not None else np.ones(len(c));L[q['group']].append(q)
    pic=at.pack();V=[];LV=[[],[],[]];off=0;ALL=[q for g in L.values() for q in g];ao=shade(np.concatenate([q['P'] for q in ALL]),np.concatenate([q['N'] for q in ALL]),np.concatenate([q['T']+o for q,o in zip(ALL,np.cumsum([0]+[len(q['P']) for q in ALL]))]));a0=0
    for g,qs in L.items():
        parts=[[],[],[]]
        for q in qs:
            n=len(q['P']);oc=ao[a0:a0+n]*(.25+.75*q['dark']);a0+=n
            if q['pic'] is not None:x,y,W,H=at.im[q['pic']][1];uv=(q['uv']*[W-1,H-1]+[x+.5,y+.5])/at.size
            else:uv=np.array([at.sw[k] for k in q['sw']])
            v=np.zeros(n,np.dtype([('p','<i2',3),('a','u1',2),('n','i1',4),('u','<u2',2),('j','u1',4),('w','u1',4)]));v['p']=np.round(q['P']*9000);v['a'][:,0]=np.round(np.clip(oc,0,1)*255);v['a'][:,1]=KIND[q['kind']];v['n'][:,:3]=np.round(q['N']*127);v['n'][:,3]=round(q['gloss']*127);v['u']=np.round(np.clip(uv,0,1)*65535)
            J,w=q['JW'];wt=np.floor(w*255+.5).astype(int);wt[np.arange(n),wt.argmax(1)]+=255-wt.sum(1);v['w']=wt;v['j']=np.where(wt>0,J,0);V.append(v)
            cell=[c[1 if g=='body' else 0] for c in cells];lv=[q['T']]
            for k,c in enumerate(cell):lv.append(lighter(q['P'],q['N']*(.55 if k and not fine else 1),uv,np.zeros(n),q['T'],np.full(n,c),(120 if k and not fine else 40)/max(at.size)))
            for k in range(3):parts[k].append(lv[k]+off)
            off+=n
        for k in range(3):LV[k].append(np.concatenate(parts[k]) if parts[k] else np.zeros((0,3),int))
    V=np.concatenate(V);LV=LV[first:]+[LV[2]]*first;use=np.unique(np.concatenate([t.reshape(-1) for l in LV for t in l]));V=V[use];r=np.zeros(off,int);r[use]=np.arange(len(use));LV=[[r[t] for t in l] for l in LV]
    _,fi,iv=np.unique(V.tobytes() and V.view(('V',24)).reshape(-1),return_index=True,return_inverse=True);V=V[fi];iv=iv.reshape(-1);assert len(V)<65536,(name,len(V));ix=[];lods=[];end=0;seen={}
    for l in LV:
        o=[]
        for t in l:
            t=iv[t].astype('<u2').reshape(-1);k=t.tobytes()
            if k not in seen:seen[k]=[end,len(t)];ix.append(t);end+=len(t)
            o.append(seen[k])
        lods.append(o)
    OUT.mkdir(parents=True,exist_ok=True);w=lambda e,d:(OUT/(name+e)).write_bytes(d);w('.bin',V.tobytes()+np.concatenate(ix).tobytes());pic.save(OUT/(name+'.webp'),quality=88,method=6)
    rnd=lambda x:np.round(np.asarray(x,float),5).tolist();cm=lambda M:rnd(M.transpose(0,2,1).reshape(len(M),-1))
    info={'v':len(V),'lods':lods,'bones':BONES,'inv':cm(inv),**{k:(cm(np.concatenate([x,np.tile([[[0,0,0,1.]]],(len(x),1,1))],1)) if k!='poses' and isinstance(x,np.ndarray) and x.ndim==3 else x) for k,x in info.items()}}
    if 'clips' in info:                                # baked moves of somebody on the pavement: dual quaternions in 1/8192 behind the index lists
        c={};fr=0;mv=[]
        for k,(M,sec) in info['clips'].items():c[k]=[fr,len(M),round(sec,3)];fr+=len(M);mv+=[dualq(np.concatenate([m,np.tile([[[0,0,0,1.]]],(len(m),1,1))],1)@inv) for m in M]
        info['clips']=c;info['at']=len(V)*24+end*2;q=OUT/(name+'.bin');q.write_bytes(q.read_bytes()+np.round(np.array(mv)*8192).astype('<i2').tobytes());del info['inv']
    if 'poses' in info:                                # skinning from the stored mesh, as dual quaternions
        info['poses']=[rnd(dualq(np.concatenate([M,np.tile([[[0,0,0,1.]]],(len(M),1,1))],1)@inv)) for M in info['poses']];del info['inv']
    w('.json',json.dumps(info,separators=(',',':')).encode());print('%-8s %5d vertices'%(name,len(V)),'triangles',[sum(x[1] for x in l)//3 for l in lods],'picture',pic.size,{e:(OUT/(name+e)).stat().st_size//1024 for e in('.bin','.json','.webp')})
def dualq(M):
    o=[]
    for m in M:
        R=m[:3,:3];u,_,v=np.linalg.svd(R);R=u@v;t=np.trace(R)
        if t>0:s=2*np.sqrt(t+1);q=[(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,s/4]
        else:
            i=int(np.argmax(np.diag(R)));j,k=(i+1)%3,(i+2)%3;s=2*np.sqrt(1+R[i,i]-R[j,j]-R[k,k]);q=[0,0,0,(R[k,j]-R[j,k])/s];q[i]=s/4;q[j]=(R[j,i]+R[i,j])/s;q[k]=(R[k,i]+R[i,k])/s
        x,y,z,w=q=np.array(q)/np.linalg.norm(q);X,Y,Z=m[:3,3]/2;o.append([*q,X*w+Y*z-Z*y,Y*w+Z*x-X*z,Z*w+X*y-Y*x,-X*x-Y*y-Z*z])
    return np.array(o).reshape(-1)
MODELS=None
def body(n):return Body(MODELS/(n+'.glb'))
def helmet(v,s,size,shell=None):
    """Vera's helmet on somebody else's head. shell: what becomes of its colours. The model's is closed in front; here the shell is cut open behind the visor and has a dark lining, so that a lifted visor shows a face"""
    k=v.g.over[0,0];o=[];hv,hs=v.p[v.i['Head']],s.p[s.i['Head']];f=size/k*(s.g.over[0,0]);S=lambda P:(P-hv)/k
    for q in v.pieces:
        w=on(v,q,'Head','Visor','Jaw')
        if q['name']=='Portrait':continue
        q=keep(q,w>.99);vis=on(v,q,'Visor')>.5
        if not len(q['T']):continue
        if q['name']=='Smoke visor':pass
        else:
            a=(.068,.036,.110)
            for f_ in(lambda c:c[:,1]-a[0],lambda c:c[:,2]-a[1]-.10*np.abs(c[:,0]),lambda c:c[:,2]-a[2]):q=cut(q,f_(S(q['P'])))
            vis=on(v,q,'Visor')>.5;c=S(q['P'])[q['T']].mean(1);hole=(~vis[q['T']].any(1))&(c[:,1]>a[0])&(c[:,2]>a[1]+.10*np.abs(c[:,0]))&(c[:,2]<a[2]);q['T']=q['T'][~hole];u=np.zeros(len(vis),bool);u[np.unique(q['T'])]=1;q=keep(q,u);vis=on(v,q,'Visor')>.5
        if q['name'] in('Base','Gloss'):              # the stripes stand a little proud of the shell, the red over the cream, so that neither sinks into it
            d=S(q['P'])-np.array([0,.022,.085]);C=q['C'];out=np.where((C[:,0]>.8)&(C[:,2]>.7),.0022,np.where((C[:,0]>.4)&(C[:,1]<.1),.0036,0));q['P']=q['P']+d/np.linalg.norm(d,axis=1,keepdims=True)*out[:,None]*k
        q['P']=(q['P']-hv)*f+hs+np.array([0,.004,.004]);q['JW']=(np.where(vis[:,None],[[BI['visor'],0,0,0]],[[BI['head'],0,0,0]]),np.tile([1.,0,0,0],(len(q['P']),1)))
        if q['name']=='Midnight enamel':
            c=hs+np.array([0,.022,.085])*f*k;l={**q,'P':c+(q['P']-c)*.945,'N':-q['N'],'C':np.full_like(q['C'],.006)};o.append(dress(l,v,kind='cloth',gloss=.05))
        if shell and q['im'] is None:q['C']=shell(q['C'].copy())
        o.append(dress(q,v,helm=True))
    return o
def bangs(v,size=1):
    """what a helmet shows of Vera's fringe: the hair over her brow, as far as it lies inside"""
    n=body('01_VeraMoretti_Night');q=next(q for q in n.pieces if q['name']=='Espresso');k=n.g.over[0,0];hd=n.p[n.i['Head']];d=(q['P']-hd)/k-np.array([0,.022,.085]);r=np.sqrt((d[:,0]/.100)**2+(d[:,1]/.140)**2+(d[:,2]/.118)**2)
    q=keep(q,(r<.99)&(d[:,1]>.03)&(on(n,q,'Pony')<.1));q['JW']=(np.tile([[BI['head'],0,0,0]],(len(q['P']),1)),np.tile([1.,0,0,0],(len(q['P']),1)));return dress(q,v,group='head')
def rollneck(P,s,z=-.035):
    """a black roll-neck up to the helmet in place of the bare throat"""
    o=[]
    for q in P:
        if q['name']!='Portrait':o.append(q);continue
        low=q['P'][:,2]<s.p[s.i['Head'],2]+z*s.g.over[0,0];t=low[q['T']].any(1)
        for m in(True,False):
            T=q['T'][t==m];u=np.zeros(len(low),bool);u[np.unique(T)]=1;y=keep({**q,'T':T},u)
            if m:y.update(im=None,C=np.full((len(y['P']),3),.012),kind='cloth',gloss=.08);y['P']=y['P']+y['N']*.004
            o.append(y)
    return o
LOOK={'Portrait':('skin',.22),'skin':('skin',.22),'mouth':('skin',.3),'shade':('skin',.1),'Smoke visor':('visor',1),'Midnight enamel':('lacquer',.9),'Hardware':('metal',.7),'steel':('metal',.7),'gold':('metal',.75),'Gloss':('leather',.5),'Jet':('leather',.5),'Calfskin':('leather',.5)}
def dress(q,s,helm=False,**o):
    n=q['name'];k,g=LOOK.get(n,('hair',.35) if re.match('Hair|Espresso',n) else ('cloth',.12));q=dict(q);q.update(kind=k,gloss=g,group='head')
    if helm:q['group']='glass' if k=='visor' else 'head';q['kind'],q['gloss']=(k,g) if k in('visor','lacquer','metal') else ('lacquer',.7) if n in('Base','Gloss') and q['C'].max()>.12 else ('cloth',.1)
    q.update(o);return q
def wear(s,gloves=False,rider=False,bare=(),trim=False):
    """the pieces of a model as the races draw them. gloves: black leather over the hands; rider: no hair, glasses or lamp, a helmet goes on; bare: limbs whose skin shows (the rest of it lies under the clothes and is left out);
    trim: the plain-coloured bands of the jacket stand a little proud of it"""
    o=[];hands=('Hand','Index','Middle','Ring','Little','Thumb');skinc=None
    for q in s.pieces:
        w=on(s,q,*hands)
        if q['im'] is None and (w>.9).any() and q['name'] in('skin','Base'):skinc=np.median(q['C'][w>.9],0);break
    for q in s.pieces:
        if rider and q['name'] in('Base','Gloss'):    # the spare gloves in the back pocket stay at home: they are on the hands, and from behind they looked like somebody else's
            c=parts(q);T=q['T'];k=s.g.over[0,0]
            for u in np.unique(c):
                m=c==u;lo,hi=q['P'][m].min(0)/k,q['P'][m].max(0)/k
                if on(s,q,'Hips','Spine')[m].mean()>.5 and lo[0]>.015 and hi[1]<-.07 and lo[2]>.8:T=T[~m[T[:,0]]]
            u=np.zeros(len(c),bool);u[np.unique(T)]=1;q=keep({**q,'T':T},u)
        n=q['name'];q={**q,'JW':weights(s,q)};hw=on(s,q,'Head','Jaw','Brow','Lid','Forelock','Visor','Pony');grp='head' if (hw>.5).mean()>.6 else 'body'
        if re.match('Hair|Espresso',n):
            if not rider:o.append(dress(q,s))
            continue
        if n=='Portrait':o.append(dress(q,s,round=1));continue
        if q['im'] is not None:o.append(dress(q,s,kind='cloth',gloss=.12,group='body',round=1));continue
        sk=np.ones(len(q['P']),bool) if n=='skin' else np.abs(q['C']-skinc).max(1)<.12*skinc.max() if n=='Base' and skinc is not None else np.zeros(len(q['P']),bool);t=sk[q['T']].all(1)
        for skin in(True,False):
            z={**q,'T':q['T'][t==skin]};u=np.zeros(len(sk),bool);u[np.unique(z['T'])]=1
            if not u.any():continue
            z=keep(z,u);h=on(s,z,*hands);hd=on(s,z,'Head','Jaw','Brow','Lid','Forelock','Visor')
            for part,m in(('hand',h>.5),('head',hd>.5),('rest',(h<=.5)&(hd<=.5))):
                c=z['T'];major=m[c].sum(1)>=2;y={**z,'T':c[major]};v=np.zeros(len(m),bool);v[np.unique(y['T'])]=1
                if not v.any():continue
                y=keep(y,v)
                if skin:
                    if part=='hand' and gloves:y['C'][:]=.022;o.append(dress(y,s,kind='leather',gloss=.4,group='body',round=1));continue
                    if part=='head' and rider:continue
                    if part=='rest' and not rider and 'Forearm' in bare:w=on(s,y,'Forearm','UpperArm','Clavicle','Chest','Neck',*bare,*hands)>.5
                    elif part=='rest':w=on(s,y,*(bare or ('-',)),*hands)>.5 if bare else np.zeros(len(y['P']),bool);w=w|(on(s,y,'Forearm')>.5) if not gloves else w
                    else:w=np.ones(len(y['P']),bool)
                    y=keep(y,w)
                    if len(y['T']):o.append(dress(y,s,kind='skin',gloss=.22,group='head' if part=='head' else 'body',round=1))
                else:
                    if part=='head' and rider:continue
                    y['P']=y['P']+y['N']*(.006 if trim and part=='rest' and n=='Base' else 0);o.append(dress(y,s,group='head' if part=='head' else 'body',round=n=='Gloss' or trim and (n=='Base' or n.startswith('Tint')),**({'kind':'cloth','gloss':.08} if n=='Base' else {})))
    if trim:                                          # the bands go with the cloth right under them, or they would sink into it where an elbow or the waist bends
        coat=next(y for y in o if y['name']=='Cloth rider');D=np.zeros((len(coat['P']),len(BONES)));J,w=coat['JW'];[np.add.at(D,(np.arange(len(D)),J[:,k]),w[:,k]) for k in range(4)]
        for y in o:
            if y['name']!='Base' or y['kind']!='cloth' or y['group']!='body':continue
            d=((y['P'][:,None]-coat['P'][None])**2).sum(2);x=y['P'][:,0:1]
            for side,sg in(('L',-1),('R',1)):          # a band round an arm takes from that arm only: at rest the sleeve hangs close to the body
                m=on(s,y,'UpperArm.'+side,'Forearm.'+side)>.5;d[m]+=9*(D[:,[BI['uparm'+side],BI['fore'+side]]].sum(1)<.6)
            i=np.argsort(d,1)[:,:4];v=1/(np.take_along_axis(d,i,1)+1e-6);W=(D[i]*(v/v.sum(1,keepdims=True))[...,None]).sum(1);J=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,J,1);y['JW']=(J,w/w.sum(1,keepdims=True))
    return o
def lids(s):
    """how far the eyelids come down in a blink of the model's own Idle, beside the head"""
    g=s.g;S,_=g.skin('Idle',120,lids=True);h=g.jn.index('Head');o=[]
    for n in('Lid.L','Lid.R'):
        j=g.jn.index(n);one=lambda M:np.concatenate([M,np.tile([[[0,0,0,1.]]],(120,1,1))],1);w=np.einsum('fab,b->fa',np.linalg.inv(one(S[:,h]))@one(S[:,j]),[*g.rest[j],1])[:,:3]-g.rest[j];o.append(B@w[np.linalg.norm(w,axis=1).argmax()])
    m=np.mean(o,0);m[0]=0;return m.round(5).tolist()
def tail(v):
    """Vera's ponytail with its root moved to the nape, where it comes out under the helmet; three bones along it"""
    n=body('01_VeraMoretti_Night');q=next(q for q in n.pieces if q['name']=='Espresso');w=on(n,q,'Pony');q=keep(q,w>.5);r=.93;q['P']=q['P']*r;top=q['P'][:,2].max();root=v.p[v.i['Head']]+np.array([0,-.098,-.004])
    c=np.median(q['P'][(q['P'][:,2]<top-.12)&(q['P'][:,2]>top-.2)],0);q=keep(q,q['P'][:,2]<top-.075);q['P']+=root-[c[0],c[1],top-.075];z=(root[2]-q['P'][:,2])/(q['P'][:,2].max()-q['P'][:,2].min());q['P'][:,1]=root[1]+(q['P'][:,1]-root[1])*.8
    t=np.clip(z*3-.5,0,2);k=np.floor(t).astype(int);f=t-k;b=BI['tail1'];q['JW']=(np.c_[b+k,b+np.minimum(k+1,2),0*k,0*k],np.c_[1-f,f,0*f,0*f]);L=(q['P'][:,2].max()-q['P'][:,2].min())/3
    return dress(q,v,group='head'),[(root-[0,0,L*k]).tolist() for k in range(4)]
def rider(name,s,pieces,visor=.88,**more):
    """in the pose of the model's Ride clip, with what riderBones() needs to know about this person"""
    G,T=s.clip('Ride');M=matrices(s,G,T);base=merged(s,M);j=lambda n:s.p[s.i[n]].round(5).tolist();L=s.hand['L'];h=lambda a,k,e:unit(G[s.i[a]].T@np.cross(T[s.i[k]]-T[s.i[a]],T[s.i[e]]-T[s.i[k]])).round(5).tolist()
    toe=s.p[s.i['Toe.L']]-s.p[s.i['Foot.L']];toe[2]=0;toe=unit(toe);hd=s.p[s.i['Head']];sc=s.g.over[0,0]
    J=dict(hip=((s.p[s.i['Thigh.L']]+s.p[s.i['Thigh.R']])/2).round(5).tolist(),spine=j('Spine'),chest=j('Chest'),neck=j('Neck'),head=j('Head'),clav=j('Clavicle.L'),shoulder=j('UpperArm.L'),elbow=j('Forearm.L'),wrist=j('Hand.L'),thigh=j('Thigh.L'),knee=j('Shin.L'),ankle=j('Foot.L'),toe=j('Toe.L'),
      visor=(hd+np.array([0,0,.07])*sc).round(5).tolist(),lid=(hd+np.array([0,.013,.079])*sc).round(5).tolist(),handF=L['f'].round(5).tolist(),handB=L['b'].round(5).tolist(),palm=[L['len'],s.r],knuckle=(L['k']-L['b']*.004).round(5).tolist(),midfinger=(L['k']+L['f']*s.r*np.sin(1.1)-L['b']*s.r*(1-np.cos(1.1))).round(5).tolist(),
      hingeA=h('UpperArm.L','Forearm.L','Hand.L'),hingeF=unit(G[s.i['Forearm.L']].T@np.cross(T[s.i['Forearm.L']]-T[s.i['UpperArm.L']],T[s.i['Hand.L']]-T[s.i['Forearm.L']])).round(5).tolist(),footF=toe.round(5).tolist(),blink=lids(s),**more)
    write(name,s,pieces,base,{'joints':J,'visor':visor},cap=512)
WC=np.array([-.337,.331,.817]);WR=.172;WU=np.array([0,.38019,.92491]);WA=np.array([0,.92491,-.38019]);X=np.array([1.,0,0])
def driver(name,s,pieces,hip=(-.337,-.115,.405),lean=10,nod=0,first=0,at=74,feet=((-.425,.46,.335),(-.250,.475,.335)),elbow=(.45,-.25,-.9),fine=True,knees=.34,**w):
    """at the 911's wheel: the model's own Drive clip, leaned back until the head clears the roof, hands on the rim and shoes at the pedals, with the wheel at five angles"""
    poses=[];I=s.i
    for a in(-.77,-.385,0,.385,.77):
        G,T=s.clip('Drive');T+=np.array(hip)-(T[I['Thigh.L']]+T[I['Thigh.R']])/2
        place(s,G,T,I['Hips'],about(X,np.radians(lean)));place(s,G,T,I['Neck'],about(X,np.radians(-lean*.55+nod)));place(s,G,T,I['Head'],about(X,np.radians(-lean*.45+nod*.5))@about([0,0,1],-a*.16)@about([0,1,0],a*.05));miss=[]
        for d,g in(('L',-1),('R',1)):
            h=s.hand[d];t=np.radians(g*at)+a;out=np.sin(t)*X+np.cos(t)*WU;rim=WC+WR*out;tan=unit(np.cross(out,WA));tan*=np.sign(tan@(WU if abs(np.cos(t))<.98 else WU)) or 1
            b=unit(out*.80-WA*.60);f=unit(np.cross(b,tan));f*=np.sign(f@WA);K=rim+b*s.r;wr=K-f*h['len'];ac=h['a']                      # the thumb's side of the hand is up along the rim
            miss.append(reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,wr,pole=(g*elbow[0],elbow[1],elbow[2])))
            F=lambda f,b:np.stack([f,b,np.cross(f,b)],1);H=F(f,b)@F(h['f'],h['b']).T;j=I['Hand.'+d];e=I['Forearm.'+d];ax=unit(T[j]-T[e]);u=G[e]@h['b'];v=H@h['b'];u=unit(u-ax*(u@ax));v=unit(v-ax*(v@ax));G[e]=about(ax,np.arctan2(np.cross(u,v)@ax,u@v)*.5)@G[e]
            for q in(j,*[I[x+'.'+d] for x in('Index','Middle','Ring','Little','Thumb')]):G[q]=H;T[q]=T[j]+H@(s.p[q]-s.p[j])
            to=np.array(feet[0 if d=='L' else 1]);miss.append(reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,to,pole=(g*knees*(1.2 if d=='L' else .7),-.8,.9)))
        poses.append(merged(s,matrices(s,G,T)))
    write(name,s,pieces,poses[2],{'poses':poses,'neck':T[I['Head']].round(5).tolist(),'blink':lids(s)},first=first,fine=fine,**w);print('   reach missed by',[round(float(m),3) for m in miss],'head',T[I['Head']].round(3))
PEOPLE={}
def person(f):PEOPLE[f.__name__]=f;return f
@person
def vera():
    s=body('01_VeraMoretti_Helmet');s.curl(.026,(0,.55,0));P=wear(s,gloves=True,rider=True,trim=True);[q.update(kind='leather',gloss=.34 if q['name']=='Cloth rider' else .3) for q in P if q['name'] in('Cloth rider','Trouser ink')]
    t,at_=tail(s);rider('vera',s,rollneck(P,s)+helmet(s,s,1)+[t,bangs(s)],tail=at_,visor=.5)
@person
def eli():
    s=body('Eli_Night');s.curl(.024,(0,.55,0));driver('eli',s,wear(s,bare=('Forearm',)))
@person
def aria():
    s=body('12_AriaBellini_Night');s.curl(.023,(0,.55,0));driver('aria',s,wear(s,bare=('Forearm','Thigh','Shin','Foot','Toe')),hip=(-.337,-.105,.425),lean=12)
def racer(name,f,shell,size=1.,bare=(),r=.026,**w):
    """somebody else on a motorcycle: their own clothes, black gloves, and Vera's helmet in another colour"""
    v=body('01_VeraMoretti_Helmet');s=body(f);s.curl(r,(0,.55,0));P=wear(s,gloves=True,rider=True,bare=bare);t=w.pop('leather',())
    for q in P:
        if q['name'] in t:q.update(kind='leather',gloss=.3)
    rider(name,s,(P if 'Neck' in bare else rollneck(P,s))+helmet(v,s,size,shell),visor=w.pop('visor',.62),**w)
def lid(main,stripe):
    """Vera's midnight-blue enamel with its red and white lines, in two other colours"""
    def f(C):
        m=C.max(1);red=(C[:,0]>.2)&(C[:,2]<.6*C[:,0]);blue=(C[:,2]>C[:,0]*1.5)&~red;C[blue]=main;C[red]=stripe;return C
    return f
@person
def elirider():racer('elirider','Eli_Night',lid([.62,.58,.50],[.30,.02,.02]),1.03,bare=('Forearm','Neck','Chest'))
@person
def gemma():racer('gemma','14_GemmaLaurent_Signature',lid([.035,.12,.50],[.75,.75,.72]),1.,bare=('Forearm','UpperArm','Clavicle','Chest','Neck','Spine'))
@person
def theo():racer('theo','06_TheoPark_Night',lid([.05,.052,.058],[.55,.56,.60]),1.)
def traffic(name,f,**w):
    w.setdefault('cells',((.014,.022),(.045,.07)))
    s=body(f);s.curl(.024,(0,.55,0));driver(name,s,wear(s,bare=w.pop('bare',())),first=1,fine=False,**w)
@person
def man1():traffic('man1','74_LowellKingsleyJr_Signature')
@person
def woman():traffic('woman','69_NellWhitaker_Signature',hip=(-.337,-.105,.43),lean=8)
@person
def man2():traffic('man2','73_Lyle_Signature')
# The Regents, on Saturday morning: they are still in last night's clothes, as in opening/saturday.js
@person
def tripp():traffic('tripp','07_LowellThatcherKingsleyIII_Night')
@person
def sebastian():traffic('sebastian','04_SebastianWalsh_Night')
@person
def charlie():traffic('charlie','02_CharlieWhitmore_Night')
# On the pavements: whoever stands, talks, sits or walks there, all with ROUTE folk:true
def folk(name,f,cloth=(1,1,1),hair=(1,1,1),bare=('Forearm','UpperArm','Clavicle','Chest','Neck','Shin','Foot','Toe'),parts=()):
    s=body(f)
    # parts: (model, 'head' or 'hair') lent by another of the same skeleton, as castkit/cast.py mix() does for a crowd; sized to this body by the head joint
    kind=lambda b,q:'hair' if re.match('Hair|Espresso',q['name']) else 'head' if np.where(np.isin(q['J'],[b.i[n] for n in b.n if re.match('Head|Jaw|Lid|Brow|Forelock|Pony|Visor',n)]),q['W'],0).sum(1).mean()>.6 else 'body'
    for m,k in parts:
        d=body(m);assert d.n==s.n,(m,'another skeleton');r=s.p[s.i['Head'],2]/d.p[d.i['Head'],2]
        s.pieces=[q for q in s.pieces if kind(s,q)!=k]+[dict(q,P=q['P']*r) for q in d.pieces if kind(d,q)==k]
    for q in s.pieces:
        h=re.match('Hair|Espresso',q['name']);d=np.array(hair if h else cloth)
        if q['name'] in('Portrait','skin','mouth','shade','Base') or (d==1).all():continue
        if q['im'] is not None:q['im']=srgb(np.clip(lin(q['im'])*d,0,1))
        else:q['C']=np.clip(q['C']*d,0,1)
    s.curl(.045);G=lambda k,n:s.g.skin(k,n);C={}
    for k,c,n in(('stand','Idle',20),('talk','Speak',30),('walk','Walk',20),('sit','Seated',1)):
        S,T=G(c,n);C[k]=([merged(s,np.concatenate([B@m[:,:,:3]@B.T,(m[:,:,3]@B.T)[...,None]],-1)) for m in S],float(T))
    # how far one cycle of the walk goes: the speed at which the foot on the ground slides back under the body
    S,T=G('Walk',60);j=s.i['Foot.L'];a=np.einsum('fab,b->fa',S[:,j,:,:3],s.g.rest[j])+S[:,j,:,3];v=np.roll(a[:,2],-1)-a[:,2];low=a[:,1]<a[:,1].min()+.025;st=float(-np.median(v[low&(v<0)])*60)
    write(name,s,wear(s,bare=bare),C['stand'][0][0],{'clips':C,'stride':round(st,3)},cap=256,first=1,cells=((.022,.030),(.055,.08)),fine=False);print('   one cycle of the walk: %.2f m in %.2f s'%(st,T))
@person
def f_door():folk('f_door','62_SiberiaDoorman_Signature')
# Altair's doorman, as the club's crowd has him (castkit/cast.py: mix('L','nico','louis')): Lyle's tails, Nico's face, Louis's hair
@person
def f_altairdoor():folk('f_altairdoor','73_Lyle_Signature',parts=(('32_NicoAlbrecht_Signature','head'),('59_LouisCastellane_Signature','hair')))
@person
def f_m1():folk('f_m1','73_Lyle_Signature')
@person
def f_m2():folk('f_m2','71_PhilippeBeaumont_Signature')
@person
def f_m3():folk('f_m3','76_MrMoretti_Signature',cloth=(.8,.7,.55),hair=(1.6,1.4,1.2))
@person
def f_m4():folk('f_m4','75_MrWalsh_Signature')
@person
def f_m5():folk('f_m5','74_LowellKingsleyJr_Signature',cloth=(.75,.6,.5),hair=(.35,.3,.28))
@person
def f_m6():folk('f_m6','30_MrBriggs_Signature')
@person
def f_m7():folk('f_m7','75_MrWalsh_Signature',cloth=(.55,.75,1.15),hair=(.3,.25,.22))
@person
def f_w1():folk('f_w1','64_GirlontheWalkway_Signature')
@person
def f_w2():folk('f_w2','78_CeliaThayer_Signature')
@person
def f_w3():folk('f_w3','64_GirlontheWalkway_Signature',cloth=(1,.22,.25),hair=(3,1.7,1))
@person
def f_w4():folk('f_w4','77_MrsAldrich_Signature')
@person
def f_w5():folk('f_w5','70_HeleneBeaumont_Signature')
# Round a table: seated on a bench, close to the camera. visor, a bone nobody without a helmet needs, is their jaw. x right, y the way they face, z up from the ground they sit on
def table(name,f,lean=9,rest=((-.20,.17),(.20,.17)),bare=('Forearm','UpperArm','Clavicle','Chest','Neck','Shin','Foot','Toe'),seat=.46,top=.77,talks=.26,**w):
    """lean: how far they lean over the table, in degrees; rest: where their hands lie, x and y; top: height of the table; talks: how high the right hand comes off it when they speak.
    Clips: sit (breathing), talk (the right hand and the head go with the words), eat (the right hand to the mouth and back), stand"""
    s=body(f);s.curl(.040,(0,.35,0));I=s.i;n=30;C={};BO=np.array([.5,-.5]);jaw=I['Jaw']
    S,_=s.g.skin('Seated',n);G0=B@S[:,:,:,:3]@B.T;T0=np.einsum('fjab,jb->fja',G0,s.p)+S[:,:,:,3]@B.T
    def hand(G,T,d,g,to,fw,bk):
        """the wrist so that the middle of the hand is at `to`; fw: the way the fingers point, bk: out of its back"""
        h=s.hand[d];fw=unit(fw);bk=unit(np.asarray(bk,float)-fw*(np.asarray(bk,float)@fw));H=(lambda a,b,c,e:np.stack([a,b,np.cross(a,b)],1)@np.stack([c,e,np.cross(c,e)],1).T)(fw,bk,h['f'],h['b']);miss=reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,np.asarray(to)-fw*h['len'],pole=(g*.30,-.45,-1.))
        j,e=I['Hand.'+d],I['Forearm.'+d];ax=unit(T[j]-T[e]);u=G[e]@h['b'];v=H@h['b'];u=unit(u-ax*(u@ax));v=unit(v-ax*(v@ax));G[e]=about(ax,np.arctan2(np.cross(u,v)@ax,u@v)*.5)@G[e]
        side=unit(np.cross(bk,fw))       # the fingers curl a little toward the palm, as a hand does at rest; the thumb less
        for q,c in((j,0),*[(I[x+'.'+d],k) for x,k in(('Index',.30),('Middle',.38),('Ring',.44),('Little',.50),('Thumb',.12))]):G[q]=about(side,c)@H if c else H;T[q]=T[j]+H@(s.p[q]-s.p[j])
        return miss
    def pose(k,clip):
        G,T=G0[k].copy(),T0[k].copy();a=k/n*TAU;sit=(T0[0][I['Thigh.L']]+T0[0][I['Thigh.R']])/2;mv=np.array([-sit[0],-sit[1],seat+.085-sit[2]]);feet={d:T[I['Foot.'+d]]+np.array([mv[0],mv[1]+(.05 if d=='L' else -.03),0]) for d in SIDES};T+=mv
        talk,eat=clip=='talk',clip=='eat';go=.5-.5*np.cos(a);bite=np.clip(1.5*go-.25,0,1);bite=bite*bite*(3-2*bite)
        for j,q in(('Spine',.55),('Chest',.45)):place(s,G,T,I[j],about([0,0,1],(.05*np.sin(a)+.02*np.sin(2*a) if talk else 0)*q)@about(X,-np.radians(lean+(2.2*np.sin(a+1) if talk else 6*bite if eat else 0))*q))
        place(s,G,T,I['Neck'],about(X,np.radians(lean*.55)));place(s,G,T,I['Head'],about([0,0,1],.05*np.sin(2*a+.6) if talk else 0)@about(X,np.radians(lean*.35)+(.045*np.sin(3*a) if talk else -.12*bite if eat else 0)))
        for d,g,(x,y) in(('L',-1,rest[0]),('R',1,rest[1])):
            to=np.array([x,y,top+s.r*.55+.012]);fw=np.array([-g*.55,1,-.05]);bk=np.array([g*.35,.15,1])
            if d=='R' and talk:u=go*(.8+.2*np.sin(3*a));to=to+np.array([.05*np.sin(a),.05*u,talks*u*.62]);fw=fw+np.array([.25*u,0,.75*u]);bk=bk+np.array([.9*u,0,-.35*u])
            if d=='R' and eat:hd=T[I['Head']]+G[I['Head']]@np.array([.075,.155,-.045]);to=to*(1-bite)+hd*bite;fw=unit(fw)*(1-bite)+np.array([-.75,-.25,.6])*bite;bk=unit(bk)*(1-bite)+np.array([.6,.75,.25])*bite
            miss.append(hand(G,T,d,g,to,fw,bk))
        for d,g in(('L',-1),('R',1)):R=G[I['Foot.'+d]].copy();miss.append(reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,feet[d],pole=(g*.12,.6,1)))
        M=matrices(s,G,T);o=merged(s,M);o[BI['visor']]=o[BI['head']];return o,T
    TAU=2*np.pi;miss=[]
    for c,sec in(('sit',4.),('talk',2.9),('eat',3.4)):C[c]=([pose(k,c)[0] for k in range(n)],sec)
    S,T=s.g.skin('Idle',12);C['stand']=([merged(s,np.concatenate([B@m[:,:,:3]@B.T,(m[:,:,3]@B.T)[...,None]],-1)) for m in S],float(T))
    base,T=pose(0,'sit');P=wear(s,bare=bare)
    for q in P:                                       # whatever hangs on the jaw goes with it
        J,wt=q['JW'];wj=np.where(q['J']==jaw,q['W'],0).sum(1) if 'J' in q else None
        if wj is None or not (wj>.02).any():continue
        D=np.zeros((len(J),len(BONES)));[np.add.at(D,(np.arange(len(J)),J[:,k]),wt[:,k]) for k in range(4)];m=np.minimum(D[:,BI['head']],wj);D[:,BI['head']]-=m;D[:,BI['visor']]+=m;J=np.argsort(-D,1)[:,:4];wt=np.take_along_axis(D,J,1);q['JW']=(J,wt/wt.sum(1,keepdims=True))
    h=base[BI['head']];at=lambda j:(h[:,:3]@s.p[j]+h[:,3]).round(5).tolist()
    write(name,s,P,base,{'clips':C,'neck':at(I['Head']),'nape':T[I['Neck']].round(5).tolist(),'jaw':at(jaw),'eyes':T[I['Head']].round(3).tolist(),'blink':lids(s)},cap=512,**w);print('   reach missed by',round(float(max(miss)),3),'head at',T[I['Head']].round(3))
@person
def t_eli():table('t_eli','Eli_Night',lean=11,rest=((-.17,.24),(.19,.25)))
@person
def t_tripp():table('t_tripp','07_LowellThatcherKingsleyIII_Night',lean=2,rest=((-.24,.17),(.15,.23)),talks=.30)
@person
def t_charlie():table('t_charlie','02_CharlieWhitmore_Night',lean=15,rest=((-.13,.30),(.20,.26)),talks=.36)
@person
def t_sebastian():table('t_sebastian','04_SebastianWalsh_Night',lean=13,rest=((-.21,.22),(.16,.24)),talks=.14)
@person
def t_brooks():table('t_brooks','08_BrooksAldrich_Night',lean=7,rest=((-.10,.22),(.12,.27)),talks=.12)
@person
def t_fitz():table('t_fitz','11_FitzgeraldCarrington_Signature',lean=5,rest=((-.19,.18),(.18,.21)))
# By day: strangers along The Regents in lighter clothes than those of the night's pavements. Packed by name (ROUTE people), not with folk:true
@person
def d_m1():folk('d_m1','19_AlexanderHaddad_Day',cloth=(.95,.80,.62),hair=(.6,.5,.45))
@person
def d_m2():folk('d_m2','13_GrantSterling_Day',cloth=(1.7,1.4,1.1),hair=(5,4.6,4.4))
@person
def d_m3():folk('d_m3','31_WesCalloway_Signature',cloth=(5.,3.4,2.4),hair=(1.6,1.2,1))
@person
def d_m4():folk('d_m4','27_MrHargreaves_Signature',cloth=(2.2,4.2,11.),hair=(.5,.45,.45))
@person
def d_m5():folk('d_m5','23_ArchibaldPembroke_Signature',cloth=(3.2,3.9,3.4))
@person
def d_w1():folk('d_w1','12_AriaBellini_Day',cloth=(.62,.80,1.),hair=(7,4,1.8))
@person
def d_w2():folk('d_w2','69_NellWhitaker_Signature',cloth=(1.,.9,.7),hair=(2,1.3,1))
@person
def d_w3():folk('d_w3','25_MrsCaldwell_Signature',cloth=(4.5,3.2,2.6),hair=(4,3.6,3.4))
@person
def d_w4():folk('d_w4','17_BiancaBeaumont_Day',cloth=(1.6,3.6,20.),hair=(.5,.4,.4))
@person
def d_w5():folk('d_w5','67_Imogen_Signature',cloth=(1.,.50,.42),hair=(1.8,1.2,1))
# Cancer, Saturday 12:30 (routes/cancer): the Solarium on foot. Somebody who walks with the player, talks with a face that moves (head, jaw, lids, as table() above),
# and may also carry a box of ice in front of them (carry), lie back on a lounger (lie) or hug somebody (hug). Clips: stand, talk, walk, run (Jog), sit, and those.
def walker(name,f,cloth=(1,1,1),hair=(1,1,1),bare=('Forearm','UpperArm','Clavicle','Chest','Neck','Shin','Foot','Toe'),extra=(),cap=512,dn=None,hood=None):
    s=body(f)
    for q in s.pieces:
        h=re.match('Hair|Espresso',q['name']);d=np.array(hair if h else cloth)
        if q['name'] in('Portrait','skin','mouth','shade','Base') or (d==1).all():continue
        if q['im'] is not None:q['im']=srgb(np.clip(lin(q['im'])*d,0,1))
        else:q['C']=np.clip(q['C']*d,0,1)
    s.curl(.045);I=s.i;C={};jaw=I['Jaw']
    def frames(c,n):S,T=s.g.skin(c,n);G=B@S[...,:3]@B.T;return G,np.einsum('fjab,jb->fja',G,s.p)+S[...,3]@B.T,float(T)
    one=lambda G,T:merged(s,matrices(s,G,T))
    for k,c,n in(('stand','Idle',20),('talk','Speak',30),('walk','Walk',20),('run','Jog',16),('sit','Seated',1)):
        G,T,sec=frames(c,n);C[k]=([one(G[i],T[i]) for i in range(n)],sec)
    def stride(c):
        S,T=s.g.skin(c,60);j=I['Foot.L'];a=np.einsum('fab,b->fa',S[:,j,:,:3],s.g.rest[j])+S[:,j,:,3];v=np.roll(a[:,2],-1)-a[:,2];low=a[:,1]<a[:,1].min()+.025;return float(-np.median(v[low&(v<0)])*60)
    out={'stride':round(stride('Walk'),3),'runstride':round(stride('Jog'),3)}
    arm=lambda G,T,d,g,to,pole:reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,np.asarray(to,float),pole=pole)
    if 'carry' in extra:                              # the walk with both hands under a box of ice held at the waist
        G0,T0,sec=frames('Walk',20);L=[]
        for i in range(20):
            G,T=G0[i].copy(),T0[i].copy();c=T[I['Chest']];hp=(T[I['Thigh.L']]+T[I['Thigh.R']])/2
            for d,g in(('L',-1),('R',1)):arm(G,T,d,g,[hp[0]+g*.17,hp[1]+.30,c[2]-.30],(g*.6,-.2,-1))
            L.append(one(G,T))
        C['carry']=(L,sec)
    if 'lie' in extra:                                # back on a lounger: the seat flat, the back raised, legs out straight, hands at the sides
        G,T,_=frames('Seated',1);G,T=G[0],T[0]
        place(s,G,T,I['Spine'],about(X,np.radians(52)));place(s,G,T,I['Head'],about(X,np.radians(-12)))
        for d,g in(('L',-1),('R',1)):
            th=T[I['Thigh.'+d]];l=np.linalg.norm(T[I['Shin.'+d]]-th)+np.linalg.norm(T[I['Foot.'+d]]-T[I['Shin.'+d]]);reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,th+np.array([g*.04,l*.985,-.02]),pole=(0,.3,1))
            arm(G,T,d,g,T[I['Thigh.'+d]]+[g*.16,-.02,.08],(g*.5,-.6,0))
        C['lie']=([one(G,T)],1.)
    if 'hug' in extra:                                # arms round somebody standing close in front
        G0,T0,_=frames('Idle',12);L=[]
        for i in range(12):
            G,T=G0[i].copy(),T0[i].copy();c=T[I['Chest']]
            for d,g in(('L',-1),('R',1)):arm(G,T,d,g,[c[0]+g*.13,c[1]+.33,c[2]-.06],(g*1.,-.1,-.4))
            L.append(one(G,T))
        C['hug']=(L,4.)
    # motion-hood: perched on a car (hood: the loop, hoodon: getting up onto it; castkit/perch.py), from this model's own Idle and Seated
    if 'hood' in extra:
        import perch;C.update(perch.moves(s,globals(),frames,one,**(hood or {})))
    # Taurus (routes/taurus): more moves for the people at the long table, see vineyard() below
    if set(extra)&{'dine','sitdown','standup','tuck','hold'}:out.update(vineyard(s,C,extra,frames,one,arm,**(dn or {})))
    P=wear(s,bare=bare)
    for q in P:                                       # whatever hangs on the jaw goes with it (as in table())
        J,wt=q['JW'];wj=np.where(q['J']==jaw,q['W'],0).sum(1) if 'J' in q else None
        if wj is None or not (wj>.02).any():continue
        D=np.zeros((len(J),len(BONES)));[np.add.at(D,(np.arange(len(J)),J[:,k]),wt[:,k]) for k in range(4)];m=np.minimum(D[:,BI['head']],wj);D[:,BI['head']]-=m;D[:,BI['visor']]+=m;J=np.argsort(-D,1)[:,:4];wt=np.take_along_axis(D,J,1);q['JW']=(J,wt/wt.sum(1,keepdims=True))
    G,T,_=frames('Idle',1);G,T=G[0],T[0];base=one(G,T);h=base[BI['head']];at=lambda j:(h[:,:3]@s.p[j]+h[:,3]).round(5).tolist()
    for k in('box','case'):
        if k in out:out[k]=np.round(out[k],4).tolist()
    write(name,s,P,base,{'clips':C,**out,'neck':at(I['Head']),'nape':T[I['Neck']].round(5).tolist(),'jaw':at(jaw),'eyes':T[I['Head']].round(3).tolist(),'blink':lids(s)},cap=cap,first=0,cells=((.016,.024),(.045,.07)),fine=True)
    print('   one cycle of the walk: %.2f m, of the run %.2f m'%(out['stride'],out['runstride']))
@person
def w_eli():walker('w_eli','Eli_Day',extra=('hug',))
@person
def w_charlie():walker('w_charlie','02_CharlieWhitmore_Day',extra=('carry','lie'))
@person
def w_coralie():walker('w_coralie','15_CoralieHayes_Day',extra=('hug',))
@person
def w_tess():walker('w_tess','68_TessMarlowe_Signature',bare=('Forearm','UpperArm','Clavicle','Chest','Neck','Spine','Hips','Thigh','Shin','Foot','Toe'),extra=('lie',))
# Eli and Charlie arrive at the Solarium in last night's clothes (as at the Crab Pot table) and walk to the changing cabins in them
@person
def w_elinight():walker('w_elinight','Eli_Night')
@person
def w_charlienight():walker('w_charlienight','02_CharlieWhitmore_Night')
# The Regents (routes/regents): from the Crab Pot's table to the cars, in last night's clothes. Tripp and Brooks to the silver car, Sebastian to his green one
@person
def w_trippnight():walker('w_trippnight','07_LowellThatcherKingsleyIII_Night')
@person
def w_brooksnight():walker('w_brooksnight','08_BrooksAldrich_Night')
@person
def w_sebastiannight():walker('w_sebastiannight','04_SebastianWalsh_Night')
# at the wheel in Cancer: Eli and Charlie have changed into their day clothes; Coralie drives her own car (on the way there they drive as eli and charlie)
@person
def eliday():
    s=body('Eli_Day');s.curl(.024,(0,.55,0));driver('eliday',s,wear(s,bare=('Forearm',)))
@person
def charlieday():traffic('charlieday','02_CharlieWhitmore_Day')
@person
def coralie():
    s=body('15_CoralieHayes_Day');s.curl(.023,(0,.55,0));driver('coralie',s,wear(s,bare=('Forearm',)),hip=(-.337,-.105,.425),lean=12)
# ---------- Taurus, Saturday 3 PM (routes/taurus): the long table under the oaks at Sterling Vineyard, the barn, a pair of boots under a tractor ----------
def vineyard(s,C,extra,frames,one,arm,lean=9,rest=((-.20,.17),(.20,.17)),seat=.46,top=.77,talks=.26,carve=False):
    """moves for a walker() who also sits at a table (as table() above, in the walker's own frame: the chair under them, the table in front):
    dsit, dtalk, deat (and dcarve: the right hand saws at the ham); sitdown and standup, the model's own clips, ending and starting in dsit;
    tstand, ttalk, twalk: a box held under the left arm (out['box']: where it is); hold: standing with both hands under a case (out['case'])"""
    I=s.i;n=30;TAU=2*np.pi;out={};X=np.array([1.,0,0])
    S,_=s.g.skin('Seated',n);G0=B@S[:,:,:,:3]@B.T;T0=np.einsum('fjab,jb->fja',G0,s.p)+S[:,:,:,3]@B.T
    sit0=(T0[0][I['Thigh.L']]+T0[0][I['Thigh.R']])/2;mv=np.array([-sit0[0],-sit0[1],seat+.085-sit0[2]])
    def hand(G,T,d,g,to,fw,bk):
        h=s.hand[d];fw=unit(fw);bk=unit(np.asarray(bk,float)-fw*(np.asarray(bk,float)@fw));H=(lambda a,b,c,e:np.stack([a,b,np.cross(a,b)],1)@np.stack([c,e,np.cross(c,e)],1).T)(fw,bk,h['f'],h['b']);reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,np.asarray(to)-fw*h['len'],pole=(g*.30,-.45,-1.))
        j,e=I['Hand.'+d],I['Forearm.'+d];ax=unit(T[j]-T[e]);u=G[e]@h['b'];v=H@h['b'];u=unit(u-ax*(u@ax));v=unit(v-ax*(v@ax));G[e]=about(ax,np.arctan2(np.cross(u,v)@ax,u@v)*.5)@G[e]
        side=unit(np.cross(bk,fw))
        for q,c in((j,0),*[(I[x+'.'+d],k) for x,k in(('Index',.30),('Middle',.38),('Ring',.44),('Little',.50),('Thumb',.12))]):G[q]=about(side,c)@H if c else H;T[q]=T[j]+H@(s.p[q]-s.p[j])
    def pose(k,clip):
        G,T=G0[k].copy(),T0[k].copy();a=k/n*TAU;feet={d:T[I['Foot.'+d]]+np.array([mv[0],mv[1]+(.05 if d=='L' else -.03),0]) for d in SIDES};T+=mv
        talk,eat,cv=clip=='talk',clip=='eat',clip=='carve';go=.5-.5*np.cos(a);bite=np.clip(1.5*go-.25,0,1);bite=bite*bite*(3-2*bite);lw=lean+(4 if cv else 0)
        for j,q in(('Spine',.55),('Chest',.45)):place(s,G,T,I[j],about([0,0,1],(.05*np.sin(a)+.02*np.sin(2*a) if talk else 0)*q)@about(X,-np.radians(lw+(2.2*np.sin(a+1) if talk else 6*bite if eat else 0))*q))
        place(s,G,T,I['Neck'],about(X,np.radians(lw*.55)));place(s,G,T,I['Head'],about([0,0,1],.05*np.sin(2*a+.6) if talk else 0)@about(X,np.radians(lw*.35)+(.045*np.sin(3*a) if talk else -.12*bite if eat else .10 if cv else 0)))
        for d,g,(x,y) in(('L',-1,rest[0]),('R',1,rest[1])):
            to=np.array([x,y,top+s.r*.55+.012]);fw=np.array([-g*.55,1,-.05]);bk=np.array([g*.35,.15,1])
            if d=='R' and talk:u=go*(.8+.2*np.sin(3*a));to=to+np.array([.05*np.sin(a),.05*u,talks*u*.62]);fw=fw+np.array([.25*u,0,.75*u]);bk=bk+np.array([.9*u,0,-.35*u])
            if d=='R' and eat:hd=T[I['Head']]+G[I['Head']]@np.array([.075,.155,-.045]);to=to*(1-bite)+hd*bite;fw=unit(fw)*(1-bite)+np.array([-.75,-.25,.6])*bite;bk=unit(bk)*(1-bite)+np.array([.6,.75,.25])*bite
            if cv:                                    # the knife in the right hand going to and fro across the ham, the fork in the left holding it
                if d=='R':to=np.array([.07+.015*np.sin(2*a),.30+.075*np.sin(2*a),top+.10]);fw=np.array([-.75,.45,-.35]);bk=np.array([.45,.1,1])
                else:to=np.array([-.10,.36,top+.13]);fw=np.array([.7,.6,-.45]);bk=np.array([-.3,.2,1])
            hand(G,T,d,g,to,fw,bk)
        for d,g in(('L',-1),('R',1)):reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,feet[d],pole=(g*.12,.6,1))
        o=merged(s,matrices(s,G,T));o[BI['visor']]=o[BI['head']];return o
    if 'dine' in extra:
        for c,sec in(('sit',4.),('talk',2.9),('eat',3.4))+((('carve',2.6),) if carve else ()):C['d'+c]=([pose(k,c) for k in range(n)],sec)
    def once(clip,up):                                # sitting down onto the chair, or getting up from it: the clip's hips moved, over its length, to where dsit has them
        G,T,sec=frames(clip,24);m=24;e=(T[-1 if not up else 0][I['Thigh.L']]+T[-1 if not up else 0][I['Thigh.R']])/2;sh=np.array([-e[0],-e[1],seat+.085-e[2]]);L=[]
        for i in range(m):t=i/(m-1);w=t*t*(3-2*t);w=1-w if up else w;Ti=T[i]+sh*w;L.append(one(G[i],Ti))
        return (L,sec)
    if 'sitdown' in extra:C['sitdown']=once('SitDown',False)
    if 'standup' in extra:C['standup']=once('StandUp',True)
    if 'tuck' in extra:                               # a cardboard box under the left arm: the forearm under it, the hand at its front corner
        for k,c,nn in(('tstand','Idle',20),('ttalk','Speak',30),('twalk','Walk',20)):
            G0_,T0_,sec=frames(c,nn);L=[]
            for i in range(nn):
                G,T=G0_[i].copy(),T0_[i].copy();hp=(T[I['Thigh.L']]+T[I['Thigh.R']])/2
                arm(G,T,'L',-1,[hp[0]-.24,hp[1]+.19,hp[2]+.06],(-.4,-.9,-.2));L.append(one(G,T))
            C[k]=(L,sec)
        G,T,_=frames('Idle',1);hp=(T[0][I['Thigh.L']]+T[0][I['Thigh.R']])/2;out['box']=hp+np.array([-.24,.02,.17])
    if 'hold' in extra:                               # standing still with a case held in both hands at the waist, as 'carry' walks with it
        G0_,T0_,sec=frames('Idle',20);L=[]
        for i in range(20):
            G,T=G0_[i].copy(),T0_[i].copy();c=T[I['Chest']];hp=(T[I['Thigh.L']]+T[I['Thigh.R']])/2
            for d,g in(('L',-1),('R',1)):arm(G,T,d,g,[hp[0]+g*.17,hp[1]+.30,c[2]-.30],(g*.6,-.2,-1))
            L.append(one(G,T))
        C['hold']=(L,sec);G,T,_=frames('Idle',1);c=T[0][I['Chest']];hp=(T[0][I['Thigh.L']]+T[0][I['Thigh.R']])/2;out['case']=np.array([hp[0],hp[1]+.30,c[2]-.30])
    return out
@person
def v_eli():walker('v_eli','Eli_Day',extra=('carry','hold','dine','sitdown','standup'),dn=dict(lean=11,rest=((-.17,.24),(.19,.25))))
@person
def v_coralie():walker('v_coralie','15_CoralieHayes_Day',extra=('dine','sitdown','standup'),dn=dict(lean=8,rest=((-.18,.20),(.18,.22)),talks=.30))
@person
def v_grant():walker('v_grant','13_GrantSterling_Day',extra=('dine','sitdown','standup'),dn=dict(lean=9,rest=((-.21,.22),(.21,.24)),talks=.22,carve=True))
@person
def v_alexander():walker('v_alexander','19_AlexanderHaddad_Day')
@person
def v_sinclair():walker('v_sinclair','24_VivienneSinclair_Signature',extra=('tuck',))
@person
def v_boots():
    """Naomi under the old tractor: on her back on a creeper, knees up, boots flat on the ground. Only what shows is kept: from the knees down, and the right forearm and hand,
    which comes out for the wrench (clip reach). Head towards -y, face up; the edge of the tractor goes at info['edge'] (y), past which only shins and boots lie"""
    s=body('21_NaomiAkiyama_Day');s.curl(.03);I=s.i;C={};X=np.array([1.,0,0]);R=about(X,np.pi/2);lift=np.array([0,0,.17])
    def frames(c,n):S,T=s.g.skin(c,n);G=B@S[...,:3]@B.T;return G,np.einsum('fjab,jb->fja',G,s.p)+S[...,3]@B.T,float(T)
    def lie(G,T,reaching):
        G=np.einsum('ab,jbc->jac',R,G);T=T@R.T+lift;hp=(T[I['Thigh.L']]+T[I['Thigh.R']])/2
        for d,g in(('L',-1),('R',1)):
            reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,np.array([hp[0]+g*.17,hp[1]+.62,.10]),pole=(g*.15,.2,1));place(s,G,T,I['Foot.'+d],about(X,-np.pi/2*.92))
        c=T[I['Chest']]
        if reaching:reach(s,G,T,'UpperArm.R','Forearm.R','Hand.R',np.array([c[0]+.42,hp[1]+.36,.07]),pole=(1,0,.3))
        else:reach(s,G,T,'UpperArm.R','Forearm.R','Hand.R',np.array([c[0]+.12,c[1]-.05,c[2]+.42]),pole=(1,-.2,-.2))
        reach(s,G,T,'UpperArm.L','Forearm.L','Hand.L',np.array([c[0]-.14,c[1]-.10,c[2]+.40]),pole=(-1,-.2,-.2))
        return G,T
    one=lambda G,T:merged(s,matrices(s,G,T))
    for k,r_ in(('under',0),('reach',1)):
        G0,T0,sec=frames('Idle',12);L=[]
        for i in range(12):G,T=lie(G0[i].copy(),T0[i].copy(),r_);L.append(one(G,T))
        C[k]=(L,sec)
    C['stand']=C['under']
    G,T,_=frames('Idle',1);G,T=lie(G[0],T[0],0);base=one(G,T);hp=(T[I['Thigh.L']]+T[I['Thigh.R']])/2;knee=(T[I['Shin.L']]+T[I['Shin.R']])/2
    P=[]
    for q in wear(s,bare=('Shin','Foot','Toe')):
        J,w=q['JW'];keepb=[BI[b+d] for b in('shin','foot','toe') for d in SIDES]+[BI[b+'R'] for b in('fore','hand','fing','tip','thumb')]
        m=(np.isin(J,keepb)*w).sum(1)>.5;q=keep(q,m)
        if len(q['T']):P.append(q)
    write('v_boots',s,P,base,{'clips':C,'stride':1,'runstride':1,'edge':round(float(knee[1]),3),'hips':np.round(hp,3).tolist()},cap=256,first=0,cells=((.016,.024),(.045,.07)),fine=True);print('   knees at',knee.round(3),'hips',hp.round(3))
def tinted(s,cloth=(1,1,1),hair=(1,1,1)):
    for q in s.pieces:
        h=re.match('Hair|Espresso',q['name']);d=np.array(hair if h else cloth)
        if q['name'] in('Portrait','skin','mouth','shade','Base') or (d==1).all():continue
        if q['im'] is not None:q['im']=srgb(np.clip(lin(q['im'])*d,0,1))
        else:q['C']=np.clip(q['C']*d,0,1)
    return s
@person
def hank():
    """Hank on his tractor in the vines, in a work jacket, seen from the road"""
    s=tinted(body('30_MrBriggs_Signature'),cloth=(1.15,.95,.7));s.curl(.024,(0,.55,0));driver('hank',s,wear(s),first=1,fine=False,cells=((.014,.022),(.045,.07)))
@person
def grant():
    s=body('13_GrantSterling_Day');s.curl(.024,(0,.55,0));driver('grant',s,wear(s,bare=('Forearm',)))
@person
def alexander():
    s=body('19_AlexanderHaddad_Day');s.curl(.024,(0,.55,0));driver('alexander',s,wear(s,bare=('Forearm',)))
# ---------- Libra, Saturday 7:25 to 8:00 PM (routes/libra): the drive to Harbour Heights in black tie, and Beaumont Street on foot ----------
# Eli at the wheel and on foot in his tuxedo (the look castkit/cast.py suit(...,'x','Eli_BlackTie') makes for the school), and the valet under the awning:
# the Siberia doorman's dark double-breasted coat with Marcus's face (neither is in Saturday evening's story), in white gloves.
def dressed(name,f,parts=(),gloves=None,**w):
    """walker() for somebody put together from two models of the same skeleton: the body of f with the head (face, skin of the head, mouth) and the
    hair of another (parts: (model, 'head'), (model, 'hair')), cut triangle by triangle where the head's bones take over, the skin of the body
    coloured as the new head's; and in gloves of a colour"""
    global body,wear
    b0,w0=body,wear
    HEAD='Head|Jaw|Lid|Brow|Forelock|Pony|Visor'
    hair=lambda q:bool(re.match('Hair|Espresso',q['name']))
    def cut(b,q,head):                                # the triangles of a piece that the head's bones carry (or the others)
        hw=np.where(np.isin(q['J'],[b.i[n] for n in b.n if re.match(HEAD,n)]),q['W'],0).sum(1);t=hw[q['T']].mean(1)>.6
        T=q['T'][t==head];u=np.zeros(len(q['P']),bool);u[np.unique(T)]=1
        return keep({**q,'T':T},u) if len(T) else None
    def mixed(n):
        s=b0(n)
        for m,k in parts:
            d=b0(m);assert d.n==s.n,(m,'another skeleton');r=s.p[s.i['Head'],2]/d.p[d.i['Head'],2]
            if k=='hair':s.pieces=[q for q in s.pieces if not hair(q)]+[dict(q,P=q['P']*r) for q in d.pieces if hair(q)];continue
            tone={q['name']:np.median(q['C'],0) for q in d.pieces if q['name'] in('skin','shade')}
            keep_=[]
            for q in s.pieces:
                if hair(q):keep_.append(q);continue
                y=cut(s,q,False)
                if y is None:continue
                if q['name'] in tone:y['C']=y['C']*tone[q['name']]/np.maximum(np.median(q['C'],0),1e-4)
                keep_.append(y)
            s.pieces=keep_+[dict(y,P=y['P']*r) for y in(cut(d,q,True) for q in d.pieces if not hair(q)) if y is not None]
        return s
    def gloved(s,**o):
        P=w0(s,gloves=gloves is not None or o.pop('gloves',False),**o)
        for q in P:                                   # wear() makes gloves black leather: these are cotton of the colour asked
            if gloves is not None and q['kind']=='leather' and np.allclose(q['C'],.022):q['C']=np.tile(np.array(gloves,float),(len(q['C']),1));q.update(kind='cloth',gloss=.1)
        return P
    body,wear=mixed,gloved
    try:walker(name,f,**w)
    finally:body,wear=b0,w0
@person
def x_eli():walker('x_eli','Eli_BlackTie',bare=('Neck',))
@person
def elitux():
    s=body('Eli_BlackTie');s.curl(.024,(0,.55,0));driver('elitux',s,wear(s,bare=()))
@person
def valet():dressed('valet','62_SiberiaDoorman_Signature',parts=(('63_TheBarman_Signature','head'),('63_TheBarman_Signature','hair')),gloves=(.86,.86,.83),bare=('Neck',))
# Saturday 10 PM on the Beaumonts' front steps (routes/libra steps.js): the headmaster and Tripp as they were at dinner, in Eli's dinner jacket with
# their own heads and hair (castkit/cast.py TUX('_pem'), TUX('_tripp'), as ../beaumont dresses them)
@person
def biancanight():
    # Bianca at the wheel of her Maserati after the dinner (routes/libra steps.js), in the dress she wore at the table (17_BiancaBeaumont_Night, as aria's)
    s=body('17_BiancaBeaumont_Night');s.curl(.023,(0,.55,0));driver('biancanight',s,wear(s,bare=('Forearm','Thigh','Shin','Foot','Toe')),hip=(-.337,-.105,.425),lean=12)
@person
def w_pemtux():dressed('w_pemtux','Eli_BlackTie',parts=(('23_ArchibaldPembroke_Signature','head'),('23_ArchibaldPembroke_Signature','hair')),bare=('Neck',))
@person
def w_tripptux():dressed('w_tripptux','Eli_BlackTie',parts=(('07_LowellThatcherKingsleyIII_Night','head'),('07_LowellThatcherKingsleyIII_Night','hair')),bare=('Neck',))
# Tripp come out to the kerb at 10 PM without his coat (writing/saturday/SCRIPT.md sat-steps-tripp): the same black tie in shirtsleeves
def shirtpicture(im):
    """the suit's picture (1024 square: the front on the left half, the back on the right, the jacket above the middle, the trousers below): the jacket
    painted out as a white dress shirt that keeps the broad folds of the cloth; the shirt front, its studs and the bow tie as they were; a black silk
    cummerbund round the front of the waist, the shirt tucked in at the back"""
    im=im.copy();H,W,_=im.shape;f=W/1024;L=im.mean(2);mid=int(512*f)
    soft=np.asarray(Image.fromarray((np.clip(L,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9*f)),float)/255    # the folds without the lapels' edges
    white=np.array([.80,.77,.72]);k=np.clip(.86+.14*soft[:mid]/max(float(np.median(soft[:int(400*f)])),1e-3),.72,1.04)
    r,c=np.mgrid[:mid,:W];x=c/f;y=r/f
    keep_=((abs(x-259)<44)&(y<300)&(L[:mid]>.33))|((abs(x-259)<40)&(y<44))          # the shirt front between the lapels, and the bow tie at its top
    band=(.028+.018*np.sin((y-345)*np.pi/11)**8)[...,None]*np.array([1,1,1.12])     # the cummerbund's pleats, on the jacket's last band above the waist
    front=(y>=345)&(y<412)&(x<512)
    im[:mid]=np.where(keep_[...,None],im[:mid],np.where(front[...,None],band,white[None,None]*k[...,None]))
    return im
def shirtsleeves(s):
    """Eli_BlackTie without the dinner jacket: its skirt below the waist gone (the trousers' own top is under it), the band above the waist drawn in to the
    trousers as a cummerbund, the satin edge of the jacket's hem gone, and the jacket's picture painted as the shirt (shirtpicture)"""
    arm=[s.i[n] for n in s.n if re.match('UpperArm|Forearm|Hand|Clavicle',n)];k=s.p[s.i['Head'],2]/1.65
    for q in s.pieces:
        if not q['name'].startswith('Midnight'):continue
        a=lambda:np.where(np.isin(q['J'],arm),q['W'],0).sum(1)>.5
        v=q['uv'][:,1];skirt=(v>.395)&(v<.5)&~a();q['T']=q['T'][~skirt[q['T']].all(1)];q.update(keep(q,np.ones(len(v),bool)))
        v=q['uv'][:,1];w=(v>.395)&(v<.45)&~a();q['P'][w,:2]*=.125/np.hypot(q['P'][w,0],q['P'][w,1]).mean();q['P'][w,2]=1.03*k
        # the sleeves (each a piece of its own) are made inside out in the model, unseen on the black jacket: white, they took no light and came out grey.
        # A sleeve whose faces mostly look into the arm is turned outward, all of it (the shoulder and the elbow too)
        c=parts(q);aw=np.where(np.isin(q['J'],arm),q['W'],0).sum(1);out=np.zeros(len(c))
        for d in SIDES:
            for bn,cn in(('UpperArm.','Forearm.'),('Forearm.','Hand.')):
                b=s.i[bn+d];a0,a1=s.p[b],s.p[s.i[cn+d]];w=np.where(q['J']==b,q['W'],0).sum(1)>.5
                if not w.any():continue
                ax=a1-a0;t=np.clip(((q['P'][w]-a0)@ax)/(ax@ax),0,1);out[w]=np.sign((q['N'][w]*(q['P'][w]-(a0+t[:,None]*ax))).sum(1))
        for u in np.unique(c):
            m=c==u
            if aw[m].mean()>.5 and out[m].sum()<0:q['N'][m]=-q['N'][m]
        if q['im'] is not None:q['im']=shirtpicture(q['im'])
    for q in s.pieces:
        if q['name']!='Gloss':continue
        c=parts(q);hem=np.zeros(len(c),bool)
        for u in np.unique(c):
            m=c==u;lo,hi=q['P'][m].min(0),q['P'][m].max(0)
            if hi[2]-lo[2]<.05*k and lo[2]>.7*k and hi[0]-lo[0]>.3*k:hem|=m
        q.update(keep(q,~hem))
    return s
@person
def w_trippshirt():
    global body
    b0=body;body=lambda n:shirtsleeves(b0(n)) if n=='Eli_BlackTie' else b0(n)
    try:dressed('w_trippshirt','Eli_BlackTie',parts=(('07_LowellThatcherKingsleyIII_Night','head'),('07_LowellThatcherKingsleyIII_Night','hair')),bare=('Neck',))
    finally:body=b0
# ---------- the two motorcycles of Saturday night: Scarlett on her red and silver MV Agusta F4, Eli on her black bike in his black tie, in her spare helmet ----------
def lidband(main,stripe,band):
    """lid(), and the cream band either side of the red line in a third colour"""
    f=lid(main,stripe)
    def g(C):
        w=(C[:,0]>.8)&(C[:,2]>.7);C=f(C);C[w]=band;return C
    return g
@person
def scarlett():
    """racer() in black leather (her night coat and trousers), a red helmet with a silver band, and her dark red hair falling from under it"""
    v=body('01_VeraMoretti_Helmet');s=body('18_ScarlettVoss_Night');s.curl(.025,(0,.55,0));P=wear(s,gloves=True,rider=True)
    for q in P:
        if q['name'] in('Cloth officer','Tint 14151b','Trouser ink'):q.update(kind='leather',gloss=.3)
    H=helmet(v,s,1.,lidband([.42,.012,.018],[.30,.31,.34],[.70,.71,.74]));A=np.concatenate([q['P'] for q in H]);c=(A.min(0)+A.max(0))/2;a=(A.max(0)-A.min(0))/2
    q=next(q for q in s.pieces if q['name'].startswith('Hair'));r=np.sqrt((((q['P']-c)/a)**2).sum(1));q=keep(q,(r>.97)&(q['P'][:,1]<.03));q['JW']=weights(s,q)
    rider('scarlett',s,rollneck(P,s)+H+[dress(q,s,group='head')],visor=.62)
@person
def elibt():
    """Eli in black tie on Scarlett's black bike: the bow tie taken off (three small black pieces of Gloss at the throat), the collar open on his neck, a black helmet with two thin silver lines"""
    v=body('01_VeraMoretti_Helmet');s=body('Eli_BlackTie');k=s.g.over[0,0];h=s.p[s.i['Head']]
    for q in s.pieces:
        if q['name']!='Gloss':continue
        c=parts(q);tie=np.zeros(len(c),bool)
        for u in np.unique(c):
            m=c==u;lo,hi=q['P'][m].min(0),q['P'][m].max(0)
            if lo[2]>h[2]-.2*k and hi[2]<h[2]-.08*k and lo[1]>.07*k and max(-lo[0],hi[0])<.08*k:tie|=m
        u=np.zeros(len(c),bool);u[np.unique(q['T'][~tie[q['T']].any(1)])]=1;q.update(keep(q,u))
    s.curl(.026,(0,.55,0));P=wear(s,gloves=True,rider=True,bare=('Neck',))
    rider('elibt',s,P+helmet(v,s,1.03,lidband([.012,.012,.014],[.012,.012,.014],[.62,.63,.66])),visor=.62)
# ---------- Virgo (routes/virgo): outside Altair at one in the morning. Eli on foot in black tie with the tie off (as elibt), Vera in her riding jacket, Alexander at the door ----------
def untie(s):
    """the bow tie taken off: the three small black pieces of Gloss at the throat (as elibt)"""
    k=s.g.over[0,0];h=s.p[s.i['Head']]
    for q in s.pieces:
        if q['name']!='Gloss':continue
        c=parts(q);tie=np.zeros(len(c),bool)
        for u in np.unique(c):
            m=c==u;lo,hi=q['P'][m].min(0),q['P'][m].max(0)
            if lo[2]>h[2]-.2*k and hi[2]<h[2]-.08*k and lo[1]>.07*k and max(-lo[0],hi[0])<.08*k:tie|=m
        u=np.zeros(len(c),bool);u[np.unique(q['T'][~tie[q['T']].any(1)])]=1;q.update(keep(q,u))
    for q in s.pieces:                                # and the bow tie painted on the shirt front of the suit's picture: gone, with the collar open
        if q['name'].startswith('Midnight') and q['im'] is not None:q['im']=openneck(q['im'])
    return s
def openneck(im):
    """the suit's picture (1024 square, the shirt front at the top middle): the painted bow tie replaced by the shirt's pleats, a V of skin at the throat
    with a shadow in it, and the collar's points turned out either side"""
    im=im.copy();H,W,_=im.shape;f=W/1024
    src=np.median(im[int(73*f):int(81*f)],0)         # the pleats just under where the tie was, column by column
    im[:int(72*f),int(196*f):int(322*f)]=src[None,int(196*f):int(322*f)]
    cx,tip,half=259*f,46*f,26*f;skin,deep=np.array([.80,.58,.44]),np.array([.52,.34,.25])
    for r in range(int(tip)+3):
        w=half*(1-r/tip)
        for c in range(int(cx-half-6),int(cx+half+7)):
            d=abs(c-cx)-w
            if d<0:t=r/tip;im[r,c]=skin*(1-.45*t)+deep*.45*t
            elif d<2.2*f:im[r,c]=im[r,c]*.55
    for g in(-1,1):
        for k in range(int(40*f)):
            t=k/(40*f);r=int(t*30*f);c=int(cx+g*(half+2*f+t*22*f))
            for dr in(-1,0,1):
                if 0<=r+dr<H:im[r+dr,c]=im[r+dr,c]*(.62 if dr==0 else .8)
    return im
@person
def eliopen():
    """Eli at the wheel in black tie with the tie off and the collar open (Virgo's race home; elitux keeps the tie for Libra and Leo)"""
    s=untie(body('Eli_BlackTie'));s.curl(.024,(0,.55,0));driver('eliopen',s,wear(s,bare=()))
@person
def w_eliopen():
    global body
    b0=body;body=lambda n:untie(b0(n)) if n=='Eli_BlackTie' else b0(n)
    try:walker('w_eliopen','Eli_BlackTie',bare=('Neck',),extra=('hug','hood'),hood={'seat':.65,'legs':'apart','lean':16.})   # motion-hood: on the 911's bonnet at Virgo
    finally:body=b0
@person
def w_vera():walker('w_vera','01_VeraMoretti_Night',bare=('Neck',),extra=('hug','hood'),hood={'seat':.65})   # motion-hood: on the 911's bonnet at Virgo (routes/virgo/story.js HOOD)
@person
def w_alexnight():walker('w_alexnight','19_AlexanderHaddad_Night')
# ---------- Taurus, Saturday 4 PM (routes/taurus): Hank, the vineyard's old hand, on his tractor in the vines ----------
# His own look, put together from the cast (none of these people is in the vineyard): Wes Calloway's ranch jacket and jeans, worn and faded; Lyle's face
# and hands, browned and lined by the sun; Mr Briggs's flat cap over its short grey hair, gone a dusty tan. On the tractor's seat (routes/taurus/places.js
# TSEAT, the 911's seat moved by .337, -.505, .795): the left hand on the wheel, the right on his knee, the feet out on the footplates either side of the gearbox. The right
# hand is open; poses 0 and 1 are a wave with it (the road is on his right), 2 to 4 sitting. people.js blends them as RIDER.seat()'s steer
def farmhand(s):
    """Wes's clothes with Lyle's head and Briggs's cap and hair, sized to Wes by the head joint"""
    HEAD='Head|Jaw|Lid|Brow|Forelock|Pony|Visor'
    def cut(b,q,head):
        hw=np.where(np.isin(q['J'],[b.i[n] for n in b.n if re.match(HEAD,n)]),q['W'],0).sum(1);t=hw[q['T']].mean(1)>.6
        T=q['T'][t==head];u=np.zeros(len(q['P']),bool);u[np.unique(T)]=1
        return keep({**q,'T':T},u) if len(T) else None
    face,cap=body('73_Lyle_Signature'),body('30_MrBriggs_Signature')
    for d in(face,cap):assert d.n==s.n,'another skeleton'
    rf,rc=s.p[s.i['Head'],2]/face.p[face.i['Head'],2],s.p[s.i['Head'],2]/cap.p[cap.i['Head'],2]
    tone={q['name']:np.median(q['C'],0) for q in face.pieces if q['name'] in('skin','shade')}
    out=[]
    for q in s.pieces:
        if re.match('Hair',q['name']):continue
        y=cut(s,q,False)
        if y is None:continue
        if q['name'] in tone:y['C']=y['C']*tone[q['name']]/np.maximum(np.median(q['C'],0),1e-4)
        out.append(y)
    out+=[dict(y,P=y['P']*rf) for y in(cut(face,q,True) for q in face.pieces if not re.match('Hair',q['name'])) if y is not None]
    out+=[dict(q,P=q['P']*rc) for q in cap.pieces if re.match('Hair|Tint 5f503d|Tint 4b4233',q['name'])]
    s.pieces=out
    sun=np.array([.93,.80,.68])                       # weathered: browner, a little darker
    for q in s.pieces:
        n=q['name'];d=sun if n in('Portrait','skin','shade') else np.array([1.25,1.12,.82]) if n.startswith('Tint 5f503d') or n.startswith('Tint 4b4233') else np.array([1.05,.98,.88]) if n=='Cloth ranch' else np.array([1.12,1.1,1.05]) if n=='Trouser jean' else None
        if d is None:continue
        if q['im'] is not None:q['im']=srgb(np.clip(lin(q['im'])*d,0,1))
        else:q['C']=np.clip(q['C']*d,0,1)
    return s
def tractorseat(name,s,pieces,hip=(-.337,-.115,.405),lean=4,feet=((-.715,.43,.0),(.04,.43,.0)),at=74,elbow=(.45,-.25,-.9),wave='R',**w):
    """driver() on a tractor: feet wide on the footplates, one hand on the wheel, the other (wave) on his knee or waving in two poses"""
    I=s.i;miss=[];g0=1 if wave=='R' else -1
    def rest():
        G,T=s.clip('Drive');T+=np.array(hip)-(T[I['Thigh.L']]+T[I['Thigh.R']])/2
        place(s,G,T,I['Hips'],about(X,np.radians(lean)));place(s,G,T,I['Neck'],about(X,np.radians(-lean*.55)));place(s,G,T,I['Head'],about(X,np.radians(-lean*.45)))
        for d,g in(('L',-1),('R',1)):
            h=s.hand[d];t=np.radians(g*at);out=np.sin(t)*X+np.cos(t)*WU;rim=WC+WR*out;tan=unit(np.cross(out,WA));tan*=np.sign(tan@WU) or 1
            b=unit(out*.80-WA*.60);f=unit(np.cross(b,tan));f*=np.sign(f@WA);K=rim+b*s.r;wr=K-f*h['len']
            miss.append(reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,np.array(feet[0 if d=='L' else 1]),pole=(g*.9,.6,.5)))
            if d==wave:                               # the waving hand rests on his knee, palm down, until it goes up
                hp,kn=T[I['Thigh.'+d]],T[I['Shin.'+d]];f=unit(kn-hp);f=unit(f+np.array([-g*.25,0,0]));wr=hp+(kn-hp)*.62+np.array([0,0,.075])
                miss.append(reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,wr,pole=(g*.6,-.3,-.8)));hand(G,T,d,f,np.array([0,0,1.]));continue
            miss.append(reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,wr,pole=(g*elbow[0],elbow[1],elbow[2])))
            hand(G,T,d,f,b)
        return G,T
    def hand(G,T,d,f,b):
        h=s.hand[d];b=unit(b-f*(b@f));F=lambda f,b:np.stack([f,b,np.cross(f,b)],1);H=F(f,b)@F(h['f'],h['b']).T;j=I['Hand.'+d];e=I['Forearm.'+d];ax=unit(T[j]-T[e]);u=G[e]@h['b'];v=H@h['b'];u=unit(u-ax*(u@ax));v=unit(v-ax*(v@ax))
        G[e]=about(ax,np.arctan2(np.cross(u,v)@ax,u@v)*.5)@G[e]
        for q in(j,*[I[x+'.'+d] for x in('Index','Middle','Ring','Little','Thumb')]):G[q]=H;T[q]=T[j]+H@(s.p[q]-s.p[j])
    poses=[]
    for k,(side,up) in enumerate(((.40,.30),(.16,.44))):      # the hand up beside the head, the forearm swung out and back in
        G,T=rest();d=wave;sh=T[I['UpperArm.'+d]];to=sh+np.array([g0*side,.10,up])
        miss.append(reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,to,pole=(g0,-.2,-.6)))
        f=unit(T[I['Hand.'+d]]-T[I['Forearm.'+d]]);hand(G,T,d,f,np.array([-g0*.35,-1.,0]))
        poses.append(merged(s,matrices(s,G,T)))
    G,T=rest();base=merged(s,matrices(s,G,T));poses+=[base,base,base]
    write(name,s,pieces,base,{'poses':poses,'neck':T[I['Head']].round(5).tolist(),'blink':lids(s)},**w);print('   reach missed by',[round(float(m),3) for m in miss],'head',T[I['Head']].round(3))
@person
def t_hank():
    s=farmhand(body('31_WesCalloway_Signature'))
    P={id(q):(q['P'].copy(),q['N'].copy()) for q in s.pieces};s.curl(.024,(0,.55,0))
    for q in s.pieces:                                # the waving hand stays open: its fingers as they were
        F=[s.i[x+'.R'] for x in('Index','Middle','Ring','Little','Thumb')];w=np.where(np.isin(q['J'],F),q['W'],0).sum(1)>.02
        if w.any():q['P'][w],q['N'][w]=P[id(q)][0][w],P[id(q)][1][w];q.setdefault('tip',np.zeros(len(q['P'])))[w]=0
    tractorseat('t_hank',s,wear(s,bare=('Forearm',)),first=1,fine=False,cells=((.014,.022),(.045,.07)))
# Sunday afternoon, The Rivalry (routes/rivalry): everybody in their own day clothes at Ellery Cove and at the Front Gates. At the wheel (rv_*) and on foot (wv_*)
@person
def rv_tripp():traffic('rv_tripp','07_LowellThatcherKingsleyIII_Day')
@person
def rv_darius():traffic('rv_darius','05_DariusBennett_Day')
@person
def rv_julian():traffic('rv_julian','03_JulianReyes_Day')
@person
def rv_hollis():traffic('rv_hollis','10_HollisVanDorn_Signature')
@person
def rv_fitz():traffic('rv_fitz','11_FitzgeraldCarrington_Signature')
@person
def rv_sebastian():traffic('rv_sebastian','04_SebastianWalsh_Day')
@person
def wv_tripp():walker('wv_tripp','07_LowellThatcherKingsleyIII_Day')
@person
def wv_brooks():walker('wv_brooks','08_BrooksAldrich_Day')
@person
def wv_darius():walker('wv_darius','05_DariusBennett_Day')
@person
def wv_julian():walker('wv_julian','03_JulianReyes_Day')
@person
def wv_hollis():walker('wv_hollis','10_HollisVanDorn_Signature')
@person
def wv_fitz():walker('wv_fitz','11_FitzgeraldCarrington_Signature')
@person
def wv_ashby():walker('wv_ashby','09_PrestonAshby_Signature')
@person
def wv_sebastian():walker('wv_sebastian','04_SebastianWalsh_Day')
# Sunday noon to three, Aquarius (routes/aquarius): Naomi's garage and the mountain road. On foot (wa_*), Naomi at the wheel of the 911 for the tape (na_naomi),
# and Naomi on her motorcycle in a white helmet with a red line (naomi: an opponent's rider is found by the opponent's name). Eli on foot is v_eli, at the wheel eliday
@person
def wa_naomi():walker('wa_naomi','21_NaomiAkiyama_Day')
@person
def wa_odell():walker('wa_odell','65_OdellCrane_Signature')
@person
def wa_pru():walker('wa_pru','66_PrudenceWhitlock_Signature')
@person
def wa_theo():walker('wa_theo','06_TheoPark_Day')
@person
def na_naomi():traffic('na_naomi','21_NaomiAkiyama_Day')
@person
def naomi():racer('naomi','21_NaomiAkiyama_Day',lid([.80,.80,.78],[.42,.03,.03]),1.)
# Odell rides the motorcycle Eli borrowed back up the hill from Ellery Cove (aquarius-after), in a plain dark helmet
@person
def odell():racer('odell','65_OdellCrane_Signature',lid([.10,.10,.11],[.22,.22,.24]),1.)
# Sunday six o'clock, Capricorn (routes/capricorn): Conrad in the very good coat, on foot at his gatehouse (wc_conrad) and at the wheel of his silver car (rc_conrad)
@person
def wc_conrad():walker('wc_conrad','20_ConradBlackwell_Signature')
@person
def rc_conrad():traffic('rc_conrad','20_ConradBlackwell_Signature')
# Sunday eleven o'clock, Pisces (observatory/road): Marina at the wheel of her silver car, Eli's red one behind her up to the observatory (as biancanight's)
@person
def rd_marina():
    s=body('22_MarinaDelphine_Night');s.curl(.023,(0,.55,0));driver('rd_marina',s,wear(s,bare=('Forearm','Thigh','Shin','Foot','Toe')),hip=(-.337,-.105,.425),lean=12)
if __name__=='__main__':
    a=sys.argv[1:]
    if not a:raise SystemExit(__doc__)
    MODELS=Path(a[0]);[PEOPLE[n]() for n in(a[1:] or PEOPLE)]
