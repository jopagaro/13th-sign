#!/usr/bin/env python3
# motion-cars (wave 3): where each vehicle ends and when it last moved, before against after (the places must be the same; the time is the cost)
#   python3 ends.py before/tel.json after/tel.json [from_frame to_frame]   (vehicles followed frame to frame; matched by where they start)
import json,sys,math
def load(fn,a,b):
    F=json.load(open(fn))['frames'][a:b];T=[];prev=[]
    for i,f in enumerate(F):
        cur=[]
        for c in ([dict(f['me'],who='ME',mesh='e911')] if f.get('me') else [])+[c for c in f['cars'] if c.get('mesh')!='?']:
            lab=(c.get('who') or '')+'/'+c['mesh'].replace('_open','');p=c['p'];best=None;bd=1.5
            for t in prev:
                if t['lab']==lab and t['f']==i-1:
                    d=math.hypot(p[0]-t['p'][0],p[1]-t['p'][1])
                    if d<bd:bd=d;best=t
            if best is None:best={'lab':lab,'p0':p,'last':i,'first':i};T.append(best)
            elif math.hypot(p[0]-best['p'][0],p[1]-best['p'][1])>.005:best['last']=i
            best['p']=p;best['f']=i;cur.append(best)
        prev=cur
    return [t for t in T if t['f']-t['first']>30]
a=int(sys.argv[3]) if len(sys.argv)>3 else 0;b=int(sys.argv[4]) if len(sys.argv)>4 else None
A=load(sys.argv[1],a,b);B=load(sys.argv[2],a,b)
for t in A:
    c=[u for u in B if u['lab']==t['lab']];
    if not c:print('  %-16s only before'%t['lab']);continue
    u=min(c,key=lambda u:math.hypot(u['p0'][0]-t['p0'][0],u['p0'][1]-t['p0'][1]))
    p,q=t['p'],u['p'];d=math.hypot(p[0]-q[0],p[1]-q[1]);dh=abs(math.degrees(math.atan2(p[3],p[4])-math.atan2(q[3],q[4])))%360
    print('  %-16s from (%7.1f,%7.1f)  end moved %5.2f m %5.1f deg   last moved %5.1f s -> %5.1f s'%(t['lab'],t['p0'][0],t['p0'][1],d,min(dh,360-dh),(t['last']+a)/30,(u['last']+a)/30))
