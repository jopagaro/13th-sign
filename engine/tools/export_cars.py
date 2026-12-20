"""The race's vehicles as glTF: python3 engine/tools/export_cars.py
Godot axes (x right, y up, -z forward). Every part is a node with the web game's own name and parent, so wheels (children of 'Hub ...') spin and front hubs steer.
COLOR_0 is the part's colour, UV2.x the web material id (4 paint, 5 glass, 6 brake lamp, 7 lamp ...)."""
import json,sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent));from glb import Glb
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'engine/assets/cars'
A=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
V=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('m','u1',4)])
def mat(m):  # 3x4 column-major (web) -> 4x4 in Godot axes
    M=np.eye(4);M[:3,:3]=np.array(m[:9]).reshape(3,3).T;M[:3,3]=m[9:12]
    C=np.eye(4);C[:3,:3]=A;return C@M@np.linalg.inv(C)
def mesh(g,b,spec,name,glass=False,scale=9000):
    v0,n,t=spec;v=np.frombuffer(b,V,n,v0);ix=np.frombuffer(b,'<u2',t,v0+18*n).astype('u4').reshape(-1,3)
    prims=[]
    for k in np.unique(v['m'][ix[:,2],3]):
        q=ix[v['m'][ix[:,2],3]==k];u,i=np.unique(q,return_inverse=True);a=v[u]
        nn=a['n'].astype(float);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
        at=dict(POSITION=g.acc((a['p']/scale@A.T).astype('f4'),'VEC3',34962,bounds=True),NORMAL=g.acc((nn@A.T).astype('f4'),'VEC3',34962),
            TEXCOORD_0=g.acc((a['uv']/65535).astype('f4'),'VEC2',34962),TEXCOORD_1=g.acc(np.stack([np.full(len(a),k,'f4'),np.zeros(len(a),'f4')],1),'VEC2',34962),
            COLOR_0=g.acc(np.concatenate([a['m'][:,:3]/255,np.ones((len(a),1))],1).astype('f4'),'VEC4',34962))
        prims.append(dict(attributes=at,indices=g.acc(i.reshape(-1).astype('u4'),'SCALAR',34963),material=g.material('glass' if glass or k==5 else f'k{k}')))
    g.j['meshes'].append(dict(name=name,primitives=prims));return len(g.j['meshes'])-1
def build(name,parts,b,keep=None,extra=()):
    g=Glb();nodes={}
    for i,o in enumerate(parts):
        if keep is not None and i not in keep:continue
        m=o['k'][-1] if 'k' in o else o['m'];M=mat(m)
        d=dict(name=o['n'],matrix=M.T.reshape(-1).tolist())
        if o.get('s'):d['mesh']=mesh(g,b,o['s'],o['n'])
        nodes[i]=g.node(**d)
        if o.get('g'):g.j['nodes'][nodes[i]].setdefault('children',[]).append(g.node(name=o['n']+' glass',mesh=mesh(g,b,o['g'],o['n']+' glass',True)))
    for i,o in enumerate(parts):
        if i in nodes and o['p'] in nodes:g.j['nodes'][nodes[o['p']]].setdefault('children',[]).append(nodes[i])
    for parent,nm,bb,spec,M in extra:
        g.j['nodes'][nodes[parent]].setdefault('children',[]).append(g.node(name=nm,mesh=mesh(g,bb,spec,nm),matrix=M.T.reshape(-1).tolist()))
    roots=[nodes[i] for i,o in enumerate(parts) if i in nodes and o['p'] not in nodes]
    g.j['scenes'][0]['nodes']=[g.node(name=name,children=roots)]
    g.save(OUT/(name+'.glb'));print(f'{name:8} {sum(len(m["primitives"]) for m in g.j["meshes"]):3} surfaces {(OUT/(name+".glb")).stat().st_size//1024} kB')
P=json.loads((ROOT/'cars/media/people.json').read_text());pb=(ROOT/'cars/media/people.dat').read_bytes()
def seated(who,at):
    q=P['people'][who];out=[]
    for part in('body','head'):
        if part in q:out.append((1,f'{who} {part}',pb,q[part],mat([1,0,0,0,1,0,0,0,1,*at])))
    return out
pts=json.loads((ROOT/'game/media/parts.json').read_text());b=(ROOT/'game/media/3d.dat').read_bytes()
def under(r):
    out=[]
    for i,o in enumerate(pts):
        j=i
        while pts[j]['p']>=0:j=pts[j]['p']
        if j==r:out.append(i)
    return out
build('e911',pts,b,[i for i in under(0) if i<32],seated('eli',[0,0,0]))
build('d996',pts,b,[i for i in under(20) if i not in(38,39)])
info={}
for f in sorted((ROOT/'cars/media').glob('*.json')):
    if f.stem=='people':continue
    j=json.loads(f.read_text());bb=(ROOT/'cars/media'/(f.stem+'.dat')).read_bytes();hide=[j['optional'][k] for k in('driver','blinds') if k in j.get('optional',{})]
    who=j.get('who');seat=j.get('seat')
    build(f.stem,j['parts'],bb,[i for i in range(len(j['parts'])) if i not in hide],seated(who,seat) if who in P['people'] and seat else ())
    info[f.stem]={k:j[k] for k in('title','wheelR','wheelbase','size','lamps') if k in j}
(OUT/'cars.json').write_text(json.dumps(info,indent=1))
