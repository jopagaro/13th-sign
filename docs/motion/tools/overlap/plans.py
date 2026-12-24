#!/usr/bin/env python3
# motion-cars (wave 3): plans for rec.mjs. python3 plans.py <before|after|copy:DIR> name... > plan.json
#   before: the pages as they were when wave 3 started (cloned into the scratchpad bh3/); after: the game's own built pages;
#   copy:DIR: a verification copy built outside the game folders (DIR stands for the repo root there)
import sys,json
BH='/private/tmp/claude-501/s/562095880547/scratchpad/bh3/'
FIX="""(()=>{if(window.__fixed)return 'fixed';window.__fixed=1;const g=typeof cam0!=='undefined'&&typeof cam0==='function';const k=g?cam0:camera;
const f=(p,l,fv,...r)=>{const C=window.__cam;if(!C)return k(p,l,fv,...r);const P=typeof C.P==='function'?C.P():at(...C.P),L=typeof C.L==='function'?C.L():at(...C.L);return k(P,L,C.f,0,.05)};
if(g)cam0=f;else camera=f;return g?'cam0':'camera'})();"""
def cam(P,L,f):return "window.__cam={P:%s,L:%s,f:%s};1"%(json.dumps(P),json.dumps(L),f)
P={}
RIV='routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s='
P['riv-grid']=dict(url=RIV+'rivalry-terms',wait=3000,
 setup=FIX+"(()=>{getIn=async()=>{};W.busy=true;W.P.ELI.hide=1;RIDER.who.eli=ELIDAY;toGrid();window.__cam={P:[-14,12,15],L:[-8,-2,0],f:72};return [r.s,r.x]})()",frames=600)
P['riv-arrive']=dict(url=RIV+'rivalry-after',wait=200,
 setup=FIX+"(()=>{window.__cam={P:()=>at(M.gate+6,13,16),L:()=>at(M.gate+14,-1,0),f:70};return [M.gate,M.fin,r.s,r.v]})()",frames=600)
P['riv-out']=dict(url=RIV+'rivalry-after',wait=200,
 setup=FIX+"(()=>{window.__cam={P:()=>at(M.gate-15,-14,15),L:()=>at(M.gate-16,0,0),f:72};return [M.gate,TOP.out]})()",
 steps=[dict(f=330,js="(()=>{getIn=async()=>{};W.ph='gates';goOut();return ['fitz','hollis','tripp'].map(k=>[CARS[k].s,CARS[k].x])})()")],frames=900)
CAP='routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s='
P['cap-roll']=dict(url=CAP+'capricorn',wait=200,setup=FIX+cam([-9,-9,9],[-7,0,0],64),frames=480)
P['cap-arrive']=dict(url=CAP+'capricorn-gate',wait=2500,
 setup=FIX+"(()=>{W.eli.hide=1;RIDER.who.eli=ELIDAY;W.conrad.hide=0;W.ph='arrive';W.blend=1;Object.assign(r,{s:-70,x:-1.8,yaw:0,v:14,end:0});action={gas:1};window.__cam={P:[-27,-9,5],L:[-24,1,0],f:62};return 1})()",
 steps=[dict(f=45,js="action={};1")],frames=450)
P['cap-uturn']=dict(url=CAP+'capricorn-gate',wait=2500,
 setup=FIX+"(()=>{W.eli.hide=1;RIDER.who.eli=ELIDAY;W.ph='uturn';W.ut=0;W.ud=0;W.blend=1;const S=GATE.car[0],X=GATE.car[1];window.__cam={P:[S-4,X-4,14],L:[S-4,X-4.5,0],f:66};return [S,X,r.yaw]})()",frames=540)
SC='routes/scorpio/The-13th-Sign-Scorpio.html#alone&m=saturday&s=scorpio-kerb'
P['sc-car']=dict(url=SC,wait=3000,setup=FIX+"(()=>{CAR.run={t:0,d:0,v:0};window.__cam={P:[-16,-5,9],L:[8,3,0],f:74};return [CAR.s,CAR.x,CAR.h]})()",frames=480)
P['sc-bikes']=dict(url=SC,wait=3000,
 setup=FIX+"(()=>{BIKES.black.who='elibt';BIKES.red.who='scarlett';BIKES.black.path={t:0,dur:4.2,pts:[[BIKES.black.s,BIKES.black.x],[BIKES.black.s+1.2,BIKES.black.x-.5],[-2.2,2.4],[-.6,1.6],[0,RT.startX]]};BIKES.red.path={t:-.6,dur:5.0,pts:[[BIKES.red.s,BIKES.red.x],[BIKES.red.s+1.6,BIKES.red.x-.7],[2.2,1.2],[4.6,-1.4],[6,RT.opponents[0].g[1]]]};window.__cam={P:[-1,-7,10],L:[0,2.5,0],f:62};return [RT.startX,RT.opponents[0].g]})()",frames=360)
# after the fix in routes/scorpio/story.js (his first turn off the stand: 0.8 m on, 1.0 m out)
P['sc-bikes-after']=dict(P['sc-bikes'],setup=P['sc-bikes']['setup'].replace("[BIKES.black.s+1.2,BIKES.black.x-.5]","[BIKES.black.s+.8,BIKES.black.x-1.0]"))
P['riv-after-lost']=dict(url=RIV+'rivalry-after',wait=200,setup=FIX+"(()=>{window.__cam={P:()=>at(M.gate+2,-16,17),L:()=>at(M.gate+8,0,0),f:74};return [M.gate,M.fin,W.won]})()",frames=2700,talk=40,shoot=3)
P['riv-after-won']=dict(url=RIV+'rivalry-after',wait=200,setup=FIX+"(()=>{STORY.S.flag('rivalry.won',1);begin('rivalry-after');window.__cam={P:()=>at(M.gate+2,-16,17),L:()=>at(M.gate+8,0,0),f:74};return [M.gate,M.fin,W.won]})()",frames=2700,talk=40,shoot=3)
RCAM="window.__cam={P:()=>at(M.gate+2,-16,17),L:()=>at(M.gate+8,0,0),f:74};"
P['riv-lost-out']=dict(url=RIV+'rivalry-after',wait=200,setup=FIX+"(()=>{"+RCAM+"return [M.gate,M.fin,W.won]})()",
 steps=[dict(f=900,js="(()=>{W.won=false;goOut();return 1})()"),dict(f=1500,js="(()=>{goIn(['julian','darius','charlie','sebastian']);return 1})()")],frames=2700,shoot=3)
P['riv-won-in']=dict(url=RIV+'rivalry-after',wait=200,setup=FIX+"(()=>{STORY.S.flag('rivalry.won',1);begin('rivalry-after');"+RCAM+"return [M.gate,M.fin,W.won]})()",
 steps=[dict(f=900,js="(()=>{goIn(['tripp','hollis','fitz','julian','darius','charlie','sebastian'],{hollis:['ASHBY','R']});return 1})()")],frames=2100,shoot=3)
# wave 1 moments (../carmotion/p-*.json), their steps moved from ms to 1/30 s frames
import os
W1=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../carmotion')
for n in ['libra-pre','libra-after','libra-park','keepup-finish','aq-park','aq-naomi','leo-goes','leo-home','vi-out','vi-in','vi-push']:
    q=json.load(open(os.path.join(W1,'p-'+n+'.json')))[0];q=dict(q);url=q['url']
    P['w1-'+n]=dict(url=url,wait=q.get('wait',4000),setup=q.get('setup'),steps=[dict(f=int(st['at']/33.33),js=st['js']) for st in q.get('steps',[])],
      frames=int(q.get('frames',60)*q.get('every',250)/33.33))
names=sys.argv[2:];w=sys.argv[1];out=[]
for n in names:
    p=dict(P[n]);p['name']=n;p.setdefault('w',640);p.setdefault('h',360);p.setdefault('shoot',1)
    if w=='before':p['url']=BH+p['url']
    elif w.startswith('copy:'):p['url']=w[5:].rstrip('/')+'/'+p['url']
    out.append(p)
print(json.dumps(out))
