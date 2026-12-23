// motion-player wave 3: Eli driven by the keys on a route page for a long free roam, frame by frame at a chosen frame pattern (60 Hz with jitter,
// 144 Hz, 30 Hz, dt spikes), logging everything about his feet, body, walker and camera each frame; optionally shooting every frame for a film.
//   bash docs/polish/tools/slot.sh node docs/motion/tools/player-routes/roam.mjs PAGE#hash NAME scenario.json [inject.js] [shoot]
// scenario: {wait, setup (js), each (js, every frame), dt: 'mix'|'60'|'144'|'30', keys:[[seconds, {gas,brake,left,right,boost}], ...] (held until the next)}
// Writes docs/motion/shots/player-routes/roam/NAME.log: rows f<k> {m,o,y,mv,v,...} for ../npc-routes/phases.py and roamcheck.py; with shoot, frames in roam/NAME/
import {start} from '../player/lib.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,name,file,inject,shoot]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const OUT=path.join(ROOT,'docs/motion/shots/player-routes/roam');mkdirSync(path.join(OUT,name),{recursive:true});
const B=await start(page,{extraWait:S.wait??6000});B.dir=path.join(OUT,name);const rows=[];
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const dtOf=(t)=>{const m=S.dt||'mix';if(m==='60')return 1000/60;if(m==='144')return 1000/144;if(m==='30')return 1000/30;
 // mix: 60 Hz with +-2 ms jitter, a 144 Hz spell and a 30 Hz spell, and a 45-70 ms spike about every 2.5 s
 if(t%20>8&&t%20<11)return 1000/144;if(t%20>14&&t%20<16)return 1000/30;if(rnd()<.007)return 45+25*rnd();return 1000/60+(rnd()-.5)*4};
const who=S.who||'(W.eli||W.P.ELI)';
try{
 if(inject)console.log('inject',await B.e(readFileSync(inject,'utf8')+';1'));
 if(S.setup)console.log('setup',JSON.stringify(await B.e(S.setup)));
 const end=S.keys[S.keys.length-1][0];let t=0,k=0,fi=0;
 while(t<end){while(k+1<S.keys.length&&S.keys[k+1][0]<=t)k++;const act=S.keys[k][1]||{};const ms=shoot?1000/30:dtOf(t);
  const r=await B.e(`(()=>{for(const k of ['gas','brake','left','right','boost'])action[k]=0;Object.assign(action,${JSON.stringify(act)});${S.each||''};
   const t0=W.t;__adv(1,${ms});const e=${who};const mv=[];for(const k in e.w)if(e.w[k]>.005)mv.push([k,e.ph[k]||0,e.w[k]]);const c=W.lastCam||{};
   return {m:e.model,o:[e.x,e.s,e.z0||0],y:e.a,mv,v:e.v,vs:e.vs||0,s:e.s,x:e.x,dt:W.t-t0,ms:${ms},go:e.go?1:0,auto:e.auto?1:0,busy:W.busy?1:0,talk:W.talking?1:0,
    st:e.stopAt==null?null:+e.stopAt.toFixed(3),pf:e.pfit||1,om:e.om||0,rw:e.runW||0,lift:e.lift||0,cam:c.pos?c.pos.map(v=>+v.toFixed(3)):null,camA:W.camA,ph:W.ph,key:${JSON.stringify(Object.keys(act).join('+'))}}})()`);
  rows.push(r);if(shoot){await B.frame(String(fi).padStart(4,'0'));fi++}
  t+=ms/1000}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{
 writeFileSync(path.join(OUT,name+'.log'),rows.map((r,i)=>'f'+i+' '+JSON.stringify(r)).join('\n')+'\n');await B.close()}
