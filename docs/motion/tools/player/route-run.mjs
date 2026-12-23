// node route-run.mjs <page#hash> <tag> <scenario.json> : route pages (racekit walkers). Drives `action`, holds W.camA side-on to a fixed travel direction, steps 1/30 s.
import {start} from './lib.mjs';import {readFileSync,writeFileSync} from 'node:fs';import path from 'node:path';
const [page,tag,file]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const B=await start(page,{extraWait:S.wait??6000});B.out(tag);const rec=[];
try{
 if(S.setup)console.log('setup',JSON.stringify(await B.e(S.setup)));
 await B.e(`window.__a0=W.eli.a;1`);let fi=0;
 for(const g of S.segs){
  if(g.js)console.log(g.name,JSON.stringify(await B.e(g.js)));
  for(let i=0;i<g.n;i++){
   await B.e(`(()=>{for(const k of ['gas','brake','left','right','boost'])action[k]=0;Object.assign(action,${JSON.stringify(g.act||{})});${g.cam===null?'':'W.camA=__a0+'+(g.cam??'Math.PI/2')}})()`);
   await B.e('__adv(1)');const r=await B.e(`(()=>{const e=W.eli;return {s:e.s,x:e.x,a:e.a,v:e.v,w:Object.fromEntries(Object.entries(e.w).filter(([k,v])=>v>.01).map(([k,v])=>[k,+v.toFixed(2)])),ph:{walk:+(e.ph.walk||0).toFixed(3),run:+(e.ph.run||0).toFixed(3)}}})()`);r.seg=g.name;r.i=i;rec.push(r);
   if(g.shoot&&i%g.shoot===0){await B.frame(String(fi).padStart(3,'0')+'-'+g.name+'-'+String(i).padStart(2,'0'));fi++}
  }
 }
 for(const r of rec)console.log(r.seg,r.i,'v',r.v.toFixed(2),'a',r.a.toFixed(2),'pos',r.s.toFixed(2),r.x.toFixed(2),JSON.stringify(r.w),JSON.stringify(r.ph));
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{writeFileSync(path.join(B.dir,'rec.json'),JSON.stringify(rec));await B.close()}
