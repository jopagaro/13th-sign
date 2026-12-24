# motion-eli: from a roam log, the body's sideways tilt through turns (head against pelvis, in the frame of where he is going, + = into the turn), on
# frames where he is moving (> 0.5 m/s) and turning (> 0.3 rad/s): mean, 95th percentile and worst, into and out of the turn.
#   python3 -B turntilt.py LOG [LOG...]
import json,math,sys
for fn in sys.argv[1:]:
  L=[json.loads(l.split(' ',1)[1]) for l in open(fn)];T=[]
  for i in range(6,len(L)):
    a,b,c=L[i-6],L[i-3],L[i]
    if not c.get('hd') or c['hd'][0] is None:continue
    ux,uy=b['pel'][0]-a['pel'][0],b['pel'][1]-a['pel'][1];fx,fy=c['pel'][0]-b['pel'][0],c['pel'][1]-b['pel'][1];n=math.hypot(fx,fy);dt=sum(L[j]['dt'] for j in range(i-2,i+1))
    if n/dt<.5 or math.hypot(ux,uy)<1e-6:continue
    turn=math.atan2(ux*fy-uy*fx,ux*fx+uy*fy)/dt
    if abs(turn)<.3:continue
    fx,fy=fx/n,fy/n;d=[c['hd'][j]-c['pel'][j] for j in range(3)];side=d[0]*fy-d[1]*fx       # + = to his right
    T.append(math.degrees(math.atan2(side,d[2]))*(1 if turn<0 else -1))                     # turn<0 is clockwise (a right turn): + = into it
  T.sort();n=len(T)
  if not n:print(fn,'no turns');continue
  out=[-t for t in T if t<0];inn=[t for t in T if t>0]
  print('%-22s turning frames %4d  mean %+.1f deg  out of the turn: worst %.1f p95 %.1f  into: worst %.1f'%(fn,n,sum(T)/n,max(out or [0]),sorted(out or [0])[int(.95*len(out or [0]))],max(inn or [0])))
