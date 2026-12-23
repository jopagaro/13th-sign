# for each non-paint triangle of a kit car's bodywork: is there a paint (k 4) surface within a few mm along its normal? (z-fighting)
import json,sys,numpy as np
from collections import defaultdict
DT=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('m','u1',4)])
def load(path,name):
  d=json.load(open(f'{path}/{name}.json'));b=open(f'{path}/{name}.dat','rb').read();out=[]
  for p in d['parts']:
    if 's' not in p:continue
    v,n,t=p['s'];V=np.frombuffer(b[v:v+18*n],dtype=DT);I=np.frombuffer(b[v+18*n:v+18*n+2*t],dtype='<u2').reshape(-1,3)
    out.append((p['n'],V,I,v))
  return d,out
def ray_hits(o,dirn,tris,cand,eps=1e-9):
  hits=[]
  for j in cand:
    a,b,c=tris[j];e1=b-a;e2=c-a;h=np.cross(dirn,e2);det=e1@h
    if abs(det)<eps:continue
    f=1/det;s=o-a;u=f*(s@h)
    if u<-1e-4 or u>1+1e-4:continue
    q=np.cross(s,e1);v=f*(dirn@q)
    if v<-1e-4 or u+v>1+1e-4:continue
    hits.append((f*(e2@q),j))
  return hits
def analyse(name,path='cars/media',lim=.0035):
  d,parts=load(path,name);res={}
  for pn,V,I,off in parts:
    P=V['p'].astype(float)/9000;K=V['m'][:,3]
    T=P[I];kk=K[I[:,0]];SH=4 if (kk==4).any() else int(np.bincount(kk).argmax());kk=np.where(kk==SH,4,np.where(kk==4,99,kk));paint=np.where(kk==4)[0]
    grid=defaultdict(list)
    for j in paint:
      lo=np.floor(T[j].min(0)/.02).astype(int);hi=np.floor(T[j].max(0)/.02).astype(int)
      for x in range(lo[0],hi[0]+1):
        for y in range(lo[1],hi[1]+1):
          for z in range(lo[2],hi[2]+1):grid[(x,y,z)].append(j)
    bad=defaultdict(list)
    for i in np.where(kk!=4)[0]:
      a,b,c=T[i];n=np.cross(b-a,c-a);ln=np.linalg.norm(n)
      if ln<1e-10:continue
      n/=ln;o=(a+b+c)/3;g=tuple(np.floor(o/.02).astype(int))
      hs=[h for h in ray_hits(o,n,T,grid.get(g,())) if abs(h[0])<lim]
      if hs:h=min(hs,key=lambda x:abs(x[0]));bad[int(kk[i])].append((i,h[0],h[1]))
    res[pn]=(V,I,off,bad)
    print(name,pn,{k:len(v) for k,v in bad.items()},{k:np.round(np.percentile([h for _,h,_ in v],[5,50,95])*1000,2).tolist() for k,v in bad.items()})
  return d,res
if __name__=='__main__':
  for n in sys.argv[1:]:analyse(n)
