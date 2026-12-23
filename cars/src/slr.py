# Conrad's car: silver front-mid-engined German supercar of 2004 with the gullwing-era face. A very long bonnet with two ridges
# running back from the nose, the nose itself pushed forward as an arrow with a single bar across the mouth, long slanted twin
# lamps in the wing fronts, the cabin set far back, a fastback to a short high tail with an air brake lip, gills behind the front
# wheels and the exhausts running out along the sills under the doors. 4.66 x 1.91 x 1.26 m, wheelbase 2.70. Own design, no badges.
NAME='slr';rosso=M('Crystal silver','8e9196',.36,4)
chr_=M('Chrome trim','a5a39f',1,2);trim=M('Satin black','121318',.10,0);gap=M('Duct','08080c',.02,0);bowl=M('Lamp bowl','6e6a60',.5,7)   # r-cars: a reflector that lights with the lamps
def ridges(y,u):
 # two low ridges along the bonnet, from the nose to the windscreen
 k=step(.15,.40,y)*(1-step(2.05,2.28,y))
 return k*(.020*ga((u-.30)/.075)+.006*ga(u/.10))
def detail():
 # ---- the arrow nose: a pointed mouth with one wide bar across it
 M_=curve([(-.06,.300),(-.30,.330),(-.40,.395),(-.38,.455),(-.20,.490),(0,.500),(.20,.490),(.38,.455),(.40,.395),(.30,.330),(.06,.300),(0,.298),(-.06,.300)],4)
 hull.drape('end',[[(x*1.06,lerp(.40,z,1.08)) for x,z in M_],[(x,z) for x,z in M_]],chr_,out=.005)
 hull.drape('end',[[(x,z) for x,z in M_],[(x*.04,lerp(.40,z,.04)) for x,z in M_]],mesh_blk,out=.008)
 hull.line('end',[(-.37,.405),(-.10,.413),(.10,.413),(.37,.405)],.013,chr_,out=.013,sub=10);oval('end',(0,.412),.050,.050,chr_,out=.016,n=24,rings=2)
 for s in (-1,1):
  # big air intakes under the lamps
  q4('end',(s*.44,.205),(s*.80,.225),(s*.74,.345),(s*.46,.330),gap,8,3,out=.004)
  for k in (.33,.66):hull.line('end',[(s*lerp(.44,.46,k),lerp(.205,.330,k)),(s*lerp(.80,.74,k),lerp(.225,.345,k))],.004,trim,out=.007,sub=6)
  # long slanted lamps, two lenses each, sweeping up and back into the wing
  L=[(s*.40,.485),(s*.84,.440),(s*.90,.565),(s*.45,.605)]
  q4('end',*L,trim,12,4,out=.004);q4('end',(s*.415,.494),(s*.83,.450),(s*.885,.556),(s*.46,.594),bowl,12,4,out=.007)
  lamp_('end',s*.525,.545,.058,.050);lamp_('end',s*.700,.522,.056,.048)
  q4('end',(s*.80,.452),(s*.83,.450),(s*.885,.550),(s*.855,.553),ambr,2,3,out=.011)
  hull.rect('side',1.88,1.96,.46,.478,ambr,3,1,sd=s,out=.005)
  # bonnet shut line: all the way back to the windscreen, round the ridges
  seam('top',curve([(s*.66,.30),(s*.66,1.2),(s*.62,1.9),(s*.46,2.20),(s*.12,2.30),(0,2.31)]),sub=2)
  # gills behind the front wheel: a long sunk panel with two blades
  q4('side',(.70,.47),(1.00,.49),(.97,.66),(.74,.65),gap,8,4,sd=s,out=.004)
  for z in (.530,.590):hull.line('side',[(.72,z),(.985,z+.006)],.007,rosso,sd=s,out=.006,sub=8)
  # side pipes along the sill: out of the gills, under the door, into a chrome end before the rear wheel
  x0=W(0)+.012
  for y0,y1 in ((.62,-.80),):
   a=V((s*x0,y0,.235));b=V((s*x0,y1,.235))
   tube(a,b,.046,polish,22);tube(b,b-Y*.025,.038,'050508',18)
   for k in range(9):
    y=lerp(y0-.12,y1+.12,k/8);tube((s*(x0+.040),y+.018,.235),(s*(x0+.040),y-.018,.235),.012,trim,8)
  # ---- tail lamps: wide flat bars with a round core each, across the corners
  q4('end',(s*.30,.800),(s*.82,.780),(s*.86,.860),(s*.32,.875),trim,14,3,front=False,out=.004)
  q4('end',(s*.31,.808),(s*.81,.788),(s*.85,.852),(s*.33,.866),stop,14,3,front=False,out=.007)
  for x in (.46,.66):oval('end',(s*x,.828),.030,.026,stopc,front=False,out=.010,n=16,rings=2)
  q4('end',(s*.33,.812),(s*.40,.810),(s*.40,.830),(s*.33,.833),grey,2,1,front=False,out=.011)
  hull.rect('side',-2.18,-2.10,.50,.518,stop,3,1,sd=s,out=.005)
  seam('top',[(s*.64,-1.86),(s*.62,-2.24)]);seam('end',[(s*.29,.93),(s*.29,.66),(0,.66)],front=False)
 # the air brake: a lip across the top of the tail
 lipx=[-.76+1.52*i/24 for i in range(25)];ry=lambda x:Y0+.09+.05*abs(x/.76)**4
 grid([[V((x,ry(x)+d,hull.Zt(ry(x)+max(d,0),abs(x))+h*(1-abs(x/.76)**8))) for x in lipx] for d,h in ((.14,.001),(.06,.012),(.0,.040),(-.010,.034),(-.005,.012),(.014,-.002))],rosso)
 hull.rect('end',-.25,.25,.52,.645,trim,4,3,front=False,out=.005);hull.rect('end',-.17,.17,.53,.635,plate,4,2,front=False,out=.009)
 # diffuser with fins
 q4('end',(-.70,.205),(.70,.205),(.62,.420),(-.62,.420),mesh_blk,14,4,front=False,out=.004)
 for x in (-.42,-.28,-.14,0,.14,.28,.42):box((x,Y0+.07,.28),(.010,.10,.11),trim)
_w=lambda y:0
S=dict(TITLE='Silver gullwing-era supercar',SHUT='3c3f44',HAIR='2a201a',SKIN='9a7460',COAT='14161c',WHEEL=('ten','a4a6aa'),WR=.345,RR=.252,WW=.124,TRACK=(.80,.81),FA=1.25,RA=-1.45,AR=.392,Y0=-2.33,Y1=2.33,
 RC=(-2.15,.20),Wk=[(-2.25,.88),(-1.95,.945),(-1.45,.958),(-.60,.925),(.40,.925),(1.25,.950),(1.70,.910),(2.00,.815),(2.18,.680),(2.28,.520),(2.33,.36)],
 INk=[(-2.33,.10),(-1.45,.13),(-.60,.08),(.50,.085),(1.25,.15),(2.0,.16),(2.33,.08)],
 ZCk=[(-2.33,.60),(-2.31,.78),(-2.25,.920),(-2.10,.965),(-1.80,.985),(-1.55,.985),(0,.880),(.40,.860),(1.20,.815),(1.80,.745),(2.10,.680),(2.26,.610),(2.33,.53)],
 Z0k=[(-2.33,.56),(-2.31,.735),(-2.25,.870),(-2.10,.915),(-1.45,.935),(-.60,.860),(.40,.835),(1.25,.790),(1.75,.725),(2.05,.650),(2.25,.570),(2.33,.49)],
 Z1k=[(-2.33,.46),(-1.45,.58),(0,.50),(1.25,.54),(2.33,.36)],Z2k=[(-2.33,.27),(-2.10,.22),(-1.60,.19),(1.80,.185),(2.33,.20)],TKk=[(-2.33,.93),(0,.95),(2.0,.955),(2.33,.93)],
 PWk=[(-2.33,2.4),(0,2.4),(2.33,2.2)],R0k=[(-2.33,.05),(-1.45,.10),(0,.06),(1.25,.11),(2.33,.06)],CREASE=.32,CRR=.06,CY0=-2.00,CY1=.16,
 RZk=[(-2.00,.965),(-1.75,1.040),(-1.40,1.150),(-1.05,1.235),(-.72,1.262),(-.42,1.245),(-.24,1.215),(-.05,1.060),(.16,.850)],RXk=[(-2.00,.66),(-1.40,.58),(-.70,.57),(-.24,.59),(.16,.70)],
 CRk=[(-2.00,.03),(-.9,.034),(-.24,.04),(.16,.038)],BUk=[(-2.00,.10),(-1.2,.03),(-.6,0),(-.24,-.03),(.16,-.12)],
 RE=-1.12,RB=-1.92,HD=-.24,QB=-1.45,BP=-1.10,PIL=-.98,UG=.86,KINK=1.0,DOOR=(.05,-1.08),SILL=None,HANDLE=(-.95,.74),MIR=-.06,TRIM=chr_,WTRIM=trim,ROOF=rosso,HIDE=M('Hide • red','5a1414',.05,8),
 NT=12,TOPX=[0,.10,.20,.26,.30,.34,.38,.48,.62,.77,.90,1],DOME=ridges,DBOT=.30,STW=.50,SY=-.56,WHO='man1',DETAIL=lambda:detail(),
 EX=[c+e*d for c in (1.25,-1.45) for e in (-1,1) for d in (.40,.43)],
 LAMPS=dict(head=[[s*.61,2.24,.52] for s in (-1,1)],tail=[[s*.56,-2.31,.83] for s in (-1,1)]),
 PLATE=('6SLR722',0,.5825,.05),CALIP='b9bcc2',EXH=[[s*.94,-.83,.235] for s in (-1,1)],
 COVERS=[('end',(s*.65,.524),.215,.052,-s*.10,.8,34,True,False) for s in (-1,1)]+[('end',(s*.58,.830),.25,.027,-s*.04,.5,30,False,True) for s in (-1,1)])
exec(compile(open('gt.py').read(),'gt.py','exec'))
