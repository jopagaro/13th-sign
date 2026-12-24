"""motion-hood: sitting ON a car, made from the model's own skeleton and clips (castkit/race.py walker(..., extra=('hood',), hood={...})).

Two moves, in the walker's own frame (x right, y ahead, z up, the root on the ground under the seat point, as walker()'s 'sit'):
  hood    a loop: perched on a panel at height `seat`, the hips back where the model's Seated clip has them (y = hip), the body leaning back
          on straight arms, both hands flat on the panel behind and beside the hips, the legs over the panel's front edge (`edge`: y and z of
          the edge in this frame) and hanging in front of it (crossed at the ankle, or apart: `legs`); it breathes, and the weight goes from one
          hand to the other and back
  hoodon  once: from the Idle clip's first frame standing `stand` metres ahead of the root with the back to the panel, to the first frame of
          hood: knees bend, hips back to the edge, hands back onto the panel beside them, a push, and the hips slide back and up onto
          it while the legs come off the ground. Played backwards it is getting down.
All the turns are the model's own (Idle and Seated, blended per joint); the hips are placed, and arms and legs reach their points with
race.reach(), so nothing is hand-placed on another skeleton."""
import numpy as np

def _q(M):
    """rotation matrix -> unit quaternion (x, y, z, w)"""
    t=np.trace(M)
    if t>0:
        s=np.sqrt(t+1)*2;return np.array([(M[2,1]-M[1,2])/s,(M[0,2]-M[2,0])/s,(M[1,0]-M[0,1])/s,s/4])
    i=int(np.argmax(np.diag(M)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+M[i,i]-M[j,j]-M[k,k])*2;q=np.zeros(4)
    q[i]=s/4;q[j]=(M[j,i]+M[i,j])/s;q[k]=(M[k,i]+M[i,k])/s;q[3]=(M[k,j]-M[j,k])/s;return q
def _m(q):
    x,y,z,w=q/np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def _slerp(A,B,t):
    a,b=_q(A),_q(B)
    if a@b<0:b=-b
    d=np.clip(a@b,-1,1)
    if d>.9995:return _m(a+(b-a)*t)
    h=np.arccos(d);return _m((np.sin((1-t)*h)*a+np.sin(t*h)*b)/np.sin(h))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:np.asarray(a,float)*(1-t)+np.asarray(b,float)*t

def moves(s,R,frames,one,seat,hip=-.08,edge=(.18,-.065),lean=24.,slope=-.21,legs='cross',feet='down',top=None,stand=.40,hands=((-.30,-.40),(.30,-.40)),ankle=(.48,-.50),sec=4.,n=30,on=1.6,m=32):
    """seat: height of the panel under the hips; hip: y of the hips when perched; edge: (y, z) of the hips when she first sits on the panel's
    front edge, relative to the perched hips; lean: degrees back; legs: 'cross' (ankles crossed, the left over) or 'apart';
    stand: y of the hips standing (Idle) before hoodon, the back to the panel; hands: (x, y) of each hand on the panel, from the hips;
    ankle: (ahead, below) of the ankles from the hips when perched (the legs hang over the edge in front of it); slope: how much the panel
    rises per metre ahead (a bonnet falls towards the nose: -0.21 on the 911), for where the hands go down on it; legs 'lean': the feet on the ground
    ahead, the left crossed over the right (a perch on something high, a door's top); feet 'flat' keeps them flat, 'down' points them at the ground;
    top: the height of the panel under the hands when it is not the seat's"""
    I=s.i;X=np.array([1.,0,0]);Z=np.array([0,0,1.]);unit=R['unit'];about=R['about'];reach=R['reach'];place=R['place']
    Gs,Ts,_=frames('Seated',1);Gs,Ts=Gs[0],Ts[0]
    Gi,Ti,_=frames('Idle',1);Gi,Ti=Gi[0],Ti[0]
    hipS=Ts[I['Hips']];hipI=Ti[I['Hips']]
    up=seat+.085                                      # the hip joints stand this far over what they sit on (walker vineyard()'s .085)
    def fk(G,hp):
        T=np.zeros((len(s.n),3));T[I['Hips']]=hp;T[0]=hp-G[0]@(s.p[I['Hips']]-s.p[0])
        for j in range(1,len(s.n)):
            if j!=I['Hips']:p=s.par[j];T[j]=T[p]+G[p]@(s.p[j]-s.p[p])
        return T
    def hand(G,T,d,g,to,fw,bk,flat=1.):
        """the wrist to `to`, the palm down on the panel: fingers along fw, the back of the hand towards bk (vineyard()'s hand)"""
        h=s.hand[d];fw=unit(fw);bk=unit(np.asarray(bk,float)-fw*(np.asarray(bk,float)@fw))
        H=(lambda a,b,c,e:np.stack([a,b,np.cross(a,b)],1)@np.stack([c,e,np.cross(c,e)],1).T)(fw,bk,h['f'],h['b'])
        reach(s,G,T,'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,np.asarray(to,float)-fw*h['len']*.55,pole=(g*.35,-.8,-.1))
        j,e=I['Hand.'+d],I['Forearm.'+d];ax=unit(T[j]-T[e]);u=G[e]@h['b'];v=H@h['b'];u=unit(u-ax*(u@ax));v=unit(v-ax*(v@ax))
        G[e]=about(ax,np.arctan2(np.cross(u,v)@ax,u@v)*.5)@G[e]
        side=unit(np.cross(bk,fw))
        for q,c in((j,0),*[(I[x+'.'+d],k*(1-flat)+.06) for x,k in(('Index',.30),('Middle',.38),('Ring',.44),('Little',.50),('Thumb',.12))]):G[q]=about(side,c)@H if c else H;T[q]=T[j]+H@(s.p[q]-s.p[j])
    def body(k,a=0.,breath=0.,shift=0.):
        """the pose at k (0: standing as Idle's first frame, `stand` ahead; 1: perched), a: 0..1 round the loop.
        Returns G, T and where the hands are wanted"""
        w=sm(.05,.75,k)                               # the turns, Idle's into Seated's
        G=np.stack([_slerp(Gi[j],Gs[j],w) for j in range(len(s.n))])
        # the hips: back to the edge (down, the knees bending), then back and up onto the panel
        h0=hipI+[0,stand-hipI[1],0];h2=np.array([hipS[0],hip,up]);h1=h2+[0,edge[0],edge[1]]
        hp=mix(h0,h1,sm(.0,.45,k)) if k<.45 else mix(h1,h2,sm(.45,1,k))
        hp=hp+[shift*.012,0,.003*breath]
        T=fk(G,hp)
        # the pelvis rocks back as she sits, the spine leans back onto the arms
        L=np.radians(lean)*sm(.35,1,k)
        place(s,G,T,I['Spine'],about(X,L*.55+.012*breath));place(s,G,T,I['Chest'],about(X,L*.45+.018*breath))
        place(s,G,T,I['Spine'],about([0,1,0],shift*.035))
        place(s,G,T,I['Neck'],about(X,-L*.75));place(s,G,T,I['Head'],about(X,-L*.25))
        return G,T,hp
    def legs_to(G,T,k,a):
        """ankles: planted on the ground at the stand until the hips reach the edge, then up over the edge and hanging in front of it"""
        LA=np.array([0.,hip+ankle[0],up+ankle[1]])
        if legs=='cross':Lt,Rt=LA+[.03,.035,.055],LA+[-.03,-.01,0];Lt=Lt+[0,.012*np.sin(2*np.pi*a),.01*np.sin(2*np.pi*a)]   # the left ankle over the right, its foot swinging a little
        elif legs=='knee':Lt,Rt=LA,LA+[.02,0,0]   # (the left is set over the right knee below)
        elif legs=='lean':Lt,Rt=LA+[.075,.06,.012],LA+[-.06,-.02,0]   # the left foot crossed over in front of the right, both on the ground
        else:Lt,Rt=LA+[-.09,0,0],LA*[-1,1,1]+[.09,0,0]
        order=(('R',1,Rt),('L',-1,Lt)) if legs=='knee' else (('L',-1,Lt),('R',1,Rt))
        for d,g,tg in order:
            if legs=='knee' and d=='L':                 # the left knee over the right one, its shin hanging across it
                kn=T[I['Shin.R']];tg=np.array([kn[0]+.01,kn[1]+.12,kn[2]-.29])+[0,.01*np.sin(2*np.pi*a),.012*np.sin(2*np.pi*a)]
            gr=Ti[I['Foot.'+d]]+[0,stand-hipI[1],0]   # standing: Idle's own ankle, at the stand
            q=sm(.42,.95,k);to=mix(gr,tg,q)
            if .42<k<.95 and legs!='lean':to=to+[0,0,.06*np.sin(np.pi*q)]   # up over the edge (a lean keeps its feet on the ground)
            reach(s,G,T,'Thigh.'+d,'Shin.'+d,'Foot.'+d,to,pole=(g*(.0 if legs=='cross' else .3),.8,.25) if not(legs=='knee' and d=='L') else (.55,.8,.5))
            # the foot: flat on the ground while it stands, then pointing down and on (the toes towards the ground)
            f=I['Foot.'+d];toe=T[I['Toe.'+d]]-T[f];want=unit(mix(unit([toe[0],toe[1],0]) if np.hypot(*toe[:2])>1e-6 else [0,1,0],[0,.55,-.85],0. if feet=='flat' else sm(.5,1,k)))
            cur=unit(toe);ax=np.cross(cur,want);sn=np.linalg.norm(ax)
            if sn>1e-6:place(s,G,T,f,about(ax/sn,np.arctan2(sn,cur@want)*(1. if feet=='flat' else sm(.45,1,k))))
    def arms_to(G,T,hp,k,shift):
        """the hands: from the clip's own, back onto the panel beside the hips as they reach the edge; planted through the push; then
        one and then the other set back to where she leans on them"""
        h1=np.array([hipS[0],hip+edge[0],up+edge[1]])
        for i,((x,y),d,g) in enumerate(zip(hands,'LR',(-1,1))):
            wr=T[I['Hand.'+d]].copy()
            edgeP=np.array([h1[0]+x*1.1,h1[1]-.06,(top or seat)+edge[1]+.035])        # beside the hips on the edge
            push=np.array([hipS[0]+x*1.05,hip+.02,(top or seat)+.035+slope*.10])                 # where that hand is when the hips have slid back past it
            fin=np.array([hipS[0]+x,hip+y,(top or seat)+.035+slope*(y-.0)])
            if k<.45:to=mix(wr,edgeP,sm(.12,.45,k))
            elif k<.8:to=mix(edgeP,push,sm(.45,.8,k))
            else:
                a0=.8+.08*i;q=sm(a0,a0+.12,k);to=mix(push,fin,q)+[0,0,.05*np.sin(np.pi*q)]
            hand(G,T,d,g,to,[g*.55,-.75,-.05],[0,.12,1],flat=sm(.1,.45,k))
    out={}
    # the loop: breathing (two breaths a loop) and a slow weight shift from one hand to the other
    L=[]
    for i in range(n):
        a=i/n;br=np.sin(2*np.pi*2*a);sh=np.sin(2*np.pi*a)
        G,T,hp=body(1.,a,br,sh);legs_to(G,T,1.,a);arms_to(G,T,hp,1.,sh);L.append(one(G,T))
    out['hood']=(L,sec)
    if on:
        L=[]
        for i in range(m):
            k=i/(m-1);G,T,hp=body(k);legs_to(G,T,k,0.);arms_to(G,T,hp,k,0.);L.append(one(G,T))
        out['hoodon']=(L,on*m/(m-1))
    return out
