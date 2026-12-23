// node unit.mjs: wave 2's manoeuvres on carpath.js alone (the kit's maths stubbed, as ../carmotion/unit.mjs), and racekit/engine.js shownOf()
// (the display follower for opponents) on synthetic race motion. Numbers per run: yaw rate peak (deg/s), turning while standing (frames),
// bicycle error (rad/m between the heading change and what the steer gives), peak decel (m/s^2), peak steer (kit units), end pose.
const {sin,cos,tan,abs,hypot,max,min,atan2,PI}=Math;
import {readFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const pre=readFileSync(path.join(HERE,'../carmotion/unit.mjs'),'utf8').match(/const pre=`([\s\S]*?)`;/)[1];
const CP=new Function(pre+readFileSync(path.join(ROOT,'routes/shared/carpath.js'),'utf8')+';return CARPATH')();
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('  FAIL',m)}};
function run(name,M,lim={},h=1/60,T=80){let prev=null,w={yawRate:0,turnStill:0,bike:0,decel:0,steer:0,xlo:1e9,xhi:-1e9},t=0;
 while(!M.done&&t<T){CP.step(M,h);t+=h;if(prev){const da=CP.wrapA(M.a-prev.a),ds=hypot(M.s-prev.s,M.x-prev.x);w.yawRate=max(w.yawRate,abs(da)/h*180/PI);
   if(ds<1e-5&&abs(da)>1e-5)w.turnStill++;
   if(ds>1e-4){const want=M.dir*ds/((M.o&&M.o.wb)||CP.WB)*tan(M.steer*CP.SU),e=abs(da-want)/ds;if(e>w.bike){w.bike=e;w.at=[+t.toFixed(2),M.i,+M.c.d.toFixed(2),+M.v.toFixed(2),+M.steer.toFixed(2)]}}
   if(prev.v>.2)w.decel=max(w.decel,-(M.v-prev.v)/h);   // (the last creep at 0.12 m/s onto the mark is not a stop)
w.steer=max(w.steer,abs(M.steer))}
  w.xlo=min(w.xlo,M.x);w.xhi=max(w.xhi,M.x);prev={a:M.a,s:M.s,x:M.x,v:M.v}}
 const r=x=>+x.toFixed(3);console.log('==',name,'t',t.toFixed(1),'end',r(M.s),r(M.x),r(M.a*180/PI),JSON.stringify(w,(k,v)=>typeof v==='number'?r(v):v));
 ok(w.turnStill===0,name+': turned standing');ok(w.bike<(lim.bike??.1),name+': heading not from the steer');ok(w.decel<(lim.decel??7),name+': hard stop '+w.decel.toFixed(1));
 if(lim.end){ok(hypot(M.s-lim.end[0],M.x-lim.end[1])<(lim.tol??.05),name+': end place');if(lim.end[2]!=null)ok(abs(CP.wrapA(M.a-lim.end[2]))<.02,name+': end heading')}
 return {M,w,t}}
// --- Rivalry: the Regents' cars turned round outside the gates (story.js goOut): three-point turn from the kerb, away down the hill
for(const [k,s] of [['fitz',4406],['hollis',4398.5],['tripp',4391]]){const c={s,x:3.7,a:0},legs=CP.threePoint(c,{side:-1,R:5.6,p1:1.1,p2:.3,out:4,top:6});
 legs[2].pts.push([c.s-20,-1.8],[4416-200,-1.8]);legs[2].top=d=>d<14?5:14;const R=run('Rivalry goOut '+k,CP.manoeuvre(legs,{s:c.s,x:c.x,a:0,v:0,odo:c.s},{holdBrake:.5}),{end:[4216,-1.8,PI],tol:.1,bike:.12});
 ok(R.w.xlo>-6&&R.w.xhi<5.2,k+' three-point inside the old U room')}
// --- Rivalry: a car arriving at the top from race speed (story.js arrive): 22 m/s into a bay 70 m on, comfortable braking
{const v=22,run_=70,leg={pts:[[0,1.5],[40,1.5],[60,4],[70,6.6]],top:24,brake:4.5,hard:Math.min(13,Math.max(6,v*v/(2*Math.max(6,run_-6))*1.1)),lat:3.2,end:0};run('Rivalry arrive from 22 m/s',CP.manoeuvre([leg],{s:0,x:1.5,a:0,v}),{end:[70,6.6,0],decel:13.5})}
// --- Rivalry: a Regents car over the line at 20 m/s, its place 12 m on (gate-17.5 from fin at gate-30): past it, stop, straight back in
{const q={s:0,x:1.5},v=20,spot=[12.5,3.7],D=v*v/16+v*.35+2,mix=(a,b,t)=>a+(b-a)*t;
 run('Rivalry arrive too near: on past, back in',CP.manoeuvre([{pts:[[q.s,q.x],[q.s+D*.55,mix(q.x,spot[1],.7)],[q.s+D,spot[1]]],top:24,brake:8,hard:9,lat:3.2,end:0,pause:.7},
  {pts:[[q.s+D,spot[1]],[spot[0]+2,spot[1]],spot],back:true,end:0,top:3,brake:1.2,acc:1,from:false}],{s:q.s,x:q.x,a:0,v}),{end:[...spot,0],decel:9.5})}
// --- Rivalry: Fitz to the grid from the kerb (story.js toGrid), the point that went back down the road left out
{const s0=-3,x0=-6.8,g=[8,-1.5],mix=(a,b,t)=>a+(b-a)*t,raw=[[s0,x0],[s0+2.5,x0+.5],[s0+6,x0+2.2],[Math.min(g[0]-8,s0+12),mix(x0,g[1],.8)],[g[0]-3,g[1]],[g[0],g[1]]];
 const pts=g[0]-8>s0+7?raw:[[s0,x0],[s0+3,x0+.6],[s0+6.5,x0+3.2],g];run('Rivalry Fitz to the grid',CP.manoeuvre([{pts,top:6,acc:2.2,brake:2.2,lat:2.4,end:0}],{s:s0,x:x0,a:0,v:0}),{end:[...g,0],bike:.12})}
// --- Capricorn: the roll to the start line (story.js toRoll): his 911 and Conrad's SLR, each on a gentle S to its place
{const g=(f,to,top)=>CP.manoeuvre([{pts:[[f[0],f[1]],[(f[0]+to[0])/2,(f[1]+to[1])/2],to],top,acc:1.4,brake:1.5,end:0}],{s:f[0],x:f[1],a:0,v:0,odo:0},{holdBrake:.6});
 run('Capricorn roll: him',g([-16.05,1.68],[0,1.6],4.6),{end:[0,1.6,0]});run('Capricorn roll: SLR',g([-14.09,-2.13],[7,-1.6],5.4),{end:[7,-1.6,0]})}
// --- Capricorn: the U-turn at Conrad's gate (story.js uturn/uturnStep), the line's own points, up to 9.4 m/s out
{const S=-4267,X=3.4,P0=[[0,0],[-3,-.1],[-6.5,-.8],[-9.4,-2.4],[-11,-4.6],[-11,-6.8],[-9.5,-8.4],[-6.5,-8.9],[-2.5,-8.0],[2.5,-6.0],[8,-3.8],[13,-2.2],[19,-1.7],[30,-1.7]].map(([a,b])=>[S+a,X+b]);
 const P=CP.path([...P0,[S+60,X-1.7]],{a0:-3.108,end:0}),L=P.len-30,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const M=CP.manoeuvre([{P,top:d=>d<L-24?4.4:4.4+(9.4-4.4)*sm(L-24,L,d),lat:2.8,acc:1.8}],{s:S,x:X,a:-3.108,v:0,odo:0},{maxSteer:2.6,rate:4});
 const R=run('Capricorn U-turn',M,{bike:.1});ok(R.w.steer<=2.6+1e-9,'U-turn lock')}
// --- Capricorn: the last 34 m to the barrier from 14 m/s (story.js arriveStep)
{const r={s:-55,x:-1.8,a:0,v:14},stop=-21;run('Capricorn arrive',CP.manoeuvre([{pts:[[r.s,r.x],[stop-7,r.x+(1.7-r.x)*.85],[stop,1.7]],top:Math.max(2,r.v),brake:3.2,lat:2.6,end:0}],{s:r.s,x:r.x,a:0,v:r.v,odo:0},{holdBrake:2}),{end:[stop,1.7,0]})}
// --- Scorpio: the two bikes off their stands to the grid (story.js bikeStep), wheelbase 1.43
for(const [k,b,pts] of [['black',[-4.6,5.75],[[-4.6,5.75],[-3.4,5.25],[-2.2,2.4],[-.6,1.6],[0,1.5]]],['red',[-2,5.75],[[-2,5.75],[-.4,5.05],[2.2,1.2],[4.6,-1.4],[6,-1.6]]]])
 run('Scorpio bike '+k,CP.manoeuvre([{pts,top:2.6,acc:1.3,brake:1.1,lat:1.8,end:0}],{s:b[0],x:b[1],a:0,v:0,odo:0},{wb:1.43,maxSteer:2.6,rate:5,holdBrake:.4}),{end:[...pts[pts.length-1],0],bike:.5});   // the old line's own points: tighter than a bike's lock in the middle (report)
// --- Elysium: Marina pulls out from the kerb, 26 m west (story.js driveStep; frame: s = world y, x = world x, heading = h)
{const x0=7,y0=0;run('Elysium Marina',CP.manoeuvre([{pts:[[y0,x0],[y0-.25,x0-3.5],[y0-1.45,x0-8],[y0-1.9,x0-12.5],[y0-1.9,x0-26]],top:7,acc:2.8,hard:3.2,lat:2.6,end:-PI/2}],{s:y0,x:x0,a:-PI/2,v:0,odo:0},{wb:2.5}),{end:[y0-1.9,x0-26,-PI/2]})}
// --- Observatory: Marina out through the gate on the old Bezier's points (story.js driveStep)
{const P0=[9.6,-17.2],P1=[12.1,-24.2],P2=[20,-30],P3=[21.2,-35],B=t=>{const s=1-t;return [0,1].map(i=>s*s*s*P0[i]+3*s*s*t*P1[i]+3*s*t*t*P2[i]+t*t*t*P3[i])};
 const pts=[0,.35,.6,.8,1].map(B).map(p=>[p[1],p[0]]),e=B(1),f=B(.98),end=atan2(e[0]-f[0],e[1]-f[1]);
 const old0=atan2(P1[0]-P0[0],P1[1]-P0[1]);console.log('   (the old curve set off at',((old0-PI)*180/PI).toFixed(1),'deg from the bay on its first frame)');
 run('Observatory Marina',CP.manoeuvre([{pts,top:4.6,acc:1.8,hard:2.2,lat:2.4,end}],{s:P0[1],x:P0[0],a:PI,v:0,odo:0},{wb:2.5}),{end:[P3[1],P3[0],end]})}
// --- racekit/engine.js shownOf: the opponents as drawn, against the race's own o.x / o.y
{const eng=readFileSync(path.join(ROOT,'racekit/engine.js'),'utf8'),i=eng.indexOf('const roadK='),j=eng.indexOf('return D}',eng.indexOf('D.steer=ease',i))+9;
 const shownOf=new Function(pre+eng.slice(i,j)+';return shownOf')();
 const ease=(x,t,k,d)=>x+(t-x)*(1-Math.exp(-d*k));
 function race(name,o,f,T){const h=1/60;let t=0,ps=null,raw=0,shw=0,rawJ=0,shwJ=0,lag=0,py=null,pdy=null;for(let n=0;n<T/h;n++){t+=h;f(o,t,h);const D=shownOf(o,t,o.s,o.x,o.y,o.k,true);
   if(ps){const ds=o.s-ps.s;if(ds>1e-4){raw=max(raw,abs(atan2(o.x-ps.x,ds)-o.y)*180/PI);shw=max(shw,abs(atan2(D.x-ps.Dx,ds)-D.y)*180/PI)}
    rawJ=max(rawJ,abs(o.y-ps.y)/h*180/PI);shwJ=max(shwJ,abs(D.y-ps.Dy)/h*180/PI)}
   lag=max(lag,abs(D.x-o.x));ps={s:o.s,x:o.x,y:o.y,Dx:D.x,Dy:D.y}}
  console.log('== shownOf',name,'slip deg: race',raw.toFixed(1),'shown',shw.toFixed(1),'| yaw rate deg/s: race',rawJ.toFixed(0),'shown',shwJ.toFixed(0),'| lag m',lag.toFixed(2));return {raw,shw,lag}}
 // Virgo's gate squeeze: 10 m/s, the kit eases o.x 2.4 m across in about a second, o.y lagging (race.js: o.y=ease(o.y,atan2(dx/h,max(5,v)),7,h))
 {const R=race('Virgo gate squeeze',{s:0,x:0,y:0,v:10,k:'bike'},(o,t,h)=>{const x0=o.x;o.s+=o.v*h;o.x=ease(o.x,t>1&&t<3?2.4:0,3,h);o.y=ease(o.y,atan2((o.x-x0)/h,max(5,o.v)),7,h)},5);ok(R.shw<3.5,'squeeze slip shown');ok(R.lag<.65,'squeeze lag')}
 // Libra's start: Bianca pulled 0.6 m across in the first quarter second, creeping off the grid
 {const R=race('Libra start',{s:0,x:-2.3,y:0,v:0,k:'car'},(o,t,h)=>{const x0=o.x;o.v=min(30,o.v+6*h);o.s+=o.v*h;o.x=ease(o.x,-1.7,12,h);o.y=ease(o.y,atan2((o.x-x0)/h,max(5,o.v)),7,h)},4);ok(R.shw<8,'start slip shown');ok(R.lag<.65,'start lag')}
 // plain lane change at 30 m/s: the follower should give the race's own line back (identity, near enough)
 {const R=race('lane change 30 m/s',{s:0,x:0,y:0,v:30,k:'car'},(o,t,h)=>{const x0=o.x;o.s+=o.v*h;o.x=ease(o.x,t>1?3:0,2,h);o.y=atan2((o.x-x0)/h,o.v)},4);ok(R.lag<.3,'lane change lag')}}
console.log(fails?fails+' FAILED':'all ok');process.exitCode=fails?1:0
