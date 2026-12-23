// Film a page in real time: node film.mjs <page.html> <hash> <outdir> <prefix> <times,comma> [js to eval each frame, result logged]
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';
const [page,hash,out,prefix,times,probe,keys]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-film'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.error('EXC',(m.params.exceptionDetails.exception?.description||'').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:pathToFileURL(path.resolve(page)).href+(process.env.TEST?'?test':'')+'#'+hash});
 let ok=0;for(let i=0;i<600;i++){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(300)}
 console.log('ready',ok);if(process.env.PRE)console.log('pre',await e(process.env.PRE).catch(x=>'ERR '+String(x).slice(0,300)));const t0=Date.now();
 if(keys)for(const k of keys.split(','))await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:k});
 for(const t of times.split(',').map(Number)){while(Date.now()-t0<t*1000)await sleep(50);
  const p=await c('Page.captureScreenshot',{format:'jpeg',quality:85});const nm=`${prefix}-${String(t).padStart(5,'0')}.jpg`;writeFileSync(path.join(out,nm),Buffer.from(p.data,'base64'));
  let info='';if(probe)info=await e(probe).catch(x=>'ERR '+String(x).slice(0,200));console.log('shot',nm,typeof info==='string'?info:JSON.stringify(info))}
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
