// motion-player: frame dump of one controller scenario (steer_test.mjs's controller), for looking at a crossing or a pop
//   node docs/motion/tools/player-engines/dump.mjs <old|new> <motion.js> <scenario: wrev|srev|rrev|w90> [from] [to]
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const [CTL,MJ,SC,F0,F1]=process.argv.slice(2);const Motion=require(fs.realpathSync(MJ));global.Motion=Motion;const STEER=require(fs.realpathSync('people/steer.js'));
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);
const {hypot,sin,cos,atan2,PI,abs,max,min,exp}=Math,ease=(k,dt)=>1-exp(-k*dt),angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const IN={wrev:t=>t<2?[0,1,0]:[PI,1,0],srev:t=>t<1?[0,0,0]:[PI,1,0],rrev:t=>t<2?[0,1,1]:[PI,1,1],w90:t=>t<2?[0,1,0]:[PI/2,1,0],stop:t=>t<2?[0,1,0]:[0,0,0]}[SC];
const a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,own:'_b',ground:()=>0}),p={x:0,y:0,z:0,h:0,vx:0,vy:0,v:0};const dt=1/60;let t=0;
while(t<(+F1||3.5)){t+=dt;const [want,m,run]=IN(t),top=(run?4:1.35)*m,k=ease(m?(run?4.5:6.5):9,dt);
 if(CTL==='old'){p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k}else STEER.move(p,{m,top,want,k,dt});
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.v=hypot(p.vx,p.vy);const h0=p.h;if(CTL==='old'){if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt)}else STEER.turn(p,dt);
 a.update(dt,p.x,p.y,0,p.h);
 if(t>=(+F0||2)){const L=a.joint('ball_l').p,R=a.joint('ball_r').p,rx=cos(p.h),ry=-sin(p.h),sep=(R[0]-L[0])*rx+(R[1]-L[1])*ry;
  console.log(t.toFixed(3),'h',(p.h*180/PI).toFixed(0).padStart(4),'v',p.v.toFixed(2),'mv',a.mv.toFixed(2),'ph',a.ph.toFixed(2),'om',a.om_.toFixed(1).padStart(5),'sep',(sep*100).toFixed(0).padStart(4),
   a.F.map((f,i)=>`${i?'R':'L'} on${f.on?1:0} y${(f.y*180/PI).toFixed(0).padStart(4)} c${hypot(...f.c).toFixed(2)} r${(f.r||0).toFixed(2)} s${f.s?f.s.t.toFixed(2):'-'}`).join(' | '))}}
