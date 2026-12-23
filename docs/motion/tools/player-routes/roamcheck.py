# motion-player wave 3: find every discontinuity in a roam.mjs log. python3 -B roamcheck.py LOG [stride runstride]
# Flags, per frame: body position steps (speed change faster than 14 m/s^2 that is not a wall stop), heading steps (turn rate > 9 rad/s or turn
# acceleration > 60 rad/s^2), clip pops (a weight changing faster than 7/s), leg skate (walk phase running at under 0.6 or over 1.6 times the body's
# own speed over the stride), camera steps (camera speed changing faster than 25 m/s^2), sim time steps (a frame with no sim step or more than one
# frame's worth), and the walker against a story walk. Then: per held key, the time to 90 % of its top speed and the top speed (the same keys should
# give the same answer: the 'mellow' check).
import sys,json,math
L=[json.loads(l.split(' ',1)[1]) for l in open(sys.argv[1]) if l.startswith('f')]
st=float(sys.argv[2]) if len(sys.argv)>2 else 1.097;rst=float(sys.argv[3]) if len(sys.argv)>3 else 1.82
def W(r,k):
  for m in r['mv']:
    if m[0]==k:return m[2],m[1]
  return 0,None
flags=[];T=0
for i in range(2,len(L)):
  a,b,c=L[i-2],L[i-1],L[i];dt=c['dt'];T+=dt
  if dt<=0:
    if c['ms']>9:flags.append((i,'sim','no sim step in a %.1f ms frame'%c['ms']))
    continue
  v1=math.hypot(b['s']-a['s'],b['x']-a['x'])/max(b['dt'],1e-6) if b['dt']>0 else None;v2=math.hypot(c['s']-b['s'],c['x']-b['x'])/dt
  if v1 is not None and abs(v2-v1)/dt>14 and not (v2<.05 and c['vs']==0):flags.append((i,'pos','speed %.2f -> %.2f m/s in %.0f ms'%(v1,v2,dt*1e3)))
  da=math.atan2(math.sin(c['y']-b['y']),math.cos(c['y']-b['y']))/dt
  db=math.atan2(math.sin(b['y']-a['y']),math.cos(b['y']-a['y']))/max(b['dt'],1e-6) if b['dt']>0 else da
  if abs(da)>9:flags.append((i,'turn','%.1f rad/s'%da))
  elif abs(da-db)/dt>60:flags.append((i,'turnacc','%.1f -> %.1f rad/s'%(db,da)))
  for k in ('walk','run','stand','talk','sit'):
    w1,_=W(b,k);w2,_=W(c,k)
    if abs(w2-w1)/dt>7:flags.append((i,'pop','%s %.2f -> %.2f'%(k,w1,w2)))
  ww,p2=W(c,'walk');_,p1=W(b,'walk');wr,_=W(c,'run')
  if ww+wr>.5 and p1 is not None and p2 is not None and v2>.25:
    S=st*(1-wr/(ww+wr))+rst*wr/(ww+wr);exp=v2/S;got=(p2-p1)/dt
    if got<.6*exp or got>1.6*exp:flags.append((i,'skate','legs %.2f c/s for %.2f m/s (want %.2f)'%(got,v2,exp)))
  if c['cam'] and b['cam'] and a['cam'] and b['dt']>0:
    u1=[(b['cam'][j]-a['cam'][j])/b['dt'] for j in range(3)];u2=[(c['cam'][j]-b['cam'][j])/dt for j in range(3)]
    acc=math.dist(u1,u2)/dt
    if acc>25:flags.append((i,'cam','camera speed change %.0f m/s^2'%acc))
  if c['go'] and c['vs']==0 and v2<.01 and b['go'] and not c['busy']:flags.append((i,'story','story walk not moving'))
from collections import Counter
print('%s: %d frames, %.1f s sim'%(sys.argv[1].split('/')[-1],len(L),sum(r['dt'] for r in L)))
print(' flags:',dict(Counter(f[1] for f in flags)))
for f in flags[:40]:
  r=L[f[0]];print('  f%-5d %-7s %-45s key=%s v=%.2f vs=%.2f ms=%.1f'%(f[0],f[1],f[2],r['key'],r['v'],r['vs'],r['ms']))
# the same keys, the same answer: each held key's rise time and top speed
seg=[];cur=None
for i,r in enumerate(L):
  if cur is None or r['key']!=cur[0]:
    if cur:seg.append(cur)
    cur=[r['key'],i,i]
  cur[2]=i
seg.append(cur)
print(' held keys: key, seconds, top speed, time to 90 %')
for k,i0,i1 in seg:
  if not k:continue
  t=0;sp=[]
  for i in range(i0,i1+1):
    t+=L[i]['dt'];sp.append((t,L[i]['v']))
  top=max(v for _,v in sp);t90=next((t for t,v in sp if v>=.9*top),None)
  print('  %-12s %5.2f s  top %.2f  t90 %s'%(k,t,top,'%.2f'%t90 if t90 else '-'))
