"""Reading and writing the character packs of the crowd engine (32-byte vertices, u32 triangles, see ../README.md)."""
import json,numpy as np
from pathlib import Path
DT=np.dtype([('p','<f4',3),('n','i1',4),('u','<u2',2),('b','u1',4),('w','u1',4),('m','u1',4)])
ROOT=Path(__file__).resolve().parents[2]            # the folder that holds beaumont/, altair/, ...
CW=ROOT.parent/'character-work'                     # local character sources, not in the repository
class Pack:
    def __init__(s,stem):
        s.info=json.loads(Path(str(stem)+'.json').read_text());b=np.fromfile(str(stem)+'.bin',np.uint8);n=s.info['verts'];s.V=b[:n*32].copy().view(DT);s.I=b[n*32:].copy().view('<u4');s.anim=np.fromfile(str(stem)+'.anim','<f4').reshape(-1,s.info['bones'],12)
    def tris(s,r):return s.I[r[0]:r[0]+r[1]].reshape(-1,3)
    def clip(s,n):a,c=s.info['clips'][n];return s.anim[a:a+c]
class Out:
    """collects pieces; piece() returns the [first index, count] range the engine wants"""
    def __init__(s):s.V=[];s.I=[];s.nv=0;s.ni=0
    def add(s,V,T):
        if not len(T):return
        u,inv=np.unique(T,return_inverse=True);s.V.append(V[u]);s.I.append((inv.reshape(-1)+s.nv).astype('<u4'));s.nv+=len(u);s.ni+=T.size
    def range(s,f):a=s.ni;f();return [a,s.ni-a]
    def write(s,stem,info,clips,dur,dist):
        V=np.concatenate(s.V);I=np.concatenate(s.I);at=0;C={}
        for k,a in clips.items():C[k]=[at,len(a)];at+=len(a)
        A=np.concatenate([a.reshape(len(a),-1) for a in clips.values()]).astype('<f4')
        info=dict(info,verts=len(V),indices=info.get('indices',len(I)),totalIndices=len(I),clips=C,dur=dur,dist=dist);info['min']=V['p'].min(0).tolist();info['max']=V['p'].max(0).tolist()
        Path(str(stem)+'.bin').write_bytes(V.tobytes()+I.tobytes());Path(str(stem)+'.anim').write_bytes(A.tobytes());Path(str(stem)+'.json').write_text(json.dumps(info,separators=(',',':')));print(Path(stem).name,len(V),'verts',len(I)//3,'triangles',A.nbytes//1024,'kB of clips')
