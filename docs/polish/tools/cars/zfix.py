# Lifts the trim, lamp and grille pieces of a kit car that lie on or just over the body shell (paint, k 4) a further 4.5 mm out along the
# shell's outward normal, so they stop z-fighting with it (the black-and-white "camouflage" in the lamps, grilles and vents of the gt.py family).
# Each connected piece moves as a whole, by the same amount, so layered details (bezel, lens, reflector) keep their order.
# Rewrites cars/media/<name>.dat in place (positions int16 at 1/9000 m). From wt-master: python3 docs/polish/tools/cars/zfix.py coupe tourer ...
import sys,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);import zfight2 as Z
GAP=.0045;LO=-.0015;HI=.020
def comps(I,ok):
  par=list(range(len(I)))
  def f(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
  first={}
  for t in np.where(ok)[0]:
    for v in I[t]:
      if v in first:par[f(t)]=f(first[v])
      else:first[v]=t
  return f
for name in sys.argv[1:]:
  path='cars/media';raw=bytearray(open(f'{path}/{name}.dat','rb').read())
  d,res=Z.analyse(name,path,lim=HI);total=0
  for pn,(V,I,off,bad) in res.items():
    if not any(w in pn for w in ('body','roof','lamp')):continue
    P=V['p'].astype(float)/9000;Nv=V['n'].astype(float);K=V['m'][:,3];T=P[I];kk=K[I[:,0]];SH=4 if (kk==4).any() else int(np.bincount(kk).argmax());kk=np.where(kk==SH,4,np.where(kk==4,99,kk))
    # merge vertices at the same place, so a piece split by smoothing groups is still one piece
    key={};vid=np.array([key.setdefault((tuple(V['p'][i]),int(K[i])),i) for i in range(len(V))]);J=vid[I]
    f=comps(J,kk!=4);acc={}
    for k,lst in bad.items():
      for i,h,j in lst:
        a,b,c=T[i];n=np.cross(b-a,c-a);n/=np.linalg.norm(n);o=(a+b+c)/3;hit=o+n*h
        no=Nv[I[j]].sum(0);ln=np.linalg.norm(no)
        if ln<1e-6:continue
        no/=ln;cur=np.dot(o-hit,no)
        if LO<=cur<=HI:acc.setdefault(f(i),[]).append(no)
    push=np.zeros((len(V),3))
    for t in np.where(kk!=4)[0]:
      r=f(t)
      if r in acc:
        nn=np.mean(acc[r],0);nn/=np.linalg.norm(nn)+1e-9
        for v in I[t]:push[v]=GAP*nn
    idx=np.where(np.abs(push).sum(1)>0)[0];total+=len(idx)
    newp=np.round((P[idx]+push[idx])*9000).astype('<i2')
    for vi,q in zip(idx,newp):raw[off+18*vi:off+18*vi+6]=q.tobytes()
    print(name,pn,'pieces moved',len(acc),'vertices',len(idx))
  open(f'{path}/{name}.dat','wb').write(raw)
# Second stage: two detail pieces on the same spot (a lens laid on its bezel at the same height) fight each other. The smaller piece is the
# one laid on top, so it goes a further 1.5 mm out along the outward normal of the pair.
from collections import defaultdict
for name in sys.argv[1:]:
  path='cars/media';raw=bytearray(open(f'{path}/{name}.dat','rb').read());d,parts=Z.load(path,name)
  for pn,V,I,off in parts:
    if not any(w in pn for w in ('body','roof','lamp')):continue
    P=V['p'].astype(float)/9000;Nv=V['n'].astype(float);K=V['m'][:,3];T=P[I];kk=K[I[:,0]];SH=4 if (kk==4).any() else int(np.bincount(kk).argmax());kk=np.where(kk==SH,4,np.where(kk==4,99,kk))
    key={};vid=np.array([key.setdefault((tuple(V['p'][i]),int(K[i])),i) for i in range(len(V))]);J=vid[I]
    f=comps(J,kk!=4);det=np.where(kk!=4)[0];root=np.array([f(t) if kk[t]!=4 else -1 for t in range(len(T))])
    area=defaultdict(float)
    for t in det:area[root[t]]+=np.linalg.norm(np.cross(T[t][1]-T[t][0],T[t][2]-T[t][0]))/2
    grid=defaultdict(list)
    for j in det:
      lo=np.floor(T[j].min(0)/.02).astype(int);hi=np.floor(T[j].max(0)/.02).astype(int)
      for x in range(lo[0],hi[0]+1):
        for y in range(lo[1],hi[1]+1):
          for z in range(lo[2],hi[2]+1):grid[(x,y,z)].append(j)
    lift={}
    for i in det:
      a,b,c=T[i];n=np.cross(b-a,c-a);ln=np.linalg.norm(n)
      if ln<1e-10:continue
      n/=ln;o=(a+b+c)/3;g=tuple(np.floor(o/.02).astype(int))
      for h,j in Z.ray_hits(o,n,T,[j for j in grid.get(g,()) if root[j]!=root[i]]):
        if abs(h)>.0012:continue
        small,big=(root[i],root[j]) if area[root[i]]<area[root[j]] else (root[j],root[i])
        if area[small]>.95*area[big]:continue   # two pieces of a size: no telling which is on top
        out=Nv[I[i]].sum(0)+Nv[I[j]].sum(0);out/=np.linalg.norm(out)+1e-9
        lift.setdefault(small,[]).append(out)
    push=np.zeros((len(V),3))
    for t in det:
      if root[t] in lift:
        nn=np.mean(lift[root[t]],0);nn/=np.linalg.norm(nn)+1e-9
        for v in I[t]:push[v]=.0015*nn
    idx=np.where(np.abs(push).sum(1)>0)[0]
    newp=np.round((P[idx]+push[idx])*9000).astype('<i2')
    for vi,q in zip(idx,newp):raw[off+18*vi:off+18*vi+6]=q.tobytes()
    print(name,pn,'stacked pieces lifted',len(lift),'vertices',len(idx))
  open(f'{path}/{name}.dat','wb').write(raw)
