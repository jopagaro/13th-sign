#!/usr/bin/env python3
# python3 bikeana.py <shots dir>...: the motorcycles in tel.json (seq.mjs records k 'bike' since carmotion-2): peak slip while moving > 0.5 m/s, frames over 5 deg
import sys,json,math
for D in sys.argv[1:]:
    T=json.load(open(D+'/tel.json'));B=[(f['t'],q['p']) for f in T for q in f['cars'] if q.get('k')=='bike'];out=[];prev=None
    for t,p in B:
        if prev:
            dt=(t-prev[0])/1000
            if dt>0 and math.dist(prev[1][:2],p[:2])<3:
                dx,dy=p[0]-prev[1][0],p[1]-prev[1][1];d=math.hypot(dx,dy);v=d/dt
                if v>.5 and d>.02:
                    fx,fy=p[3],p[4];sl=math.degrees(math.asin(max(-1,min(1,(fx*dy-fy*dx)/(math.hypot(fx,fy)*d)))));out.append((round(abs(sl),1),round(v,1),round((t-T[0]['t'])/1000,2)))
        prev=(t,p)
    out.sort(reverse=True);print(D,'moving frames',len(out),'peak slip',out[:3],'frames >5 deg',sum(1 for o in out if o[0]>5))
