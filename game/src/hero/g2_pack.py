"""Swaps the old code-built driver for the new hero in the built game data.
Run after src/build.py:  python3 src/hero/g2_pack.py <hero.npy from g1_bake.py> <folder with face/hair/eye/crest/skin png>
Rewrites media/3d.dat and media/parts.json and writes media/hero.png (the hero's texture atlas)."""
import json,struct,sys,numpy as np
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[2]/'media';d=np.load(sys.argv[1],allow_pickle=True).item();T=Path(sys.argv[2])
parts=json.loads((root/'parts.json').read_text());old=(root/'3d.dat').read_bytes()
parts=[a for a in parts if not a['n'].startswith('Hero ')]
STRIP={34,43,45,71}|set(range(58,70))
# atlas: face 1024 square at left, hair 512x512, eye and crest 256 squares
at=Image.new('RGBA',(2048,1024),(0,0,0,255));at.paste(Image.open(T/'face.png').convert('RGBA').resize((1024,1024),Image.LANCZOS),(0,0))
at.paste(Image.open(T/'hair.png').convert('RGBA').resize((512,512),Image.LANCZOS),(1024,0));at.paste(Image.open(T/'eye.png').convert('RGBA').resize((256,256),Image.LANCZOS),(1536,0))
at.paste(Image.open(T/'crest.png').convert('RGBA').resize((256,256),Image.LANCZOS),(1792,0));at.save(root/'hero.png')
skin=tuple(int(v) for v in np.array(Image.open(T/'skin.png').convert('RGB')).reshape(-1,3).mean(0))
REG={'head':(0,0,.5,1),'hair':(.5,0,.25,.5),'eyes':(.75,0,.125,.25),'crest':(.875,0,.125,.25)}
FLAT={'skin':(skin,18),'sweater':((21,27,50),9),'collar':((21,27,50),9),'shirt_collar':((158,182,222),0),'placket':((158,182,222),0),'trousers':((198,180,142),0),'shoe':((96,58,36),8),'sole':((26,21,18),0),'zip':((172,172,178),3)}
def M(a):
    m=np.eye(4);m[:3,:3]=np.array(a[:9]).reshape(3,3).T;m[:3,3]=a[9:];return m
headpivot=np.linalg.inv(M(parts[32]['k'][-1]))          # head follows the driver's animated head pivot
out=bytearray()
def keep(a):
    for nm in 'sg':
        if nm in a:
            st,n,t=a[nm];b=old[st:st+18*n+2*t];a[nm]=[len(out),n,t];out.extend(b)
            if len(out)%2:out.append(0)
for i,a in enumerate(parts):
    if i in STRIP:a.pop('s',None);a.pop('g',None)
    else:keep(a)
tot=0
for name,v in d.items():
    if not isinstance(v,dict):continue
    P,N,UV=v['P'].astype(np.float64),v['N'].astype(np.float64),v['UV'].astype(np.float64);par=1
    if name in ('head','hair','eyes'):par=32;P=P@headpivot[:3,:3].T+headpivot[:3,3];N=N@headpivot[:3,:3].T
    if name in REG:
        x,y,w,h=REG[name];u=np.clip(UV[:,0]-np.floor(UV[:,0].min()),0,1);U=np.c_[x+u*w,y+(1-np.clip(UV[:,1],0,1))*h];col=np.array([255,255,255,17])
    else:
        c,k=next(val for key,val in FLAT.items() if name.startswith(key));U=np.zeros((len(P),2));col=np.array([*c,k])
    rec=np.zeros(len(P),dtype=[('p','<i2',3),('n','i1',3),('z','u1'),('uv','<u2',2),('c','u1',4)])
    rec['p']=np.round(P*9000);rec['n']=np.round(np.clip(N,-1,1)*126);rec['uv']=np.round(np.clip(U,0,1)*65535);rec['c']=col
    uq,inv=np.unique(rec.view(('V',18)).ravel(),return_inverse=True);inv=inv.ravel()
    chunks=[(uq,inv)] if len(uq)<65536 else None
    if chunks is None:                        # split big meshes so indices fit in 16 bits
        chunks=[];tri=rec.view(('V',18)).reshape(-1,3);step=18000
        for s0 in range(0,len(tri),step):
            u2,i2=np.unique(tri[s0:s0+step].ravel(),return_inverse=True);chunks.append((u2,i2.ravel()))
    for j,(u2,i2) in enumerate(chunks):
        a={'n':'Hero '+name+('' if j==0 else ' %d'%j),'p':par,'m':[1,0,0,0,1,0,0,0,1,0,0,0],'s':[len(out),len(u2),len(i2)]}
        out.extend(u2.tobytes());out.extend(i2.astype('<u2').tobytes());parts.append(a);tot+=len(i2)//3
        if len(out)%2:out.append(0)
(root/'3d.dat').write_bytes(bytes(out));(root/'parts.json').write_text(json.dumps(parts,separators=(',',':')))
print('parts',len(parts),'hero triangles',tot,'dat bytes',len(out),'skin',skin)
