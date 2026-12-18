makecol('03 • New casting')
tan=material('Skin • warm','ac6e50',.012,skin=True)
ivory=material('Ivory leather','ddcaac',.044)
navy=material('Navy wool','191926',.014)
oxford=material('Pale blue Oxford','859cc0',.011)
blackjean=material('Riding trousers','312b38',.023)
collar=material('Ribbed cuffs','1a1c33',.014)
atlas=material('Crest / leathers','ffffff',tex='actors')
male=material('Driver face','ffffff',tex='actors')
female=material('Visor up','ffffff',tex='actors')
def face(parent,f):
 # facial sections: pixel row, half-width, depth of facial plane, temple, rear skull
 data=([(9,8,3,-6,-9),(21,84,51,-2,-50),(47,137,96,0,-84),(86,177,129,0,-114),(130,203,154,0,-127),(182,220,165,0,-134),(224,229,167,0,-139),(246,230,165,0,-140),(261,230,141,0,-145),(295,228,140,0,-145),(335,225,140,0,-146),(386,217,143,3,-141),(418,208,152,7,-135),(431,203,180,12,-128),(445,199,180,12,-121),(490,180,172,17,-100),(522,153,156,24,-78),(555,107,143,40,-41),(580,54,123,65,1),(587,19,98,77,46)] if f else
 [(7,10,0,0,0),(18,63,28,2,-38),(39,114,55,3,-60),(65,154,78,-1,-81),(122,182,99,-3,-101),(157,193,106,-6,-111),(183,198,84,-6,-117),(213,196,82,-7,-121),(260,186,83,-10,-119),(288,173,76,-12,-117),(311,169,79,-12,-114),(340,162,80,-12,-106),(371,148,77,-12,-94),(399,136,77,-9,-78),(423,128,78,-4,-62),(445,117,77,5,-43),(468,92,78,22,-18),(494,61,81,46,25),(510,40,79,56,48),(515,16,72,64,61)])
 pix=330 if f else 289;cx=1334 if f else 449; scale=.000511 if f else .000488
 rows=[];uvs=[]
 for p in sorted(set([d[0] for d in data]+list(range(14,data[-1][0],6)))):
  w,h,mid,back=[interp([(q[0],q[k]) for q in data],p) for k in range(1,5)]
  row=[];uv=[]
  for j in range(-48,49):
   t=j*pi/48;c=cos(t);x=w*sin(t);z=(pix-p)*scale;y=mid+(h-mid)*max(c,0)**(.88 if f else .69)+max(-c,0)*(back-mid)
   if c>0:
    u=abs(x*scale);v=z
    m=(step(.071,.052,u)*step(.037,.026,v)*step(-.05,-.039,v)) if f else step(.084,.062,u)*step(.06,.034,v)
    y+=m*((.016*ga((v+.030)/.021)+.01*ga((v+.004)/.031))*ga(u/.009)+.010*ga((v+.041)/.007)*ga(u/.013)-.0052*ga((u-.031)/.017)*ga(v/.011)+.0046*ga((u-.033)/.022)*ga((v+.021)/.013)+.004*ga((u-.027)/.023)*ga((v-.011)/.007)+.0028*ga(u/.022)*ga((v+.063)/.004)+.003*ga(u/.019)*ga((v+.071)/.004)-.002*ga(u/.019)*ga((v+.079)/.005))/scale
    if f:y-=19*m
    else:y+=21*max(c,0)*step(171,294,p)
   if not f and p<258:
    k=.0020*sin(12*t+p*.019)*sin(t*3-p*.012);z+=k;y+=k/scale
   if c<0 and p>pix:z+=.044*(-c)*step(pix,520,p)
   row.append((x*scale,y*scale*(1.46 if f else 1.92) if y<0 else y*scale,z))
   px=cx-x;py=p
   if c<0:
    if f:px=cx-sin(t)*min(w,194);py=min(p*.34+37,158)
    else:px=448-sin(t)*min(w,129);py=51+p*.16+7*sin(t*9)
   uv.append((px/1774,1-py/887))
  uvs.append(uv);rows.append(row)
 grid(rows,female if f else male,lambda i,j:uvs[j][i])
 if f:
  for k in (-1,1):
   tube((k*.11,.015,.047),(k*.121,.015,.047),.016,iron,24)
   ring((k*.122,.015,.047),X,.013,.0013,polish,22)
   tube((k*.121,.015,.047),(k*.122,.015,.047),.008,blk,16)
 else:
  for k in (-1,1):
   # Helix and sideburns break the straight silhouette in reverse angles.
   ball((k*.079,-.001,-.012),(.010,.014,.024),'ad7055',14,9,R(y=.18*k))
   ball((k*.087,.003,-.012),(.0025,.007,.015),'874838')
   path3([(k*.084,.005,-.028),(k*.089,-.007,-.017),(k*.09,-.009,.001),(k*.087,.001,.009),(k*.086,.01,.004)],.0024,'c88760',6)
   for j in range(10):
    a=1.83+j*.14
    def lock(r,z,d):return (k*r*sin(a+d),r*1.29*cos(a+d)-.009,z)
    path3([lock(.086,.046,.07),lock(.081,.01,.14),lock(.074,-.022,.18),lock(.057,-.041+.006*sin(j*4),.15)],[.0008,.006,.007,.0003],['352219','291916','422b21'][j%3],6)
   # fine locks over the temples
   for jj in range(5):
    a=.069+.004*jj
    path3([(k*(a-.017),.037,.099-.011*jj),(k*(a+.003),.03,.074-.011*jj),(k*(a+.008),.011,.052-.011*jj),(k*(a+.006),-.009,.036-.011*jj)],[.0006,.0044,.0035,.00015],'2c1913',5)
 done('Vera • shell and face' if f else 'Driver • head',parent)
def jacket(f,par):
 data=([(-.027,.148,.114,882),(.052,.153,.117,874),(.103,.137,.102,867),(.133,.13,.096,854),(.168,.124,.094,849),(.202,.125,.095,837),(.244,.136,.105,822),(.285,.147,.119,796),(.32,.153,.124,770),(.355,.159,.111,744),(.389,.172,.095,711),(.413,.179,.087,691),(.43,.164,.081,665),(.45,.123,.075,640),(.467,.079,.065,615),(.49,.068,.058,562),(.511,.05,.054,557)] if f else
 [(-.029,.153,.115,882),(.027,.156,.117,880),(.054,.157,.119,877),(.067,.166,.125,870),(.094,.163,.12,861),(.125,.156,.115,852),(.19,.157,.114,829),(.239,.169,.12,807),(.29,.181,.125,775),(.345,.194,.125,738),(.399,.209,.115,694),(.432,.202,.103,666),(.451,.183,.092,645),(.47,.144,.082,622),(.488,.107,.074,580),(.51,.103,.075,545),(.528,.092,.068,505),(.542,.072,.064,481),(.549,.058,.055,466)])
 rows=[];uvs=[]
 for z,w,d,py in data:
  row=[];uv=[]
  for j in range(-36,37):
   t=j*pi/36;x=w*sin(t);c=cos(t)
   lean=step(.418,.52,z)
   dz=-.037*lean*max(0,c)**5
   r=d*power(c,.82)+(.004*sin(t*12+z*15)+.003*sin(45*z+cos(8*t)))*step(.42,.31,z)
   row.append((x,r,z+dz))
   if c<0:
    px=(1434+77*sin(t) if f else 153+56*sin(t))
    p=(825 if f else 817)-z*49+9*cos(t*4+z*5)
   else:
    px=(1334 if f else 448)-x*(2110 if f else 1880)
    p=max(py, (598 if f else 496)+max(0,abs(x)-.055)*1160)
   uv.append((px/1774,1-min(883,p)/887))
  rows.append(row);uvs.append(uv)
 grid(rows,atlas,lambda i,j:uvs[j][i])
 # Collar stand, hem and back panel of each garment.
 if f:
  loft([(.032,.157,.122),(.043,.157,.121),(.046,.155,.12)],blk,32,.84)
  for s in [-1,1]:
   path3([(s*.121,-.006,.158),(s*.135,-.036,.274),(s*.16,-.049,.385),(s*.128,-.061,.442)],.0042,leather,7)
   path3([(s*.034,-.066,.463),(s*.094,-.064,.433),(s*.135,-.069,.398),(s*.172,-.018,.403)],.0048,navy,6)
   path3([(s*.128,-.052,.087),(s*.099,-.068,.178),(s*.112,-.083,.288),(s*.103,-.088,.353)],.003,scarlet,6)
  path3([(0,-.118,.069),(0,-.099,.171),(0,-.107,.232),(0,-.127,.311),(0,-.097,.394),(0,-.068,.46)],.0035,'987658',7)
 else:
  loft([(-.014,.155,.116),(.035,.158,.119),(.041,.159,.12)],collar,40,.87)
  path3([(.202*sin(a),-.108*cos(a),.425-.042*cos(a)) for a in [i*.09 for i in range(-15,16)]],.0023,collar,6)
  for z,r,c in [(.508,.077,'363440'),(.521,.075,'171826'),(.53,.071,'68636d')]:
   path3([(.101*sin(a),-r*cos(a),z-.008*abs(sin(a))) for a in [i*.09 for i in range(-19,20)]],.0025,c,6)
 done('Vera • ivory moto' if f else 'Driver • quarter zip',par)
driverhead=pivot('D',body)
riderhead=pivot('V',frame)
face(driverhead,False);face(riderhead,True)
shield=pivot('Visor',riderhead,(0,0,.044))
rows=[]
for j in range(10):
 rows.append([(.122*sin(t),(.105+.005*sin(j*.39))*cos(t),(-.112+.109*j/9)*(.69+.31*cos(t))) for t in [i*pi/48 for i in range(-24,25)]])
grid(rows,glass);path3(rows[0],.0018,iron);path3(rows[-1],.002,blk)
done('Visor lens',shield)
pony=pivot('Ponytail',riderhead,(0,-.091,-.067))
for k in range(8):
 dx=.016*cos(k*2.4);dy=.016*sin(k*2.4)
 path3([(dx/2,dy,-.002),(dx,-.054+dy,-.017),(dx*1.5,-.076+dy,-.103),(dx*.97,-.11+dy,-.172),(dx+.025,-.121,-.27+.005*k)],[.014,.016,.015,.008,.0002],'2e1916',6)
done('Tress',pony)
