makecol('01 • 911 | Carrera 3.2')
car=pivot('CAR • line and heading')
body=pivot('911 • sprung chassis',car)
carwheels=[]
for s in [-1,1]:
 for a in [-1,1]:
  y=-1.165 if a<0 else 1.106
  wheel(False,a>0,s)
  swivel=pivot('Hub • '+('front' if a>0 else 'rear'),car,(s*(.71 if a<0 else .687),y,.318))
  w=done('Fuchs • five spoke',swivel);carwheels.append((w,swivel,a))
# Bodywork stations. Width at the belt, centre of deck, wing crown
stations=[(-2.02,.663,.633,.63),(-1.99,.72,.676,.68),(-1.88,.786,.722,.729),(-1.65,.842,.758,.785),(-1.38,.869,.779,.822),(-1.16,.876,.79,.834),(-.89,.848,.797,.825),(-.62,.802,.806,.804),(-.41,.793,.812,.793),(.25,.79,.815,.795),(.58,.798,.808,.808),(.85,.826,.776,.835),(1.1,.835,.745,.845),(1.38,.821,.706,.825),(1.76,.793,.626,.797),(1.88,.775,.591,.782),(1.966,.754,.544,.687),(2.026,.697,.505,.572),(2.056,.635,.478,.48)]
def val(y,k):
 for i in range(len(stations)-1):
  p,q=stations[i:i+2]
  if y<=q[0]:
   a=stations[max(0,i-1)];b=stations[min(len(stations)-1,i+2)]
   d=q[0]-p[0];t=sat((y-p[0])/d)
   return lerp(p[k],q[k],t*t*(3-2*t))+(t*(1-t)**2*(q[k]-a[k])/(q[0]-a[0])-t*t*(1-t)*(b[k]-p[k])/(b[0]-p[0]))*d
 return stations[-1][k]
def hull(y,s):
 w=val(y,1);z=val(y,2);f=val(y,3)
 d=min(abs(y+1.165),abs(y-1.106))
 bot=.183
 if d<.37:bot=.304+.36*sqrt(max(0,1-(d/.37)**2))
 bot=max(bot,.315*step(1.72,2,abs(y)))
 shape=[(.0,z),(.33,z-.005),(.54,z-.014),(.615,z-.021),(.68,z*.76+f*.24-.011),(.74,z*.27+f*.73-.006),(.813,f),(.865,f-.006),(.916,f-.028),(.955,f-.066),(.982,f-.118)]
 shape=[(k,max(h,bot+.028+(1-k)*.06)) for k,h in shape]
 for t,r in [(.12,1),(.4,1.002),(.78,.986),(.94,.963),(1,.944)]:
  shape.append((lerp(r,1.009,step(.46,.34,d)*t),lerp(shape[10][1],bot,t)))
 return [(s*w*k,y,h) for k,h in shape]
ys=sorted(set([round(-2.02+i*4.076/92,6) for i in range(93)]+[p+a*d for p in [-1.165,1.106] for a in [-1,1] for d in [.371,.37,.362,.34,.30,.267]]))
for s in [-1,1]:
 rows=[hull(y,s) for y in ys]
 grid([row for row in rows if row[0][1]<-1.50],cherry)
 grid([row for row in rows if row[0][1]>.625],cherry)
 grid([row[4:] for row in rows if -1.59<row[0][1]<.7],cherry)
 for cy in [-1.165,1.106]:
  arc=[V(q[-1]) for y,q in zip(ys,rows) if abs(y-cy)<.3715]
  grid([[p,p-X*.17*s] for p in arc],blk)
  path3(arc,.013,cherry,7)
 for row in [rows[0],rows[-1]]:
  grid([row,[(x,y,.26) for x,y,z in row]],cherry, smooth=False)
 pipe([(s*val(y,1)*.617,y,val(y,2)-.02) for y in ys if y>.66],.003,blk,5)
 pipe([(s*val(y,1)*.63,y,val(y,2)-.02) for y in ys if y< -1.58],.004,blk,5)
 # Sills, door seams, rub moulding and handle
 box((s*.77,-.03,.207),(.061,1.508,.082),blk)
 box((s*.769,-.03,.263),(.048,1.493,.025),cherry)
 for y in [-.63,.631]:
  pipe([(s*(val(y,1)*r+.003),y,.261+t*.53) for t,r in [(0,.983),(.57,1.004),(.81,.993),(.96,.958),(1,.88)]],.0045,'2b1018')
 ball((s*.799,-.451,.693),(.019,.09,.019),blk)
 tube((s*.817,-.529,.698),(s*.819,-.392,.698),.012,iron)
 tube((s*.707,.464,.791),(s*.89,.398,.875),.027,blk,10)
 ball((s*.913,.412,.897),(.111,.059,.067),cherry,16,10,k=.56)
 ball((s*.915,.366,.898),(.097,.013,.054),metal,16,10,k=.55)
box((0,0,.345),(1.128,3.96,.36),blk)
# Front and rear bumper bands wrap around each corner
for a in [-1,1]:
 for z,h,m,d in [(.246,.147,cherry,0),(.161,.033,blk,-.013),(.354,.118,blk,.046),(.445,.066,cherry,.047),(.483,.016,blk,.034)]:
  if a==-1 and z>=.445:continue
  ball((0,a*(1.85+d),z),(.781,.271,h*.52),m,48,10,k=.46)
 for s in [-1,1]:
  for j in range(7):box((s*.802,a*(1.64+j*.028),.38),(.027,.014,.199),blk)
  if a==1:
   box((s*.55,2.156,.375),(.34,.018,.081),iron)
   box((s*.60,2.167,.376),(.226,.008,.067),amber)
   box((s*.433,2.169,.376),(.094,.014,.067),'c6b396')
   box((s*.553,2.114,.235),(.173,.013,.063),'c7b699')
  else:
   ball((s*.391,-2.139,.34),(.089,.087,.149),blk,16,12,k=.43)
   box((s*.566,-2.08,.224),(.137,.03,.052),'922033')
box((0,2.139,.242),(.773,.018,.107),blk)
for j in range(4):box((0,2.154,.202+j*.025),(.765,.008,.006),iron)
# Rear fascia
ball((0,-1.94,.555),(.79,.113,.113),blk,36,12,k=.38)
ball((0,-1.967,.562),(.778,.103,.088),'9f1017',36,12,k=.30)
box((0,-2.071,.561),(.923,.009,.138),'c01a26')
label('Rear reflector script','P O R S C H E',(0,-2.082,.555),.072,'190f17',body,font='Arial Bold.ttf',spacing=1.18)
box((0,-2.165,.326),(.398,.022,.19),iron);box((0,-2.179,.325),(.375,.008,.17),'e4d5b6')
label('Plate • state','California',(0,-2.185,.377),.037,'a32a31',body,font='Times New Roman Italic.ttf')
label('Plate • XIII','XIII',(0,-2.186,.304),.129,'172139',body,font='DIN Alternate Bold.ttf',spacing=1.25)
tube((-.523,-1.868,.137),(-.523,-2.176,.137),.064,polish,24)
tube((-.523,-2.174,.137),(-.523,-2.179,.137),.054,'08060b',24)
stop=neon('Rear lamps • ignition','ff2913',1)
animatePower(stop,[(0,.27),(10.39,.27),(10.47,2.4),(20.9,2.4),(21,.97),(28.2,1),(28.46,2.34),(28.9,1)])
headlamp=neon('911 • halogen','ffedbf',.2)
animatePower(headlamp,[(0,.17),(20.05,.17),(20.16,4.1),(20.32,2.94)])
for s in [-1,1]:
 box((s*.589,-2.075,.563),(.247,.028,.137),stop,R(z=s*.056))
 for j in range(5):box((s*.589,-2.092,.511+j*.026),(.25,.009,.005),'86222a',R(z=s*.056))
 # Round sloped buckets
 d=V((s*.11,.918,.38)).normalized();p=V((s*.645,1.965,.693))
 ball(p-d*.196,(.139,.174,.137),cherry,28,12,R(x=.21))
 tube(p-d*.179,p,.146,cherry,38,.133);ring(p,d,.124,.012,polish,44)
 tube(p,p+d*.008,.114,iron,40);ring(p+d*.009,d,.104,.006,metal)
 ball(p+d*.012,(.11,.022,.11),headlamp,32,12,R(x=.391,z=-s*.115))
 for j in range(-4,5):
  u,v=perp(d);k=sqrt(.106**2-(j*.021)**2)
  a=p+d*.033+u*j*.021
  tube(a-v*k,a+v*k,.0012,metal,5)
ball((0,1.873,.596),(.035,.05,.007),gold,10,5,R(x=-.33))
# Engine grille and deck crest
for i in range(12):
 y=-1.834+i*.02
 ball((0,y,val(y,2)+.012),(.444,.009,.008),blk,20,7,R(x=.157),.48)
for s in [-1,1]:
 path3([(s*.456,y,val(y,2)+.007) for y in [-1.85,-1.763,-1.701,-1.61]],.007,iron,6)
 for x,c in [(.49,'f2d2a7'),(.715,'ff7a1c')]:
  box((s*x,-2.101,.558),(.041,.006,.113),c)
 box((s*.59,-2.099,.488),(.272,.009,.009),blk)
 for x in [.454,.516,.686,.74]:
  box((s*x,-2.104,.558),(.006,.008,.132),blk)
 for z,d,m in [(.341,.014,blk),(.35,.004,iron)]:
  path3([(s*(val(y,1)+.007),y,z) for y in [-.739,-.62,-.36,0,.253,.58,.704]],d,m,7)
 ball((s*.825,.673,.633),(.008,.041,.014),amber,14,6)
 for i in range(6):
  ball((s*.799,1.638+.028*i,.398),(.009,.01,.057),iron,10,6)
for i in range(2):
 box((0,2.162,.197+.109*i),(.766,.012,.009),iron)
label('Deck • badge','Carrera',(0,-1.85,.741),.079,'dec9ae',body,rot=(.28,0,0),font='Times New Roman Italic.ttf')
done('911 • continuous bodywork and trim',body)
# Greenhouse. Oblique pillars, vent windows, steel window surrounds
def bez(p,q,r,s,t):return V(p)*(1-t)**3+V(q)*3*t*(1-t)**2+V(r)*3*t*t*(1-t)+V(s)*t**3
def roofline(s,t):return bez((.654*s,-1.594,.794),(.561*s,-.594,1.431),(.577*s,-.418,1.293),(.573*s,.074,1.256),t)
def arch(s,t):
 return roofline(s,t) if t<=1 else lerp(roofline(s,1),V((.682*s,.717,.795)),t-1)
def crossarc(t,u):
 p=arch(1,t);return V((p.x*u,p.y+(u*u-1)*(.08-.113*step(.42,.69,t)),p.z+(.054-.02*step(1.26,1.55,t))*(1-u*u)))
grid([[crossarc(0,(i-12)/12) for i in range(25)],[(.654*(i-12)/12,-1.672,.732) for i in range(25)]],cherry)
for a,b,m in [(0,.118,cherry),(.118,.554,glass),(.554,1,cherry),(1,1.995,glass)]:
 grid([[crossarc(t/20*(b-a)+a,(i-12)/12) for i in range(25)]for t in range(21)],m)
for s in [-1,1]:
 ts=[j/32 for j in range(33)]+[1.32,1.7,2]
 rim=[arch(s,t) for t in ts];belt=[V((.687*s,p.y,.798)) for p in rim]
 for idx in range(len(ts)-1):grid([[rim[i],belt[i]] for i in (idx,idx+1)],cherry if ts[idx]<.129 else glass)
 path3(rim,.03,cherry,10);path3(belt,.019,blk,8)
 path3([p+X*s*.014-Z*.018 for p in rim],.01,blk,7)
 for t in [.18,.623,1.762]:
  p=arch(s,t);tube(p,(.687*s,p.y-.032,.792),.019 if t!=.623 else .031,blk,8)
  if t==.623:tube(p+X*.02*s,(.702*s,p.y-.032,.792),.018,cherry,8)
 for a,b in [(-1.6,-.63),(-.63,.63),(.63,.718)]:
  grid([[(s*.686,y,.797),(s*val(y,1)*.89,y,.794)] for y in (a,b)],cherry)
for t in [.118,.554,1,1.995]:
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
done('911 • leather interior and transmission',body)
steering=pivot('Steering column',body,(-.337,.331,.817))
steering.rotation_euler.x=-.39
ring(O,Y,.172,.014,blk,42)
box(O,(.231,.035,.093),leather)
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
done('Club leather',body)
