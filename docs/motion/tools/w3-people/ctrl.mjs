// w3-people: the school's controller vs people/steer.js (or a variant) on the same key timeline, flat floor, no walls, through motion.js (instrumented copy)
//   node ctrl.mjs motion_why.js steer.js [dt_ms] [jobfile roam-name]
import fs from 'fs';import path from 'path';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require(path.resolve(process.argv[2]));const STEER=require(path.resolve(process.argv[3]));const DT=(+process.argv[4]||1000/30)/1000;
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);
const {sin,cos,atan2,hypot,exp,min,max,abs,PI}=Math,ease=(k,dt)=>1-exp(-k*dt),angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const J=JSON.parse(fs.readFileSync(process.argv[5]||'docs/motion/tools/w3-people/j-roam.json'));const keys=J.find(j=>j.name===(process.argv[6]||'roam-alt')).keys;
function sim(mode){const p={x:0,y:0,h:0,vx:0,vy:0,v:0};let camYaw=0,lastLook=-9,clock=0;const A=Motion.actor(LIB,BODY,{seed:3,tall:1.016,own:'',ground:()=>0});const held=new Set();let ki=0;const ks=keys.slice().sort((a,b)=>a[0]-b[0]);
 const out={why:{},hr:[],resp:[],v:[]};let tKey=0,reached=false,lastSet='';
 for(let t=0;t<32;t+=DT){clock=t;while(ki<ks.length&&ks[ki][0]<=t){const [_,c,d]=ks[ki++];d?held.add(c):held.delete(c)}
  const f=(held.has('KeyW')?1:0)-(held.has('KeyS')?1:0),r=(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0),run=held.has('ShiftLeft');
  const m=min(1,hypot(f,r)),top=(run?4:1.35)*m,want=camYaw+atan2(r,f),k=ease(m?(run?4.5:6.5):9,DT);const set=[...held].sort().join();if(set!==lastSet){lastSet=set;tKey=t;reached=false}
  if(mode==='school'){p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k}else STEER.move(p,{m,top,want,k,dt:DT});
  p.x+=p.vx*DT;p.y+=p.vy*DT;p.v=hypot(p.vx,p.vy);const h0=p.h;
  if(mode==='school'){if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,DT);else if(m)p.h+=angd(want,p.h)*ease(8,DT)}else STEER.turn(p,DT);
  out.hr.push(abs(angd(p.h,h0))/DT);if(m&&!reached&&p.v>.9*top){reached=true;out.resp.push([set,+(t-tKey).toFixed(2)])}
  if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,DT)*(.5+.5*cos(angd(p.h,camYaw)));
  globalThis.WHY=[];A.update(DT,p.x,p.y,0,p.h);for(const w of WHY)out.why[w[0]]=(out.why[w[0]]||0)+1;
  // planted shoe slide
  for(const F of A.F){if(F.on&&F.at&&F._p&&!F.r){const s=hypot(F.at[1][0]-F._p[0],F.at[1][1]-F._p[1])/DT;out.v.push(s)}F._p=F.at?[F.at[1][0],F.at[1][1]]:null}}
 const hr=out.hr.sort((a,b)=>a-b),sv=out.v.sort((a,b)=>a-b);console.log(mode.padEnd(7),'re-steps',JSON.stringify(out.why),'| turn rate p99',hr[Math.floor(.99*hr.length)].toFixed(1),'max',hr.at(-1).toFixed(1),'| slide p99',sv[Math.floor(.99*sv.length)].toFixed(3),'max',sv.at(-1).toFixed(2));
 console.log('        time to 90% speed after each key change:',out.resp.map(r=>r[0].replace(/Key|Left/g,'')+' '+r[1]).join(' | '))}
sim('school');sim('steer');
