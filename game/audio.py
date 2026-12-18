from pathlib import Path
s=Path('score.py').read_text()
s=s[:s.index('for st in [11.93')].replace('duration=43.5','duration=52').replace('range(13)','range(17)').replace('9,10,11,12]','9,10,11,12,13,15,16]').replace('if 3*i+dt<37.5','if 3*i+dt<50').replace('range(25)','range(34)').replace('bar<=24','bar<34')
s=s[:s.index('for dt,k in [(0,73')]+s[s.index('def kick('):]
exec(s)
for i in range(14,34):
 t=T(1.5)
 ph=freq(chords[i//2%4][0]-12)*t
 for j in range(3):
  k=chords[i//2%4][j+2];p=freq(k)*t
  w=(sn(p+.085*sn(p*2))+.4*sn(p*1.007))*(.4+.5*sn(t*2.6666+.7))**2
  place(keys,1.5*i,w*env(t,.13,.2),.034,(-1)**j*.6)
 if i%8 in [1,2,4,7]:
  t=T(.33);f=freq(chords[i//2%4][2]+12)
  place(keys,i*1.5+1.126,sn(t*f+.53*sn(t*f*2))*np.exp(-9*t)*env(t,.007,.01),.07,-.2)
 if i%4==2:
  t=T(1.4);place(fx,i*1.5,band(t,4400,13500)*np.exp(-5*t)*env(t,.001,.08),.064)
out=space(pad+echo(keys,.28125,.38,4),.17)+fx+low*.8+space(dr,.045)
out=np.tanh(out*1.43)*.88
w=out[21*sr:45*sr].copy()
N=sr//10
w[:N]=out[45*sr:45*sr+N]*np.linspace(1,0,N)[:,None]+w[:N]*np.linspace(0,1,N)[:,None]
with wave.open('loop.wav','wb') as fp:
 fp.setparams((2,2,sr,len(w),'NONE','none'))
 fp.writeframes(np.int16(w*32767).tobytes())
