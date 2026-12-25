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
# motion-entry: a clean-up pass for the old clips carried onto the new skeleton (audit-core findings 5 and 9). World positions of every joint stay where
# the clip put them, except in the few frames of a knee kick or a loop seam, which are smoothed.
def qmul(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def turn(a,t):return np.concatenate([np.asarray(a)[None]*np.sin(t/2)[:,None],np.cos(t/2)[:,None]],1)            # a turn by t (per frame) about the unit axis a
def twist(q,a):t=2*np.arctan2(q[:,:3]@a,q[:,3]);return (t+np.pi)%(2*np.pi)-np.pi                              # how far q turns about a (swing-twist)
def axis(B,b,c):v=B.b[c]-B.b[b];return v/np.linalg.norm(v)
def bend(B,q,s):
    """the knee: how far it is bent (deg) and the normal of the plane it bends in, in the thigh's own frame"""
    t,c,f=OI['thigh_'+s],OI['calf_'+s],OI['foot_'+s];a=axis(B,t,c);d=np.einsum('fab,b->fa',Glb.quat(q[:,c]),axis(B,c,f));n=np.cross(a,d)
    k=np.degrees(np.arcsin(np.clip(np.linalg.norm(n,axis=-1),0,1)));return np.where(d@a<0,180-k,k),n-a[None]*(n@a)[:,None],a
def kneeplane(B,walk):
    """the knee's own bend plane, from the model's walk (where the thigh and the knee agree)"""
    out={}
    for s in 'lr':k,n,a=bend(B,walk,s);m=n[k>15].mean(0);out[s]=m/np.linalg.norm(m)
    return out
def qsmooth(q,f0,f1,sig,loop):
    """frames f0..f1 of q (one bone) as a gaussian average of their neighbours (sign-matched), the far ends of the window kept"""
    F=len(q);out=q.copy();R=int(3*sig)+1
    for f in range(f0,f1+1):
        acc=np.zeros(4);ref=q[f%F]
        for d in range(-R,R+1):
            g=f+d
            if loop:g%=F
            elif g<0 or g>=F:continue
            w=np.exp(-.5*(d/sig)**2);x=q[g];acc+=w*(x if (x*ref).sum()>=0 else -x)
        out[f%F]=acc/np.linalg.norm(acc)
    return out
def jump(x):return np.degrees(2*np.arccos(np.clip(np.abs((x[1:]*x[:-1]).sum(-1)),0,1))).max()          # a bone's largest turn from one frame to the next
SMOOTH={'stairsup','stairsdown','carin','carout'}        # the clips the game plays that had a kick or a seam (start, stop, turn*: unused, left as they were)
def clean(B,n,q,o,plane,meta,log=print):
    q=q.copy();F=len(q);note=[]
    # 1. the thigh's roll follows the knee: where the knee is bent, the thigh is turned about its own length until the knee bends in its own plane
    #    (the calf is turned back by as much, so nothing moves). carin 57-61 and carout 37-40 had the thigh rolled ~180 deg (the trouser wrung)
    for s in 'lr':
        k,nn,a=bend(B,q,s);h=plane[s];g=np.arctan2(np.cross(h,nn)@a,nn@h);w=np.clip((k-35)/20,0,1);w=w*w*(3-2*w)
        d=g*w                                     # exactly what each frame needs: no smoothing, so a flip in the data is cancelled in the frame it happens
        if np.abs(d).max()<np.radians(25):continue
        t,c=OI['thigh_'+s],OI['calf_'+s];x=q.copy();x[:,t]=qmul(q[:,t],turn(a,d));x[:,c]=qmul(turn(a,-d),q[:,c])
        if jump(x[:,t])>jump(q[:,t]):continue                  # only where it takes a jump out, never puts one in
        q=x;note.append('thigh_%s roll up to %.0f deg'%(s,np.degrees(np.abs(d).max())))
    # 1b. the shin does not roll on the knee: a calf turned about its own length (the same flip, one bone down) is turned back, the foot keeping its place
    for s in 'lr':
        c,f=OI['calf_'+s],OI['foot_'+s];a=axis(B,c,f);tw=twist(q[:,c],a)
        if np.abs(tw).max()<np.radians(30):continue
        x=q.copy();x[:,c]=qmul(q[:,c],turn(a,-tw));x[:,f]=qmul(turn(a,tw),q[:,f])
        if max(jump(x[:,c]),jump(x[:,f]))>max(jump(q[:,c]),jump(q[:,f])):continue
        q=x;note.append('calf_%s roll up to %.0f deg'%(s,np.degrees(np.abs(tw).max())))
    # 2. a knee kick or a seam: one frame's turn of a leg bone far above the clip's usual: the leg (thigh to toe) smoothed over a few frames there
    loop=bool(meta.get('loop'));fps=meta.get('fps',30)
    for s in ('lr' if n in SMOOTH else ''):
        L=[OI[x+'_'+s] for x in ('thigh','calf','foot','ball')]
        for it in range(3):
            st=np.zeros(F)
            for b in L:x=q[:,b];y=np.roll(x,-1,0);st=np.maximum(st,np.degrees(2*np.arccos(np.clip(np.abs((x*y).sum(-1)),0,1))))
            if not loop:st[-1]=0
            med=np.median(st);nb=(np.roll(st,2)+np.roll(st,-2))/2;bad=np.where((st>max(4*med,9*60/fps))&(st>2.5*nb))[0]          # a kick stands alone: a fast swing is not one
            if not len(bad):break
            for f in bad:
                for b in L:q[:,b]=qsmooth(q[:,b],f-3,f+4,2.2,loop)
            note.append('%s leg smoothed at %s'%(s,','.join(map(str,bad))))
    # 3. the wrist: half the hand's roll about the forearm goes to the forearm (one forearm bone: a big roll at the wrist alone wrings it)
    for s in 'lr':
        la,ha=OI['lowerarm_'+s],OI['hand_'+s];a=axis(B,la,ha);tw=twist(q[:,ha],a)
        if np.abs(tw).max()<np.radians(25):continue
        h=turn(a,tw*.5);q[:,la]=qmul(q[:,la],h);q[:,ha]=qmul(turn(a,-tw*.5),q[:,ha]);note.append('wrist %s %.0f deg halved'%(s,np.degrees(np.abs(tw).max())))
    if note:log('  clean %-10s %s'%(n,'; '.join(note)))
    return q,o
MOVES={'guard':'Guard','jab':'Jab','cross':'Cross','hook':'Hook','kick':'Kick','block':'Block','hit':'Hit','jump':'Jump'};LOOPS={'guard'}     # the model's own, for moves13.js
def moves(model,tall,out,old=None,seat=(.172,.322),clean_on=True):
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
    w,wo,_,wt=own('Walk',60);j,jo,_,jt=own('Jog',72);made={};plane=kneeplane(B,w)          # motion-entry: the knee's bend plane, for clean()
    for n,(q,o,t,k) in {'stroll':(w,wo,wt,1.),'walk':(w,wo,wt,1.22),'brisk':(w,wo,wt,1.42),'jog':(j,jo,jt,1.12),'run':(j,jo,jt,1.42)}.items():
        q2,o2=widen(B,q,o,k) if k>1 else (q,o);q2,o2,m,h=gait(B,q2,o2,t);made[n]=(q2,o2,{'fps':float(len(q2)/t),'loop':1,**m});print('  %-7s one cycle %.2f m, on the ground %.2f, lands %.2f m ahead, other foot at %.2f'%(n,m['dist'],m['duty'],m['land'],h))
    for n,c in M['clips'].items():
        meta={k:v for k,v in c.items() if k not in ('at','n')}
        if n[:-2] in ('stroll','walk','brisk') and n[-2]=='_':continue
        if n in made:put(n,*made[n]);continue
        nat={'idle':('Idle',30,False),'talk':('Speak',30,False),'talk2':('Speak',30,False),'sit':('Seated',30,seat),'idle2':('CheckTime',30,False)}.get(n)
        if nat:q,o,fps,T=own(*nat);put(n,q,o,{**meta,'fps':float(fps),'loop':1,'down':'3'*len(q)});continue
        x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4);q/=np.linalg.norm(q,axis=-1,keepdims=True);R,P=OBd.fk(q,x[:,168:]/20000);W=np.concatenate([R,(P-np.einsum('fbij,bj->fbi',R,b0))[...,None]],-1)
        q,o=B.encode(*r.carry(W,b0,hands=bool(re.match('door|pull|car|drive|sit|stand',n)),pose=True))
        if clean_on:q,o=clean(B,n,q,o,plane,meta)       # motion-entry
        put(n,q,o,meta)
    # characters (24 Dec): the moves of systems/moves13.js. The model's own fight clips, then what the cast has nothing for (castkit/ual.py: old/ual.*), carried as above;
    # 'down' from the shoes' height, so a kick lifts its foot and a planted foot stays planted
    def downs(q,o):
        z=B.feet(q,o)[...,2].min(-1);z0=z[0].min();return ''.join(chr(48+int(a<z0+.025)+2*int(c<z0+.025)) for a,c in z)
    for n,c in MOVES.items():q,o,fps,T=own(c,30);put(n,q,o,{'fps':float(fps),'loop':int(n in LOOPS),'down':downs(q,o)})
    U=json.loads((old/'ual.json').read_text());UW=np.fromfile(old/'ual.anim','<f4').reshape(-1,42,3,4).astype(float)
    for n,(a,k) in U['clips'].items():q,o=B.encode(*r.carry(UW[a:a+k],b0,pose=True));put(n,q,o,{'fps':30.,'loop':U['loop'][n],'down':downs(q,o)})
    ph=M['phone'];ph={**ph,'at':(np.array(ph['at'])-b0[OI['hand_r']]+B.b[OI['hand_r']]).round(4).tolist()};out.mkdir(parents=True,exist_ok=True)
    (out/'skeleton.json').write_text(json.dumps(B.json(),separators=(',',':')));(out/'motion.json').write_text(json.dumps({**M,'clips':clips,'phone':ph},separators=(',',':')));(out/'motion.bin').write_bytes(np.concatenate(rows).tobytes());return B,made
if __name__=='__main__':
    # the measure of gait(), tried on the old walk: it should find 1.377 m, .635 and .425 m
    import warnings;warnings.filterwarnings('ignore')
    old=Path(__file__).parent/'old';M=json.loads((old/'motion.json').read_text());raw=np.fromfile(old/'motion.bin','<i2').reshape(-1,171).astype(float);B=type('',(Body,),{'__init__':lambda s:None})();B.b=np.array(OLD['bind']);B.shoe=np.array(OLD['shoe'])
    for n in ('walk_b','brisk_b','jog','run'):c=M['clips'][n];x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;_,_,m,h=gait(B,q,x[:,168:]/20000,c['n']/c['fps']);print(n,m['dist'],c['dist'],m['duty'],c['duty'],round(m['land'],3),round(c['land'],3),h)
