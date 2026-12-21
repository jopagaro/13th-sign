makecol('02 • 996 | Superbike')
bike=pivot('BIKE • line and heading')
lean=pivot('996 • banking frame',bike)
frame=pivot('996 • suspension travel',lean)
fork=pivot('996 • steering head',lean,(0,.704,.304))
bwheels=[]
for sign in (-1,1):
 wheel(True,sign>0)
 w=done('996 • front wheel' if sign>0 else '996 • rear wheel',fork if sign>0 else lean,O if sign>0 else (0,-.704,.304));bwheels.append(w)
for s in [-1,1]:
 a=V((s*.086,0,0));b=V((s*.086,-.287,.638))
 tube(a,b,.024,polish,16);tube(a.lerp(b,.43),b,.034,gold,16);tube(a,a.lerp(b,.171),.035,iron,14)
 for y in (.54,.76,.94):tube(a.lerp(b,y),a.lerp(b,y+.033),.037,blk)
 tube(a-X*.018,a+X*.018,.033,metal)
 ball(a+V((s*.01,-.114,.067)),(.031,.043,.073),gold,14,8,R(x=-.53))
# close fit front mudguard
grid([[((.074-.03*abs(i/10.5-1)**3)*sin(j*pi/14),(.33+.014*cos(j*pi/14))*cos(i*.084+.76),(.33+.014*cos(j*pi/14))*sin(i*.084+.76)) for j in range(-6,7)] for i in range(22)],scarlet)
for s in [-1,1]:
 quad((s*.07,-.12,.292),(s*.07,.12,.306),(s*.084,-.02,.19),(s*.084,-.062,.15),scarlet)
done('996 • forks calipers and fender',fork)
# Motor and the single-sided swingarm
ball((0,-.078,.429),(.173,.243,.204),iron,18,12,k=.59)
tube((-.181,-.105,.431),(.187,-.105,.431),.12,metal,24)
for s in [-1,1]:
 p=V((.18*s,-.105,.431))
 ring(p,X,.102,.013,iron,20)
 for j in range(8):
  q=p+V((0,.09*sin(j*pi/4),.09*cos(j*pi/4)))
  tube(q,q+s*X*.018,.01,polish,6)
 for a,b in [((.13*s,-.46,.744),(.144*s,.376,.839)),((.134*s,-.444,.726),(.164*s,-.055,.502)),((.155*s,-.055,.504),(.134*s,.392,.831)),((.14*s,-.182,.726),(.141*s,.046,.52)),((.132*s,-.282,.64),(.144*s,-.063,.751)),((.132*s,-.39,.706),(.12*s,-.816,.862))]:
  tube(a,b,.019,gold,8)
 p=V((s*.191,-.248,.394));tube(p,p+X*(.076*s),.016,metal)
 tube((.178*s,-.116,.43),p,.022,iron)
ball((.115,-.441,.356),(.054,.293,.074),metal,16,10,R(x=.173),.61)
tube((-.163,-.704,.304),(.164,-.704,.304),.061,iron,22)
for s in [-1,1]:
 ring((s*.158,-.704,.304),X,.055,.011,polish,24)
 tube((.159*s,-.704,.304),(.184*s,-.704,.304),.032,metal,8)
for h in [-1,1]:
 tube((-.114,-.704,.304+.069*h),(-.114,-.08,.418+.069*h),.008,blk)
tube((0,-.354,.422),(0,-.481,.751),.033,iron)
path3([(.038*cos(i*T/9),-.354-.127*i/65+.037*sin(i*T/9),.422+.329*i/65) for i in range(66)],.009,'ffb12a',6)
# Bodywork is lofted nose to tail. Each station: y, top z, top x, widest x, its height, lower edge z, lower edge x
def spline(st,y,k):
 def m(i):
  a=st[max(0,i-1)];p=st[i];b=st[min(len(st)-1,i+1)];g=(b[k]-a[k])/(b[0]-a[0])
  for u,v in ((a,p),(p,b)):
   if u is not v:
    sl=(v[k]-u[k])/(v[0]-u[0])
    if sl*g<=0:return 0
    g=math.copysign(min(abs(g),3*abs(sl)),g)
  return g
 for i in range(len(st)-1):
  p,q=st[i:i+2]
  if y<=q[0]:
   d=q[0]-p[0];t=sat((y-p[0])/d)
   return lerp(p[k],q[k],t*t*(3-2*t))+(t*(1-t)**2*m(i)-t*t*(1-t)*m(i+1))*d
 return st[-1][k]
def section(st,y,s,n=8,p=.75):
 zt,xt,W,zw,zb,xb=[spline(st,y,k) for k in range(1,7)]
 return [(s*(xt+(W-xt)*sin(i*pi/2/n)**p),y,zw+(zt-zw)*cos(i*pi/2/n)**p) for i in range(n+1)]+[(s*(xb+(W-xb)*cos(i*pi/2/n)**p),y,zw-(zw-zb)*sin(i*pi/2/n)**p) for i in range(1,n+1)]
def skin(st,m,steps=40,p=.75):
 ys=sorted(set([lerp(st[0][0],st[-1][0],i/steps) for i in range(steps+1)]+[q[0] for q in st]))
 for s in [-1,1]:grid([section(st,y,s,8,p) for y in ys],m,rev=s<0)
def side(st,y,z,p=.75):
 zt,xt,W,zw,zb,xb=[spline(st,y,k) for k in range(1,7)]
 if z>=zw:return xt+(W-xt)*sin(acos(sat((z-zw)/max(1e-6,zt-zw))**(1/p)))**p
 return xb+(W-xb)*cos(asin(sat((zw-z)/max(1e-6,zw-zb))**(1/p)))**p
# tank: tall shoulders ahead of a narrow knee waist, flush cap
tank=[(-.25,.80,0,.10,.76,.72,.09),(-.2,.85,0,.125,.78,.71,.11),(-.1,.925,0,.15,.82,.70,.13),(.0,.965,0,.172,.85,.70,.15),(.12,.98,0,.188,.86,.71,.17),(.24,.965,0,.18,.86,.74,.16),(.31,.935,0,.15,.86,.78,.13),(.345,.90,0,.08,.86,.82,.07)]
skin(tank,scarlet,30,.8)
tube((0,.092,.972),(0,.092,.985),.058,metal,26);ring((0,.092,.984),Z,.041,.005,iron,28)
# one-piece fairing: blunt nose, screen cut-out, sides sweeping down behind the wheel to a belly pan
fair=[(-.32,.20,.15,.155,.19,.165,.07),(-.30,.24,.165,.175,.21,.16,.07),(-.18,.40,.195,.205,.30,.145,.07),(-.05,.56,.20,.215,.40,.14,.07),(.10,.70,.19,.222,.48,.145,.08),(.25,.80,.165,.222,.55,.16,.12),(.33,.84,.16,.22,.57,.19,.15),(.40,.86,.158,.218,.61,.29,.17),(.412,.885,.158,.217,.63,.33,.17),(.428,.935,.158,.216,.645,.37,.17),(.45,.978,.157,.214,.66,.40,.17),(.509,.958,.157,.21,.70,.50,.165),(.584,.913,.157,.203,.72,.585,.15),(.684,.827,.157,.19,.75,.65,.10),(.706,.842,.13,.18,.765,.68,.0),(.732,.858,.0,.17,.772,.688,0),(.781,.84,0,.155,.772,.698,0),(.818,.82,0,.138,.772,.71,0),(.836,.806,0,.116,.772,.722,0),(.846,.797,0,.075,.774,.735,0),(.851,.788,0,.02,.776,.755,0)]
skin(fair,scarlet,64)
grid([[(s*spline(fair,y,6),y,spline(fair,y,5)) for s in (-1,1)] for y in [-.32+i*.65/16 for i in range(17)]],scarlet,rev=True)
box((0,.25,.50),(.3,.02,.3),carbon,R(x=-.3))
for s in [-1,1]:
 def on(y,z,d=.003):return (s*(side(fair,y,z)+d),y,z)
 # shadow gap between upper and lower panels, gills, fasteners
 grid([[on(y,.415+.38*y+h*(.01+.04*sin(sat((y+.04)/.36)*pi)**.6)) for h in (0,.5,1)] for y in [-.04+i*.36/12 for i in range(13)]],carbon,rev=s<0)
 for j in range(4):
  path3([on(.30+j*.03,.50,.002),on(.285+j*.03,.455,.002),on(.27+j*.03,.41,.002)],.005,carbon,7)
 for y,z in [(.24,.522),(.312,.722),(.144,.3),(.343,.26),(-.2,.2),(.6,.7)]:ball(on(y,z,0),(.004,.006,.006),metal,10,6)
 if s==1:rot=(pi/2,0,pi/2)
 else:rot=(pi/2,0,-pi/2)
 label('DUCATI fairing '+str(s),'DUCATI',(.231*s,.269,.617),.051,'ede4d7',frame,rot,'Arial Bold.ttf')
 label('996 '+str(s),'996',(.23*s,.269,.577),.057,'ede4d7',frame,rot,'Arial Bold.ttf')
# slim paired lamps under a dark brow
ball((0,.836,.776),(.118,.012,.024),blk,24,10,k=.6)
for s in [-1,1]:
 p=V((.06*s,.846,.776))
 ball(p,(.05,.014,.019),lamp,20,10,R(y=s*.12,z=-.2*s),.5)
 tube((.136*s,.537,.941),(.253*s,.47,1.02),.013,blk)
 ball((.273*s,.452,1.028),(.078,.046,.034),scarlet,16,9,R(z=s*.12))
 ball((.273*s,.425,1.03),(.066,.025,.028),metal)
 ball((.285*s,.494,1.027),(.034,.009,.012),amber,12,6)
 tube((.073*s,.436,.919),(.32*s,.342,.914),.014,metal)
 tube((.214*s,.383,.917),(.321*s,.34,.914),.021,blk)
 pipe([(.202*s,.398,.925),(.231*s,.446,.933),(.336*s,.411,.932)],.007,metal)
 for z in [.018,.024]:ring((s*.22,.378,.917),X,z,.003,iron,14)
 # rearsets
 tube((s*.15,-.301,.452),(s*.262,-.301,.452),.011,metal,8);tube((s*.132,-.26,.56),(s*.156,-.301,.452),.012,metal,8)
# curved smoked double bubble
pts=[[(.161*sin(a),.732-.25*t-.062*(1-cos(a)),.858+.25*t-.09*t*t-.04*(1-cos(a))) for a in [i*1.34/12 for i in range(-12,13)]] for t in [j/13 for j in range(14)]]
grid(pts[:6],scarlet);grid(pts[5:],glass);grid([[(x*f,y-g,z-h) for x,y,z in pts[0]] for f,g,h in [(1,.004,.004),(.97,.12,.0),(.9,.25,-.03)]],blk)
path3(pts[-1],.005,blk,7)
for i in [0,-1]:path3([row[i] for row in pts],.009,scarlet,7)
ball((0,-.315,.77),(.139,.213,.05),blk,18,8,R(x=-.124),.73)
# monoposto tail rising over the silencers
tail=[(-.965,.895,0,.035,.878,.862,.03),(-.94,.905,0,.09,.872,.84,.08),(-.86,.92,0,.132,.862,.805,.13),(-.75,.925,0,.152,.85,.765,.15),(-.62,.915,0,.158,.83,.73,.156),(-.52,.885,0,.152,.80,.705,.148),(-.44,.80,0,.14,.75,.69,.13),(-.36,.765,0,.135,.74,.69,.125)]
skin(tail,scarlet,30,.7)
ball((0,-.5,.868),(.085,.028,.04),blk,14,8,R(x=.45),.7)
ball((0,-.958,.876),(.062,.016,.018),redlight,18,8,k=.56)
for s in [-1,1]:
 a=V((s*.099,-.445,.612));b=V((s*.102,-.947,.779));d=(b-a).normalized()
 tube(a,b,.064,metal,19);tube(b,b+.02*d,.06,iron,18)
 ring(b+d*.021,d,.052,.007,polish,18)
 tube(b+d*.021,b+d*.023,.046,blk,18)
 for u in [.09,.52,.923]:ring(a.lerp(b,u),d,.063,.005,polish,16)
 path3([a,(s*.152,-.373,.581),(s*.15,-.302,.474),(s*.113,-.199,.212),(s*.12,.11,.187)],.026,gold,8)
 tube((s*.12,-.807,.768),(s*.203,-.818,.731),.009,blk)
 ball((s*.202,-.821,.731),(.027,.026,.017),amber)
done('996 • body, frame and powertrain',frame)
