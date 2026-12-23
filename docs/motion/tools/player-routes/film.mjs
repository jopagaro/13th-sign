// motion-player routes: Eli on foot on a route page, driven through `action`, stepped 1/30 s by hand, filmed and logged.
//   bash docs/polish/tools/slot.sh node docs/motion/tools/player-routes/film.mjs PAGE#hash before|after NAME scenario.json [inject.js]
// scenario: {wait, setup (js), segs:[{name, n, act:{gas,brake,left,right,boost}, cam (js, radians added to __a0; null: the page's own), shoot (every k), js}]}
// Writes docs/motion/shots/player-routes/<before|after>/<NAME>/*.jpg and <NAME>.log (rows for ../npc-routes/phases.py: f<k> {m,o,y,mv,v})
import {start} from '../player/lib.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,when,name,file,inject]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const OUT=path.join(ROOT,'docs/motion/shots/player-routes',when,name);mkdirSync(OUT,{recursive:true});
const B=await start(page,{extraWait:S.wait??6000});B.dir=OUT;const rows=[];
const who=S.who||'(W.eli||W.P.ELI)';
try{
 if(inject)console.log('inject',await B.e(readFileSync(inject,'utf8')+';1'));
 if(S.setup)console.log('setup',JSON.stringify(await B.e(S.setup)));
 await B.e(`window.__a0=${who}.a;1`);let fi=0;
 for(const g of S.segs){
  if(g.js)console.log(g.name,JSON.stringify(await B.e(g.js)));
  for(let i=0;i<g.n;i++){
   await B.e(`(()=>{for(const k of ['gas','brake','left','right','boost'])action[k]=0;Object.assign(action,${JSON.stringify(g.act||{})});${S.each||''};${g.cam===null?'':'W.camA=__a0+('+(g.cam??'Math.PI/2')+')'}})()`);
   await B.e('__adv(1)');
   const r=await B.e(`(()=>{const e=${who};const mv=[];for(const k in e.w)if(e.w[k]>.01)mv.push([k,e.ph[k]||0,e.w[k]]);return {m:e.model,o:[e.x,e.s,0],y:e.a,mv,v:e.v,a:e.a,s:e.s,x:e.x,seg:'${g.name}',W:+(e.w.walk||0).toFixed(2),R:+(e.w.run||0).toFixed(2),z:e.z0==null?null:+e.z0.toFixed(3)}})()`);
   rows.push(r);if(g.shoot&&i%g.shoot===0){await B.frame(String(fi).padStart(3,'0')+'-'+g.name+'-'+String(i).padStart(2,'0'));fi++}
  }
 }
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{
 // frames go to OUT (B.frame writes into B.dir)
 writeFileSync(path.join(OUT,'..',name+'.log'),rows.map((r,i)=>'f'+i+' '+JSON.stringify(r)).join('\n')+'\n');await B.close()}
