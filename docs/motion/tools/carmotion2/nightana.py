#!/usr/bin/env python3
# python3 nightana.py <rec.json>...: Marina's pull-out (night.mjs): peak slip (motion against the nose), yaw rate, first-move yaw jump, speed, decel, body
import sys,json,math
for f in sys.argv[1:]:
    R=json.load(open(f));h=1/30;slip=0;yr=0;v=[];dec=0;first=None;bp=br=0
    for i in range(1,len(R)):
        a,b=R[i-1],R[i];dx,dy=b['x']-a['x'],b['y']-a['y'];d=math.hypot(dx,dy);v.append(d/h)
        da=(b['h']-a['h']+math.pi)%(2*math.pi)-math.pi;yr=max(yr,abs(da)/h*180/math.pi)
        if d>1e-3:
            mh=math.atan2(dx,dy);s=abs((mh-b['h']+math.pi)%(2*math.pi)-math.pi)*180/math.pi;slip=max(slip,s)
            if first is None:first=abs((b['h']-R[0]['h']+math.pi)%(2*math.pi)-math.pi)*180/math.pi
        bp=max(bp,abs(b['bp']));br=max(br,abs(b['br']))
    for i in range(1,len(v)):
        if v[i-1]>.3 and v[i]>.05:dec=max(dec,(v[i-1]-v[i])/h)
    print(f.split('/')[-3],f.split('/')[-2],'slip %.1f deg'%slip,'yaw rate %.0f deg/s'%yr,'first-move yaw %.1f deg'%(first or 0),'top %.1f m/s'%max(v),'decel %.1f'%dec,'body pitch/roll %.2f/%.2f deg'%(bp*180/math.pi,br*180/math.pi),'end',R[-1]['x'],R[-1]['y'],R[-1]['h'])
