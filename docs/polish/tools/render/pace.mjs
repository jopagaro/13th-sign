// Render audit: play a race page for N seconds holding the throttle, and report frame times and whether racekit/main.js adaptFrame() shrank the picture.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/render/pace.mjs <page.html> <hash> [seconds=30] [width=1280] [height=720]
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,hash,secs='30',W='1280',H='720',size='']=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-pace'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--autoplay-policy=no-user-gesture-required','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:1,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`window.__ft=[];(()=>{let l=0;const f=t=>{if(l)__ft.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)})();`});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'#'+hash});
 let ok=0;for(let i=0;i<200;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready');
 await sleep(1000);
 await e(`(()=>{try{if(typeof phase!=='undefined'&&phase==='menu')start(true)}catch(x){};return 1})()`);
 await c('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowUp',key:'ArrowUp',windowsVirtualKeyCode:38});
 if(size){const [a,b]=size.split('x');await e(`adaptFrame=()=>{};scene.width=${a};scene.height=${b};0`)}
 await e('__ft.length=0;0');
 const log=[];for(let k=0;k<+secs;k+=5){await sleep(5000);await c('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowUp',key:'ArrowUp',windowsVirtualKeyCode:38,autoRepeat:true});
  log.push(await e(`(()=>{const f=__ft.splice(0);f.sort((a,b)=>a-b);const q=p=>f[Math.floor(f.length*p)]|0;return {w:scene.width,s:typeof r!=='undefined'&&r.s|0,phase:typeof phase!=='undefined'?phase:'',frames:f.length,p50:q(.5),p90:q(.9),p99:q(.99),over47:f.filter(v=>v>47).length}})()`))}
 for(const l of log)console.log(JSON.stringify(l));
}catch(err){console.log('ERR',err.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
