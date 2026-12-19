"""Bakes the race demo's 911 (game/media/3d.dat + parts.json) into one static mesh for the on-foot scenes.

Output (media/porsche.bin + media/porsche.json), the "prop" format shared by every parked car:
  vertex = 16 bytes little endian: int16 x,y,z (metres * 9000; origin on the ground under the middle of the car, +Y forward, +Z up),
           int8 nx,ny,nz (* 126), uint8 0, uint8 r,g,b (sRGB base colour), uint8 kind
  kinds  = 0 matte, 1 dark trim, 2 chrome, 3 satin metal, 4 body paint (recoloured at run time), 5 glass, 6 tail lamp, 7 head lamp / amber, 8 leather
  then uint32 indices: the opaque triangles first, the glass triangles after them.
Run from this folder:  python3 src/car_export.py
"""
import json,struct
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent;game=here.parent/'game'/'media'
parts=json.loads((game/'parts.json').read_text());raw=(game/'3d.dat').read_bytes()
def world(i):
    m=np.eye(4)
    while i>=0:
        a=parts[i]['m'];l=np.eye(4);l[:3,:3]=np.array(a[:9]).reshape(3,3).T;l[:3,3]=a[9:12];m=l@m;i=parts[i]['p']
    return m
V=[];I=[[],[]];n0=0
for i,o in enumerate(parts):
    j=i
    while parts[j]['p']>=0:j=parts[j]['p']
    if j!=0 or o['n'].startswith(('Driver','Hero')) or o['n']=='D':continue      # the car only, nobody in it
    M=world(i)
    for t,key in enumerate('sg'):
        if key not in o:continue
        start,n,cnt=o[key];v=np.frombuffer(raw,dtype=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('c','u1',4)]),count=n,offset=start)
        idx=np.frombuffer(raw,dtype='<u2',count=cnt,offset=start+18*n).astype(np.int64)
        p=v['p']/9000@M[:3,:3].T+M[:3,3];nn=v['n']/126@M[:3,:3].T
        c=v['c'].copy();k=c[:,3];k[k==9]=8;k[k>=10]=1;k[(k==8)|(k==9)]=8
        if key=='g':c[:,3]=5
        V.append((p,nn,c));I[t].append(idx+n0);n0+=n
        print(f"{o['n'][:44]:46s}{key} verts {n:6d} tris {cnt//3:6d} kinds {sorted(set(c[:,3].tolist()))}")
P=np.concatenate([v[0] for v in V]);N=np.concatenate([v[1] for v in V]);C=np.concatenate([v[2] for v in V])
out=np.zeros(len(P),dtype=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('c','u1',4)]))
out['p']=np.round(P*9000);out['n']=np.round(np.clip(N,-1,1)*126);out['c']=C
io,ig=np.concatenate(I[0]),np.concatenate(I[1])
(here/'media'/'porsche.bin').write_bytes(out.tobytes()+io.astype('<u4').tobytes()+ig.astype('<u4').tobytes())
info={'verts':len(P),'opaque':[0,len(io)],'glass':[len(io),len(ig)],'min':P.min(0).round(3).tolist(),'max':P.max(0).round(3).tolist()}
(here/'media'/'porsche.json').write_text(json.dumps(info));print(info)
