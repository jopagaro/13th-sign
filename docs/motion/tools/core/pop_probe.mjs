// motion-core: frame-by-frame look at a pop (biggest bone turn per frame) in a scenario of motion_audit.mjs
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require('../../../../opening/people/motion/motion.js');const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);const {PI,abs,acos,min}=Math;
const which=process.argv[2]||'stop';
const stairs=(x,y)=>y<2?0:y>2+10*.26?10*.17:Math.floor((y-2)/.26+1)*.17;
const sp=t=>t<1?0:t<1.4?1.35*(t-1)/.4:t<2.6?1.35:t<2.9?1.35*(2.9-t)/.3:0;let d=0;
const S={stop:{g:()=>0,p:(t,dt)=>{d+=sp(t)*dt;return [0,d,0,0]},from:2.8,to:3.6},stairs:{g:stairs,p:t=>[0,t,stairs(0,t),0],from:2.1,to:2.5},kerb:{g:(x,y)=>y>2.5?.15:0,p:t=>[0,1.3*t,t*1.3>2.5?.15:0,0],from:1.7,to:2.1}}[which];
const a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,ground:S.g});let t=0,Qp=null;const dt=1/60;
while(t<S.to){t+=dt;const [x,y,z,h]=S.p(t,dt);a.update(dt,x,y,z,h);const Q=Float32Array.from(a.Q);
 if(Qp&&t>S.from){let w=0,wb=0;for(let b=0;b<42;b++){const q=abs(Q[b*4]*Qp[b*4]+Q[b*4+1]*Qp[b*4+1]+Q[b*4+2]*Qp[b*4+2]+Q[b*4+3]*Qp[b*4+3]),g=2*acos(min(1,q))*180/PI;if(g>w){w=g;wb=b}}
  console.log(t.toFixed(3),'max',w.toFixed(1).padStart(5),sk.bones[wb].padEnd(8),'mv',a.mv.toFixed(2),'v',a.v.toFixed(2),'ph',a.ph.toFixed(2),'drop',a.drop.toFixed(3),'feet',a.F.map(f=>`on${f.on?1:0} r${(f.r||0).toFixed(2)} s${f.s?f.s.t.toFixed(2):'-'} c${Math.hypot(...f.c).toFixed(2)}`).join(' | '))}Qp=Q}
