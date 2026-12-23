// Put the player's car at (s, x) on a road page and shoot it with the race's own camera (cam 0 chase, 1 bumper, 2 high, 3 hood)
// or a free camera (eye/at as [ds, x, z] offsets from s in road coordinates). No traffic, opponents moved far away.
// Usage: bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads/shot.mjs <page.html> <hash> <prefix> '<json list>'
//   list items: {s, x, cam?, yaw?, eye?, at?, fov?, n?}  (x may be 'L'/'R' = on the left/right rail)
import {spawn} from 'node:child_process';import {writeFileSync,rmSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));const ROOT=path.resolve(HERE,'../../../../..');const OUT=process.env.OUT||path.join(ROOT,'docs/polish/shots/clipping/roads');mkdirSync(OUT,{recursive:true});
const [page,hash,prefix,listJ]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-rshot'+process.pid;mkdirSync(prof,{recursive:true});
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.error('EXC',(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text||'').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 const t0=Date.now();let ok=0;while(Date.now()-t0<120000){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(500)}
 await sleep(6000);console.log('ready',ok);
 await e(`var FREE=null;const camera0=camera;camera=function(...a){FREE?camera0(at(FREE.s+FREE.eye[0],FREE.eye[1],FREE.eye[2]),at(FREE.s+FREE.at[0],FREE.at[1],FREE.at[2]),FREE.fov||55,0,.1):camera0(...a)};
 function snap(o){const s=o.s,H=RT.halfAt?RT.halfAt(s):4.61;const x=o.x==='L'?-H:o.x==='R'?H:o.x;const S=fresh();S.s=s;S.x=x;S.yaw=o.yaw||0;S.v=o.v??30;S.time=40;S.rpm=4200;S.gear=3;S.tr=[];S.o.forEach(q=>{q.s=-1e5});S.ents=[...S.o];
  if(S.p){Object.assign(S.p,{s,x,v:S.v,lean:o.lean||0,e:o.yaw||0})}
  FREE=o.eye?Object.assign({s},o):null;try{r=S}catch(x){}
  for(let k=0;k<3;k++)paint(21+30+k*.02,S,o.cam||0,'play',true);return scene.toDataURL('image/jpeg',.88).split(',')[1]}0`);
 for(const o of JSON.parse(listJ)){
  try{const a=await e('snap('+JSON.stringify(o)+')');const nm=prefix+'-'+(o.n||('s'+o.s+'x'+o.x+(o.cam?'c'+o.cam:'')+(o.eye?'f':'')))+'.jpg';writeFileSync(path.join(OUT,nm),Buffer.from(a,'base64'));console.log('shot',nm)}catch(x){console.log('fail',JSON.stringify(o),String(x).slice(0,300))}
 }
}catch(x){console.error('FAIL',x.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
