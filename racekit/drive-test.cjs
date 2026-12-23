// r-drive: the manual gearbox without a browser. node drive-test.cjs   (from racekit/; --car for the 911 only)
// 1. Ridge Gate with check.cjs's pilot steering, the 911 five ways: the automatic (must be check.cjs's 51.25 s exactly), a driver who shifts
//    up at the shift light and down when the gear below has room (a little quicker), one who shifts early (slower), one who shifts at the
//    first amber lamps (about the automatic), and one who never leaves third (bounces off the limiter, overheats, recovers, still finishes).
// 2. A drag on a flat straight (Ridge Gate's turns and hills taken out), 911 and bike: time to 400 m from the line, the same five drivers,
//    and for the bike the limiter in second gear. The bike's Ridge Gate race is printed too (its line through the bends is chaotic with a
//    car's pilot, so it is reported, not judged). Exits 1 if any expectation fails.
const fs=require('fs'),read=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf-8');
const base=read('engine').split('const {sin')[1].replace(/^/,'const {sin').split('function program')[0]+read('world').split('const envPr')[0];
function run(bike,flat){
 const src=base+(bike||flat?"const ROUTE_TEST={"+(bike?"player:'bike',":'')+"intro:false,opponents:"+(flat?'[]':"[{name:'Gemma',kind:'bike',color:'teal',lane:-1.6}]")+"};":'')+(bike?read('bike'):'')+read('race')+read('pilot')+`
 ${flat?'turns.length=0;height=()=>0;':''}
 const out=[];
 // shift bots: up at P.up rpm, down when the gear below would be under P.down rpm; P.top is the highest gear they use
 function bot(q,a,P){
  const E=GEARBOX.spec('e911'),g=q.gear,B=q.p&&BIKE.BK,n=q.p?6:5;
  const rpmIn=k=>q.p?q.v/B.rw*B.ratios[k-1]*60/(2*Math.PI):GEARBOX.rpmAt(E,q.v,k),A={...a,manual:1};
  if(P.wait>0){P.wait--;return A}
  if(g<Math.min(n,P.top)&&rpmIn(g)>=P.up&&a.gas){A.up=1;P.wait=24}
  else if(g>1&&rpmIn(g-1)<P.down){A.down=1;P.wait=24}
  return A}
 const drivers=[['auto',null],['perfect',{up:${bike?10000:7120},down:${bike?8600:6500},top:9}],['early',{up:${bike?7600:5000},down:${bike?5500:3600},top:9}],
  ['amber',{up:${bike?9150:6620},down:${bike?8000:6000},top:9}],['limiter',{up:${bike?10000:7120},down:${bike?8600:6500},top:${bike?2:3}}]];
 for(const [name,P] of drivers){
  GEARBOX.set(!!P);
  let q=fresh(),hot=0,hotAt=-1,coolAt=-1,cutT=0,at400=-1;
  if(P){q.rpm=${bike?6400:5600};q.pre=1;if(q.p){q.p.rpm=q.rpm;q.p.pre=1}}   // revs held in the launch window on the line
  const st={wait:0,...P},T=${flat?(bike?30:40):120};
  for(let j=0;j<120*T&&!q.end;j++){
   let a=${flat?'(d=>({left:Math.max(0,-d),right:Math.max(0,d),gas:1}))(clamp((-1.2-q.x)*.455-.144*q.vel,-1,1))':'pilot(q)'};if(P)a=bot(q,a,st);
   raceStep(q,1/120,a);
   const R=q.p||q;if(R.hot&&!hot){hot=1;hotAt=q.time}if(hot===1&&!R.hot){hot=2;coolAt=q.time}if(R.cut)cutT+=1/120;if(at400<0&&q.s>=400)at400=q.time;
  }
  const R=q.p||q;
  out.push({name,won:q.won,time:+(${flat}?at400:q.finishTime).toFixed(3),v:+q.v.toFixed(1),gap:+(q.s-q.b).toFixed(1),launch:R.launchQ||'',perfect:R.perfect||0,ups:R.ups||0,downs:R.downs||0,heatMax:+(R.heatMax||0).toFixed(2),overheats:R.hotN||0,hotAt:+hotAt.toFixed(1),coolAt:+coolAt.toFixed(1),limiter:+cutT.toFixed(1)});
 }
 GEARBOX.set(false);
 out`;
 return eval(src)
}
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail=1};
const show=(t,R)=>{console.log('\n'+t);for(const o of R)console.log(' '+JSON.stringify(o));return Object.fromEntries(R.map(o=>[o.name,o]))};
const pc=(x,y)=>((1-x/y)*100).toFixed(2)+'%';
{
 const T=show('911, RIDGE GATE RACE',run(false,false)),a=T.auto,p=T.perfect,e=T.early,m=T.amber,l=T.limiter;
 ok(a.won&&Math.abs(a.time-51.25)<.001,'automatic is check.cjs exactly: '+a.time);
 ok(p.time<a.time&&p.time>a.time*.985,'shifting at the light is a little quicker than the automatic: '+p.time+' vs '+a.time+' ('+pc(p.time,a.time)+')');
 ok(e.time>a.time,'shifting early bogs: '+e.time+' vs '+a.time);
 ok(Math.abs(m.time-a.time)<a.time*.006,'shifting at the amber lamps is about the automatic: '+m.time+' vs '+a.time);
 ok(l.overheats>=1&&l.coolAt>l.hotAt&&l.time>0,'living on the limiter in third overheats ('+l.hotAt+' s), recovers ('+l.coolAt+' s) and still finishes ('+l.time+' s)');
 ok(p.overheats===0&&m.overheats===0&&a.heatMax===0,'neither the automatic nor a clean manual overheats (heat max '+p.heatMax+')');
}
for(const bike of process.argv.includes('--car')?[false]:[false,true]){
 const T=show((bike?'BIKE':'911')+', DRAG TO 400 M ON THE FLAT',run(bike,true)),a=T.auto,p=T.perfect,e=T.early,m=T.amber,l=T.limiter;
 ok(p.time<a.time&&p.time>a.time*.95,'shifting at the light is a little quicker than the automatic: '+p.time+' vs '+a.time+' ('+pc(p.time,a.time)+')');
 ok(e.time>p.time+.1,'shifting early bogs: '+e.time+' vs '+p.time);
 ok(Math.abs(m.time-a.time)<a.time*.02,'shifting at the amber lamps is about the automatic: '+m.time+' vs '+a.time);
 ok(l.overheats>=1&&l.coolAt>l.hotAt,'held on the limiter in gear '+(bike?2:3)+': overheats ('+l.hotAt+' s) and recovers ('+l.coolAt+' s)');
}
if(!process.argv.includes('--car')){const T=show('BIKE, RIDGE GATE RACE (reported only)',run(true,false));ok(T.auto.time>0&&T.perfect.time>0,'the bike finishes in both boxes')}
process.exit(fail)
