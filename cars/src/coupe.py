# Charlie's car: compact German sports coupe of the early 2000s in strong blue, swollen arches, four round lamps. 4.48 x 1.80 x 1.39 m. An own design, no badges.
NAME='coupe';rosso=M('Strong blue','0a3dff',.32,4);trim=M('Satin black trim','14151b',.12,0);ring_=M('Lamp ring','b4b5ba',1,2);gap=M('Duct','08080c',.02,0)
def flare(y,z):
 # blistered wheel arches: the side swells out round each opening and ends in a crisp lip
 o=0
 for c,a in ((1.46,.040),(-1.27,.046)):
  d=sqrt((y-c)**2+(z-.328)**2);o=max(o,a*(1-step(.392,.470,d)))
 return -o
def power_dome(y,u):return .017*step(.80,.92,y)*(1-step(1.80,2.06,y))*(1-sat((u-.31)/.045))
def detail():
 # nose: one slim slot between the lamps, wide mouth low down, a duct at each corner
 q4('end',(-.300,.604),(.300,.604),(.318,.664),(-.318,.664),ring_,18,3,out=.004);q4('end',(-.290,.611),(.290,.611),(.307,.657),(-.307,.657),mesh_blk,18,3,out=.008)
 hull.line('end',[(-.295,.634),(.295,.634)],.0035,iron,out=.010,sub=12)
 q4('end',(-.43,.222),(.43,.222),(.365,.410),(-.365,.410),mesh_blk,14,5,out=.005)
 for z in (.269,.316,.363):hull.line('end',[(-.42+(z-.222)*.345,z),(.42-(z-.222)*.345,z)],.004,iron,out=.008,sub=12)
 hull.rect('end',-.17,.17,.445,.550,plate,4,2,out=.010)
 hull.line('end',[(-.70,.197),(-.4,.192),(.4,.192),(.70,.197)],.011,trim,out=.004,sub=8)
 for s in (-1,1):
  q4('end',(s*.495,.232),(s*.715,.262),(s*.712,.398),(s*.448,.404),gap,7,4,out=.005)
  hull.line('end',[(s*.474,.318),(s*.712,.332)],.0055,rosso,out=.009,sub=8)
  # two round lamps behind one clear cover, lower edge stepped between them
  L=[(s*.348,.584),(s*.738,.600),(s*.756,.704),(s*.362,.706)]
  q4('end',*L,trim,14,5,out=.004)
  for x,z,r in ((.436,.645,.052),(.580,.651,.052)):
   oval('end',(s*x,z),r*1.06,r*1.06,ring_,out=.0055,n=26);lamp_('end',s*x,z,r*.98,r*.98)
  q4('end',(s*.668,.618),(s*.722,.621),(s*.737,.690),(s*.680,.690),ambr,3,3,out=.009)
  # shut lines: bonnet, bumper, edge of the bulge
  seam('top',curve([(s*.672,.86),(s*.668,1.40),(s*.642,1.80),(s*.560,2.03),(s*.36,2.103),(0,2.120)]),sub=2)
  seam('end',[(s*.345,.572),(s*.60,.574),(s*.772,.588)]);seam('side',[(1.845,.588),(2.092,.588)],s)
  # gills behind the front wheel: a sunk panel with three blades
  q4('side',(.800,.585),(.955,.570),(.985,.735),(.830,.735),gap,6,4,sd=s,out=.004)
  for k in range(3):
   y=.848+.042*k;hull.line('side',[(y-.008,.584),(y+.022,.732)],(.0095),rosso,sd=s,out=.006,n=6,sub=4)
  hull.rect('side',1.885,1.975,.500,.522,ambr,3,1,sd=s,out=.005)
  # skirt with a step
  hull.line('side',[(-.84,.272),(1.03,.272)],.008,rosso,sd=s,out=.002,sub=20)
  # tail lamps: a flat bar that drops at the outer corner and wraps round to the wing
  q4('end',(s*.385,.744),(s*.806,.738),(s*.800,.862),(s*.400,.866),trim,12,5,front=False,out=.003)
  q4('end',(s*.590,.672),(s*.808,.668),(s*.806,.742),(s*.590,.745),trim,7,3,front=False,out=.003)
  q4('end',(s*.397,.802),(s*.792,.800),(s*.784,.853),(s*.410,.856),stop,12,3,front=False,out=.007)
  q4('end',(s*.602,.682),(s*.797,.678),(s*.794,.790),(s*.602,.792),stop,7,4,front=False,out=.007)
  oval('end',(s*.690,.735),.044,.044,stopc,front=False,out=.011,n=22)
  q4('end',(s*.397,.752),(s*.590,.752),(s*.590,.793),(s*.399,.793),grey,6,2,front=False,out=.007)
  q4('side',(-2.212,.668),(-2.030,.684),(-2.004,.858),(-2.212,.862),trim,6,4,sd=s,out=.003);q4('side',(-2.205,.680),(-2.042,.694),(-2.018,.848),(-2.205,.851),stop,6,4,sd=s,out=.006)
  hull.rect('side',-2.06,-1.975,.500,.522,stop,3,1,sd=s,out=.005)
  hull.line('end',[(0,.492),(s*.50,.492),(s*.79,.500)],.011,rosso,front=False,out=.005,sub=10);hull.rect('end',s*.44,s*.66,.520,.545,stopd,6,1,front=False,out=.005)
  for x in (.390,.492):
   tube((s*x,Y0+.14,.300),(s*x,Y0-.040,.300),.039,polish,18);tube((s*x,Y0-.038,.300),(s*x,Y0-.043,.300),.032,'050508',16)
  seam('end',[(0,.610),(s*.40,.610),(s*.785,.610)],front=False);seam('side',[(-2.232,.610),(-1.665,.610)],s)
  seam('top',[(s*.665,-1.545),(s*.660,-2.11)]);seam('end',[(s*.372,.900),(s*.372,.655),(0,.655)],front=False)
 hull.rect('end',-.262,.262,.690,.822,trim,4,3,front=False,out=.003);hull.rect('end',-.17,.17,.700,.805,plate,4,2,front=False,out=.007)
 hull.line('end',[(-.262,.836),(.262,.836)],.010,rosso,front=False,out=.006,sub=10)
 q4('end',(-.64,.232),(.64,.232),(.585,.395),(-.585,.395),gap,14,4,front=False,out=.004)
 hull.line('end',[(-.70,.288),(.70,.288)],.014,trim,front=False,out=.001,sub=20)
 for x in (-.21,-.07,.07,.21):box((x,Y0+.004,.285),(.012,.07,.10),trim)
 # small lip on the boot
 xs=[-.655+1.31*i/24 for i in range(25)];ry=lambda x:Y0+.062+.055*abs(x/.655)**4;top=lambda y,x:hull.Zt(y,abs(x))
 grid([[V((x,ry(x)+d,top(ry(x)+max(d,0),x)+h*(1-abs(x/.655)**8))) for x in xs] for d,h in ((.115,.001),(.05,.010),(.0,.027),(-.006,.025),(-.004,.012),(.012,-.002))],rosso)
def mirror(s):
 # slim mirror on two arms
 x=beltx(MIR);m=V((s*(x+.175),MIR-.045,Z0(MIR)+.105))
 for d in (-.012,.026):tube((s*(x+.005),MIR+.02,Z0(MIR)+.045+d),m-X*s*.06+Z*(d-.01),(.0085),trim,6)
 ball(m,(.100,.048,.058),rosso,16,10,k=.5);ball(m-Y*.034,(.088,.012,.047),polish,12,6,k=.45)
S=dict(TITLE='Blue compact sports coupe',SHUT='0a1a3c',HAIR='8a6a3c',SKIN='a87a62',COAT='3a1a20',WHEEL=('split5','707177'),WR=.328,RR=.246,WW=.114,TRACK=(.768,.764),FA=1.46,RA=-1.27,AR=.364,Y0=-2.24,Y1=2.24,
 RC=(-2.05,.105),Wk=[(-2.24,.850),(-1.9,.862),(-1.27,.866),(-.4,.862),(.6,.862),(1.46,.864),(1.82,.846),(2.00,.812),(2.12,.758),(2.20,.680),(2.24,.590)],
 INk=[(-2.24,.070),(-1.27,.092),(-.4,.080),(.7,.080),(1.46,.095),(2.0,.085),(2.24,.06)],
 ZCk=[(-2.24,.66),(-2.228,.85),(-2.195,.935),(-2.12,.962),(-1.5,.968),(.74,.950),(1.3,.905),(1.80,.838),(2.02,.790),(2.13,.745),(2.205,.665),(2.24,.55)],
 Z0k=[(-2.24,.62),(-2.228,.80),(-2.195,.890),(-2.12,.920),(-1.27,.930),(-.4,.905),(.74,.888),(1.46,.868),(1.85,.800),(2.04,.742),(2.14,.695),(2.205,.620),(2.24,.51)],
 Z1k=[(-2.24,.48),(-1.27,.56),(.5,.53),(1.46,.54),(2.24,.40)],Z2k=[(-2.24,.275),(-2.1,.235),(-1.66,.185),(1.85,.18),(2.24,.195)],TKk=[(-2.24,.955),(0,.965),(2.0,.965),(2.24,.95)],
 PWk=[(-2.24,3.2),(.7,2.6),(1.5,2.8),(2.24,3)],R0k=[(-2.24,.028),(-1.27,.040),(0,.030),(1.46,.042),(2.24,.030)],CREASE=.26,CRR=.005,CRO=.010,CY0=-1.50,CY1=.74,
 NT=12,TOPX=[0,.14,.26,.31,.325,.34,.355,.45,.60,.76,.90,1],DOME=power_dome,DENT=flare,NE=[2,5,7],NF=3,NA=14,NST=42,EX=[c+e*d for c in (1.46,-1.27) for e in (-1,1) for d in (.392,.418,.444,.470)],
 RZk=[(-1.50,.955),(-1.41,.985),(-1.15,1.160),(-.92,1.290),(-.72,1.335),(-.35,1.352),(-.02,1.338),(.11,1.305),(.42,1.118),(.74,.922)],RXk=[(-1.50,.655),(-1.15,.600),(-.92,.572),(-.3,.570),(.11,.588),(.42,.640),(.74,.700)],
 CRk=[(-1.50,.022),(-.5,.026),(.1,.030),(.74,.036)],BUk=[(-1.50,.06),(-.9,.02),(-.3,0),(.11,-.03),(.74,-.11)],
 RE=-.92,RB=-1.42,HD=.11,QB=-1.10,BP=-.90,PIL=-.56,UG=.88,KINK=1.15,DOOR=(.66,-.64),SILL=(.183,.204,trim),HANDLE=(-.48,.802),MIR=.50,TRIM=rosso,WTRIM=trim,ROOF=rosso,HIDE=M('Hide • black','2a2a31',.06,8),
 STW=.55,SY=-.11,WHO='man1',MIRROR=mirror,DETAIL=lambda:detail(),
 LAMPS=dict(head=[[s*.50,2.16,.647] for s in (-1,1)],tail=[[s*.60,-2.23,.79] for s in (-1,1)]))
exec(compile(open('gt.py').read(),'gt.py','exec'))
