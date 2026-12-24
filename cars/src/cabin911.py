"""motion-interior (w3, 23 Dec): the cabin of Eli's 911, made once and used by both 911s the player sees.
  cars/src/911_detail.py   the race rig (game/media/3d.dat parts 12, 14 and 15): every road page, the get-ins with the door cut
  entercar/src/porsche_door.py   the on-foot scenes' 911 (Altair Street, altair-one, the courtyard and the Opening)

build(**opt) -> dict of groups, each a list of patches {rows: [H][W][3] (a grid of points, quads between them), col: (r,g,b,kind), smooth}
plus 'dials' (gauge centres, radius) and 'pivot' (the steering column's place and tilt). Car space: metres, +x right, +y forward, +z up,
origin on the ground under the middle of the car; the driver sits on the left at x -0.337 (the cast's drivers: hips at (-.337,-.105,.425)).

Groups: tub (dash, binnacle, gauge pods, centre stack and console, gear lever, handbrake, kick panels, rear quarter trims, pedals),
floor (carpet tub; the on-foot car has its own), roof (headliner and sun visors), seats (two buckets and the two small rear seats),
cardL / cardR (door cards, only inside the door's cut: |x| > .645, z > .28, -.465 < y < .595, so the road pages' door cut carries them),
wheel (in the steering column's own frame: the rim where the old one was, so the drivers' hands stay on it).

Colours: cognac hide with darker piping on a near-black dash and espresso carpet, an oatmeal headliner, satin alloy and a little chrome:
the classic pairing for a burgundy 911 of 1986. The body colour is not touched."""
import numpy as np
from math import pi,cos,sin
T=2*pi
# (r, g, b, kind): kind 8 leather (rig: leather grain; on foot: a soft sheen), 0 trim through the car material, 2 chrome, 3 alloy
HIDE=(150,88,54,8)        # cognac
HIDE2=(128,72,44,8)       # the same hide in the pleats' shadow and on the backs
PIPE=(74,40,26,8)         # piping and stitch lines
VINYL=(26,22,24,0)        # dash top and binnacle: near black, a soft sheen
SATIN=(38,33,34,0)        # lower dash, console, switch panels
CARPET=(40,29,26,8)       # espresso carpet (kind 8: matte, the grain breaks it up)
MAT=(30,23,22,8)
LINER=(90,82,72,8)        # oatmeal headliner
CHROME=(150,146,150,2)
ALLOY=(120,117,114,3)
BLACK=(14,13,16,0)
FACE=(10,10,12,0)
GOLD=(176,138,64,2)
AMBER=(214,120,46,7)      # needle tips (kind 7: they glow when the lamps are on)

def _rot(ax,a):
    x,y,z={'x':(1,0,0),'y':(0,1,0),'z':(0,0,1)}[ax];c,s=cos(a),sin(a);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]],float);return np.eye(3)+s*K+(1-c)*K@K
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

class Kit:
    def __init__(s):s.g={};s.cur=None
    def to(s,name):s.cur=s.g.setdefault(name,[]);return s
    def grid(s,rows,col,smooth=True):
        R=np.asarray(rows,float)
        if R.ndim==3 and R.shape[0]>1 and R.shape[1]>1:s.cur.append({'rows':R,'col':col,'smooth':smooth})
    def quad(s,a,b,c,d,col):s.grid([[a,b],[d,c]],col,False)
    def box(s,lo,hi,col,R=None,c=None):
        (x0,y0,z0),(x1,y1,z1)=lo,hi;P=lambda x,y,z:np.array([x,y,z],float)
        f=[[P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z1),P(x0,y0,z1)],[P(x1,y1,z0),P(x0,y1,z0),P(x0,y1,z1),P(x1,y1,z1)],[P(x0,y1,z0),P(x0,y0,z0),P(x0,y0,z1),P(x0,y1,z1)],
           [P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)],[P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],[P(x0,y1,z0),P(x1,y1,z0),P(x1,y0,z0),P(x0,y0,z0)]]
        for q in f:
            if R is not None:q=[R@(p-c)+c for p in q]
            s.quad(*q,col)
    def ball(s,c,r,col,n=20,w=12,k=1.,R=None):
        pw=lambda x:np.sign(x)*np.abs(x)**k;a=np.linspace(0,T,n+1);b=np.linspace(-.5,.5,w+1)[:,None]*pi
        P=np.stack([r[0]*pw(np.cos(a)*np.cos(b)),r[1]*pw(np.sin(a)*np.cos(b)),r[2]*pw(np.sin(b))*np.ones_like(a)],2)
        if R is not None:P=P@np.asarray(R).T
        s.grid(P+np.asarray(c,float),col)
    def tube(s,pts,r,col,n=10,cap=True):
        pts=np.asarray(pts,float);rows=[];u=None
        for i,p in enumerate(pts):
            w=pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)];w/=np.linalg.norm(w)
            if u is None:u=np.cross(w,[0,0,1.] if abs(w[2])<.92 else [0,1.,0]);u/=np.linalg.norm(u);v=np.cross(w,u)
            else:v=np.cross(w,u);v/=np.linalg.norm(v);u=np.cross(v,w)
            ra,rb=r if isinstance(r,tuple) else (r,r);rows.append([p+u*ra*cos(T*j/n)+v*rb*sin(T*j/n) for j in range(n+1)])
        s.grid(rows,col)
        if cap:
            for k in (0,-1):c=np.mean(rows[k][:-1],0);s.grid([rows[k],[c]*(n+1)] if k else [[c]*(n+1),rows[k]],col,False)
    def ring(s,c,ax,R,r,col,N=32,n=6):
        c=np.asarray(c,float);w=np.asarray(ax,float);w/=np.linalg.norm(w);u=np.cross(w,[0,0,1.] if abs(w[2])<.9 else [1.,0,0]);u/=np.linalg.norm(u);v=np.cross(w,u)
        s.grid([[c+(cos(i*T/N)*u+sin(i*T/N)*v)*(R+r*cos(j*T/n))+w*r*sin(j*T/n) for i in range(N+1)] for j in range(n+1)],col)
    def disc(s,c,ax,r,col,N=28):
        c=np.asarray(c,float);w=np.asarray(ax,float);w/=np.linalg.norm(w);u=np.cross(w,[0,0,1.] if abs(w[2])<.9 else [1.,0,0]);u/=np.linalg.norm(u);v=np.cross(w,u)
        s.grid([[c+(cos(i*T/N)*u+sin(i*T/N)*v)*r for i in range(N+1)],[c]*(N+1)],col,False)
    def pad(s,hw,hl,h,col,top=None,nu=24,nv=20,rr=.03,M=np.eye(3),at=(0,0,0),bottom=0.,width=None,ends=.06):
        """a padded, closed cushion in its own frame (then M, then at): across u (half width hw, or hw*width(v)), along v in [-hl,hl], from w=bottom
        up to w=h+top(u,v); the long edges rounded with radius rr, the two ends rounded over `ends` of the length"""
        top=top or (lambda u,v:0.);rows=[]
        for v in np.linspace(-hl,hl,nv):
            e=min(v+hl,hl-v)/max(ends,1e-6);k=1 if e>=1 else np.sqrt(max(0,1-(1-e)**2))
            w_=hw*(width(v) if width else 1);r=min(rr,w_*.45,(h-bottom)*.45);loop=[]
            for u in np.linspace(w_,-w_,7)[:-1]:loop.append((u,bottom))                                  # bottom, right to left
            for q in np.linspace(0,1,4)[:-1]:loop.append((-w_,bottom+(h+top(-w_+r,v)-r-bottom)*q))     # up the left side
            for a in np.linspace(pi,pi/2,6)[:-1]:loop.append((-w_+r+r*cos(a),h+top(-w_+r,v)-r+r*sin(a)))  # over the left edge
            for u in np.linspace(-w_+r,w_-r,nu):loop.append((u,h+top(u,v)))                             # the top
            for a in np.linspace(pi/2,0,6)[1:]:loop.append((w_-r+r*cos(a),h+top(w_-r,v)-r+r*sin(a)))     # over the right edge
            for q in np.linspace(1,0,4)[1:]:loop.append((w_,bottom+(h+top(w_-r,v)-r-bottom)*q))           # down the right side
            loop.append(loop[0]);L=np.array([(u,v,w) for u,w in loop],float)
            if k<1:
                c=np.array([0,v,bottom+.5*(h-bottom)]);L[:,0]*=(.55+.45*k);L[:,2]=c[2]+(L[:,2]-c[2])*(.45+.55*k)
            rows.append(L)
        for end in (0,-1):
            c=rows[end].mean(0);cap=np.repeat(c[None],len(rows[end]),0)
            if end==0:rows.insert(0,cap)
            else:rows.append(cap)
        R=np.array(rows)@np.asarray(M).T+np.asarray(at,float)
        s.grid(R,col)

def build(floor=True,roof=True,cards=True,liner=True,under=True):
    K=Kit()
    # ================= the seats =================
    K.to('seats')
    for sx in (-1,1):
        x=.346*sx
        # cushion: raked 7 degrees, pleated centre, bolsters 5 cm proud, a rolled front edge
        def ctop(u,v):
            b=.048*ss(.11,.185,abs(u));pl=.0055*np.cos(u/.052*T)*(1-ss(.08,.115,abs(u)))*ss(-.27,-.20,v)*(1-ss(.17,.24,v))
            front=-.03*ss(.17,.28,v);return b+pl+front
        R=_rot('x',.12);K.pad(.215,.285,.075,HIDE,ctop,nu=34,nv=22,rr=.045,M=R,at=(x,-.118,.255),bottom=-.03,width=lambda v:1-.06*ss(-.1,.28,v),ends=.07)
        for su in (-1,1):K.tube([(x+su*.112,-.38,.335+.0),(x+su*.112,-.12,.358),(x+su*.112,.13,.382)],.0045,PIPE,6)   # piping where the bolster meets the centre
        K.box((x-.19,-.40,.165),(x+.19,.17,.235),BLACK)                                                       # the frame under it
        for su in (-1,1):K.box((x+su*.15-.012,-.42,.16),(x+su*.15+.012,.24,.18),ALLOY)                           # runners
        # back: reclined 15 degrees, side bolsters wrapping forward at the ribs, a lumbar swell, pleats, a rounded shoulder
        def btop(u,v):
            b=.075*ss(.12,.20,abs(u))*(1-.45*ss(.20,.34,v));lum=.018*np.exp(-((v+.16)/.09)**2)
            pl=.005*np.cos(u/.052*T)*(1-ss(.08,.115,abs(u)))*ss(-.26,-.20,v)*(1-ss(.17,.24,v));sh=-.03*ss(.22,.32,v)*(1-ss(.0,.2,abs(u))*0)
            return b+lum+pl+sh
        # local frame of the back: u across (x), v up the back, w towards the front of the car
        a=.27
        Mb=_rot('x',a)@np.array([[1,0,0],[0,0,1],[0,1,0]],float)
        K.pad(.245,.33,.05,HIDE,btop,nu=34,nv=24,rr=.06,M=Mb,at=(x,-.425,.66),bottom=-.06,width=lambda v:1-.18*ss(.05,.33,v)+.03*np.exp(-((v+.05)/.12)**2),ends=.09)
        # the back of the seat shell, in the darker hide, and its piping round the edge
        # headrest on two chrome posts
        Mh=_rot('x',a+.05)@np.array([[1,0,0],[0,0,1],[0,1,0]],float)
        hp=np.array([x,-.425,.66])+Mb@np.array([0,.36,0.]);
        for su in (-1,1):K.tube([hp+Mb@np.array([su*.07,-.04,-.01]),hp+Mb@np.array([su*.07,.07,-.01])],.0065,CHROME,8)
        K.pad(.13,.07,.045,HIDE,lambda u,v:.012*np.cos(u/.13*pi/2)*np.cos(v/.07*pi/2),nu=18,nv=12,rr=.03,M=Mh,at=hp+Mb@np.array([0,.115,-.02]),bottom=-.035)
        # rear seats: a small cushion and a back under the rear glass, the parcel shelf behind
        def rtop(u,v):return .03*ss(.12,.18,abs(u))+.004*np.cos(u/.06*T)*(1-ss(.09,.12,abs(u)))
        K.pad(.20,.17,.06,HIDE,rtop,nu=24,nv=14,rr=.04,at=(.33*sx,-.98,.66),bottom=-.04,ends=.08)
        Mr=_rot('x',.42)@np.array([[1,0,0],[0,0,1],[0,1,0]],float)
        K.pad(.20,.15,.04,HIDE,rtop,nu=24,nv=14,rr=.04,M=Mr,at=(.33*sx,-1.20,.88),bottom=-.04,width=lambda v:1-.12*ss(0,.15,v),ends=.08)
    # seat belts: the webbing from the B post down to the sill, buckles by the tunnel
    for sx in (-1,1):
        K.tube([(.63*sx,-.50,1.05),(.62*sx,-.52,.80),(.60*sx,-.48,.40)],(.005,.022),BLACK,4,cap=False)
        K.box((.15*sx-.02,-.34,.30),(.15*sx+.02,-.30,.40),BLACK)
    # ================= the tub: dash, binnacle, gauges, stack, console =================
    K.to('tub')
    # dash: a padded top running door to door, its edge rolled over the face, a soft knee roll under it
    prof=[(.735,.822),(.70,.842),(.64,.858),(.58,.862),(.535,.855),(.508,.838),(.50,.815),(.505,.79),(.515,.70),(.53,.62),(.60,.585),(.70,.58),(.80,.60)]
    xs=np.linspace(-.66,.66,40)
    K.grid([[(x,y-.012*ss(.55,.66,abs(x)),z-.03*ss(.5,.66,abs(x))*(y>.6)) for y,z in prof] for x in xs],VINYL)
    for e in (0,-1):K.grid([[(xs[e],y,z) for y,z in prof],[(xs[e],.62,.72)]*len(prof)],VINYL,False)
    # face of the dash right of the stack: a satin band with a slim brushed strip and the glovebox lid
    K.box((.15,.495,.66),(.62,.505,.775),SATIN);K.box((.17,.488,.735),(.60,.496,.742),ALLOY)
    K.box((.24,.489,.672),(.52,.497,.725),SATIN);K.box((.36,.482,.70),(.40,.490,.712),CHROME)
    # binnacle: a hood over the five gauges, from the left vent to the stack
    bp=[(.60,.845),(.585,.885),(.555,.905),(.51,.906),(.47,.894),(.452,.876),(.46,.868),(.49,.876),(.52,.876)]
    bx=np.linspace(-.645,-.03,30)
    K.grid([[(x,y,z) for y,z in bp] for x in bx],VINYL)
    for e in (0,-1):K.grid([[(bx[e],y,z) for y,z in bp],[(bx[e],.53,.75)]*len(bp)],VINYL,False)
    K.box((-.645,.525,.735),(-.03,.535,.88),VINYL)                                  # the panel the pods sit in, under the hood
    dials=[]
    for j,(r,dz) in enumerate([(.044,-.008),(.050,0),(.060,.006),(.050,0),(.044,-.008)]):
        x=-.34+(j-2)*.118;z=.810+dz;c=np.array([x,.476,z])
        K.tube([(x,.488,z),(x,.535,z)],r+.006,VINYL,24,cap=False)                    # the pod
        K.ring((x,.4755,z),(0,1,0),r+.004,.0035,CHROME,32,5)                         # chrome bezel
        K.disc((x,.4785,z),(0,-1,0),r+.002,FACE,24)                                  # a dark ground behind the face (the face itself: see dials)
        dials.append({'c':c.tolist(),'r':r})
        # needle (sits just over the face), pointing to the lower left like a car standing with the engine off
        g=pi*1.15+j*.11;tip=c+np.array([cos(g)*r*.78,-.0055,sin(g)*r*.78]);K.tube([c+np.array([0,-.0055,0]),tip],.0016,AMBER,4,cap=False)
        K.ball(c+np.array([0,-.006,0]),(.006,.003,.006),BLACK,10,6)
    # the two eyeball vents at the dash ends and two square ones over the stack
    for sx in (-1,1):K.ring((.60*sx,.50,.79),(0,1,0),.032,.008,SATIN,24,6);K.disc((.60*sx,.505,.79),(0,-1,0),.028,BLACK,16)
    for sx in (-1,1):
        K.box((.055*sx-.045,.49,.73),(.055*sx+.045,.50,.765),SATIN)
        for z in (.737,.745,.753,.761):K.box((.055*sx-.04,.486,z-.0015),(.055*sx+.04,.490,z+.0015),BLACK)
    # centre stack: the radio (a lit strip), the heater levers, the clock; it runs down into the console
    K.box((-.12,.50,.47),(.12,.56,.72),SATIN)
    K.box((-.095,.493,.635),(.095,.501,.69),BLACK);K.box((-.06,.489,.655),(.06,.493,.668),(120,80,40,7))   # the radio's dial strip
    for sx in (-1,1):K.tube([(.075*sx,.49,.662),(.075*sx,.48,.662)],.009,CHROME,10)
    for i in range(3):K.box((-.05+i*.05-.004,.488,.56),(-.05+i*.05+.004,.497,.60),ALLOY)
    K.disc((0,.4985,.515),(0,-1,0),.028,FACE,20);K.ring((0,.497,.515),(0,1,0),.029,.003,CHROME,24,4)
    # console along the tunnel: carpeted, a leather top, the gear lever in its boot, the handbrake beside it
    K.pad(.095,.33,.12,CARPET,lambda u,v:0.,nu=10,nv=12,rr=.05,at=(0,.17,.21),bottom=0)
    K.pad(.085,.24,.012,HIDE2,lambda u,v:.004*np.cos(u/.085*pi/2),nu=10,nv=10,rr=.03,at=(0,.14,.33),bottom=-.006)
    K.ball((0,.165,.345),(.045,.05,.03),BLACK,16,8,.7)                                  # the boot
    K.tube([(0,.165,.35),(-.004,.125,.48),(-.01,.085,.60)],.0085,BLACK,10)
    K.ball((-.012,.078,.622),(.022,.024,.026),BLACK,16,10,.85)                           # the knob, where the drivers' hands find the lever
    K.disc((-.012,.078,.649),(0,0,1),.012,ALLOY,14)
    K.tube([(-.105,-.20,.33),(-.105,-.04,.37),(-.105,.05,.40)],.010,BLACK,8);K.ball((-.105,.06,.405),(.014,.035,.014),HIDE2,10,6)
    for sx in (-1,1):K.tube([(.095*sx,-.10,.335),(.095*sx,.40,.335)],.003,PIPE,5,cap=False)
    # under the dash: the column shroud, the pedals (organ-stop, hinged at the floor as a 911's are)
    if under:K.ball((-.337,.50,.745),(.055,.13,.052),VINYL,18,10,.6,_rot('x',-.39))
    for px,w in ((-.455,.032),(-.345,.032),(-.235,.026)) if under else ():
        K.tube([(px,.80,.25),(px,.74,.33),(px,.73,.40)],.006,ALLOY,6);K.box((px-w,.722,.33),(px+w,.735,.42),BLACK,_rot('x',-.45),np.array([px,.728,.375]))
    # kick panels ahead of the doors and the quarter trims behind them (only outside the doors' cut)
    for sx in (-1,1):
        K.grid([[(.64*sx,.62,.25),(.64*sx,.62,.56)],[(.62*sx,.86,.25),(.62*sx,.84,.56)]],CARPET,False)
        # quarter trim: a panel from behind the door to the rear seat, an armrest with a cubby, a speaker grille
        qx=.655*sx
        K.grid([[(qx,-.50,.26),(qx,-.50,.55),(qx-.01*sx,-.50,.74),(qx-.03*sx,-.50,.80)],[(qx,-1.25,.26),(qx,-1.25,.55),(qx-.01*sx,-1.25,.74),(qx-.03*sx,-1.25,.80)]],HIDE2,False)
        K.pad(.025,.30,.03,HIDE,lambda u,v:0.,nu=6,nv=10,rr=.04,M=_rot('y',-pi/2*sx),at=(qx-.004*sx,-.85,.60),bottom=-.02)
        K.disc((qx-.004*sx,-1.05,.40),(sx,0,0),.055,BLACK,20);K.ring((qx-.004*sx,-1.05,.40),(1,0,0),.056,.004,SATIN,24,4)
        K.box((min(qx,qx-.03*sx),-1.30,.70),(max(qx,qx-.03*sx),-.50,.72),PIPE)
    # the rear seats' pan, carpeted, from the floor's step up
    for sx in (-1,1):K.box((min(.08*sx,.60*sx),-1.16,.40),(max(.08*sx,.60*sx),-.80,.62),CARPET)
    K.box((-.08,-1.16,.40),(.08,-.80,.66),CARPET)
    if floor:
        K.to('floor')
        # carpet over a flat floor, up the firewall into the footwells, the rear seat pan; mats in front of each seat
        fl=[(-.72,.22),(.78,.22),(.86,.30),(.90,.46),(.89,.62)]
        K.grid([[(x,y,z) for y,z in fl] for x in np.linspace(-.64,.64,9)],CARPET,False)
        K.grid([[(x,-.72,.22),(x,-.80,.40),(x,-.82,.60)] for x in np.linspace(-.64,.64,9)],CARPET,False)
        for sx in (-1,1):K.pad(.17,.20,.004,MAT,lambda u,v:0.,nu=6,nv=6,rr=.03,at=(.34*sx,.52,.222),bottom=-.002)
    if roof:
        K.to('roof')
        # the headliner 1-4 cm under the roof's skin (fitted to the rig's roof: 1.344 over the middle, 1.31 over the seats, falling to the screen),
        # high enough to clear the drivers' heads; the sun visors and the mirror hang from it
        hz=lambda x,y:1.322-.07*(x/.5)**2-.022*ss(-.15,.05,y)-.035*ss(.05,.22,y)-.01*ss(-.40,-.58,y)
        if liner:K.grid([[(x,y,hz(x,y)) for x in np.linspace(-.60,.60,17)] for y in np.linspace(-.58,.22,13)],LINER)
        for sx in (-1,1):K.pad(.16,.075,.008,SATIN,lambda u,v:0.,nu=8,nv=6,rr=.02,M=_rot('x',-.25),at=(.31*sx,.17,1.238),bottom=-.008)
        K.box((-.06,.205,1.135),(.06,.215,1.18),BLACK);K.tube([(0,.21,1.18),(0,.22,1.262)],.006,BLACK,6)
    # ================= the door cards =================
    if cards:
        for sx,nm in ((-1,'cardL'),(1,'cardR')):
            K.to(nm);x0=.705*sx   # the card's face, its relief inside the door's cut (|x| > .645) so the road pages' door carries all of it
            X=lambda d:(abs(x0)+d)*sx
            ys=np.linspace(-.455,.585,24)
            # upper vinyl band under the window, leaning in to the padded roll at the belt
            K.grid([[(X(0),y,.70),(X(-.012),y,.73),(X(-.03),y,.762)] for y in ys],VINYL)
            K.tube([(X(-.028),y,.774) for y in (-.455,-.2,.2,.585)],(.011,.014),VINYL,8)
            # the cognac insert with horizontal pleats over the pocket, its piping, the carpeted lower band
            K.grid([[(X(-.003*np.cos((z-.47)/.038*T)*ss(-.40,-.33,y)*(1-ss(.50,.56,y))),y,z) for z in np.linspace(.47,.70,25)] for y in ys],HIDE)
            K.tube([(X(-.004),-.455,.466),(X(-.004),.585,.466)],.005,PIPE,6)
            K.grid([[(X(.0),y,.30),(X(-.004),y,.38),(X(-.006),y,.455),(X(0),y,.47)] for y in ys],CARPET)
            # the edges of the card back to the door's skin
            for y in (-.455,.585):K.grid([[(X(0),y,.30),(X(0),y,.70),(X(-.03),y,.762)],[(X(.075),y,.30),(X(.075),y,.70),(X(.0),y,.79)]],SATIN,False)
            K.grid([[(X(0),-.455,.30),(X(0),.585,.30)],[(X(.075),-.455,.30),(X(.075),.585,.30)]],SATIN,False)
            # the door pocket: a black lip standing off the card
            K.grid([[(X(.0),y,.36),(X(-.022),y,.43),(X(-.026),y,.45),(X(-.012),y,.456)] for y in np.linspace(-.30,.40,12)],SATIN)
            # armrest with the pull in it, the chrome lever and its plate, a speaker in the front corner, the lock button
            K.pad(.024,.20,.026,HIDE,lambda u,v:.006*np.cos(u/.024*pi/2),nu=8,nv=12,rr=.04,M=_rot('y',-pi/2*sx),at=(X(-.002),.05,.60),bottom=-.004)
            K.tube([(X(-.02),-.07,.625),(X(-.034),-.05,.635),(X(-.034),.13,.635),(X(-.02),.15,.625)],.007,HIDE2,8)
            K.box((min(X(.0),X(-.006)),.30,.672),(max(X(.0),X(-.006)),.39,.712),SATIN)
            K.tube([(X(-.008),.31,.692),(X(-.016),.37,.692)],.006,CHROME,8)
            K.disc((X(-.001),.47,.385),(-sx,0,0),.05,BLACK,20);K.ring((X(-.001),.47,.385),(1,0,0),.051,.003,SATIN,24,4)
            K.tube([(X(-.03),-.42,.785),(X(-.03),-.42,.805)],.004,CHROME,6)
    # ================= the steering wheel (column frame: the rim in the x-z plane, facing -y) =================
    K.to('wheel')
    R0=.172
    K.ring((0,0,0),(0,1,0),R0,.0165,(20,18,20,8),48,8)                       # leather rim (black hide)
    for g in (0,pi,-pi/2):                                                    # three spokes: left, right, down; satin alloy, drilled
        d=np.array([cos(g),0,sin(g)]);n=np.array([-sin(g),0,cos(g)])
        a=d*.045;b=d*(R0-.012)
        K.grid([[a+n*.022+np.array([0,-.004,0]),b+n*.013+np.array([0,-.004,0])],[a-n*.022+np.array([0,-.004,0]),b-n*.013+np.array([0,-.004,0])]],ALLOY,False)
        K.grid([[a+n*.022+np.array([0,.006,0]),b+n*.013+np.array([0,.006,0])],[a-n*.022+np.array([0,.006,0]),b-n*.013+np.array([0,.006,0])]],ALLOY,False)
        for sgn in (1,-1):K.grid([[a+sgn*n*.022+np.array([0,-.004,0]),b+sgn*n*.013+np.array([0,-.004,0])],[a+sgn*n*.022+np.array([0,.006,0]),b+sgn*n*.013+np.array([0,.006,0])]],ALLOY,False)
        for t in (.45,.65):K.disc(d*(.045+(R0-.057)*t)+np.array([0,-.0045,0]),(0,-1,0),.007,BLACK,10)
    K.ball((0,-.012,0),(.058,.026,.052),BLACK,20,10,.6)                       # the boss
    K.disc((0,-.0385,0),(0,-1,0),.016,GOLD,16)                                # the crest
    K.tube([(0,0,0),(0,.24,0)],.03,BLACK,12)                                  # the column into the shroud
    return K.g,dials

PIVOT=((-.337,.331,.817),-.39)   # the steering column: place, and its turn about x (game/media parts.json part 13)

def tris(patches,M=None,t=(0,0,0)):
    """patches -> corner positions [T,3,3], normals [T,3,3] (each patch smooth or flat, as the rig would light it), colours [T,4]"""
    PP,NN,CC=[],[],[]
    for q in patches:
        R=q['rows']
        if M is not None:R=R@np.asarray(M).T+np.asarray(t,float)
        du=np.gradient(R,axis=1);dv=np.gradient(R,axis=0)
        if np.allclose(R[:,0],R[:,-1]):du[:,0]=du[:,-1]=(R[:,1]-R[:,-2])/2
        n=np.cross(du,dv);l=np.linalg.norm(n,axis=2,keepdims=True)
        for j in (0,-1):
            bad=l[j,:,0]<1e-9
            if bad.any():n[j,bad]=R[j,bad]-R[1 if j==0 else -2].mean(0);l=np.linalg.norm(n,axis=2,keepdims=True)
        n=n/np.maximum(l,1e-12)
        a,b,c,d=R[:-1,:-1],R[:-1,1:],R[1:,1:],R[1:,:-1]
        P=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)])
        if q['smooth']:
            na,nb,nc,nd=n[:-1,:-1],n[:-1,1:],n[1:,1:],n[1:,:-1];N=np.concatenate([np.stack([na,nb,nc],2).reshape(-1,3,3),np.stack([na,nc,nd],2).reshape(-1,3,3)])
        else:
            f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);f/=np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-12);N=np.repeat(f[:,None],3,1)
        ok=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>1e-10
        PP.append(P[ok]);NN.append(N[ok]);CC.append(np.tile(np.array(q['col'],float),(ok.sum(),1)))
    return np.concatenate(PP),np.concatenate(NN),np.concatenate(CC)
