# python3 cmp.py <dirA> <dirB> page... : clusters>=10 and camera bad counts, before vs after
import json,sys
A,B=sys.argv[1],sys.argv[2]
def st(f):
    d=json.load(open(f));cl=[c for L in d['levels'] for c in L['clusters'] if c['n']>=10]
    cam=d.get('cam',{});b=cam.get('bad',[])
    return dict(cl=len(cl),cells=sum(c['n'] for c in cl),camn=cam.get('n'),bad=len(b),near=sum(1 for x in b if x['near']),hit=sum(1 for x in b if x['hit']),floor06=sum(1 for x in b if x.get('dist',9)<=.61)),cl
for n in sys.argv[3:]:
    a,ca=st(f'{A}/{n}.json');b,cb=st(f'{B}/{n}.json');print(n,'\n  before',a,'\n  after ',b)
    for c in cb[:14]:print('    ',c['n'],c['box'],'z%.2f'%c['ztop'],c['mats'])
