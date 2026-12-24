// Roads audit shooter. node shoot.mjs <page.html> <prefix> '<json shots>'   (run through docs/polish/tools/slot.sh)
// Each shot: {s, x?, n, eye:[ds,x,z], at:[ds,x,z], fov}  eye/at relative to road metre s (at(s+ds,x,z));
//        or {s, n, E:'js -> [x,y,z]', L:'js -> [x,y,z]', fov} absolute; or {s, n, chase:1} the kit's own chase camera; {eval:'js'} logs a value.
// HASH env adds an address hash (default none; ?test is always on so story pages are the race alone).
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';import path from 'node:path';
const [page,prefix,shotsJ]=process.argv.slice(2);const out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),process.env.OUT||'../../shots/continuity/probe');mkdirSync(out,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profcj'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.error('EXC',JSON.stringify(m.params.exceptionDetails).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:pathToFileURL(path.resolve(page)).href+(process.env.NOTEST?'':'?test')+(process.env.HASH||'')});
 let ok=0;for(let i=0;i<400;i++){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(300)}
 const errs=await e('(window.__errs||[]).join(" | ")').catch(()=>'');console.log('ready',ok,await e('typeof finish!=="undefined"?finish:-1').catch(x=>String(x)));
 await e(`var FREE=null;const camera0=camera;camera=function(...a){if(!FREE)return camera0(...a);const E=FREE.E?eval(FREE.E):at(FREE.s+FREE.eye[0],FREE.eye[1],FREE.eye[2]),L=FREE.L?eval(FREE.L):at(FREE.s+FREE.at[0],FREE.at[1],FREE.at[2]);return camera0(E,L,FREE.fov||55,0,.1)};
 function snap(o){const s=typeof o.s==="string"?eval(o.s):o.s;const S=fresh();S.s=s;S.x=o.x??-1.4;S.b=s+(o.gap??-400);S.bx=1.3;S.v=o.v??30;S.time=40;S.rpm=4000;S.gear=3;S.tr=[];S.ents=[...S.o];if(S.o)for(const q of S.o){q.s=s+(o.gap??-400)}FREE=(o.eye||o.E)?Object.assign({},o):null;
  paint(21,S,o.cam||0,'play',true);paint(21.01,S,o.cam||0,'play',true);return scene.toDataURL('image/jpeg',.88).split(',')[1]}0`);
 for(const o of JSON.parse(shotsJ)){
  if(o.eval){try{console.log('eval',JSON.stringify(await e(o.eval)).slice(0,800))}catch(x){console.log('evalerr',String(x).slice(0,300))}continue}
  try{const a=await e('snap('+JSON.stringify(o)+')');const nm=prefix+'-'+o.n+'.jpg';writeFileSync(path.join(out,nm),Buffer.from(a,'base64'));console.log('shot',nm)}catch(x){console.log('fail',JSON.stringify(o).slice(0,200),String(x).slice(0,300))}
 }
}finally{proc.kill();await sleep(500);rmSync(prof,{recursive:true,force:true})}
