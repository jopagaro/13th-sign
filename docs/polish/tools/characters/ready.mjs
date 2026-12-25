// characters: loads a packed page headless, waits for window.ready, evaluates expressions (awaited) in order, and with SHOT=file.png saves a picture after them.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/characters/ready.mjs <page.html relative to the repo> [hash] '<expr>' ...
import {spawn} from 'node:child_process';import {readFileSync,rmSync} from 'node:fs';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';const PAGE=process.argv[2],hash=process.argv[3]||'';
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-chr'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type))errs.push(m.params.type+': '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400));
 else if(m.method==='Runtime.exceptionThrown')errs.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,600))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:60000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 const t0=Date.now();if(process.env.PRE){await c('Page.enable');await c('Page.addScriptToEvaluateOnNewDocument',{source:process.env.PRE})}
 await c('Page.navigate',{url:encodeURI('file://'+ROOT+'/'+PAGE)+(hash?'#'+hash:'')});
 let ok=false;for(let i=0;i<(+process.env.TRIES||600);i++){if(await e("window.ready===true").catch(()=>0)){ok=true;break}await sleep(200)}
 console.log('ready',ok,'after',(Date.now()-t0)/1000,'s');
 await sleep(+process.env.WAIT||3000);
 for(const x of process.argv.slice(4))console.log('>',x.slice(0,80),'\n ',JSON.stringify(await e(x).catch(x=>String(x).slice(0,800))).slice(0,3000));
 if(process.env.SHOT){const r=await c('Page.captureScreenshot',{format:'png'});(await import('node:fs')).writeFileSync(process.env.SHOT,Buffer.from(r.data,'base64'));console.log('shot',process.env.SHOT)}
 const mem=await e('performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0').catch(()=>0);console.log('js heap MB',mem);
 if(errs.length)console.log('ERRORS\n'+[...new Set(errs)].slice(0,15).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
