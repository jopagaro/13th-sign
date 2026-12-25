"""Moves the cast's own 22 clips do not have (a fall, being hit in the face or the gut, a two-handed shove, picking something up, a reach to a handle or a
pocket, kneeling to plant something, a torch held out, crouching still), taken from Quaternius's Universal Animation Library (CC0 1.0, quaternius.com),
whose skeleton is the one the game's old 42-bone body was named after (pelvis, spine_01 ... ball_r).
   python3 -B castkit/ual.py [UAL1_Standard.glb]      writes castkit/old/ual.json + ual.anim in the format of old/men.json + men.anim
Those two files are what castkit uses (cast.py: forge(..., old=[..., UAL], carry=[...]); moves.py: the same for Eli's motion.bin), so a rebuild of the cast does
not need the library again. Each clip: every bone's turn taken over, laid from the library's T-pose onto the old body's rest (arms, legs, hands, feet),
the joints put down the old body's own chain from the hips, so that castkit's carry() (lengths of the person's own, shoes kept on the floor) takes it as it
takes the old clips."""
import sys,json,warnings
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True;warnings.filterwarnings('ignore')
from forge import Glb,OLD,OB,OP,OI,AX,CX,FLOOR,SC,HEAD_AT,swing
K=Path(__file__).parent
LIB=Path.home()/'coding projects/Racing/character-work/packs/quaternius-ual/x/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'
# game clip: (library clip, first second, last second or None, seconds to hold the last frame, loop)
CLIPS={'fall':('Death01',0,None,.6,0),           # knocked down: back onto the ground, lies there (moves13 'knockdown'); played backwards and slowed it is the start of getting up
       'hithead':('Hit_Head',0,None,0,0),'hitgut':('Hit_Chest',0,None,0,0),
       'shove':('Push_Loop',0,.75,0,0),           # both hands into somebody's chest, once
       'pickup':('PickUp_Table',0,None,0,0),'reach':('Interact',0,None,0,0),'kneel':('Fixing_Kneeling',0,1.8,0,0),'kneelup':('Fixing_Kneeling',4.3,None,0,0),   # down on one knee and at work there; back up
       'torch':('Idle_Torch_Loop',0,None,0,1),'crouchidle':('Crouch_Idle_Loop',0,None,0,1)}
# getting up after a fall: the fall played backwards, slow off the ground and quicker at the end (seconds, the part of the fall it starts from)
BACK={'getup':('fall',1.7,2.15)}
FPS=30
# bones laid from the library's rest onto the old one's by the way they point (to this child); the rest (hips, spine, neck, head) keep their turn as it is
LAY={'clavicle':'upperarm','upperarm':'lowerarm','lowerarm':'hand','hand':'middle_01','thigh':'calf','calf':'foot','foot':'ball'}
def lay(g,k):
    """per old bone: the turn C that takes the old rest's bone direction to the library's, so that R_old = R_lib @ C points the old bone where the library's points"""
    b=np.array(OLD['bind']);u=space(g.rest,k);C=np.tile(np.eye(3),(42,1,1));I={n:i for i,n in enumerate(g.jn)}
    for s in 'lr':
        for a,c in LAY.items():
            o=OI[a+'_'+s];C[o]=swing(b[OI[c+'_'+s]]-b[o],u[I[c+'_'+s]]-u[I[a+'_'+s]])
        for f in ('index','middle','ring','pinky','thumb'):
            for n in ('01','02'):C[OI['%s_%s_%s'%(f,n,s)]]=C[OI['hand_'+s]]
        C[OI['ball_'+s]]=C[OI['foot_'+s]]
    return C
def about_(a,t):
    x,y,z=a/np.linalg.norm(a);c,s=np.cos(t),np.sin(t);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
def space(v,k):return (np.asarray(v,float)@AX.T)*k+[CX,0,FLOOR]
def clip(g,name,t0,t1,hold,C,k):
    T=max(g.acc(q['input']).max() for q in g.ani[name]['samplers']);n=int(round(T*FPS))+1;M,_=g.skin(name,n);M=M[:n]        # skin() spreads n frames over [0,T)
    ts=np.arange(n)/n*T;keep=(ts>=t0-1e-6)&(ts<=(t1 if t1 is not None else T)+1e-6);M=M[keep]
    if hold:M=np.concatenate([M,np.repeat(M[-1:],int(round(hold*FPS)),0)])
    I={n_:i for i,n_ in enumerate(g.jn)};b=np.array(OLD['bind']);idx=[I[n_] for n_ in OB];F=len(M)
    R=np.einsum('ab,fjbc,dc->fjad',AX,M[:,idx,:,:3],AX)@C                    # world turns from rest, the old body's way
    # arms and legs by where the library's joints are, each bone swung from the old rest the shortest way (so its twist is the old body's, as the cast's own clips
    # have it, and a blend with them does not swing an arm out wide); hands by the palm (wrist to middle finger, index to little finger), the fingers as they lie
    # in the library's hand; half of a hand's turn about the forearm goes into the forearm
    Mi=M[:,idx];U=space(np.einsum('fjab,jb->fja',Mi[...,:3],g.rest[idx])+Mi[...,3],k)
    def frame(a,c):a=a/np.linalg.norm(a,axis=-1,keepdims=True);c=c-a*(c*a).sum(-1,keepdims=True);c=c/np.linalg.norm(c,axis=-1,keepdims=True);return np.stack([a,c,np.cross(a,c)],-1)
    Rh={}
    for s_ in 'lr':
        o=lambda n_:OI[n_+'_'+s_]
        for a_,c_ in (('clavicle','upperarm'),('upperarm','lowerarm'),('lowerarm','hand'),('thigh','calf'),('calf','foot')):
            d0=b[o(c_)]-b[o(a_)];R[:,o(a_)]=np.stack([swing(d0,U[f,o(c_)]-U[f,o(a_)]) for f in range(F)])
        h,mi,ix,pk=o('hand'),o('middle_01'),o('index_01'),o('pinky_01');F0=frame(b[mi]-b[h],b[pk]-b[ix]);Fp=frame(U[:,mi]-U[:,h],U[:,pk]-U[:,ix]);Rhand=Fp@F0.T
        lo=o('lowerarm');ax=U[:,h]-U[:,lo];ax/=np.linalg.norm(ax,axis=-1,keepdims=True);rel=Rhand@np.swapaxes(R[:,lo],-1,-2)
        tw=np.array([2*np.arctan2(np.array([q[2,1]-q[1,2],q[0,2]-q[2,0],q[1,0]-q[0,1]])@a/2,(1+np.trace(q))/2) for q,a in zip(rel,ax)])   # turn of the hand about the forearm, past the forearm's
        half=np.stack([about_(a,t/2) for a,t in zip(ax,tw)]);R[:,lo]=half@R[:,lo]
        Ru=np.einsum('ab,fbc,dc->fad',AX,M[:,I['hand_'+s_],:3,:3],AX)
        for fi in ('index','middle','ring','pinky','thumb'):
            for n_ in ('01','02'):j=OI['%s_%s_%s'%(fi,n_,s_)];Rf=np.einsum('ab,fbc,dc->fad',AX,M[:,I['%s_%s_%s'%(fi,n_,s_)],:3,:3],AX);R[:,j]=Rhand@np.swapaxes(Ru,-1,-2)@Rf
        R[:,h]=Rhand
    pel=np.einsum('fab,b->fa',M[:,I['pelvis'],:,:3],g.rest[I['pelvis']])+M[:,I['pelvis'],:,3];pel=space(pel,k)
    W=np.zeros((F,42,3,4));W[...,:3]=R;P=np.zeros((F,42,3));P[:,0]=pel
    for j in range(1,42):p=OP[j];P[:,j]=P[:,p]+np.einsum('fab,b->fa',R[:,p],b[j]-b[p])
    W[...,3]=P-np.einsum('fjab,jb->fja',R,b);return W,(F-1)/FPS
def build(lib=LIB,out=K/'old'):
    g=Glb(lib);k=1/(SC*(g.rest[g.jn.index('Head')][1]/HEAD_AT));C=lay(g,k);A=[];clips={};dur={};loop={};at=0
    for n,(src,t0,t1,hold,lp) in CLIPS.items():
        W,d=clip(g,src,t0,t1,hold,C,k);A.append(W.astype('<f4'));clips[n]=[at,len(W)];dur[n]=round(d,4);loop[n]=lp;at+=len(W)
    for n,(src,secs,start) in BACK.items():
        a,m=clips[src];W=np.concatenate(A)[a:a+m];f0=min(m-1,int(round(start*FPS)));k_=int(round(secs*FPS))+1;u=np.linspace(0,1,k_);u=u*u*(3-2*u)*.65+u*.35          # eased
        f=f0*(1-u);i=np.floor(f).astype(int);j=np.minimum(i+1,m-1);w=(f-i)[:,None,None,None];R=W[i]*(1-w)+W[j]*w         # blended matrices, made rigid again below
        U,_,Vt=np.linalg.svd(R[...,:3]);R[...,:3]=U@Vt;A.append(R.astype('<f4'));clips[n]=[at,k_];dur[n]=round(secs,4);loop[n]=0;at+=k_
    out=Path(out);(out/'ual.anim').write_bytes(np.concatenate(A).tobytes())
    (out/'ual.json').write_text(json.dumps({'bones':42,'bone_names':OB,'clips':clips,'dur':dur,'loop':loop,'from':'Quaternius, Universal Animation Library (CC0 1.0)'},separators=(',',':')))
    print('ual: %d clips, %d frames'%(len(clips),at),{n:dur[n] for n in clips})
if __name__=='__main__':build(Path(sys.argv[1]) if len(sys.argv)>1 else LIB)
