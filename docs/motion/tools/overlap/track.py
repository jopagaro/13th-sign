#!/usr/bin/env python3
# motion-cars (wave 3): print the vehicles of a tel.json every N frames: python3 track.py tel.json [every] [f0] [f1]
import json,sys,math
d=json.load(open(sys.argv[1]));F=d['frames'];ev=int(sys.argv[2]) if len(sys.argv)>2 else 30;f0=int(sys.argv[3]) if len(sys.argv)>3 else 0;f1=int(sys.argv[4]) if len(sys.argv)>4 else len(F)
for i in range(f0,min(f1,len(F)),ev):
    f=F[i];row=[]
    if f.get('me'):p=f['me']['p'];row.append('ME(%.1f,%.1f %d)'%(p[0],p[1],math.degrees(math.atan2(p[3],p[4]))))
    for c in f['cars']:p=c['p'];row.append('%s%s(%.1f,%.1f %d)'%(c['mesh'],(':'+c['who']) if c['who'] else '',p[0],p[1],math.degrees(math.atan2(p[3],p[4]))))
    print(i,f.get('ph'),' '.join(row))
