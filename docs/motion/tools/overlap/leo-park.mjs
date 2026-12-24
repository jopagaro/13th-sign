// motion-cars (wave 3): Leo's finish in node: everyone over the line parks at Altair's kerb (routes/leo/story.js parkLegs, copied; places from
// routes/leo/places.js SLOT), all keeping clear of each other through routes/shared/carpath.js, the road taken as straight there (sBack: Leo's
// metres less 1083.5, as the page has it at Altair). Arrivals: the plan w1-leo-home's (Eli 55 m short of the line at 30 m/s, the others spread).
//   node leo-park.mjs [variant]
import {CP} from './unit.mjs';
const {PI,sin,cos,hypot,max,min}=Math,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const SLOT={eli:[8900,8.06,0],aria:[8890.8,8.06,0],grant:[8910.6,8.06,0],coralie:[8917.6,8.06,0],alexander:[8925,8.06,0],gemma:[8904.4,7.95,-.62],scarlett:[8906,7.95,-.62],leo:[8884.5,4.3,.06]};
const MESH={eli:'e911',leo:'murci',aria:'aria',grant:'vanquish',coralie:'e911',alexander:'fordgt',gemma:'r1',scarlett:'f4'};
const OFF=1083.5,finish=7686,slotOf=k=>{const q=SLOT[k];return {s:q[0]-OFF,x:q[1],y:q[2]}};
const V=process.argv[2]||'page';
export function parkLegs(q,T,k){const v0=max(16,q.v||0),T16=V==='page'?16:d=>max(16,Math.sqrt(max(0,v0*v0-6*d))),BK=V==='page'?3.2:clamp(v0*v0/(2*max(20,T.s-q.s-8)),3.2,8),lane=T.x>6?(V==='page'?2.4:2.1):T.x,ss=(a,b,s)=>{const t=clamp((s-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)},lb=V==='page'||process.env.OLDX||T.x>6?T.s-25:T.s-8,Lc=+(process.env.LC||30),la=V==='page'||process.env.OLDX?T.s-90:process.env.LATE?max(lb-Lc,q.s+v0*.98):max(T.s-90,q.s+v0*.98),vlc=Math.sqrt(3.5/(5.77*Math.abs(lane-q.x0)/((lb-la)**2)+1e-4)),BKx=V==='page'||!process.env.LATE?BK:clamp((v0*v0-vlc*vlc)/(2*max(10,la-q.s)),BK,9),X=(s,tx)=>mix(mix(q.x0,lane,V==='page'||process.env.OLDX?sm(la,lb,s):ss(la,lb,s)),tx,sm(T.s-12,T.s-1.5,s)),line=(to,tx)=>{const p=[[q.s,q.x]];
  for(let s=q.s+6;s<to-1.5;s+=6)p.push([s,X(s,tx)]);p.push([to,tx]);return p};
 if(T.y>-.3){
  const behind=Object.values(SLOT).map(q=>T.s-(q[0]-OFF)).filter(d=>d>.5).reduce((a,d)=>min(a,d),99);
  if(V!=='page'&&T.x>6&&behind<9){   // motion-cars: a place at the kerb 5 to 9 m past the one behind it: on past it, stop, and back in (forwards, its tail went through the car behind)
   const P=T.s+7,p=line(T.s-14,lane);return [{pts:[...p,[T.s-3.5,lane],[T.s+2.5,4.3],[P,5.6]],top:T16,brake:BKx,hard:11,lat:V==='page'?undefined:(+process.env.LAT1||3.5),end:0,pause:.8},{pts:[[P,5.6],[T.s+3.4,7.2],[T.s,T.x]],back:true,end:T.y,top:2.2,brake:1.2,acc:1,from:false}]}
  return [{pts:line(T.s,T.x),top:T16,brake:BKx,hard:11,lat:V==='page'?undefined:(+process.env.LAT1||3.5),end:T.y}]}
 const R=2.5,b=-T.y,x1=T.x-1.86,L=(T.x-x1-R*(1-cos(b)))/sin(b),s1=T.s+R*sin(b)+L*cos(b),arc=CP.arc(s1,x1,PI,R,b,-1);
 return [{pts:line(s1,x1).map(([s,x])=>[s,s>s1-14?min(x,x1):x]),top:T16,brake:BKx,hard:11,lat:V==='page'?undefined:(+process.env.LAT1||3.5),end:0,pause:.9},{pts:[[s1,x1],...arc,[T.s,T.x]],back:true,end:T.y,top:+(process.env.PT||.7),brake:.6,acc:.6,from:false}]}
// the same as homeStep's rule for those still coming to the line once Eli is over it: no faster than keeps 0.8 s behind the one in front in its lane
export function follow(q,all){let w=30;for(const o of all){if(o===q||o.s<-1e3)continue;const g=o.s-q.s;if(g>0&&g<60&&Math.abs(o.x-q.x)<2.3)w=min(w,max(0,(o.M?o.M.v:o.v)+(g-6-.8*q.v)*1.2))}return w}
const names=['leo','aria','grant','coralie','alexander','gemma','scarlett'];
function run(order){const all=[];
 const eli={k:'eli',s:finish-46,x:-1.4,v:30,a:0};all.push(eli);if(order===2){eli.s=finish-50;eli.v=31}   // a tight pack at race speed (the browser run's): 8 m apart, the ones behind faster
 // order 3: the browser's stress staging (rec-leo4 probes at frame 240): Leo just over the line, the rest 9 m apart at 33-39 m/s, racing (no following rule) until Eli is over
 if(order===3){Object.assign(eli,{s:7663,x:-1.4,v:33.3});for(const [k,s,x,v] of [['leo',7691.1,-.45,36.4],['aria',7681.9,-.87,37.3],['grant',7672.9,1.98,38.6],['coralie',7652,-1.5,36],['gemma',7656,.4,36],['scarlett',7638,2.5,36]])all.push({k,s,x,v,a:0})}
 else names.forEach((k,i)=>{if(k==='alexander')return;if(order===2)all.push({k,s:finish-6-i*8,x:[1.9,-1.9,2.0,-0.9,0,2.4,-2.4][i],v:33+i*1.2,a:0});else all.push({k,s:finish-20-i*12+(order||0)*(i%2?5:-5),x:[2.2,-2.2,1.8,-1.8,0,2.6,-2.6][i],v:30-i*.6,a:0})});   // (Alexander is away down a side street at the end)
 for(const q of all){q.size=CP.size(MESH[q.k]);q.bike=SLOT[q.k][2]<-.3}
 CP.scene=()=>all.map(q=>({ref:q,s:q.s,x:q.x,a:q.a,L:q.size[0],W:q.size[1],M:q.M&&!q.M.done?q.M:null}));
 let t=0,worst={},h=1/30;const box=q=>CP.corners(q.s,q.x,q.a,...q.size);
 while(t<40){for(const q of all){if(q.M&&q.M.done)continue;
   if(!q.M){if(q.s<finish){let w=30;if(V!=='page'&&!process.env.AI&&(order!==3||eli.M))w=follow(q,all);
     q.v=V==='page'||process.env.AI?q.v:max(0,q.v+clamp(w-q.v,-9*h,3*h));q.s+=q.v*h;continue}const T=slotOf(q.k);q.x0=q.x;
    q.M=CP.manoeuvre(parkLegs(q,T,q.k),{s:q.s,x:q.x,a:q.a,v:q.v,odo:q.s},Object.assign({self:q,size:q.size,claimT:+(process.env.CT||0),follow:+(process.env.FOL||0)},q.bike?{wb:1.43,maxSteer:2.4,holdBrake:1.5}:{holdBrake:1}))}
   if(V!=='page'&&q.bike&&q.M.i===0){const T=slotOf(q.k),B=all.find(o=>o!==q&&o.bike&&Math.abs(slotOf(o.k).s-T.s)<3),hp=min(T.s,B?slotOf(B.k).s:T.s)-6;   // the page's hold (parkStep)
    if(B&&q.hold===undefined&&q.s>=hp-30)q.hold=B.s>q.s&&!(B.M&&B.M.done)?1:0;if(q.hold===1&&B.M&&B.M.done)q.hold=0;q.M.hold=q.hold===1;q.M.cap=q.hold===1?Math.sqrt(2*2.5*max(0,hp-q.s)):undefined}
   CP.step(q.M,h);Object.assign(q,{s:q.M.s,x:q.M.x,a:q.M.a});if(q.M.done&&!q.doneAt)q.doneAt=t}
  if(process.env.DBG3&&order===3&&Math.round(t*30)%30==0)console.log(t.toFixed(0),all.filter(q=>q.bike).map(q=>q.k+' '+(q.s+OFF).toFixed(1)+','+q.x.toFixed(2)+' h'+q.hold+' cap'+(q.M&&q.M.cap!==undefined?q.M.cap.toFixed(1):'-')+' v'+(q.M?q.M.v:q.v).toFixed(1)+' i'+(q.M?q.M.i:'-')).join(' | '));
  if(process.env.DBG&&order===0&&t>2.6&&t<5.6&&Math.round(t*30)%6==0)console.log(t.toFixed(1),all.filter(q=>['eli','coralie','scarlett'].includes(q.k)).map(q=>`${q.k} s${(q.s-finish).toFixed(1)} x${q.x.toFixed(2)} v${(q.M?q.M.v:q.v).toFixed(1)} ${q.M?'by'+(q.M.by?q.M.by.k:'-'):'race'}`).join(' | '));
  t+=h;for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const d=CP.sat(box(all[i]),box(all[j]));const key=all[i].k+' x '+all[j].k;if(d>0){const w=worst[key]||(worst[key]={d:0,t:0,dur:0});w.dur+=h;if(d>w.d){w.d=d;w.t=t}}}
  if(all.every(q=>q.M&&q.M.done))break}
 const late=all.filter(q=>!q.M||!q.M.done).map(q=>q.k+(q.M?'(wait '+q.M.wait.toFixed(1)+' by '+(q.M.by?q.M.by.k:'-')+' leg '+q.M.i+' '+q.M.state+' v'+q.M.v.toFixed(2)+' d'+(q.M.c?q.M.c.d.toFixed(2)+'/'+q.M.legs[q.M.i].P.len.toFixed(2):'')+' at '+(q.s+OFF).toFixed(1)+','+q.x.toFixed(2)+')':''));
 const when=Object.fromEntries(all.map(q=>[q.k,q.doneAt?+q.doneAt.toFixed(1):null]));
 const off=all.filter(q=>q.M&&q.M.done).map(q=>{const T=slotOf(q.k);return [q.k,+hypot(q.s-T.s,q.x-T.x).toFixed(3)]}).filter(e=>e[1]>.02);
 CP.scene=null;return {t:+t.toFixed(1),when,worst:Object.fromEntries(Object.entries(worst).map(([k,w])=>[k,`${(w.d*100).toFixed(1)} cm ${w.dur.toFixed(2)} s at ${w.t.toFixed(1)}`])),late,off}}
for(const o of (process.env.ORD?process.env.ORD.split(',').map(Number):[0,1,-1,2,3]))console.log('== leo finish ('+V+', order '+o+')',JSON.stringify(run(o)));
