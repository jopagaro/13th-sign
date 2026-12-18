makecol('04 • Performance | articulated rigs')
hips=V((0,-.303,.861));seat=V((-.338,-.199,.521))
trunk=pivot('Vera • hip to shoulders',frame,hips)
torso=pivot('Driver • hip to shoulders',body,seat)
jacket(True,trunk);jacket(False,torso)
ball(hips,(.164,.154,.104),blackjean,22,12)
ball(hips+V((0,-.032,.019)),(.163,.158,.065),leather,22,9)
done('Vera • seat',frame)
ball(seat,(.162,.118,.103),'786655',20,10)
done('Driver • seat',body)
def member(name,par,prof,c):
 if 'arm' in name or 'thigh' in name or 'shin' in name:
  upper='upper' in name
  leg='thigh' in name or 'shin' in name
  F=name.startswith('Vera')
  rows=[]
  for z,x,y in prof:
   w=(.885 if F else 1.065) if not leg else (.946 if F else 1.10)
   if upper and z<.1:w*=.972
   if 'shin' in name and not F:w*=1+.42*step(.49,.89,z)
   def pt(t):
    p=1+.021*sin(6*t+z*6)+.032*sin(4*t-z*4)+.014*sin(t*9+z*3)
    return (w*x*p*cos(t),w*y*p*sin(t),z+.014*sin(t*3+z*7))
   rows.append([pt(i*T/20) for i in range(21)])
  grid(rows,c)
 else:loft(prof,c,16)
 return done(name,par)
def create_limb(f,leg,s):
 par=frame if f else body;slug=('Vera' if f else 'Driver')+(' L ' if s<0 else ' R ')
 if leg:
  c=blackjean if f else '6e6458'
  top=member(slug+'thigh',par,[(-.09,.05,.05),(.025,.09,.08),(.15,.093,.078),(.35,.083,.078),(.71,.066,.061),(.87,.061,.055),(1.01,.059,.053),(1.08,.033,.031)],c)
  if f:
   loft([(.18,.062,.061),(.42,.067,.058),(.49,.059,.055),(.71,.052,.05),(.77,.055,.055),(1,.041,.042)],blk,14)
   loft([(.22,.063,.062),(.29,.066,.063)],ivory,14)
   loft([(.30,.066,.061),(.34,.067,.062)],scarlet,14)
  low=member(slug+'shin',par,[(-.068,.031,.03),(.001,.058,.056),(.25,.056,.053),(.56,.045,.041),(.93,.036,.038),(1.03,.04,.035)],c)
  ball((0,.043,-.03),(.047,.116,.045),blk,16,9,k=.65)
  ball((0,.043,-.065),(.051,.126,.019),tire,16,9,k=.52)
  ball((0,-.012,.017),(.042,.058,.073),leather,12,9)
  if f:ball((s*.041,-.008,.002),(.008,.032,.023),ivory)
  hand=done(slug+'boot',par)
 else:
  c=ivory if f else navy
  if f:
   for a,b,r,d,m in [(.121,.191,.069,.065,navy),(.239,.34,.062,.061,scarlet),(.365,.391,.061,.06,scarlet),(.427,.466,.06,.06,scarlet)]:
    loft([(a,r,r),(b,d,d)],m,24)
   for z,r in [(.534,.057),(.57,.056),(.612,.055),(.654,.054)]:
    loft([(z,r-.003,r-.003),(z+.007,r,r),(z+.017,r-.003,r-.003)],'b79878',20)
   loft([(.67,.052,.053),(.685,.054,.054),(.712,.052,.051)],navy,20)
  else:
   for z,r in [(.77,.064),(.83,.068),(.868,.065)]:
    loft([(z-.036,r-.006,r-.006),(z,r,r),(z+.028,r-.005,r-.005)],navy,22)
  top=member(slug+'upper arm',par,[(-.19,.023,.024),(-.12,.058,.056),(-.047,.072,.07),(.1,.074,.072),(.25,.065,.066),(.43,.064,.063),(.68,.058,.055),(.83,.061,.061),(.89,.054,.054),(1,.053,.052),(1.1,.031,.033)],c)
  loft([(.72,.046,.046),(.79,.044,.044),(.96,.038,.038),(1.025,.037,.036)],blk if f else collar,16)
  if f:
   for z,r,m in [(.735,.046,blk),(.77,.045,scarlet),(.837,.044,iron)]:loft([(z,r,r),(z+.032,r-.001,r-.001)],m,20)
  if not f:loft([(.937,.037,.037),(1.02,.037,.036)],oxford,14)
  low=member(slug+'forearm',par,[(-.107,.027,.028),(-.012,.052,.054),(.1,.059,.057),(.17,.058,.056),(.24,.054,.051),(.49,.051,.05),(.72,.045,.044),(.8,.046,.046),(.87,.032,.032)],c)
  c='27242d' if f else tan
  ball((0,-.002,.009),(.042,.041,.025),c,16,10,k=.68)
  if f:ball((0,-.004,.029),(.037,.032,.011),carbon,18,9)
  for i in range(4):
   x=(i-1.5)*.017
   path3([(x,.008,.022),(x,.035,.019),(x,.046,.009),(x,.044,-.009),(x,.022,-.022)],[.011,.0107,.01,.009,.007],c,8)
   if f:ball((x,.023,.029),(.007,.012,.005),'685247',10,6)
   if f:ball((x,-.005,.034),(.008,.014,.008),iron,8,5)
  path3([(s*-.022,-.028,.008),(s*-.043,-.008,-.009),(s*-.03,.006,-.023)],[.016,.013,.009],c,7)
  hand=done(slug+'hand',par)
 return top,low,hand
limbs={(f,leg,s):create_limb(f,leg,s) for f in (True,False) for leg in (False,True) for s in (-1,1)}
necks={}
for f in [True,False]:
 necks[f]=member('Neck • '+('V' if f else 'D'),frame if f else body,[(-.25,.058,.055),(.54,.052,.05),(1.2,.052,.052)], 'b57e5d' if f else tan)
def connect(o,a,b,t):
 if o.rotation_mode!='QUATERNION':o.rotation_mode='QUATERNION'
 q=(b-a).to_track_quat('Z','Y')
 if q.dot(o.rotation_quaternion)<0:q.negate()
 o.location=a;o.scale=(1,1,(b-a).length);o.rotation_quaternion=q
 key(o,t,('location','scale','rotation_quaternion'))
def solve(t,pieces,p1,p2,pole,r1,r2,rot):
 top,low,hand=pieces
 u=p2-p1;d=u.length;u.normalize()
 v=(pole-u*pole.dot(u)).normalized()
 a=(r1*r1+d*d-r2*r2)/(2*d)
 b=sqrt(max(.00009,r1*r1-a*a))
 joint=p1+u*a+v*b
 connect(top,p1,joint,t);connect(low,joint,p2,t)
 put(hand,p2,rot);key(hand,t)
def perform(t,bank,turn):
 # A brake dip at the stop, a look, a reach to the visor and a full tuck
 hold=step(15.13,16.53,t)-step(18.56,19.91,t)
 glance=step(15.5,16.9,t)-step(18.46,19.60,t)
 launch=step(18.8,20.65,t)
 tuck=.737-.215*hold+.321*launch+.059*sin(t*1.49)+.04*ga((t-15.7)*3)
 leanbody=R(x=-tuck,y=bank*.22,z= .136*glance)
 trunk.rotation_euler=leanbody.to_euler();key(trunk,t)
 n1=hips+leanbody@V((0,0,.435))
 h=n1+V((0,.078+.058*launch,.157-.066*launch))
 put(riderhead,h,(-.06-.056*launch+.025*sin(t*3.1),bank*-.28,.838*glance-.038*sin(t*1.87)));key(riderhead,t)
 connect(necks[True],n1,h-Z*.045,t)
 ang=1.05*(step(16.52,17.32,t)-step(18.53,18.93,t))
 shield.rotation_euler.x=ang;key(shield,t)
 pony.rotation_euler=(.14-.89*launch-.61*(1-hold)+.064*sin(t*11),bank*.51+.045*cos(11.1*t),0);key(pony,t)
 sweep=step(16.17,16.85,t)-step(19.04,19.60,t)
 holdvisor=step(16.5,16.8,t)-step(17.25,17.64,t)+step(18.15,18.48,t)-step(18.95,19.32,t)
 # torso and head turn inside the car
 look=step(10.9,12.1,t)-step(12.3,13.5,t)+step(15.9,16.9,t)-step(18.3,19.25,t)
 shift=sum(step(a-.47,a-.155,t)-step(a+.07,a+.4,t) for a in (10.38,20.18,23.56,26.86,30.57,35.21))
 nod=(step(4.75,5.6,t)-step(9.3,10.4,t))+.46*ga((t-10.15)*4)
 bodyrot=R(x=.132-.087*shift-.044*nod,y=.045*shift,z=.138*look)
 torso.rotation_euler=bodyrot.to_euler();key(torso,t)
 n2=seat+bodyrot@V((0,.006,.442))
 hp=n2+V((.02*shift,.032+.032*nod,.159-.021*nod+.004*cos(t*2.4)))
 put(driverhead,hp,(-.345*nod-.023*sin(t*2.2),-.04*look,-.43*look-.17*nod+.13*sin(t*1.64)-turn*2));key(driverhead,t)
 connect(necks[False],n2-V((0,.011,0)),hp+driverhead.rotation_euler.to_matrix()@V((0,-.034,-.042)),t)
 steering.rotation_euler.y=turn*5.3;key(steering,t)
 for s in [-1,1]:
  anchor=hips+leanbody@V((s*.146,.006,.39))
  target=V((s*.263,.361,.919))
  if s==1:
   p=h+riderhead.rotation_euler.to_matrix()@(V((.128,.012,.011))+R(x=ang)@V((.0,.062,-.033)))
   target=lerp(target,p,holdvisor)
  solve(t,limbs[True,False,s],anchor,target,V((s*.49,-.73,-.93)),.286,.282,(-.28+1.16*holdvisor*(s>0),s*(.14-.63*holdvisor*(s>0)),-.23*s+1.38*holdvisor*(s>0)))
  down=hold if s==-1 else 0
  hip=hips+V((s*.099,0,0))
  boot=lerp(V((s*.227,-.301,.475)),V((s*.275,-.213,.086)),down)
  solve(t,limbs[True,True,s],hip,boot,V((s*.26,1,.05)),.412,.411,(-.29*(1-down),0,-.11*s))
  p=seat+bodyrot@V((s*.172,.006,.394))
  grip=steering.location+steering.rotation_euler.to_matrix()@V((s*.154,0,.075))
  if s>0:grip=lerp(grip,V((.0,.14,.708)),shift)
  solve(t,limbs[False,False,s],p,grip,V((s*.36,-.35,-1)),.307,.316,(.21,s*1.14,-s*.28))
  solve(t,limbs[False,True,s],seat+V((s*.098,0,0)),V((-.338+s*.11,.494,.31)),V((s*.16,0,1)),.396,.397,(.5,0,0))
