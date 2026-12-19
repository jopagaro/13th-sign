"""The evening's own clips, posed with the local clip tools of the men and the women (character-work/<set>/scripts/p1_clips.py).
evening('men'|'women') -> {name: (array frames x 42 x 12, seconds, stride or None)}, plus held(): the things they hold, in bind space."""
import sys,os,importlib.util,numpy as np
from packlib import CW
CX=1.25;FL=-.238;pi=np.pi
def tools(who):
    d=CW/who;old=os.getcwd(),list(sys.path),list(sys.argv);os.chdir(d);sys.path.insert(0,str(d/'scripts'));sys.argv=['p1_clips.py','work']
    for m in ('rigsim','texlib'):sys.modules.pop(m,None)
    try:
        sp=importlib.util.spec_from_file_location('p1_'+who,d/'scripts'/'p1_clips.py');M=importlib.util.module_from_spec(sp);so=sys.stdout;sys.stdout=open(os.devnull,'w')
        try:sp.loader.exec_module(M)
        finally:sys.stdout=so
    finally:os.chdir(old[0]);sys.path[:]=old[1];sys.argv=old[2]
    return M
def fold(n):
    if n=='root':return 'pelvis'
    if 'ball_leaf' in n:return 'ball'+n[-2:]
    if n.startswith(('thumb','index','middle','ring','pinky')) and ('_04_leaf' in n or '_03' in n):return n.split('_')[0]+'_02'+n[-2:]
    return n
nrm=lambda v:np.asarray(v,float)/np.linalg.norm(v)
class Evening:
    def __init__(s,who):
        s.who=who;s.P=P=tools(who);s.R=P.R;s.names=P.R.names;s.sel=[i for i,n in enumerate(s.names) if fold(n)==n];s.BN=[s.names[i] for i in s.sel];s.s_=P.s_;s.out={};s.world={}
        s.sub={b:s.below(b) for b in ('hand_l','hand_r')}
    def below(s,b):
        i=s.names.index(b);o=[i]
        for k,p in enumerate(s.R.par):
            if p in o and k not in o:o.append(k)
        return o
    def hold_rot(s,M,hand,rot):
        """gives a hand (and its fingers) a fixed world turn, pivoting at the wrist"""
        i=s.names.index(hand);T=np.eye(4);T[:3,:3]=rot@M[i][:3,:3].T;T[:3,3]=M[i][:3,3]-T[:3,:3]@M[i][:3,3];M=M.copy()
        for k in s.sub[hand]:M[k]=T@M[k]
        return M
    def clip(s,name,n,dur,f,dist=None,fix=()):
        F=[f(i/n) for i in range(n)]
        for h in fix:r=F[0][s.names.index(h)][:3,:3].copy();F=[s.hold_rot(M,h,r) for M in F]
        W=np.array(F);s.world[name]=W;S=W@s.R.api;s.out[name]=(S[:,s.sel,:3,:].reshape(len(W),len(s.sel),12).astype('<f4'),dur,dist)
    def bind(s,V,clip,bone,frame=0):
        """points given where they are in frame 0 of a clip -> bind space of one bone"""
        i=s.names.index(bone);S=s.world[clip][frame][i]@s.R.api[i];return (np.c_[V,np.ones(len(V))]@np.linalg.inv(S).T)[:,:3],np.linalg.inv(S)[:3,:3]
    def at(s,clip,bone,frame=0):return s.world[clip][frame][s.names.index(bone)][:3,3]
# the couple: she stands DANCE in front of him (model units) and a little to his right; hands meet at JOIN, given in his frame
GAP=.315;SIDE=-.045;JOIN=(.385,-.105,1.000)
def evening(who):
    E=Evening(who);P=E.P;pose=P.pose;s_=E.s_;man=who=='men'
    def steps(t,sgn):
        """slow foxtrot on the spot, four beats: side, close, side, close; sgn mirrors it for the partner"""
        w=s_(t,1,.02);l=np.maximum(0,s_(t,2,-.25))*(s_(t,1,.12)>0);r=np.maximum(0,s_(t,2,-.25))*(s_(t,1,.12)<0);return sgn*w,(l,r) if sgn>0 else (r,l)
    if man:
        def dance(t):
            w,(l,r)=steps(t,1)
            return pose(pel=(.030*w,-.004,-.012-.004*s_(t,2,.1)),hip=(1.5,-1.4*w,3*s_(t,1,.2)),chest=(-1,1.2*w,-2+2*s_(t,1,.25)),head=(5,1.5*w,-9+3*s_(t,1,.3)),
             feet={'_l':(.105,-.070,9,2+10*l,.012*l),'_r':(.105,-.040,9,2+10*r,.012*r)},
             hands={'_l':dict(at=(JOIN[0]+.012*w,JOIN[1],JOIN[2]+.008*s_(t,2)),pole=(.6,.45,-.9),twist=-58,bend=(-14,0)),'_r':dict(at=(.205-.010*w,-.330,.960),pole=(1,.25,-.35),twist=-62,bend=(26,0))},curl=(dict(index=34,middle=40,ring=44,pinky=46,thumb=4),dict(index=8,middle=10,ring=12,pinky=14,thumb=2)))
        E.clip('slow',48,4.6,dance)
        TR=dict(at=(.300,-.215,1.000),pole=(.75,.65,-.9),twist=-78,bend=(-62,0));CT=dict(index=4,middle=6,ring=8,pinky=10,thumb=-8)
        def tray(t):
            k=P.base(t,1,.5);return pose(**k,head=(1+1*s_(t,1,.2),0,9*s_(t,1,.1)),feet={'_l':(.125,-.075,14,0),'_r':(.115,-.050,12,0)},hands={'_l':dict(at=(.060,.205,.760),pole=(1,.3,.1),twist=30,bend=(0,0)),'_r':TR},curl=(P.REL,CT))
        E.clip('tray',48,5.4,tray,fix=('hand_r',));rot=E.world['tray'][0][E.names.index('hand_r')][:3,:3]
        def walk(t):
            o=P.pose;cap={}
            def grab(**k):k['hands']=dict(k['hands'],_r=dict(TR,at=(.300,-.215,1.000)));k['curl']=(k['curl'][0],CT);k['chest']=tuple(np.array(k['chest'])*.5);return o(**k)
            P.pose=grab
            try:M=P.walk(t,.50,.7)
            finally:P.pose=o
            return E.hold_rot(M,'hand_r',rot)
        E.clip('traywalk',32,1.12,walk,2*.50)
    else:
        def dance(t):
            w,(l,r)=steps(t,-1);jx=-(JOIN[0]-SIDE);jy=-(JOIN[1]-.150+GAP)                    # his frame -> hers: x and y turn round
            return pose(pel=(.030*w,-.004,-.016-.004*s_(t,2,.1)),hip=(1,-3.2*w,3*s_(t,1,.2)),chest=(-4,2.2*w,3+2*s_(t,1,.25)),head=(-5,3+1.5*w,12+3*s_(t,1,.3)),
             feet={'_l':(.066,.060,9,8+10*l,.012*l),'_r':(.066,.085,9,8+10*r,.012*r)},
             hands={'_r':dict(at=(-jx+.012*w,jy,JOIN[2]+.030+.008*s_(t,2)),pole=(.6,.6,-.9),twist=-30,bend=(14,0)),'_l':dict(at=(.170,-.262,1.128),pole=(1,.35,-.5),twist=-20,bend=(30,0))},curl=(dict(index=14,middle=18,ring=22,pinky=24,thumb=6),dict(index=16,middle=18,ring=20,pinky=22,thumb=-4)))
        E.clip('slow',48,4.6,dance)
        # seated in a long gown: knees together in every clip
        P.legs_crossed=lambda t:P.legs_together()
        for n,fr,du in (('sit',40,4.8),('sittalk',60,5.2),('sitglass',72,7.5)):E.clip(n,fr,du,getattr(P,n))
    # ---- the quartet, all seated
    KH=P.KH;SY=P.SY;Zs=lambda z:KH[2]+z;wide={'_l':(.215,SY-.370,20,0),'_r':(.215,SY-.330,20,0)} if man else {'_l':(.100,SY-.300,8,6),'_r':(.085,SY-.260,6,6)}
    top=Zs(.585+.545) if man else Zs(.585+.530)                       # about the top of the shoulder, seated
    chin=np.array([CX+.075,SY-.085,top]);vd=nrm((.60,-.78,-.06));bridge=chin+vd*.185+np.array([0,0,.030]);bd=nrm((-.80,-.56,-.16))
    def violin(t):
        k=P.sitb(t);q=.5-.5*np.cos(2*pi*(2*t));k['chest']=(1-.6*s_(t,2),2.5*s_(t,1),8+3*s_(t,2,.25));k['hip']=(-3,0,2);L=chin+vd*.455+np.array([0,0,-.052]);B=bridge+bd*(.10+.40*q)+np.array([0,0,.012])
        return pose(**k,head=(9+2*s_(t,2,.2),-9,24+2*s_(t,1)),feet=wide if man else P.legs_together(),hands={'_l':dict(at=(L[0]-CX,L[1],L[2]),pole=(.35,-.1,-1),twist=-95,bend=(-12,0)),'_r':dict(at=(CX-B[0],B[1],B[2]),pole=(.8,.5,-.55),twist=-20,bend=(16,0))},curl=(dict(index=42+9*s_(t,8),middle=46-9*s_(t,8,.3),ring=48,pinky=40,thumb=6),dict(index=22,middle=28,ring=30,pinky=24,thumb=14)))
    E.clip('violin',64,5.2,violin,fix=('hand_r',))
    if man:
        cb=np.array([CX-.015,SY-.330,Zs(.585+.115)]);cd=nrm((.27,.22,1.));hd=nrm((-1,-.16,-.10))
        def cello(t):
            k=P.sitb(t);q=.5-.5*np.cos(2*pi*(1*t));k['hip']=(0,0,0);k['chest']=(6-.8*s_(t,2),2*s_(t,1),-3+4*s_(t,1,.25));L=cb+cd*.50+np.array([.030,-.045,.0]);B=cb+hd*(.11+.36*q)+np.array([0,-.052,.0])
            return pose(**k,head=(9+2*s_(t,2,.2),3,10),feet=wide,hands={'_l':dict(at=(L[0]-CX,L[1],L[2]+.02*s_(t,3)),pole=(1,.35,-.45),twist=-70,bend=(10,0)),'_r':dict(at=(CX-B[0],B[1],B[2]),pole=(1,.45,-.25),twist=-30,bend=(10,0))},curl=(dict(index=40+8*s_(t,6),middle=44,ring=46-8*s_(t,6,.3),pinky=40,thumb=6),dict(index=24,middle=30,ring=32,pinky=28,thumb=14)))
        E.clip('cello',64,5.2,cello,fix=('hand_r',));E.cello=(cb,cd,hd)
    E.violin=(chin,vd,bridge,bd);return E
