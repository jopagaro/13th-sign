// w3-links copy (story mode, no ?test; full stacks). load a page headless and print console errors and whether it got ready: node errs.mjs <page> <hash>
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';const [page,hash]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-linkerrs'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value||a.description).join(' '))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'#'+hash});
 let ok;for(let i=0;i<(+process.env.WAIT||120);i++){ok=(await c('Runtime.evaluate',{expression:'!!window.ready',returnByValue:true})).result?.value;if(ok)break;await sleep(500)}await sleep(4000);
 const st=(await c('Runtime.evaluate',{expression:`JSON.stringify({st:document.body.innerText.slice(0,160),rt:typeof RT,ms:typeof data})`,returnByValue:true})).result?.value;
 console.log(page,'ready',ok,'errors',errs.length,st);if(process.env.EVAL){const v=(await c('Runtime.evaluate',{expression:process.env.EVAL,returnByValue:true}));console.log('EVAL',JSON.stringify(v.result?.value??v.exceptionDetails?.exception?.description).slice(0,1500))}for(const e of errs.slice(0,5))console.log(' ',String(e).slice(0,1500));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
