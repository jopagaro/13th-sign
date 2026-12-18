# Make the stereo mix at the capture frame rate from the actual driving telemetry.
import json,subprocess,wave
from pathlib import Path
import numpy as np
sr=48000
def decode(file):
 a=subprocess.check_output(['ffmpeg','-loglevel','error','-i','media/'+file+'.mp3','-ar',str(sr),'-ac','2','-f','f32le','-'])
 return np.frombuffer(a,dtype='<f4').reshape((-1,2))
rng=np.random.default_rng(496)
sin=lambda u:np.sin(u*2*np.pi)
lmt=lambda u:np.clip(u,0,1)
def band(t,lo,hi):
 freq=np.fft.rfftfreq(len(t),1/sr)
 n=rng.standard_normal(len(t))
 f=np.fft.rfft(n)*np.minimum(1,(freq/lo)**2)/(1+(freq/hi)**3)
 n=np.fft.irfft(f,n=len(t))
 return n/(.0001+n.std())
samples=np.array(json.loads(Path('telemetry.json').read_text()))
n=len(samples)*2000
start=sr*21
m=n-start
mix=np.zeros((n,2))
q=decode('intro')[:start];mix[:len(q)]=q*1.12
mix[start-1152:start]*=np.linspace(1,0,1152)[:,None]
t=np.arange(m)/sr
get=lambda j:np.interp(t+21,samples[:,0],samples[:,j])
loop=np.resize(decode('music'),(m,2))
s,v,rpm,gap,bv,lateral,skid,boost,end,shift=[get(j) for j in range(1,11)]
music=loop*(.86-.43*lmt((end-.15)/1.33))[:,None]
music[:640]*=np.linspace(0,1,640)[:,None]
motor=np.zeros_like(music)
def pan(w,p):
 return w[:,None]*np.stack([np.sqrt(.5-p*.5),np.sqrt(.5+p*.5)],axis=-1) if not np.isscalar(p) else w[:,None]*np.array([np.sqrt(.5-p*.5),np.sqrt(.5+p*.5)])
shake=1+.004*sin(t*14)+.006*sin(t*7.4)
ph=np.cumsum((rpm*shake+12*sin(t*22.5))/60/sr)
f=ph*3
p=sin(f)+.57*sin(2*f+.37)+.22*sin(4*f-.28)+.12*sin(5*f)+.18*sin(2.5*f)
p+=.40*sin(1.5*f)+.175*sin(3*f+.57)+.065*sin(12*f)+.064*sin(7*f)
p+=.51*sin(ph*1.5)+.13*sin(ph*2)
p=np.tanh(.97*p)+band(t,68,305)*(.24+.1*sin(f))+band(t,360,1200)*(.15+.07*sin(2*f))
p+=.054*band(t,1300,3600)
motor+=pan(p*(.158+.017*sin(t*.27)-.056*lmt(shift*13)+.013*boost),-.075)
near=lmt(1-np.abs(gap)/44)**1.48
brpm=(1700+np.minimum(1,bv/54)*5360+np.sin(get(1)*.05)*390)*shake
b=np.cumsum((1+.0021*(v-bv))*brpm/60/sr)
w=sin(b)+.52*sin(2*b+.51)+.71*sin(b*3)+.56*sin(b*5+.64)+.45*sin(b*6.5)+.37*sin(b*9.5)
w=np.tanh(w*.9)+.2*band(t,320,1540)+.06*band(t,850,4300)
motor+=pan(w*near*.094,np.clip(lateral*.25,-.87,.87))
for lr in (-1,1):
 motor+=pan(band(t,150,1910)*(.006+.021*v/59+.017*boost),lr)
for sec in [19.56,20.04,20.52,21]:
 i=int(sr*sec);o=np.arange(int(sr*.24))/sr
 tone=.075*sin(o*(932 if sec==21 else 466))*np.exp(-o*(14 if sec==21 else 27))*lmt(o*350)
 mix[i:i+len(o)]+=tone[:,None]
for i in [36,144,247,429,791,916,1130,1346,1584,1750,1968,2292,2370]:
 center=np.argmin(abs(s-i));d=int(.28*sr);r=np.arange(-d,d)/sr
 if center<d:continue
 motor[center-d:center+d]+=pan(.041*band(r,100,1600)*np.exp(-np.abs(r)*10),sin(r*.83)*.89)
for dt,k in [(.04,.32),(.142,.307),(.234,.15)]:
 i=int(dt*sr);wet=lmt((s-1386)/16)*(1-lmt((s-1576)/21))
 motor[i:]+=motor[:-i,::-1]*wet[:-i,None]*k
for dt,note in [(0,62),(.19,69),(.38,74),(.57,76),(.75,81)]:
 i=np.argmax(end>0)+int(sr*dt);a=np.arange(min(int(2*sr),m-i))/sr
 h=a*440*2**((note-69)/12);w=(sin(h+.052*sin(h*2))+.16*sin(h*2.003)+.1*sin(h*3.018))*np.exp(-2.54*a)*lmt(a*91)
 music[i:i+len(w)]+=pan(.107*w,dt-.32)
mix[start:]+=music+motor*(lmt(t/.042)*(1-lmt((end-.28)/2.1)))[:,None]
mix=np.tanh(1.19*mix)*.95*lmt((n-np.arange(n))/(sr*1.32))[:,None]
print('Length',len(mix)/sr,'Peak',abs(mix).max(),'RMS',20*np.log10(mix.std()))
with wave.open('mix.wav','wb') as out:
 out.setparams((2,2,sr,len(mix),'NONE','none'))
 out.writeframes(np.int16(mix*32767).tobytes())
