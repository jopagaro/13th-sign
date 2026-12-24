"""motion-seat: sitting down, sitting and getting up for the crowd engine's people (people/seat.js plays them), made in each set's own skeleton.

   python3 -B castkit/seat.py <folder with the cast's .glb models> [set ...]      sets: altair-one/cast/f altair-one/cast/m siberia/cast/f ... (default: all below)

Appends clips to an existing set (<set>.json + <set>.anim, as castkit/cast.py's forge() wrote it). Nothing already in the set changes: the old frames
stay byte for byte where they were, the new frames go after them, and their names are listed in info.seatclips (run again: they are taken off first).
The skeleton is the set's own (its first model's, as forge() makes it); the turns come from that model's own SitDown, StandUp and Seated and from the
set's own seated clips, legs and arms are put where they go with forge's Rig.reach (two bones), as castkit/perch.py does for the hood.

  seatdown  once, 1.7 s: standing (the model's own SitDown), the shoes stay where they stand: the hips go back and down onto the seat, one hand and then
            the other reach back to the seat beside the hips and take the weight, the last half second a small shuffle back into the seat and the
            hands come off onto the lap. The root is where the shoes stand: the seat is behind it. The last frame is the set's 'sit' (or 'sitn')
            first frame, moved back by info.seat.seatdown metres-in-model-units (people/seat.js moves the person by that much as it ends).
  seatup    once, 1.75 s: the reverse: from the set's seated first frame, lean forward, hands to the seat beside the hips, push, up (the model's
            own StandUp), the hands come away; the shoes stay where they end. The first frame is the seated pose moved back by info.seat.seatup.
  cross / uncross  (women) once, 1.3 s: from 'sit' (or 'sitn') to 'sitx' (the knee crossed over): the crossing leg lifts up and over, not through.
  lean / unlean / sitback  (men) once, 1.2 s, and a hold: sitting back, the shoulders to the chair's back, the knees a little wider, one foot forward.
  sitn      (a set with no 'sit': the clubs' women) the model's own Seated on the game's chairs, as forge() makes 'sit'.
"""
import sys,json,warnings
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True;warnings.filterwarnings('ignore')
from forge import Glb,Rig,HEAD_AT,FLOOR
import cast
R=Path(__file__).resolve().parent.parent
# set -> (first model of the set as cast.py forges it, women?)
SETS={'altair-one/cast/f':('AriaBellini_Night',1),'altair-one/cast/m':('GrantSterling_Night',0),'siberia/cast/f':('GemmaLaurent_Signature',1),'siberia/cast/m':('Marcus_Signature',0),
      'beaumont/cast/f':('BiancaBeaumont_Night',1),'beaumont/cast/m':('GrantSterling_Night',0),'elysium/cast/f':('VeraMoretti_Night',1),'elysium/cast/m':('CharlieWhitmore_Night',0),
      'observatory/cast/f':('MarinaDelphine_Night',1)}
FPS=30
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def _q(M):
    t=np.trace(M)
    if t>0:s=np.sqrt(t+1)*2;return np.array([(M[2,1]-M[1,2])/s,(M[0,2]-M[2,0])/s,(M[1,0]-M[0,1])/s,s/4])
    i=int(np.argmax(np.diag(M)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+M[i,i]-M[j,j]-M[k,k])*2;q=np.zeros(4);q[i]=s/4;q[j]=(M[j,i]+M[i,j])/s;q[k]=(M[k,i]+M[i,k])/s;q[3]=(M[k,j]-M[j,k])/s;return q
def _m(q):
    x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def slerp(A,B,t):
    a,b=_q(A),_q(B)
    if a@b<0:b=-b
    d=np.clip(a@b,-1,1)
    if d>.9995:return _m(a+(b-a)*t)
    h=np.arccos(d);return _m((np.sin((1-t)*h)*a+np.sin(t*h)*b)/np.sin(h))
def about(ax,an):
    x,y,z=np.asarray(ax,float)/np.linalg.norm(ax);c,s=np.cos(an),np.sin(an);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K

class Set:
    def __init__(s,path,models):
        s.path=R/path;s.I=json.loads((Path(str(s.path)+'.json')).read_text());B=s.I['bones']
        s.A=np.fromfile(str(s.path)+'.anim','<f4').reshape(-1,B,3,4).astype(float)
        old=s.I.get('seatclips') or []
        if old:                                                     # a run before: take its clips off (they are the last frames)
            f0=min(s.I['clips'][c][0] for c in old);s.A=s.A[:f0]
            for c in old:s.I['clips'].pop(c,None);s.I['dur'].pop(c,None)
            s.I.pop('seat',None)
        name,s.women=SETS[path];s.model=Path(models)/(cast.models(models)[name]+'.glb');g=Glb(s.model);s.glb=g
        s.rig=Rig(g,float(g.rest[g.jn.index('Head')][1]/HEAD_AT));err=np.abs(s.rig.p-np.array(s.I['bind'])).max();assert err<2e-3,(path,'not this skeleton',err)
        s.p=s.rig.p;s.i=s.rig.i;s.par=s.rig.par;s.kids={j:[q for q in range(len(s.par)) if s._under(q,j)] for j in range(len(s.par))};s.new={}
    def _under(s,q,j):
        while q>=0:
            if q==j:return True
            q=s.par[q]
        return False
    def GT(s,M):
        M=np.asarray(M,float);G=M[...,:3].copy();T=np.einsum('...jab,jb->...ja',G,s.p)+M[...,3];return G,T
    def mats(s,G,T):return np.concatenate([G,(T-np.einsum('...jab,jb->...ja',G,s.p))[...,None]],-1)
    def clip(s,name):
        a,n=s.I['clips'][name];return s.GT(s.A[a:a+n])
    def hip(s,T):return (T[...,s.i['Thigh.L'],:]+T[...,s.i['Thigh.R'],:])/2
    def foot(s,T):return (T[...,s.i['Foot.L'],:]+T[...,s.i['Foot.R'],:])/2
    def turn(s,G,T,j,Rm,at=None):
        o=T[j].copy() if at is None else np.asarray(at,float)
        for q in s.kids[j]:G[q]=Rm@G[q];T[q]=o+Rm@(T[q]-o)
    def fk(s,G,T,hp):
        """joint places from the turns, the hips put at hp (Root stays where it is at rest)"""
        I=s.i;T=T.copy();T[I['Hips']]=hp
        for j in range(len(s.par)):
            if j in (I['Root'],I['Hips']):continue
            p=s.par[j];T[j]=T[p]+G[p]@(s.p[j]-s.p[p])
        return T
    def blend(s,Ga,Ta,Gb,Tb,t):
        """the pose between two poses: turns slerped, the hips lerped, the rest down the chain"""
        G=np.stack([slerp(Ga[j],Gb[j],t) for j in range(len(s.par))]);G[s.i['Root']]=np.eye(3)
        hp=Ta[s.i['Hips']]*(1-t)+Tb[s.i['Hips']]*t;return G,s.fk(G,Ta,hp)
    def leg(s,G,T,d,to):s.rig.reach(G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,np.asarray(to,float))
    def arm(s,G,T,d,to):s.rig.reach(G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,np.asarray(to,float))
    def put(s,name,G,T,sec):s.new[name]=(s.mats(np.asarray(G),np.asarray(T)),float(sec))
    def seated0(s):
        """the set's own seated first frame (the 'sit' loop, or 'sitn' made here, that people/seat.js hands over to)"""
        if 'sit' in s.I['clips']:return [x[0] for x in s.clip('sit')]
        return [x[0] for x in s.GT(s.new['sitn'][0][:1])]

    # ---- the clips
    def sitn(s):
        if 'sit' in s.I['clips']:return
        g=s.glb;T=max(g.acc(q['input']).max() for q in g.ani['Seated']['samplers']);k=max(8,int(round(T*FPS)));M,_=g.skin('Seated',k);M=s.rig.settle(s.rig.native(M),(.172,.322))
        G,Tt=s.GT(M);s.put('sitn',G,Tt,T)
    def hands_on_seat(s,G,T,hipc,w,lead=('L','R'),lag=.08):
        """both hands back onto the seat beside the hips (hipc: where the hips are when seated), by w (0..1), the second hand a little later"""
        z=hipc[2]-.085+.035                                       # the seat top is .085 under the hip joints; the wrist a little over it
        for k,d in enumerate(lead):
            sg=1 if d=='L' else -1;to=np.array([hipc[0]+sg*.215,hipc[1]-.035,z]);ww=float(np.clip(w-k*lag,0,1)/(1-k*lag)) if w>0 else 0.
            if ww<=1e-3:continue
            H=T[s.i['Hand.'+d]];s.arm(G,T,d,H+(to-H)*ww)
    def seatdown(s):
        G,T=s.GT(cast.onto_seat(s.model,'SitDown')(s.rig,None)[0]);k=len(G)
        fy=s.foot(T);T=T+np.stack([np.zeros(k),fy[0,1]-fy[:,1],np.zeros(k)],1)[:,None,:]          # the shoes stay where they stood
        Gs,Ts=s.seated0();dy=float(s.hip(T[-1])[1]-s.hip(Ts)[1]);Ts=Ts+[0,dy,0]                     # the seated pose, moved back as far as the clip's end
        hc=s.hip(T[-1]).copy();FG,FT=[],[]
        for f in range(k):
            t=f/(k-1);g,tt=G[f].copy(),T[f].copy();s.hands_on_seat(g,tt,hc,sm(.28,.62,t));FG.append(g);FT.append(tt)
        n2=int(.5*FPS)                                            # the settle: a small shuffle back into the seat, the hands off onto the lap, into 'sit'
        for f in range(1,n2+1):
            u=f/n2;g,tt=s.blend(G[-1],T[-1],Gs,Ts,sm(.15,1,u));b=np.sin(np.pi*sm(0,.65,u))
            feet={d:tt[s.i['Foot.'+d]].copy() for d in 'LR'};tt=tt+[0,.018*b,.012*b]
            tt=s.fk(g,tt,tt[s.i['Hips']])
            for d in 'LR':s.leg(g,tt,d,feet[d])
            s.hands_on_seat(g,tt,hc,1-sm(.3,.85,u));FG.append(g);FT.append(tt)
        s.put('seatdown',FG,FT,(len(FG)-1)/FPS);return dy
    def seatup(s):
        G,T=s.GT(cast.onto_seat(s.model,'StandUp')(s.rig,None)[0]);k=len(G)
        fy=s.foot(T);T=T+np.stack([np.zeros(k),fy[-1,1]-fy[:,1],np.zeros(k)],1)[:,None,:]          # the shoes stay where they end
        Gs,Ts=s.seated0();dy=float(s.hip(T[0])[1]-s.hip(Ts)[1]);Ts=Ts+[0,dy,0];hc=s.hip(T[0]).copy()
        X=np.array([1.,0,0]);FG,FT=[],[]
        n0=int(.45*FPS)                                           # getting ready: from the seated pose, lean forward a little, the hands back to the seat
        for f in range(n0):
            u=f/n0;g,tt=s.blend(Gs,Ts,G[0],T[0],sm(.2,1,u));feet={d:tt[s.i['Foot.'+d]].copy() for d in 'LR'}
            s.turn(g,tt,s.i['Spine'],about(X,.10*sm(0,1,u)))
            for d in 'LR':s.leg(g,tt,d,feet[d])
            s.hands_on_seat(g,tt,hc,sm(.1,.9,u));FG.append(g);FT.append(tt)
        for f in range(k):                                        # push and up: the lean eases into the clip's own, the hands push and come away
            t=f/(k-1);g,tt=G[f].copy(),T[f].copy();feet={d:tt[s.i['Foot.'+d]].copy() for d in 'LR'}
            s.turn(g,tt,s.i['Spine'],about(X,.10*(1-sm(0,.4,t))))
            for d in 'LR':s.leg(g,tt,d,feet[d])
            s.hands_on_seat(g,tt,hc,1-sm(.25,.55,t));FG.append(g);FT.append(tt)
        s.put('seatup',FG,FT,(len(FG)-1)/FPS);return dy
    def cross(s):
        if 'sitx' not in s.I['clips']:return
        Ga,Ta=s.seated0();Gb,Tb=[x[0] for x in s.clip('sitx')]
        d='L' if Tb[s.i['Foot.L'],2]>Tb[s.i['Foot.R'],2] else 'R';o='R' if d=='L' else 'L';n=int(1.3*FPS);FG,FT=[],[]
        for f in range(n+1):
            u=f/n;g,tt=s.blend(Ga,Ta,Gb,Tb,sm(0,1,u))
            # the crossing foot: up over the other knee and down onto it, not through the other shin
            a,b=Ta[s.i['Foot.'+d]],Tb[s.i['Foot.'+d]];k=sm(.05,.9,u);up=np.sin(np.pi*sm(.05,.8,u))
            s.leg(g,tt,o,Ta[s.i['Foot.'+o]]*(1-sm(0,1,u))+Tb[s.i['Foot.'+o]]*sm(0,1,u))
            s.leg(g,tt,d,a*(1-k)+b*k+[0,-.06*up,.13*up]);FG.append(g);FT.append(tt)
        s.put('cross',FG,FT,1.3);s.put('uncross',FG[::-1],FT[::-1],1.3)
    def lean(s):
        Ga,Ta=s.seated0();X=np.array([1.,0,0]);I=s.i
        def back(k):
            g,tt=Ga.copy(),Ta.copy();hp=tt[I['Hips']]+[0,-.035*k,-.006*k]     # the seat a little further forward under him
            tt=s.fk(g,tt,hp);s.turn(g,tt,I['Spine'],about(X,-.13*k));s.turn(g,tt,I['Neck'],about(X,.09*k));s.turn(g,tt,I['Head'],about(X,.04*k))
            fL=Ta[I['Foot.L']]+[.055*k,-.02*k,0];fR=Ta[I['Foot.R']]+[-.06*k,-.10*k,0]        # knees wider, the right foot out in front
            s.leg(g,tt,'L',fL);s.leg(g,tt,'R',fR);return g,tt
        n=int(1.2*FPS);FG,FT=[],[]
        for f in range(n+1):g,tt=back(sm(0,1,f/n));FG.append(g);FT.append(tt)
        s.put('lean',FG,FT,1.2);s.put('unlean',FG[::-1],FT[::-1],1.2);g,tt=back(1.);s.put('sitback',[g,g],[tt,tt],4.)
    def write(s):
        f0=len(s.A);A=[s.A.astype('<f4')];names=[]
        for nm,(M,sec) in s.new.items():
            s.I['clips'][nm]=[f0,len(M)];s.I['dur'][nm]=round(sec,4);A.append(M.astype('<f4'));f0+=len(M);names.append(nm)
        s.I['seatclips']=names
        Path(str(s.path)+'.anim').write_bytes(np.concatenate(A).tobytes());Path(str(s.path)+'.json').write_text(json.dumps(s.I,separators=(',',':')))
        print(s.path.relative_to(R),'+',names,s.I.get('seat'))

def run(models,path):
    s=Set(path,models);s.sitn();info={'seatdown':round(s.seatdown(),4),'seatup':round(s.seatup(),4)}
    if s.women:s.cross()
    else:s.lean()
    s.I['seat']=info;s.write()
if __name__=='__main__':
    M=sys.argv[1]
    for p in sys.argv[2:] or SETS:run(M,p)
