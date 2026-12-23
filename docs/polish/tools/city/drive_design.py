# w3-city: the drive to Siberia's line in Keep Up's world (KU), solved corner by corner so each straight lands on its street.
# From the freight shed beside the Long Pier (the turned road of Aries, ../../../../routes/aries/world.js backAt), north up the shed's quay,
# right along the shore under the bridge's south approach, left under its ramp and up Ramp Street to Broadway (Libra's, the Old Quarter),
# Canal Street, left at the canal, right over the drawbridge, left up Warehouse Row, right to Kessler Street and right to Siberia's door.
#   python3 drive_design.py [out.json]   prints bends for routes/altair-to-siberia/world.js
from design import *
import sys
def aries_line():
    segs=[('S',367),('T',90,70),('S',118),('T',90,72),('S',700),('T',-38,50),('S',82),('T',38,50),('S',764),('T',60,60),('S',1170),('T',25,40),('S',8),('T',-25,40),('S',620),('T',-90,60),('S',330)]
    b,end=bends_of(segs); return lay(kat(8900),khead(8900),b,-150,int(end)+700)
AT,AH=aries_line()
# the shed: drive s = Aries' turned road - 4976; on the pier line 32 m to the left of the pier (TURN_X), heading north
p4275=np.array(AT[4275]); TURN_X=-32.0
start=np.array([p4275[0]-TURN_X*-1*-1, p4275[1]])  # x: right of a car heading 180 is -x, so x offset TURN_X to the right = +32 m in x
start=np.array([p4275[0]-TURN_X, p4275[1]-63.0])   # drive s 0 = pier line t 4338 (63 m out from PIER0) -> y = y4275 - 63, heading 0
def run(p,h,segs):
    """segs: ('S',L) or ('T',deg,L); returns end point, heading, list of points"""
    pts=[];x,y=p
    for g in segs:
        if g[0]=='S':
            for j in range(int(round(g[1]))): x+=math.sin(h);y+=math.cos(h);pts.append((x,y))
        else:
            d=math.radians(g[1]);n=int(g[2])
            for j in range(n):
                hh=h+d*sm(0,n,j+.5);x+=math.sin(hh);y+=math.cos(hh);pts.append((x,y))
            h+=d
    return np.array([x,y]),h,pts
def solve(p,h,deg,L,target):
    """straight S then turn (deg over L): choose S so that after the turn the point lies on target(pt)->0 (a line)"""
    e0,_,_=run(p,h,[('S',0),('T',deg,L)]);e1,_,_=run(p,h,[('S',100),('T',deg,L)])
    f0,f1=target(e0),target(e1);S=100*f0/(f0-f1);return int(round(S))
segs=[];p=start.copy();h=0.0
def add(deg,L,target):
    global p,h
    S=solve(p,h,deg,L,target);segs.extend([('S',S),('T',deg,L)]);p,h,_=run(p,h,[('S',S),('T',deg,L)]);return S
lapx=lambda q:TOLAP(q)[0];lapy=lambda q:TOLAP(q)[1]
add(90,30,lambda q:q[1]-4918.0)        # out of the shed's quay, right onto the shore road
add(-90,30,lambda q:q[0]-640.0)        # left under the ramp: Ramp Street
add(90,40,lambda q:q[1]-6450.5)        # right onto Broadway
c=np.array([1515.6,6409.7]);u=np.array([math.sin(math.radians(120)),math.cos(math.radians(120))]);nrm=np.array([u[1],-u[0]])
add(30,50,lambda q:float(np.dot(q-c,nrm)))   # Broadway into Canal Street
add(-90,30,lambda q:lapx(q)+420)       # left at the canal's west quay
add(90,30,lambda q:lapy(q)+150)        # right over the drawbridge
add(-90,30,lambda q:lapx(q)+180)       # left up Warehouse Row
add(90,30,lambda q:lapy(q)-143)        # right toward Kessler Street
add(90,30,lambda q:lapx(q)-0)          # right onto Kessler Street, toward Siberia
# on to the door (lap y 0)
q0=p.copy();S=int(round(lapy(q0)));segs.append(('S',S+220))
b,end=bends_of(segs)
D=end-220
T,H=lay(tuple(start),0.0,b,-330,int(end))
def show(s): q=np.array(T[int(s)]); return f"{s}: KU({q[0]:.0f},{q[1]:.0f}) lap({lapx(q):.0f},{lapy(q):.0f}) h{math.degrees(H(s))%360:.0f}"
for g in b: print([round(v,3) if isinstance(v,float) else v for v in g], show(g[0]),'|',show(g[1]))
print('door',D,show(D),'start',[round(v,2) for v in start],'p4275',[round(v,2) for v in p4275])
print('bends',[[round(a),round(c2),round(math.radians(d),4)] for a,c2,d in b])
json.dump({'drive':[T[j] for j in range(-330,int(D)+40)]},open(sys.argv[1] if len(sys.argv)>1 else '/dev/null','w'))
