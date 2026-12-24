#!/usr/bin/env python3
# motion-npc (wave 3): people overlap sweep on a rec.mjs (overlap-routes) tel.json. Every frame, everybody on foot is a 0.25 m circle at their
# real position, tested against everybody else on foot (Eli too), every car as its oriented box (the model's own length and width, sizes.json
# of ../overlap) and every block of the page (BLOCK, minus the blocks round cars, which the cars' own boxes stand for).
# Hidden people and people riding or lifted into a seat are left out; two people both seated (a bench) are left out.
# One row per pair and episode (a gap over 0.5 s splits them), ranked by depth x duration.
#   python3 ana.py tel.json [--min 0.01] [--json out.json] [--quiet]
import json,sys,math,os
a=sys.argv[1:];F=a[0];MIN=float(a[a.index('--min')+1]) if '--min' in a else .01;OUT=a[a.index('--json')+1] if '--json' in a else None
R=.25
SZ=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../overlap/sizes.json')))
SZ.update({'jaguar':SZ['tourer'],'bike':[2.05,.78],'car':[4.6,1.92],'ducati':[2.05,.78],'m6':SZ['v10']})
T=json.load(open(F));FR=T['frames'];name=T['meta'].get('name',F)
def dims(mesh):
    for k in (mesh,mesh.replace('_open','')):
        if k in SZ:return SZ[k]
    return SZ['car']
def circBox(ps,px,c):
    _,mesh,s,x,ang=c[:5];L,Wd=dims(mesh);fs,fx=math.cos(ang),math.sin(ang);ds,dx=ps-s,px-x;u=ds*fs+dx*fx;v=-ds*fx+dx*fs;hl,hw=L/2,Wd/2
    if abs(u)<=hl and abs(v)<=hw:return R+min(hl-abs(u),hw-abs(v))
    cu=max(-hl,min(hl,u));cv=max(-hw,min(hw,v));return R-math.hypot(u-cu,v-cv)
def circRect(ps,px,b):
    s0,s1,x0,x1=b;lo,hi=min(x0,x1),max(x0,x1)
    if s0<=ps<=s1 and lo<=px<=hi:return R+min(ps-s0,s1-ps,px-lo,hi-px)
    cs=max(s0,min(s1,ps));cx=max(lo,min(hi,px));return R-math.hypot(ps-cs,px-cx)
ep={};blk=[];prevCar={}
for fi,f in enumerate(FR):
    t=f['t'];ph=f.get('ph')
    if 'blk' in f:blk=f['blk']
    P=[p for p in f['ppl'] if 'h' not in p[6] and 'r' not in p[6] and 'l' not in p[6]]
    cars=f['cars'];mv={}
    for c in cars:
        k=c[0];pv=prevCar.get(k);mv[k]=bool(pv and math.hypot(c[2]-pv[0],c[3]-pv[1])>.002);prevCar[k]=(c[2],c[3])
    carC=[(c[2],c[3]) for c in cars]
    blks=[b for b in blk if not any(abs((b[0]+b[1])/2-cs)<.35 and abs((b[2]+b[3])/2-cx)<.35 for cs,cx in carC)]
    for i in range(len(P)):
        p=P[i]
        for j in range(i+1,len(P)):
            q=P[j]
            if 's' in p[6] and 's' in q[6]:continue
            d=2*R-math.hypot(p[3]-q[3],p[4]-q[4])
            if d>MIN:
                kind='eli' if ('e' in p[6] or 'e' in q[6]) else 'ppl'
                ep.setdefault((kind,p[1]+'#'+str(p[0]),q[1]+'#'+str(q[0])),[]).append((t,d,ph,(p[3],p[4]),p[7]+q[7],p[6]+'/'+q[6]))
        if 's' in p[6]:continue                                   # seated (a car seat, a hood, a table's chair): intended contact
        for c in cars:
            d=circBox(p[3],p[4],c)
            if d>MIN:ep.setdefault(('car-moving' if mv.get(c[0]) else 'car',p[1]+'#'+str(p[0]),c[0]+':'+c[1]),[]).append((t,d,ph,(p[3],p[4]),p[7],p[6]))
        for bi,b in enumerate(blks):
            d=circRect(p[3],p[4],b)
            if d>MIN:ep.setdefault(('block',p[1]+'#'+str(p[0]),'blk@%.1f,%.1f'%((b[0]+b[1])/2,(b[2]+b[3])/2)),[]).append((t,d,ph,(p[3],p[4]),p[7],p[6]))
rows=[]
t0=FR[0]['t'] if FR else 0
for k,l in ep.items():
    cur=[l[0]]
    for e in l[1:]:
        if e[0]-cur[-1][0]>500:rows.append((k,cur));cur=[e]
        else:cur.append(e)
    rows.append((k,cur))
out=[]
for k,l in rows:
    w=max(l,key=lambda e:e[1]);dur=(l[-1][0]-l[0][0])/1000+1/30;moving=any(e[4]>.05 for e in l)
    if k[0]=='car' and not moving and min(e[1] for e in l)>.45:k=('car-placed',)+k[1:]   # stood deep in a parked car's box the whole time: a placement (or astride a bike), not a move
    out.append(dict(moment=name,kind=k[0],a=k[1],b=k[2],depth=round(w[1],3),dur=round(dur,2),t0=round((l[0][0]-t0)/1000,2),ph=w[2],at=[round(w[3][0],2),round(w[3][1],2)],moving=moving,flags=w[5],score=round(w[1]*dur,4)))
out.sort(key=lambda r:(r['kind']=='car-placed',-r['score']))
dt=(FR[-1]['t']-t0)/1000 if FR else 0
print(f'== {name}: {len(FR)} frames, {dt:.1f} s, {len(out)} episodes (min {MIN*100:.0f} cm)')
if '--quiet' not in a:
    for r in out[:40]:print(f"  {r['kind']:<10} {r['depth']*100:5.1f} cm {r['dur']:6.2f} s t0 {r['t0']:6.2f} {'MOV' if r['moving'] else 'still'} {r['a']:<18} x {r['b']:<22} ph {r['ph']} at {r['at']} {r['flags']}")
if OUT:json.dump(out,open(OUT,'w'),indent=0)
