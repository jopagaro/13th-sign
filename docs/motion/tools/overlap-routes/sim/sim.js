// motion-npc (wave 3): several walkers through routes/shared/npcwalk.js at once, offline: node sim.js [npcwalk.js] -> per scenario, the least gaps and the arrivals
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));
const hsh=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};const wrap=a=>atan2(sin(a),cos(a));
var PEOPLE_ON=[],BLOCK=[],CARS={},W={t:0},r=undefined,ME='foot';
function free(s,x,who){for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.28&&s<s1+.28&&x<x0+.28&&x>x1-.28)return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&hypot(p.s-s,p.x-x)<.62&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;return true}
eval(require('fs').readFileSync(process.argv[2]||__dirname+'/../../../../../routes/shared/npcwalk.js','utf8').replace(/^const /gm,'var '));
const J=m=>require(__dirname+'/../../../../../racekit/media/cast/'+m+'.json'),I0=m=>{const j=J(m);return {stride:j.stride,runstride:j.runstride,clips:j.clips}};
function person(m,s,x,a,o={}){const p=Object.assign({model:m,s,x,a,v:0,ph:{walk:.13,stand:.2},w:{stand:1},go:null,aim:null,speed:0},o);p.I=I0(m);PEOPLE_ON.push(p);return p}
function run(name,setup,n=600){PEOPLE_ON.length=0;BLOCK.length=0;for(const k in CARS)delete CARS[k];W.t=0;const S=setup();const h=1/30;let gp=9,gc=9,gb=9,who='';
 for(let f=0;f<n;f++){W.t+=h;if(S.each)S.each(f*h);
  for(const p of PEOPLE_ON){let mv=0;if(p.still){p.v=0;continue}if(p.go&&p.go.pts.length){mv=npcGo(p,h,p.I);if(!p.go&&p.tEnd==null)p.tEnd=f*h}else if(p.aim!=null)npcTurn(p,p.aim,h,NPCW.turn);else npcCoast(p,h);p.v=mv;npcLegs(p,h,p.I,'stand',7)}
  for(let i=0;i<PEOPLE_ON.length;i++)for(let j=i+1;j<PEOPLE_ON.length;j++){const a=PEOPLE_ON[i],b=PEOPLE_ON[j],d=hypot(a.s-b.s,a.x-b.x)-.5;if(d<gp){gp=d;who=a.model+'/'+b.model+'@'+f}}
  for(const p of PEOPLE_ON)for(const k in CARS){const c=CARS[k],ds=p.s-c.s,dx=p.x-c.x,u=ds*cos(c.a)+dx*sin(c.a),v=-ds*sin(c.a)+dx*cos(c.a),sz=(typeof NPCSZ!=="undefined"&&NPCSZ[c.mesh])||[4.4,1.85],
   du=max(0,abs(u)-sz[0]/2),dv=max(0,abs(v)-sz[1]/2),d=(du||dv)?hypot(du,dv)-.25:-.25-min(sz[0]/2-abs(u),sz[1]/2-abs(v));if(d<gc)gc=d}
  for(const p of PEOPLE_ON)for(const b of BLOCK){const du=max(b[0]-p.s,0,p.s-b[1]),dv=max(b[3]-p.x,0,p.x-b[2]),d=(du||dv)?hypot(du,dv)-.25:-.25;if(d<gb)gb=d}}
 const arr=PEOPLE_ON.filter(p=>p.end).map(p=>p.model+(p.go?' NOT THERE ('+hypot(p.s-p.end[0],p.x-p.end[1]).toFixed(2)+' m)':' there '+hypot(p.s-p.end[0],p.x-p.end[1]).toFixed(2)+(p.tEnd!=null?' at '+p.tEnd.toFixed(1)+' s':'')));
 console.log(`${name.padEnd(26)} people gap ${(gp*100).toFixed(0).padStart(4)} cm (${who})  car gap ${gc>8?'  -':(gc*100).toFixed(0).padStart(4)+' cm'}  block gap ${gb>8?'  -':(gb*100).toFixed(0).padStart(4)+' cm'}  ${arr.join('; ')}`)}
const go=(p,pts,face)=>{p.go={pts:pts.map(q=>q.slice()),face};p.end=pts[pts.length-1]};
run('head on',()=>{const a=person('w_vera',0,0,0),b=person('w_eli',8,0,PI);go(a,[[8,0]]);go(b,[[0,0]]);return {}});
run('head on, offset .2',()=>{const a=person('w_vera',0,.2,0),b=person('w_eli',8,0,PI);go(a,[[8,.2]]);go(b,[[0,0]]);return {}});
run('crossing',()=>{const a=person('w_vera',0,0,0),b=person('w_eli',4,-4,PI/2);go(a,[[8,0]]);go(b,[[4,4]]);return {}});
run('Eli standing in the way',()=>{const a=person('w_vera',0,0,0),b=person('w_eli',4,0,PI,{player:1});go(a,[[8,0]]);W.eli=b;return {}});
run('parked car in the way',()=>{const a=person('w_vera',0,0,0);CARS.c={mesh:'e911',s:5,x:.3,a:0};go(a,[[10,0]]);return {}});
run('car crossing (5 m/s)',()=>{const a=person('w_vera',0,0,0);const c=CARS.c={mesh:'e911',s:4,x:-14,a:PI/2};go(a,[[8,0]]);return {each:t=>{c.x=-14+5*t}}});
run('block in the way',()=>{const a=person('w_vera',0,0,0);BLOCK.push([4,4.6,.3,-.3]);go(a,[[8,0]]);return {}});
run('post at a corner (Libra)',()=>{const a=person('w_eli',-.6,6.1,0);BLOCK.push([1.3,1.46,5.43,5.27]);go(a,[[1.5,5.72],[1.5,3.7]]);return {}});
run('along a parked car (Leo)',()=>{const a=person('w_eli',-2.7,-3.39,0);CARS.c={mesh:'e911',s:0,x:-4.3,a:-.08};go(a,[[6.2,-3.07]]);return {}});
run('same door, the first one goes in at 2 s',()=>{const a=person('w_vera',0,0,0),b=person('w_eli',-1.2,.3,0,{ghost:1});go(a,[[4,0]]);go(b,[[4,0]]);let t0=-1;return {each:t=>{if(!a.go&&t0<0)t0=t;if(t0>0&&t>t0+2&&!a.hide){a.hide=1;a.s=99}}}});
run('out at the door, mark across the tail (Rivalry, Ashby)',()=>{const a=person('w_eli',4430.15,4.61,-2.86);CARS.c={mesh:'coupe',s:4431,x:3.4,a:0};go(a,[[4429.25,.87]]);return {}});
run('to a door past a car standing behind (Rivalry goIn)',()=>{const a=person('w_eli',4425,-1,0);CARS.c={mesh:'coupe',s:4431,x:3.4,a:0};CARS.d={mesh:'murci',s:4437,x:3.7,a:0};go(a,[[4436.5,5.0]]);return {}},900);
run('walk to car door',()=>{const a=person('w_vera',0,0,0);CARS.c={mesh:'e911',s:5,x:1.3,a:0};go(a,[[4.75,.08]]);return {}});
run('three abreast vs one',()=>{for(const x of [-.6,0,.6])go(person('f_m3',0,x,0),[[9,x]]);go(person('w_eli',9,0,PI),[[0,0]]);return {}});
