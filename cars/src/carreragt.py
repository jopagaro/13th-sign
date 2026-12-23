# Marina's car: silver German mid-engined V10 roadster of 2004. Low and smooth, upright stacked lamps in the front corners, two big
# intakes and two vents in the bonnet, black roof panels, a big scoop behind each door, two fairings behind the seats over a mesh
# engine deck, a wing that stands up across the tail, slim lamps in its corners and two pipes high in the middle of the tail.
# 4.61 x 1.92 x 1.17 m, wheelbase 2.73. Made from fordgt.py. Own design, no badges.
makecol('CarreraGT • roadster')
NAME='carreragt'
rosso=M('GT silver','a6a9ae',.34,4)
carb=M('Roof • carbon','17181d',.30,1)
rossod=M('Shut line','3a3a3c',.05,0)
stripe=M('Stripe • blue','1c3f9e',.30,1)
mesh_blk=M('Grille mesh','0b0b10',.03,0)
trim=M('Satin black','121318',.10,0)
stop=M('Tail lamps','ff1c0e',0,6,glow=1)
stopc=M('Tail lamp core','ff3a22',0,6,glow=1.6)
head=M('Head lamps','fff0c8',0,7,glow=3)
lens=M('Lamp lens','b2aea2',.5,7)
bowl=M('Lamp bowl','6e6a60',.5,7)   # r-cars: a reflector that lights with the lamps
ambr=M('Indicator','ff8a1e',0,7,glow=1.1)
alloy=M('Alloy • forged','a2a29e',.5,3)
hair=M('Driver • hair','1a120e',.03,0);skin_=M('Driver • skin','8a6250',0,0);coat=M('Driver • jacket','1a1c26',.05,8)
hide=M('Hide • ebony','24232a',.04,8)
plate=M('Plate','e9e2cf',.05,0)
calip=M('Caliper','9a1418',.2,1)
grey=M('Reversing lens','a08e8c',.2,1)
root=pivot('CARRERAGT • line and heading');body=pivot('Roadster • sprung chassis',root)
FA,RA,WR=1.34,-1.37,.338
TF,TR=.818,.812
for s in [-1,1]:
 for a in [-1,1]:
  mkwheel(WR,.118 if a>0 else .152,.246,'pair5',s,44,rim=alloy,spoke=alloy)
  hub=pivot('Hub • '+('front' if a>0 else 'rear'),root,(s*(TF if a>0 else TR),FA if a>0 else RA,WR))
  done('Pair • five spoke',hub)
Y0,YS,Y1=-2.32,-2.285,2.32
_W=spline([(-2.20,.940),(-2.05,.972),(-1.70,.985),(-1.37,.978),(-.90,.950),(-.30,.930),(.50,.928),(1.34,.965),(1.80,.950),(2.08,.890),(2.24,.790),(2.30,.680),(2.32,.560)])
W=lambda y:_W(y) if y>-2.20 else .86+.08*sqrt(max(0,1-((-2.20-y)/.12)**2))
INS=spline([(-2.32,.10),(-1.37,.12),(-.90,.085),(.70,.085),(1.34,.12),(2.32,.12)])
X0=lambda y:W(y)-INS(y)
# low bonnet between high wings; the roof falls in one long line over the engine to a cut-off tail
ZC=spline([(-2.32,.500),(YS-.0012,.520),(YS,.870),(-2.20,.880),(-1.90,.890),(-1.40,.930),(-1.20,.960),(-.40,.880),(.40,.760),(.90,.700),(1.34,.660),(1.80,.600),(2.10,.540),(2.26,.490),(2.32,.455)])
Z0=spline([(-2.32,.490),(YS-.0012,.510),(YS,.850),(-1.90,.880),(-1.37,.905),(-1.0,.880),(-.40,.820),(.40,.780),(.90,.785),(1.34,.785),(1.70,.755),(1.95,.690),(2.15,.600),(2.27,.520),(2.32,.460)])
Z1=spline([(-2.32,.50),(-1.37,.58),(-.40,.52),(.60,.50),(1.34,.52),(2.32,.38)])
TK=spline([(-2.32,.95),(-1.8,.96),(1.7,.96),(2.32,.92)])
Z2=spline([(-2.32,.28),(-2.0,.21),(-1.5,.17),(1.5,.165),(1.95,.17),(2.32,.18)])
PW=spline([(-2.32,2.6),(.8,2.0),(1.34,1.8),(2.32,2.0)])
R0=spline([(-2.32,.05),(-1.37,.08),(-.90,.05),(.8,.05),(1.34,.08),(2.32,.05)])
# the flank scoop: a deep opening ahead of the rear wheel, its mouth across the back of the door
IA,IB=-.960,-.40
def dent(y,z):
 if y<IA-.0005 or y>IB:return 0
 return .120*sat((IB-y)/(IB-IA))**.6*step(.42,.52,z)*step(.78,.68,z)
hull=Hull(Y0,Y1,ZC,PW,[(X0,Z0,R0),(W,Z1,.03),(lambda y:W(y)*TK(y),Z2,0)],[(RA,WR,.385),(FA,WR,.372)],nt=9,nf=4,ne=[8,5],N=76,na=18,
 extra=[-2.3185,-2.314,-2.305,-2.293,2.313,2.303,2.285,YS-.0012,YS,IA,IA-.003,IB,-.70,.80],dent=dent)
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
CY0,CY1=-1.20,.84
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
 if q>=hull.nt+2 and IA<=ya and yb<IA+.34 and .465<p[2]<.735 and abs(p[0])<flat(ym)-.03:return mesh_blk
 return rosso
hull.build(rosso,paintfn,floor=lambda y:rosso if y>1.80 else blk,caps=[rosso,rosso])
# ---- stripes: two blue bands over the bonnet, the roof and the engine cover ----
def stripes_top(y0,y1,n=12):
 for a,b in ((-.20,-.07),(.07,.20)):hull.rect('top',a,b,y0,y1,stripe,2,n,out=.0025)
# ---- nose ---------------------------------------------------------------
# a small mouth in the middle, a big intake each side, upright lamps stacked in the front corners, two vents in the bonnet
q4('end',(-.22,.215),(.22,.215),(.20,.300),(-.20,.300),mesh_blk,6,2,out=0.013)
for s in (-1,1):
 I=[(s*.36,.205),(s*.78,.225),(s*.80,.330),(s*.70,.380),(s*.40,.370),(s*.34,.290)]
 D=[(lerp(p[0],q[0],t/8),lerp(p[1],q[1],t/8)) for p,q in zip(I,I[1:]+I[:1]) for t in range(8)];D=D+D[:1];c0=(s*.57,.29)
 _rg=lambda k,ox=1,oz=1:[(lerp(c0[0],x,k*ox),lerp(c0[1],z,k*oz)) for x,z in D]
 hull.drape('end',[_rg(1,1.05,1.08),_rg(1)],trim,out=0.010)
 hull.drape('end',[_rg(1),_rg(.75),_rg(.5),_rg(.25),_rg(.02)],mesh_blk,out=0.014)
 c=(s*.69,.505);oval('end',c,.075,.120,trim,rot=-s*.15,out=0.010,n=30,k=.9);oval('end',c,.066,.110,bowl,rot=-s*.15,out=0.018,n=30,k=.9)
 for z in (.545,.470):oval('end',(s*(.69+(z-.505)*.15),z),.040,.036,lens,out=0.022,n=20,rings=2);oval('end',(s*(.69+(z-.505)*.15),z),.026,.024,head,out=0.030,n=16,rings=2)
 oval('end',(s*.70,.415),.032,.012,ambr,out=0.027,n=12,rings=2)
 oval('end',c,.072,.116,cover,rot=-s*.15,out=0.038,n=30,k=.9,rings=5)   # r-cars: the clear cover over the stacked lamps
 q4('top',(s*.10,1.72),(s*.40,1.72),(s*.38,1.95),(s*.12,1.95),mesh_blk,4,3,out=0.013)
 for k in range(4):y=1.75+k*.055;hull.rect('top',s*.11,s*.39,y-.008,y+.008,trim,3,1,out=0.025)
 hull.line('top',[(s*.56,.90),(s*.58,1.6),(s*.52,2.10),(s*.36,2.26)],.0035,rossod,sub=8)
 hull.rect('side',2.02,2.10,.45,.47,ambr,2,1,sd=s,out=0.013)
hull.line('top',[(-.36,2.26),(0,2.285),(.36,2.26)],.0035,rossod,sub=8)
box((0,2.32,.330),(.30,.006,.07),plate)
# ---- flanks ---------------------------------------------------------------
for s in (-1,1):
 hull.line('side',[(.80,.21),(.82,.74)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(-.40,.21),(-.40,.80)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(-.40,.21),(.80,.21)],.004,rossod,sd=s,sub=10)
 hull.rect('side',-.25,-.13,.64,.655,trim,3,1,sd=s,out=0.015)
 for zk in (.56,.62,.68):
  ys=[IA+.004+i*(.28/6) for i in range(7)]
  hull.dent=None;outer=[hull.X(y,zk) for y in ys];hull.dent=dent;inner=[hull.X(y,zk) for y in ys]
  grid([[(s*(inner[i]-.004),y,zk-.006),(s*(inner[i]-.004),y,zk+.006)] for i,y in enumerate(ys)],trim,smooth=False)
 tube((s*.83,.64,.82),(s*.97,.60,.86),.016,blk,8)
 ball((s*.99,.585,.875),(.080,.048,.052),rosso,14,8,k=.6);ball((s*.99,.546,.875),(.068,.010,.042),polish,12,6,k=.6)
 hull.rect('side',-.40,.78,.165,.20,blk,10,1,sd=s,out=0.010)
# ---- tail -------------------------------------------------------------
for s in (-1,1):
 # slim lamps across the top corners, under the wing
 q4('end',(s*.42,.735),(s*.92,.722),(s*.93,.775),(s*.43,.790),trim,10,2,front=False,out=0.010)
 q4('end',(s*.43,.742),(s*.91,.729),(s*.92,.768),(s*.44,.782),stop,10,2,front=False,out=0.018)
 q4('end',(s*.43,.742),(s*.91,.729),(s*.92,.768),(s*.44,.782),tailcover,10,3,front=False,out=0.032)
 oval('end',(s*.80,.750),.026,.018,stopc,front=False,out=0.025,n=14,rings=2)
 hull.rect('side',-2.18,-2.10,.46,.48,stop,2,1,sd=s,out=0.013)
hull.rect('end',-.40,.40,.70,.80,mesh_blk,8,2,front=False,out=0.010)
hull.rect('end',-.90,.90,.40,.62,mesh_blk,14,3,front=False,out=0.010)
box((0,Y0-.006,.52),(.48,.006,.10),plate)
platetext('6CGT980',lambda x,z:V((x,Y0-.0105,z)),0,.515,.058)
# two pipes high in the middle of the tail
for s in (-1,1):
 tube((s*.075,Y0+.10,.745),(s*.075,Y0-.030,.745),.048,polish,20);tube((s*.075,Y0-.028,.745),(s*.075,Y0-.034,.745),.040,'050508',18)
box((0,Y0+.05,.295),(1.62,.10,.13),mesh_blk)   # the diffuser: a solid panel under the tail
for x in (-.55,-.30,.30,.55):box((x,Y0+.08,.27),(.010,.08,.08),trim)
# the wing across the tail: a blade on two posts, standing up
for s in (-1,1):box((s*.55,-2.12,hull.Zt(-2.12,.55)+.045),(.020,.10,.10),trim)
wy=-2.17;wz=hull.Zt(wy,0)+.10
grid([[V((x,wy+d,wz+h-.012*(x/.9)**2)) for x in [-.88+1.76*i/20 for i in range(21)]] for d,h in ((.09,-.012),(.03,.004),(-.04,.006),(-.10,-.004))],rosso)
grid([[V((x,wy+d,wz+h-.012*(x/.9)**2-.016)) for x in [-.88+1.76*i/20 for i in range(21)]] for d,h in ((-.10,-.004),(-.04,.006),(.03,.004),(.09,-.012))],blk)
# the engine deck: mesh between two fairings that run back from behind the seats
hull.rect('top',-.62,.62,-2.10,-1.32,mesh_blk,12,10,out=0.015)
for s in (-1,1):
 c=V((s*.36,-1.55,hull.Zt(-1.55,.36)+.005));ball(c,(.20,.42,.10),rosso,18,10,k=.62)
done('Roadster • bodywork and lamps',body)
CREATED[-1].data.use_auto_smooth=True;CREATED[-1].data.auto_smooth_angle=rad(38)
# ---- glasshouse ---------------------------------------------------------
RZ=spline([(-1.20,.965),(-.95,1.030),(-.65,1.092),(-.40,1.125),(-.16,1.118),(.20,1.005),(.55,.885),(.84,.790)])
RX=spline([(-1.20,.62),(-.90,.58),(-.40,.545),(-.16,.55),(.30,.62),(.84,.74)])
cab=Cabin(-1.20,.84,RZ,RX,belt,spline([(-.8,.03),(-.16,.038),(.84,-.012)]),spline([(-.8,0),(-.3,0),(-.16,-.03),(.84,-.12)]),rows=46,nu=10)
RE=-.66;HD=-.16
cab.span(RE,HD,carb);cab.span(HD,.84,glass)
for y in ((RE+HD)/2,):cab.frame(y,.006,blk,.001)
cab.frame(HD,.015,blk);cab.frame(.84,.02,blk);cab.frame(RE,.016,rosso)
QB,BP=-.95,-.40
def lo(y):return sat((BP-y)/(BP-QB))**1.1
for s in (-1,1):
 cab.side(-1.20,QB,rosso,s)
 ys=cab.ylist(QB,BP)
 grid([[cab.rail(y,s),cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))] for y in ys],glass)
 grid([[cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y)),V((s*belt(y)[0],y,belt(y)[1]))] for y in ys],rosso)
 path3([cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))+X*s*.002 for y in ys],.008,blk,5)
 cab.side(BP,.84,glass,s)
 ys=cab.ylist(-1.20,RE)
 grid([[cab.rail(y,s)+(X*s*(-.06*t)+Z*(.013*sin(pi*t)-.004*t)) for t in (0,.12,.3,.5,.7,.88,1)] for y in ys],rosso)
 cab.railtube(RE,HD,(.012,.016),rosso,s);cab.railtube(HD,.84,(.026,.018),rosso,s,off=(-.004,0,-.004))
 cab.railtube(QB,.82,.009,blk,s,off=(.008,0,-.024),n=5)
 cab.belttube(QB,.84,.013,blk,s)
 cab.post(BP,.024,blk,s,lean=-.03)
 quad(cab.rail(.84,s),cab.rail(.66,s).lerp(V((s*belt(.66)[0],.66,belt(.66)[1])),.55)+X*s*.003,V((s*belt(.66)[0]+s*.003,.66,belt(.66)[1])),V((s*belt(.84)[0],.84,belt(.84)[1])),blk)
 ys=cab.ylist(-1.20,RE)
 grid([[cab.rail(y,s)-X*s*.06-Z*.004,V((s*(RX(y)-.055),y,hull.Zt(y,RX(y)-.055)-.01))] for y in ys],rosso)
n=cab.nu;xi=RX(RE)-.055
grid([[V((xi*(i-n)/n,RE+.004,RZ(RE)+cab.crown(RE)*(1-((i-n)/n)**2)-.012)) for i in range(2*n+1)],[V((xi*(i-n)/n,RE-.12,hull.Zt(RE-.12,xi*(i-n)/n)-.005)) for i in range(2*n+1)]],glass)
path3([V((xi*(i-n)/n,RE-.12,hull.Zt(RE-.12,xi*(i-n)/n)+.004)) for i in range(2*n+1)],.012,blk,5)
for s in (-1,1):
 tube((s*.02,.87,.80),(s*.02+.42,.84,.795),.008,blk,6)
done('Roadster • roof, glass and buttresses',body)
# ---- interior -----------------------------------------------------------
box((0,-.20,.24),(1.56,1.80,.14),blk);box((0,.70,.58),(1.50,.34,.34),blk);box((0,-1.10,.60),(1.50,.10,.56),blk)
box((0,.54,.67),(1.46,.20,.10),hide)
for s in (-1,1):
 seat(s*.38,-.38,.32,hide,12,8,.85)
 box((s*.76,-.20,.50),(.07,1.60,.40),blk);box((s*.73,-.17,.68),(.05,1.0,.06),hide)
box((0,-.15,.42),(.22,1.0,.17),hide)
tube((0,.12,.48),(0,.11,.62),.012,polish,6);ball((0,.11,.63),(.026,.026,.026),polish,8,5)
box((-.38,.54,.76),(.34,.14,.09),blk)
done('Roadster • interior',body)
steering(body,(-.38,.36,.70),'Roadster • steering wheel',.165)
dx,dy=-.38,-.41
ball((dx,dy-.02,.925),(.076,.092,.112),skin_,14,10);ball((dx,dy-.045,.945),(.090,.10,.112),hair,16,10)
ball((dx,dy-.03,.60),(.205,.115,.215),coat,16,10,k=.8);tube((dx,dy-.03,.75),(dx,dy-.02,.87),.045,skin_,8)
for s in (-1,1):path3([(dx+s*.19,dy,.71),(dx+s*.225,dy+.16,.57),(dx+s*.15,dy+.46,.69)],[.052,.044,.032],coat,8)
done('Roadster • driver',body)
META=dict(title="Marina's silver roadster",wheelR=WR,wheelbase=FA-RA,frontAxle=FA,rearAxle=RA,track=[TF,TR],size=[1.95,4.64,1.13],
 lamps=dict(tail=[[s*x,Y0,.70] for s in (-1,1) for x in (.52,.74)],head=[[s*.66,2.28,.505] for s in (-1,1)]),
 exhaust=[[s*.075,Y0-.034,.745] for s in (-1,1)],optional=dict(driver='Roadster • driver'),seat=[-.043,-.181,-.117],who='man1')
