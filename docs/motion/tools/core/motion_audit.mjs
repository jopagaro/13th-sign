// motion-core audit: drives opening/people/motion/motion.js (Eli's actor) in node, no browser, and measures what the eye would see.
//   node docs/motion/tools/core/motion_audit.mjs            (run from wt-master)
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require('../../../../opening/people/motion/motion.js');
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk),TALL=JSON.parse(fs.readFileSync('opening/people/eli/e.json')).looks.eli.tall;
const LEG=[34,38],B=sk.bones;const {hypot,sin,cos,PI,atan2,abs,max,min}=Math;
const mk=(ground)=>Motion.actor(LIB,BODY,{seed:3,tall:TALL,own:'',ground});
const pg=(P,i)=>[P[i*3],P[i*3+1],P[i*3+2]];
// world points of both shoes: heel (foot joint + shoe heel), ball, toe as the actor itself computes them (F[i].p after _feet is pre-IK; we take the final skeleton)
const qg=(Q,i)=>[Q[i*4],Q[i*4+1],Q[i*4+2],Q[i*4+3]],bd=a=>a.B.bind,sb=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],ad=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
// heel and ball of each sole (the actor's own shoe points, motion.js _feet foot()), in the world
function shoes(a){const out=[];for(const i of [0,1]){const f=LEG[i]+2,b=bd(a),s=a.shoe[i];const heel=ad(pg(a.P,f),Motion.qrot(qg(a.Q,f),sb(s[0],pg(b,f)))),ball=ad(pg(a.P,f+1),Motion.qrot(qg(a.Q,f+1),sb(s[1],pg(b,f+1))));out.push([a.toWorld(heel),a.toWorld(ball)])}return out}
function run(name,{T=4,dt=()=>1/60,path,ground=null,warm=0.5,report=true}){const a=mk(ground);let t=0,prev=null,slide=[[],[]],pen=[],pops=[],Qp=null,frames=0,cost=0;const gz=ground||(()=>0);
 while(t<T){const h=dt(t);t+=h;const [x,y,z,hd]=path(t);const t0=performance.now();a.update(h,x,y,z??gz(x,y),hd);const m=new Float32Array(sk.follow.length*12);a.matrices(m);cost+=performance.now()-t0;frames++;
  const S=shoes(a);if(t>warm&&prev){for(const i of [0,1]){const [heel,ball]=S[i],[h0,b0]=prev[i];const g=gz(ball[0],ball[1]),onb=ball[2]-g<.01,gh=gz(heel[0],heel[1]),onh=heel[2]-gh<.01;
    if(onb&&(prev[i][1][2]-gz(b0[0],b0[1])<.01))slide[i].push(hypot(ball[0]-b0[0],ball[1]-b0[1])/h);else if(onh&&(h0[2]-gz(h0[0],h0[1])<.01))slide[i].push(hypot(heel[0]-h0[0],heel[1]-h0[1])/h);
    pen.push(min(ball[2]-g,heel[2]-gh))}
   // pops: biggest frame-to-frame turn of any bone in world, beyond the body's own heading change
   const Q=Float32Array.from(a.Q);if(Qp){let worst=0,wb=0;for(let b=0;b<42;b++){const d=abs(Q[b*4]*Qp[b*4]+Q[b*4+1]*Qp[b*4+1]+Q[b*4+2]*Qp[b*4+2]+Q[b*4+3]*Qp[b*4+3]),ang=2*Math.acos(min(1,d))*180/PI/(h*60);if(ang>worst){worst=ang;wb=b}}pops.push([worst,wb,t])}Qp=Q}
  prev=S}
 const all=slide.flat().sort((p,q)=>p-q),q=k=>all.length?all[Math.floor(k*(all.length-1))]:0,pe=pen.sort((p,q)=>p-q),pp=pops.sort((p,q)=>q[0]-p[0]);
 const r={name,slide50:q(.5),slide90:q(.9),slideMax:q(1),below:pe.length?pe[0]:0,below5:pe.length?pe[Math.floor(.05*(pe.length-1))]:0,pop:pp.length?pp[0]:[0,0,0],usPerFrame:cost/frames*1000};
 if(report)console.log(`${name.padEnd(34)} planted shoe slide m/s: median ${r.slide50.toFixed(3)} 90% ${r.slide90.toFixed(3)} max ${r.slideMax.toFixed(2)} | lowest shoe vs floor ${(r.below*100).toFixed(1)} cm (5%: ${(r.below5*100).toFixed(1)}) | worst turn/60Hz-frame ${r.pop[0].toFixed(1)} deg ${B[r.pop[1]]} @${r.pop[2].toFixed(2)}s | ${r.usPerFrame.toFixed(0)} us/update`);return r}
const straight=v=>t=>[0,v*t,0,0];
console.log('Eli (opening/people/motion, tall',TALL,') clips:',Object.keys(info.clips).join(' '));
console.log('\n-- steady gaits (flat floor, 60 Hz)');
for(const v of [.3,.6,1.0,1.35,1.8,2.4,3.5,5,6])run(`walk ${v} m/s`,{path:straight(v),ground:()=>0});
console.log('\n-- the same 1.35 m/s at other frame rates / with uneven frames');
for(const [n,f] of [['30 Hz',()=>1/30],['144 Hz',()=>1/144],['jitter 8-40 ms',()=>.008+Math.random()*.032],['60 Hz + 120 ms hitch every 2 s',t=>(t%2)<1/60?.12:1/60]])run(`1.35 m/s ${n}`,{path:straight(1.35),ground:()=>0,dt:f});
console.log('\n-- starts, stops, turns');
// start from rest to 1.35 in .4 s, walk, stop in .3 s at 2.6 s
const sp=t=>t<1?0:t<1.4?1.35*(t-1)/.4:t<2.6?1.35:t<2.9?1.35*(2.9-t)/.3:0;const dist=t=>{let s=0;for(let u=0;u<t;u+=.002)s+=sp(u)*.002;return s};
const tab=[];for(let u=0;u<=6;u+=.01)tab.push(dist(u));const at=t=>tab[min(tab.length-1,Math.round(t*100))];
run('start .4 s / stop .3 s',{T:5,path:t=>[0,at(t),0,0],ground:()=>0});
run('run 4 m/s -> stop in .4 s',{T:4,path:t=>[0,t<2?4*t:t<2.4?8+4*(t-2)-5*(t-2)**2:8+1.6-.8,0,0],ground:()=>0});
run('turn on the spot 90 deg in .5 s',{T:3,path:t=>[0,0,0,t<1?0:t<1.5?PI/2*(t-1)/.5:PI/2],ground:()=>0});
run('turn on the spot 180 deg in .6 s',{T:3,path:t=>[0,0,0,t<1?0:t<1.6?PI*(t-1)/.6:PI],ground:()=>0});
run('turn on the spot, snap 90 deg (1 frame)',{T:3,path:t=>[0,0,0,t<1?0:PI/2],ground:()=>0});
run('circle r=1.5 m at 1.2 m/s',{T:6,path:t=>{const w=1.2/1.5;return [1.5*cos(w*t)-1.5,1.5*sin(w*t),0,-w*t]},ground:()=>0});
run('walk 1.35 then 180 reverse in 1 frame',{T:4,path:t=>t<2?[0,1.35*t,0,0]:[0,2.7-1.35*(t-2),0,PI],ground:()=>0});
console.log('\n-- stairs and slopes (ground function)');
const stairs=(x,y)=>y<2?0:y>2+10*.26?10*.17:Math.floor((y-2)/.26+1)*.17;
run('stairs up .17/.26 at 1.0 m/s',{T:6,path:t=>[0,t,null,0],ground:stairs});
run('stairs up at 1.35 (above STAIRS.up)',{T:5,path:t=>[0,1.35*t,null,0],ground:stairs});
run('stairs down at 1.0 m/s',{T:6,path:t=>[0,6-t,null,PI],ground:stairs});
run('ramp 10% up at 1.2',{T:5,path:t=>[0,1.2*t,null,0],ground:(x,y)=>max(0,y)*.10});
run('ramp 20% down at 1.2',{T:5,path:t=>[0,6-1.2*t,null,PI],ground:(x,y)=>max(0,y)*.20});
run('cross-slope 15% walking 1.2',{T:5,path:t=>[0,1.2*t,null,0],ground:(x,y)=>x*.15});
run('kerb 15 cm up at 1.3 m/s',{T:4,path:t=>[0,1.3*t,null,0],ground:(x,y)=>y>2.5?.15:0});
console.log('\n-- cost: 30 walking actors, one frame each');
{const A=[...Array(30)].map(()=>mk(()=>0)),m=new Float32Array(sk.follow.length*12);let t=0;const t0=performance.now();for(let f=0;f<300;f++){t+=1/60;for(const [k,a] of A.entries()){a.update(1/60,k,1.2*t,0,0);a.matrices(m)}}console.log(`  ${((performance.now()-t0)/300).toFixed(2)} ms per frame for 30 actors (node, M-series)`)}
