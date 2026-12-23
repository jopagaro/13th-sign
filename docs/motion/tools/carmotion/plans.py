# python3 plans.py: writes the before/after plan files (same plans both times; OUTSUB picks the folder)
import json
FIX="""(()=>{if(window.__fixed)return 'fixed';window.__fixed=1;const g=typeof cam0!=='undefined'&&typeof cam0==='function';const k=g?cam0:camera;
const f=(p,l,fv,...r)=>{const C=window.__cam;if(!C)return k(p,l,fv,...r);const P=typeof C.P==='function'?C.P():at(...C.P),L=typeof C.L==='function'?C.L():at(...C.L);return k(P,L,C.f,0,.05)};
if(g)cam0=f;else camera=f;return g?'cam0':'camera'})()"""
def cam(P,L,f):return f"(()=>{{window.__cam={{P:{P},L:{L},f:{f}}};return 1}})()"
plans={}
# Libra 10 PM: both cars out of the kerb, round the Belvedere, side by side facing west
plans['libra-pre']=[{"name":"libra-pre","url":"routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-race","wait":1500,
 "setup":FIX+";"+cam("[A.kerb+3,-5.5,2.4]","[A.kerb+5,3.4,.6]",58)+";JSON.stringify({house:A.house,kerb:A.kerb,b:[CARS.bianca.s,CARS.bianca.x],ph:LIBRA10.D10.ph})",
 "steps":[{"at":9000,"js":cam("[A.house+97,-1,13]","[A.house+109,1,0]",62)}],
 "frames":110,"every":300,"probe":"[LIBRA10.D10.ph,+r.s.toFixed(1),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(2),+CARS.bianca.s.toFixed(1),+CARS.bianca.x.toFixed(2),+CARS.bianca.a.toFixed(2)]","probeEvery":5}]
# Libra after the line: on to the end of Orpheus Street, round, back to the kerb
plans['libra-after']=[{"name":"libra-after","url":"routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-race","wait":1500,
 "setup":FIX+";(()=>{const D=LIBRA10.D10;D.me.done=1;D.her.done=1;D.go=W.t-1;return D.ph})()",
 "steps":[{"at":2500,"js":"(()=>{const D=LIBRA10.D10;if(clock<22)clock=22;const o=r.o[0];Object.assign(r,{s:finish-70,v:24,x:1.6,yaw:0,time:100});if(o)Object.assign(o,{s:finish-58,v:24,x:-1.6});D.pw=D.bw='harbor';D.B=o?{L:LINE,s:o.s,x:o.x,v:24,br:0}:null;action={gas:1};return [D.ph,finish]})()"},
  {"at":5200,"js":"action={};"+cam("()=>{const q=RACE.fromSc(LINE,-29,0);return at(q[0],q[1],12)}","()=>{const q=RACE.fromSc(LINE,-43,.5);return at(q[0],q[1],0)}",62)}],
 "frames":100,"every":300,"probe":"[LIBRA10.D10.ph,+r.s.toFixed(1),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(2),r.o[0]&&+r.o[0].s.toFixed(1),r.o[0]&&+r.o[0].x.toFixed(2),r.o[0]&&+r.o[0].y.toFixed(2)]","probeEvery":5}]
# Libra 7:58: the Porsche into the kerb under the awning (the audit's run, plus a fixed view from across the street)
plans['libra-park']=[{"name":"libra-park","url":"routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-road","wait":6000,
 "setup":FIX+";JSON.stringify({ph:W.ph,s:r.s,kerb:A.kerb,cars:Object.values(CARS).map(c=>[c.s,c.x])})",
 "steps":[{"at":0,"js":"(()=>{Object.assign(r,{s:A.kerb-95,v:12,yaw:0});action={gas:1};W.t=5;return [W.ph,r.x]})()"},{"at":3000,"js":"action={};"+cam("[A.kerb-9,-.5,3.2]","[A.kerb+2,3.6,.5]",55)}],
 "frames":60,"every":250,"probe":"[W.ph,+r.s.toFixed(1),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(3),W.parked||0]","probeEvery":4}]
# Keep Up: past the flag, the 911 to Altair's kerb and Vera's Ducati into the gap
plans['keepup-finish']=[{"name":"keepup-finish","url":"routes/keep-up/The-13th-Sign-Keep-Up.html#alone&m=friday&s=keep-up","wait":6000,
 "setup":FIX+";JSON.stringify({phase,clock,s:r.s,fin:finish,stop:RT.stop})",
 "steps":[{"at":0,"js":"(()=>{if(clock<21)clock=21.5;Object.assign(r,{s:finish-140,v:36,x:-1.4,yaw:0,time:200});const o=r.o[0];Object.assign(o,{s:finish-120,v:34,x:1.6});action={gas:1};return [phase,clock]})()"},{"at":4500,"js":"action={};1"},
  {"at":6500,"js":cam("[8884.5,1.2,3.4]","[8895,7.6,.5]",52)}],
 "frames":80,"every":300,"probe":"[+r.s.toFixed(1),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(3),+r.end.toFixed(2),+r.o[0].s.toFixed(2),+r.o[0].x.toFixed(2),+r.o[0].v.toFixed(2),+r.o[0].y.toFixed(2)]","probeEvery":5}]
for k,v in plans.items():json.dump(v,open(f'p-{k}.json','w'),indent=0)
print(list(plans))
# Aquarius: Eli parks in front of the garage; Naomi takes the 911 in onto the lift
AQ="routes/aquarius/The-13th-Sign-Aquarius.html#alone&m=sunday&s=garage"
plans['aq-park']=[{"name":"aq-park","url":AQ,"wait":5000,"setup":FIX+";"+cam("[-84,3,6]","[-72,-9,0]",58)+";JSON.stringify({ph:W.ph,GA:GA.park})",
 "steps":[{"at":0,"js":"(()=>{Object.assign(CAR,{s:-118,x:-1,a:-.22,v:7.5,steer:0});action={};return [W.ph,CAR.s]})()"}],
 "frames":50,"every":250,"probe":"[W.ph,W.parking||0,+CAR.s.toFixed(2),+CAR.x.toFixed(2),+CAR.a.toFixed(2),+CAR.v.toFixed(2),+(CARS.red.steer||0).toFixed(2)]","probeEvery":4}]
plans['aq-naomi']=[{"name":"aq-naomi","url":AQ,"wait":5000,"setup":FIX+";"+cam("[-46,-1,9]","[-60,-15,0]",60)+";JSON.stringify({ph:W.ph})",
 "steps":[{"at":0,"js":"(()=>{Object.assign(CAR,{s:-38,x:-16,a:PI,v:0,steer:0});W.parking=1;carPath([[CAR.s,CAR.x],[CAR.s+8*cos(CAR.a),CAR.x+2],[GA.door-.5,GA.x[0]+4.5],[GA.door,GA.x[0]-1],[...GA.lift]],3.2,-PI/2,'na_naomi');return 1})()"}],
 "frames":60,"every":250,"probe":"[W.ph,!!W.cp,+CAR.s.toFixed(2),+CAR.x.toFixed(2),+CAR.a.toFixed(2),+CAR.v.toFixed(2),+(CARS.red.steer||0).toFixed(2)]","probeEvery":4}]
for k,v in plans.items():json.dump(v,open(f'p-{k}.json','w'),indent=0)
# Leo: Leo's car pulls out round Bianca in the square; after the line, everyone to Altair's kerb
LEO="routes/leo/The-13th-Sign-Leo.html#alone&m=saturday&s="
plans['leo-goes']=[{"name":"leo-goes","url":LEO+"leo-plaza","wait":6000,"setup":FIX+";"+cam("[3,-8.5,3.2]","[24,1.5,.6]",60)+";JSON.stringify({ph:W.ph,leo:[CARS.leo.s,CARS.leo.x,CARS.leo.a]})",
 "steps":[{"at":500,"js":"(()=>{CARS.leo.who=null;leoGoes(false);return [CARS.leo.go,CARS.leo.who]})()"}],
 "frames":40,"every":150,"probe":"[W.ph,+CARS.leo.s.toFixed(2),+CARS.leo.x.toFixed(2),+(CARS.leo.a||0).toFixed(3),+(CARS.leo.v||0).toFixed(2),+(CARS.leo.steer||0).toFixed(2)]","probeEvery":2}]
plans['leo-home']=[{"name":"leo-home","url":LEO+"leo","wait":6000,"setup":FIX+";JSON.stringify({ph:W.ph,fin:finish})",
 "steps":[{"at":7000,"js":"(()=>{if(W.ph!=='race')return 'not yet '+W.ph;if(typeof depart==='function')depart=()=>{};if(typeof leave==='function')leave=()=>{};if(typeof STORY==='object'&&STORY&&STORY.S)STORY.S.goal=()=>{};Object.assign(r,{s:finish-55,v:30,x:-1.4,yaw:0});r.o.forEach((o,i)=>Object.assign(o,{s:finish-30-i*9,v:30,x:[2,-2,1.5,-1.5,0,2.5,-2.5][i%7]}));action={gas:1};return [W.ph,finish]})()"},
  {"at":8200,"js":"action={};"+cam("[sBack(8888),-.5,4.6]","[sBack(8905),7.4,.5]",62)}],
 "frames":90,"every":300,"probe":"[W.ph,+r.s.toFixed(1),+r.x.toFixed(2),+r.v.toFixed(1),+r.yaw.toFixed(3),...r.o.map(o=>[o.d.name[0],+o.s.toFixed(1),+o.x.toFixed(2),+(o.y||0).toFixed(2),+o.v.toFixed(1)].join(' '))]","probeEvery":5}]
AQN="(()=>{Object.assign(CAR,{s:-87,x:-28,a:0,v:0,steer:0});W.ph='cones';W.cn=null;W.parking=1;const L=[[-82,-16],[-81.2,-8],[-78,-1],[-72,2.2],[-67,2],[-63.5,-1],[GA.door-.1,-5],[GA.door,GA.x[0]+5],[GA.door,GA.x[0]-1],[...GA.lift]];"\
 "if(typeof CARPATH==='object'){const phi=clamp(.8-CAR.a,.3,1.2),arc=CARPATH.arc(CAR.s,CAR.x,CAR.a+PI,5.6,phi,1),e=arc[arc.length-1];carPath(null,0,0,'na_naomi',[{pts:[[CAR.s,CAR.x],...arc],back:true,end:CAR.a+phi,top:1.3,brake:1,acc:.9,pause:.7},{pts:[e,...L],top:4.5,end:-PI/2,brake:2.2,lat:2.0,from:false}])}"\
 "else carPath([[CAR.s,CAR.x],[CAR.s+8*cos(CAR.a),CAR.x+2],[GA.door-.5,GA.x[0]+4.5],[GA.door,GA.x[0]-1],[...GA.lift]],3.2,-PI/2,'na_naomi');return typeof CARPATH})()"
plans['aq-naomi']=[{"name":"aq-naomi","url":AQ,"wait":5000,"setup":FIX+";"+cam("[-58,16,16]","[-74,-12,0]",68)+";JSON.stringify({ph:W.ph})",
 "steps":[{"at":0,"js":AQN}],"frames":90,"every":300,"probe":"[W.ph,!!W.cp,+CAR.s.toFixed(2),+CAR.x.toFixed(2),+CAR.a.toFixed(2),+CAR.v.toFixed(2),+(CARS.red.steer||0).toFixed(2)]","probeEvery":3}]
for k,v in plans.items():json.dump(v,open(f'p-{k}.json','w'),indent=0)
# Virgo: Vera's Ducati out of its gap to her grid place; at the school, in through the gate to her stop and Eli back into his bay; the push out under the gate
VI="routes/virgo/The-13th-Sign-Virgo.html#alone&m=saturday&s="
plans['vi-out']=[{"name":"vi-out","url":VI+"virgo-dance","wait":6000,"setup":FIX+";"+cam("[-1,-3.2,3.4]","[-4.6,4.8,.5]",58)+";JSON.stringify({ph:W.ph,VB,g:RT.opponents[0].g})",
 "steps":[{"at":500,"js":"(()=>{const o=r.o[0];W.ph='walk';W.busy=true;W.vera.hide=1;VB.parked=0;Object.assign(o,{s:VB.s,x:VB.x,y:0,v:0,lean:0,br:1});W.outT=0;W.out=1;return [o.s,o.x]})()"}],
 "frames":80,"every":250,"probe":"[W.ph,+r.o[0].s.toFixed(2),+r.o[0].x.toFixed(2),+(r.o[0].y||0).toFixed(3),+r.o[0].v.toFixed(2),+(r.o[0].cpSteer||0).toFixed(2),W.outT.toFixed(1)]","probeEvery":2}]
plans['vi-in']=[{"name":"vi-in","url":VI+"virgo","wait":6000,"setup":FIX+";JSON.stringify({ph:W.ph,fin:finish,lodge:M.lodge})",
 "steps":[{"at":5000,"js":"(()=>{clock=Math.max(clock,22);Object.assign(r,{s:finish-35,v:9,x:0,yaw:0});const o=r.o[0];Object.assign(o,{s:finish-22,v:7,x:.6,y:0});action={gas:1};return [W.ph,r.s]})()"},
  {"at":6500,"js":"action={};"+cam("[M.lodge+57-33,-7.5,7.5]","[M.lodge+57-46,-1.5,0]",64)}],
 "frames":80,"every":250,"probe":"[W.ph,+r.s.toFixed(2),+r.x.toFixed(2),+r.yaw.toFixed(3),+r.v.toFixed(2),+(r.turn||0).toFixed(2),r.arr?r.arr.ph:-1,+r.o[0].s.toFixed(2),+r.o[0].x.toFixed(2),+(r.o[0].y||0).toFixed(3),+r.o[0].v.toFixed(2)]","probeEvery":2}]
VIP="(()=>{const C=(X,Y)=>[M.lodge+57+Y,X],[bs,bx]=C(4.2,-46.6);Object.assign(VB,{s:bs,x:bx,a:0,parked:1,up:1});HELMET.on=0;W.vera.hide=0;"\
 "W.push=typeof CARPATH==='object'?{M:CARPATH.manoeuvre([{pts:[[bs,bx],...CARPATH.arc(bs,bx,0,2.0,PI,-1),C(1.5,-56.5),C(1.2,-61),C(3.4,-66.5),C(5.6,-71)],top:1.05,acc:.6,brake:.8}],{s:bs,x:bx,a:0,v:0,odo:0},{wb:1.43,maxSteer:2.8,rate:9})}"\
 ":{d:0,P:pushTrail([[bs,bx],C(3.2,-51),C(1.5,-56.5),C(1.2,-61),C(3.4,-66.5),C(5.6,-71)])};return 1})()"
plans['vi-push']=[{"name":"vi-push","url":VI+"virgo-gates","wait":6000,"setup":FIX+";"+cam("[M.lodge+57-41,9,5.5]","[M.lodge+57-55,1.5,.4]",62)+";JSON.stringify({ph:W.ph})",
 "steps":[{"at":3000,"js":VIP}],"frames":110,"every":250,"probe":"[W.ph,+VB.s.toFixed(2),+VB.x.toFixed(2),+(VB.a||0).toFixed(3),W.push&&W.push.done?1:0]","probeEvery":2}]
for k,v in plans.items():json.dump(v,open(f'p-{k}.json','w'),indent=0)
