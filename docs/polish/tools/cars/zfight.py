# find near-coplanar overlapping triangles of different materials in a kit car (.json+.dat)
import json,struct,sys,numpy as np
from collections import defaultdict
name=sys.argv[1];d=json.load(open(f'cars/media/{name}.json'));b=open(f'cars/media/{name}.dat','rb').read()
for p in d['parts']:
  if 's' not in p or 'bodywork' not in p['n'] and 'roof' not in p['n']:continue
  v,n,t=p['s'];V=np.frombuffer(b[v:v+18*n],dtype=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('m','u1',4)]))
  I=np.frombuffer(b[v+18*n:v+18*n+2*t],dtype='<u2').reshape(-1,3)
  P=V['p'].astype(float)/9000;K=V['m'][:,3];C=V['m'][:,:3]
  A,B_,Cc=P[I[:,0]],P[I[:,1]],P[I[:,2]];N=np.cross(B_-A,Cc-A);ar=np.linalg.norm(N,axis=1);ok=ar>1e-9;N[ok]/=ar[ok,None]
  cen=(A+B_+Cc)/3;kk=K[I[:,0]]
  grid=defaultdict(list)
  for i,c in enumerate(cen):
    if ok[i]:grid[tuple((c/.01).astype(int))].append(i)
  pairs=defaultdict(int);ex={}
  for i,c in enumerate(cen):
    if not ok[i]:continue
    g=tuple((c/.01).astype(int))
    for dx in(-1,0,1):
     for dy in(-1,0,1):
      for dz in(-1,0,1):
       for j in grid.get((g[0]+dx,g[1]+dy,g[2]+dz),()):
        if j<=i or abs(np.dot(N[i],N[j]))<.97:continue
        dist=abs(np.dot(cen[j]-A[i],N[i]))
        if dist<.0025 and np.linalg.norm(cen[j]-cen[i])<.012:
          key=(int(kk[i]),int(kk[j]),round(dist*1000,1));pairs[key]+=1;ex[key]=(cen[i].round(3),tuple(C[I[i,0]]),tuple(C[I[j,0]]))
  print(p['n'],n,t)
  for k,c in sorted(pairs.items(),key=lambda x:-x[1])[:25]:print(' ',k,c,ex[k])
