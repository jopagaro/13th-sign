// w3-people: the shape of Eli's gait clips per phase (arm swing, elbow, pelvis and chest yaw, hip shift, feet) from motion.js's own FK
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require('../../../../opening/people/motion/motion.js');const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),B=Motion.body(sk);const pose=new Float32Array(171),Q=new Float32Array(168),P=new Float32Array(126);
const g=i=>[P[i*3],P[i*3+1],P[i*3+2]],deg=r=>(r*180/Math.PI).toFixed(0).padStart(4);
const ang=(a,b,c)=>{const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-b[0],c[1]-b[1],c[2]-b[2]];return Math.acos((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/Math.hypot(...u)/Math.hypot(...v))};
for(const name of (process.argv[2]||'walk,brisk,jog,run').split(',')){const c=LIB.clips[name];console.log('\n'+name,'dist',c.dist.toFixed(3),'dur',(c.n/c.fps).toFixed(3),'duty',c.duty);
 console.log(' ph  footL footR | armL armR (fwd deg) | elbL elbR | pelvYaw chestYaw | hipX hipZ cm');
 for(let k=0;k<12;k++){const ph=k/12;LIB.sample(name,ph*c.n/c.fps,pose);Motion.fk(B,pose,Q,P);
  const arm=(s,e)=>{const S=g(s),H=g(e);return Math.atan2(-(H[1]-S[1]),S[2]-H[2])};
  const yaw=(a,b)=>{const A=g(a),C=g(b);return Math.atan2(-(A[1]-C[1]),A[0]-C[0])};   // + = left side forward
  console.log(ph.toFixed(2).padStart(4),(-g(36)[1]*100).toFixed(0).padStart(5),(-g(40)[1]*100).toFixed(0).padStart(5),' |',deg(arm(7,9)),deg(arm(21,23)),'     |',deg(Math.PI-ang(g(7),g(8),g(9))),deg(Math.PI-ang(g(21),g(22),g(23))),' |',deg(yaw(34,38)),'   ',deg(yaw(7,21)),'    |',((g(0)[0]-1.25)*100).toFixed(1).padStart(5),(g(0)[2]*100).toFixed(1).padStart(6))}}
