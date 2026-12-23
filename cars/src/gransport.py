# Bianca's car: dark blue Italian 2+2 grand tourer of 2004. A big upright oval mouth with fine vertical bars low in a short nose, two
# creases on the bonnet running into it, large swept lamps pointed at the back, a vent in each front wing, a tall glasshouse with a
# long roof, a notchback boot and boomerang-shaped tail lamps, two big oval pipes. 4.52 x 1.82 x 1.31 m, wheelbase 2.44. Own design.
NAME='gransport';rosso=M('Blu Nettuno','0a1636',.36,4)
chr_=M('Chrome trim','a5a39f',1,2);trim=M('Satin black','121318',.10,0);gap=M('Duct','08080c',.02,0);bowl=M('Lamp bowl','6e6a60',.5,7)   # r-cars: a reflector that lights with the lamps
def creases(y,u):
 k=step(.75,.95,y)*(1-step(1.90,2.12,y))
 return k*(.012*ga((u-.36)/.05)-.004*ga(u/.20))
def detail():
 # ---- the oval mouth, set forward, with fine upright bars and a chrome rim
 G=[(.36*cos(T*i/40),.405+.125*sin(T*i/40)) for i in range(41)]
 hull.drape('end',[[(x*1.08,lerp(.405,z,1.10)) for x,z in G],[(x,z) for x,z in G]],chr_,out=.006)
 hull.drape('end',[[(x,z) for x,z in G],[(x*.03,lerp(.405,z,.03)) for x,z in G]],mesh_blk,out=.010)
 for i in range(-11,12):
  x=i*.029;h=.125*sqrt(max(0,1-(x/.36)**2))-.006
  if h>.01:hull.line('end',[(x,.405-h),(x,.405+h)],.0028,chr_,out=.013,n=4,sub=3)
 hull.line('end',[(-.20,.405),(.20,.405)],.0055,chr_,out=.015,sub=8)
 for s in (-1,1):
  # small intakes low in the corners and a thin splitter
  q4('end',(s*.50,.215),(s*.76,.230),(s*.72,.305),(s*.52,.300),gap,6,2,out=.004);oval('end',(s*.62,.262),.038,.026,lens,out=.008)
  # big swept lamps: round inner end with two projectors, drawn out to a point up and back over the wheel
  c=(s*.60,.555);oval('end',c,.190,.090,trim,rot=s*.36,out=.004,n=36,k=.80);oval('end',c,.178,.080,bowl,rot=s*.36,out=.007,n=36,k=.80)
  lamp_('end',s*.505,.520,.055,.052);lamp_('end',s*.625,.560,.050,.048)
  oval('end',(s*.735,.610),.040,.020,ambr,rot=s*.36,out=.011,n=14,rings=2)
  hull.rect('side',1.80,1.88,.47,.49,ambr,3,1,sd=s,out=.005)
  seam('top',curve([(s*.58,.80),(s*.57,1.35),(s*.53,1.85),(s*.42,2.08),(s*.20,2.17),(0,2.18)]),sub=2)
  # the wing vent: three small slots in a chrome frame behind the front wheel
  F=[(.80,.600),(.98,.604),(.98,.660),(.80,.656)];q4('side',*F,gap,6,2,sd=s,out=.004);hull.line('side',F+F[:1],.0045,chr_,sd=s,out=.006,sub=4)
  for y in (.845,.890,.935):hull.line('side',[(y,.603),(y,.657)],.005,rosso,sd=s,out=.006,sub=3)
  # ---- boomerang tail lamps: a bar along the boot edge that turns down the corner
  B=[(s*.28,.860),(s*.70,.858),(s*.80,.835),(s*.83,.700),(s*.81,.610),(s*.71,.610),(s*.705,.770),(s*.66,.792),(s*.28,.795)]
  hull.drape('end',[[(lerp(s*.62,x,1.06),lerp(.75,z,1.08)) for x,z in B+B[:1]],[(x,z) for x,z in B+B[:1]]],trim,front=False,out=.004)
  q4('end',(s*.29,.802),(s*.67,.799),(s*.79,.828),(s*.29,.852),stop,12,3,front=False,out=.007)
  q4('end',(s*.715,.620),(s*.805,.620),(s*.822,.700),(s*.712,.772),stop,4,6,front=False,out=.007)
  oval('end',(s*.765,.690),.026,.052,stopc,front=False,out=.010,n=14,rings=2);oval('end',(s*.62,.826),.040,.016,stopc,front=False,out=.010,n=14,rings=2)
  q4('end',(s*.40,.792),(s*.52,.792),(s*.52,.822),(s*.40,.822),grey,3,1,front=False,out=.010)
  hull.rect('side',-2.10,-2.02,.50,.518,stop,3,1,sd=s,out=.005)
  # one big oval pipe a side
  oval('end',(s*.50,.295),.105,.058,mesh_blk,front=False,out=.004,n=24)
  tube((s*.50,Y0+.16,.295),(s*.50,Y0-.012,.295),.050,polish,20);tube((s*.50,Y0-.010,.295),(s*.50,Y0-.016,.295),.042,'050508',18)
  seam('top',curve([(s*.60,-1.48),(s*.59,-1.90),(s*.55,-2.12),(s*.48,-2.21)]),sub=2)
 hull.rect('end',-.25,.25,.52,.66,trim,4,3,front=False,out=.005);hull.rect('end',-.17,.17,.53,.65,plate,4,2,front=False,out=.009)
 hull.line('end',[(-.28,.69),(.28,.69)],.008,chr_,front=False,out=.008,sub=8)
 q4('end',(-.58,.215),(.58,.215),(.52,.305),(-.52,.305),gap,12,2,front=False,out=.004)
 # a small spoiler lip on the boot lid
 lipx=[-.62+1.24*i/24 for i in range(25)];ry=lambda x:Y0+.08+.04*abs(x/.62)**4
 grid([[V((x,ry(x)+d,hull.Zt(ry(x)+max(d,0),abs(x))+h*(1-abs(x/.62)**8))) for x in lipx] for d,h in ((.10,.001),(.04,.008),(.0,.018),(-.006,.015),(-.003,.006),(.012,-.002))],rosso)
S=dict(TITLE='Dark blue Italian grand tourer',SHUT='0a0f22',HAIR='1a120e',SKIN='b08670',COAT='0f1018',WHEEL=('split5','8e9095'),WR=.336,RR=.240,WW=.118,TRACK=(.76,.77),FA=1.26,RA=-1.18,AR=.380,Y0=-2.26,Y1=2.26,
 RC=(-2.05,.22),Wk=[(-2.15,.85),(-1.85,.892),(-1.18,.908),(-.30,.885),(.50,.885),(1.26,.905),(1.70,.870),(1.98,.790),(2.15,.660),(2.24,.52),(2.26,.40)],
 INk=[(-2.26,.11),(-1.18,.13),(-.30,.085),(.60,.085),(1.26,.13),(2.0,.15),(2.26,.10)],
 ZCk=[(-2.26,.58),(-2.235,.760),(-2.18,.880),(-2.05,.925),(-1.75,.940),(-1.48,.935),(.70,.870),(1.25,.820),(1.75,.735),(2.05,.650),(2.20,.585),(2.26,.52)],
 Z0k=[(-2.26,.54),(-2.235,.715),(-2.18,.830),(-2.05,.875),(-1.18,.905),(-.30,.855),(.70,.840),(1.26,.790),(1.75,.700),(2.05,.610),(2.22,.535),(2.26,.48)],
 Z1k=[(-2.26,.45),(-1.18,.58),(0,.53),(1.26,.54),(2.26,.36)],Z2k=[(-2.26,.26),(-2.05,.215),(-1.60,.19),(1.75,.185),(2.26,.20)],TKk=[(-2.26,.93),(0,.95),(2.0,.955),(2.26,.93)],
 PWk=[(-2.26,2.4),(1,2.1),(2.26,2.3)],R0k=[(-2.26,.05),(-1.18,.10),(0,.06),(1.26,.10),(2.26,.06)],CREASE=.32,CRR=.07,CY0=-1.50,CY1=.72,
 RZk=[(-1.50,.935),(-1.30,1.040),(-1.00,1.180),(-.65,1.275),(-.30,1.308),(0,1.302),(.22,1.270),(.47,1.100),(.72,.865)],RXk=[(-1.50,.60),(-.90,.565),(-.20,.575),(.22,.592),(.72,.70)],
 CRk=[(-1.50,.03),(-.5,.036),(.22,.04),(.72,.038)],BUk=[(-1.50,.08),(-.8,.03),(-.3,0),(.22,-.03),(.72,-.12)],
 RE=-.72,RB=-1.40,HD=.22,QB=-1.02,BP=-.58,PIL=-.42,UG=.84,KINK=.9,DOOR=(.66,-.56),SILL=(.18,.205,trim),HANDLE=(-.42,.77),MIR=.48,TRIM=chr_,WTRIM=chr_,ROOF=rosso,HIDE=M('Hide • cuoio','8a5a36',.05,8),
 NT=12,TOPX=[0,.14,.26,.31,.33,.35,.38,.48,.62,.77,.90,1],DOME=creases,STW=.56,SY=-.06,WHO='woman',DETAIL=lambda:detail(),
 EX=[c+e*d for c in (1.26,-1.18) for e in (-1,1) for d in (.39,.42)],
 LAMPS=dict(head=[[s*.57,2.15,.54] for s in (-1,1)],tail=[[s*.60,-2.25,.80] for s in (-1,1)]),
 PLATE=('4GRN044',0,.59,.056),CALIP='b3191f',EXH=[[s*.50,-2.276,.295] for s in (-1,1)],
 COVERS=[('end',(s*.60,.555),.182,.083,s*.36,.80,36,True,False) for s in (-1,1)]+[('end',(s*.54,.826),.24,.022,0,.5,30,False,True) for s in (-1,1)])
exec(compile(open('gt.py').read(),'gt.py','exec'))
