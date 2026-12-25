// characters: runs moves13 moves in node (Eli = motion.js actor, the others = the school's crowd set through people/npcstep.js) and writes chosen frames
// for film.py (render.py, no browser).   node docs/polish/tools/characters/film.mjs <scene> <out.bin> [frames]      scenes: see S below
import fs from 'fs';import vm from 'vm';import {createRequire} from 'module';const require=createRequire(import.meta.url);
import {fileURLToPath} from 'url';{let a=+(process.env.SEED||7)>>>0;Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}     // the same film every time
const R=fileURLToPath(new URL('../../../../',import.meta.url));process.chdir(R);
const Motion=require(process.env.MOTION||R+'opening/people/motion/motion.js');global.Motion=Motion;let T=0;
const MOVES13=require(R+'systems/moves13.js');MOVES13.clock=()=>T;globalThis.MOVES13=MOVES13;
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk),TALL=JSON.parse(fs.readFileSync('opening/people/eli/e.json')).looks.eli.tall;
const CSET=process.env.CSET||'opening/people/cast/s',sj=JSON.parse(fs.readFileSync(CSET+'.json')),sa=fs.readFileSync(CSET+'.anim');
global.SC=1.088;global.CROWD={s:{key:'s',info:sj,ANIM:new Float32Array(sa.buffer.slice(sa.byteOffset,sa.byteOffset+sa.byteLength)),FS:sj.bones*12,pose:new Float32Array(sj.bones*12),cx:1.25,oz:.238}};
global.chars=[];global.BOXES=[];vm.runInThisContext(fs.readFileSync(process.env.NPCSTEP||'people/npcstep.js','utf8')+';globalThis.NPC=NPC;');
const ACTsrc=process.env.ACT?fs.readFileSync('people/acting.js','utf8')+';globalThis.ACT=ACT;':'';if(ACTsrc)vm.runInThisContext(ACTsrc);
const {PI,sin,cos}=Math;
const mkEli=(x=0,y=0,h=0)=>{const a=Motion.actor(LIB,BODY,{seed:3,tall:TALL,own:'',ground:()=>0,life:process.env.LIFE!=='0'});return {a,x,y,z:0,h,vx:0,vy:0,tall:TALL}};
const mkNPC=(look,x,y,h)=>{look=process.env.NPCLOOK||look;const L=sj.looks[look];const c={model:'s',outfit:L.outfit,face:L.face,hairdo:L.hairdo,tall:L.tall,x,y,z:0,h,v:0,clip:'idle',idle:0,w:[1,0,0],ph:0,as:look};chars.push(c);return c};
const fired=new Set(),at=t=>{if(T>=t-1e-9&&!fired.has(t)){fired.add(t);return true}return false};     // once, at time t
// scenes: T seconds, frames from..to, Eli e, NPC n; go(dt) each frame before the update
const S={
 jab:{T:1.3,from:.25,to:.85,go(e,n,dt){if(at(.25,dt))MOVES13.play(e.a,'jab')}},
 kick:{T:1.5,from:.25,to:1.15,go(e,n,dt){if(at(.25,dt))MOVES13.play(e.a,'kick')}},
 pratfall:{T:6.6,from:.2,to:6.5,npc:['s08',0,1,PI],go(e,n,dt){if(at(.25,dt))MOVES13.play(n,'pratfall',{down:.8})}},
 elifall:{T:6.6,from:.2,to:6.5,go(e,n,dt){if(at(.25,dt))MOVES13.play(e.a,'pratfall',{down:.8})}},
 headlock:{T:3.2,from:.2,to:3,npc:['s08',.3,1.2,PI],go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'headlock',{target:n,noogie:true,secs:2.4})}},
 wedgie:{T:3,from:.2,to:2.9,npc:['s05',0,.8,0],go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'wedgie',{target:n})}},
 pushInto:{T:6,from:.1,to:5.9,npc:['s08',0,1,PI],go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'pushInto',{target:n,down:.6,dist:.9})}},
 grapple:{T:2.6,from:.2,to:2.5,npc:['s14',0,.8,PI],go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'grapple',{target:n})}},
 shove:{T:1.3,from:.1,to:1.2,go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'shove')}},
 throw:{T:1.4,from:.15,to:1.3,go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'throw')}},
 plant:{T:3,from:.1,to:2.9,go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'plant')}},
 pickpocket:{T:2.6,from:.2,to:2.5,npc:['s09',.45,.35,0],go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'pickpocket',{target:n,side:'R'})}},
 peek:{T:2,from:.1,to:1.9,go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'peek',{side:'L'})}},
 vault:{T:1.6,from:.1,to:1.5,go(e,n,dt){if(at(.2,dt))MOVES13.play(e.a,'vault',{player:e,height:.7})}},
 write:{T:2.5,from:.8,to:2.4,go(e,n,dt){if(at(.1,dt)){MOVES13.play(e.a,'sitDesk');MOVES13.play(e.a,'write',{keep:1})}}},
 bench:{T:2.4,from:.5,to:2.3,go(e,n,dt){if(at(.1,dt))MOVES13.play(e.a,'bench')}},
 paint:{T:2.6,from:.5,to:2.5,go(e,n,dt){if(at(.1,dt))MOVES13.play(e.a,'paint')}},
 carry:{T:3,from:1,to:2.9,go(e,n,dt){if(at(.1,dt))MOVES13.play(e.a,'carry');if(T>1)e.y+=1.2*dt}},
 gestures:{T:6.4,from:.2,to:6.3,go(e,n,dt){for(const [t,k] of [[.2,'shrug'],[1.5,'nod'],[2.5,'point'],[4.2,'crossArms'],[5.4,'phoneOpen']])if(at(t,dt))MOVES13.play(e.a,k,{at:[2,3,1.4]})}},
 npcgest:{T:5,from:.2,to:4.9,npc:['s08',0,1.2,PI],go(e,n,dt){for(const [t,k] of [[.2,'shrug'],[1.4,'crossArms'],[2.8,'scoff'],[3.6,'point']])if(at(t,dt))MOVES13.play(n,k,{at:[0,0,1.6]})}},
 npcfight:{T:4.4,from:.2,to:4.3,npc:['s08',0,1.1,PI],go(e,n,dt){for(const [t,k] of [[.2,'guard'],[1.0,'jab'],[1.6,'cross'],[2.3,'hitHead'],[3,'kick']])if(at(t,dt))MOVES13.play(n,k)}},
 walkfront:{T:3.2,from:1.6,to:3.1,go(e,n,dt){const sp=T<.5?0:T<1.2?1.35*(T-.5)/.7:1.35;e.y+=sp*dt}},
 talking:{T:7,from:.3,to:6.9,npc:['s08',.35,1.2,PI],go(e,n,dt){globalThis.People={AS:{tripp:'s08'}};MOVES13.player=e;MOVES13.eli=e.a;e.a.look([n.x,n.y,1.58*(n.tall||1)],.9);e.a.quiet=true;
   if(at(.4)&&!process.env.NOTALK)MOVES13.talk.line('TRIPP',{text:'You really think you can walk in here and sit wherever you like, new kid?'});if(at(4.2)&&!process.env.NOTALK)MOVES13.talk.line('ELI',{text:'No. I just want Room 207.'})}},
 talk:{T:7,from:.5,to:6.9,npc:['s08',1.3,1.1,-2.2],go(e,n,dt){if(!process.env.NOLOOK&&T>.6)e.a.look([n.x,n.y,1.58*(n.tall||1)],.9);e.a.quiet=true}},
 idle:{T:12,from:.5,to:11.9,go(){}},
 notice:{T:5,from:.4,to:4.9,npc:['s08',1.1,0,0],go(e,n,dt){MOVES13.player=process.env.NONOTICE?null:e;e.h=PI;e.y=3.6-1.25*T}},
 snap180:{T:2.1,from:.95,to:2,go(e,n,dt){e.h=T<1?0:PI}},
 snap90:{T:2,from:.95,to:1.9,go(e,n,dt){e.h=T<1?0:PI/2}},
 npcsnap:{T:2.1,from:.95,to:2,npc:['s08',1.3,.4,0],solo:1,go(e,n,dt){if(at(1))n.h=PI*.9}},
 turn:{T:2.2,from:.95,to:2.2,go(e,n,dt){e.h=T<1?0:T<1.6?PI*(T-1)/.6:PI}},
 stop:{T:3.7,from:2.4,to:3.7,go(e,n,dt){const sp=T<1?0:T<1.4?1.35*(T-1)/.4:T<2.6?1.35:T<2.9?1.35*(2.9-T)/.3:0;e.y+=sp*dt}},
};
// any move on its own: m:<move>[:secs] on Eli, c:<move>[:secs] on a schoolboy (s08) standing facing the camera's right
for(const k of process.argv.slice(2,3))if(/^[mc]:/.test(k)){const [w,mv,sec]=k.split(':'),L=+(sec||2.6);S[k]={T:L,from:.12,to:L-.08,npc:w==='c'?['s08',0,0,0]:null,solo:w==='c',go(e,n,dt){if(at(.2))MOVES13.play(w==='c'?n:e.a,mv,{at:[1.4,2.4,1.1],secs:L-1.1,down:.5,player:e,height:.7})}}}
const [name,out,nf]=process.argv.slice(2),sc=S[name],n=+(nf||12),e=mkEli(0,0,0),N=sc.npc?mkNPC(...sc.npc):null;global.player=process.env.NONOTICE?null:e;if(process.env.NONOTICE)MOVES13.CFG.notice=false;
const frames=[],want=Array.from({length:n},(_,i)=>sc.from+(sc.to-sc.from)*i/(n-1));let wi=0;const dt=1/60;
const eM=new Float32Array(sk.follow.length*12);
while(T<sc.T){T+=dt;sc.go(e,N,dt);e.a.update(dt,e.x,e.y,e.z,e.h);if(process.env.DBG2&&N)console.log(T.toFixed(2),Math.hypot(e.x-N.x,e.y-N.y).toFixed(2),!!N._mv,MOVES13.player===e,N.heed,N.still,N.talk,JSON.stringify(N.w));if(process.env.DBG)console.log(T.toFixed(3),N&&[N.x.toFixed(2),N.y.toFixed(2),N.h.toFixed(2)].join(","),e.a.lay.map(l=>l.name+":"+l.w.toFixed(2)).join(" "),N&&JSON.stringify((N.lay||[]).map(l=>[l.clip,+l.t.toFixed(2),+l.w.toFixed(2)])),N&&N._mv&&N._mv.runs&&N._mv.runs.map(m=>m.name+m.t.toFixed(2)).join(","));if(N){const px=N.x,py=N.y;NPC.step(N,dt);NPC.pose(N)}
 if(wi<n&&T>=want[wi]){wi++;e.a.matrices(eM);frames.push({e:[e.x,e.y,e.z,e.h,...eM],n:N?[N.x,N.y,N.z||0,N.h,...CROWD.s.pose]:null})}}
const nb=N?sj.bones:0,buf=new Float32Array(frames.length*(4+eM.length+(N?4+nb*12:0)));let o=0;for(const f of frames){buf.set(f.e,o);o+=f.e.length;if(f.n){buf.set(f.n,o);o+=f.n.length}}
fs.writeFileSync(out,Buffer.from(buf.buffer));console.log(JSON.stringify({frames:frames.length,eb:sk.follow.length,nb,look:sc.npc?(process.env.NPCLOOK||sc.npc[0]):null,label:name}));
