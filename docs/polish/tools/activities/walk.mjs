// node walk.mjs <page.html> <hash> <outdir> <prefix> <steps.json>   steps: [{js, wait(ms), n}] -- shot after each step that has n
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync,readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';
const [page,hash,out,prefix,stepsF]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.error('EXC',(m.params.exceptionDetails.exception&&m.params.exceptionDetails.exception.description||'').slice(0,900))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=()=>{try{proc.kill()}catch{}};process.on('SIGTERM',()=>{kill();process.exit(1)});
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await c('Page.bringToFront');
 await c('Page.navigate',{url:pathToFileURL(path.resolve(page)).href+(process.env.Q||'')+'#'+hash});
 let ok=0;for(let i=0;i<300;i++){const r=await e('window.ready').catch(()=>0);if(r){ok=r;break}await sleep(300)}
 console.log('ready',ok);await sleep(+(process.env.SETTLE||4000));
 for(const st of JSON.parse(readFileSync(stepsF,'utf8'))){
  try{if(st.js)console.log('js',JSON.stringify(await e(st.js)).slice(0,+(process.env.OUTN||300)));await sleep(st.wait??1500);
   if(st.n){const r=await c('Page.captureScreenshot',{format:'jpeg',quality:88});writeFileSync(path.join(out,prefix+'-'+st.n+'.jpg'),Buffer.from(r.data,'base64'));console.log('shot',st.n)}}catch(x){console.log('fail',st.n,String(x).slice(0,300))}
 }
}finally{kill();await sleep(500);rmSync(prof,{recursive:true,force:true})}
