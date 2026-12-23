# motion-player: legs crossing, judged by the feet themselves: the right ball's offset from the left across the mean direction the two feet point (heel->ball),
# not across his root heading (which leads the feet in a pivot and so reads a pivot as a crossing). python3 sep.py rec.json [seg ...]
import json,sys,math
R=json.load(open(sys.argv[1]));want=sys.argv[2:]
segs=[];[segs.append(r['seg']) for r in R if r['seg'] not in segs]
for s in segs:
  if want and s not in want:continue
  rs=[r for r in R if r['seg']==s];lo=(9,None);root=9
  for r in rs:
    dl=[r['ball_l'][k]-r['foot_l'][k] for k in (0,1)];dr=[r['ball_r'][k]-r['foot_r'][k] for k in (0,1)]
    fx,fy=dl[0]+dr[0],dl[1]+dr[1]   # a foot pitched up (toe-off, swing) counts for less;n=math.hypot(fx,fy) or 1;fx/=n;fy/=n
    rx,ry=fy,-fx   # right of the feet's mean direction
    L,Rr=r['foot_l'],r['foot_r'];sep=(Rr[0]-L[0])*rx+(Rr[1]-L[1])*ry
    if sep<lo[0]:lo=(sep,r['i'])
    h=r['h'];root=min(root,(r['ball_r'][0]-r['ball_l'][0])*math.cos(h)-(r['ball_r'][1]-r['ball_l'][1])*math.sin(h))
  print(f"{s:8s} ankles across the feet's own direction min {lo[0]*100:5.1f} cm (frame {lo[1]}) | across root heading {root*100:5.1f} cm")
