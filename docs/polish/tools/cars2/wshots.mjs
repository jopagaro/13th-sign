// Stills of the parked cars in an on-foot page through its own demo.shot(). node walkshots.mjs <page.html> <hash> <label> '<json {name:shotObj}>'
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT=path.join(ROOT,'docs/polish/shots/cars2',process.env.SUB||'before');mkdirSync(OUT,{recursive:true});
const [page,hash,label,shots]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-walk2'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},300000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready').catch(()=>0));i++)await sleep(500);console.log('ready',ok);await sleep(1500);
 for(const [name,o] of Object.entries(JSON.parse(shots))){if(process.env.PRE)await e(process.env.PRE);const a=await e('demo.shot('+JSON.stringify(o)+')');writeFileSync(path.join(OUT,label+'-'+name+'.jpg'),Buffer.from(a,'base64'));console.log(name)}
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
