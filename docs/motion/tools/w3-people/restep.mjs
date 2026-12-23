// w3-people: counts Eli's mid-stance foot re-steps (F.r) and measures hips, knees and feet on a path, for motion.js variants
//   node docs/motion/tools/w3-people/restep.mjs [motion.js path]
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require(process.argv[2]?require('path').resolve(process.argv[2]):'../../../../opening/people/motion/motion.js');
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk),TALL=1.016;
const run=(name,path,T=5,dt=1/60,ground=()=>0)=>{const a=Motion.actor(LIB,BODY,{seed:3,tall:TALL,own:'',ground});let t=0,rs=0,pz=[],drop=[],knee=[];const was=[0,0];
 while(t<T){t+=dt;const [x,y,hd]=path(t);a.update(dt,x,y,ground(x,y),hd);for(const i of [0,1]){const r=a.F[i].r>0&&a.F[i].r<dt/.2+1e-6;if(r&&t>.6)rs++;}
  if(t>.6){pz.push(a.toWorld([a.P[0],a.P[1],a.P[2]])[2]);drop.push(a.drop)}}
 const mn=Math.min(...pz),mx=Math.max(...pz);console.log(name.padEnd(28),'re-steps/s',(rs/(T-.6)).toFixed(2),' pelvis z',mn.toFixed(3),'-',mx.toFixed(3),' bob',((mx-mn)*100).toFixed(1),'cm  drop max',(Math.max(...drop)*100).toFixed(1),'cm')};
for(const v of [.5,.9,1.2,1.35,1.6,2.0,2.6,3.5,5])run('straight '+v,t=>[0,v*t,0]);
run('circle r2 1.3',t=>{const a=t*1.3/2;return [2*Math.sin(a),2-2*Math.cos(a)+0,a]});
run('start/stop 1.35',t=>{const s=t<1?0:t<4?1.35*(t-1):1.35*3;return [0,s,0]});
