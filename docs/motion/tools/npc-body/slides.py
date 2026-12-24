import json,re,numpy as np,sys
sys.path.insert(0,'/Users/johnpaulroche/coding projects/Racing/wt-master/docs/motion/tools/npc-body')
from feet2 import footpts,world
rows=[json.loads(m.group(1)) for l in open(sys.argv[1]) if (m:=re.match(r'f\d+ (\{.*\})',l))]
F=np.array([[world(r['o'],r['y'],footpts(r['m'],r['mv'],r.get('dq'))[k]) for k in 'LR'] for r in rows]);h=F[:,:,2];lo=h.min()
a,b=int(sys.argv[2]),int(sys.argv[3])
for f in range(max(a,1),b):
    print(f,' '.join('%s h%.3f v%.2f'%('LR'[k],h[f,k]-lo,np.hypot(*(F[f,k,:2]-F[f-1,k,:2]))*30) for k in (0,1)),' '.join('%s %.2f@%.2f'%(c,w,p%1) for c,p,w in rows[f]['mv']))
