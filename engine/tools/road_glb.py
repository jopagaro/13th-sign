"""Turn an exported road (road.bin + road.json) into road.glb for Godot.
Godot axes: x right, y up, -z forward along the road (web: x, y forward, z up).
UV2 carries what the web shader needs per vertex: x = material id, y = baked lamp light packed as r*65536+g*256+b (bytes).
Nodes: one per group of chunks that share their stretch of road and options; road.json beside it lists them."""
import json,sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent));from glb import Glb
d=Path(sys.argv[1]);info=json.loads((d/'road.json').read_text());raw=np.fromfile(d/'road.bin','<f4').reshape(-1,9)
ok=np.repeat(np.isfinite(raw[:,:8]).all(1).reshape(-1,3).all(1),3)  # a few triangles of the web build are not numbers: dropped
# optional: leave out everything whose triangle centre lies in a web rectangle x0,y0,x1,y1 (where another place stands, e.g. the school)
if len(sys.argv)>2:
    x0,y0,x1,y1=map(float,sys.argv[2].split(','));c=np.nan_to_num(raw[:,:2]).reshape(-1,3,2).mean(1)
    ok&=np.repeat(~((c[:,0]>x0)&(c[:,0]<x1)&(c[:,1]>y0)&(c[:,1]<y1)),3)
# optional 3rd arg: a footprint polygon "x,y;x,y;..." (web) to leave out too (where a place such as Altair's street stands)
if len(sys.argv)>3:
    P=np.array([[float(v) for v in q.split(',')] for q in sys.argv[3].split(';')]);c=np.nan_to_num(raw[:,:2]).reshape(-1,3,2).mean(1)
    inside=np.zeros(len(c),bool);j=len(P)-1
    for i in range(len(P)):
        xi,yi=P[i];xj,yj=P[j]
        cross=((yi>c[:,1])!=(yj>c[:,1]))&(c[:,0]<(xj-xi)*(c[:,1]-yi)/(yj-yi+1e-12)+xi);inside^=cross;j=i
    ok&=np.repeat(~inside,3)
byt=raw[:,8:9].copy().view('u1')  # 4 bytes: lamp r g b, material
g=Glb();groups=[];start=0;cur=None;LIM=180000
def flush(a,b,key):
    if b<=a:return
    v=raw[a:b];bb=byt[a:b];P=v[:,:3]
    t=P.reshape(-1,3,3);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);n=np.repeat(n,3,0)
    G=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1).astype('f4')
    uv2=np.stack([bb[:,3].astype('f4'),(bb[:,0].astype('u4')*65536+bb[:,1].astype('u4')*256+bb[:,2]).astype('f4')],1)
    at=dict(POSITION=g.acc(G(P),'VEC3',34962,bounds=True),NORMAL=g.acc(G(n),'VEC3',34962),TEXCOORD_0=g.acc(v[:,3:5].copy(),'VEC2',34962),
        TEXCOORD_1=g.acc(uv2,'VEC2',34962),COLOR_0=g.acc(np.concatenate([v[:,5:8],np.ones((len(v),1),'f4')],1),'VEC4',34962))
    i=len(groups);blend,fr,to,far,bay,flat=key
    g.j['meshes'].append(dict(name=f'g{i}',primitives=[dict(attributes=at,material=g.material('add' if blend else 'env'))]))
    g.j['scenes'][0]['nodes'].append(g.node(name=f'g{i}',mesh=i))
    groups.append(dict(name=f'g{i}',blend=blend,frm=fr,to=to,far=far,bay=bay,flat=flat,tris=(b-a)//3))
LIM=40000;bins={};o=0
nil=lambda x,d:d if x is None else x
for c in info['chunks']:
    far=c['far'];far=0 if not far else 700 if far<=700 else 3000 if far<=3000 else 12000
    key=(c['blend'],nil(c.get('from'),-1e9),nil(c.get('to'),1e9),far,0,0)
    L=bins.setdefault(key,[[]])
    if sum(n for _,n in L[-1])>=LIM*3:L.append([])
    L[-1].append((o,c['n']));o+=c['n']
full=raw
for key,L in bins.items():
    for part in L:
        idx=np.concatenate([np.arange(a,a+n) for a,n in part])
        idx=idx[ok[idx]];raw=full[idx];byt=raw[:,8:9].copy().view('u1');flush(0,len(raw),key)
g.save(d/'road.glb')
(d/'groups.json').write_text(json.dumps(groups))
print(len(groups),'groups',sum(x['tris'] for x in groups),'triangles',(d/'road.glb').stat().st_size//2**20,'MB')
