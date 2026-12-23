# Grant's car: dark grey British V12 grand tourer of 2002. Long bonnet with a raised centre, a wide grille with rounded shoulders and
# horizontal bars, teardrop lamps set back in the wings, a chrome strake behind each front wheel, a short high tail with a lip and
# round-cornered lamps, two pairs of oval pipes. 4.67 x 1.92 x 1.32 m, wheelbase 2.69. An own design, no badges.
NAME='vanquish';rosso=M('Tungsten grey','2e3034',.34,4)
chr_=M('Chrome trim','a5a39f',1,2);trim=M('Satin black','121318',.10,0);gap=M('Duct','08080c',.02,0);bowl=M('Lamp bowl','6e6a60',.5,7)   # r-cars: a reflector that lights with the lamps
def dome(y,u):return .020*step(.60,.82,y)*(1-step(1.85,2.20,y))*(1-sat((u-.30)/.10))
def detail():
 # ---- the grille: wide, rounded shoulders, sides drawing in to a flat bottom; bars across
 def gp(t,r=1.0):
  # outline point t 0..1 round the opening (clockwise from bottom left)
  P=[(-.235,.300),(-.300,.355),(-.335,.440),(-.320,.505),(-.250,.528),(0,.536),(.250,.528),(.320,.505),(.335,.440),(.300,.355),(.235,.300),(0,.296),(-.235,.300)]
  return P
 G=curve(gp(0),4)
 hull.drape('end',[[(x*1.07,lerp(.42,z,1.07)) for x,z in G],[(x,z) for x,z in G]],chr_,out=.005)
 hull.drape('end',[[(x,z) for x,z in G],[(x*.05,lerp(.42,z,.05)) for x,z in G]],mesh_blk,out=.008)
 for z in (.335,.372,.409,.446,.483):
  w=.30 if .34<z<.48 else .26;hull.line('end',[(-w,z),(w,z)],.0045,chr_,out=.011,sub=14)
 hull.line('end',[(0,.300),(0,.530)],.004,chr_,out=.012,n=4,sub=6)
 # lower intakes and splitter
 for s in (-1,1):
  q4('end',(s*.43,.215),(s*.78,.235),(s*.74,.335),(s*.45,.325),gap,8,3,out=.004);oval('end',(s*.62,.278),.045,.030,lens,out=.008)
 q4('end',(-.30,.205),(.30,.205),(.28,.255),(-.28,.255),gap,10,2,out=.004)
 hull.line('end',[(-.88,.190),(-.3,.182),(.3,.182),(.88,.190)],.010,trim,out=.004,sub=10)
 for s in (-1,1):
  # teardrop lamps in the front of the wings: a broad round end inboard, drawn out to a point up and back over the wheel
  c=(s*.585,.545);oval('end',c,.165,.078,trim,rot=s*.30,out=.004,n=34,k=.85);oval('end',c,.152,.068,bowl,rot=s*.30,out=.007,n=34,k=.85)
  lamp_('end',s*.520,.528,.052,.050);lamp_('end',s*.640,.566,.046,.044)
  oval('end',(s*.715,.592),.030,.016,ambr,rot=s*.30,out=.011,n=14,rings=2)
  hull.rect('side',1.86,1.93,.455,.475,ambr,3,1,sd=s,out=.005)
  # bonnet shut line, round the raised centre
  seam('top',curve([(s*.62,.78),(s*.60,1.4),(s*.55,1.95),(s*.42,2.135),(0,2.175)]),sub=2)
  # the side strake: a sunk vent behind the front wheel with a chrome blade
  q4('side',(.80,.540),(1.04,.552),(1.02,.668),(.83,.662),gap,8,4,sd=s,out=.004)
  for z in (.585,.625):hull.line('side',[(.815,z),(1.03,z+.003)],.0065,chr_,sd=s,out=.008,sub=8)
  hull.line('side',[(.80,.540),(.83,.662)],.0045,chr_,sd=s,out=.006,sub=4)
  # ---- tail lamps: wide, rounded at the inner end, a ring of bright cores
  T=curve([(s*.34,.745),(s*.37,.800),(s*.46,.815),(s*.74,.790),(s*.80,.745),(s*.74,.705),(s*.46,.700),(s*.37,.712),(s*.34,.745)],3)
  hull.drape('end',[[(x*1.03,lerp(.757,z,1.08)) for x,z in T],[(x,z) for x,z in T]],trim,front=False,out=.004)
  hull.drape('end',[[(x,z) for x,z in T],[(lerp(s*.57,x,.05),lerp(.757,z,.05)) for x,z in T]],stop,front=False,out=.007)
  for x in (.43,.52,.61,.70):oval('end',(s*x,.757),.026,.026,stopc,front=False,out=.010,n=14,rings=2)
  q4('end',(s*.38,.722),(s*.44,.718),(s*.44,.735),(s*.38,.738),grey,2,1,front=False,out=.011)
  hull.rect('side',-2.12,-2.04,.47,.488,stop,3,1,sd=s,out=.005)
  # two oval pipes a side in a dark surround
  oval('end',(s*.43,.285),.135,.055,mesh_blk,front=False,out=.004,n=24)
  for x in (.37,.49):
   for k,(r,m) in enumerate(((.040,polish),(.031,'050508'))):
    p=(s*x,Y0+.06-.012*k,.255);tube((s*x,Y0+.16,.285),(s*x,Y0-.010,.285),r,m,18) if k==0 else tube((s*x,Y0-.008,.285),(s*x,Y0-.016,.285),r,m,16)
  seam('top',curve([(s*.62,-1.66),(s*.60,-1.95),(s*.55,-2.16),(s*.47,-2.27)]),sub=2)
  seam('end',curve([(s*.47,.88),(s*.44,.70),(s*.38,.615),(s*.26,.600),(0,.598)]),sub=2,front=False)
 # plate recess, lip, diffuser
 hull.rect('end',-.27,.27,.475,.600,trim,4,3,front=False,out=.005);hull.rect('end',-.17,.17,.488,.588,plate,4,2,front=False,out=.009)
 q4('end',(-.62,.205),(.62,.205),(.56,.300),(-.56,.300),mesh_blk,12,3,front=False,out=.004)
 for x in (-.22,-.11,0,.11,.22):box((x,Y0+.06,.245),(.010,.07,.06),trim)
 lipx=[-.68+1.36*i/24 for i in range(25)];ry=lambda x:Y0+.075+.05*abs(x/.68)**4
 grid([[V((x,ry(x)+d,hull.Zt(ry(x)+max(d,0),abs(x))+h*(1-abs(x/.68)**8))) for x in lipx] for d,h in ((.110,.001),(.05,.010),(.0,.026),(-.006,.022),(-.003,.008),(.012,-.002))],rosso)
_w=lambda y:.012*step(-1.10,-.95,y)*(1-step(1.05,1.20,y))
S=dict(TITLE='Dark grey V12 grand tourer',SHUT='0d0e11',HAIR='3a2a1c',SKIN='a07a64',COAT='1a1c24',WHEEL=('twin5','a2a3a6'),WR=.343,RR=.245,WW=.122,TRACK=(.79,.80),FA=1.405,RA=-1.285,AR=.392,Y0=-2.335,Y1=2.335,
 RC=(-2.10,.22),Wk=[(-2.20,.90),(-1.90,.945),(-1.285,.962),(-.40,.930),(.50,.930),(1.405,.950),(1.85,.905),(2.10,.810),(2.26,.660),(2.335,.48)],
 INk=[(-2.335,.11),(-1.285,.13),(-.40,.085),(.60,.085),(1.405,.14),(2.10,.15),(2.335,.10)],
 ZCk=[(-2.335,.56),(-2.31,.72),(-2.26,.865),(-2.15,.915),(-1.80,.935),(-1.40,.930),(.40,.885),(1.0,.850),(1.60,.790),(2.0,.700),(2.22,.610),(2.31,.520),(2.335,.45)],
 Z0k=[(-2.335,.52),(-2.31,.675),(-2.26,.815),(-2.15,.865),(-1.285,.900),(-.40,.840),(.40,.832),(1.405,.800),(1.85,.715),(2.15,.605),(2.30,.495),(2.335,.42)],
 Z1k=[(-2.335,.44),(-1.285,.58),(0,.52),(1.405,.54),(2.335,.33)],Z2k=[(-2.335,.26),(-2.10,.215),(-1.60,.185),(1.80,.180),(2.335,.19)],TKk=[(-2.335,.93),(0,.95),(2.0,.955),(2.335,.93)],
 PWk=[(-2.335,2.4),(1,2.2),(2.335,2.5)],R0k=[(-2.335,.05),(-1.285,.11),(0,.06),(1.405,.11),(2.335,.06)],CREASE=.30,CRR=.08,CY0=-1.70,CY1=.52,
 RZk=[(-1.70,.905),(-1.42,1.03),(-1.12,1.16),(-.82,1.262),(-.47,1.315),(-.17,1.318),(.06,1.28),(.30,1.11),(.52,.87)],RXk=[(-1.70,.62),(-1.0,.56),(-.30,.565),(.06,.585),(.52,.70)],
 CRk=[(-1.70,.03),(-.5,.035),(.06,.04),(.52,.038)],BUk=[(-1.70,.10),(-.9,.03),(-.3,0),(.06,-.03),(.52,-.12)],
 RE=-.80,RB=-1.62,HD=.06,QB=-1.12,BP=-.70,PIL=-.52,UG=.84,KINK=1.0,DOOR=(.44,-.76),SILL=(.185,.215,trim),HANDLE=(-.60,.76),MIR=.30,TRIM=chr_,WTRIM=chr_,ROOF=rosso,HIDE=M('Hide • oxblood','4a1a1c',.05,8),
 NT=12,TOPX=[0,.14,.26,.31,.33,.35,.38,.48,.62,.77,.90,1],DOME=dome,STW=.58,SY=-.04,WHO='man2',DETAIL=lambda:detail(),
 EX=[c+e*d for c in (1.405,-1.285) for e in (-1,1) for d in (.40,.43)],
 LAMPS=dict(head=[[s*.585,2.20,.545] for s in (-1,1)],tail=[[s*.57,-2.32,.757] for s in (-1,1)]),
 PLATE=('5VQS117',0,.538,.052),CALIP='a9abb0',EXH=[[s*x,-2.351,.285] for s in (-1,1) for x in (.37,.49)],
 COVERS=[('end',(s*.585,.545),.158,.073,s*.30,.85,34,True,False) for s in (-1,1)]+[('end',(s*.57,.757),.215,.048,0,.6,30,False,True) for s in (-1,1)])
exec(compile(open('gt.py').read(),'gt.py','exec'))
