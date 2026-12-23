#!/usr/bin/env python3
# python3 scana.py: Scorpio's Porsche pull-out and the two bikes to the grid, from the probes in sc-before.log / sc-after.log (plans.py SCP)
import json,math,os
H=os.path.dirname(os.path.abspath(__file__))
for w in ['before','after']:
    sec=None;car=[];bk=[]
    for l in open(os.path.join(H,f'sc-{w}.log')).read().split('\n'):
        if l.startswith('ready sc-car'):sec='car'
        elif l.startswith('ready sc-bikes'):sec='bikes'
        elif l.startswith('probe'):(car if sec=='car' else bk).append(json.loads(l.split(' ',2)[2]))
    sl=yr=0
    for p,q in zip(car,car[1:]):
        dx,dy=q[2]-p[2],q[3]-p[3];d=math.hypot(dx,dy)
        if d>.3:sl=max(sl,math.degrees(abs((math.atan2(dx,dy)-q[4]+math.pi)%(2*math.pi)-math.pi)))
        yr=max(yr,abs(q[4]-p[4]))
    print(w,'porsche: peak slip %.1f deg, peak heading change per 0.25 s %.1f deg'%(sl,math.degrees(yr)))
    for j,name in [(6,'black'),(11,'red')]:
        first=None
        for p,q in zip(bk,bk[1:]):
            if first is None and (q[j]!=p[j] or q[j+1]!=p[j+1]):first=q[j+2]-p[j+2]
        print('   bike',name,'heading on its first step %.1f deg'%math.degrees(first or 0),'end heading %.1f deg'%math.degrees(bk[-1][j+2]),'peak lean %.2f rad'%max(abs(b[j+3]) for b in bk),'top %.1f m/s'%max(b[j+4] for b in bk))
