# Leo's car: yellow mid-engined V12 supercar of 2002, the wedge. One straight line from a low flat nose up the windscreen to the roof,
# cab forward, a deep intake scooped out of each flank behind the door, air scoops standing on the haunches, an engine cover of
# louvres, a tall square tail with wide lamps over a black mesh and two pipes in the middle. 4.58 x 2.05 x 1.14 m, wheelbase 2.665.
# Built like aria.py (the same Hull and Cabin from kit.py). Own design, no badges.
makecol('Murci • wedge')
NAME='murci'
rosso=M('Giallo','d9a400',.30,4)
rossod=M('Giallo • shut line','4a3a06',.05,0)
mesh_blk=M('Grille mesh','0b0b10',.03,0)
trim=M('Satin black','121318',.10,0)
stop=M('Tail lamps','ff1c0e',0,6,glow=1)
stopc=M('Tail lamp core','ff3a22',0,6,glow=1.6)
head=M('Head lamps','fff0c8',0,7,glow=3)
lens=M('Lamp lens','b2aea2',.5,7)
bowl=M('Lamp bowl','6e6a60',.5,7)   # r-cars: a reflector that lights with the lamps
ambr=M('Indicator','ff8a1e',0,7,glow=1.1)
alloy=M('Alloy • silver','9a9892',.5,3)
hair=M('Driver • hair','1a120e',.03,0);skin_=M('Driver • skin','a07860',0,0);coat=M('Driver • jacket','16161c',.05,8)
hide=M('Hide • nero','26252b',.04,8)
plate=M('Plate','e9e2cf',.05,0)
calip=M('Caliper','b8860b',.2,1)
grey=M('Reversing lens','a08e8c',.2,1)
root=pivot('MURCI • line and heading');body=pivot('Wedge • sprung chassis',root)
FA,RA,WR=1.25,-1.415,.335
TF,TR=.820,.842
for s in [-1,1]:
 for a in [-1,1]:
  mkwheel(WR,.118 if a>0 else .158,.240,'split5',s,44,rim=alloy,spoke=alloy)
  hub=pivot('Hub • '+('front' if a>0 else 'rear'),root,(s*(TF if a>0 else TR),FA if a>0 else RA,WR))
  done('Split • five spoke',hub)
Y0,YS,Y1=-2.29,-2.255,2.29
_W=spline([(-2.17,.975),(-2.05,1.005),(-1.70,1.020),(-1.415,1.022),(-.90,1.000),(-.30,.968),(.50,.960),(1.25,.985),(1.70,.965),(2.00,.905),(2.18,.820),(2.26,.730),(2.29,.640)])
W=lambda y:_W(y) if y>-2.17 else .885+.09*sqrt(max(0,1-((-2.17-y)/.12)**2))
INS=spline([(-2.29,.10),(-1.415,.12),(-.90,.085),(.70,.085),(1.25,.12),(2.29,.14)])
X0=lambda y:W(y)-INS(y)
# the wedge: the nose rises in one line to the windscreen; behind the cabin a flat deck falls a little to a tall square tail
ZC=spline([(-2.29,.470),(YS-.0012,.490),(YS,.955),(-2.18,.968),(-1.90,.975),(-1.40,.990),(-1.20,1.000),(-.40,.900),(.40,.800),(.82,.765),(1.25,.725),(1.80,.630),(2.10,.560),(2.24,.505),(2.29,.470)])
Z0=spline([(-2.29,.460),(YS-.0012,.480),(YS,.930),(-1.90,.950),(-1.415,.965),(-1.0,.940),(-.40,.850),(.40,.800),(.82,.792),(1.25,.792),(1.60,.748),(1.90,.668),(2.10,.592),(2.24,.522),(2.29,.465)])
Z1=spline([(-2.29,.52),(-1.415,.60),(-.40,.53),(.60,.50),(1.25,.50),(2.29,.38)])
TK=spline([(-2.29,.95),(-1.8,.96),(1.7,.96),(2.29,.92)])
Z2=spline([(-2.29,.30),(-2.0,.22),(-1.5,.18),(1.5,.17),(1.95,.175),(2.29,.19)])
PW=spline([(-2.29,2.6),(.8,2.2),(1.25,2.0),(2.29,2.2)])
R0=spline([(-2.29,.04),(-1.415,.07),(-.90,.045),(.8,.045),(1.25,.07),(2.29,.04)])
# the flank intake: scooped out of the side behind the door, deepest at its back wall just ahead of the rear wheel
IA,IB=-1.040,-.42
def dent(y,z):
 if y<IA-.0005 or y>IB:return 0
 return .110*sat((IB-y)/(IB-IA))**.75*step(.40,.50,z)*step(.80,.70,z)
hull=Hull(Y0,Y1,ZC,PW,[(X0,Z0,R0),(W,Z1,.03),(lambda y:W(y)*TK(y),Z2,0)],[(RA,WR,.388),(FA,WR,.372)],nt=9,nf=4,ne=[8,5],N=76,na=18,
 extra=[-2.2885,-2.284,-2.275,-2.263,2.283,2.273,2.255,YS-.0012,YS,IA,IA-.003,IB,-.70,-.90,.80],dent=dent)
# decals on the ends: pushed out along the surface's own normal (the nose and the tail slope, so a push along y alone leaves them in the paint),
# and a point past the end's outline is drawn in to the nearest point on it
def _yend(x,z,front):
 for k in range(24):
  y=hull.Yend(x*(1-.025*k),z+(.30-z)*.02*k if k else z,front)
  if y is not None:return y
 return (hull.y1 if front else hull.y0)-(.9 if front else -.9)
def _end_pt(x,z,front=True,out=.004):
 y=_yend(x,z,front);e=.012;fx=(_yend(x+e,z,front)-_yend(x-e,z,front))/(2*e);fz=(_yend(x,z+e,front)-_yend(x,z-e,front))/(2*e)
 fx=max(-4,min(4,fx));fz=max(-4,min(4,fz));sg=1 if front else -1;n=V((-fx*sg,sg,-fz*sg)) if front else V((fx,-1,fz));n.normalize()
 return V((x,y,z))+n*out
hull.end_pt=_end_pt
CY0,CY1=-1.24,.82
def q4(kind,a,b,c,d,m,na=8,nb=4,**k):
 return hull.drape(kind,[[tuple(lerp(lerp(a[e],b[e],i/na),lerp(d[e],c[e],i/na),j/nb) for e in (0,1)) for i in range(na+1)] for j in range(nb+1)],m,**k)
def oval(kind,c,rx,rz,m,rot=0,k=1,n=28,rings=4,**kw):
 f=lambda t,r:(c[0]+rx*r*power(cos(t),k)*cos(rot)-rz*r*power(sin(t),k)*sin(rot),c[1]+rx*r*power(cos(t),k)*sin(rot)+rz*r*power(sin(t),k)*cos(rot))
 return hull.drape(kind,[[f(T*i/n,j/rings+1e-4) for i in range(n+1)] for j in range(rings+1)],m,**kw)
def beltx(y):return X0(y)-.06
def belt(y):
 x=beltx(y);return x,hull.Zt(y,x)-.003
def flat(y):
 k=hull.dent;hull.dent=None;v=hull.X(y,.60);hull.dent=k;return v
def paintfn(ya,yb,q,side,p):
 ym=(ya+yb)/2
 if CY0<=ya and yb<=CY1 and abs(p[0])<beltx(ym)+.012:return None
 if abs(ym-(YS-.0006))<.001 and q<hull.nt+2:return mesh_blk
 if abs(ym-(IA-.0015))<.002 and q>=hull.nt+2:return mesh_blk
 if q>=hull.nt+2 and IA<=ya and yb<IA+.30 and .445<p[2]<.755 and abs(p[0])<flat(ym)-.03:return mesh_blk
 return rosso
hull.build(rosso,paintfn,floor=lambda y:rosso if y>1.75 else blk,caps=[rosso,rosso])
# ---- nose ---------------------------------------------------------------
# a wide flat mouth in the middle and a big six-sided intake under each lamp
hull.drape('end',[[(x,lerp(.245,.330,j/3)+.012*(1-(x/.36)**2)) for x in [-.36+.72*i/14 for i in range(15)]] for j in range(4)],mesh_blk,out=0.013)
for s in (-1,1):
 I=[(s*.44,.228),(s*.74,.240),(s*.78,.300),(s*.74,.368),(s*.48,.360),(s*.42,.300)]
 # dense outlines and several rings, so the black follows the curve of the nose instead of cutting across it on long chords
 D=[(lerp(a[0],b[0],t/8),lerp(a[1],b[1],t/8)) for a,b in zip(I,I[1:]+I[:1]) for t in range(8)];D=D+D[:1];c0=(s*.61,.30)
 _rg=lambda k,ox=1,oz=1:[(lerp(c0[0],x,k*ox),lerp(c0[1],z,k*oz)) for x,z in D]
 hull.drape('end',[_rg(1,1.05,1.08),_rg(1)],trim,out=0.010)
 hull.drape('end',[_rg(1),_rg(.75),_rg(.5),_rg(.25),_rg(.02)],mesh_blk,out=0.014)
 hull.line('end',[(s*.45,.300),(s*.76,.302)],.005,trim,out=0.022,sub=8)
 # slim lamps along the front edge of the bonnet, three lenses each
 L=[(s*.40,.420),(s*.86,.395),(s*.87,.440),(s*.41,.470)]
 hull.drape('end',[[(lerp(L[0][0],L[1][0],i/10),lerp(L[0][1],L[1][1],i/10)) for i in range(11)],[(lerp(L[3][0],L[2][0],i/10),lerp(L[3][1],L[2][1],i/10)) for i in range(11)]],trim,out=0.010)
 hull.drape('end',[[(lerp(s*.415,s*.85,i/10),lerp(.426,.401,i/10)) for i in range(11)],[(lerp(s*.42,s*.86,i/10),lerp(.463,.436,i/10)) for i in range(11)]],bowl,out=0.018)
 for x,z in ((.49,.443),(.60,.437),(.71,.430)):oval('end',(s*x,z),.036,.017,head,out=0.025,n=18,rings=2)
 hull.drape('end',[[(s*.80,.410),(s*.85,.405)],[(s*.80,.432),(s*.855,.428)]],ambr,out=0.025)
 hull.drape('end',[[(lerp(s*.41,s*.865,i/10),lerp(.428,.398,i/10)) for i in range(11)],[(lerp(s*.415,s*.87,i/10),lerp(.468,.441,i/10)) for i in range(11)]],cover,out=0.034)   # r-cars: clear cover
 for k in (.25,.5,.75):hull.line('end',[(s*lerp(.43,.48,k),lerp(.234,.362,k)),(s*lerp(.76,.75,k),lerp(.245,.355,k))],.004,trim,out=0.020,sub=8)   # r-cars: the intake's mesh
 for x in (.52,.60,.68):hull.line('end',[(s*x,.236),(s*x,.364)],.004,trim,out=0.020,sub=6)
 # bonnet shut line and the boot under it
 hull.line('top',[(s*.58,.88),(s*.62,1.6),(s*.58,2.05),(s*.40,2.22)],.0035,rossod,sub=8)
 hull.rect('side',1.95,2.03,.465,.485,ambr,2,1,sd=s,out=0.013)
hull.line('top',[(-.40,2.22),(0,2.245),(.40,2.22)],.0035,rossod,sub=8)
box((0,2.29,.300),(.30,.006,.075),plate)
# ---- flanks ---------------------------------------------------------------
for s in (-1,1):
 # the door: its back edge is the front of the intake; scissor hinge line along the front
 hull.line('side',[(.78,.21),(.80,.70)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(-.40,.21),(-.405,.78)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(-.40,.21),(.78,.21)],.004,rossod,sd=s,sub=10)
 hull.rect('side',-.20,-.08,.585,.600,trim,3,1,sd=s,out=0.015)
 # the intake's inner grille
 for zk in (.54,.60,.66):
  ys=[IA+.004+i*(.26/6) for i in range(7)]
  hull.dent=None;outer=[hull.X(y,zk) for y in ys];hull.dent=dent;inner=[hull.X(y,zk) for y in ys]
  grid([[(s*(inner[i]-.004),y,zk-.006),(s*(inner[i]-.004),y,zk+.006)] for i,y in enumerate(ys)],trim,smooth=False)
 # mirrors on a slim arm from the door
 tube((s*.86,.62,.78),(s*1.00,.56,.84),.016,blk,8)
 ball((s*1.02,.545,.855),(.080,.050,.055),rosso,14,8,k=.6);ball((s*1.02,.505,.855),(.068,.010,.044),polish,12,6,k=.6)
 hull.rect('side',-.40,.75,.172,.205,blk,10,1,sd=s,out=0.010)
 # the scoops on the haunches, standing up behind the side glass
 c=V((s*.80,-1.08,hull.Zt(-1.08,.80)-.01))
 ball(c,(.100,.200,.075),rosso,18,8,k=.5);quad(c+V((-s*.085,.17,.0)),c+V((s*.085,.17,.0)),c+V((s*.080,.16,.060)),c+V((-s*.080,.16,.060)),mesh_blk)
# ---- tail -------------------------------------------------------------
yp=YS-.004
for s in (-1,1):
 # wide lamps across the top corners of the tail: a dark frame, a red field, three round cores
 hull.drape('end',[[(lerp(s*.30,s*.93,i/12),.870) for i in range(13)],[(lerp(s*.30,s*.95,i/12),.735+.01*(i/12)) for i in range(13)]],trim,front=False,out=0.010)
 hull.drape('end',[[(lerp(s*.31,s*.92,i/12),.860) for i in range(13)],[(lerp(s*.31,s*.935,i/12),.745+.01*(i/12)) for i in range(13)]],stop,front=False,out=0.018)
 for x in (.42,.58,.74):ring(hull.end_pt(s*x,.800,False,.027),Y,.039,.0045,polish,24,4)   # r-cars: bright rings round the cores
 hull.drape('end',[[(lerp(s*.31,s*.92,i/12),.858) for i in range(13)],[(lerp(s*.31,s*.935,i/12),.747+.01*(i/12)) for i in range(13)]],tailcover,front=False,out=0.034)
 for x in (.42,.58,.74):oval('end',(s*x,.800),.032,.032,stopc,front=False,out=0.025,n=16,rings=2)
 q4('end',(s*.84,.755),(s*.92,.757),(s*.92,.780),(s*.84,.778),grey,2,1,front=False,out=0.025)
 hull.rect('side',-2.15,-2.07,.46,.48,stop,2,1,sd=s,out=0.013)
hull.rect('end',-.85,.85,.40,.73,mesh_blk,14,4,front=False,out=0.010)
for i in range(6):hull.line('end',[(-.82,.43+i*.055),(.82,.43+i*.055)],.004,trim,front=False,out=0.015,sub=12)
box((0,Y0-.006,.560),(.50,.006,.105),plate)
platetext('5WDG112',lambda x,z:V((x,Y0-.0105,z)),0,.555,.060)
# two pipes in the middle of the diffuser
for s in (-1,1):
 tube((s*.11,Y0+.10,.300),(s*.11,Y0-.025,.300),.055,polish,20);tube((s*.11,Y0-.023,.300),(s*.11,Y0-.029,.300),.047,'050508',18)
box((0,Y0+.05,.295),(1.62,.10,.13),mesh_blk)   # the diffuser: a solid panel under the tail
# engine cover: louvres between the haunches
hull.rect('top',-.50,.50,-2.10,-1.30,mesh_blk,10,12,out=0.030)
for i in range(10):
 y=-2.05+i*.078;hull.rect('top',-.50,.50,y-.020,y+.020,rosso,10,2,out=0.075)
hull.rect('top',-.07,.07,-2.12,-1.28,rosso,2,12,out=0.100)
done('Wedge • bodywork and lamps',body)
CREATED[-1].data.use_auto_smooth=True;CREATED[-1].data.auto_smooth_angle=rad(38)
# ---- glasshouse ---------------------------------------------------------
RZ=spline([(-1.24,.995),(-1.00,1.055),(-.70,1.105),(-.40,1.135),(-.16,1.128),(.20,1.010),(.55,.880),(.82,.780)])
RX=spline([(-1.24,.70),(-.90,.62),(-.40,.565),(-.16,.570),(.30,.630),(.82,.735)])
cab=Cabin(-1.24,.82,RZ,RX,belt,spline([(-.8,.03),(-.16,.036),(.82,-.012)]),spline([(-.8,0),(-.3,0),(-.16,-.03),(.82,-.10)]),rows=46,nu=10)
RE=-.62;HD=-.16
cab.span(RE,HD,rosso);cab.span(HD,.82,glass)
cab.frame(HD,.015,blk);cab.frame(.82,.02,blk);cab.frame(RE,.016,rosso)
QB,BP=-.98,-.40
def lo(y):return sat((BP-y)/(BP-QB))**1.1
for s in (-1,1):
 cab.side(-1.24,QB,rosso,s)
 ys=cab.ylist(QB,BP)
 grid([[cab.rail(y,s),cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))] for y in ys],glass)
 grid([[cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y)),V((s*belt(y)[0],y,belt(y)[1]))] for y in ys],rosso)
 path3([cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))+X*s*.002 for y in ys],.008,blk,5)
 cab.side(BP,.82,glass,s)
 ys=cab.ylist(-1.24,RE)
 grid([[cab.rail(y,s)+(X*s*(-.06*t)+Z*(.013*sin(pi*t)-.004*t)) for t in (0,.12,.3,.5,.7,.88,1)] for y in ys],rosso)
 cab.railtube(RE,HD,(.012,.016),rosso,s);cab.railtube(HD,.82,(.026,.018),rosso,s,off=(-.004,0,-.004))
 cab.railtube(QB,.80,.009,blk,s,off=(.008,0,-.024),n=5)
 cab.belttube(QB,.82,.013,blk,s)
 cab.post(BP,.024,blk,s,lean=-.03)
 quad(cab.rail(.82,s),cab.rail(.64,s).lerp(V((s*belt(.64)[0],.64,belt(.64)[1])),.55)+X*s*.003,V((s*belt(.64)[0]+s*.003,.64,belt(.64)[1])),V((s*belt(.82)[0],.82,belt(.82)[1])),blk)
 ys=cab.ylist(-1.24,RE)
 grid([[cab.rail(y,s)-X*s*.06-Z*.004,V((s*(RX(y)-.055),y,hull.Zt(y,RX(y)-.055)-.01))] for y in ys],rosso)
# the small upright rear window between the haunches
n=cab.nu;xi=RX(RE)-.055
grid([[V((xi*(i-n)/n,RE+.004,RZ(RE)+cab.crown(RE)*(1-((i-n)/n)**2)-.012)) for i in range(2*n+1)],[V((xi*(i-n)/n,RE-.10,hull.Zt(RE-.10,xi*(i-n)/n)-.005)) for i in range(2*n+1)]],glass)
path3([V((xi*(i-n)/n,RE-.10,hull.Zt(RE-.10,xi*(i-n)/n)+.004)) for i in range(2*n+1)],.012,blk,5)
for s in (-1,1):
 tube((s*.02,.85,.79),(s*.02+.42,.82,.785),.008,blk,6)
done('Wedge • roof, glass and haunches',body)
# ---- interior -----------------------------------------------------------
box((0,-.20,.25),(1.56,1.80,.14),blk);box((0,.68,.58),(1.50,.34,.34),blk);box((0,-1.14,.60),(1.50,.10,.56),blk)
box((0,.52,.67),(1.46,.20,.10),hide)
for s in (-1,1):
 seat(s*.38,-.40,.33,hide,12,8,.85)
 box((s*.76,-.20,.50),(.07,1.60,.40),blk);box((s*.73,-.17,.68),(.05,1.0,.06),hide)
box((0,-.15,.42),(.22,1.0,.17),hide)
tube((0,.10,.48),(0,.09,.62),.012,polish,6);ball((0,.09,.63),(.026,.026,.026),polish,8,5)
box((-.38,.52,.76),(.34,.14,.09),blk)
done('Wedge • interior',body)
steering(body,(-.38,.34,.70),'Wedge • steering wheel',.165)
# ---- driver (optional part: a dark figure seen through the glass) ----
dx,dy=-.38,-.43
ball((dx,dy-.02,.935),(.076,.092,.112),skin_,14,10);ball((dx,dy-.045,.955),(.090,.10,.112),hair,16,10)
ball((dx,dy-.03,.61),(.205,.115,.215),coat,16,10,k=.8);tube((dx,dy-.03,.76),(dx,dy-.02,.88),.045,skin_,8)
for s in (-1,1):path3([(dx+s*.19,dy,.72),(dx+s*.225,dy+.16,.58),(dx+s*.15,dy+.46,.70)],[.052,.044,.032],coat,8)
done('Wedge • driver',body)
META=dict(title="Leo's yellow wedge",wheelR=WR,wheelbase=FA-RA,frontAxle=FA,rearAxle=RA,track=[TF,TR],size=[2.05,4.58,1.14],
 lamps=dict(tail=[[s*x,Y0,.80] for s in (-1,1) for x in (.42,.74)],head=[[s*.62,2.27,.44] for s in (-1,1)]),
 exhaust=[[s*.11,Y0-.03,.30] for s in (-1,1)],optional=dict(driver='Wedge • driver'),seat=[-.043,-.201,-.107],who='man1')
