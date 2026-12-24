// friday-keepup bench: time whole frames (take(), post included, then a 1-pixel read so the GPU has finished) at road metres, at one or more
// canvas sizes, in one page load; median and 25th percentile of 30 frames. The page's own loop is held still meanwhile.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/friday-keepup/bench.mjs <page.html> <hash> '<[s,...]>' '<[[w,h],...]>' ['js after ready']
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,hash,list,sizes='[[1280,720]]',pre='0']=process.argv.slice(2);const pts=JSON.parse(list),SZ=JSON.parse(sizes);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-fkb'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+(page.startsWith('/')?page:path.join(ROOT,page)))+'?test#'+hash});
 let ok=0;for(let i=0;i<900;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready');
 await sleep(1500);await e(`(()=>{try{phase='play';paused=true;changed=false}catch(x){}return 1})()`);console.log('pre:',JSON.stringify(await e(pre)));
 const rows=[];
 for(const s of pts){const row={s};
  for(const [w,h] of SZ){
   row[w]=await e(`(()=>{scene.width=${w};scene.height=${h};const p=new Uint8Array(4),S=fresh();S.s=${s};S.x=-1.2;S.b=${s}+10;S.bx=1.3;S.v=39;S.time=${s}/39;const f=[];
    for(let i=0;i<36;i++){const t0=performance.now();take(40+i/60,S,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);if(i>=6)f.push(performance.now()-t0)}
    f.sort((a,b)=>a-b);return [+f[7].toFixed(1),+f[15].toFixed(1)]})()`)}
  rows.push(row);console.log(JSON.stringify(row))}
}catch(err){console.log('ERR',err.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
