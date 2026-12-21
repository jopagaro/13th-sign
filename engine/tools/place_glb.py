"""A place of the web game (13 floats a vertex: pos3 normal3 uv2 k ao par3, web axes) -> place.glb in Godot axes.
UV = uv; UV2.x = k + ao*.99; UV2.y = par packed: W and S in 2 cm steps, par.z in tenths (see place shader)."""
import sys,json
import numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0])
from glb import Glb
d=sys.argv[1].rstrip('/')+'/'
info=json.load(open(d+'scene.json'));raw=np.fromfile(d+'geo.bin','<f4')
g=Glb();nodes=[];meta={}
DOORWAYS=[(-22.45,-21.75,-1.0,1.0,.05,3.0),(20.3,21.0,-1.2,1.2,.35,4.4)]  # North Hall porch, wing west doors
parts=[(n,raw[p['offset']//4:p['offset']//4+p['floats']].reshape(-1,13).copy()) for n,p in info['parts'].items()]

def open_tower_arch(triangles):
    """Open the quad's exterior wall where the real stair arch meets it."""
    xyz = triangles[:, :, :3]
    west, east, north, top = 20.4, 28.8, 4.2, 13.0
    # The web courtyard closes the entire north face with a single quad.
    wall = (
        np.all(np.isclose(xyz[:, :, 1], north), axis=1)
        & np.isclose(xyz[:, :, 0].min(1), west)
        & np.isclose(xyz[:, :, 0].max(1), east)
        & np.isclose(xyz[:, :, 2].min(1), 0)
        & np.isclose(xyz[:, :, 2].max(1), top)
    )
    if not np.any(wall):
        return triangles

    # The wing provides the stone reveal and arch itself. Keep the courtyard
    # wall around its opening and preserve the original material and UVs.
    left, right, floor, lintel = 22.38, 23.78, 8.1, 10.65
    original = triangles[wall][0]
    basis = np.column_stack((original[:, 0], original[:, 2], np.ones(3)))
    attributes = np.linalg.solve(basis, original)
    wall_sections = [
        (west, left, 0, top), (right, east, 0, top),
        (left, right, 0, floor), (left, right, lintel, top),
    ]
    replacement = []
    for x0, x1, z0, z1 in wall_sections:
        corners = np.array([[x1, z0, 1], [x0, z0, 1], [x0, z1, 1], [x1, z1, 1]])
        vertices = (corners @ attributes).astype(triangles.dtype)
        replacement.extend((vertices[[0, 1, 2]], vertices[[0, 2, 3]]))
    return np.concatenate((triangles[~wall], replacement))

# the front gates' ironwork (k 44 between the posts) becomes two leaves that swing: gate0 west, gate1 east
for i,(n,v) in enumerate(parts):
    if n!='solid':continue
    t=open_tower_arch(v.reshape(-1,3,13));c=t[:,:,:3].mean(1);k=np.round(t[:,0,8])
    m=(k==44)&(np.abs(c[:,0])<3.3)&(np.abs(c[:,1]+57.2)<.5)
    parts[i]=(n,t[~m].reshape(-1,13))
    parts+= [('gate0',t[m&(c[:,0]<0)].reshape(-1,13)),('gate1',t[m&(c[:,0]>=0)].reshape(-1,13))]
for name,v in parts:
    if not len(v):continue
    ok=np.repeat(np.isfinite(v).all(1).reshape(-1,3).all(1),3)
    # optional: leave out triangles whose centre is beyond y < CLIP (web): where the road takes over
    if len(sys.argv)>2:
        cy=v[:,1].reshape(-1,3).mean(1);ok&=np.repeat(cy>float(sys.argv[2]),3)
    # doorways that now lead into the rebuilt interiors: the flat face the web drew across them goes (x0,x1,y0,y1,z0,z1, web)
    if name=='solid':
        t=v[:,:3].reshape(-1,3,3);c=t.mean(1);n=np.abs(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));n/=np.maximum(n.sum(1,keepdims=True),1e-9)
        for x0,x1,y0,y1,z0,z1 in DOORWAYS:
            ok&=np.repeat(~((c[:,0]>x0)&(c[:,0]<x1)&(c[:,1]>y0)&(c[:,1]<y1)&(c[:,2]>z0)&(c[:,2]<z1)&(n[:,0]>.7)),3)
    v=v[ok]
    pos=np.stack([v[:,0],v[:,2],-v[:,1]],1);nor=np.stack([v[:,3],v[:,5],-v[:,4]],1)
    nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-6)
    k=np.round(v[:,8]);ao=np.clip(v[:,9],0,1)
    W=np.clip(np.round(v[:,10]*50),0,127);S=np.clip(np.round(v[:,11]*50),0,127);Z=np.clip(np.round(v[:,12]*10)+512,0,1023)
    uv2=np.stack([k+ao*.99,(W*128+S)*1024+Z],1).astype('<f4')
    # split big parts so Godot can cull them: cells of 16 m
    cx=np.floor(pos[0::3,0]/16).astype(int)*1000+np.floor(pos[0::3,2]/16).astype(int) if name in('solid','cut') else np.zeros(len(pos)//3,int)
    for c in np.unique(cx):
        t=np.repeat(cx==c,3)
        at=dict(POSITION=g.acc(pos[t].astype('<f4'),'VEC3',34962,bounds=True),NORMAL=g.acc(nor[t].astype('<f4'),'VEC3',34962),
            TEXCOORD_0=g.acc(v[t,6:8].astype('<f4'),'VEC2',34962),TEXCOORD_1=g.acc(uv2[t],'VEC2',34962))
        g.j['meshes'].append(dict(name=f'{name}_{c}',primitives=[dict(attributes=at,material=g.material(name.split('_')[0] if not name.startswith(('leaf','gate')) else 'leaf'))]))
        g.j['scenes'][0]['nodes'].append(g.node(name=f'{name}_{c}',mesh=len(g.j['meshes'])-1));nodes.append(name)
from pathlib import Path
g.save(Path(d+'place.glb'))
print(len(nodes),'meshes',sum(len(v) for n,v in parts)//3,'triangles')
