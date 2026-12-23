# motion-cars audit: python3 near.py <shots/cars/name> [maxd]: other vehicles near the player car, in the player car's frame (ahead, right), and their speed
import json,math,sys
T=json.load(open(sys.argv[1]+'/tel.json'));R=float(sys.argv[2]) if len(sys.argv)>2 else 3.5
last={}
for i,f in enumerate(T):
    me=f.get('me') and f['me']['p']
    if not me:continue
    fx,fy=me[3],me[4];n=math.hypot(fx,fy) or 1;fx/=n;fy/=n
    for q in f['cars']:
        p=q['p']
        if not p:continue
        dx,dy=p[0]-me[0],p[1]-me[1];a=dx*fx+dy*fy;s=dx*fy-dy*fx
        # other car heading
        ox,oy=p[3],p[4];rel=math.degrees(math.atan2(ox*fy-oy*fx,ox*fx+oy*fy))
        if abs(a)<R+1.0 and abs(s)<R*0.6 and math.hypot(dx,dy)>.05:
            print(f"{(f['t']-T[0]['t'])/1000:6.2f} {f['ph']} ahead={a:5.2f} right={s:5.2f} relyaw={rel:6.1f} parts={q['parts']} who={q['who']} myv={f['me']['v']}")
