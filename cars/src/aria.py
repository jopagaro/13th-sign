# Aria's car: red mid-engined V8 berlinetta, mid 1990s. 4.25 m long, 1.90 wide, 1.17 high, wheelbase 2.45.
makecol('Aria • berlinetta')
NAME='aria'
rosso=M('Rosso • berlinetta','c3131b',.30,4)
rossod=M('Rosso • shut line','4a0a10',.05,0)
mesh_blk=M('Grille mesh','0b0b10',.03,0)
stop=M('Tail lamps','ff1c0e',0,6,glow=1)
stopc=M('Tail lamp core','ff3a22',0,6,glow=1.6)
head=M('Head lamps','fff0c8',0,7,glow=3)
lens=M('Lamp lens','d9d2c0',.5,2)
ambr=M('Indicator','ff8a1e',0,7,glow=1.1)
alloy=M('Alloy • silver','6e6a62',.5,3)
hair=M('Driver • hair','17100f',.03,0);skin_=M('Driver • skin','7d5546',0,0);coat=M('Driver • jacket','14131b',.05,8)
tan=M('Hide • crema','b08a62',.04,8)
plate=M('Plate','e9e2cf',.05,0)
calip=M('Caliper','8d1016',.2,1)
root=pivot('ARIA • line and heading');body=pivot('Berlinetta • sprung chassis',root)
FA,RA,WR=1.14,-1.31,.326
TF,TR=.762,.802
for s in [-1,1]:
 for a in [-1,1]:
  mkwheel(WR,.112 if a>0 else .134,.236,'star5',s,44,rim=alloy,spoke=alloy)
  hub=pivot('Hub • '+('front' if a>0 else 'rear'),root,(s*(TF if a>0 else TR),FA if a>0 else RA,WR))
  done('Star • five spoke',hub)
Y0,YS,Y1=-2.125,-2.085,2.125
_W=spline([(-2.0,.905),(-1.95,.918),(-1.6,.945),(-1.31,.95),(-.9,.938),(-.3,.915),(.5,.905),(1.14,.915),(1.6,.893),(1.9,.83),(2.04,.72),(2.1,.61),(2.125,.50)])
W=lambda y:_W(y) if y>-2.0 else .785+.12*sqrt(max(0,1-((-2.0-y)/.125)**2))
INS=spline([(-2.125,.10),(-1.31,.10),(-.86,.075),(.8,.075),(1.14,.10),(2.125,.09)])
X0=lambda y:W(y)-INS(y)
ZC=spline([(-2.125,.545),(YS-.0012,.56),(YS,.805),(-2.03,.812),(-1.9,.808),(-1.31,.845),(-.86,.875),(0,.82),(.80,.775),(1.14,.67),(1.6,.585),(1.95,.505),(2.06,.458),(2.125,.42)])
Z0=spline([(-2.125,.535),(YS-.0012,.55),(YS,.79),(-1.9,.82),(-1.31,.878),(-.86,.878),(0,.823),(.80,.78),(1.14,.735),(1.6,.64),(1.95,.535),(2.06,.475),(2.125,.435)])
Z1=spline([(-2.125,.47),(-1.31,.50),(0,.47),(1.14,.45),(1.9,.40),(2.125,.36)])
TK=spline([(-2.125,.93),(-1.8,.955),(1.7,.955),(2.125,.90)])
Z2=spline([(-2.125,.27),(-1.8,.20),(-1.4,.17),(1.5,.17),(1.95,.175),(2.125,.19)])
PW=spline([(-2.125,2),(.8,2),(1.14,2.7),(2.125,2.4)])
R0=spline([(-2.125,.05),(-1.31,.075),(-.86,.045),(.8,.045),(1.14,.075),(2.125,.05)])
MOUTH=-.80
def dent(y,z):
 if y<MOUTH-.0005 or y>.05:return 0
 return .085*sat((.05-y)/(.05-MOUTH))**1.7*step(.30,.47,z)*step(.76,.62,z)
hull=Hull(Y0,Y1,ZC,PW,[(X0,Z0,R0),(W,Z1,.03),(lambda y:W(y)*TK(y),Z2,0)],[(RA,WR,.378),(FA,WR,.366)],nt=9,nf=4,ne=[8,5],N=72,na=18,extra=[-2.1235,-2.119,-2.11,-2.098,2.118,2.108,2.09,YS-.0012,YS,MOUTH,MOUTH-.003,-.86,.80],dent=dent)
CY0,CY1=-.86,.80
def beltx(y):return X0(y)-.06
def belt(y):
 x=beltx(y);return x,hull.Zt(y,x)-.003
def paintfn(ya,yb,q,side,p):
 ym=(ya+yb)/2
 if CY0<=ya and yb<=CY1 and abs(p[0])<beltx(ym)+.012:return None
 if abs(ym-(YS-.0006))<.001 and q<hull.nt+2:return mesh_blk
 if abs(ym-(MOUTH-.0015))<.002 and q>=hull.nt+2:return mesh_blk
 if q>=hull.nt+2 and MOUTH<=ya and yb<MOUTH+.36 and .435<p[2]<.665 and abs(p[0])<hull_flat(ym)-.03:return mesh_blk if yb<MOUTH+.27 else rossod
 return rosso
def hull_flat(y):
 k=hull.dent;hull.dent=None;v=hull.X(y,.54);hull.dent=k;return v
hull.build(rosso,paintfn,floor=lambda y:rosso if y>1.6 else blk,caps=[rosso,rosso])
# ---- nose -------------------------------------------------------------
def smile(i,j,n=14):
 x=-.43+.86*i/n;u=x/.43
 lo=.212+.035*u*u;hi=.325+.012*u*u
 return (x,lerp(lo,hi,j/3))
hull.drape('end',[[smile(i,j) for i in range(15)] for j in range(4)],mesh_blk,out=.005)
for i in (-1,0,1):hull.line('end',[(i*.2-.0,.225),(i*.2,.32)],.004,blk,out=.007,n=4,sub=2)
for s in (-1,1):
 hull.rect('end',s*.47,s*.60,.262,.335,lens,4,2,out=.006)
 hull.rect('end',s*.485,s*.59,.272,.326,head,3,1,out=.008)
 hull.rect('end',s*.605,s*.70,.268,.335,ambr,4,2,out=.006)
 # pop-up lamp covers and the bonnet shut lines
 hull.line('top',[(s*.43,1.60),(s*.43,1.865),(s*.73,1.79),(s*.75,1.60),(s*.43,1.60)],.0035,rossod,sub=5)
 hull.line('top',[(s*.36,.86),(s*.37,1.5),(s*.34,1.93)],.0035,rossod,sub=8)
hull.line('top',[(-.34,1.93),(0,1.975),(.34,1.93)],.0035,rossod,sub=8)
ball((0,1.93,.168),(.70,.21,.022),blk,28,6,k=.5)
box((0,2.136,.265),(.30,.006,.085),plate)
# ---- flanks -----------------------------------------------------------
for s in (-1,1):
 for y,z0,z1 in [(.615,.2,.775),(-.405,.2,.84)]:
  hull.line('side',[(y,z0),(y,z1)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(-.405,.2),(.615,.2)],.004,rossod,sd=s,sub=10)
 # strakes across the intake scallop
 for zk in (.485,.548,.611):
  ys=[MOUTH+.001+i*(.46/8) for i in range(9)]
  hull.dent=None;outer=[hull.X(y,zk) for y in ys];hull.dent=dent
  inner=[hull.X(y,zk) for y in ys]
  for dz in (-.011,.011):
   grid([[(s*(inner[i]-.004),y,zk+dz),(s*(outer[i]-.006),y,zk+dz*.6)] for i,y in enumerate(ys)],rosso,smooth=False)
  grid([[(s*(outer[i]-.006),y,zk-.0068),(s*(outer[i]-.006),y,zk+.0068)] for i,y in enumerate(ys)],rosso,smooth=False)
 # mirrors
 tube((s*.86,.50,.85),(s*.985,.47,.905),.017,rosso,8)
 ball((s*1.0,.455,.925),(.085,.055,.062),rosso,14,8,k=.62)
 ball((s*1.0,.418,.925),(.073,.012,.05),polish,12,6,k=.6)
 hull.rect('side',1.565,1.645,.475,.505,ambr,2,1,sd=s,out=.005)
 box((s*(TF-.05),FA-.13,WR),(.05,.075,.15),calip);box((s*(TR-.05),RA+.13,WR),(.05,.075,.15),calip)
 # sill blade
 hull.rect('side',-.90,.75,.172,.215,blk,10,1,sd=s,out=.004)
# ---- tail -------------------------------------------------------------
yp=YS-.004
for s in (-1,1):
 for x in (.385,.59):
  ring((s*x,yp,.68),Y,.078,.008,iron,22,5)
  ball((s*x,yp+.004,.68),(.076,.026,.076),stop,24,8)
  ring((s*x,yp-.0215,.68),Y,.043,.004,rossod,20,5)
  ball((s*x,yp-.012,.68),(.034,.018,.034),stopc,14,6)
for i in range(7):box((0,yp+.001,.585+i*.031),(1.5,.004,.004),'15151c')
lipx=[-.80+1.6*i/24 for i in range(25)]
def lipy(x,k):return YS-.034*k+.06*abs(x/.80)**3.2
grid([[V((x,lipy(x,-2.2),hull.Zt(lipy(x,-2.2),min(abs(x),.77))+.001)) for x in lipx],[V((x,lipy(x,.4),.824-.018*abs(x/.8)**4)) for x in lipx],[V((x,lipy(x,1),.834-.026*abs(x/.8)**4)) for x in lipx]],rosso)
grid([[V((x,lipy(x,1),.834-.026*abs(x/.8)**4)) for x in lipx],[V((x,lipy(x,1.02),.815-.02*abs(x/.8)**4)) for x in lipx],[V((x,YS+.002+.05*abs(x/.8)**3.2,.775)) for x in lipx]],blk)
hull.rect('end',-.27,.27,.335,.46,mesh_blk,4,2,front=False,out=.004)
box((0,Y0-.008,.398),(.50,.006,.105),plate)
textmesh('ARIES',(0,Y0-.012,.398),.078,'1a1d2b',rot=(pi/2,0,0))
hull.rect('end',-.70,.70,.27,.325,mesh_blk,10,1,front=False,out=.005)
for s in (-1,1):
 for x in (.40,.50):
  tube((s*x,Y0+.06,.262),(s*x,Y0-.03,.262),.04,polish,16)
  tube((s*x,Y0-.028,.262),(s*x,Y0-.032,.262),.033,'050508',14)
 for x in (.12,.26):box((s*x,Y0+.09,.225),(.012,.2,.075),blk)
 hull.rect('side',-1.97,-1.88,.465,.495,stop,3,1,sd=s,out=.005)
 hull.line('side',[(-1.98,.548),(-1.66,.548)],.004,rossod,sd=s,sub=10)
 hull.line('side',[(1.50,.415),(1.95,.40)],.004,rossod,sd=s,sub=10)
# engine cover between the buttresses
hull.rect('top',-.50,.50,-1.86,-.98,mesh_blk,10,12,out=.012)
for i in range(11):
 y=-1.82+i*.08;hull.rect('top',-.50,.50,y-.021,y+.021,rosso,10,2,out=.030)
hull.rect('top',-.085,.085,-1.88,-.96,rosso,2,12,out=.040)
done('Berlinetta • bodywork and lamps',body)
bpy.context.view_layer.objects.active=CREATED[-1];CREATED[-1].data.use_auto_smooth=True;CREATED[-1].data.auto_smooth_angle=rad(38)
# ---- glasshouse ---------------------------------------------------------
RZ=spline([(-1.95,.806),(-1.5,.918),(-1.1,1.03),(-.80,1.105),(-.45,1.165),(-.12,1.148),(.34,.975),(.80,.772)])
RX=spline([(-1.95,.81),(-1.31,.76),(-.80,.60),(-.45,.555),(-.12,.565),(.34,.635),(.80,.715)])
cab=Cabin(-1.95,.80,RZ,RX,belt,spline([(-.8,.03),(-.12,.038),(.8,-.012)]),spline([(-.8,0),(-.3,0),(-.12,-.03),(.8,-.10)]),rows=46,nu=10)
RE=-.80;HD=-.12
cab.span(RE,HD,rosso);cab.span(HD,.80,glass)
cab.frame(HD,.016,blk);cab.frame(HD,.011,rosso,.011);cab.frame(.80,.02,blk);cab.frame(RE,.016,rosso)
QB,BP=-1.0,-.40
def lo(y):return sat((BP-y)/(BP-QB))**1.3
for s in (-1,1):
 cab.side(-1.95,QB,rosso,s)
 ys=cab.ylist(QB,BP)
 grid([[cab.rail(y,s),cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))] for y in ys],glass)
 grid([[cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y)),V((s*belt(y)[0],y,belt(y)[1]))] for y in ys],rosso)
 path3([cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),1-lo(y))+X*s*.002 for y in ys],.008,blk,5)
 cab.side(BP,.80,glass,s)
 ys=cab.ylist(-1.95,RE)
 grid([[cab.rail(y,s)+(X*s*(-.06*t)+Z*(.013*sin(pi*t)-.004*t)) for t in (0,.12,.3,.5,.7,.88,1)] for y in ys],rosso)
 cab.railtube(RE,HD,(.012,.016),rosso,s);cab.railtube(HD,.80,(.026,.018),rosso,s,off=(-.004,0,-.004))
 cab.railtube(QB,.78,.009,blk,s,off=(.008,0,-.024),n=5)
 cab.belttube(QB,.80,.013,blk,s)
 cab.post(BP,.024,blk,s,lean=-.03)
 # mirror sail
 quad(cab.rail(.80,s),cab.rail(.62,s).lerp(V((s*belt(.62)[0],.62,belt(.62)[1])),.55)+X*s*.003,V((s*belt(.62)[0]+s*.003,.62,belt(.62)[1])),V((s*belt(.80)[0],.80,belt(.80)[1])),blk)
 # buttress inner face
 ys=cab.ylist(-1.95,RE)
 grid([[cab.rail(y,s)-X*s*.06-Z*.004,V((s*(RX(y)-.055),y,hull.Zt(y,RX(y)-.055)-.01))] for y in ys],rosso)
n=cab.nu;xi=RX(RE)-.055
grid([[V((xi*(i-n)/n,RE+.004,RZ(RE)+cab.crown(RE)*(1-((i-n)/n)**2)-.012)) for i in range(2*n+1)],[V((xi*(i-n)/n,RE-.07,hull.Zt(RE-.07,xi*(i-n)/n)-.005)) for i in range(2*n+1)]],glass)
path3([V((xi*(i-n)/n,RE-.07,hull.Zt(RE-.07,xi*(i-n)/n)+.004)) for i in range(2*n+1)],.012,blk,5)
for s in (-1,1):
 tube((s*.02,.83,.80),(s*.02+.40,.80,.795),.008,blk,6);tube((s*.02+.2,.85,.79),(s*.02+.2,.80,.80),.006,blk,5)
done('Berlinetta • roof, glass and buttresses',body)
# ---- interior -----------------------------------------------------------
box((0,-.05,.25),(1.50,1.72,.14),blk);box((0,.66,.60),(1.44,.34,.36),blk);box((0,-.80,.60),(1.44,.10,.56),blk)
box((0,.50,.70),(1.40,.20,.10),leather)
for s in (-1,1):
 seat(s*.37,-.17,.34,tan,12,8,.85)
 box((s*.73,-.05,.52),(.07,1.60,.42),blk);box((s*.70,-.02,.70),(.05,1.0,.06),tan)
box((0,-.02,.42),(.20,.95,.16),leather)
tube((0,.20,.48),(0,.19,.62),.012,polish,6);ball((0,.19,.63),(.026,.026,.026),polish,8,5)
box((-.37,.52,.79),(.34,.14,.09),blk)
done('Berlinetta • interior',body)
steering(body,(-.37,.36,.72),'Berlinetta • steering wheel',.165)
# ---- raised lamp pods (optional part: hide for the daytime, lamps-down look) ----
for s in (-1,1):
 c=V((s*.585,1.735,hull.Zt(1.735,.585)+.018));q=R(z=-s*.10)
 ball(c,(.142,.118,.066),rosso,28,12,q,.36)
 f=lambda x,z,o=.0:c+q@V((x,.1185+o,z))
 quad(f(-.122,-.02),f(.122,-.02),f(.122,.05),f(-.122,.05),blk)
 for a in (-.058,.058):quad(f(a-.048,-.01,.004),f(a+.048,-.01,.004),f(a+.048,.043,.004),f(a-.048,.043,.004),head)
 path3([f(x,z,.003) for x,z in ((-.126,-.02),(-.122,.05),(0,.053),(.122,.05),(.126,-.02))],.005,rosso,6)
done('Berlinetta • raised lamp pods',body)
# ---- driver (optional part: a dark figure seen through the glass) ----
dx,dy=-.37,-.20
ball((dx,dy-.02,.955),(.076,.092,.112),skin_,14,10);ball((dx,dy-.045,.975),(.092,.10,.118),hair,16,10)
ball((dx,dy-.125,.845),(.078,.045,.16),hair,12,8)
ball((dx,dy-.03,.63),(.205,.115,.215),coat,16,10,k=.8);tube((dx,dy-.03,.78),(dx,dy-.02,.90),.045,skin_,8)
for s in (-1,1):path3([(dx+s*.19,dy,.74),(dx+s*.225,dy+.16,.60),(dx+s*.15,dy+.46,.72)],[.052,.044,.032],coat,8)
done('Berlinetta • driver',body)
META=dict(title="Aria's berlinetta",wheelR=WR,wheelbase=FA-RA,frontAxle=FA,rearAxle=RA,track=[TF,TR],size=[1.90,4.25,1.17],
 lamps=dict(tail=[[s*x,Y0,.68] for s in (-1,1) for x in (.385,.59)],head=[[s*.58,1.86,.60] for s in (-1,1)]),
 exhaust=[[s*x,Y0-.03,.262] for s in (-1,1) for x in (.40,.50)],optional=dict(pods='Berlinetta • raised lamp pods',driver='Berlinetta • driver'),seat=[-.033,.029,-.097],who='aria')
