// Beaumont audit shots. node shoot.mjs <jobs.json>  ; each job {page, hash, shots:[{name, wait, S, cam:"js expr -> {eye,at,f}" | null}]}
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.resolve(HERE,'../../shots/libra/',process.argv[3]||'after');
const jobs=JSON.parse(readFileSync(process.argv[2],'utf8'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-libra'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 for(const job of jobs){
  await c('Page.navigate',{url:'about:blank'});await sleep(1500);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,job.page))+'#'+job.hash});
  let ok=0;for(let i=0;i<200&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(300);console.log('ready',job.page,ok);
  if(job.pre)await e(job.pre).catch(x=>console.log('pre err',String(x).slice(0,200)));
  await e(`(()=>{if(typeof camera==='function'&&!window.__c0){window.__c0=camera;camera=function(a,l,f,b,nr){const k=window.__cam;if(k){const v=k();return (typeof cam0==="function"?cam0:__c0)(v.eye,v.at,v.f,0,nr)}return __c0(a,l,f,b,nr)}}
   if(typeof drawEnvironment==='function'&&!window.__d0){window.__d0=drawEnvironment;drawEnvironment=function(s,...a){return __d0(window.__S??s,...a)}}return 1})()`).catch(x=>console.log('hook err',String(x).slice(0,200)));
  for(const s of job.shots){
   await e(`window.__S=${s.S??'undefined'};document.querySelectorAll('body *').forEach(el=>{if(el.id!=='scene'&&!el.contains(document.getElementById('scene')))el.style.visibility=${s.cam?"'hidden'":"''"}});window.__cam=${s.cam?`(()=>{const v=(${s.cam});return ()=>v})()`:'null'};${s.js||''};0`).catch(x=>console.log('cam err',s.name,String(x).slice(0,300)));
   await sleep(s.wait||2500);
   const r=await c('Page.captureScreenshot',{format:'jpeg',quality:82});writeFileSync(path.join(OUT,s.name+'.jpg'),Buffer.from(r.data,'base64'));console.log('shot',s.name);
   if(s.info)console.log('info',s.name,JSON.stringify(await e(s.info).catch(x=>String(x).slice(0,200))));
  }
 }
}finally{proc.kill('SIGKILL');await sleep(500);rmSync(prof,{recursive:true,force:true})}
