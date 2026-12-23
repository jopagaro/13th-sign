// motion-player: how far each sole drags along the floor (ball joint within 1 cm of its standing height, moving) in the first 0.6 s of setting off, walk and run, through STEER (node, motion.js given)
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const MJ=process.argv[2]||'opening/people/motion/motion.js';const Motion=require(fs.realpathSync(MJ));global.Motion=Motion;const STEER=require(fs.realpathSync('people/steer.js'));
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);const {hypot,sin,cos,exp,max}=Math,ease=(k,dt)=>1-exp(-k*dt);
for(const run of [0,1])for(const want of [0,.3,-.3]){const a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,own:'_b',ground:()=>0}),p={x:0,y:0,z:0,h:0,vx:0,vy:0,v:0},dt=1/60;let t=0,prev=null,z0=null;const drag=[0,0],worst=[0,0];
 while(t<1.6){t+=dt;const m=t>1?1:0,top=(run?4:1.35)*m,k=ease(m?(run?4.5:6.5):9,dt);STEER.move(p,{m,top,want,k,dt});p.x+=p.vx*dt;p.y+=p.vy*dt;p.v=hypot(p.vx,p.vy);STEER.turn(p,dt);a.update(dt,p.x,p.y,0,p.h);
  const b=['ball_l','ball_r'].map(n=>a.joint(n).p);if(t<=1)z0=b.map(q=>q[2]);if(prev&&t>1)for(const i of [0,1])if(b[i][2]<z0[i]+.01&&prev[i][2]<z0[i]+.01){const d=hypot(b[i][0]-prev[i][0],b[i][1]-prev[i][1]);drag[i]+=d;worst[i]=max(worst[i],d/dt)}prev=b}
 console.log((run?'run ':'walk')+' want '+want.toFixed(1).padStart(4),'sole drag along the floor in the first 0.6 s: L',(drag[0]*100).toFixed(1),'cm (peak',worst[0].toFixed(2),'m/s)  R',(drag[1]*100).toFixed(1),'cm (peak',worst[1].toFixed(2),'m/s)')}
