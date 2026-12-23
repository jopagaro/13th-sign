# Charlie's car: compact German sports coupe of the early 2000s in strong blue, flared arches, two grilles, slim slanted lamps. 4.46 x 1.80 x 1.36 m. An own design, no badges.
NAME='coupe';rosso=M('Strong blue','0b3fe6',.32,4);trim=M('Satin black trim','14151b',.12,0);ring_=M('Lamp ring','c4c6cc',1,2);gap=M('Duct','08080c',.02,0);back=M('Lamp bowl','5e5b54',.4,7)
def flare(y,z):
 # wheel arches: the side swells out round each opening and ends in a crisp folded lip
 o=0
 for c,a in ((1.46,.036),(-1.27,.042)):
  d=sqrt((y-c)**2+(z-.335)**2);o=max(o,a*(1-step(.378,.470,d)))
 return -o
def power_dome(y,u):return .018*step(.74,.88,y)*(1-step(1.72,2.03,y))*(1-sat((u-.31)/.045))
def corner(front):
 # 'end' details run round the corner of the car: up to xc the first number is the half width, past it the way round a bend of radius r
 xc,yc,r=(.50,1.86,.30) if front else (.62,-1.99,.235)
 def f(u,z,out):
  s=-1 if u<0 else 1;u=abs(u)
  if u<=xc:return None
  a=(u-xc)/r;dx,dy=sin(a),cos(a)*(1 if front else -1);lo,hi=0,.7
  for i in range(22):
   m=(lo+hi)/2
   if Y0<=yc+dy*m<=Y1 and hull.inside(yc+dy*m,xc+dx*m,z):lo=m
   else:hi=m
  return V((s*(xc+dx*(lo+out)),yc+dy*(lo+out),z))
 return f
def detail():
 bend={True:corner(True),False:corner(False)};plain=hull.end_pt
 hull.end_pt=lambda x,z,front=True,out=.004:bend[front](x,z,out) or plain(x,z,front,out)
 loop=lambda p,r,m,**k:hull.line('end',p+p[:1],r,m,**k)
 # ---- nose: one wide low mouth, a small duct each side, plate above
 q4('end',(-.380,.214),(.380,.214),(.462,.362),(-.462,.362),mesh_blk,16,4,out=.004)
 for z in (.250,.287,.324):hull.line('end',[(-.39-(z-.214)*.4,z),(.39+(z-.214)*.4,z)],.0035,iron,out=.007,sub=12)
 hull.rect('end',-.155,.155,.385,.465,plate,4,2,out=.008)
 hull.line('end',[(-.93,.200),(-.4,.194),(.4,.194),(.93,.200)],.009,trim,out=.004,sub=10)
 hull.line('end',[(-.24,.511),(.24,.511)],.003,shut,out=.001,sub=10)
 for s in (-1,1):
  q4('end',(s*.530,.228),(s*.775,.246),(s*.728,.352),(s*.515,.350),gap,9,3,out=.004)
  # two upright openings side by side, each in a thin bright frame
  G=[(s*.018,.521),(s*.122,.524),(s*.160,.632),(s*.018,.638)]
  q4('end',*G,mesh_blk,5,5,out=.004);loop(G,.0045,chrome,out=.005,sub=5)
  for k in (.27,.50,.73):hull.line('end',[(s*.021,lerp(.521,.638,k)),(s*lerp(.119,.157,k),lerp(.524,.632,k))],.003,iron,out=.006,n=4,sub=3)
  # one slim slanted lamp: bowl, two projectors, amber sliver outside, clear cover, brow
  L=[(s*.246,.527),(s*.800,.562),(s*.856,.652),(s*.232,.612)]
  q4('end',*L,trim,20,4,out=.003);q4('end',(s*.255,.534),(s*.790,.568),(s*.838,.645),(s*.243,.606),back,20,4,out=.005)
  for x,z,r in ((.360,.5735,.0345),(.545,.5875,.0345)):
   oval('end',(s*x,z),r*1.12,r*1.12,ring_,out=.008,n=26,rings=2);oval('end',(s*x,z),r,r,trim,out=.010,n=24,rings=2);oval('end',(s*x,z),r*.74,r*.74,head,out=.012,n=20,rings=2)
  q4('end',(s*.770,.570),(s*.790,.572),(s*.838,.642),(s*.812,.640),ambr,2,4,out=.009)
  hull.line('end',[(s*.222,.6140),(s*.862,.655)],(.0085),rosso,out=.007,sub=22,n=6);hull.line('end',[(s*.224,.6230),(s*.864,.664)],.003,shut,out=.001,sub=22)
  # shut lines: bonnet, bumper
  seam('top',curve([(s*.660,.82),(s*.657,1.32),(s*.632,1.70),(s*.545,1.935),(s*.35,2.035),(0,2.058)]),sub=2)
  seam('end',[(s*.812,.560),(s*.965,.512)]);seam('side',[(1.86,.511),(1.824,.505)],s)
  # gills behind the front wheel: a sunk panel with three blades
  q4('side',(.830,.600),(.955,.588),(.985,.712),(.860,.712),gap,6,4,sd=s,out=.003)
  for k in range(3):
   y=.868+.036*k;hull.line('side',[(y-.006,.600),(y+.022,.709)],(.0075),rosso,sd=s,out=.004,n=6,sub=4)
  hull.rect('side',1.885,1.960,.440,.457,ambr,3,1,sd=s,out=.004)
  # ---- tail lamps: a slim bar that drops at the corner and wraps round to the wing, with a narrow clear band
  q4('end',(s*.346,.764),(s*.975,.764),(s*.960,.846),(s*.352,.846),trim,24,4,front=False,out=.003);q4('end',(s*.704,.702),(s*.985,.705),(s*.975,.766),(s*.698,.766),trim,14,3,front=False,out=.003)
  q4('end',(s*.354,.798),(s*.962,.798),(s*.952,.838),(s*.358,.838),stop,24,2,front=False,out=.007)
  q4('end',(s*.354,.772),(s*.968,.772),(s*.964,.790),(s*.354,.790),grey,24,1,front=False,out=.007)
  q4('end',(s*.712,.710),(s*.977,.713),(s*.968,.765),(s*.706,.765),stop,14,3,front=False,out=.007)
  q4('end',(s*.728,.721),(s*.815,.722),(s*.813,.754),(s*.725,.754),stopc,5,2,front=False,out=.010)
  hull.rect('side',-2.03,-1.955,.440,.457,stop,3,1,sd=s,out=.004);hull.rect('end',s*.44,s*.62,.408,.425,stopd,6,1,front=False,out=.004)
  for x in (.365,.450):
   tube((s*x,Y0+.14,.287),(s*x,Y0-.030,.287),.035,polish,18);tube((s*x,Y0-.028,.287),(s*x,Y0-.032,.287),.029,'050508',16)
  seam('end',[(0,.549),(s*.35,.546),(s*.62,.522),(s*.97,.512)],front=False,out=.003);seam('side',[(-2.00,.512),(-1.636,.505)],s)
  seam('top',[(s*.655,-1.60),(s*.648,-2.04)]);seam('end',[(s*.334,.900),(s*.334,.560)],front=False)
 # recess for the plate, sunk into the boot lid
 j,ya,yb=HOLE;E=[[V((d*p[0],y,p[1])) for d,i in [(-1,i) for i in range(j,0,-1)]+[(1,i) for i in range(j+1)] for p in [hull.half(y)[i]]] for y in (ya,yb)]
 F=[[V((p.x*.965,p.y+.030,p.z+o)) for p in r] for r,o in zip(E,(.014,-.020))]
 grid([E[0],F[0]],rosso);grid(F,rosso);grid([F[1],E[1]],trim)
 for i in (0,-1):quad(E[0][i],F[0][i],F[1][i],E[1][i],rosso)
 zm=(F[0][j].z+F[1][j].z)/2;box((0,ya+.030,zm),(.31,.012,.105),plate)
 hull.line('end',[(-.285,E[1][j].z+.006),(.285,E[1][j].z+.006)],.0065,rosso,front=False,out=.004,sub=10)
 q4('end',(-.53,.247),(.53,.247),(.495,.330),(-.495,.330),gap,14,3,front=False,out=.004)
 for x in (-.19,-.065,.065,.19):box((x,Y0+.014,.272),(.010,.06,.052),trim)
 # small lip on the boot
 xs=[-.650+1.30*i/24 for i in range(25)];ry=lambda x:Y0+.085+.05*abs(x/.65)**4;top=lambda y,x:hull.Zt(y,abs(x))
 grid([[V((x,ry(x)+d,top(ry(x)+max(d,0),x)+h*(1-abs(x/.65)**8))) for x in xs] for d,h in ((.100,.001),(.045,.008),(.0,.023),(-.006,.021),(-.004,.010),(.012,-.002))],rosso)
 # r-cars: clear covers over the slim lamps and the tail bars (laid with the corner-bent end_pt), and the plate's number
 for s in (-1,1):
  oval('end',(s*.53,.590),.265,.030,cover,rot=s*.063,k=.6,n=34,out=.016,rings=5);oval('end',(s*.66,.818),.29,.016,tailcover,k=.4,n=34,front=False,out=.016,rings=5)
 platetext('5CPE309',lambda x,z:V((x,ya+.0225,z)),0,zm,.052)
 hull.end_pt=plain
_w=lambda y:.016*step(-1.05,-.92,y)*(1-step(1.10,1.23,y))
S=dict(TITLE='Blue compact sports coupe',SHUT='0a1a3c',HAIR='8a6a3c',SKIN='a87a62',COAT='3a1a20',WHEEL=('pair5','3d3f45',0),WR=.335,RR=.252,WW=.116,TRACK=(.772,.768),FA=1.46,RA=-1.27,AR=.359,Y0=-2.24,Y1=2.22,
 RC=(-2.05,.105),Wk=[(-2.24,.850),(-1.9,.862),(-1.27,.866),(-.4,.860),(.6,.860),(1.46,.866),(1.82,.846),(2.00,.802),(2.09,.752),(2.15,.692),(2.19,.620),(2.21,.540),(2.22,.42)],
 INk=[(-2.24,.070),(-1.27,.092),(-.4,.080),(.7,.080),(1.46,.095),(2.0,.085),(2.22,.06)],
 ZCk=[(-2.24,.50),(-2.232,.528),(-2.207,.545),(-2.200,.600),(-2.187,.765),(-2.172,.870),(-2.14,.925),(-2.06,.950),(-1.5,.958),(.66,.928),(1.3,.868),(1.75,.790),(1.96,.738),(2.06,.697),(2.10,.655),(2.155,.520),(2.165,.506),(2.205,.488),(2.22,.44)],
 Z0k=[(-2.24,.455),(-2.232,.485),(-2.207,.503),(-2.200,.556),(-2.187,.722),(-2.172,.826),(-2.14,.880),(-2.06,.905),(-1.27,.915),(-.4,.892),(.66,.868),(1.46,.814),(1.78,.752),(1.96,.700),(2.06,.656),(2.10,.612),(2.155,.485),(2.165,.471),(2.205,.452),(2.22,.405)],
 Z1k=[(-2.24,.40),(-1.27,.55),(.5,.52),(1.46,.52),(2.22,.345)],Z2k=[(-2.24,.245),(-2.1,.222),(-1.66,.185),(1.85,.18),(2.22,.195)],TKk=[(-2.24,.955),(0,.965),(2.0,.965),(2.22,.95)],
 PWk=[(-2.24,3.2),(.7,2.6),(1.5,2.8),(2.22,3)],R0k=[(-2.24,.028),(-1.27,.040),(0,.030),(1.46,.042),(2.22,.030)],CREASE=.24,CRR=.004,CRO=.011,CY0=-1.58,CY1=.66,
 SKIRT=[(lambda y:lerp(W(y),W(y)*TK(y),.45),lambda y:.300,.004),(lambda y:lerp(W(y),W(y)*TK(y),.5)-_w(y),lambda y:.288,.002)],DBOT=.312,SILL=None,HOLE=(7,-2.200,-2.187),
 NT=12,TOPX=[0,.14,.26,.31,.325,.34,.355,.395,.60,.76,.90,1],DOME=power_dome,DENT=flare,NE=[2,4,3,1,1],NF=3,NA=14,NST=34,EX=[c+e*d for c in (1.46,-1.27) for e in (-1,1) for d in (.380,.408,.438,.470)]+[-2.207,-2.200,-2.187,-2.180,-2.172,-2.158,-2.14,-2.10,-2.06,1.96,2.02,2.06,2.08,2.10,2.12,2.14,2.155,2.165,2.178,2.19,2.20,2.205,2.21,2.215],
 RZk=[(-1.58,.948),(-1.48,.985),(-1.22,1.152),(-.98,1.270),(-.77,1.310),(-.42,1.324),(-.09,1.308),(.04,1.276),(.33,1.108),(.66,.906)],RXk=[(-1.58,.655),(-1.22,.600),(-.98,.570),(-.36,.566),(.04,.584),(.34,.638),(.66,.700)],
 CRk=[(-1.58,.022),(-.55,.026),(.04,.030),(.66,.036)],BUk=[(-1.58,.06),(-.96,.02),(-.35,0),(.04,-.03),(.66,-.11)],
 RE=-.98,RB=-1.49,HD=.04,QB=-1.17,BP=-.96,PIL=-.60,UG=.88,KINK=1.15,DOOR=(.58,-.70),HANDLE=(-.54,.772),MIR=.42,TRIM=rosso,WTRIM=trim,ROOF=rosso,HIDE=M('Hide • black','2a2a31',.06,8),
 STW=.55,SY=-.18,WHO='man1',DETAIL=lambda:detail(),
 LAMPS=dict(head=[[s*.51,2.12,.578] for s in (-1,1)],tail=[[s*.62,-2.19,.78] for s in (-1,1)]),CALIP='b01a1a',EXH=[[s*x,-2.272,.287] for s in (-1,1) for x in (.365,.45)])
exec(compile(open('gt.py').read(),'gt.py','exec'))
