// w3-people: a crowd NPC through NPC.step/NPC.walkTo/NPC.pose in node (no browser); dumps the bone matrices of chosen frames for film_npc.py
//   node npcpose.mjs npcstep.js set scenario out.json
import fs from 'fs';const [,,src,SET,SCN,OUT]=process.argv;let seed=11;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
const info=JSON.parse(fs.readFileSync(SET+'.json')),ab=fs.readFileSync(SET+'.anim'),ANIM=new Float32Array(ab.buffer,ab.byteOffset,ab.byteLength/4),FS=info.bones*12;
const S={info,ANIM,FS,pose:new Float32Array(FS),cx:1.25,oz:.238},model=SET.endsWith('/f')?'f':'m',CROWD={[model]:S},SC=1.088;
const NPC=new Function('SC','CROWD','setPoseW','buildW',fs.readFileSync(src,'utf8')+';return NPC')(SC,CROWD,()=>{},null);
const c={x:0,y:0,z:0,h:0,v:0,w:[1,0,0],ph:.13,idle:.3,clip:'idle',model,tall:1};globalThis.chars=[c];
const R={walk:[[0,4],[2.5,6.5]],stop:[[0,3]],line:[[0,3.4]]}[SCN]||[[0,4]];const EVERY=+(process.env.EVERY||4),T1=+(process.env.T1||7);const route=R.map(p=>p.slice());const out=[];const dt=1/60;
for(let t=0,f=0;t<T1;t+=dt,f++){if(route.length){const q=route[0],ox=c.x,oy=c.y,l=NPC.walkTo(c,q[0],q[1],dt,{pace:NPC.pace(c),last:route.length===1});c.v=Math.hypot(c.x-ox,c.y-oy)/dt;if(l<(route.length===1?.012:.25))route.shift()}else c.v=0;
 NPC.step(c,dt);NPC.pose(c);if(f%EVERY===0&&t>(process.env.T0?+process.env.T0:.5))out.push({t:+t.toFixed(3),x:c.x,y:c.y,h:c.h,M:Array.from(S.pose)})}
fs.writeFileSync(OUT,JSON.stringify(out));console.log('frames',out.length);
