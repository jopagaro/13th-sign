// motion-cars (carmotion-2): Marina's pull-out on a night Motion page (elysium | observatory), stepped by hand at 1/30 s from a fixed camera.
//   bash docs/polish/tools/slot.sh node docs/motion/tools/carmotion2/night.mjs <elysium|observatory> <before|after>
// Records every frame (x, y, h, v, body pitch/roll) to shots/carmotion-2/<phase>/<page>-out/rec.json and a frame every 6th step.
import {open,sleep,ROOT} from '../../../polish/tools/clipping/cdp.mjs';import {mkdirSync,writeFileSync} from 'node:fs';import path from 'node:path';
const [pg,phase]=process.argv.slice(2);const OUT=path.join(ROOT,'docs/motion/shots/carmotion-2',phase,pg+'-out');mkdirSync(OUT,{recursive:true});
const BH='../../../../../private/tmp/claude-501/s/562095880547/scratchpad/bh/';
const file=(phase==='before'?BH:'')+(pg==='elysium'?'elysium/The-13th-Sign-Elysium.html':'observatory/The-13th-Sign-Observatory.html');
const B=await open(file,{timeout:150000,extraWait:6000,w:960,h:540});
const frame=async n=>{const r=await B.c('Page.captureScreenshot',{format:'jpeg',quality:80});writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(r.data,'base64'))};
try{
 await B.e(`(()=>{window.__q=[];window.__T=performance.now();window.requestAnimationFrame=cb=>{__q.push(cb);return 1};
  window.__adv=(n,ms=1000/30)=>{for(let i=0;i<n;i++){__T+=ms;const q=__q;__q=[];for(const cb of q)cb(__T)}return __q.length};
  for(const el of document.querySelectorAll('body *')){if(el.tagName==='CANVAS'||el.querySelector('canvas'))continue;el.style.visibility='hidden'}return 1})()`);
 await sleep(500);
 const ely=pg==='elysium';
 console.log('setup',JSON.stringify(await B.e(`(()=>{try{__adv(30);if(typeof state!=='undefined')state='play';const c=CARS.by.marina;c.tail=1;
  ${ely?"DRIVE={t:0,x0:c.x,y0:c.y};free={eye:[c.x-4,c.y-9.5,3.4],at:[c.x-13,c.y-.5,.4],fov:.95}":"OUT_={t:0,x0:c.x,y0:c.y};free={eye:[c.x+3,c.y+6,5.5],at:[c.x+6,c.y-10,-.6],fov:1.0}"};
  return [c.x,c.y,c.h]}catch(e){return 'ERR '+e.message}})()`)));
 const rec=[];
 for(let i=0;i<240;i++){await B.e('__adv(1)');
  rec.push(await B.e(`(()=>{const c=CARS.by.marina,b=c.body;return {x:+c.x.toFixed(4),y:+c.y.toFixed(4),h:+c.h.toFixed(5),v:+(c.v||0).toFixed(3),bp:b?+Math.atan2(b[6],b[5]).toFixed(5):0,br:b?+Math.atan2(-b[2],b[0]).toFixed(5):0}})()`));
  if(i%6===0)await frame('f'+String(i/6|0).padStart(2,'0'))}
 writeFileSync(path.join(OUT,'rec.json'),JSON.stringify(rec));console.log('frames',rec.length,JSON.stringify(rec[rec.length-1]));
}finally{await B.close()}
