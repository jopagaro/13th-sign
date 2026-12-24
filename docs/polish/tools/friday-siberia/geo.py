import json, math, numpy as np
R='/Users/johnpaulroche/coding projects/Racing/wt-master/map3d/data/'
import os
HERE=os.path.dirname(os.path.abspath(__file__))
old=np.array(json.load(open(os.path.join(HERE,'oldtrack.json'))),float)   # s, x, y (old frame)
new=np.array(json.load(open(os.path.join(HERE,'newtrack.json'))),float)   # s, campus x, y
city=json.load(open(R+'city.json'))
ku=np.array([q[:3] for q in city['routes']['keep-up']],float)
def at(a,s): return a[int(np.argmin(abs(a[:,0]-s))),1:3]
def head(a,s): p=at(a,s-5); q=at(a,s+5); return math.atan2(q[0]-p[0],q[1]-p[1])
def place(a, s_anchor, P, th):
    c,s_=math.cos(th),math.sin(th); d=a[:,1:3]-at(a,s_anchor)
    return np.c_[a[:,0], P[0]+d[:,0]*c+d[:,1]*s_, P[1]-d[:,0]*s_+d[:,1]*c]
# old, as the approved map placed it: s 0 at Altair's kerb (KU 8900) with Keep Up's heading there
th=head(ku,8900)-head(old,0)
OLD_MAP=place(old,0,at(ku,8900),th)
OLDDOOR=2941
if __name__=='__main__':
    print('KU heading at 8900 (deg)',math.degrees(head(ku,8900)),'altair',at(ku,8900))
    for s in [-250,0,964,1545,1876,2560,2941]: print(s, at(OLD_MAP,s).round(1))
    sib=np.array([-2323.3,-6317.3]); print('old door to Siberia pin', np.hypot(*(at(OLD_MAP,2941)-sib)))
