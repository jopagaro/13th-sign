// Audit shooter: node shoot.mjs jobs.json  — each job {name,url,actions:[...]} ; url relative to repo root.
// actions: ['sleep',ms] ['shot',name] ['key',code,ms] ['eval',js] ['rcam',S,[s,x,z],[s,x,z],fov] (racekit pages: move the kit to metre S, camera at road coords) ['free'] (drop camera override) ['hidehud']
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.resolve(HERE,process.env.OUTD||'../../shots/visual-sat-sun/before');mkdirSync(OUT,{recursive:true});
const JOBS=JSON.parse(readFileSync(process.argv[2],'utf8'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;const logs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')logs.push('ERR '+m.params.args.map(a=>a.value||a.description).join(' ').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const KEYS={KeyW:['w',87],KeyA:['a',65],KeyS:['s',83],KeyD:['d',68],KeyE:['e',69],ArrowUp:['ArrowUp',38],ArrowLeft:['ArrowLeft',37],ArrowRight:['ArrowRight',39],ShiftLeft:['Shift',16],Space:[' ',32],Enter:['Enter',13]};
const key=(type,code)=>c('Input.dispatchKeyEvent',{type,code,key:KEYS[code][0],windowsVirtualKeyCode:KEYS[code][1],nativeVirtualKeyCode:KEYS[code][1]});
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 for(const job of JOBS){
  const [file,hash]=job.url.split('#');logs.length=0;await c('Page.navigate',{url:'about:blank'});await sleep(800);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
  let ok=0;for(let i=0;i<200;i++){const v=await e('window.ready').catch(()=>0);if(v===true){ok=1;break}if(typeof v==='string'){console.log(job.name,'ready=',v);break}await sleep(300)}
  console.log(job.name,'ready',ok);await sleep(job.settle||3000);
  for(const a of job.actions){const [t,...p]=a;
   if(t==='sleep')await sleep(p[0]);
   else if(t==='shot'){const r=await c('Page.captureScreenshot',{format:'jpeg',quality:85});writeFileSync(path.join(OUT,job.name+'-'+p[0]+'.jpg'),Buffer.from(r.data,'base64'));console.log('shot',job.name+'-'+p[0])}
   else if(t==='key'){await key('keyDown',p[0]);await sleep(p[1]||500);await key('keyUp',p[0])}
   else if(t==='keys'){for(const k of p[0])await key('keyDown',k);await sleep(p[1]||500);for(const k of p[0])await key('keyUp',k)}
   else if(t==='eval'){try{console.log('eval',JSON.stringify(await e(p[0])).slice(0,600))}catch(err){console.log('evalerr',String(err).slice(0,300))}}
   else if(t==='hidehud')await e(`for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';0`);
   else if(t==='rcam'){await e(`(()=>{if(!window.__hook){window.__hook=1;const W_=o=>function(a,l,f,b,nn){const k=window.__cam;return k?o(k[0],k[1],k[2],0,.3):o(a,l,f,b,nn)};if(typeof cam0==='function')cam0=W_(cam0);else camera=W_(camera);if(typeof drawEnvironment==='function'){const d0=drawEnvironment;drawEnvironment=function(s,...q){return d0(window.__S??s,...q)}}}
     window.__S=${p[0]};window.__cam=[at(...${JSON.stringify(p[1])}),at(...${JSON.stringify(p[2])}),${p[3]||60}];return 1})()`);await sleep(p[4]||1800)}
   else if(t==='jcam'){await e(`(()=>{if(!window.__hook){window.__hook=1;const W_=o=>function(a,l,f,b,nn){const k=window.__cam;return k?o(k[0],k[1],k[2],0,.3):o(a,l,f,b,nn)};if(typeof cam0==='function')cam0=W_(cam0);else camera=W_(camera);if(typeof drawEnvironment==='function'){const d0=drawEnvironment;drawEnvironment=function(s,...q){return d0(window.__S??s,...q)}}}
     window.__S=${p[0]};window.__cam=[${p[1]},${p[2]},${p[3]||60}];return 1})()`);await sleep(p[4]||1800)}
   else if(t==='tour'){const [rs,len]=await e('[roadStart,track.length]');console.log(job.name,'road',rs,len);const a0=p[1]??rs,a1=p[2]??rs+len;for(let i=0;i<p[0];i++){const S=Math.round(a0+(i+.5)*(a1-a0)/p[0]);
     await e(`(()=>{if(!window.__hook){window.__hook=1;const W_=o=>function(a,l,f,b,nn){const k=window.__cam;return k?o(k[0],k[1],k[2],0,.3):o(a,l,f,b,nn)};if(typeof cam0==='function')cam0=W_(cam0);else camera=W_(camera);if(typeof drawEnvironment==='function'){const d0=drawEnvironment;drawEnvironment=function(s,...q){return d0(window.__S??s,...q)}}}
     window.__S=${S};window.__cam=[at(${S-22},0,3.2),at(${S+40},0,2),62];return 1})()`);await sleep(1800);const r=await c('Page.captureScreenshot',{format:'jpeg',quality:85});writeFileSync(path.join(OUT,job.name+'-tour'+String(i).padStart(2,'0')+'-m'+S+'.jpg'),Buffer.from(r.data,'base64'))}console.log('toured',job.name)}
   else if(t==='free')await e('window.__cam=null;window.__S=undefined;0');
  }
  if(logs.length)console.log(job.name,'LOGS',[...new Set(logs)].slice(0,6).join('\n'));
 }
}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
