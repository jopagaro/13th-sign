# motion-eli: the walk camera's distance (camD) from roam logs: frames where it comes in by more than 0.25 m, the largest step in, and the largest out.
#   python3 -B camjumps.py LOG [LOG...]
import json,sys
for fn in sys.argv[1:]:
  L=[json.loads(l.split(' ',1)[1]) for l in open(fn)]
  d=[L[i]['camD']-L[i-1]['camD'] for i in range(1,len(L)) if L[i].get('camD') is not None and L[i-1].get('camD') is not None]
  print('%-24s frames %d  in >0.25 m: %d  largest in %.2f m  largest out %.2f m'%(fn.split('/')[-1],len(L),sum(1 for x in d if x<-.25),-min(d+[0]),max(d+[0])))
