// Usage: bash docs/polish/tools/slot.sh node docs/polish/tools/school/shoot.mjs <page relative to repo>#<hash> <script.js> [?query]
// Opens one page in headless Chrome (Metal), waits for window.ready, then runs <script.js> as an async body with helpers:
//   e(js) evaluate, sleep(ms), snap(name) -> $SHOTS/<name>.jpg, c(method,params) raw CDP, log(...)
import {spawn} from 'node:child_process';import {readFileSync,writeFileSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../../..'),OUT=path.resolve(ROOT,process.env.SHOTS||'docs/polish/shots/school-2');
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/prof-school2-'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))errs.push('console: '+m.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,800));else if(m.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(m.params.exceptionDetails).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const log=(...a)=>console.log(...a);
const snap=async(name)=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:86});writeFileSync(path.join(OUT,name+'.jpg'),Buffer.from(r.data,'base64'));log('shot',name)};
const kill=setTimeout(()=>{console.log('TIME LIMIT');proc.kill('SIGKILL');rmSync(prof,{recursive:true,force:true});process.exit(1)},1000*(+process.env.LIMIT||5400));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 // args: pairs of <page#hash> <script.js>; each page in turn in the same browser
 for(let k=2;k+1<process.argv.length;k+=2){const [file,hash]=process.argv[k].split('#');log('=== page',file,hash,new Date().toTimeString().slice(0,8));
 try{
 await c('Page.navigate',{url:'about:blank'});await sleep(1500);
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+'#'+hash});
 let ok=false;for(let i=0;i<400;i++){if(await e("document.readyState==='complete'&&window.ready===true").catch(()=>0)){ok=true;break}await sleep(300)}
 log('ready',ok);await sleep(+process.env.SETTLE||3000);
 const body=readFileSync(process.argv[k+1],'utf8');
 await (new Function('e','c','sleep','snap','log','return (async()=>{'+body+'})()'))(e,c,sleep,snap,log);
 }catch(x){log('ERR',String(x).slice(0,600))}
 if(errs.length){log('page errors:',errs.slice(0,3).join('\n'));errs.length=0}}
}catch(x){console.log('ERR',String(x).slice(0,600))}
finally{if(errs.length)console.log('page errors:',errs.slice(0,4).join('\n'));clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
