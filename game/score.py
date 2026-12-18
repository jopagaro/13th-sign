import numpy as np,wave,random
np.random.seed(73)
r=random.Random(36)
sr=48000;duration=43.5;n=int(sr*duration)
pi=np.pi
sn=lambda u:np.sin(u*2*pi)
T=lambda s:np.arange(round(s*sr))/sr
sec=T(duration)
clip=lambda x:np.clip(x,0,1)
def env(t,a=.005,d=.1):return clip(t/a)*clip((t[-1]-t)/d)
def place(b,start,w,amp=1,p=0):
 i=round(start*sr);m=min(len(w),len(b)-i)
 if m<=0:return
 if type(p)==np.ndarray:p=p[:m]
 b[i:i+m,0]+=amp*w[:m]*np.sqrt(.5-p*.5);b[i:i+m,1]+=amp*w[:m]*np.sqrt(.5+p*.5)
def band(t,low=100,high=6000):
 N=len(t);f=np.fft.rfftfreq(N,1/sr)
 s=np.fft.rfft(np.random.randn(N))*np.minimum(1,(f/low)**2)/(1+(f/high)**3)
 s=np.fft.irfft(s,n=N)
 return s/(np.std(s)+.0001)
def empty():return np.zeros((n,2))
def echo(b,time,amp,reps):
 y=b.copy()
 for j in range(1,reps+1):
  i=int(j*time*sr)
  y[i:]+=b[:-i,::(-1 if j%2 else 1)]*amp**j
 return y
def space(b,mix=.19):
 M=int(1.65*sr);size=1<<int(np.ceil(np.log2(n+M)))
 out=b.copy()
 for i in range(2):
  h=band(T(1.65),220,3800)*np.exp(-T(1.65)*3.9);h[:1100]=0
  h/=np.sqrt(np.sum(h*h))
  out[:,i]+=np.fft.irfft(np.fft.rfft(b[:,i],size)*np.fft.rfft(h,size),size)[:n]*mix
 return out
def freq(m):return 440*2**((m-69)/12)
def notes(b,start,keys,vol,length=2.5,soft=.01,dec=.95,kind=0):
 t=T(length)
 for j,k in enumerate(keys):
  f=freq(k)
  pan=r.uniform(-.65,.65)
  q=sn(f*t+.13*np.exp(-t*7)*sn(2.001*f*t))
  if kind==0:q+=.47*sn(t*f*1.0023)+.29*sn(t*f*2+.21)+.13*sn(t*f*2.997)
  if kind==1:q+=.4*sn(t*f*.9967)+.16*sn(t*f*1.501)+.15*sn(t*f*3.005)
  if kind==2:q+=.47*sn(t*f*2.002)+.24*sn(t*f*3.009)+.09*sn(t*f*4.05)
  place(b,start+j*.009,q*env(t,soft,.28)*np.exp(-t*dec),vol,pan)
pad=empty();keys=empty();low=empty();dr=empty();fx=empty();motors=empty();world=empty()
chords=[[42,49,57,61,64,68],[38,45,54,61,64,69],[45,52,59,61,64,68],[40,47,54,59,62,68]]
for i in range(13):
 start=3*i
 ch=chords[i%4]
 notes(pad,start,ch,.034 if i<6 else .041,4.45,.69,.32,1)
 notes(keys,start,ch[2:],.041,2.66,.009,1.45)
 if i>1:notes(keys,start+1.3125,[ch[3],ch[4]+12],.022,1.28,.008,2)
 if i>=4:
  notes(keys,start+2.25,[ch[1]+12,ch[3],ch[5]],.032,1.2,.002,2.61,2)
for i in [0,1,3,5,7,8,9,10,11,12]:
 for dt,num,vel in [(0,81,.81),(.5625,80,.71),(.9375,76,.54),(1.875,73,.64),(2.625,71,.31)]:
  if i%4==1:num-=2
  if i%4==3:num+=3 if num<80 else 0
  if 3*i+dt<37.5:notes(keys,i*3+dt,[num],.062*vel,1.18,.012,2.54,2)
for dt,k in [(0,73),(.375,80),(.75,81),(1.125,88)]:
 notes(keys,37.5+dt,[k],.052,3.6,.035,1.23,2)
notes(pad,37.5,[42,49,57,61,68],.067,5.7,.084,.41)
notes(keys,40.5,[73,80],.028,2.98,.03,1.42)
def kick(st,g=1):
 t=T(.27);phase=51*t+3.55*(1-np.exp(-t*36))
 w=np.tanh(1.37*sn(phase))*.89*np.exp(-t*14)+.14*band(t,1200,5500)*np.exp(-t*240)
 place(dr,st,w*env(t,.00021,.02),.36*g)
def snare(st,g=1,p=0):
 t=T(.241)
 w=sn(187*t+.68*(1-np.exp(-t*77)))*np.exp(-t*27)*.71+sn(322*t)*np.exp(-t*39)*.36
 w+=band(t,830,9600)*(.42*np.exp(-t*15)+.38*np.exp(-t*76))
 w+=.21*band(t,400,4000)*np.exp(-t*14)
 place(dr,st,np.tanh(1.55*w)*env(t,.0001,.05),.295*g,p)
def hh(st,a,p=0,op=False):
 t=T(.25 if op else .085);w=band(t,8000,13800)+sn(t*6550)*.25
 place(dr,st,w*np.exp(-t*(18 if op else 73))*env(t,.00045,.023),a,p)
for bar in range(25):
 start=1.5*bar
 if bar in [3,6,9,10,11,12] or bar>=14:
  g=.23 if bar<12 else (.38 if bar==12 else 1)
  for i in range(16):
   st=start+i*.09375+(i%2)*.007
   if i in [0,10] or (i==7 and bar%4==1) or (i==14 and bar%4==3):
    kick(st,g*(1 if i%2==0 else .56))
   if i in [4,12]:snare(st,g*.91)
   if i in ([3,7,9,15] if bar%2 else [2,6,9,13,15]):snare(st,g*r.uniform(.1,.25),r.uniform(-.38,.41))
   if i%2==0 or r.random()<.55:hh(st,g*(.054 if i%4==2 else .021)*r.uniform(.71,1.12),(-1)**i*r.uniform(.14,.5),i==14 or (bar%2==0 and i==6))
   if bar>13 and i in [1,5,11]:hh(st,.018,-.72)
 if 14<=bar<=24:
  m=chords[bar//2%4][0]-12
  if m<28:m+=12
  for a,d,num in [(0,.604,m),(.647,.276,m+7),(.94,.43,m)]:
   t=T(d);f=freq(num)
   ph=t*f+.065*sn(t*.8)
   w=sn(ph)+.32*sn(ph*2)+.18*sn(ph*3)+.13*sn(ph*2.015)+.116*sn(ph*4.99)
   place(low,start+a,w*env(t,.032,.075),.23)
for st in [11.93,19.5,21,27,30,36,37.5]:
 t=T(2.55)
 place(fx,st,band(t,4100,9450)*env(t,.0008,.1)*np.exp(-t*3.66),.052 if st>=21 else .021,.22)
for st in [19.4,26.5,29.5,37.0]:
 t=T(.5)
 place(fx,st,band(t,420,3080)*env(t,.08,.054)*np.exp((t-.5)*6),.05,-.14)
# Night breeze and far-off clock tower
for side in [-1,1]:
 place(world,0,band(sec,65,480)*(.8+.23*sn(sec*.22+side*.18))*env(sec,.42,5),.019,side)
 place(world,0,band(sec,490,5300)*env(sec,.4,5),.0047,side)
for s in [.4,3.4,37.5]:
 t=T(5.5);w=0
 for j,f in enumerate([1,.503,1.20,2.002,2.67,3.012,4.07,5.32,6.19]):
  w=w+sn(369.99*t*f)*np.exp(-t*(.84+.17*j))*[.64,.4,.19,.28,.14,.11,.12,.09,.058][j]
 place(fx,s,w*env(t,.005,.25),.085 if s!=37.5 else .16,-.05)
# phone vibration and a three note notification
for s in [5.24,5.69]:
 t=T(.268)
 place(fx,s,(sn(139*t+.07*sn(t*47))+sn(278*t)*.42+band(t,100,722)*.24)*env(t,.022,.07),.070,-.08)
for dt,k in [(0,85),(.117,88),(.252,92)]:
 t=T(.51);f=freq(k)
 place(fx,5.36+dt,(sn(t*f)+.2*sn(t*f*2)+.12*sn(t*f*2.99))*np.exp(-t*7)*env(t,.005,.09),.083,.035)
def click(st,g=1,p=0,f=1400):
 t=T(.152)
 place(fx,st,(band(t,300,8200)*np.exp(-t*114)+sn(f*t)*np.exp(-t*139)+.54*sn(f*.193*t)*np.exp(-t*52))*env(t,.0002,.056),g*.14,p)
for dt in [9.87,9.928,10.41,10.53,11.17,12.08,18.836,19.4,19.454,20.07,23.56,26.86,30.57,35.21]:click(dt,1 if dt<13 else 1.28,0,1387 if dt<12 else 880)
t=T(.67);place(fx,18.84,band(t,1320,5320)*env(t,.28,.25),.046,.19)
# starter
t=T(.74);ph=88*t+.33*sn(t*9.2)
place(motors,10.53,(sn(ph)+.4*sn(ph*4)+band(t,400,1400)*.67)*(.5+.38*sn(t*9.2))*env(t,.04,.147),.123)
def motor(timings,levels,side,moto=False):
 t=sec
 rpm=np.interp(t,*zip(*timings))*(1+.005*sn(t*14)+.007*sn(t*7.4))+(16 if moto else 13)*sn(t*22.5)
 ph=np.cumsum(rpm/60/sr)
 f=ph*(1 if moto else 3)
 w=sn(f)+.57*sn(2*f+.37)+.22*sn(4*f-.28)+.12*sn(5*f)+.18*sn(2.5*f)
 w+=.40*sn(1.5*f)+.175*sn(3*f+.57)
 w+=.08*sn(10*f+.16)+.065*sn(12*f)+.064*sn(7*f)
 if moto:w+=.83*sn(f*3)+.6*sn(f*5+.6)+.48*sn(f*6.5)
 else:w+=.51*sn(ph*1.5)+.13*sn(ph*2)
 w=np.tanh(.88*w)+band(t,68,305)*(.23+.12*sn(f))+band(t,360,1200)*(.14+.059*sn(2*f))
 w+=.045*band(t,1300,3600)
 gain=np.interp(t,*zip(*levels))
 place(motors,0,w*gain,1,side)
motor([(0,650),(11.07,294),(11.36,1725),(12,1010),(12.4,810),(13,855),(19,855),(20.05,1270),(20.6,2840),(20.98,1800),(23.41,5800),(23.57,3350),(26.63,6100),(26.88,3770),(28.9,4640),(29.45,4150),(30.5,5100),(30.66,3540),(32.7,5300),(33.6,4710),(35.1,5900),(35.35,3840),(38,6030)],[(0,0),(11.07,0),(11.28,.225),(12,.165),(13.4,.132),(13.66,.055),(16.48,.047),(16.65,.022),(19.64,.024),(19.89,.124),(21,.205),(23.38,.154),(23.56,.06),(23.83,.164),(26.68,.175),(27.1,.069),(29.9,.068),(30.14,.138),(34.5,.148),(36,.082),(37.55,.023),(39.8,0)],-.082)
motor([(0,3110),(13.43,4250),(14.79,2620),(15.76,1550),(17,1550),(18.67,1550),(19.46,5100),(19.65,3700),(21.83,8950),(22.03,5500),(24.33,9180),(24.49,5960),(27.59,9910),(27.88,5900),(30.71,8890),(31.56,6460),(34.71,9000),(35,5240),(38,9500)],[(0,0),(12.05,0),(13.43,.044),(14,.099),(15.68,.172),(16.57,.097),(18.48,.067),(19.55,.182),(20.18,.076),(21.8,.045),(23.62,.012),(26.94,.018),(27,.068),(30.2,.041),(35,.066),(38,0)],np.interp(sec,[0,13,14.5,16.4,16.7,19.2,20,23,31,36],[.1,.2,.4,.36,0,.08,.59,.03,-.25,.04]),True)
for st in [21,23.43,26.8,29.95,35.29,37.49]:
 t=T(.56);place(fx,st,sn(56*t+2.7*(1-np.exp(-19*t)))*np.exp(-t*9)*env(t,.001,.1),.18)
for side in [-1,1]:
 w=band(sec,150,2200)*clip((sec-21)/5)*clip((38-sec)/3)
 place(world,0,w,.026,side)
for st in [24.5,27.6,29.67,31.7,33.3,35.24,36.3]:
 t=T(.68)
 place(world,st,band(t,83,1410)*env(t,.32,.36),.045,sn(t*.74-.25)*.89)
m=pad+echo(keys,.28125,.38,4)
out=space(m,.17)+space(fx,.185)+world+space(motors,.06)+low+space(dr,.038)
out=np.tanh(out*1.29)*.9*env(sec,.23,1.35)[:,None]
with wave.open('sign.wav','wb') as fp:
 fp.setparams((2,2,sr,n,'NONE','none'))
 fp.writeframes(np.int16(out*32767).tobytes())
for j in range(14):print(j*3,round(20*np.log10(np.std(out[j*sr*3:(j+1)*sr*3])),2),round(np.max(abs(out[j*sr*3:(j+1)*sr*3])),2))

