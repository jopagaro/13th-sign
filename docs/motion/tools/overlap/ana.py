#!/usr/bin/env python3
# motion-cars (wave 3): overlap sweep on recorded telemetry (rec.mjs tel.json, or the older seq.mjs tel.json).
# Every drawn frame: each vehicle an oriented box (its model's own length and width: rec.mjs records them; older files fall back to
# car 4.6 x 1.92, bike 2.05 x 0.8, the 911 4.30 x 1.80), people a 0.25 m circle, static blocks (rec.mjs 'blocks', world corners).
# Penetration depth by separating axes (the smallest push that parts them). Pairs that both stand still the whole time (two parked cars)
# are reported apart ("static"), since motion cannot fix them. Output: one row per pair and episode, worst first.
#   python3 ana.py <tel.json> [--name moment] [--json out.json] [--people] [--min 0.005]
import json,sys,math
args=sys.argv[1:];F=args[0];name=F;out=None;MIN=.005;PEOPLE='--people' in args
if '--name' in args:name=args[args.index('--name')+1]
if '--json' in args:out=args[args.index('--json')+1]
if '--min' in args:MIN=float(args[args.index('--min')+1])
T=json.load(open(F))
if isinstance(T,dict):META=T.get('meta',{});T=T['frames']
else:META={}
BLOCKS=META.get('blocks',[])
def dims(c,me=False):
    if c.get('L'):return c['L'],c['W']
    if me:return 4.30,1.80
    return (2.05,.8) if c.get('k')=='bike' else (4.6,1.92)
def box(p,L,W,off=0):
    x,y=p[0],p[1];fx,fy=p[3],p[4];n=math.hypot(fx,fy) or 1;fx/=n;fy/=n;rx,ry=fy,-fx
    cx,cy=x+fx*off,y+fy*off
    return (cx,cy,fx,fy,rx,ry,L/2,W/2)
def corners(b):
    cx,cy,fx,fy,rx,ry,hl,hw=b;return [(cx+fx*hl*a+rx*hw*c,cy+fy*hl*a+ry*hw*c) for a,c in ((1,1),(1,-1),(-1,-1),(-1,1))]
def pen(A,B):
    # SAT on the 4 axes of two boxes: the least overlap (<=0: apart)
    ca,cb=corners(A),corners(B);best=1e9
    for ax in ((A[2],A[3]),(A[4],A[5]),(B[2],B[3]),(B[4],B[5])):
        pa=[x*ax[0]+y*ax[1] for x,y in ca];pb=[x*ax[0]+y*ax[1] for x,y in cb]
        o=min(max(pa),max(pb))-max(min(pa),min(pb))
        if o<best:best=o
        if best<=0:return best
    return best
def penPoly(A,poly):
    # a box against a convex quad (static block)
    ca=corners(A);best=1e9;axes=[(A[2],A[3]),(A[4],A[5])]
    for i in range(len(poly)):
        x0,y0=poly[i];x1,y1=poly[(i+1)%len(poly)];l=math.hypot(x1-x0,y1-y0) or 1;axes.append(((y1-y0)/l,-(x1-x0)/l))
    for ax in axes:
        pa=[x*ax[0]+y*ax[1] for x,y in ca];pb=[x*ax[0]+y*ax[1] for x,y in poly]
        o=min(max(pa),max(pb))-max(min(pa),min(pb))
        best=min(best,o)
        if best<=0:return best
    return best
def penCircle(A,q,r=.25):
    cx,cy,fx,fy,rx,ry,hl,hw=A;dx,dy=q[0]-cx,q[1]-cy;u=dx*fx+dy*fy;v=dx*rx+dy*ry
    cu=max(-hl,min(hl,u));cv=max(-hw,min(hw,v));d=math.hypot(u-cu,v-cv)
    if abs(u)<=hl and abs(v)<=hw:return r+min(hl-abs(u),hw-abs(v))
    return r-d
# vehicles per frame, with an identity tracked across frames (nearest same-kind box of the frame before)
tracks=[];frames=[]
for fi,f in enumerate(T):
    vs=[]
    if f.get('me') and f['me'].get('p'):
        L,W=dims(f['me'],True);vs.append(dict(id='me',lab='Eli 911',b=box(f['me']['p'],L,W),p=f['me']['p']))
    for c in f.get('cars',[]):
        if c.get('mesh')=='?':continue   # a door or a part drawn by itself (its car is drawn too)
        if c.get('mesh','').endswith('_open'):c=dict(c,mesh=c['mesh'][:-5])
        L,W=dims(c);vs.append(dict(lab=(c.get('who') or c.get('mesh') or c['k']),k=c['k'],b=box(c['p'],L,W,c.get('off',0)),p=c['p']))
    # drop duplicates (a car drawn twice at one place)
    keep=[]
    for v in vs:
        if any(abs(v['p'][0]-u['p'][0])<.05 and abs(v['p'][1]-u['p'][1])<.05 for u in keep):continue
        keep.append(v)
    frames.append((f.get('t',fi*33.3),keep,f.get('people',[]),f.get('ph')))
# identity: greedy nearest to last frame's tracks
nid=0;prev=[]
for t,vs,pp,ph in frames:
    used=set()
    for v in vs:
        if v.get('id')=='me':continue
        best=None;bd=1.6
        for u in prev:
            if u['id'] in used or u.get('id')=='me':continue
            d=math.hypot(v['p'][0]-u['p'][0],v['p'][1]-u['p'][1])
            if d<bd and u['lab']==v['lab']:bd=d;best=u
        if best:v['id']=best['id'];used.add(best['id'])
        else:nid+=1;v['id']='v%d'%nid
    prev=vs
# blocks a car stands in (the page's own walking block round a parked car) are not things in its way
def inside(poly,x,y):
    sg=0
    for i in range(len(poly)):
        x0,y0=poly[i];x1,y1=poly[(i+1)%len(poly)];c=(x1-x0)*(y-y0)-(y1-y0)*(x-x0)
        if c!=0:
            if sg==0:sg=1 if c>0 else -1
            elif (c>0)!=(sg>0):return False
    return True
carblk=set()
for t,vs,pp,ph in frames[::10]:
    for v in vs:
        for bi,bl in enumerate(BLOCKS):
            if 'c' in bl and inside(bl['c'],v['p'][0],v['p'][1]):carblk.add(bi)
BLOCKS=[b for i,b in enumerate(BLOCKS) if i not in carblk and 'c' in b]
# which ids ever move
pos={}
for t,vs,pp,ph in frames:
    for v in vs:pos.setdefault(v['id'],[]).append((v['p'][0],v['p'][1]))
moved={k:max(math.hypot(a[0]-l[0][0],a[1]-l[0][1]) for a in l)>.05 for k,l in pos.items()}
labs={}
for t,vs,pp,ph in frames:
    for v in vs:labs.setdefault(v['id'],v['lab'])
PREV={}
ep={}  # key -> list of (t,depth,ph,where)
for t,vs,pp,ph in frames:
    for i in range(len(vs)):
        A=vs[i]
        for j in range(i+1,len(vs)):
            B=vs[j];d=pen(A['b'],B['b'])
            if d>MIN:
                k=tuple(sorted([A['id'],B['id']]));ep.setdefault(('veh',)+k,[]).append((t,d,ph,(round(A['p'][0],1),round(A['p'][1],1))))
        for bi,bl in enumerate(BLOCKS):
            d=penPoly(A['b'],bl['c'])
            if d>MIN:ep.setdefault(('blk',A['id'],bl.get('n','block%d'%bi)),[]).append((t,d,ph,(round(A['p'][0],1),round(A['p'][1],1))))
        if PEOPLE:
            seen=[]
            for q in pp:
                if any(u['n']==q['n'] and abs(u['p'][0]-q['p'][0])<.05 and abs(u['p'][1]-q['p'][1])<.05 for u in seen):continue
                seen.append(q)
                d=penCircle(A['b'],q['p'])
                if d>MIN:
                    cx,cy,fx,fy,rx,ry,hl,hw=A['b'];dx,dy=q['p'][0]-cx,q['p'][1]-cy;rel=(dx*fx+dy*fy,dx*rx+dy*ry);key=(A['id'],q['n'])
                    pv=PREV.get(key);PREV[key]=(rel,A['p'][0],A['p'][1],t)
                    carMoved=pv and math.hypot(A['p'][0]-pv[1],A['p'][1]-pv[2])>.001
                    carried=pv and math.hypot(rel[0]-pv[0][0],rel[1]-pv[0][1])<.02
                    if carMoved and carried:continue          # riding in it
                    if d>.55:continue                         # deep inside: sitting in it (a car driven through someone shows on the way in and out)
                    kind='ppl-car' if carMoved else 'ppl-walker'
                    ep.setdefault((kind,A['id'],q.get('n','person')),[]).append((t,d,ph,(round(A['p'][0],1),round(A['p'][1],1))))
rows=[]
for k,l in ep.items():
    # split into episodes (gap > 0.5 s)
    cur=[l[0]]
    for e in l[1:]:
        if e[0]-cur[-1][0]>500:rows.append((k,cur));cur=[e]
        else:cur.append(e)
    rows.append((k,cur))
R=[]
for k,l in rows:
    kind=k[0];a=k[1];b=k[2]
    st=kind=='veh' and not moved.get(a) and not moved.get(b)
    if kind=='blk':st=not moved.get(a)
    if kind.startswith('ppl'):st=False
    w=max(l,key=lambda e:e[1])
    R.append(dict(moment=name,kind=kind+('-static' if st else ''),a=labs.get(a,a)+'#'+a,b=(labs.get(b,b)+'#'+b) if kind=='veh' else b,
                  depth=round(w[1],3),dur=round((l[-1][0]-l[0][0])/1000+(1/30),2),t0=round((l[0][0]-frames[0][0])/1000,2),ph=w[2],at=w[3],n=len(l)))
R.sort(key=lambda r:(r['kind'].endswith('static') or r['kind']=='ppl-walker',-r['depth']))

nf=len(frames);dt=(frames[-1][0]-frames[0][0])/1000 if nf>1 else 0
print(f'== {name}: {nf} frames over {dt:.1f} s, {len(pos)} vehicles ({sum(moved.values())} moving), {len(BLOCKS)} blocks')
for r in R:print(f"  {r['kind']:<11} {r['depth']*100:6.1f} cm  {r['dur']:5.2f} s  t0 {r['t0']:6.2f}  {r['a']:<22} x {r['b']:<22} ph {r['ph']} at {r['at']}")
if out:json.dump(R,open(out,'w'),indent=0)
