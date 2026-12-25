// libra-build: stills from given cameras. node cams.mjs <page> <outdir> '<jobs: [[name, setupJS, eyeJS, lookJS, fov, hud?]]>'
import {open,sleep} from '../libra/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,out,jobsJ]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const B=await open(page,{timeout:240000,extraWait:3000});
await B.e(`(()=>{window.__c0=camera;camera=function(...a){const k=window.__cam;if(k){W.lastCam={pos:k[0],look:k[1],f:k[2]};return cam0(k[0],k[1],k[2],0,.3)}return __c0(...a)};return 1})()`);
for(const [nm,setup,eye,look,fov] of JSON.parse(jobsJ)){
 const v=await B.e(`(()=>{${setup};window.__cam=${eye}?[${eye},${look},${fov}]:null;return JSON.stringify({s:+r.s.toFixed(1),x:+r.x.toFixed(2),ph:W.ph})})()`).catch(e=>'ERR '+e.message);
 await sleep(2200);await B.shot(out+'/'+nm+'.png');console.log('shot',nm,v)}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));
await B.close();
