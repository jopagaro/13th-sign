# motion-npc-routes: per-frame table + foot slide for a film log (probeAll). python3 -B phases.py LOG [step]
import re,json,sys,numpy as np,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from feet import analyse
rows=[json.loads(m.group(1)) for l in open(sys.argv[1]) if (m:=re.match(r'f\d+ (\{.*\})',l))]
F,per,body=analyse(rows,1/30,os.path.basename(sys.argv[1]))
st=int(sys.argv[2]) if len(sys.argv)>2 else 0
if st:
  sl={};[sl.setdefault(f,[]).append(v) for f,k,v in per]
  for i in range(1,len(rows),st):r=rows[i];print('%3d body %.2f p.v %.2f a %+.2f slide %s  %s'%(i,body[i-1],r['v'],r['a'],','.join('%.2f'%x for x in sl.get(i,[])) or '-',' '.join('%s %.2f@%.2f'%(c,w,p%1) for c,p,w in r['mv'])))
