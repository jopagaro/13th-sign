"""Bakes a car of the race (../../cars/media/<name>.json + .dat) into one static mesh for the quad, in the format of car_export.py (14 bytes a vertex, then the indices).
The driver and the black panes behind the glass are left out (courtyard/src/race_car.py, writing to elysium/media).  python3 elysium/src/bake_car.py aria
"""
import json,sys
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent;src=here.parent/"cars"/"media"
for name in sys.argv[1:]:
    d=json.loads((src/(name+'.json')).read_text());raw=(src/(name+'.dat')).read_bytes();parts=d['parts'];off=set((d.get('optional') or {}).values())
    def world(i):
        m=np.eye(4)
        while i>=0:
            a=parts[i]['m'];l=np.eye(4);l[:3,:3]=np.array(a[:9]).reshape(3,3).T;l[:3,3]=a[9:12];m=l@m;i=parts[i]['p']
        return m
    V=[];I=[[],[]];n0=0;kinds=set()
    for i,o in enumerate(parts):
        if i in off:continue
        M=world(i)
        for t,key in enumerate('sg'):
            if key not in o:continue
            start,n,cnt=o[key];v=np.frombuffer(raw,dtype=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('c','u1',4)]),count=n,offset=start)
            idx=np.frombuffer(raw,dtype='<u2',count=cnt,offset=start+18*n).astype(np.int64);c=v['c'].copy();k=c[:,3];kinds|=set(k.tolist());k[k==9]=8;k[k>=10]=1
            if key=='g':c[:,3]=5
            V.append((v['p']/9000@M[:3,:3].T+M[:3,3],v['n']/126@M[:3,:3].T,c));I[t].append(idx+n0);n0+=n
    P,N,C=(np.concatenate([v[j] for v in V]) for j in range(3));out=np.zeros(len(P),dtype=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('c','u1',4)]))
    out['p']=np.round(P*9000);out['n']=np.round(np.clip(N,-1,1)*126);out['c']=C;io=np.concatenate(I[0]);ig=np.concatenate(I[1]) if I[1] else np.zeros(0,int)
    (here/'media'/(name+'.bin')).write_bytes(out.tobytes()+io.astype('<u4').tobytes()+ig.astype('<u4').tobytes())
    info={'verts':len(P),'opaque':[0,len(io)],'glass':[len(io),len(ig)],'min':P.min(0).round(3).tolist(),'max':P.max(0).round(3).tolist()};(here/'media'/(name+'.json')).write_text(json.dumps(info));print(name,info,sorted(kinds),out.itemsize)
