#!/usr/bin/env python3
# motion-cars (wave 3): smoothness of every vehicle in a rec.mjs tel.json (stepped at a fixed frame time, so frame-to-frame numbers are motion, not timing):
#  yaw spike: a frame whose heading change is > 0.4 deg and > 3x both neighbours' (a one-frame kink); pos kink: second difference of position
#  over 2 cm in a frame (a step); jerk: from position, m/s^3 (95th percentile and peak, while moving); slip: angle between nose and motion (moving > 0.5 m/s)
#   python3 smooth.py tel.json [name]
import json,sys,math
d=json.load(open(sys.argv[1]));F=d['frames'];ms=d.get('meta',{}).get('ms',1000/30)/1000;name=sys.argv[2] if len(sys.argv)>2 else sys.argv[1]
tracks={};prev=[];nid=0
for i,f in enumerate(F):
    cur=[]
    for c in ([dict(f['me'],who='ME',mesh='e911')] if f.get('me') else [])+[c for c in f['cars'] if c.get('mesh')!='?']:
        p=c['p'];lab=c.get('who') or c.get('mesh','?').replace('_open','')
        best=None;bd=1.2
        for u in prev:
            if u['lab']!=lab or u.get('used'):continue
            dd=math.hypot(p[0]-u['p'][0],p[1]-u['p'][1])
            if dd<bd:bd=dd;best=u
        if best:best['used']=1;tid=best['id']
        else:nid+=1;tid='%s#%d'%(lab,nid)
        tracks.setdefault(tid,[]).append((i,p[0],p[1],math.atan2(p[3],p[4])))
        cur.append(dict(id=tid,lab=lab,p=p))
    prev=cur
def wrap(a):return (a+math.pi)%(2*math.pi)-math.pi
rows=[]
for tid,T in tracks.items():
    T=[t for t in T];
    if len(T)<10:continue
    mv=max(math.hypot(t[1]-T[0][1],t[2]-T[0][2]) for t in T)
    if mv<.3:continue
    spikes=0;ymax=0;kinks=0;kmax=0;J=[];slip=0
    for k in range(1,len(T)-1):
        a,b,c=T[k-1],T[k],T[k+1]
        if b[0]-a[0]!=1 or c[0]-b[0]!=1:continue
        d1=abs(wrap(b[3]-a[3]));d2=abs(wrap(c[3]-b[3]))
        ymax=max(ymax,d1)
        if k>1:
            d0=abs(wrap(a[3]-T[k-2][3]))
            if d1>math.radians(.4) and d1>3*d0 and d1>3*d2:spikes+=1
        sx=c[1]-2*b[1]+a[1];sy=c[2]-2*b[2]+a[2];s2=math.hypot(sx,sy);kmax=max(kmax,s2)
        if s2>.02:kinks+=1
        v=math.hypot(c[1]-a[1],c[2]-a[2])/(2*ms)
        if v>.5:
            mvA=math.atan2(c[1]-a[1],c[2]-a[2]);sl=abs(wrap(mvA-b[3]));sl=min(sl,math.pi-sl);slip=max(slip,sl)
        if k>=2 and k+2<len(T) and T[k+2][0]-T[k-2][0]==4:
            p=[T[k+j] for j in (-2,-1,0,1,2)]
            # third difference of position / ms^3
            jx=(p[4][1]-2*p[3][1]+2*p[1][1]-p[0][1])/(2*ms**3);jy=(p[4][2]-2*p[3][2]+2*p[1][2]-p[0][2])/(2*ms**3)
            if v>.3:J.append(math.hypot(jx,jy))
    J.sort();j95=J[int(len(J)*.95)] if J else 0;jmax=J[-1] if J else 0
    rows.append((tid,len(T),round(mv,1),spikes,round(math.degrees(ymax),2),kinks,round(kmax*100,1),round(j95,1),round(jmax,1),round(math.degrees(slip),1)))
print(f'== {name}: id frames moved(m) yawSpikes maxYawStep(deg) posKinks(>2cm) maxKink(cm) jerk95 jerkMax slipMax(deg)')
for r in sorted(rows,key=lambda r:-r[3]):print('  ',*r)
