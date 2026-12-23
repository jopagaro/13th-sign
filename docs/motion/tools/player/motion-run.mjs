// node motion-run.mjs <page#hash> <tag> <scenario.json>   (through slot.sh). For pages where Eli is a Motion actor (Opening via People, night pages via ELI).
// scenario: {setup:js, actor:js-expr giving the Motion actor, scene:js-expr giving the scene (player, sim, free), segs:[{name,n,sim:{dir:[dx,dy]|to,run,f,r}|null,crouch,cam:'side'|'front'|'q34'|'back'|'game',shoot:every-n}]}
import {start,sleep} from './lib.mjs';import {readFileSync,writeFileSync} from 'node:fs';import path from 'node:path';
const [page,tag,file]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const B=await start(page,{extraWait:S.wait??6000});B.out(tag);const rec=[];
try{
 if(S.setup)console.log('setup',JSON.stringify(await B.e(S.setup)));
 await B.e(`window.__A=()=>(${S.actor||'People.actor'});window.__S=()=>(${S.scene||'active.scene'});
  window.__cam=(mode,h0,d=3.4)=>{const s=__S(),p=s.player;if(mode==='game'){s.free=null;return}const o={side:[Math.cos(h0),-Math.sin(h0)],front:[Math.sin(h0),Math.cos(h0)],back:[-Math.sin(h0),-Math.cos(h0)],q34:[Math.sin(h0)*.7+Math.cos(h0)*.7,Math.cos(h0)*.7-Math.sin(h0)*.7]}[mode];
   s.free={eye:[p.x+o[0]*d,p.y+o[1]*d,(p.z||0)+(window.__ez??1.05)],at:[p.x,p.y,(p.z||0)+.85],fov:.85}};
  window.__rec=()=>{const s=__S(),p=s.player,A=__A(),j=n=>A.joint(n).p,g=A.ground?(x,y)=>A.ground(x,y):()=>A.z;const r={x:p.x,y:p.y,z:p.z||0,h:p.h,v:p.v,mv:A.mv,base:A.base,busy:A.busy,ax:A.x,ay:A.y,az:A.z};
   for(const n of ['foot_l','ball_l','foot_r','ball_r','pelvis','Head']){const q=j(n);r[n]=q.map(v=>+v.toFixed(4))}r.gl=g(r.ball_l[0],r.ball_l[1]);r.gr=g(r.ball_r[0],r.ball_r[1]);return r};1`);
 let fi=0;
 for(const g of S.segs){
  const h0=await B.e(`(()=>{const s=__S(),p=s.player;${g.js||''};${g.crouch!==undefined?`p.crouch=${!!g.crouch};`:''}
   const sim=${JSON.stringify(g.sim||null)};if(sim&&sim.dir){sim.to=[p.x+sim.dir[0]*60,p.y+sim.dir[1]*60];delete sim.dir}if(sim){sim.f=sim.f??1;sim.r=sim.r??0;sim.run=sim.run??0}s.sim=sim;window.__ez=${g.ez??1.05};window.__h0=${g.h0!==undefined?g.h0:'window.__h0??p.h'};return __h0})()`);
  for(let i=0;i<g.n;i++){
   await B.e(`__cam(${JSON.stringify(g.cam||'side')},__h0,${g.d||3.4})`);
   await B.e('__adv(1)');const r=await B.e('__rec()');r.seg=g.name;r.i=i;rec.push(r);
   if(g.shoot&&i%g.shoot===0){await B.frame(String(fi).padStart(3,'0')+'-'+g.name+'-'+String(i).padStart(2,'0'));fi++}
  }
 }
 await B.e(`__S().sim=null;__S().free=null`);
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{writeFileSync(path.join(B.dir,'rec.json'),JSON.stringify(rec));await B.close()}
