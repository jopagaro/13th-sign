// motion-eli: the school's Eli (the Opening, Motion via People.actor) driven by the same keys as a road film (film-<page>.json), through the scene's own
// input (scene.sim = {f, r, run}: forward/back and right/left against the camera, as the road pages' keys are), stepped at 1/30 s, a JPEG per frame.
//   node school.mjs 'opening/The-13th-Sign-Opening.html#alone&m=friday&s=courtyard' NAME film-leo.json [noshoot]
import {start} from '../player/lib.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,name,file,noshoot,side]=process.argv.slice(2);   // side: a camera standing still 8 m off his right at the start, turning to keep him in the middle
const S=JSON.parse(readFileSync(path.join(HERE,file),'utf8'));
const OUT=path.join(ROOT,'docs/motion/shots/eli-motion/roam');mkdirSync(path.join(OUT,name),{recursive:true});
const B=await start(page,{extraWait:8000});B.dir=path.join(OUT,name);const rows=[];
try{
 console.log('setup',JSON.stringify(await B.e(`(()=>{try{Sign13.phone&&Sign13.phone.close&&Sign13.phone.close()}catch(e){}const s=active.scene;s.state='play';if(People.actor)People.actor.x=null;return [active.key||'',s.state,!!People.actor]})()`)));
 await B.e('__adv(20)');
 if(side)console.log('side',await B.e(`(()=>{const s=active.scene,p=s.player,h=p.h;window.__eye=[p.x+Math.cos(h)*8,p.y-Math.sin(h)*8,(p.z||0)+1.6];return __eye})()`));
 const end=S.keys[S.keys.length-1][0];let t=0,k=0,fi=0;
 while(t<end){while(k+1<S.keys.length&&S.keys[k+1][0]<=t)k++;const a=S.keys[k][1]||{};
  const sim={f:(a.gas||0)-(a.brake||0),r:(a.right||0)-(a.left||0),run:a.boost?1:0};
  const r=await B.e(`(()=>{const s=active.scene;try{if(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)Sign13.dialogue.close&&Sign13.dialogue.close()}catch(e){}s.sim=${JSON.stringify(sim)};if(window.__eye){const p=s.player;s.free={eye:__eye,at:[p.x,p.y,(p.z||0)+.9],fov:.85}}__adv(1);const p=s.player,A=People.actor,J=n=>A.joint(n).p.map(v=>+v.toFixed(4));
   return {s:p.y,x:p.x,y:p.h,v:p.v,dt:1/30,ms:1000/30,mv:[],vs:p.v,cam:null,go:0,busy:0,emo:1,share:1,fl:J('ball_l'),fr:J('ball_r'),pel:J('pelvis'),hd:J('Head'),on:A.F.map(f=>f.on?1:0),
    at:A.F.map(f=>f.at&&f.k>=0?[...f.at[f.k].map(v=>+v.toFixed(4)),f.k]:null),key:${JSON.stringify(Object.keys(a).join('+'))},gait:{mv:+A.mv.toFixed(3),v:+A.v.toFixed(3),base:A.base}}})()`);
  rows.push(r);if(noshoot!=='noshoot'){await B.frame(String(fi).padStart(4,'0'));fi++}
  t+=1/30}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{
 writeFileSync(path.join(OUT,name+'.log'),rows.map((r,i)=>'f'+i+' '+JSON.stringify(r)).join('\n')+'\n');await B.close()}
