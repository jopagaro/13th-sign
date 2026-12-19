"""A small pose rig for the hero's 19 bones: keyed body, two-bone IK for arms and legs, hands that hold on to moving things.
Everything is authored in car space (metres, +Y forward, +X right, ground z = 0); matrices() turns it into the skinning matrices of hero.anim."""
import json
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent
S=json.loads((here/'src'/'skeleton.json').read_text());N=[b['n'] for b in S];I={n:i for i,n in enumerate(N)}
HEAD=np.array([[r[3] for r in b['m'][:3]] for b in S]);PAR=[b['p'] for b in S]
SC=1.088;C0=np.array([1.25,0,-.238]);rad=np.radians
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def Rv(v,a):v=v/np.linalg.norm(v);K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
unit=lambda v:np.asarray(v,float)/max(np.linalg.norm(v),1e-9)
ss=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def slerp(A,B,t):
    R=A.T@B;a=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
    if a<1e-5:return B
    v=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]);return A@Rv(v,a*t) if np.linalg.norm(v)>1e-7 else (A if t<.5 else B)
class Key:
    """keys [(time, value), ...] -> a curve through them that never overshoots and rests on held values"""
    def __init__(s,ks):
        ks=sorted(ks,key=lambda k:k[0]);s.t=np.array([k[0] for k in ks],float);s.v=np.array([np.atleast_1d(k[1]) for k in ks],float);n=len(s.t);s.m=np.zeros_like(s.v)
        if n>2:
            h=np.diff(s.t)[:,None];d=np.diff(s.v,axis=0)/h;a,b=d[:-1],d[1:];w1=2*h[1:]+h[:-1];w2=h[1:]+2*h[:-1]
            with np.errstate(all='ignore'):s.m[1:-1]=np.where(a*b>0,(w1+w2)/(w1/a+w2/b),0)
    def __call__(s,t):
        t=np.clip(t,s.t[0],s.t[-1]);i=min(max(np.searchsorted(s.t,t)-1,0),max(len(s.t)-2,0))
        if len(s.t)==1:r=s.v[0]
        else:
            h=s.t[i+1]-s.t[i];u=(t-s.t[i])/h;r=s.v[i]*(1+2*u)*(1-u)**2+s.v[i+1]*u*u*(3-2*u)+h*(s.m[i]*u*(1-u)**2-s.m[i+1]*u*u*(1-u))
        return r if len(r)>1 else float(r[0])
def frame(d,bend):
    """axes of a limb segment: along it, the way the joint folds, the hinge"""
    d=unit(d);b=np.asarray(bend,float);b=unit(b-(b@d)*d);return np.stack([d,b,np.cross(d,b)],1)
SIDE={'L':1,'R':-1}
REST={}
for s in 'LR':
    sh,el,wr=HEAD[I['uparm'+s]],HEAD[I['forearm'+s]],HEAD[I['hand'+s]];hp,kn,an=HEAD[I['thigh'+s]],HEAD[I['shin'+s]],HEAD[I['foot'+s]]
    REST['a'+s]=(frame(el-sh,[0,-1,0]),frame(wr-el,[0,-1,0]),np.linalg.norm(el-sh)*SC,np.linalg.norm(wr-el)*SC)
    REST['l'+s]=(frame(kn-hp,[0,1,0]),frame(an-kn,[0,1,0]),np.linalg.norm(kn-hp)*SC,np.linalg.norm(an-kn)*SC)
# the hand as modelled: fingers along FD, palm facing PN, and the middle of the grip from the wrist (left; the right is its mirror)
FD=unit([.53,-.5,-.69]);PN=unit([-.63,.73,-.27]);PN=unit(PN-(PN@FD)*FD);GRIP=np.array([.030,-.048,-.078])*SC
mir=lambda v,s:np.asarray(v,float)*[SIDE[s],1,1]
def handframe(fd,pn,s):
    """rotation that points the fingers along fd with the palm facing pn"""
    f=unit(fd);p=np.asarray(pn,float);p=unit(p-(p@f)*f);A=np.stack([f,p,np.cross(f,p)],1);f0,p0=mir(FD,s),mir(PN,s);B=np.stack([f0,p0,np.cross(f0,p0)],1);return A@B.T
def ik(root,target,key,pole):
    """-> rotations of the two segments, end point reached, how far short it fell"""
    Fu,Fl,a,b=REST[key];v=target-root;L=np.linalg.norm(v);reach=(a+b)*.998;short=max(0,L-reach);l=np.clip(L,abs(a-b)+1e-3,reach);d=v/max(L,1e-9)
    c=(a*a+l*l-b*b)/(2*a*l);h=a*np.sqrt(max(0,1-c*c));p=np.asarray(pole,float);p=unit(p-(p@d)*d);mid=root+d*c*a+p*h;end=root+d*l
    u,w=unit(mid-root),unit(end-mid);fold=unit(w-(w@u)*u) if np.linalg.norm(w-(w@u)*u)>1e-4 else -p
    hinge=np.cross(u,fold);A=np.stack([u,fold,hinge],1);B=np.stack([w,np.cross(hinge,w),hinge],1);return A@Fu.T,B@Fl.T,end,short
class Pose:
    """one frame: D[b] rotation away from the rest pose in car space, X[b] joint position"""
    def __init__(s):s.D=[np.eye(3)]*19;s.X=np.zeros((19,3));s.miss={}
    def child(s,b):i=I[b];p=PAR[i];s.X[i]=s.X[p]+s.D[p]@((HEAD[i]-HEAD[p])*SC)
    def matrices(s,mark):
        """skinning matrices (3x4, rig space) for a player standing at mark = (x, y, heading)"""
        R=Rz(np.pi-mark[2]).T;out=[]
        for i in range(19):D=R@s.D[i];p=C0+R@(s.X[i]-[mark[0],mark[1],0])/SC;out.append(np.c_[D,p-D@HEAD[i]].ravel())
        return np.array(out)
SOLE=np.array([[0,-.229,-.074],[0,-.10,-.076],[0,.056,-.074]])      # toe, ball and heel from the ankle
def foot(c,s,t,yaw):
    """ankle and turn of a foot, lifted if its sole would go into the ground or the car's floor"""
    a=np.array(c['foot'+s](t));D=yaw(c['toe'+s](t))@Rx(rad(c['tip'+s](t)));p=a+SOLE@D.T;fl=np.where((p[:,0]>-.585)&(p[:,1]>-.3),.256,0.);a[2]+=max(0,(fl-p[:,2]).max());return a,D
def solve(c,t):
    """c: the channels of one clip, t: seconds -> Pose"""
    P=Pose();yaw=lambda h:Rz(np.pi-rad(h));g=lambda k,d=0:c[k](t) if k in c else d
    H=g('hd');P.X[0]=g('hip');P.D[0]=yaw(H)@Rx(rad(g('pitch')))@Ry(rad(g('roll')))
    for _ in range(4):                 # a leg that would not reach its foot brings the hips down a little, as it does in life
        for s in 'LR':
            q=P.X[0]+P.D[0]@((HEAD[I['thigh'+s]]-HEAD[0])*SC);v=q-foot(c,s,t,yaw)[0];over=np.linalg.norm(v)-(REST['l'+s][2]+REST['l'+s][3])*.995
            if over>0:P.X[0]=P.X[0]-[0,0,over/max(.5,v[2]/np.linalg.norm(v))]
    b,r,y=g('bend'),g('side'),g('twist');half=Rz(rad(y)/2)@Rx(rad(b)/2)@Ry(rad(r)/2)
    P.child('spine');P.D[1]=P.D[0]@half;P.child('chest');P.D[2]=P.D[1]@half
    nod,tilt,turn=g('nod'),g('tilt'),g('turn');q=lambda f:Rz(rad(turn)*f)@Rx(rad(nod)*f)@Ry(rad(tilt)*f)
    P.child('neck');P.D[3]=P.D[2]@q(.45);P.child('head');P.D[4]=P.D[3]@q(.55)
    for s in 'LR':
        sg=SIDE[s];P.child('clav'+s);i=I['clav'+s];P.D[i]=P.D[2]@Ry(-sg*rad(g('shrug'+s)))@Rz(-sg*rad(g('fwd'+s)));P.child('uparm'+s);sh=P.X[I['uparm'+s]]
        pole=P.D[2]@mir(g('elbow'+s,np.array([.55,.75,-.55])),s);Df=P.D[2]
        for _ in range(6):
            w,Dh=c['hand'+s](t,P,sh,Df,s);A,Df,end,short=ik(sh,w,'a'+s,pole)
        Dr=Df.T@Dh;f0=mir(FD,s);tw=2*np.arctan2(np.array([Dr[2,1]-Dr[1,2],Dr[0,2]-Dr[2,0],Dr[1,0]-Dr[0,1]])@f0/2,1+np.trace(Dr)) if np.trace(Dr)>-.98 else 0
        for n,D in (('uparm',A),('forearm',Df@Rv(f0,tw*.55)),('hand',Dh)):P.D[I[n+s]]=D
        P.X[I['forearm'+s]]=sh+A@((HEAD[I['forearm'+s]]-HEAD[I['uparm'+s]])*SC);P.X[I['hand'+s]]=end;P.miss['hand'+s]=short
        P.child('thigh'+s);hp=P.X[I['thigh'+s]];an,Df=foot(c,s,t,yaw);k=yaw(H)@mir(g('knee'+s,np.array([.12,-1,.15])),s);A,B,end,short=ik(hp,an,'l'+s,k)
        P.D[I['thigh'+s]]=A;P.D[I['shin'+s]]=B;P.X[I['shin'+s]]=hp+A@((HEAD[I['shin'+s]]-HEAD[I['thigh'+s]])*SC);P.X[I['foot'+s]]=end;P.miss['foot'+s]=short
        P.D[I['foot'+s]]=Df        # toe: heading of the foot; tip: + points the toes down
    return P
# ---------- what a hand can hold ----------
def hang(s,off=None):
    """hanging from the shoulder, turned with the body but not leaning with it"""
    q=np.array([.136,-.03,-.452]) if off is None else np.asarray(off,float)
    def f(t,P,sh,Df):
        h=P.D[0]@[0,-1,0];R=Rz(np.arctan2(h[1],h[0])+np.pi/2);return sh+R@mir(q,s),Df
    return f
def hold(point,fd,pn,s,off=(0,0,0)):
    """the grip stays on point(t); fingers along fd, palm toward pn (each a vector or a function of t)"""
    ev=lambda v,t:np.asarray(v(t) if callable(v) else v,float)
    def f(t,P,sh,Df):D=handframe(ev(fd,t),ev(pn,t),s);return ev(point,t)-D@(mir(GRIP,s)+mir(off,s)),D
    return f
def sequence(*legs):
    """legs: (start, end, anchor[, arc]) — moves to each anchor between start and end, bulging by arc on the way"""
    def f(t,P,sh,Df,s):
        w,D=legs[0][2](t,P,sh,Df)
        for L in legs[1:]:
            if t<=L[0]:break
            k=ss((t-L[0])/max(L[1]-L[0],1e-6));w2,D2=L[2](t,P,sh,Df);w=w+(w2-w)*k;D=slerp(D,D2,k)
            if len(L)>3:w=w+np.asarray(L[3],float)*np.sin(np.pi*k)
        return w,D
    return f
