"""The moves of motion.js for one of the new cast, on that person's own skeleton (opening/people/motion/motion.js, body.follow).
What the model brings (Walk, Jog, Idle, Speak, Seated) is used as it is; a longer step for the faster gaits is the same step, wider. What it does not have (doors, stairs, creeping, the car, the telephone)
is the game's old clip on these bones: Rig.carry.
   moves(model, tall, out, old)   old: folder with skeleton.json, motion.json, motion.bin; out gets the same three"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from forge import *
def q2m(q):return Glb.quat(q)
def m2q(M):
    M=np.asarray(M,float);t=np.trace(M,axis1=-2,axis2=-1);x=np.sqrt(np.maximum(0,1+2*M[...,0,0]-t))/2;y=np.sqrt(np.maximum(0,1+2*M[...,1,1]-t))/2;z=np.sqrt(np.maximum(0,1+2*M[...,2,2]-t))/2;w=np.sqrt(np.maximum(0,1+t))/2
    c=np.stack([np.stack([x,y,z,w],-1)]*4,-2);a=np.array([[1,1,1,1]]*4)
    # each of the four ways to read it; the one with the largest part is taken
    m01,m02,m12,m10,m20,m21=M[...,0,1],M[...,0,2],M[...,1,2],M[...,1,0],M[...,2,0],M[...,2,1]
    A=np.stack([np.stack([4*x*x,m01+m10,m02+m20,m21-m12],-1),np.stack([m01+m10,4*y*y,m12+m21,m02-m20],-1),np.stack([m02+m20,m12+m21,4*z*z,m10-m01],-1),np.stack([m21-m12,m02-m20,m10-m01,4*w*w],-1)],-2)
    k=np.stack([x,y,z,w],-1).argmax(-1);q=np.take_along_axis(A,k[...,None,None].repeat(4,-1),-2)[...,0,:];return q/np.linalg.norm(q,axis=-1,keepdims=True)
class Body:
    def __init__(s,rig,shoe):
        s.r=rig;s.b=rig.body();s.shoe=shoe;s.main={}                                       # which joint leads each bone of the 42
        for j,n in enumerate(rig.n):
            if re.match('Root|Jaw|Brow|Lid|Forelock|Pony|Visor',n):continue
            s.main[rig.map[j]]=j
    def json(s):
        r=s.r;f=[]
        for j,n in enumerate(r.n):
            b=r.map[j];off=np.zeros(3) if s.main.get(b)==j else r.p[j]-r.p[s.main[b]];f.append([int(b),*np.concatenate([r.A[j],(off-r.A[j]@r.p[j])[:,None]],1).reshape(-1).round(6).tolist()])
        return {**{k:OLD[k] for k in ('bones','parents','cx','floor','scale')},'bind':s.b.round(5).tolist(),'shoe':[x.round(4).tolist() for x in s.shoe],'splay':float(np.arctan2(*(s.b[OI['ball_l']]-s.b[OI['foot_l']])[[0,1]]*[1,-1])),'follow':f}
    def encode(s,G,T):
        """turns and places of the joints -> what motion.js keeps: 42 turns, each from its parent's, and how far the hips are from rest"""
        F=len(G);R=np.tile(np.eye(3),(F,42,1,1))
        for b,j in s.main.items():R[:,b]=G[:,j]@s.r.A[j].T
        q=m2q(np.stack([R[:,OI['spine_01']],R[:,OI['spine_03']]],1));q[:,1]*=np.sign((q[:,0]*q[:,1]).sum(-1,keepdims=True)+1e-12);h=q.sum(1);R[:,OI['spine_02']]=q2m(h/np.linalg.norm(h,axis=-1,keepdims=True))
        for b in range(42):
            if b not in s.main and OB[b]!='spine_02':R[:,b]=R[:,OP[b]]
        L=R.copy()
        for b in range(1,42):L[:,b]=np.swapaxes(R[:,OP[b]],-1,-2)@R[:,b]
        return m2q(L),T[:,s.main[0]]-s.b[0]
    def fk(s,q,o):
        L=q2m(q);R=L.copy();P=np.zeros((len(q),42,3));P[:,0]=s.b[0]+o
        for b in range(1,42):p=OP[b];R[:,b]=R[:,p]@L[:,b];P[:,b]=P[:,p]+R[:,p]@(s.b[b]-s.b[p])
        return R,P
    def feet(s,q,o):
        """heel, ball and tip of both shoes (frames, 2, 3, 3)"""
        R,P=s.fk(q,o);out=np.zeros((len(q),2,3,3))
        for i,d in enumerate('lr'):
            sh=s.shoe*[1,1,1] if i==0 else s.shoe*[-1,1,1]+[2*CX,0,0];f,b=OI['foot_'+d],OI['ball_'+d]
            out[:,i,0]=P[:,f]+R[:,f]@(sh[0]-s.b[f]);out[:,i,1]=P[:,b]+R[:,b]@(sh[1]-s.b[b]);out[:,i,2]=P[:,b]+R[:,b]@(sh[2]-s.b[b])
        return out
def shoe_of(g,r):
    """heel, ball and tip of the left shoe as motion.js wants them, from the mesh"""
    V=[]
    for p in g.g['meshes'][0]['primitives']:
        a=p['attributes'];W=g.acc(a['WEIGHTS_0']);J=g.acc(a['JOINTS_0']);on=np.where(np.isin(J,[r.i['Foot.L'],r.i['Toe.L']]),W,0).sum(1)>.6;V.append(r.space(g.acc(a['POSITION'])[on]))
    V=np.concatenate(V);V=V[V[:,2]<FLOOR+.03];b=r.body();f=r.i['Foot.L'];V=b[OI['foot_l']]+(V-r.p[f])@r.A[f].T;z=V[:,2].min();h=V[V[:,1]>V[:,1].max()-.02].mean(0);t=V[V[:,1]<V[:,1].min()+.02].mean(0);ba=b[OI['ball_l']]
    return np.array([[h[0],h[1]-.012,z],[ba[0],ba[1],z],[t[0],t[1]+.012,z+.004]])
def widen(B,q,o,k):
    """the same step, k times as wide: legs and arms swing further about their middle, and the hips come down as far as that needs"""
    q=q.copy();ref=B.feet(q,o)[...,2].min((1,2))
    for n in ('thigh_l','thigh_r','upperarm_l','upperarm_r'):
        b=OI[n];x=q[:,b]*np.sign((q[:,b]*q[:1,b]).sum(-1,keepdims=True)+1e-12);m=x.mean(0);m/=np.linalg.norm(m);M=q2m(m);D=m2q(np.swapaxes(M,-1,-2)@q2m(x));D*=np.sign(D[:,3:]+1e-12);a=2*np.arccos(np.clip(D[:,3],-1,1));s=np.sin(a/2);ax=D[:,:3]/np.maximum(s,1e-6)[:,None]
        kk=k if 'thigh' in n else 1+(k-1)*.6;D=np.concatenate([ax*np.sin(a*kk/2)[:,None],np.cos(a*kk/2)[:,None]],1);q[:,b]=m2q(M@q2m(D))
    o=o.copy();low=ref-B.feet(q,o)[...,2].min((1,2));f=np.fft.rfft(low);f[4:]=0;o[:,2]+=np.fft.irfft(f,len(low));return q,o
def gait(B,q,o,dur):
    """starts the cycle where the left shoe comes down; tells how far it carries and when each shoe is on the ground"""
    F=len(q);S=B.feet(q,o);z=S[...,2].min(-1);y=S[:,:,1,1];v=(np.roll(y,-1,0)-np.roll(y,1,0))/2;zmin=z.min();on=(z<zmin+.022)&(v>0);m=np.median(v[on&(z<zmin+.012)]);on=(z<zmin+.022)&(v>.45*m)
    def run(a):                                                   # the one long stretch on the ground
        best=(0,0)
        for st in range(F):
            if a[st] and not a[st-1]:
                n=0
                while n<F and a[(st+n)%F]:n+=1
                best=max(best,(n,st))
        return best
    n0,s0=run(on[:,0]);n1,s1=run(on[:,1]);q=np.roll(q,-s0,0);o=np.roll(o,-s0,0);h=((s1-s0)%F)/F;duty=(n0+n1)/2/F;S=np.roll(S,-s0,0)
    down=''.join(str((f<n0)+2*(((f-(s1-s0))%F)<n1)) for f in range(F));return q,o,dict(speed=round(m*F*SC/dur,3),dist=round(float(m*F*SC),4),duty=round(duty,3),land=float(-S[0,0,1,1]*SC),landz=0.,ramp=0.,foot=[[0,round(duty,3)],[.5,round(.5+duty,3)]],down=down),h
def moves(model,tall,out,old=None,seat=(.172,.322)):
    old=Path(old or Path(__file__).parent/'old');M=json.loads((old/'motion.json').read_text());S=json.loads((old/'skeleton.json').read_text());raw=np.fromfile(old/'motion.bin','<i2').reshape(-1,171).astype(float);g=Glb(model);r=Rig(g,tall);B=Body(r,shoe_of(g,r));b0=np.array(S['bind']);OBd=type('',(),{'b':b0,'fk':Body.fk})()
    out=Path(out);rows=[];clips={};at=0
    def put(n,q,o,meta):
        nonlocal at
        q=q.copy()
        for f in range(1,len(q)):q[f]*=np.where((q[f]*q[f-1]).sum(-1,keepdims=True)<0,-1,1)
        rows.append(np.concatenate([np.round(q.reshape(len(q),-1)*32767),np.round(o*20000)],1).clip(-32767,32767).astype('<i2'));clips[n]={'at':at,'n':len(q),**meta};at+=len(q)
    def own(c,fps=30,settle=False):
        T=max(g.acc(x['input']).max() for x in g.ani[c]['samplers']);k=int(round(T*fps));A=r.native(g.skin(c,k)[0])
        if settle:A=r.settle(A,settle)
        G=A[...,:3];return (*B.encode(G,np.einsum('fjab,jb->fja',G,r.p)+A[...,3]),k/T,T)
    w,wo,_,wt=own('Walk',60);j,jo,_,jt=own('Jog',72);made={}
    for n,(q,o,t,k) in {'stroll':(w,wo,wt,1.),'walk':(w,wo,wt,1.22),'brisk':(w,wo,wt,1.42),'jog':(j,jo,jt,1.12),'run':(j,jo,jt,1.42)}.items():
        q2,o2=widen(B,q,o,k) if k>1 else (q,o);q2,o2,m,h=gait(B,q2,o2,t);made[n]=(q2,o2,{'fps':float(len(q2)/t),'loop':1,**m});print('  %-7s one cycle %.2f m, on the ground %.2f, lands %.2f m ahead, other foot at %.2f'%(n,m['dist'],m['duty'],m['land'],h))
    for n,c in M['clips'].items():
        meta={k:v for k,v in c.items() if k not in ('at','n')}
        if n[:-2] in ('stroll','walk','brisk') and n[-2]=='_':continue
        if n in made:put(n,*made[n]);continue
        nat={'idle':('Idle',30,False),'talk':('Speak',30,False),'talk2':('Speak',30,False),'sit':('Seated',30,seat),'idle2':('CheckTime',30,False)}.get(n)
        if nat:q,o,fps,T=own(*nat);put(n,q,o,{**meta,'fps':float(fps),'loop':1,'down':'3'*len(q)});continue
        x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4);q/=np.linalg.norm(q,axis=-1,keepdims=True);R,P=OBd.fk(q,x[:,168:]/20000);W=np.concatenate([R,(P-np.einsum('fbij,bj->fbi',R,b0))[...,None]],-1)
        put(n,*B.encode(*r.carry(W,b0,hands=bool(re.match('door|pull|car|drive|sit|stand',n)),pose=True)),meta)
    ph=M['phone'];ph={**ph,'at':(np.array(ph['at'])-b0[OI['hand_r']]+B.b[OI['hand_r']]).round(4).tolist()};out.mkdir(parents=True,exist_ok=True)
    (out/'skeleton.json').write_text(json.dumps(B.json(),separators=(',',':')));(out/'motion.json').write_text(json.dumps({**M,'clips':clips,'phone':ph},separators=(',',':')));(out/'motion.bin').write_bytes(np.concatenate(rows).tobytes());return B,made
if __name__=='__main__':
    # the measure of gait(), tried on the old walk: it should find 1.377 m, .635 and .425 m
    import warnings;warnings.filterwarnings('ignore')
    old=Path(__file__).parent/'old';M=json.loads((old/'motion.json').read_text());raw=np.fromfile(old/'motion.bin','<i2').reshape(-1,171).astype(float);B=type('',(Body,),{'__init__':lambda s:None})();B.b=np.array(OLD['bind']);B.shoe=np.array(OLD['shoe'])
    for n in ('walk_b','brisk_b','jog','run'):c=M['clips'][n];x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;_,_,m,h=gait(B,q,x[:,168:]/20000,c['n']/c['fps']);print(n,m['dist'],c['dist'],m['duty'],c['duty'],round(m['land'],3),round(c['land'],3),h)
