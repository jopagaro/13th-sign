// motion-eli: player-routes/roam.mjs plus what Motion draws: both shoes (world, from the actor), whether each is planted, the actor's share, the
// camera distance. One page at a time through docs/polish/tools/slot.sh.
//   node roam2.mjs PAGE#hash NAME scenario.json [inject.js|-] [shoot] [front]
// shoot: steps of 1/30 s and a JPEG per frame (docs/motion/shots/eli-motion/roam/NAME/); front: the camera 3.2 m in front of him, looking at him
import {start} from '../player/lib.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,name,file,inject,shoot,front]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const OUT=path.join(ROOT,'docs/motion/shots/eli-motion/roam');mkdirSync(path.join(OUT,name),{recursive:true});
const B=await start(page,{extraWait:S.wait??6000});B.dir=path.join(OUT,name);const rows=[];
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const dtOf=(t)=>{const m=S.dt||'mix';if(m==='60')return 1000/60;if(m==='144')return 1000/144;if(m==='30')return 1000/30;
 if(t%20>8&&t%20<11)return 1000/144;if(t%20>14&&t%20<16)return 1000/30;if(rnd()<.007)return 45+25*rnd();return 1000/60+(rnd()-.5)*4};
const who=S.who||'(W.eli||W.P.ELI)';
try{
 if(inject&&inject!=='-')console.log('inject',await B.e(readFileSync(inject,'utf8')+';1'));
 if(S.setup)console.log('setup',JSON.stringify(await B.e(S.setup)));
 // the actor starts afresh here (else it carries whatever the page's real-time frames before the roam left it: its idle clock, a half step)
 console.log('fresh',await B.e(`(()=>{if(typeof EMO!=='undefined'&&EMO.st){EMO.st.A=null;EMO.st.t=null}return typeof EMO!=='undefined'&&EMO.on})()`));
 // side: a camera standing still where it starts, 8 m off his right side and 1.6 m up, turning only to keep him in the middle (a turn seen as it is, not through
 // a camera that swings with him)
 if(front==='side')console.log('side',await B.e(`(()=>{const e=${who},o=posOf(e),q=posOf({s:e.s-Math.sin(e.a)*8,x:e.x+Math.cos(e.a)*8,lift:0}),P=[q[0],q[1],o[2]+1.6];window.__front=1;
   walkCam=function(){const e=${who},o=posOf(e);return {pos:P,look:[o[0],o[1],o[2]+.9],f:40}};return P})()`));
 else if(front)console.log('front',await B.e(`(()=>{const w0=walkCam;window.__front=1;walkCam=function(){const c=w0.apply(this,arguments),e=${who},o=posOf(e),f=[Math.sin(e.a),Math.cos(e.a)];
   // in front of him by the road's own frame: s ahead is cos(a), x is sin(a); posOf gives the world, so take his world forward from two points
   const q=posOf({s:e.s+Math.cos(e.a)*3.2,x:e.x+Math.sin(e.a)*3.2,lift:0}),z=o[2];return {pos:[q[0],q[1],z+1.25],look:[o[0],o[1],z+.95],f:40}};return 1})()`));
 const end=S.keys[S.keys.length-1][0];let t=0,k=0,fi=0;
 while(t<end){while(k+1<S.keys.length&&S.keys[k+1][0]<=t)k++;const act=S.keys[k][1]||{};const ms=shoot?1000/30:dtOf(t);
  const r=await B.e(`(()=>{for(const k of ['gas','brake','left','right','boost'])action[k]=0;Object.assign(action,${JSON.stringify(act)});${S.each||''};
   const t0=W.t;__adv(1,${ms});const e=${who};const mv=[];for(const k in e.w)if(e.w[k]>.005)mv.push([k,e.ph[k]||0,e.w[k]]);const c=W.lastCam||{};
   const A=typeof EMO!=='undefined'&&EMO.on&&EMO.actor?EMO.actor():null,J=n=>{if(!A||A.x==null)return null;const j=A.joint(n);return j.p.map(v=>+v.toFixed(4))};
   return {m:e.model,o:[e.x,e.s,e.z0||0],y:e.a,mv,v:e.v,vs:e.vs||0,s:e.s,x:e.x,dt:W.t-t0,ms:${ms},go:e.go?1:0,auto:e.auto?1:0,busy:W.busy?1:0,talk:W.talking?1:0,
    om:e.om||0,cam:c.pos?c.pos.map(v=>+v.toFixed(3)):null,camD:W.camD,camA:W.camA,ph:W.ph,key:${JSON.stringify(Object.keys(act).join('+'))},
    emo:A?1:0,share:A?EMO.st.share:0,fl:J('ball_l'),fr:J('ball_r'),hl:J('foot_l'),hr:J('foot_r'),pel:J('pelvis'),hd:J('Head'),on:A&&A.F?A.F.map(f=>f.on?1:0):null,at:A&&A.F?A.F.map(f=>f.at&&f.k>=0?[...f.at[f.k].map(v=>+v.toFixed(4)),f.k]:null):null,
    gait:A?{mv:+A.mv.toFixed(3),v:+A.v.toFixed(3),ph:+A.ph.toFixed(3),base:A.base}:null}})()`);
  rows.push(r);if(shoot){await B.frame(String(fi).padStart(4,'0'));fi++}
  t+=ms/1000}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{
 writeFileSync(path.join(OUT,name+'.log'),rows.map((r,i)=>'f'+i+' '+JSON.stringify(r)).join('\n')+'\n');await B.close()}
