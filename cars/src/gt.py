# Front-engined 2+2 grand tourer built from a table of curves (S). Used by v10.py and tourer.py, run after kit.py.
# optional in S: NT, NE, TOPX, DOME, DENT, CRO (how far the crease stands in from the widest line), STW (steering wheel behind the cowl), SY (front seats), MIRROR
makecol('GT • '+NAME);globals().update(dict(PLATE=None,EXH=[],CALIP=None,COVERS=(),NT=10,NE=[3,3,5],TOPX=None,DOME=None,DENT=None,CRO=.014,STW=.48,SY=-.22,MIRROR=None,NST=76,EX=(),NA=18,NF=4,DBOT=.22,HOLE=None,SKIRT=[]));globals().update(S)
shut=M('Shut line',SHUT,.05,0);mesh_blk=M('Grille mesh','0b0b10',.03,0)
stop=M('Tail lamps','bc020a',0,6,glow=1);stopc=M('Tail lamp core','ff1a10',0,6,glow=1.6);stopd=M('Tail lens dark','8e040a',0,6,glow=.6)
head=M('Head lamps','fff0c8',0,7,glow=3);lens=M('Lamp lens','a6a49c',.5,7);   # r-cars: the reflector round each projector is lamp (k 7): it lights up with the lamps at night
ambr=M('Indicator','ff8a1e',0,7,glow=1.1)
plate=M('Plate','b9b3a4',.05,0);alloy=M('Alloy',WHEEL[1],.5,WHEEL[2] if len(WHEEL)>2 else 3);chrome=M('Chrome','a5a39f',1,2);grey=M('Reversing lens','a08e8c',.2,1)
hair=M('Driver • hair',HAIR,.03,0);skin_=M('Driver • skin',SKIN,0,0);coat=M('Driver • jacket',COAT,.05,8)
root=pivot(NAME.upper()+' • line and heading');body=pivot('GT • sprung chassis',root)
TF,TR=TRACK
for s in (-1,1):
 for a in (-1,1):
  mkwheel(WR,WW if a>0 else WW+.012,RR,WHEEL[0],s,44,rim=alloy,spoke=alloy,capm=alloy)
  done('GT • wheel',pivot('Hub • '+('front' if a>0 else 'rear'),root,(s*(TF if a>0 else TR),FA if a>0 else RA,WR)))
_W=spline(Wk);_t=lambda y:sat((RC[0]-y)/(RC[0]-Y0))
W=lambda y:_W(y)-RC[1]*(1-sqrt(max(0,1-_t(y)**2)))
INS=spline(INk);X0=lambda y:W(y)-INS(y);ZC=spline(ZCk);Z0=spline(Z0k);Z1=spline(Z1k);Z2=spline(Z2k);TK=spline(TKk)
CR=lambda y:lerp(Z0(y),Z1(y),CREASE)
hull=Hull(Y0,Y1,ZC,PWk,[(X0,Z0,spline(R0k)),(lambda y:W(y)-CRO,CR,CRR),(W,Z1,.05)]+SKIRT+[(lambda y:W(y)*TK(y),Z2,0)],[(RA,WR,AR),(FA,WR,AR-.004)],nt=NT,nf=NF,ne=NE,N=NST,na=NA,topx=TOPX,dome=DOME,dent=DENT,
 extra=[Y0+d for d in (.002,.006,.014,.027,.045)]+[Y1-d for d in (.002,.006,.014,.027,.045,.07)]+[CY0,CY1]+list(EX),wellx=.55)
def beltx(y):return X0(y)-.05
def belt(y):
 x=beltx(y);return x,hull.Zt(y,x)-.003
hull.build(rosso,lambda ya,yb,q,side,p:None if CY0<=ya and yb<=CY1 and abs(p[0])<beltx((ya+yb)/2)+.012 or HOLE and HOLE[1]-1e-4<=ya and yb<=HOLE[2]+1e-4 and q<HOLE[0] else rosso,floor=lambda y:blk,soft=True,lip='fold')
def q4(kind,a,b,c,d,m,na=8,nb=4,**k):
 # patch between four corners (a,b lower; d,c upper) laid on the body
 return hull.drape(kind,[[tuple(lerp(lerp(a[e],b[e],i/na),lerp(d[e],c[e],i/na),j/nb) for e in (0,1)) for i in range(na+1)] for j in range(nb+1)],m,**k)
def oval(kind,c,rx,rz,m,rot=0,k=1,n=28,rings=4,**kw):
 f=lambda t,r:(c[0]+rx*r*power(cos(t),k)*cos(rot)-rz*r*power(sin(t),k)*sin(rot),c[1]+rx*r*power(cos(t),k)*sin(rot)+rz*r*power(sin(t),k)*cos(rot))
 return hull.drape(kind,[[f(T*i/n,j/rings+1e-4) for i in range(n+1)] for j in range(rings+1)],m,**kw)
def seam(kind,pts,s=1,sub=8,**k):hull.line(kind,pts,.0035,shut,sd=s,sub=sub,**k)
def curve(p,n=5):
 # smooth run through a few points, for shut lines with round corners
 p=[V((*a,0)) for a in p];q=[p[0]*2-p[1]]+p+[p[-1]*2-p[-2]];o=[]
 for i in range(1,len(q)-2):
  for j in range(n):
   t=j/n;a,b,c,d=q[i-1:i+3];v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);o.append((v.x,v.y))
 return o+[(p[-1].x,p[-1].y)]
def lamp_(kind,x,z,rx,rz,**k):
 # round lamp that still looks like glass in daylight: ring, reflector, bright core
 oval(kind,(x,z),rx,rz,iron,out=.006,n=26,**k);oval(kind,(x,z),rx*.88,rz*.88,lens,out=.0085,n=24,**k);oval(kind,(x,z),rx*.60,rz*.60,head,out=.011,n=20,rings=2,**k)
for s in (-1,1):
 for y in DOOR:hull.line('top',[(s*(X0(y)-.003),y),(s*beltx(y),y)],.0035,shut,sub=3)
 seam('side',[(DOOR[0],DBOT),(DOOR[0],Z0(DOOR[0])-.03)],s);seam('side',[(DOOR[1],DBOT),(DOOR[1]-.02,.55),(DOOR[1]-.06,Z0(DOOR[1])-.02)],s);seam('side',[(DOOR[1],DBOT),(DOOR[0],DBOT)],s)
 if SILL:hull.rect('side',RA+AR+.02,FA-AR-.02,SILL[0],SILL[1],SILL[2],12,1,sd=s,out=.005)
 y,z=HANDLE;p=hull.side_pt(y,z,s,.010);ball(p,(.014,.085,.015),TRIM,12,6,k=.7);hull.rect('side',y-.07,y+.07,z-.028,z+.012,shut,3,1,sd=s,out=.002)
 if MIRROR:MIRROR(s);continue
 # mirror on one slim flat arm
 x,z=beltx(MIR),Z0(MIR);m=V((s*(x+.180),MIR-.02,z+.104))
 path3([(s*(x-.004),MIR+.050,z+.018),(s*(x+.050),MIR+.028,z+.040),(s*(x+.125),MIR-.004,z+.070)],[(.030,.0085),(.023,.0075),(.018,.0075)],blk,8)
 ball(m,(.094,.050,.055),rosso,16,10,k=.55);ball(m-Z*.034,(.078,.042,.026),blk,14,6,k=.55);ball(m-Y*.036,(.082,.012,.044),polish,12,6,k=.45)
DETAIL()
# r-cars: the plate's number, and clear covers over the lamp units (COVERS: (kind, centre, rx, rz, rot, k, n, front, red))
if PLATE:platetext(PLATE[0],PLATE[4] if len(PLATE)>4 else (lambda x,z:hull.end_pt(x,z,False,.017)),PLATE[1],PLATE[2],PLATE[3])
for kind,c,rx,rz,rot,kk,n,front,red in COVERS:oval(kind,c,rx,rz,tailcover if red else cover,rot=rot,k=kk,n=n,front=front,out=.019,rings=5)
done('GT • bodywork and lamps',body)
CREATED[-1].data.use_auto_smooth=True;CREATED[-1].data.auto_smooth_angle=rad(40)
# ---- glasshouse
RZ=spline(RZk);RX=spline(RXk)
cab=Cabin(CY0,CY1,RZ,RX,belt,spline(CRk),spline(BUk),rows=52,nu=12)
def band(a,b,u0,u1,m,n=16,lift=0):grid([[cab.arc(y,lerp(u0,u1,i/n))+Z*lift for i in range(n+1)] for y in cab.ylist(a,b)],m)
band(RE,HD,-1,1,ROOF,24);band(HD,CY1,-1,1,glass,24)
band(RB,RE,-UG,UG,glass,20)
for s in (-1,1):
 band(CY0,RE,s*UG,s,rosso,4);path3([cab.arc(y,s*UG)+Z*.002 for y in cab.ylist(RB,RE)],.007,blk,5)
band(CY0,RB,-UG,UG,blk,20)
for y,u in ((RE,UG),(RB,UG)):path3([cab.arc(y,lerp(-u,u,i/24))+Z*.002 for i in range(25)],.009,blk,6)
cab.frame(HD,.011,blk,.002);cab.frame(CY1,.016,blk)
def lo(y):return sat((BP-y)/(BP-QB))**KINK
for s in (-1,1):
 cab.side(CY0,QB,rosso,s);f=lambda y,t:cab.rail(y,s).lerp(V((s*belt(y)[0],y,belt(y)[1])),t)
 ys=cab.ylist(QB,BP);grid([[f(y,0),f(y,1-lo(y))] for y in ys],glass);grid([[f(y,1-lo(y)),f(y,1)] for y in ys],rosso)
 path3([f(y,1-lo(y))+X*s*.003 for y in ys],.007,WTRIM,6);cab.side(BP,CY1,glass,s)
 cab.railtube(CY0,RE,(.010,.012),rosso,s);cab.railtube(RE,HD,(.012,.017),ROOF,s);cab.railtube(HD,CY1,(.024,.019),rosso,s,off=(-.003,0,-.003))
 cab.railtube(QB,CY1-.04,.007,WTRIM,s,off=(.009,0,-.026),n=6);cab.belttube(BP-.12,CY1,.011,WTRIM,s)
 cab.post(PIL,.020,blk,s,lean=-.02)
 quad(cab.rail(CY1,s),f(CY1-.17,.5)+X*s*.004,f(CY1-.17,1)+X*s*.004,f(CY1,1),blk)
for s in (-1,1):tube((s*.02-.2,CY1+.03,hull.Zt(CY1+.03,.2)+.022),(s*.02+.26,CY1-.02,hull.Zt(CY1+.02,.2)+.032),.008,blk,6)
done('GT • roof and glass',body)
# ---- interior
bz=Z0(0);box((0,-.3,.27),(1.5,2.3,.14),blk);box((0,CY1-.16,bz-.17),(1.42,.36,.30),blk);box((0,CY1-.24-(STW-.28)/2,bz-.06),(1.38,STW-.28,.12),leather)
box((0,CY0+.16,bz-.16),(1.2,.36,.3),blk)
for s in (-1,1):
 seat(s*.37,SY,.40,HIDE,12,8,.98);ball((s*.33,-.98,.70),(.23,.09,.22),HIDE,12,8,k=.6)
 box((s*(beltx(0)-.06),-.1,bz-.26),(.07,1.6,.42),blk);box((s*(beltx(0)-.085),-.1,bz-.06),(.05,1.3,.06),HIDE)
box((0,-.1,.46),(.2,1.2,.18),HIDE);box((-.37,CY1-STW+.15,bz-.01),(.36,.15,.10),blk);tube((0,.18,.54),(0,.17,.68),.012,polish,6);ball((0,.17,.69),(.026,)*3,polish,8,5)
done('GT • interior',body)
steering(body,(-.37,CY1-STW,bz-.08),'GT • steering wheel',.17)
dx,dy,dz=-.37,SY-.03,RZ(-.2)-.30
ball((dx,dy-.02,dz+.06),(.078,.094,.115),skin_,14,10);ball((dx,dy-.04,dz+.085),(.088,.10,.105),hair,16,10)
ball((dx,dy-.03,dz-.29),(.225,.12,.24),coat,16,10,k=.8);tube((dx,dy-.03,dz-.12),(dx,dy-.02,dz),.052,skin_,8)
for s in (-1,1):path3([(dx+s*.205,dy,dz-.17),(dx+s*.24,dy+.17,dz-.31),(dx+s*.15,CY1-STW-.02,bz-.05)],[.056,.046,.034],coat,8)
done('GT • driver',body)
META=dict(title=TITLE,wheelR=WR,wheelbase=round(FA-RA,3),frontAxle=FA,rearAxle=RA,track=[TF,TR],size=[round(2*(W(RA)-(DENT(RA,.70) if DENT else 0)),2),round(Y1-Y0,2),round(RZ(-.1)+.03,2)],lamps=LAMPS,exhaust=EXH,optional=dict(driver='GT • driver'),seat=[-.033,round(CY1-STW-.331,3),round(bz-.897,3)],who=WHO)
