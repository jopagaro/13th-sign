makecol('03 • New casting')
tan=material('Skin • warm','ac6e50',.012,skin=True)
ivory=material('Ivory leather','e5d8c3',.044)
navy=material('Navy wool','202135',.014)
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
    if f:y-=27*m
    else:y+=21*max(c,0)*step(171,294,p)
   if not f and p<258:
    k=.0020*sin(12*t+p*.019)*sin(t*3-p*.012);z+=k;y+=k/scale
   if c<0 and p>pix:z+=.044*(-c)*step(pix,520,p)
   row.append((x*scale,y*scale*(1.46 if f else 2.03) if y<0 else y*scale,z))
   px=cx-x;py=p
   if c<0:
    if f:px=cx-sin(t)*min(w,194);py=min(p*.34+37,158)
    else:px=448-sin(t)*min(w,129);py=45+p*.18+7*sin(t*9)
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
   # fine locks over the temples
   for jj in range(5):
    a=.069+.004*jj
    path3([(k*(a-.017),.037,.099-.011*jj),(k*(a+.003),.03,.074-.011*jj),(k*(a+.008),.011,.052-.011*jj),(k*(a+.006),-.009,.036-.011*jj)],[.0006,.0044,.0035,.00015],'2c1913',5)
 done('Vera • shell and face' if f else 'Driver • head',parent)
def jacket(f,par):
 data=([(0,.143,.115,883),(.22,.134,.097,880),(.338,.16,.119,806),(.401,.184,.094,725),(.419,.179,.085,686),(.44,.147,.071,644),(.46,.078,.064,615),(.49,.068,.058,562),(.511,.05,.054,557)] if f else
 [(0,.149,.11,881),(.23,.169,.126,879),(.29,.181,.126,809),(.345,.195,.121,738),(.403,.214,.107,686),(.443,.207,.095,649),(.47,.157,.078,622),(.488,.107,.074,580),(.51,.103,.075,545),(.528,.092,.068,505),(.542,.072,.064,481),(.549,.058,.055,466)])
 rows=[];uvs=[]
 for z,w,d,py in data:
  row=[];uv=[]
  for j in range(-36,37):
   t=j*pi/36;x=w*sin(t);c=cos(t)
   lean=step(.418,.52,z)
   dz=-.037*lean*max(0,c)**5
   r=d*power(c,.8)+.005*sin(t*12+z*15)*max(0,c)*step(.42,.31,z)
   row.append((x,r,z+dz))
   if c<0:px=1481+99*cos(t*2) if f else 183+67*cos(t*2);p=740+100*z
   else:
    px=(1334 if f else 448)-x*(1860 if f else 1930)
    p=max(py, (598 if f else 496)+max(0,abs(x)-.055)*1160)
   uv.append((px/1774,1-min(883,p)/887))
  rows.append(row);uvs.append(uv)
 grid(rows,atlas,lambda i,j:uvs[j][i])
 done('Vera • ivory moto' if f else 'Driver • quarter zip',par)
driverhead=pivot('D',body)
riderhead=pivot('V',frame)
face(driverhead,False);face(riderhead,True)
shield=pivot('Visor',riderhead,(0,0,.044))
rows=[]
for j in range(10):
 rows.append([(.122*sin(t),(.102+.003*sin(j*.39))*cos(t),(-.112+.109*j/9)*(.69+.31*cos(t))) for t in [i*pi/48 for i in range(-24,25)]])
grid(rows,glass);path3(rows[0],.0018,iron);path3(rows[-1],.002,blk)
done('Visor lens',shield)
pony=pivot('Ponytail',riderhead,(0,-.091,-.067))
for k in range(8):
 dx=.016*cos(k*2.4);dy=.016*sin(k*2.4)
 path3([(dx/2,dy,-.002),(dx,-.054+dy,-.017),(dx*1.5,-.076+dy,-.103),(dx*.97,-.11+dy,-.172),(dx+.025,-.121,-.27+.005*k)],[.014,.016,.015,.008,.0002],'2e1916',6)
done('Tress',pony)
