# python3 probes.py <log> <plan name> [s_idx x_idx a_idx]: from a seq.mjs log, the probes of one plan: slip (travel direction against the yaw) and yaw rate
import sys,json,math
log,name=sys.argv[1],sys.argv[2];si,xi,ai=[int(v) for v in (sys.argv[3:6] if len(sys.argv)>5 else (1,2,3))]
on=0;rows=[]
for l in open(log):
    if l.startswith('ready '):on=l.split()[1]==name;continue
    if on and l.startswith('probe '):
        _,i,rest=l.split(' ',2)
        try:v=json.loads(rest)
        except:continue
        if isinstance(v,list):rows.append((int(i),v))
ms=0;yr=0
for (i0,a),(i1,b) in zip(rows,rows[1:]):
    try:ds=b[si]-a[si];dx=b[xi]-a[xi];da=b[ai]-a[ai]
    except:continue
    d=math.hypot(ds,dx)
    if d>.05:
        mv=math.atan2(dx,ds);sl=(mv-(a[ai]+b[ai])/2+math.pi)%(2*math.pi)-math.pi
        if abs(sl)>math.pi/2:sl=sl-math.copysign(math.pi,sl)  # reversing
        ms=max(ms,abs(sl));print(f'{i0:3d}->{i1:3d} travel {d:6.2f} m  slip {math.degrees(sl):6.1f} deg  dyaw {math.degrees(da):6.1f} deg')
    elif abs(da)>.01:print(f'{i0:3d}->{i1:3d} STILL ({d:.3f} m) dyaw {math.degrees(da):6.1f} deg')
print('max slip',round(math.degrees(ms),1))
