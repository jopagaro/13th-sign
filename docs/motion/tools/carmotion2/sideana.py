#!/usr/bin/env python3
# python3 sideana.py <shots dir>: per car track, the sideways step per frame (metres across the car's own nose), its worst and 99th percentile,
# and slip measured over 0.25 s windows (immune to a single sub-centimetre telemetry blip)
import sys,json,math
T=json.load(open(sys.argv[1]+'/tel.json'));tracks=[]
for f in T:
    for q in f['cars']:
        if q.get('k')=='bike' or not q['p']:continue
        best=None
        for tr in tracks:
            l=tr[-1]
            if f['t']-l[0]>400:continue
            dd=math.dist(l[1][:3],q['p'][:3])
            if dd<3 and (best is None or dd<best[0]):best=(dd,tr)
        if best and best[1][-1][0]!=f['t']:best[1].append((f['t'],q['p']))
        else:tracks.append([(f['t'],q['p'])])
for i,tr in enumerate(tracks):
    if len(tr)<5 or math.dist(tr[0][1][:3],tr[-1][1][:3])<.5:continue
    side=[];win=[]
    for (t1,b),(t2,c) in zip(tr,tr[1:]):
        fx,fy=c[3],c[4];n=math.hypot(fx,fy);side.append(abs((fx*(c[1]-b[1])-fy*(c[0]-b[0]))/n))
    j=0
    for k in range(len(tr)):
        while tr[k][0]-tr[j][0]>250:j+=1
        a,c=tr[j][1],tr[k][1];dx,dy=c[0]-a[0],c[1]-a[1];d=math.hypot(dx,dy)
        if d<.25:continue
        m=tr[(j+k)//2][1];fx,fy=m[3],m[4];sl=math.degrees(math.asin(max(-1,min(1,(fx*dy-fy*dx)/(math.hypot(fx,fy)*d)))))
        win.append(min(abs(sl),180-abs(sl)))
    s=sorted(side);print('car%d frames %d sideways step worst %.3f m, 99%% %.3f m; slip over 0.25 s worst %.1f deg'%(i,len(tr),s[-1],s[int(.99*len(s))],max(win) if win else 0))
