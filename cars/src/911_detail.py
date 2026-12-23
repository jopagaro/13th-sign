# cars-models (polish 23 Dec): detail pass on the approved 911 (20 Dec). The silhouette is game/src/car.py's, unchanged; what is added is
# marked 'detail'. Built without Blender: python3 cars/tools/rig3d.py write car --src cars/src/911_detail.py
makecol('01 • 911 | Carrera 3.2')
# detail: extra materials, with the race shader's ids (rig3d.py reads EXTRA_SPECS)
anod=material('Fuchs • black anodised','17181d',.35)          # 1 enamel: the recessed dish between the petals
forged=material('Fuchs • forged face','a9a49c',1.1)          # 2 the polished lip
petal=material('Fuchs • petal','b4afa6',.6)                  # 3 satin alloy: keeps its silver at night
nutm=material('Wheel nut','8c8a86',.8)
tread=material('Tyre • tread groove','0b0a0d',.01)
wall=material('Tyre • wall band','23212a',.02)
discm=material('Brake disc','5a5856',.3)
calm=material('Caliper • black','1c1c22',.3)
gap=material('Shut line','10060a',.02)
mirr=material('Mirror glass','4c535c',1.)
flute=neon('911 • lens flute','d7d4c8',.2)
refl=neon('Rear reflector band','7a0c14',.5)
exh=material('Exhaust • stainless','5d5a57',.5)
soot=material('Exhaust • soot','09080a',.01)
dashv=material('Dash vinyl','16151a',.03)
thread='5a3a2e'
EXTRA_SPECS={anod:1,forged:2,petal:3,nutm:2,discm:3,calm:1,mirr:2,flute:7,refl:6,exh:3}
def spline_(k):
 # smooth steps through (t, value) knots
 xs=[a for a,b in k];ys=[b for a,b in k]
 def f(x):
  for i in range(len(xs)-1):
   if x<=xs[i+1]:
    t=(x-xs[i])/(xs[i+1]-xs[i]);return ys[i]+(ys[i+1]-ys[i])*t*t*(3-2*t)
  return ys[-1]
 return f
def on_top(x,y,lift=.0014):
 # a point lying on the 911's upper body at plan position (x,y), lifted along the surface normal
 def zat(x,y):
  sec=hull(y,1);k=min(.98,abs(x)/val(y,1));ks=[.0,.33,.54,.615,.68,.74,.813,.865,.916,.955,.982]
  for i in range(len(ks)-1):
   if k<=ks[i+1]:return lerp(sec[i][2],sec[i+1][2],(k-ks[i])/(ks[i+1]-ks[i]))
  return sec[10][2]
 z=zat(x,y);e=.004;gx=(zat(x+e,y)-zat(x-e,y))/(2*e);gy=(zat(x,y+e)-zat(x,y-e))/(2*e)
 n=V((-gx,-gy,1)).normalized();return V((x,y,z))+n*lift
def fuchs(front,side):
 # five forged petals with polished faces over a black anodised dish, polished lip, centre cap and five nuts; grooved tyre with shoulder blocks
 n=54;r=.318;w=.104 if front else .121;rr=.201
 g=.0055;q=lambda a,b:(a,b)
 # tyre: same outline as before (width w, radius r), three grooves round the tread, a band on the walls
 tr=[]
 for a0 in (-.48,0,.48):tr+=[(a0*w-g,r),(a0*w-g*.6,r-.007),(a0*w+g*.6,r-.007),(a0*w+g,r)]
 prof=[(-w*.6,rr-.005),(-w,rr+.008),(-w,rr+.045),(-w*.94,r-.027),(-w*.79,r-.004),(-w*.66,r)]+tr+[(.66*w,r),(.79*w,r-.004),(.94*w,r-.027),(w,rr+.045),(w,rr+.008),(.6*w,rr-.005)]
 rows=[[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in prof]
 grid(rows[:7],tire)
 for k in range(3):
  j=6+4*k;grid(rows[j:j+4],tread);grid(rows[j+3:j+5],tire)
 grid(rows[18:],tire)
 # shoulder blocks: 52 slots each side across the shoulder
 for sd in (-1,1):
  for i in range(44):
   a=T*(i+.5)/44;e=Y*cos(a)+Z*sin(a);t=Y*-sin(a)+Z*cos(a)
   pts=[(sd*w*.93,r-.027),(sd*w*.79,r-.0035),(sd*w*.62,r+.0006)]
   grid([[X*x+e*(rad+.0012)-t*.0035 for x,rad in pts],[X*x+e*(rad+.0012)+t*.0035 for x,rad in pts]],tread,smooth=False)
  # the wall band (no lettering)
  ring((sd*w*1.003,0,0),X,rr+.023,.0025,blk,44,5)
  ring((sd*w*1.0,0,0),X,rr+.072,.0018,wall,40,3)
 F=side*w*.94
 PET=spline_([(0,.034),(.3,.029),(.6,.031),(.82,.042),(.92,.055),(1,.07)])
 # rim: polished lip and flange, dull barrel
 ring((F,0,0),X,rr+.002,.0095,forged,n,6)
 grid([[(side*a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in [(w*.70,rr*.93),(w*.90,rr-.006),(w*.985,rr+.008),(w*.975,rr+.019)]],forged,rev=side<0)
 grid([[(a,b*cos(i*T/n),b*sin(i*T/n)) for i in range(n+1)] for a,b in [(-w,rr),(-w,.94*rr),(.7*w,.94*rr),(w,rr)]],metal)
 tube(-X*w*.78,X*w*.78,.049,blk,24)
 # the dish: black anodised, deepest at the hub
 dish=lambda t:F-side*(.046-.024*t)
 grid([[(dish(t),(.05+t*(rr*.93-.05))*cos(i*T/n),(.05+t*(rr*.93-.05))*sin(i*T/n)) for i in range(n+1)] for t in (0,.35,.7,1)],anod,rev=side>0)
 # five petals: flat polished faces, sharp edges, flaring into the rim
 for i in range(5):
  a=T*i/5;d=Y*cos(a)+Z*sin(a);p=X.cross(d)
  secs=[]
  for t in (0,.12,.3,.5,.68,.82,.92,1):
   rad=lerp(.042,rr*.96,t);hw=PET(t);top=F-side*(.027-.021*t);bot=dish(t)-side*.004
   c=d*rad;secs.append([c-p*hw+X*bot,c-p*hw+X*(top-side*.004),c-p*(hw-.004)+X*top,c+p*(hw-.004)+X*top,c+p*hw+X*(top-side*.004),c+p*hw+X*bot])
  grid(secs,petal,smooth=False,rev=side>0)
 # hub boss, centre cap, five nuts on the bolt circle between the petals
 tube((F-side*.045,0,0),(F-side*.022,0,0),.052,forged,24)
 tube((F-side*.022,0,0),(F-side*.018,0,0),.035,anod,20)
 ring((F-side*.020,0,0),X,.036,.003,forged,20,4)
 for i in range(5):
  a=T*(i+.5)/5;c=(Y*cos(a)+Z*sin(a))*.066
  tube(X*(F-side*.040)+c,X*(F-side*.017)+c,.0105,nutm,6);tube(X*(F-side*.017)+c,X*(F-side*.015)+c,.006,nutm,6)
 # valve
 c=(Y*cos(.3)+Z*sin(.3))*(rr*.9);tube(X*(F-side*.016)+c,X*(F+side*.002)+c,.004,blk,6)
 # the brake disc behind the spokes (it turns with the wheel): face, vented edge, dark hat
 di=-side*.012
 tube((di-side*.012,0,0),(di+side*.012,0,0),.150,discm,40)
 tube((di-side*.004,0,0),(di+side*.004,0,0),.1505,soot,40,cap=False)
 tube((di+side*.012,0,0),(di+side*.03,0,0),.085,soot,24)
def caliper(front,side):
 # fixed four-pot caliper on the hub (steers, never turns), behind the axle and a little up
 di=-side*.012;a=pi*(.86 if front else .80);e=Y*cos(a)+Z*sin(a);t=Y*-sin(a)+Z*cos(a)
 rows=[]
 for k in range(9):
  b=a+(k/8-.5)*.62;u=Y*cos(b)+Z*sin(b)
  rows.append([X*(di-side*.034)+u*.112,X*(di-side*.034)+u*.160,X*(di+side*.032)+u*.160,X*(di+side*.032)+u*.112])
 for j in range(3):grid([r[j:j+2] for r in rows],calm,smooth=False)
 for j in (0,8):B.patch(rows[j],[(0,1,2,3)],calm,False)
 # bridge bolts
 for k in (-1,1):
  b=a+k*.22;u=Y*cos(b)+Z*sin(b);tube(X*(di-side*.04)+u*.152,X*(di+side*.04)+u*.152,.006,nutm,6)
car=pivot('CAR • line and heading')
body=pivot('911 • sprung chassis',car)
carwheels=[]
for s in [-1,1]:
 for a in [-1,1]:
  y=-1.165 if a<0 else 1.106
  fuchs(a>0,s)
  swivel=pivot('Hub • '+('front' if a>0 else 'rear'),car,(s*(.71 if a<0 else .687),y,.318))
  w=done('Fuchs • five spoke',swivel);carwheels.append((w,swivel,a))
  caliper(a>0,s);done('@caliper',swivel)
# Bodywork stations. Width at the belt, centre of deck, wing crown
stations=[(-2.02,.663,.633,.63),(-1.99,.72,.676,.68),(-1.88,.786,.722,.729),(-1.65,.842,.758,.785),(-1.38,.869,.779,.822),(-1.16,.876,.79,.834),(-.89,.848,.797,.825),(-.62,.802,.806,.804),(-.41,.793,.812,.793),(.25,.79,.815,.795),(.58,.798,.808,.808),(.85,.826,.79,.835),(1.1,.835,.765,.845),(1.38,.825,.73,.838),(1.7,.805,.675,.822),(1.88,.79,.635,.804),(1.916,.787,.625,.79),(1.95,.778,.615,.705),(1.99,.755,.60,.61),(2.03,.72,.578,.515),(2.056,.69,.55,.46)]
def slope(i,k):
 # Catmull-Rom tangent, limited so the panels never overshoot a station
 n=len(stations);a=stations[max(0,i-1)];p=stations[i];b=stations[min(n-1,i+1)]
 g=(b[k]-a[k])/(b[0]-a[0])
 for u,v in ((a,p),(p,b)):
  if u is not v:
   sl=(v[k]-u[k])/(v[0]-u[0])
   if sl*g<=0:return 0
   g=math.copysign(min(abs(g),3*abs(sl)),g)
 return g
def val(y,k):
 for i in range(len(stations)-1):
  p,q=stations[i:i+2]
  if y<=q[0]:
   d=q[0]-p[0];t=sat((y-p[0])/d)
   return lerp(p[k],q[k],t*t*(3-2*t))+(t*(1-t)**2*slope(i,k)-t*t*(1-t)*slope(i+1,k))*d
 return stations[-1][k]
def hull(y,s):
 w=val(y,1);z=val(y,2);f=val(y,3)
 d=min(abs(y+1.165),abs(y-1.106))
 bot=.183
 if d<.37:bot=.304+.36*sqrt(max(0,1-(d/.37)**2))
 bot=max(bot,(.40 if y>0 else .33)*step(1.72,1.95,abs(y)))
 shape=[(.0,z),(.33,z-.005),(.54,z-.014),(.615,z-.021),(.68,z*.76+f*.24-.011),(.74,z*.27+f*.73-.006),(.813,f),(.865,f-.006),(.916,f-.028),(.955,f-.066),(.982,f-.118)]
 shape=[(k,max(h,bot+.028+(1-k)*.06)) for k,h in shape]
 for t,r in [(.12,1),(.4,1.002),(.78,.986),(.94,.963),(1,.944)]:
  shape.append((lerp(r,1.009,step(.46,.34,d)*t)*(1-t*(.06*step(1.58,1.74,y)+.2*step(1.86,2.056,y))),lerp(shape[10][1],bot,t)))
 return [(s*w*k,y,h) for k,h in shape]
ys=sorted(set([round(-2.02+i*4.076/92,6) for i in range(93)]+[p+a*d for p in [-1.165,1.106] for a in [-1,1] for d in [.371,.37,.362,.34,.30,.267]]))
for s in [-1,1]:
 rows=[hull(y,s) for y in ys]
 # detail: the left half (s<0) was wound inside out, so its normals pointed into the car and it took its light from the wrong side
 grid([row for row in rows if row[0][1]<-1.50],cherry,rev=s<0)
 grid([row for row in rows if row[0][1]>.625],cherry,rev=s<0)
 grid([row[4:] for row in rows if -1.59<row[0][1]<.7],cherry,rev=s<0)
 for cy in [-1.165,1.106]:
  arc=[V(q[-1]) for y,q in zip(ys,rows) if abs(y-cy)<.3715]
  grid([[p,p-X*.17*s] for p in arc],blk,rev=s<0)
  path3(arc,.013,cherry,7)
 for row in [rows[0],rows[-1]]:
  grid([row,[(x,y,.4 if y>0 else .33) for x,y,z in row]],cherry, smooth=False)
 pipe([(s*val(y,1)*.617,y,val(y,2)-.02) for y in ys if .66<y<2.0],.003,blk,5)
 pipe([V(q)+Z*.001 for q in hull(2.0,s)[:4]],.003,blk,5)
 pipe([(s*val(y,1)*.63,y,val(y,2)-.02) for y in ys if y< -1.58],.004,blk,5)
 # detail: the engine lid's front and rear edges (its sides are the line above), with round corners
 for y0,y1 in ((-1.598,-1.585),(-1.968,-1.982)):
  pts=[on_top(s*val(y0,1)*.62*t,y0+(y1-y0)*max(0,(t-.86)/.14)**2) for t in [i/12 for i in range(13)]]
  pipe(pts,.0026,gap,4)
 # Sills, door seams, rub moulding and handle
 box((s*.77,-.03,.207),(.061,1.508,.082),blk)
 box((s*.769,-.03,.263),(.048,1.493,.025),cherry)
 for y in [-.45,.631]:
  pipe([(s*(val(y,1)*r+.003),y,.261+t*.53) for t,r in [(0,.983),(.57,1.004),(.81,.993),(.96,.958),(1,.88)]],.0045,'2b1018')
 ball((s*.799,-.291,.693),(.019,.09,.019),blk)
 tube((s*.817,-.369,.698),(s*.819,-.232,.698),.012,polish)
 # detail: lock cylinder on the door handle, a dark recess round its base
 tube((s*.811,-.222,.698),(s*.826,-.222,.698),.0085,polish,10);tube((s*.826,-.222,.698),(s*.8275,-.222,.698),.0045,blk,8)
 ball((s*.806,-.300,.684),(.014,.084,.010),gap,12,6,k=.6)
 tube((s*.707,.464,.791),(s*.89,.398,.875),.027,blk,10)
 ball((s*.913,.412,.897),(.111,.059,.067),cherry,16,10,k=.56)
 # detail: the mirror glass sits in a black rubber rim inside the housing (was a chrome lozenge standing proud); a foot on the door
 ball((s*.913,.357,.897),(.100,.006,.058),blk,24,6,k=.55);ball((s*.913,.352,.897),(.088,.004,.048),mirr,24,6,k=.55)
 ball((s*.79,.452,.80),(.016,.045,.03),blk,10,6,k=.6)
box((0,0,.345),(1.128,3.96,.36),blk)
# Impact bumpers. One section swept round a squared plan curve, so bar, valance and lenses share the corner
def th(x,a,k=.46):return acos(sat(x/a)**(1/k))
def band(a,yc,b,prof,m,sg=1,t0=0,t1=pi,s=1,n=48,k=.46):
 grid([[(s*(a+d)*power(cos(lerp(t0,t1,i/n)),k),yc+sg*(b+d)*power(sin(lerp(t0,t1,i/n)),k),z) for i in range(n+1)] for d,z in prof],m,rev=(sg<0)!=(s<0))
FA=.775;RA=.83
# front: valance, bar, top shelf, chin lip
for prof,m in [([(-.085,.168),(-.06,.176),(-.045,.20),(-.036,.27),(-.036,.34),(-.04,.372)],cherry),([(-.04,.372),(.022,.376)],cherry),([(.022,.376),(.036,.385),(.042,.41),(.043,.47),(.038,.497),(.024,.512)],cherry),([(.024,.512),(-.05,.522),(-.16,.528)],cherry),([(-.105,.148),(-.058,.153),(-.05,.166),(-.066,.176)],blk)]:
 band(FA,1.66,.45,prof,m)
band(FA,1.66,.45,[(.042,.426),(.053,.431),(.053,.459),(.043,.464)],blk,t0=th(.48,FA+.05),t1=pi-th(.48,FA+.05))
VA=FA-.036
band(VA,1.66,.414,[(.003,.212),(.004,.26),(.003,.308)],blk,t0=th(.34,VA),t1=pi-th(.34,VA))
for z in [.236,.26,.284]:band(VA,1.66,.414,[(.006,z-.005),(.011,z),(.006,z+.005)],iron,t0=th(.33,VA),t1=pi-th(.33,VA))
# rear
for prof,m in [([(-.075,.20),(-.045,.206),(-.034,.225),(-.03,.27),(-.034,.305)],cherry),([(-.034,.305),(.022,.309)],cherry),([(.022,.309),(.036,.318),(.042,.34),(.043,.435),(.038,.462),(.024,.476)],cherry),([(.024,.476),(-.05,.484),(-.2,.488)],cherry),([(.042,.376),(.053,.381),(.053,.413),(.043,.418)],blk)]:
 band(RA,-1.66,.45,prof,m,-1)
for a in [-1,1]:
 for s in [-1,1]:
  # bellows between bar and arch
  A=FA if a>0 else RA;zc=.445 if a>0 else .392
  box((s*(A+.004),a*1.612,zc),(.05,.096,.094),'08070c')
  for j in range(5):box((s*(A+.014),a*(1.574+j*.019),zc),(.05,.008,.104),blk)
  if a==1:
   A=FA+.05
   band(FA,1.66,.45,[(.04,.402),(.047,.406),(.047,.48),(.04,.484)],iron,1,th(.775,A),th(.47,A),s,14)
   band(FA,1.66,.45,[(.046,.41),(.052,.416),(.052,.47),(.046,.476)],amber,1,th(.77,A),th(.58,A),s,12)
   band(FA,1.66,.45,[(.046,.41),(.052,.416),(.052,.47),(.046,.476)],'d8cfb6',1,th(.574,A),th(.478,A),s,5)
   band(VA,1.66,.414,[(.003,.222),(.004,.258),(.003,.294)],iron,1,th(.62,VA),th(.44,VA),s,8)
   band(VA,1.66,.414,[(.006,.229),(.009,.258),(.006,.287)],'cfc59f',1,th(.61,VA),th(.45,VA),s,8)
  else:
   ball((s*.391,-2.138,.392),(.066,.07,.125),blk,16,12,k=.43)
   band(RA-.03,-1.66,.42,[(.002,.232),(.003,.264)],'922033',-1,th(.66,RA-.03),th(.52,RA-.03),s,6)
# Rear fascia
ball((0,-1.94,.555),(.79,.113,.113),blk,36,12,k=.38)
ball((0,-1.967,.562),(.778,.103,.088),'9f1017',36,12,k=.30)
box((0,-2.071,.561),(.923,.009,.138),'c01a26')
label('Rear reflector script','P O R S C H E',(0,-2.082,.555),.072,'190f17',body,font='Arial Bold.ttf',spacing=1.18)
box((0,-2.165,.326),(.398,.022,.19),iron);box((0,-2.179,.325),(.375,.008,.17),'e4d5b6')
label('Plate • state','California',(0,-2.185,.377),.037,'a32a31',body,font='Times New Roman Italic.ttf')
label('Plate • XIII','XIII',(0,-2.186,.304),.129,'172139',body,font='DIN Alternate Bold.ttf',spacing=1.25)
# detail: stainless tip with a rolled lip and a sooty inside (the polished tip burned to white in the chase camera)
tube((-.523,-1.868,.137),(-.523,-2.176,.137),.064,exh,24)
ring((-.523,-2.176,.137),Y,.0595,.0048,exh,28,6)
tube((-.523,-2.172,.137),(-.523,-2.181,.137),.054,soot,24)
stop=neon('Rear lamps • ignition','ff2913',1)
animatePower(stop,[(0,.27),(10.39,.27),(10.47,2.4),(20.9,2.4),(21,.97),(28.2,1),(28.46,2.34),(28.9,1)])
headlamp=neon('911 • halogen','ffedbf',.2)
animatePower(headlamp,[(0,.17),(20.05,.17),(20.16,4.1),(20.32,2.94)])
for s in [-1,1]:
 box((s*.589,-2.075,.563),(.247,.028,.137),stop,R(z=s*.056))
 for j in range(5):box((s*.589,-2.092,.511+j*.026),(.25,.009,.005),'86222a',R(z=s*.056))
 # Round sloped buckets
 d=V((s*.11,.918,.38)).normalized();p=V((s*.645,1.965,.68))
 tube(p-d*.2,p,.108,cherry,38,.135);ring(p,d,.127,.0095,polish,44)
 tube(p-d*.01,p+d*.003,.119,iron,40)
 ball(p+d*.003,(.117,.034,.117),headlamp,32,12,R(x=.391,z=-s*.115))
 u,v=perp(d)
 for j in range(-4,5):
  pipe([p+u*j*.023+v*(i*.115*sqrt(1-(j*.023/.117)**2))+d*(.004+.034*sqrt(max(0,1-(j*.023/.117)**2)*max(0,1-i*i))) for i in [-1,-.8,-.4,0,.4,.8,1]],.0011,flute,4)
 # detail: a ring of prisms half way in the lens (a dark seam or a chrome bulb shield read as an eye at night)
 ring(p+d*.026,d,.072,.0016,flute,36,4)
ball((0,1.9,val(1.9,2)+.002),(.03,.04,.006),gold,10,5,R(x=-.3))
# detail: the fuel filler flap on the left front wing
pipe([on_top(-.565+.046*cos(T*i/24),.95+.046*sin(T*i/24)) for i in range(25)],.0022,gap,4)
# Engine grille and deck crest
for i in range(12):
 y=-1.834+i*.02
 ball((0,y,val(y,2)+.012),(.444,.009,.008),blk,20,7,R(x=.157),.48)
for s in [-1,1]:
 path3([(s*.456,y,val(y,2)+.007) for y in [-1.85,-1.763,-1.701,-1.61]],.007,iron,6)
 for x,c in [(.49,'f2d2a7'),(.715,'ff7a1c')]:
  box((s*x,-2.101,.558),(.041,.006,.113),amber if c=='ff7a1c' else c)   # detail: the indicator is a lamp (id 7): amber at night
 # detail: a black frame round each tail lamp unit
 for dz in (-.071,.071):box((s*.589,-2.093,.563+dz),(.262,.010,.007),blk,R(z=s*.056))
 for dx in (-.128,.128):box((s*(.589+dx),-2.093,.563),(.007,.010,.149),blk,R(z=s*.056))
 box((s*.59,-2.099,.488),(.272,.009,.009),blk)
 for x in [.454,.516,.686,.74]:
  box((s*x,-2.104,.558),(.006,.008,.132),blk)
 for z,d,m in [(.341,.014,blk),(.35,.004,iron)]:
  path3([(s*(val(y,1)+.007),y,z) for y in [-.739,-.62,-.36,0,.253,.58,.704]],d,m,7)
 ball((s*.825,.673,.633),(.008,.041,.014),amber,14,6)
label('Deck • badge','Carrera',(0,-1.85,.741),.079,'dec9ae',body,rot=(.28,0,0),font='Times New Roman Italic.ttf')
done('911 • continuous bodywork and trim',body)
# Greenhouse. Oblique pillars, vent windows, steel window surrounds
def bez(p,q,r,s,t):return V(p)*(1-t)**3+V(q)*3*t*(1-t)**2+V(r)*3*t*t*(1-t)+V(s)*t**3
def roofline(s,t):return bez((.654*s,-1.594,.794),(.561*s,-.594,1.431),(.577*s,-.33,1.296),(.573*s,.17,1.25),t)
def arch(s,t):
 return roofline(s,t) if t<=1 else lerp(roofline(s,1),V((.682*s,.717,.795)),t-1)
def crossarc(t,u):
 p=arch(1,t);return V((p.x*u,p.y+(u*u-1)*(.08-.113*step(.42,.69,t)),p.z+(.054-.02*step(1.26,1.55,t))*(1-u*u)))
grid([[crossarc(0,(i-12)/12) for i in range(25)],[(.654*(i-12)/12,-1.672,.732) for i in range(25)]],cherry)
for a,b,m in [(0,.15,cherry),(.51,1,cherry),(1,1.995,glass)]:
 grid([[crossarc(t/20*(b-a)+a,(i-12)/12) for i in range(25)]for t in range(21)],m)
# Backlight set into the roof skin, leaving body colour pillars either side
def ub(t):return .79*max(0,1-abs((t-.33)/.19)**5)**.2
tt=[.33+.19*sin((j/28-.5)*pi) for j in range(29)]
grid([[crossarc(t,ub(t)*(i-8)/8) for i in range(17)] for t in tt],glass)
for sg in [-1,1]:
 grid([[crossarc(t,sg*lerp(1,ub(t),i/6)) for i in range(7)] for t in tt],cherry,rev=sg>0)
 path3([crossarc(t,sg*ub(t))+Z*.003 for t in tt],.011,blk,6)
for s in [-1,1]:
 ts=[j/64 for j in range(65)]+[1.32,1.7,2]
 rim=[arch(s,t) for t in ts];belt=[V((.687*s,p.y,.798)) for p in rim]
 # Rear quarter light closes to a point ahead of the axle; door and screen glass run rail to belt
 def edge(t):
  q=sat((t-.25)/.375);return .34*(1-q)**2.2,1-.66*(1-q)**5
 rows=[[r,r.lerp(b,edge(t)[0]),r.lerp(b,edge(t)[1]),b] for r,b,t in zip(rim,belt,ts)]
 for k,m in enumerate([cherry,glass,cherry]):grid([row[k:k+2] for row in rows[:41]],m,rev=s<0)
 grid([[row[0],row[3]] for row in rows[40:]],glass,rev=s<0)
 for k in [1,2]:path3([row[k]+X*s*.003 for row in rows[16:41]],.008,blk,6)
 path3(rim,.03,cherry,10);path3(belt,.019,blk,8)
 path3([p+X*s*.014-Z*.018 for p in rim[40:]],.01,blk,7)
 for t in [.625,1.762]:
  p=arch(s,t);tube(p,(.687*s,p.y-.032,.792),.019 if t!=.625 else .031,blk,8)
  if t==.625:tube(p+X*.02*s,(.702*s,p.y-.032,.792),.018,cherry,8)
 for a,b in [(-1.6,-.63),(-.63,.63),(.63,.718)]:
  grid([[(s*.686,y,.797),(s*val(y,1)*.89,y,.794)] for y in (a,b)],cherry)
for t in [1,1.995]:
 path3([crossarc(t,(i-12)/12) for i in range(25)],.019,blk,7)
 path3([crossarc(t,(i-12)/12)+Z*.013 for i in range(25)],.011,cherry,7)
for xx in [-.57,0]:
 tube((xx,.717,.846),(xx+.464,.70,.84),.011,blk)
done('911 • arc roof, glass, seals and wipers',body)
box((0,.646,.76),(1.32,.27,.149),blk);box((0,-1.006,.69),(1.33,.52,.09),blk)
for s in [-1,1]:
 ball((.348*s,-.464,.682),(.234,.096,.376),leather,18,12,R(x=.14),.52)
 ball((.348*s,-.478,1.011),(.144,.071,.129),leather,18,10,k=.54)
 ball((.347*s,-.12,.411),(.247,.353,.081),leather,k=.56)
box((.0,.071,.487),(.191,.59,.15),leather)
tube((0,.163,.527),(0,.135,.69),.015,iron);ball((0,.135,.69),(.034,.035,.041),carbon)
for j in range(5):
 x=-.34+(j-2)*.113;box((x,.52,.814),(.111,.084,.11),blk)
 panel((x,.474,.813),X*.105,Z*.105,material('VDO %d'%j,'ffffff',tex='dial',glow=.72))
for s in [-1,1]:
 box((s*.66,-.336,.582),(.095,1.97,.386),blk)
 box((s*.641,.0,.752),(.056,1.44,.04),leather)
 box((s*.641,-.117,.683),(.083,.45,.042),leather)
# detail: the cabin. A hooded binnacle over the five gauges with chrome bezels, a padded dash roll, the radio and vents,
# a booted gear lever, the handbrake, door cards with armrests, pulls and pockets, the two small rear seats, pleats on the cushions
bez=lambda t:V((0,.60,.835))*(1-t)**3+V((0,.585,.925))*3*t*(1-t)**2+V((0,.47,.94))*3*t*t*(1-t)+V((0,.452,.882))*t**3
hood=[[V((x,bez(t).y,bez(t).z)) for t in [i/8 for i in range(9)]] for x in [-.64+.6*j/14 for j in range(15)]]
grid(hood,dashv)
for e in (hood[0],hood[-1]):grid([e,[V((p.x,.60,.80)) for p in e]],dashv,smooth=False)
for j in range(5):
 x=-.34+(j-2)*.113;ring((x,.4705,.813),Y,.051,.0035,polish,28,4)
tube((-.66,.49,.84),(.66,.49,.84),.028,dashv,14)
box((0,.585,.60),(.20,.10,.18),dashv);box((0,.532,.645),(.178,.006,.048),'2a2a30')
for x in (-.07,.07):tube((x,.531,.645),(x,.518,.645),.009,metal,10)
for z in (.585,.600,.615):box((0,.531,z),(.15,.005,.004),'0a0a0c')
for x in (-.16,.16):
 for z in (.80,.815,.83):box((x,.505,z),(.10,.006,.004),'0a0a0c')
ball((0,.163,.522),(.05,.05,.028),leather,14,8,k=.6)
ball((0,.135,.69),(.036,.037,.043),carbon,14,10)
tube((-.075,-.16,.47),(-.075,.06,.55),.012,blk,8);ball((-.075,.06,.55),(.016,.04,.016),leather,10,6)
for s in [-1,1]:
 box((s*.598,-.08,.635),(.04,.42,.045),leather)
 tube((s*.585,-.27,.70),(s*.585,-.12,.70),.008,polish,8)
 for y in (-.27,-.12):tube((s*.585,y,.70),(s*.605,y,.70),.007,polish,6)
 box((s*.606,.20,.44),(.022,.52,.11),'1a1820');box((s*.596,.20,.50),(.006,.52,.008),polish)
 box((s*.600,.16,.705),(.012,.05,.022),polish)
 for t in range(-2,3):
  x=s*.347+t*.07
  pipe([(x,-.44,.494),(x,-.12,.494),(x,.20,.49)],.0022,'3b2c2a',4)
done('911 • leather interior and transmission',body)
steering=pivot('Steering column',body,(-.337,.331,.817))
steering.rotation_euler.x=-.39
ring(O,Y,.172,.016,leather,42,8)   # detail: a leather rim, horizontal spokes and a padded boss
box(O,(.231,.035,.093),leather)
for s in (-1,1):tube((s*.11,0,.012),(s*.168,0,.02),.011,blk,7)
ball((0,-.022,0),(.085,.02,.06),blk,16,6,k=.6)
for s in (-1,1):tube((s*.04,0,-.025),(s*.087,0,-.142),.023,blk,7)
tube(O,Y*.24,.032,blk,12)
done('911 • steering wheel',steering)
saddle=material('Caramel hide','98664a',.04)
for s in [-1,1]:
 x=s*.346
 ball((x,-.468,1.036),(.164,.085,.133),saddle,28,18,k=.48)
 ball((x,-.424,.696),(.253,.105,.345),saddle,24,16,R(x=.14),.46)
 for i in range(-3,4):
  pipe([(x+i*.046,-.297,.541),(x+i*.046,-.334,.76),(x+i*.046,-.359,.953)],.0022,'462b22',6)
 for k in [-1,1]:
  ball((x+k*.192,-.35,.743),(.051,.08,.288),saddle,16,12,R(x=.14),.68)

 box((s*.64,-.13,.707),(.061,1.29,.059),'582c1d')
 box((s*.666,-.07,.788),(.04,1.34,.008),metal)
 box((s*.651,-.136,.527),(.065,1.30,.229),saddle)
 for yy in [-.598,-.55,.362]:
  box((s*.631,yy,.931),(.018,.015,.28),blk,R(y=-.151*s))
 for side in [-1,1]:
  path3([(x+side*u,v,z) for u,v,z in [(.12,-.403,.931),(.149,-.415,.952),(.16,-.43,1.059),(.137,-.422,1.132),(.105,-.415,1.155),(0,-.412,1.164)]],.003,'603f35',6)
  tube((x+side*.077,-.46,.862),(x+side*.077,-.46,.957),.009,metal)
# detail: the two small rear seats and the parcel shelf behind them, in the same hide with pleats
for s in [-1,1]:
 ball((s*.33,-1.02,.745),(.23,.20,.045),saddle,18,8,k=.55)
 ball((s*.33,-1.19,.82),(.22,.055,.11),saddle,18,10,R(x=-.30),.55)
 for t in range(-2,3):pipe([(s*.33+t*.075,-1.155,.77),(s*.33+t*.075,-1.21,.90)],.002,thread,4)
done('Club leather',body)
