# motion-player routes: per segment of a film log: top speed, peak turn rate, walk/run weights while fast, planted-foot slide (feet.py)
#   python3 -B segs.py LOG
import re,json,sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../npc-routes'));from feet import analyse
rows=[json.loads(m.group(1)) for l in open(sys.argv[1]) if (m:=re.match(r'f\d+ (\{.*\})',l))]
import io,contextlib
for seg in dict.fromkeys(r['seg'] for r in rows):
  R=[r for r in rows if r['seg']==seg]
  if len(R)<3:continue
  f=io.StringIO()
  with contextlib.redirect_stdout(f):F,per,body=analyse(R,1/30,seg)
  sl=[v for _,_,v in per];tot=sum(sl)/30
  tr=max(abs(np.arctan2(np.sin(R[i]['a']-R[i-1]['a']),np.cos(R[i]['a']-R[i-1]['a'])))*30 for i in range(1,len(R)))
  fast=[r for r in R if r['v']>2.2];rw=np.mean([r.get('R',0) for r in fast]) if fast else float('nan')
  print(f"{seg:10s} v max {max(r['v'] for r in R):4.2f} end {R[-1]['v']:4.2f} | body {body.sum()/30:4.2f} m | turn peak {tr:4.1f} rad/s | run weight while v>2.2: {rw:4.2f} | foot slid {tot:5.3f} m, peak {max(sl) if sl else 0:4.2f} m/s")
