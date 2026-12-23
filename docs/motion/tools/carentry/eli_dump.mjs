// motion-entry (copy of core/eli_dump.mjs, MOTION_DIR picks the library; carin/carout take FROM/TO clip seconds): runs Eli's motion.js actor through a scenario and writes the skinning matrices of chosen frames for render.py (eli_film.py)
//   node docs/motion/tools/core/eli_dump.mjs <scenario> <out.bin>     frames: Float32 [x,y,z,h, 38*12 matrices]
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require('../../../../opening/people/motion/motion.js');const D=(process.env.MOTION_DIR||'opening/people/motion').replace(/\/?$/,'/'),info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk),PI=Math.PI;
const stairs=(x,y)=>y<2?0:y>2+10*.26?10*.17:Math.floor((y-2)/.26+1)*.17;
const sp=t=>t<1?0:t<1.4?1.35*(t-1)/.4:t<2.6?1.35:t<2.9?1.35*(2.9-t)/.3:0;let d=0;
const SC={stop:{g:()=>0,p:(t,dt)=>{d+=sp(t)*dt;return [0,d,0,0]},from:2.4,to:3.7},
 stairs:{g:stairs,p:t=>[0,t,stairs(0,t),0],from:2.0,to:2.9},
 ramp:{g:(x,y)=>Math.max(0,y)*.2,p:t=>[0,6-1.2*t,Math.max(0,6-1.2*t)*.2,PI],from:1.5,to:2.4},
 turn:{g:()=>0,p:t=>[0,0,0,t<1?0:t<1.6?PI*(t-1)/.6:PI],from:.95,to:2.2},
 carin:{g:()=>0,p:t=>[0,0,0,0],from:.5+(+process.env.FROM||1.9),to:.5+(+process.env.TO||2.17),play:'carin',at:.5},
 carout:{g:()=>0,p:t=>[0,0,0,0],from:.5+(+process.env.FROM||1.07),to:.5+(+process.env.TO||1.34),play:'carout',at:.5},
 walk:{g:()=>0,p:t=>[0,1.35*t,0,0],from:2,to:2+1.254*1.016/1.35}}[process.argv[2]];
const n=+(process.argv[4]||14),a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,ground:SC.g});let t=0;const dt=1/60,want=[...Array(n)].map((_,i)=>SC.from+(SC.to-SC.from)*i/(n-1)),out=[];
let pl=0;while(want.length){t+=dt;if(SC.play&&!pl&&t>=SC.at){pl=1;a.play(SC.play,{in:.01,from:t-SC.at})}const [x,y,z,h]=SC.p(t,dt);a.update(dt,x,y,z,h);if(t>=want[0]-1e-9){want.shift();const m=new Float32Array(sk.follow.length*12);a.matrices(m);out.push(Float32Array.of(x,y,z,h),m)}}
fs.writeFileSync(process.argv[3],Buffer.concat(out.map(f=>Buffer.from(f.buffer))));
