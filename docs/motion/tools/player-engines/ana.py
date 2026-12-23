# motion-player: numbers from run.mjs records.  python3 ana.py <rec.json> [...]
# per segment: peak turn rate (rad/s), time to face the new way (within 10 deg), planted-ball slide (m/s, while the actor holds that foot down, median/p90/max),
# largest planted shoe twist (deg), smallest ankle separation across his hips (cm; below 0 the legs cross), pelvis height range (cm, on stairs vs a straight line)
import json,sys,math
def wrap(a):return (a+math.pi)%(2*math.pi)-math.pi
for f in sys.argv[1:]:
  R=json.load(open(f));print('==',f)
  segs=[];[segs.append(r['seg']) for r in R if r['seg'] not in segs]
  for s in segs:
    rs=[r for r in R if r['seg']==s];
    if len(rs)<3:continue
    dt=1/30;peak=0;slide=[];tw=0;sep=9;face=None;target=wrap(rs[-1]['h'])
    for a,b in zip(rs,rs[1:]):
      om=abs(wrap(b['h']-a['h']))/dt;peak=max(peak,om)
      for i,k in enumerate(('ball_l','ball_r')):
        if a['on'][i] and b['on'][i]:slide.append(math.hypot(b[k][0]-a[k][0],b[k][1]-a[k][1])/dt);tw=max(tw,abs(b['fy'][i]))
      h=b['h'];rx,ry=math.cos(h),-math.sin(h);L,Rr=b['ball_l'],b['ball_r'];sep=min(sep,(Rr[0]-L[0])*rx+(Rr[1]-L[1])*ry)
    for i,r in enumerate(rs):
      if abs(wrap(r['h']-target))<.17:face=i*dt;break
    slide.sort();q=lambda k:slide[int(k*(len(slide)-1))] if slide else 0
    pz=[r['pelvis'][2] for r in rs];rng=(max(pz)-min(pz))*100
    print(f"{s:8s} n{len(rs):4d} peak turn {peak:5.1f} rad/s | faces in {face if face is None else round(face,2)} s | planted slide med {q(.5):.3f} p90 {q(.9):.3f} max {q(1):.2f} | twist {math.degrees(tw):3.0f} deg | ankle sep min {sep*100:5.1f} cm | v max {max(r['v'] for r in rs):.2f} | pelvis z range {rng:.1f} cm")
