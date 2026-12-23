// fix-render: play a race page as a player would (no ?test), in a window of W x H points at a device scale (2 = a Retina Mac app window),
// hold the throttle, log frame-time percentiles and the canvas size every 5 s, and save a screenshot of the window at the end (and at each mark).
//   bash docs/polish/tools/slot.sh node docs/polish/tools/render/play.mjs <page.html> <hash> <shotprefix|-> [seconds=20] [W=1280] [H=720] [dsf=2]
import {spawn} from 'node:child_process';import {rmSync,writeFileSync,mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.resolve(HERE,'../../shots/render');mkdirSync(OUT,{recursive:true});
const [page,hash,prefix='-',secs='20',W='1280',H='720',dsf='2']=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-play'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--autoplay-policy=no-user-gesture-required','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async tag=>{if(prefix==='-')return;const r=await c('Page.captureScreenshot',{format:'jpeg',quality:92});if(r&&r.data)writeFileSync(path.join(OUT,`${prefix}-${tag}.jpg`),Buffer.from(r.data,'base64'))};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:+dsf,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`window.__ft=[];window.__err=[];addEventListener('error',e=>__err.push(String(e.message)));(()=>{let l=0;const f=t=>{if(l)__ft.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)})();`});
 await c('Page.navigate',{url:encodeURI('file://'+(page.startsWith('/')?page:path.join(ROOT,page)))+'#'+hash});
 let ok=0;for(let i=0;i<600;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready: '+await e('document.getElementById("status")&&document.getElementById("status").textContent').catch(x=>String(x)));
 await sleep(1000);
 await e(`(()=>{try{if(typeof phase!=='undefined'&&phase==='menu')start(true)}catch(x){};return 1})()`);
 await c('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowUp',key:'ArrowUp',windowsVirtualKeyCode:38});
 await e('__ft.length=0;0');
 const gas=`(()=>{try{if(paused)pause(false);held.add('ArrowUp');applyKeys()}catch(x){}return 1})()`;
 const log=[];for(let k=0;k<+secs;k+=5){for(let j=0;j<10;j++){await sleep(500);await e(gas)}await c('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowUp',key:'ArrowUp',windowsVirtualKeyCode:38,autoRepeat:true});
  log.push(await e(`(()=>{const f=__ft.splice(0);f.sort((a,b)=>a-b);const q=p=>f[Math.floor(f.length*p)]|0;return {canvas:scene.width+'x'+scene.height,hud:hud.width,q:typeof sceneQ!=='undefined'?+sceneQ.toFixed(3):null,s:typeof r!=='undefined'&&r.s|0,phase:typeof phase!=='undefined'?phase:'',frames:f.length,p50:q(.5),p90:q(.9),p99:q(.99),over20:f.filter(v=>v>20.8).length,over47:f.filter(v=>v>47).length,err:__err.slice(0,3)}})()`));
  await shot('t'+(k+5))}
 for(const l of log)console.log(JSON.stringify(l));
}catch(err){console.log('ERR',err.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
