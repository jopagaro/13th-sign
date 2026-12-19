// Headless physics checks for the motorcycle model. Run: node test.cjs [section]
// Sections: straight brake stable slow corner slide flick course pad (default: all)
const fs=require('fs'),read=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf-8');
const src=read('engine').split('const {sin')[1].replace(/^/,'const {sin').split('function program')[0]+read('world').split('const envPr')[0]+read('bike')+read('ride').split('// What the vehicles look like')[0]+read('pilot');
const want=process.argv[2]||'all';
eval(src+`
const road={heading,height},H=1/120,deg=a=>a*180/PI,kmh=v=>v*3.6,f1=x=>x.toFixed(1),f2=x=>x.toFixed(2);
const flat=()=>{heading=s=>0;height=s=>0},real=()=>{heading=road.heading;height=road.height};
const run=(q,T,act,each)=>{for(let i=0;i<T/H;i++){const a=typeof act==='function'?act(q,i*H):act;bikeStep(q,H,a);if(each&&each(q,i*H)===false)break}return q};
const out=[];const say=(...a)=>{console.log(...a)};
const sect=n=>want==='all'||want===n;
if(sect('straight')){
 say('== straight line, flat, full throttle ==');
 for(const [name,tuck,assist] of [['tucked',1,0],['sat up',0,0]]){
  flat();const q=bikeFresh();let t100=0,t200=0,t400=0,maxW=0,log=[],tq=0;
  run(q,60,{gas:1,tuck},(q,t)=>{if(!t100&&q.v>=27.78)t100=t;if(!t200&&q.v>=55.56)t200=t;if(!tq&&q.odo>=402.3){tq=t;t400=q.v}maxW=max(maxW,q.pitch);
   if(Math.round(t*120)%60===0&&t<=8)log.push(f1(t)+'s '+f1(kmh(q.v))+'km/h g'+q.gear+' '+Math.round(q.rpm)+'rpm wheelie '+f1(deg(q.pitch))+'° ax '+f1(q.ax))});
  say(name+': top '+f1(kmh(q.v))+' km/h in gear '+q.gear+' at '+Math.round(q.rpm)+' rpm | 0-100 '+f2(t100)+' s | 0-200 '+f2(t200)+' s | quarter mile '+f2(tq)+' s at '+f1(kmh(t400))+' km/h | peak wheelie '+f1(deg(maxW))+'°');
  if(name==='sat up')say(log.join('\\n'))
 }
 {flat();const q=bikeFresh();q.v=60;q.gear=5;run(q,3,{gas:0});say('engine braking from 216 km/h, closed throttle, 3 s: '+f1(kmh(q.v))+' km/h (mean '+f2((60-q.v)/3)+' m/s²)');
  const p=bikeFresh();p.v=25;p.gear=2;run(p,1,{gas:0});say('engine braking from 90 km/h in 2nd, 1 s: '+f1(kmh(p.v))+' km/h ('+f2(25-p.v)+' m/s²)')}
 {flat();const q=bikeFresh();q.v=50;q.gear=4;run(q,6,{gas:1,tuck:1});const a=q.v;const p=bikeFresh();p.v=50;p.gear=4;
  for(let i=0;i<6/H;i++)bikeStep(p,H,{gas:1,tuck:1},[{s:p.s+8,x:0,hole:1}]);say('slipstream 8 m behind a car, 6 s from 180: '+f1(kmh(p.v))+' vs '+f1(kmh(a))+' km/h alone, draft '+f2(p.draft))}
}
if(sect('brake')){
 say('== braking, flat ==');
 for(const [name,act] of [['front only',{brake:1}],['rear only',{rear:1}],['both',{brake:1,rear:1}]]){
  flat();const q=bikeFresh();q.v=55.56;q.gear=5;let d0=0,peak=0,st=0,t0=0;
  run(q,12,act,(q,t)=>{peak=min(peak,q.ax);st=max(st,q.stoppie);if(q.v<=0){t0=t;return false}});
  say(name+': 200-0 km/h in '+f1(q.odo)+' m, '+f2(t0)+' s, peak '+f2(-peak/G0)+' g, stoppie hint '+f2(st)+', crashed '+q.crashes)
 }
}
if(sect('stable')){
 say('== hands off on an open flat plain, after a 12° lean and 2° heading upset ==');
 const keepR=[BK.rail,BK.verge];BK.rail=1e9;BK.verge=1e9;
 for(const assist of [0,BK.assist])for(const v0 of [15,35,60]){
  flat();const keep=BK.assist;BK.assist=assist;const q=bikeFresh();q.v=v0;q.gear=v0<20?1:v0<40?3:5;q.lean=.21;q.e=.035;let maxL=0,osc=0,last=0,tl=0,e2=0;
  run(q,8,{gas:.25},(q,t)=>{if(t>1.5)maxL=max(maxL,abs(q.lean));if(abs(q.lean)>.0175)tl=t;if(abs(t-2)<H)e2=q.e;if(sign(q.lean)!==last&&abs(q.lean)>.002){osc++;last=sign(q.lean)}});
  say('assist '+assist+' '+kmh(v0)+' km/h: lean under 1° after '+f2(tl)+' s, largest lean after 1.5 s '+f2(deg(maxL))+'°, lean sign changes '+(osc-1)+', heading at 2 s '+f2(deg(e2))+'° and at 8 s '+f2(deg(q.e))+'°, crashed '+q.crashes);BK.assist=keep}
 [BK.rail,BK.verge]=keepR
}
if(sect('slow')){
 say('== low speed: full lock held, walking pace ==');
 for(const act of [{gas:.08,right:1},{gas:.2,left:1},{right:1},{gas:1,right:1}]){
  flat();const q=bikeFresh();let maxL=0,maxV=0;q.v=act.gas?0:3;
  const keep=BK.rail;BK.rail=1e9;BK.verge=1e9;
  run(q,act.gas===1?2:10,act,q=>{maxL=max(maxL,abs(q.lean));maxV=max(maxV,q.v)});BK.rail=keep;BK.verge=4.2;
  say(JSON.stringify(act)+': top speed '+f1(kmh(maxV))+' km/h, largest lean '+f1(deg(maxL))+'°, end lean '+f1(deg(q.lean))+'°, crashes '+q.crashes+', turned '+f1(deg(q.e))+'°')
 }
}
const circle=R=>{heading=s=>s/R;height=s=>0};
// analogue rider holding a circle of radius R at speed v0 (used to set up the corner and slide tests)
const hold=(R,v0)=>q=>({gas:clamp((v0-q.v)*.6+.25),steer:clamp((atan(q.v*q.v/R/G0)-q.x*.06-q.e*1.6)/BK.leanCap,-1,1)});
if(sect('corner')){
 say('== constant radius, flat: analogue rider holds the line, speed raised until it will not ==');
 for(const R of [105,60,200]){
  circle(R);const keep=BK.assist;BK.assist=0;let res=[];
  for(const v0 of [25,30,33,35,36,37,38,40]){
   const q=bikeFresh();q.v=v0;q.gear=3;q.lean=atan(v0*v0/R/G0)*.9;let maxL=0,maxU=0,wide=0,sl=0;
   run(q,12,hold(R,v0),(q,t)=>{if(t>2){maxL=max(maxL,abs(q.lean));maxU=max(maxU,q.over);sl=max(sl,q.slideF+q.slideR)}wide=min(wide,q.x)});
   res.push(kmh(v0).toFixed(0)+' km/h: lean '+f1(deg(maxL))+'° lat '+f2(abs(q.ay)/G0)+' g widest '+f1(wide)+' m load '+f2(maxU)+' slide '+f2(sl)+(q.crashes?' CRASH':wide<-4?' ran wide':''))
  }
  say('R='+R+' m\\n  '+res.join('\\n  '));BK.assist=keep
 }
}
if(sect('slide')){
 say('== abuse at lean (R=105 m at 118 km/h, about 46°), rail removed ==');
 const R=105;circle(R);const keepR=BK.rail;BK.rail=1e9;BK.verge=1e9;
 const setup=()=>{const q=bikeFresh();q.v=32.8;q.gear=3;q.lean=.8;run(q,3,hold(R,32.8));return q};
 for(const aids of [BK.aids,0])for(const [name,act,T] of [['front brake stab .35 s',{brake:1},.35],['front brake held',{brake:1},4],['full throttle held',{gas:1},5],['rear brake held',{rear:1},4],['full throttle + full lean',{gas:1,steer:1},5],['front brake + full lean',{brake:1,steer:1},4]]){
  const keep=BK.aids;BK.aids=aids;const q=setup();let peakF=0,peakR=0,tc=0,maxO=0,l0=q.lean,minL=9,dr=0;
  run(q,T,qq=>Object.assign({},hold(R,32.8)(qq),act.gas?{}:{gas:0},act),(q,t)=>{peakF=max(peakF,q.slideF);peakR=max(peakR,q.slideR);maxO=max(maxO,q.over);minL=min(minL,q.lean);dr=max(dr,abs(q.drift));if(q.crash&&!tc){tc=t;return false}});
  const c0=q.crashes,x1=q.x,v1=q.v;if(!tc)run(q,1.2,hold(R,q.v));
  say('aids '+aids+' | '+name+': peak slide front '+f2(peakF)+' rear '+f2(peakR)+', overload '+f2(maxO)+', drift '+f1(deg(dr))+'°, lean '+f1(deg(l0))+'→'+f1(deg(minL))+'°, x '+f1(x1)+' m, '+f1(kmh(v1))+' km/h'+(tc?', LOWSIDE after '+f2(tc)+' s':', no crash; 1.2 s later slide '+f2(q.slideF+q.slideR)+(q.crashes>c0?' (crashed in recovery)':'')));BK.aids=keep
 }
 BK.rail=keepR;BK.verge=4.2
}
if(sect('flick')){
 say('== lean response, flat ==');flat();
 for(const [v0,tuck] of [[20,0],[35,0],[35,1],[60,0],[60,1]]){
  const keep=[BK.rail,BK.verge,BK.assist];BK.rail=1e9;BK.verge=1e9;BK.assist=0;
  const q=bikeFresh();q.v=v0;q.gear=3;let t45=0,tflip=0;
  run(q,3,{gas:.3,right:1,tuck},(q,t)=>{if(!t45&&q.lean>=.785)t45=t});
  run(q,3,{gas:.3,left:1,tuck},(q,t)=>{if(!tflip&&q.lean<=-.785)tflip=t});
  say(kmh(v0)+' km/h'+(tuck?' tucked':'')+': key down to 45° in '+f2(t45)+' s, 45° right to 45° left in '+f2(tflip)+' s');[BK.rail,BK.verge,BK.assist]=keep}
}
if(sect('course')){
 real();
 // apexes: local maxima of road curvature
 const apex=[];for(let s=20;s<2300;s++){const k=abs(kappaRoad(s));if(k>.004&&k>=abs(kappaRoad(s-1))&&k>abs(kappaRoad(s+1)))apex.push(s)}
 say('road apexes (s m, radius m): '+apex.map(s=>s+'/'+(1/abs(kappaRoad(s))).toFixed(0)).join('  '));
 for(const [name,assist,pace,hz] of [['assist on, 6 key decisions a second',BK.assist,1,6],['assist off, 6 key decisions a second',0,1,6],['assist on, 92% pace, 6 a second',BK.assist,.92,6],['assist on, 4 a second',BK.assist,1,4],['assist off, unlimited key rate',0,1,0]]){
  const keep=BK.assist;BK.assist=assist;const q=bikeFresh(0,0),P=makePilot(pace,hz);
  let T=0,maxV=0,maxL=0,maxG=0,maxW=0,maxSl=0,rows=[],corner=apex.map(()=>({v:0,lean:0,g:0})),keys=0,lastKey=0,hits=0,wasHit=0;
  for(let i=0;i<120*150&&q.s<finish;i++){
   const s0=q.s,a=P(q,H);bikeStep(q,H,a);T+=H;
   const k=(a.right?1:0)-(a.left?1:0);if(k!==lastKey){keys++;lastKey=k}
   if(q.hit>wasHit)hits++;wasHit=q.hit;
   maxV=max(maxV,q.v);if(!q.crash){maxL=max(maxL,abs(q.lean));maxG=max(maxG,abs(q.ay))}maxW=max(maxW,q.pitch);if(!q.crash)maxSl=max(maxSl,q.slideF,q.slideR);
   apex.forEach((p,j)=>{if(s0<p&&q.s>=p)corner[j]={v:q.v,lean:q.lean,g:q.ay,x:q.x}});
   if(i%240===0&&want==='course'&&name.startsWith('assist on, 6'))rows.push([T,q.s,q.x,kmh(q.v),deg(q.lean),q.ay/G0,deg(q.pitch),q.gear,q.thr,q.fb].map(f1).join('\\t'));
  }
  say('== full course, robot rider with digital keys, '+name+' ==');
  say('time '+f2(T)+' s for '+finish+' m (mean '+f1(kmh(finish/T))+' km/h) | top '+f1(kmh(maxV))+' km/h | max lean '+f1(deg(maxL))+'° | max lateral '+f2(maxG/G0)+' g | max wheelie '+f1(deg(maxW))+'° | off-road '+f2(q.off)+' s | rail touches '+hits+' | crashes '+q.crashes+' | peak slide '+f2(maxSl)+' | steer key changes '+keys+' ('+f1(keys/T)+'/s)');
  say('at each apex (km/h / lean ° / lateral g / x m): '+corner.map((c,j)=>kmh(c.v).toFixed(0)+'/'+deg(c.lean).toFixed(0)+'/'+f2(c.g/G0)+'/'+f1(c.x||0)).join('  '));
  if(rows.length)say('t\\ts\\tx\\tkm/h\\tlean\\tlatg\\twheelie\\tgear\\tthr\\tbrake\\n'+rows.join('\\n'));
  BK.assist=keep
 }
 for(const tuck of [1,0]){const q=bikeFresh(0,0);let T=0,first=0;for(let i=0;i<120*60&&!q.crashes&&q.s<finish;i++){bikeStep(q,H,{gas:1,tuck});T+=H;if(!first&&q.hit>0)first=q.s}
  say('no steering at all, full throttle'+(tuck?', tucked':'')+': first rail touch at s='+f1(first)+' m; '+(q.crashes?'crashed at s='+f1(q.s)+' m after '+f1(T)+' s at '+f1(kmh(q.v))+' km/h':'finished in '+f1(T)+' s')+', off-road '+f1(q.off)+' s')}
}
if(sect('race')){
 real();say('== race against Vera and the 911, robot rider (6 key decisions a second) ==');
 for(const [name,pace,tuck] of [['100% pace, tucked launch',1,1],['97% pace, tucked launch',.97,1],['97% pace, wheelie launch',.97,0],['92% pace, wheelie launch',.92,0],['88% pace, wheelie launch',.88,0],['80% pace, wheelie launch',.8,0]]){
  const S=fresh('race'),P=makePilot(pace,6);let gaps=[],bumps=0,was=0;
  for(let i=0;i<120*200&&!S.end;i++){const a=P(S.p,H);if(tuck&&S.p.s<70)a.tuck=1;rideStep(S,H,a);if(S.p.hit>was)bumps++;was=S.p.hit;if(i%(120*10)===0)gaps.push(S.ai.map(o=>(o.s-S.p.s).toFixed(0)).join('/'))}
  say(name+': '+(S.won?'WON':'lost to '+S.first)+' in '+f2(S.finishTime)+' s, place '+S.place+', margin '+f1(S.delta)+' m, falls '+S.p.crashes+', bumps '+bumps+', off-road '+f1(S.p.off)+' s | Vera/911 ahead by (m) every 10 s: '+gaps.join('  '))
 }
 {const S=fresh('race');for(let i=0;i<120*200&&!S.end;i++)rideStep(S,H,{});say('rivals alone: '+S.first+' finishes in '+f2(S.finishTime)+' s; top speeds '+S.ai.map(o=>o.name+' '+f1(kmh(max(...o.prof)*o.skill))).join(', '))}
}
if(sect('pad')){
 say('== gamepad mapping (stub pad) ==');
 const pad=(axes,pressed)=>({axes,buttons:Array.from({length:17},(_,i)=>({pressed:!!pressed[i],value:+pressed[i]||0}))});
 const cases=[['idle',pad([0.05,0],{}),a=>a.steer===0&&!a.gas&&!a.brake&&!a.rear&&!a.tuck],
  ['stick right half',pad([.56,0],{}),a=>a.steer>.3&&a.steer<.4],['stick full left',pad([-1,0],{}),a=>a.steer===-1],
  ['RT 70%',pad([0,0],{7:.7}),a=>a.gas===.7],['LT full',pad([0,0],{6:1}),a=>a.brake===1],['A = rear brake',pad([0,0],{0:1}),a=>a.rear===1],
  ['RB = tuck',pad([0,0],{5:1}),a=>a.tuck===true],['B = tuck',pad([0,0],{1:1}),a=>a.tuck===true],['Y = camera',pad([0,0],{3:1}),a=>a.cam===true],
  ['Start',pad([0,0],{9:1}),a=>a.start===true],['d-pad left',pad([0,0],{14:1}),a=>a.steer===-1],['no pad',null,a=>a===null]];
 let ok=0;for(const [n,p,t] of cases){const a=padAction(p),good=!!t(a);ok+=good;say((good?'ok   ':'FAIL ')+n+'  '+JSON.stringify(a))}
 say(ok+'/'+cases.length+' mapping cases pass');
 // an analogue pad actually riding: a slalom on the flat with half stick
 flat();const q=bikeFresh();q.v=30;q.gear=3;let maxL=0;run(q,6,(q,t)=>padAction(pad([.56*sign(sin(t*1.6)),0],{7:.4})),q=>{maxL=max(maxL,abs(q.lean))});
 say('half stick slalom at 108 km/h: largest lean '+f1(deg(maxL))+'°, crashes '+q.crashes)
}
`)
