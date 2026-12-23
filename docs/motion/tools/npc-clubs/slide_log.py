# planted-foot slide from a film log: python3 slide_log.py LOG [label] -> per person: median / p90 / max slide of the slower planted sole (m/s), frames moving
import sys,json,re,statistics as st
rows={}
dt=float(sys.argv[3]) if len(sys.argv)>3 else 1/30
for l in open(sys.argv[1]):
    m=re.match(r'f(\d+) (.*)',l.strip())
    if not m:continue
    d=json.loads(json.loads(m.group(2))) if m.group(2).startswith('"') else json.loads(m.group(2))
    for k,r in d.items():rows.setdefault(k,[]).append(r)
for k,R in rows.items():
    zs=sorted(min(r[9],r[12]) for r in R);g=zs[len(zs)//10]   # the floor: the 10th percentile of the lower sole
    sl=[];turn=[]
    for a,b in zip(R,R[1:]):
        if a[4]!=b[4] and False:continue
        sp=[((b[7+i*3]-a[7+i*3])**2+(b[8+i*3]-a[8+i*3])**2)**.5/dt for i in (0,1) if b[9+i*3]<g+.02]
        moving=abs(b[3])>.02 or abs(b[2]-a[2])>.005 or b[5]>.03
        if sp and moving:sl.append(min(sp))
    if not sl:print(k,'no moving frames');continue
    sl.sort();n=len(sl)
    print(f"{k:10s} frames {n:4d}  slide med {sl[n//2]:.3f}  p90 {sl[int(n*.9)]:.3f}  max {sl[-1]:.3f} m/s")
