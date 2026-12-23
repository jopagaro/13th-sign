# motion-core audit: films of the crowd path (crowd.js sampleW/setPoseW + the per-page animate() + cast.js router()) on one student, front and side.
#   python3 -B docs/motion/tools/core/crowd_film.py      -> docs/motion/shots/core/crowd_*.png
import sys,numpy as np
sys.path.insert(0,'docs/motion/tools/core');from render import *
OUT='docs/motion/shots/core/'
S=Set('opening/people/cast/s','s05' if 's05' in __import__('json').load(open('opening/people/cast/s.json'))['looks'] else 'charlie')
I=S.I;NB=I['bones'];A=np.fromfile('opening/people/cast/s.anim','<f4').reshape(-1,NB,3,4).astype(float);WALK,RUN=1.35,4.0;DW=I['dist']['walk']*SC*S.tall;DR=I['dist']['run']*SC*S.tall
def samp(n,ph):s,k=I['clips'][n];f=(ph%1)*k;i=int(f)%k;j=(i+1)%k;t=f-int(f);return A[s+i]*(1-t)+A[s+j]*t
class C:
    def __init__(c):c.w=[1,0,0];c.ph=0;c.idle=0;c.clip='idle';c.v=0
    def animate(c,dt):
        v=c.v;wr=np.clip((v-WALK)/(RUN-WALK),0,1);ww=np.clip(v/(WALK*.55),0,1) if v<WALK else 1-wr;T=[1-ww-wr,ww,wr];e=1-np.exp(-10*dt)
        c.ph+=dt*max(v,.35)/(DW*(1-wr)+DR*wr);c.idle+=dt/I['dur'][c.clip]
        for i in range(3):c.w[i]+=(T[i]-c.w[i])*e
    def pose(c):s=sum(c.w);return samp(c.clip,c.idle)*c.w[0]/s+samp('walk',c.ph)*c.w[1]/s+samp('run',c.ph)*c.w[2]/s
def film(name,vel,T0,T1,n=12,dt=1/60,front=True,label=''):
    c=C();t=0;y=0;keep=[];times=list(np.linspace(T0,T1,n))
    while t<T1+1e-9:
        c.v=vel(t);y+=c.v*dt;c.animate(dt);t+=dt
        if times and t>=times[0]-1e-9:times.pop(0);keep.append((y,c.pose(),c.v))
    rows=[[],[]]
    for y,M,v in keep:
        P,N=S.skin(M);W=place(P,S.tall,0,y,0,0);Nw=rot_n(N,0)
        rows[0].append(draw(S,W,Nw,'side',centre=(0,keep[len(keep)//2][0],.9),span=2.0,ground=lambda x,y:0,marks=np.arange(-3,8,.25)))
        if front:rows[1].append(draw(S,W,Nw,'front',centre=(0,y,.9),span=2.0,ground=lambda x,y:0))
    im=sheet([r for r in rows if r],label);im.save(OUT+name+'.png');print(OUT+name+'.png',im.size)
film('crowd_walk_115',lambda t:1.15,1.0,1.0+I['dur']['walk']*1.15/1.15*0+ DW/1.15,label='crowd walk at 1.15 m/s (router pace): one stride cycle, side (fixed camera, ticks 25 cm) and front')
film('crowd_walk_035',lambda t:.3,2.0,2.0+DW/.35,label='crowd at 0.3 m/s: idle/walk mix, feet cycle at the .35 floor')
film('crowd_jogblend_24',lambda t:2.4,2.0,2.0+(DW*.6+DR*.4)/2.4,label='crowd at 2.4 m/s: 60/40 walk/jog matrix blend')
# router(): approaches a point at 1.15, eases speed down as min(pace, d*2.2+.25), stops dead at d<.06 and plays idle
def router_v():
    d=[2.0];sp=[0.0];out={}
    def v(t):
        dt=1/60
        if d[0]<.06:return 0.
        sp[0]+=(min(1.15,d[0]*2.2+.25)-sp[0])*(1-np.exp(-5*dt));d[0]-=sp[0]*dt;return sp[0]
    return v
film('crowd_router_stop',router_v(),1.6,2.6,n=14,label='router() arrival: speed eases, then a dead stop at 6 cm; idle fades in at 10/s while the feet still cycle')
