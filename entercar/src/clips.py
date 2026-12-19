"""Authors the two clips, "carin" and "carout", and everything that has to keep time with them.
Run from anywhere:  python3 src/clips.py
Reads media/porsche.json; writes media/entercar.anim (float32, 19 bones x 3 x 4 a frame, the layout of hero.anim) and media/entercar.json
(the car, frames a second, and per clip: the mark he stands on, the door's swing, the hips' path, events; and the camera shots)."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from rig import *
np.seterr(all='ignore');FPS=30
CAR=json.loads((here/'media'/'porsche.json').read_text());HX,HY=CAR['hinge'];OPEN=CAR['open']
def swing(p,f,vec=0):
    """a point (or direction) on the door when it is open by fraction f"""
    a=rad(OPEN*f);c,s=np.cos(a),np.sin(a);x,y=(p[0],p[1]) if vec else (p[0]-HX,p[1]-HY);q=[x*c+y*s,-x*s+y*c];return np.array([q[0]+(0 if vec else HX),q[1]+(0 if vec else HY),p[2]])
# steering wheel: centre, radius, the way its rim faces
WC=np.array([-.337,.331,.817]);WR=.172;WU=np.array([0,.38,.925]);WA=np.array([0,.925,-.38])
rim=lambda deg:WC+WR*(np.sin(rad(deg))*np.array([1,0,0])+np.cos(rad(deg))*WU)
def onrim(deg,s):
    out=np.sin(rad(deg))*np.array([1.,0,0])+np.cos(rad(deg))*WU;return hold(rim(deg)-WA*.012,WA*.75-out*.15+np.array([0,0,.35]),-out+WA*.1,s)
# on the door: the outside handle, the top of its rear edge, the pull on the inside, the outer skin near the handle
def on(door,p,fd,pn,s):return hold(lambda t:swing(p,door(t)),lambda t:swing(fd,door(t),1),lambda t:swing(pn,door(t),1),s)
ANK=.077          # ankle height of a flat foot
def feet(st,toe,tip):return Key(st),Key(toe),Key(tip)
def stand(m):
    """where the idle clip puts his ankles when he stands on a mark"""
    h=rad(m[2]);f=np.array([np.sin(h),np.cos(h)]);l=np.array([-np.cos(h),np.sin(h)]);o=np.array(m[:2]);return np.r_[o+f*.173+l*.199,ANK],np.r_[o-f*.235-l*.165,ANK],np.r_[o-f*.041+l*.005,.903]
SEAT=np.array([-.322,-.135,.372]);PEDL=np.array([-.430,.470,.338]);PEDR=np.array([-.245,.485,.338]);UP=52

# ================= getting in =================
M=(-1.24,-1.00,55);L0,R0,H0=stand(M)
door=Key([(0,0),(.52,0),(.62,.05),(.78,.36),(1.02,.88),(1.20,.93),(1.50,.93),(1.80,.89),(2.15,.82),(2.60,.74),(2.72,.66),(2.98,.17),(3.06,0),(3.6,0)])
PULL=np.array(CAR['pull']);HANDLE=np.array(CAR['handle']);FRAME=np.array([-.655,-.392,.990])
IN=dict(
 hip=Key([(0,H0),(.40,[-1.10,-.82,.825]),(.58,[-1.12,-.85,.825]),(.72,[-1.20,-.92,.850]),(.86,[-1.20,-.86,.872]),(1.10,[-1.14,-.62,.885]),(1.35,[-1.03,-.36,.82]),(1.58,[-.82,-.22,.62]),(1.80,[-.56,-.135,.490]),(1.98,[-.43,-.115,.440]),(2.20,[-.355,-.118,.366]),(2.62,SEAT+[-.03,.015,0]),(3.05,SEAT+[-.005,.005,0]),(3.25,SEAT),(3.6,SEAT)]),
 hd=Key([(0,55),(.40,54),(.65,50),(1.0,38),(1.35,20),(1.7,6),(2.1,0),(3.6,0)]),
 pitch=Key([(0,0),(.40,30),(.58,28),(.80,16),(1.02,7),(1.35,14),(1.60,18.8),(1.85,1.8),(2.0,-9),(2.14,-14.8),(2.3,-13),(2.62,-5),(3.05,-9),(3.6,-11)]),
 roll=Key([(0,0),(.40,7),(.60,7),(.85,4),(1.1,4),(1.35,6),(1.6,12),(1.82,19.3),(2.02,13.8),(2.22,0),(2.62,4),(2.85,2.5),(3.15,0),(3.6,0)]),
 bend=Key([(0,2),(.40,20),(.60,18),(.95,8),(1.35,16),(1.6,24),(1.85,25.8),(2.1,28.2),(2.4,10),(2.62,12),(3.1,10),(3.6,10)]),
 side=Key([(0,0),(.40,9),(.60,9),(.95,5),(1.4,2),(1.8,8),(2.05,13.9),(2.3,0),(2.62,5),(2.9,4),(3.2,0),(3.6,0)]),
 twist=Key([(0,0),(.40,-14),(.60,-10),(.80,4),(1.0,4),(1.6,0),(2.2,0),(2.62,15),(2.85,10),(3.1,2),(3.6,0)]),
 nod=Key([(0,0),(.35,10),(.65,8),(1.0,6),(1.35,10),(1.65,18),(1.9,30),(2.06,28),(2.28,8),(2.5,10),(2.75,10),(3.0,2),(3.6,0)]),
 tilt=Key([(0,0),(1.4,0),(1.75,6),(1.95,-2),(2.1,-8),(2.28,-4),(2.5,-18),(2.8,-17),(3.05,0),(3.6,0)]),
 turn=Key([(0,0),(.35,6),(.65,10),(1.0,0),(1.6,-8),(2.1,0),(2.35,26),(2.8,22),(3.15,0),(3.6,0)]),
 footL=Key([(0,L0),(.78,L0),(.91,[-1.12,-.46,.17]),(1.06,[-1.03,-.17,ANK]),(1.98,[-1.03,-.17,ANK]),(2.12,[-1.00,-.04,.27]),(2.27,[-.80,.12,.46]),(2.42,[-.60,.33,.44]),(2.62,PEDL),(3.6,PEDL)]),
 toeL=Key([(0,40),(.78,40),(1.06,30),(1.98,24),(2.35,6),(2.6,0),(3.6,0)]),tipL=Key([(0,0),(.74,0),(.88,18),(1.06,0),(1.86,0),(2.04,22),(2.25,6),(2.42,-20),(2.62,-UP+18),(3.6,-UP+18)]),
 footR=Key([(0,R0),(.86,R0),(1.06,R0+[.03,.07,.09]),(1.22,[-1.22,-.78,.26]),(1.38,[-1.0,-.22,.45]),(1.54,[-.74,.24,.44]),(1.72,[-.42,.45,.39]),(1.90,PEDR),(3.6,PEDR)]),
 toeR=Key([(0,75),(1.08,62),(1.35,34),(1.65,10),(1.9,4),(3.6,4)]),tipR=Key([(0,0),(.86,0),(1.08,34),(1.2,30),(1.4,14),(1.65,-10),(1.92,-UP+18),(3.6,-UP+18)]),
 kneeL=Key([(0,[.12,-1,.15]),(.4,[-.2,-1,.15]),(.85,[-.2,-1,.15]),(1.3,[.12,-1,.2]),(1.6,[.15,-.8,.9]),(1.9,[.1,-.7,1.2]),(2.3,[.25,-.9,.9]),(2.6,[.34,-.8,.8]),(3.6,[.34,-.8,.8])]),
 kneeR=Key([(0,[.12,-1,.15]),(1.2,[.1,-1,.6]),(1.7,[.22,-.8,.9]),(2.0,[.24,-.8,.8]),(3.6,[.24,-.8,.8])]),
 elbowL=Key([(0,[.55,.75,-.55]),(.4,[.7,.5,-.3]),(1.2,[.6,.5,-.4]),(2.3,[.5,.4,-.7]),(2.75,[.1,.5,-.8]),(3.05,[-.45,.5,-.7]),(3.6,[-.35,.35,-.9])]),elbowR=Key([(0,[.55,.75,-.55]),(1.6,[.5,.5,-.7]),(2.2,[.8,.2,-.35]),(2.9,[.8,.2,-.35]),(3.3,[.30,.35,-.9]),(3.6,[.30,.35,-.9])]),
 fwdL=Key([(0,0),(.4,12),(1.0,0),(2.3,4),(2.62,14),(3.1,12),(3.6,12)]),fwdR=Key([(0,0),(1.2,8),(1.9,12),(3.6,12)]),
)
IN['handL']=sequence((0,0,hang('L')),
 (.10,.44,on(door,HANDLE+[-.004,0,.004],[.80,.05,-.55],[.55,0,.8],'L')),
 (.70,1.08,on(door,FRAME,[-.80,.35,.30],[.15,1,0],'L'),(.10,-.12,.10)),
 (1.50,1.90,hang('L',[.10,-.24,-.34])),
 (2.22,2.62,on(door,PULL,[-.55,.75,.05],[-.2,0,-1],'L'),(0,0,.03)),
 (3.08,3.42,onrim(-92,'L'),(.05,-.05,.06)))
IN['handR']=sequence((0,0,hang('R')),(.02,.34,hang('R',[.01,.16,-.43])),(.80,1.15,hang('R',[.02,-.27,-.36])),(1.50,1.98,onrim(92,'R'),(0,.0,.06)))
IN_EV=[[.50,'latch'],[.64,'open'],[3.06,'slam'],[3.46,'ignition']];T_IN=3.6

# ================= getting out =================
# The same road travelled the other way, at its own pace, with its own hands and door: pull the lever, push, left foot down, head out, up, step back, push it shut.
Q=M;T_OUT=3.6
W=Key([(0,3.6),(.28,3.30),(.50,3.06),(.74,2.72),(1.04,2.24),(1.30,1.96),(1.62,1.64),(1.96,1.30),(2.30,.98),(2.62,.78),(2.86,.60),(3.02,.46),(3.6,0)])          # moment of "getting in" he passes through at t
def back(k,*add):
    """channel k of getting in, seen through W, plus what is different on the way out"""
    d=Key(list(add)) if add else None;return lambda t:IN[k](W(t))+(d(t) if d else 0)
doorO=Key([(0,0),(.40,0),(.52,.10),(.76,.70),(.98,1),(2.08,1),(2.32,.87),(2.62,.36),(2.80,.10),(2.91,0),(3.6,0)])
OUT={k:back(k) for k in IN if not k.startswith('hand')}
OUT['turn']=back('turn',(0,0),(.25,14),(.6,8),(1.2,18),(1.7,20),(2.2,0),(3.1,0),(3.6,0));OUT['nod']=back('nod',(0,0),(1.5,0),(1.9,-8),(2.3,0),(3.6,0))
OUT['pitch']=back('pitch',(0,0),(1.6,0),(1.9,4),(2.2,0),(2.36,3),(2.62,10),(2.85,0),(3.6,0))                                            # he throws his weight forward to get up
OUT['handL']=sequence((0,0,onrim(-92,'L')),
 (.04,.38,on(doorO,PULL,[-.55,.75,.05],[-.2,0,-1],'L'),(0,-.05,.04)),
 (.70,1.06,hang('L',[.13,-.24,-.33]),(0,-.05,.05)),
 (1.36,1.74,on(doorO,FRAME,[-.80,.35,.30],[.15,1,0],'L'),(.05,-.08,.08)),
 (2.34,2.68,on(doorO,HANDLE+[-.004,0,.004],[.80,.05,-.55],[.55,0,.8],'L'),(.02,-.12,.08)),
 (2.96,3.36,hang('L')))
OUT['handR']=sequence((0,0,onrim(92,'R')),(1.30,1.80,hang('R',[.02,-.27,-.36]),(0,-.04,.06)),(2.25,2.6,hang('R',[.01,.16,-.43])),(3.0,3.5,hang('R')))
OUT_EV=[[.38,'latch'],[.50,'open'],[2.91,'slam']]

# ================= camera, in car space =================
SHOTS={'in':[{'t':0,'eye':[-3.05,-2.55,1.62],'eye2':[-2.75,-2.35,1.50],'at':[-.85,-.15,.92],'at2':[-.80,-.05,.88],'fov':.62},
  {'t':1.36,'eye':[-2.95,-1.75,1.42],'eye2':[-2.35,-1.40,1.20],'at':[-.55,.0,.88],'at2':[-.42,.10,.76],'fov':.66},
  {'t':2.72,'eye':[-2.05,2.75,1.02],'eye2':[-2.15,2.95,.98],'at':[-.42,.20,.86],'at2':[-.40,.25,.84],'fov':.60}],
 'seated':[{'t':0,'eye':[-2.15,2.95,.98],'eye2':[-2.35,3.45,.90],'at':[-.40,.25,.84],'at2':[-.30,.45,.80],'fov':.60}],
 'out':[{'t':0,'eye':[-2.45,-1.75,1.30],'eye2':[-2.75,-1.75,1.34],'at':[-.48,.05,.78],'at2':[-.75,.0,.82],'fov':.66},
  {'t':1.50,'eye':[-3.35,1.55,1.50],'eye2':[-3.55,1.25,1.52],'at':[-1.05,-.35,.95],'at2':[-1.22,-.50,.98],'fov':.64}]}

def bake(c,T):
    n=int(round(T*FPS))+1;return [solve(c,i/FPS) for i in range(n)]
if __name__=='__main__':
    frames=[];out={'car':CAR,'fps':FPS,'shots':SHOTS};A=[]
    for nm,c,m,d,T,ev in (('in',IN,M,door,T_IN,IN_EV),('out',OUT,Q,doorO,T_OUT,OUT_EV)):
        F=bake(c,T);mk=(m[0],m[1],rad(m[2]));out[nm]={'clip':'car'+nm,'first':len(A),'frames':len(F),'dur':T,'mark':[round(float(x),4) for x in mk],'door':[round(float(d(i/FPS)),4) for i in range(len(F))],'hips':[[round(float(v),3) for v in P.X[0][:2]] for P in F],'events':ev}
        A+=[P.matrices(mk) for P in F]
        for k in ('handL','handR','footL','footR'):
            s=[(round(i/FPS,2),round(P.miss[k]*100,1)) for i,P in enumerate(F) if P.miss[k]>.004]
            if s:print(nm,k,'out of reach (time, cm):',s[::2])
        print(nm,'head top max while inside (x>-.60): %.3f'%max([ (P.X[4]+P.D[4]@[0,0,.21*SC])[2] for P in F if P.X[4][0]>-.60]+[0]))
    np.array(A,'<f4').tofile(here/'media'/'entercar.anim');(here/'media'/'entercar.json').write_text(json.dumps(out,separators=(',',':')))
