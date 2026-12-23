// motion-player (player-engines): Eli on a night Motion page (altair, siberia, beaumont, elysium, observatory...), driven through the page's own sim, stepped by hand at 1/30 s.
//   bash docs/polish/tools/slot.sh node docs/motion/tools/player-engines/run.mjs <page#hash> <phase before|after> <tag> [stairs]
// Records every frame (heading, speed, feet) to shots/player-engines/<phase>/<tag>/rec.json and shoots frames for contact sheets.
// Segments (directions relative to his start heading): idle, reversal from standing (3/4 view), walk + reversal (side), stop, walk toward the camera (front),
// run + reversal; with 'stairs': a flight is found near him with floorZ and he walks up, turns, walks down, then runs up (back/side views).
import {open,sleep,ROOT} from '../../../polish/tools/clipping/cdp.mjs';import {mkdirSync,writeFileSync} from 'node:fs';import path from 'node:path';
const [page,phase,tag,mode]=process.argv.slice(2);const OUT=path.join(ROOT,'docs/motion/shots/player-engines',phase,tag);mkdirSync(OUT,{recursive:true});
const B=await open(page,{timeout:150000,extraWait:7000,w:960,h:540});const rec=[];
const frame=async n=>{const r=await B.c('Page.captureScreenshot',{format:'jpeg',quality:78});writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(r.data,'base64'))};
try{
 await B.e(`(()=>{window.__q=[];window.__T=performance.now();window.requestAnimationFrame=cb=>{__q.push(cb);return 1};
  window.__adv=(n,ms=1000/30)=>{for(let i=0;i<n;i++){__T+=ms;const q=__q;__q=[];for(const cb of q)cb(__T)}return __q.length};
  for(const el of document.querySelectorAll('body *')){if(el.tagName==='CANVAS'||el.querySelector('canvas'))continue;el.style.visibility='hidden'}return 1})()`);
 await sleep(500);
 console.log('setup',JSON.stringify(await B.e(`(()=>{try{__adv(30);if(typeof state!=='undefined')state='play';try{window.Sign13&&Sign13.dialogue&&Sign13.dialogue.close&&Sign13.dialogue.close()}catch(e){}
  const p=player;window.__h0=p.h;window.__p0=[p.x,p.y,p.z];return [p.x,p.y,p.z,p.h,typeof STEER!=='undefined']}catch(e){return 'ERR '+e.message}})()`)));
 await B.e(`window.__cam=(mode,d=3.4,ez=1.1)=>{const p=player,h0=__h0;if(mode==='game'){free=null;return}const o={side:[Math.cos(h0),-Math.sin(h0)],front:[Math.sin(h0),Math.cos(h0)],back:[-Math.sin(h0),-Math.cos(h0)],q34:[Math.sin(h0)*.7+Math.cos(h0)*.7,Math.cos(h0)*.7-Math.sin(h0)*.7]}[mode];
   free={eye:[p.x+o[0]*d,p.y+o[1]*d,(p.z||0)+ez],at:[p.x,p.y,(p.z||0)+.85],fov:.85}};
  window.__rec=()=>{const p=player,A=p.actor||(typeof ELI!=='undefined'&&ELI.actor),j=n=>A.joint(n).p.map(v=>+v.toFixed(4));const r={x:+p.x.toFixed(4),y:+p.y.toFixed(4),z:+(p.z||0).toFixed(4),h:+p.h.toFixed(4),v:+(p.v||0).toFixed(3),mv:+A.mv.toFixed(3),base:A.base};
   for(const n of ['ball_l','ball_r','foot_l','foot_r','pelvis']){r[n]=j(n)}r.gl=floorZ(r.ball_l[0],r.ball_l[1]);r.gr=floorZ(r.ball_r[0],r.ball_r[1]);r.fy=A.F.map(f=>+f.y.toFixed(3));r.on=A.F.map(f=>f.on?1:0);return r};
  window.__go=(rel,run)=>{const p=player,a=__h0+rel;window.__dir=a;sim=typeof camYaw==='undefined'?{to:[p.x+Math.sin(a)*60,p.y+Math.cos(a)*60],f:1,r:0,run:run?1:0}:{f:1,r:0,run:run?1:0}};
  // a held stick, as a player has it (sim.to would be a scripted walk, which STEER leaves on the story's path): the stick is turned against the camera every frame so it points one way in the world
  window.__stick=()=>{if(sim&&!sim.to&&window.__dir!=null&&typeof camYaw!=='undefined'){const d=__dir-camYaw;sim.f=Math.cos(d);sim.r=Math.sin(d)}return 1};1`);
 let segs=[{name:'idle',n:8,js:'sim=null',cam:'q34'},
  {name:'rev0',n:44,js:'__go(Math.PI)',cam:'q34',shoot:2},{name:'settle',n:14,js:'sim=null',cam:'q34'},
  {name:'walk',n:30,js:'__go(0)',cam:'side'},{name:'wrev',n:40,js:'__go(Math.PI)',cam:'side',shoot:2},{name:'stop',n:24,js:'sim=null',cam:'side',shoot:3},
  {name:'front',n:36,js:'__go(Math.PI)',cam:'front',d:4.2,shoot:3},{name:'stop2',n:16,js:'sim=null',cam:'front'},
  {name:'run',n:24,js:'__go(0,1)',cam:'side'},{name:'rrev',n:40,js:'__go(Math.PI,1)',cam:'side',shoot:2},{name:'end',n:20,js:'sim=null',cam:'side'}];
 if(mode!=='stairs'&&mode!=='here'){
  // a clear patch of level floor near him (walkable 3.2 m all round, no furniture or people within 3.5 m): the test only, nothing in the game is moved
  const c=await B.e(`(()=>{const p=player,box=(x,y)=>typeof BOXES!=='undefined'&&BOXES.some(([a,b,c,d])=>x>a-.4&&x<c+.4&&y>b-.4&&y<d+.4),ppl=(x,y)=>typeof npcs!=='undefined'&&npcs.some(n=>!n.off&&Math.hypot(n.x-x,n.y-y)<3.5);
   for(let r=0;r<40;r+=.5)for(let k=0;k<32;k++){const x=p.x+r*Math.cos(k*Math.PI/16),y=p.y+r*Math.sin(k*Math.PI/16),z=floorZ(x,y);let ok=!ppl(x,y);
    for(let rr=0;ok&&rr<=3.2;rr+=.4)for(let a=0;ok&&a<16;a++){const u=x+rr*Math.cos(a*Math.PI/8),v=y+rr*Math.sin(a*Math.PI/8);if(!inA(u,v)||box(u,v)||Math.abs(floorZ(u,v)-z)>.02)ok=false}
    if(ok){p.x=x;p.y=y;p.z=z;p.vx=p.vy=0;window.__p0=[x,y,z];return [r,x,y,z]}}return null})()`);
  console.log('clear spot',JSON.stringify(c))}
 if(mode==='stairs'){
  // a flight near him: a floor point from which, along some heading, the floor rises by riser after riser
  const f=await B.e(`(()=>{const p=player,best=[];for(let r=0;r<30;r+=.25)for(let k=0;k<64;k++){const x=p.x+r*Math.cos(k*Math.PI/32),y=p.y+r*Math.sin(k*Math.PI/32),z=floorZ(x,y);
    for(let a=0;a<16;a++){const h=a*Math.PI/8,s=Math.sin(h),c=Math.cos(h);let n=0,last=z,ok=true;for(let q=.06;q<1.6;q+=.06){const g=floorZ(x+s*q,y+c*q);if(g-last>.06){n++;last=g}else if(g<last-.03){ok=false;break}}
     if(ok&&n>=4&&Math.abs(floorZ(x-s*.8,y-c*.8)-z)<.03){best.push([r,x,y,z,h]);break}}if(best.length)break}return best[0]||null})()`);
  if(process.env.AT){const a=JSON.parse(process.env.AT);f.splice(0,f.length,...a)}   // AT='[r,x,y,z,h]': the same flight as an earlier film
  console.log('stairs at',JSON.stringify(f));
  if(f){const [,x,y,z,h]=f;await B.e(`(()=>{const p=player;p.x=${x}-Math.sin(${h})*1.2;p.y=${y}-Math.cos(${h})*1.2;p.z=floorZ(p.x,p.y);p.h=${h};p.vx=p.vy=0;window.__h0=${h};if(typeof STEER!=='undefined')STEER.reset(p);return 1})()`);
   segs=[{name:'place',n:10,js:'sim=null',cam:'side'},{name:'up',n:120,js:'__go(0)',cam:'side',d:3.6,ez:1.6,shoot:3},{name:'top',n:16,js:'sim=null',cam:'side'},
    {name:'down',n:110,js:'__go(Math.PI)',cam:'side',d:3.6,ez:1.6,shoot:3},{name:'bottom',n:16,js:'sim=null',cam:'side'},{name:'runup',n:80,js:'__go(0,1)',cam:'side',d:3.6,ez:1.6,shoot:3},{name:'end',n:12,js:'sim=null',cam:'side'}]}}
 let fi=0;
 for(const g of segs){await B.e(g.js);
  for(let i=0;i<g.n;i++){await B.e(`__cam(${JSON.stringify(g.cam)},${g.d||3.4},${g.ez||1.1})`);await B.e('__stick();__adv(1)');const r=await B.e('__rec()');r.seg=g.name;r.i=i;rec.push(r);
   if(g.shoot&&i%g.shoot===0){await frame(String(fi).padStart(3,'0')+'-'+g.name+'-'+String(i).padStart(2,'0'));fi++}}}
 console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-6))}finally{writeFileSync(path.join(OUT,'rec.json'),JSON.stringify(rec));await B.close()}
