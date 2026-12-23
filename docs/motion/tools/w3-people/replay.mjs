// w3-people: replays a logged page path (x,y,z,h per frame, real dt) through a motion.js variant on flat ground; prints why each shoe was re-stepped
//   node replay.mjs LOGDIR motion.js
import fs from 'fs';import path from 'path';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const Motion=require(path.resolve(process.argv[3]));const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);
const R=JSON.parse(fs.readFileSync(path.join(process.argv[2],'log.json')));const a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,own:'',ground:()=>0});
const cnt={};for(const [t,dt,o] of R){if(!o||o.x==null)continue;globalThis.WHY=[];a.update(dt/1000,o.x,o.y,0,o.h);for(const w of WHY){cnt[w[0]]=(cnt[w[0]]||0)+1;if(process.env.V)console.log(t.toFixed(3),w[0],w[1],(+w[2]).toFixed(3),'v',a.v.toFixed(2),'om',a.om_.toFixed(2),'mv',a.mv.toFixed(2),'acc',a.acc.toFixed(2))}}
console.log(path.basename(process.argv[2]),JSON.stringify(cnt));
