// motion-cars (wave 3): node unit.mjs — carpath.js alone (the kit's maths stubbed, as ../carmotion/unit.mjs):
//  1. degenerate lines never give NaN (the polish lead's report: a park from a point to the same point crashed Leo-after through surface(NaN));
//  2. jerk-limited speed: peak jerk, no step from pulling to braking, same end;
//  3. frame-rate independence: the same manoeuvre at 30, 60, 144 Hz and with dt spikes ends in the same place at about the same time;
//  4. keeping clear: a car following another, one crossing, one parked across the line, a queue of three, a mutual hold-up, people.
const {sin,cos,tan,abs,hypot,max,min,atan2,PI}=Math;
import {readFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const pre=readFileSync(path.join(HERE,'../carmotion/unit.mjs'),'utf8').match(/const pre=`([\s\S]*?)`;/)[1];
export const CP=new Function(pre+readFileSync(path.join(ROOT,'routes/shared/carpath.js'),'utf8')+';return CARPATH')();
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('  FAIL',m)}};
const KEYS=['s','x','a','v','steer','odo','acc','lat','brake'];const finite=M=>KEYS.every(k=>Number.isFinite(M[k]));
// ---- 1. degenerate input
{const cases={'zero-length leg (a point to itself)':[{pts:[[5,1],[5,1]],end:0}],'zero-length leg, other heading':[{pts:[[5,1],[5,1]],end:.8}],'single point':[{pts:[[5,1]]}],
  'all points the same':[{pts:[[5,1],[5,1],[5,1]],end:.3}],'1 mm leg':[{pts:[[5,1],[5.001,1]],end:0}],'coincident points inside':[{pts:[[5,1],[8,1],[8,1],[8,1],[12,2]],end:0}],
  'zero-length reverse':[{pts:[[5,1],[5,1]],back:true,end:0}],'zero leg then a real one':[{pts:[[5,1],[5,1]]},{pts:[[5,1],[9,1]],from:false,end:0}],'5 cm leg':[{pts:[[5,1],[5.05,1]],end:0}],
  '20 cm leg':[{pts:[[5,1],[5.2,1.02]],end:0}],'empty points':[{pts:[]}],'NaN point':[{pts:[[5,1],[NaN,2],[7,1]],end:0}]};
 let n=0;for(const [k,legs] of Object.entries(cases))for(const o of [{},{wb:0},{maxSteer:0},{wb:0,maxSteer:0,rate:0}])for(const v of [0,3]){n++;let M,err='';
  try{M=CP.manoeuvre(legs,{s:5,x:1,a:0,v},o);let t=0,B={};while(!M.done&&t<30){CP.step(M,1/60);CP.body(B,1/60,{acc:M.acc,lat:M.lat});t+=1/60;if(!finite(M)||!B.M.every(Number.isFinite)){err='NaN';break}}
   CP.step(M,0);if(!finite(M))err='NaN at h 0';if(!M.done)err+=' not done'}catch(e){err='throws '+e.message}
  ok(!err,k+' '+JSON.stringify(o)+' v'+v+': '+err)}
 // the bare path of nothing: a stub, standing
 const P=CP.path([[3,3],[3,3]],{end:.4});ok(P.len===0&&P.at(0).every(Number.isFinite)&&Number.isFinite(P.yaw(0)),'stub path');
 console.log('== degenerate lines:',n,'runs, NaN-free and done',fails?'(failures above)':'')}
// ---- 2/3. jerk and frame rate
function run(legs,from,o,{hz=60,spikes=0,T=60,each}={}){const M=CP.manoeuvre(legs,from,o);let t=0,pv=M.v,pa=0,jmax=0,amax=0,dmax=0,i=0,yawStep=0,pa_=M.a;
 while(!M.done&&t<T){const h=spikes&&i%37===17?1/8:1/hz;i++;if(each)each(M,t);CP.step(M,h);t+=h;const a=(M.v-pv)/h;
  if(h===1/hz&&i>2&&M.v>.15&&pv>.15){jmax=max(jmax,abs(a-pa)/h)}amax=max(amax,a);if(pv>.2)dmax=max(dmax,-a);yawStep=max(yawStep,abs(CP.wrapA(M.a-pa_)));pa=a;pv=M.v;pa_=M.a}
 return {M,t,jmax,amax,dmax,yawStep}}
{const legs=[{pts:[[0,0],[12,0],[24,2],[40,2]],top:8,acc:2,brake:2.4,end:0}];const R={};
 for(const [k,o] of Object.entries({'30 Hz':{hz:30},'60 Hz':{hz:60},'144 Hz':{hz:144},'60 Hz + 1/8 s spikes':{hz:60,spikes:1}})){R[k]=run(legs,{s:0,x:0,a:0,v:0},{},o);
  const r=R[k];console.log('== speed,',k,': end',r.M.s.toFixed(3),r.M.x.toFixed(3),'t',r.t.toFixed(2),'peak jerk',r.jmax.toFixed(1),'m/s^3, pull',r.amax.toFixed(2),'brake',r.dmax.toFixed(2),'yaw step',(r.yawStep*180/PI).toFixed(2),'deg');
  ok(abs(r.M.s-40)<.02&&abs(r.M.x-2)<.02,k+' end place');if(!o.spikes)ok(r.jmax<20,k+' jerk '+r.jmax.toFixed(1))}
 ok(abs(R['30 Hz'].t-R['144 Hz'].t)<.25&&abs(R['60 Hz + 1/8 s spikes'].t-R['60 Hz'].t)<.4,'frame-rate independent timing')}
// ---- 4. keeping clear: a little scene of boxes the manoeuvres look at
function scene(cars){CP.scene=()=>cars.map(c=>({ref:c,s:c.s,x:c.x,a:c.a,L:c.L,W:c.W,M:c.M&&!c.M.done?c.M:null,person:c.person}));return cars}
function play(cars,T=60,h=1/60){let t=0,worst=0,pair='';const box=c=>CP.corners(c.s,c.x,c.a,c.L,c.W);
 while(t<T&&cars.some(c=>c.M&&!c.M.done)){for(const c of cars){if(!c.M||c.M.done||t<(c.t0||0))continue;CP.step(c.M,h);Object.assign(c,{s:c.M.s,x:c.M.x,a:c.M.a})}
  for(const c of cars)if(c.walk){c.s+=c.walk[0]*h;c.x+=c.walk[1]*h}
  t+=h;for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const d=CP.sat(box(cars[i]),box(cars[j]));if(d>worst){worst=d;pair=cars[i].n+' x '+cars[j].n+' at '+t.toFixed(2)}}}
 CP.scene=null;return {t,worst,pair,done:cars.every(c=>!c.M||c.M.done)}}
const car=(n,s,x,a,legs,o={},t0=0)=>{const c={n,s,x,a,L:4.5,W:1.9,t0};if(legs){c.M=CP.manoeuvre(legs,{s,x,a,v:o.v||0},Object.assign({self:c,size:[4.5,1.9]},o))}return c};
const K=(name,cars,T)=>{const R=play(scene(cars),T);console.log('== keep clear:',name,'| worst overlap',(R.worst*100).toFixed(1),'cm',R.pair,'| all done',!!R.done,'in',R.t.toFixed(1),'s');ok(R.worst<=0,name+' overlap');ok(R.done,name+' never finishes');return R};
// a car behind another, both to their places in a row (the second's place 6 m behind the first's): it follows and stops short, never into it
K('follow in a column',[car('A',0,0,0,[{pts:[[0,0],[40,0]],top:8,end:0}]),car('B',-7,0,0,[{pts:[[-7,0],[34,0]],top:12,acc:3,end:0}],{v:0})]);
// a car parked across the line: its way goes round it (the line itself is clear by its margin): no change; a line through it: it stops short and waits (the sweep reports it)
{const P=car('P',20,0,0,null);const R=play(scene([P,car('C',0,0,0,[{pts:[[0,0],[40,0]],top:8,end:0}])]),14);console.log('== keep clear: a car parked across the line: stops short of it, overlap',(R.worst*100).toFixed(1),'cm, done',R.done,'(after 14 s)');ok(R.worst<=0&&!R.done,'stops short of a parked car')
 // and after 12 s held up it gives up and goes on, so the story goes on (an overlap the sweep reports: a placement problem)
 const P2=car('P',20,0,0,null),R2=play(scene([P2,car('C',0,0,0,[{pts:[[0,0],[40,0]],top:8,end:0}])]),40);console.log('==   ... after 40 s: done',R2.done,'(through it: a placement problem the sweep reports)');ok(R2.done,'gives up waiting after 12 s')}
// one crossing: B crosses A's way; whoever is first through, no overlap
K('crossing',[car('A',0,0,0,[{pts:[[0,0],[30,0]],top:7,end:0}]),car('B',15,-12,PI/2,[{pts:[[15,-12],[15,12]],top:7,end:PI/2}])]);
// two side by side at speed, both into the one lane, then to places at the kerb one behind the other (Leo's finish: past the line in a pack,
// to Altair's kerb): the one in front goes on, the one beside and behind drops in behind it, whichever started first
K('two abreast into one lane',[car('B',-3,-2.4,0,[{pts:[[-3,-2.4],[20,-2.4],[45,0],[60,0],[70,2.6]],top:14,brake:3,hard:9,end:0}],{v:13}),car('A',0,2.4,0,[{pts:[[0,2.4],[20,2.4],[45,0],[70,0],[80,2.6]],top:14,brake:3,hard:9,end:0}],{v:13})]);
K('two abreast into one lane, the one in front started later',[car('A',0,2.4,0,[{pts:[[0,2.4],[20,2.4],[45,0],[70,0],[80,2.6]],top:14,brake:3,hard:9,end:0}],{v:13}),car('B',-3,-2.4,0,[{pts:[[-3,-2.4],[20,-2.4],[45,0],[60,0],[70,2.6]],top:14,brake:3,hard:9,end:0}],{v:13})]);
// over the line at race speed: the first one over (older) moves across into the lane the faster one behind is already in; it waits for that one
// to go by rather than move across into it (Leo: Eli and Gemma at the finish)
K('one moves across, a faster one comes by',[car('A',0,-1.4,0,[{pts:[[0,-1.4],[30,-1.4],[70,2.4],[125,2.4],[140,4.6]],top:16,brake:3.2,hard:11,end:0}],{v:30}),car('B',-8,2.5,0,[{pts:[[-8,2.5],[140,2.5],[160,4.6]],top:16,brake:3.2,hard:11,end:0}],{v:39},0)]);
// a queue of three leaving one after another along the same line, all at once
K('queue of three',[car('A',0,0,0,[{pts:[[0,0],[60,0]],top:9,end:0}]),car('B',-6,0,0,[{pts:[[-6,0],[54,0]],top:9,end:0}]),car('C',-12,0,0,[{pts:[[-12,0],[48,0]],top:9,end:0}])]);
// head to head on one lane: they hold each other up; the first started goes (margins off), the other waits... the lane is too narrow for both: report
{const A=car('A',0,0,0,[{pts:[[0,0],[30,0]],top:6,end:0}]),B=car('B',30,.5,PI,[{pts:[[30,.5],[0,.5]],top:6,end:PI}]);const R=play(scene([A,B]),40);console.log('== keep clear: head to head in one lane (no way round): worst',(R.worst*100).toFixed(1),'cm, done',R.done,'(a placement problem: the lines themselves cross)')}
// someone walking across: the car waits for them
{const p={n:'walker',s:12,x:-4,a:0,L:.5,W:.5,person:1,walk:[0,1.3]};K('someone walking across',[car('A',0,0,0,[{pts:[[0,0],[30,0]],top:6,end:0}]),p])}
// a car reversing into a kerb place, the next one following it in: the follower waits clear of where it reverses (its claim), then goes past
{const P0=car('parked',6,-3.4,0,null);K('a follower waits while the car ahead reverses into its place',[P0,car('A',-20,-.5,0,[{pts:[[-20,-.5],[8,-.6],[19.8,-.9]],top:8,end:0,pause:.7},{pts:[[19.8,-.9],[16.4,-2.1],[13,-3.4]],back:true,end:0,top:2.2,brake:1.2,acc:1,from:false}],{v:8}),
 car('B',-34,-.5,0,[{pts:[[-34,-.5],[20,-.5],[30,-.9]],top:9,end:0}],{v:8})])}
console.log(fails?fails+' FAILED':'all ok');process.exitCode=fails?1:0
