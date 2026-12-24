#!/usr/bin/env python3
# motion-npc (wave 3): plans for rec.mjs (overlap-routes). python3 plans.py <before|after|DIR> name... > plan.json
#   before: the copies built from the sources as wave 3 found them (scratchpad npc-before/); after: verification copies (scratchpad vbn/routes/<page>/);
# The story is played by itself: lines advance, and auto.js walks Eli (a story walk) to whoever or wherever the beat waits for, then takes the prompt.
import sys,json,os
HERE=os.path.dirname(os.path.abspath(__file__));AUTO=open(os.path.join(HERE,'auto.js')).read()
SP='/private/tmp/claude-501/s/562095880547/scratchpad/'
PAGE={'libra':'Libra','virgo':'Virgo','aquarius':'Aquarius','leo':'Leo','rivalry':'Rivalry','capricorn':'Capricorn','scorpio':'Scorpio','pisces':'Pisces'}
NEAR="const NR=(q,d)=>()=>{const e=W.eli||W.P.ELI,dx=e.s-q().s,dy=e.x-q().x,l=Math.hypot(dx,dy)||1;return [q().s+dx/l*d,q().x+dy/l*d]};"
M={}
def m(name,page,step,day,auto,frames=3600,**k):M[name]=dict(page=page,step=step,day=day,auto=auto,frames=frames,**k)
m('libra-steps','libra','libra-steps','saturday','{}',3600)
m('virgo-kerb','virgo','virgo-kerb','saturday',NEAR+"window.__AUTO={up:NR(()=>W.vera,1.7),tocar:()=>carPt(carOf(),...INOUT.e911.stand)}",4200)
m('leo-plaza','leo','leo-plaza','saturday',NEAR+"window.__AUTO={aria:NR(()=>W.aria,1.9),kerb:()=>ALT.meet}",4800)
m('leo-after','leo','leo-after','saturday',NEAR+"window.__AUTO={aria:NR(()=>W.aria,1.9),kerb:()=>ALT.meet}",4200)
m('capricorn-gate','capricorn','capricorn-gate','sunday',NEAR+"window.__AUTO={meet:NR(()=>W.conrad,2.2),form:NR(()=>W.conrad,1.9),todrive:()=>sideOf(r.s,r.x,r.yaw,-1.1,.1),gates:()=>sideOf(r.s,r.x,r.yaw,-1.1,.1)}",4800)
m('scorpio-orpheus','scorpio','scorpio-orpheus','saturday',NEAR+"window.__AUTO={find:()=>U(0,2.1),leo:NR(()=>W.leo,2.4),out:NR(()=>W.leo,2.4),scarlett:()=>U(-3.95,3.15)}",4800)
m('rivalry-terms','rivalry','rivalry-terms','sunday',"window.__AUTO={totripp:()=>[TABLES.long.s+2.6,-10.6],tocar:()=>carPt(carOf('me'),...INOUT.e911.stand)}",4500)
m('rivalry-after','rivalry','rivalry-after','sunday',"window.__AUTO={tovera:()=>[VB.s+1.5,VB.x]}",4500)
m('aquarius-garage','aquarius','garage','sunday',NEAR+"window.__AUTO={door:NR(()=>W.odell,2.2),naomi:NR(()=>W.naomi,2.0),tape:()=>[CAR.s,CAR.x-1.9],cones:()=>[CAR.s+.4,CAR.x-1.3]}",4800)
m('pisces','pisces','pisces','sunday','{}',900)
w=sys.argv[1];out=[]
for n in sys.argv[2:]:
    q=dict(M[n]);pg=q.pop('page');f='The-13th-Sign-%s.html'%PAGE[pg]
    base=SP+'npc-before/' if w=='before' else (SP+'vbn/routes/%s/'%pg if w=='after' else w.rstrip('/')+'/')
    p=dict(name=n,url=base+f+'#alone&m=%s&s=%s'%(q.pop('day'),q.pop('step')),wait=2500,frames=q.pop('frames'),talk=40,enter=0,shoot=0,
           setup=q.pop('auto'),each=AUTO,eachEvery=3,probeEvery=300,
           probe="(()=>{const e=W.eli||(W.P&&W.P.ELI);return {ph:W.ph,beat:W.beat,t:+(W.t||0).toFixed(1),talking:W.talking,busy:W.busy,go:PEOPLE_ON.filter(p=>p.go).map(p=>p.key||p.model).slice(0,6),eli:e?[+e.s.toFixed(1),+e.x.toFixed(1)]:null}})()")
    p.update(q);out.append(p)
print(json.dumps(out))
