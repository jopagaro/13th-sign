// Tests for moves13.js (characters): every move on Eli (motion.js) and on a schoolboy (the crowd engine through people/npcstep.js), headless.
//   node systems/moves13.test.mjs
// Each move must start, keep every bone finite, end (or stop when asked), resolve m.done, and leave the body where it found it.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',require=createRequire(import.meta.url);let T=0;
const Motion=require(R+'opening/people/motion/motion.js'),M13=require(R+'systems/moves13.js');M13.clock=()=>T;globalThis.MOVES13=M13;
const rd=f=>fs.readFileSync(R+f),js=f=>JSON.parse(rd(f)),ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const LIB=Motion.load(js('opening/people/motion/motion.json'),ab(rd('opening/people/motion/motion.bin'))),BODY=Motion.body(js('opening/people/motion/skeleton.json'));
const sj=js('opening/people/cast/s.json');globalThis.SC=1.088;globalThis.CROWD={s:{key:'s',info:sj,ANIM:new Float32Array(ab(rd('opening/people/cast/s.anim'))),FS:sj.bones*12,pose:new Float32Array(sj.bones*12),cx:1.25,oz:.238}};
globalThis.chars=[];globalThis.BOXES=[];vm.runInThisContext(rd('people/npcstep.js').toString()+';globalThis.NPC=NPC;');
const eli=()=>Motion.actor(LIB,BODY,{seed:3,tall:1,ground:()=>0,life:false}),boy=(x=0,y=.9,h=Math.PI)=>{const L=sj.looks.s08;const c={model:'s',outfit:L.outfit,face:L.face,hairdo:L.hairdo,tall:L.tall,x,y,z:0,h,v:0,clip:'idle',idle:0,w:[1,0,0],ph:0};chars.push(c);return c};
const mat=new Float32Array(BODY.follow?BODY.follow.length*12:38*12),dt=1/60;
const run=(a,c,secs,f)=>{for(let i=0;i<secs/dt;i++){T+=dt;f&&f(T);if(a)a.update(dt,0,0,0,0);if(c){NPC.step(c,dt);NPC.pose(c)}}};
const eliPose=a=>{a.matrices(mat);return Float32Array.from(mat)},boyPose=()=>Float32Array.from(CROWD.s.pose),dif=(p,q)=>p.reduce((m,v,i)=>Math.max(m,Math.abs(v-q[i])),0);
let pass=0,fail=0;const test=async(n,f)=>{try{await f();pass++;console.log('ok  ',n)}catch(e){fail++;console.log('FAIL',n,'\n   ',e.message)}};
const PAIR={headlock:1,grapple:1,wedgie:1,pushInto:1,pickpocket:1,sneakTake:0};
await test('the list: 45 moves, each known to has()',()=>{const L=M13.list();assert.ok(L.length>=45);const a=eli();for(const n of L)assert.equal(typeof M13.has(a,n),'boolean');assert.ok(M13.has(a,'jab')&&M13.has(a,'pratfall')&&M13.has(a,'noogie'))});
// "back where it found it": the same as a second Eli who did nothing all along (his idle goes on underneath)
for(const n of M13.list())await test('Eli: '+n,async()=>{const a=eli(),b=eli();T=0;const both=(c,s)=>{run(a,c,s);T-=s;run(b,null,s)};both(null,1);const c=PAIR[n]?boy(.3,.8):null;
  const m=M13.play(a,n,{target:c,secs:2.5,at:[1,2,1.4],down:.4});assert.ok(m,'no run');let done=false;m.done.then(()=>done=true);both(c,9);await null;
  if(m.running)m.stop();both(c,3);await null;assert.ok(done||!m.running,'never ended');const p=eliPose(a),p0=eliPose(b);assert.ok(p.every(Number.isFinite),'NaN');
  const up=dif(p.slice(0,34*12),p0.slice(0,34*12)),leg=dif(p,p0);assert.ok(up<.03,'upper body not back: '+up.toFixed(3));assert.ok(leg<.2,'legs not back: '+leg.toFixed(3));assert.ok(!M13.busy(a),'still busy');chars.length=0});
for(const n of ['jab','kick','shrug','crossArms','pratfall','hitHead','sitDesk','write','peek','point','pickup','headlocked','wedgied'])// the crowd's own idle has chance in it, so here: the move's layers are gone, the hands open, nothing finite turned to NaN, and the pose moved while it ran
await test('schoolboy: '+n,async()=>{T=0;const c=boy(0,0,0);run(null,c,1);const p0=boyPose();let most=0;
  const m=M13.play(c,n,{secs:2.5,at:[1,2,1.4],down:.4});assert.ok(m);run(null,c,9,()=>{most=Math.max(most,dif(CROWD.s.pose,p0))});if(m.running)m.stop();run(null,c,3);const p=boyPose();
  assert.ok(p.every(Number.isFinite),'NaN');assert.ok(most>.05,'nothing moved');assert.ok(!(c.lay||[]).length,'layers left: '+(c.lay||[]).map(l=>l.clip));assert.ok(!c._mv.runs.length,'runs left');assert.ok(!c.grip||!c.grip.L&&!c.grip.R,'hand still shut');assert.ok(!c._lift,'still lifted');chars.length=0});
await test('talking: the speaker talks with the hands, listeners heed and the line ends it',()=>{T=0;chars.length=0;const a=eli(),sp=boy(0,1,Math.PI),ls=boy(1,1.2,-2);globalThis.People={AS:{tripp:'s08'}};M13.player={x:0,y:0,z:0,h:0};M13.eli=a;
  run(a,null,.3);M13.talk.line('TRIPP',{text:'You really think you can just walk in here and sit wherever you like, new kid?'});assert.ok(sp.talk===true,'speaker not talking');assert.ok(M13.busy(sp),'no hands');assert.equal(ls.heed,sp,'listener not heeding');
  run(a,null,8,()=>{NPC.step(sp,dt);NPC.pose(sp);NPC.step(ls,dt);NPC.pose(ls)});assert.ok(!sp._mvTalk&&!ls._mvHeed,'not cleared');assert.ok(sp.talk!==true);M13.player=null;M13.eli=null;chars.length=0});
await test('stop(who) ends everything at once',()=>{const a=eli();T=0;run(a,null,.5);M13.play(a,'crossArms');M13.play(a,'nod');run(a,null,.3);assert.ok(M13.busy(a));M13.stop(a);run(a,null,1);assert.ok(!M13.busy(a))});
await test('an unknown move throws',()=>{assert.throws(()=>M13.play(eli(),'backflip'))});
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
