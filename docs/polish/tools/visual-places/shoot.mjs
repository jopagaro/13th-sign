// node shoot.mjs plan.json  -- plan: [{url, wait, setup, shots:[{name, js, wait}]}]; url relative to repo root
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.resolve(process.env.OUT||path.resolve(HERE,'../../shots/visual-places'));mkdirSync(OUT,{recursive:true});
const PLAN=JSON.parse(readFileSync(process.argv[2],'utf8'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=4096','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',JSON.stringify(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,400));else if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))console.log('CON',m.params.type,JSON.stringify(m.params.args.map(a=>a.value??a.description)).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async name=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:88});if(r&&r.data){writeFileSync(path.join(OUT,name+'.jpg'),Buffer.from(r.data,'base64'));console.log('shot',name)}else console.log('noshot',name,JSON.stringify(r).slice(0,200))};
const timer=setTimeout(()=>{console.log('TIMEOUT');proc.kill();rmSync(prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||900)*1000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 for(const p of PLAN){
  const [file,hash]=p.url.split('#');const [f2,q]=file.split('?');
  await c('Page.navigate',{url:'about:blank'});await sleep(1500);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,f2))+(q?'?'+q:'')+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<(+process.env.READY||300);i++){ok=await e('window.ready');if(ok===true||(typeof ok==='string'&&ok.startsWith('failed')))break;await sleep(300)}
  console.log('ready',p.url,ok);await sleep(p.wait??4000);
  if(p.setup)console.log('setup',JSON.stringify(await e(p.setup)).slice(0,600));
  for(const s of p.shots){if(s.demo){const a=await e('demo.shot('+s.demo+')');if(typeof a==='string'&&!a.startsWith('ERR')){writeFileSync(path.join(OUT,s.name+'.jpg'),Buffer.from(a,'base64'));console.log('dshot',s.name)}else console.log('dfail',s.name,a);continue}if(s.js){const v=await e(s.js);if(v!==undefined&&v!==null)console.log(s.name,JSON.stringify(v).slice(0,600))}await sleep(s.wait??1500);if(s.name)await shot(s.name)}
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
