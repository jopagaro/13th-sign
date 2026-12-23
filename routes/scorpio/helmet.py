"""Eli's helmet as a thing on its own, for the hands and the piano lid before the race: the very helmet the race rider wears (elibt, castkit/race.py:
Vera's helmet in black with two thin silver lines), cut out of ../../racekit/media/cast/elibt.* (the head's and the visor's triangles that are not skin)
and taken into the head's own frame (x right, y forward, z up, about the middle of the shell). Writes helmet.js: HELMESH={n,p,nr,c,k}, one record a
triangle: three corners in mm (int16), its normal (int8), its colour (sqrt of linear, from the rider's picture) and the road's material for it.
    python3 -B helmet.py"""
import json,base64
from pathlib import Path
import numpy as np
from PIL import Image
CAST=Path(__file__).resolve().parent.parent.parent/'racekit/media/cast'
LOD=1                                                     # the middle one: about 4000 triangles, round enough at a metre
d=json.loads((CAST/'elibt.json').read_text());b=(CAST/'elibt.bin').read_bytes();V=d['v']
vb=np.frombuffer(b[:V*24],dtype=np.uint8).reshape(V,24)
P=vb[:,0:6].copy().view(np.int16).reshape(V,3)/9000.;kind=vb[:,7];uv=vb[:,12:16].copy().view(np.uint16).reshape(V,2)/65535.;jt=vb[:,16:20]
ix=np.frombuffer(b[V*24:],dtype=np.uint16)
head,visor=d['bones'].index('head'),d['bones'].index('visor')
T=np.concatenate([ix[s:s+n].reshape(-1,3) for s,n in d['lods'][LOD]])
on=np.isin(jt[T,0],[head,visor]).all(1)&np.isin(kind[T[:,0]],[4,5,6])
T=T[on]
# into the head's frame at rest (its inverse bind), then about the shell's middle
M=np.array(d['inv'][head]).reshape(4,4).T
L=(np.c_[P,np.ones(V)]@M.T)[:,:3]
shell=np.isin(kind[T[:,0]],[4]);A=L[np.unique(T[shell])];c=(A.min(0)+A.max(0))/2;L-=c
print('shell size (m):',np.round(A.max(0)-A.min(0),3),'triangles:',len(T))
img=np.asarray(Image.open(CAST/'elibt.webp').convert('RGB')).astype(float)/255;H,W=img.shape[:2]
u=uv[T].mean(1);col=img[np.clip((u[:,1]*(H-1)).round().astype(int),0,H-1),np.clip((u[:,0]*(W-1)).round().astype(int),0,W-1)]
k=kind[T[:,0]];mat=np.select([k==5,k==6,k==0],[29,26,25],26)
col[k==6]=[.03,.035,.045]                                 # the smoke visor, closed
lin=col**2.2;cq=np.clip(np.sqrt(lin)*255+.5,0,255).astype(np.uint8)
p=L[T];n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
pm=np.clip((p*1000).round(),-32767,32767).astype(np.int16)
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out=Path(__file__).resolve().parent/'helmet.js'
out.write_text('// Eli\'s helmet on its own (helmet.py): the race rider\'s, cut out of racekit/media/cast/elibt. One record a triangle\n'
 f'const HELMESH={{n:{len(T)},p:"{b64(pm)}",nr:"{b64((n*127).round().astype(np.int8))}",c:"{b64(cq)}",k:"{b64(mat.astype(np.uint8))}",top:{L[np.unique(T)][:,2].max():.3f}}};\n')
print('wrote',out,out.stat().st_size//1024,'kB')
