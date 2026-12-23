#!/usr/bin/env python3
# python3 plans.py <name> <before|after>  -> p-<name>-<which>.json (before pages: the built pages as they were, copied to the scratchpad bh/)
import sys,json
BH='/private/tmp/claude-501/s/562095880547/scratchpad/bh/'
FIX="""(()=>{if(window.__fixed)return 'fixed';window.__fixed=1;const g=typeof cam0!=='undefined'&&typeof cam0==='function';const k=g?cam0:camera;
const f=(p,l,fv,...r)=>{const C=window.__cam;if(!C)return k(p,l,fv,...r);const P=typeof C.P==='function'?C.P():at(...C.P),L=typeof C.L==='function'?C.L():at(...C.L);return k(P,L,C.f,0,.05)};
if(g)cam0=f;else camera=f;return g?'cam0':'camera'})();"""
def cam(P,L,f):return "window.__cam={P:%s,L:%s,f:%s};1"%(json.dumps(P),json.dumps(L),f)
P={}
CAPP="[W.ph,+r.s.toFixed(2),+r.x.toFixed(2),+r.yaw.toFixed(3),+r.v.toFixed(2),+(r.turn||0).toFixed(2),+CARS.slr.s.toFixed(2),+CARS.slr.x.toFixed(2),+(CARS.slr.a||0).toFixed(3),+(CARS.slr.steer||0).toFixed(2)]"
P['cap-roll']=dict(url='routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn',wait=200,
 setup=FIX+cam([-9,-9,9],[-7,0,0],64),frames=64,every=250,probe=CAPP,probeEvery=2)
P['cap-uturn']=dict(url='routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn-gate',wait=2500,
 setup=FIX+"(()=>{W.eli.hide=1;RIDER.who.eli=ELIDAY;W.ph='uturn';W.ut=0;W.ud=0;W.blend=1;"+cam([0,0,0],[0,0,0],60).replace('window.__cam=','window.__cam0=')+"})();(()=>{const S=GATE.car[0],X=GATE.car[1];window.__cam={P:[S-4,X-4,14],L:[S-4,X-4.5,0],f:66};return [S,X,r.yaw]})()",
 frames=72,every=250,probe=CAPP,probeEvery=2)
P['cap-arrive']=dict(url='routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn-gate',wait=2500,
 setup=FIX+"(()=>{W.eli.hide=1;RIDER.who.eli=ELIDAY;W.conrad.hide=0;W.ph='arrive';W.blend=1;Object.assign(r,{s:-70,x:-1.8,yaw:0,v:14,end:0});action={gas:1};window.__cam={P:[-27,-9,5],L:[-24,1,0],f:62};return 1})()",
 steps=[dict(at=1500,js="action={};1")],frames=56,every=250,probe=CAPP,probeEvery=2)

RIVP="[W.ph,+r.s.toFixed(2),+r.x.toFixed(2),+r.yaw.toFixed(3),+r.v.toFixed(2),...['tripp','julian','hollis','fitz','darius'].flatMap(k=>[+CARS[k].s.toFixed(2),+CARS[k].x.toFixed(2),+(CARS[k].a||0).toFixed(3),+(CARS[k].v||0).toFixed(2)])]"
P['riv-grid']=dict(url='routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry-terms',wait=3000,
 setup=FIX+"(()=>{getIn=async()=>{};W.busy=true;W.P.ELI.hide=1;RIDER.who.eli=ELIDAY;toGrid();window.__cam={P:[-14,12,15],L:[-8,-2,0],f:72};return [r.s,r.x]})()",frames=80,every=250,probe=RIVP,probeEvery=2)
P['riv-arrive']=dict(url='routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry-after',wait=200,
 setup=FIX+"(()=>{window.__cam={P:()=>at(M.gate+6,13,16),L:()=>at(M.gate+14,-1,0),f:70};return [M.gate,M.fin,r.s,r.v]})()",frames=64,every=250,probe=RIVP,probeEvery=2)
P['riv-out']=dict(url='routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry-after',wait=200,
 setup=FIX+"(()=>{window.__cam={P:()=>at(M.gate-15,-14,15),L:()=>at(M.gate-16,0,0),f:72};return [M.gate,TOP.out]})()",
 steps=[dict(at=11000,js="(()=>{getIn=async()=>{};W.ph='gates';goOut();return ['fitz','hollis','tripp'].map(k=>[CARS[k].s,CARS[k].x])})()")],frames=110,every=250,probe=RIVP,probeEvery=2)

SCP="[W.ph,CAR.run?+CAR.run.d.toFixed(2):-1,CAR.M?+CAR.M[12].toFixed(3):0,CAR.M?+CAR.M[13].toFixed(3):0,+(CAR.h||0).toFixed(4),CAR.run?+CAR.run.v.toFixed(2):0,...['black','red'].flatMap(k=>{const b=BIKES[k];return [+b.s.toFixed(3),+b.x.toFixed(3),+(b.a||0).toFixed(4),+(b.lean||0).toFixed(3),+(b.v||0).toFixed(2)]})]"
P['sc-car']=dict(url='routes/scorpio/The-13th-Sign-Scorpio.html#alone&m=saturday&s=scorpio-kerb',wait=3000,
 setup=FIX+"(()=>{CAR.run={t:0,d:0,v:0};window.__cam={P:[-16,-5,9],L:[8,3,0],f:74};return [CAR.s,CAR.x,CAR.h]})()",frames=64,every=250,probe=SCP,probeEvery=1)
P['sc-bikes']=dict(url='routes/scorpio/The-13th-Sign-Scorpio.html#alone&m=saturday&s=scorpio-kerb',wait=3000,
 setup=FIX+"(()=>{BIKES.black.who='elibt';BIKES.red.who='scarlett';BIKES.black.path={t:0,dur:4.2,pts:[[BIKES.black.s,BIKES.black.x],[BIKES.black.s+1.2,BIKES.black.x-.5],[-2.2,2.4],[-.6,1.6],[0,RT.startX]]};BIKES.red.path={t:-.6,dur:5.0,pts:[[BIKES.red.s,BIKES.red.x],[BIKES.red.s+1.6,BIKES.red.x-.7],[2.2,1.2],[4.6,-1.4],[6,RT.opponents[0].g[1]]]};window.__cam={P:[-1,-7,10],L:[0,2.5,0],f:62};return [RT.startX,RT.opponents[0].g]})()",frames=48,every=250,probe=SCP,probeEvery=1)

P['vi-in']=json.load(open('../carmotion/p-vi-in.json'))[0]
P['li-start']=dict(url='routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-race',wait=1500,setup="JSON.stringify({ph:LIBRA10.D10.ph})",frames=180,every=250,
 probe="[LIBRA10.D10.ph,W.ph,+r.s.toFixed(2),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(3),r.o&&r.o[0]?+r.o[0].s.toFixed(2):0,r.o&&r.o[0]?+r.o[0].x.toFixed(3):0,r.o&&r.o[0]?+(r.o[0].y||0).toFixed(3):0,r.o&&r.o[0]?+r.o[0].v.toFixed(2):0,clock]",probeEvery=4)
name,which=sys.argv[1],sys.argv[2]
p=dict(P[name]);p['name']=name
if which=='before':p['url']=BH+p['url']
json.dump([p],open(f'p-{name}-{which}.json','w'),indent=0);print(f'p-{name}-{which}.json')
