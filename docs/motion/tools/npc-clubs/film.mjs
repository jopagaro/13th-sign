// motion-npc-clubs driver (from ../npc/film.mjs; PHASE=before|after picks the shots folder, probe.js is put in every page): opens a page with a virtual clock, lets it load in real time, then steps frames by hand and screenshots each one.
//   bash docs/polish/tools/slot.sh node docs/motion/tools/npc/film.mjs job.json
// job: {url, name, ready?, wait?, setup? (js, may be async), runFirst? (ms of real time after setup), frames:[{n,dt,every?,js?}] or {n,dt}, pre? js before each shot, probe? js logged each shot}
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const JOBS=JSON.parse(readFileSync(process.argv[2],'utf8'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.profile-npc'+process.pid;
const CLOCK=`(()=>{const rn=performance.now.bind(performance),rAF=window.requestAnimationFrame.bind(window),dn=Date.now;let manual=false,vt=0,d0=0,q=[];
performance.now=()=>manual?vt:rn();Date.now=()=>manual?d0+vt:dn();
window.requestAnimationFrame=cb=>{if(manual){q.push(cb);return q.length}return rAF(t=>{if(manual)q.push(cb);else cb(t)})};
window.__manual=()=>{vt=rn();d0=dn()-vt;manual=true;return 1};window.__auto=()=>{manual=false;const c=q;q=[];for(const f of c)rAF(f);return 1};
window.__tick=ms=>{vt+=ms;const c=q;q=[];for(const f of c){try{f(vt)}catch(e){console.error(e)}}return c.length}})()`;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map,logs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const timer=setTimeout(()=>{console.log('TIMEOUT');proc.kill();rmSync(prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||600)*1000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:CLOCK});
 for(const J of JOBS){
  const OUT=path.join(ROOT,'docs/motion/shots/npc-clubs/'+(process.env.PHASE||'before')+'',J.name);mkdirSync(OUT,{recursive:true});
  const [file,hash]=J.url.split('#');const [f2,qs]=file.split('?');
  await c('Page.navigate',{url:'about:blank'});await sleep(800);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,f2))+(qs?'?'+qs:'')+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<300;i++){ok=await e(J.ready||'window.ready');if(ok===true)break;await sleep(300)}
  console.log('ready',J.name,ok);await e(readFileSync(path.join(HERE,'probe.js'),'utf8'));await sleep(J.wait??4000);
  if(J.setup){console.log('setup',JSON.stringify(await e(J.setup)).slice(0,800))}
  if(J.runFirst)await sleep(J.runFirst);
  if(J.setup2){console.log('setup2',JSON.stringify(await e(J.setup2)).slice(0,800))}
  if(J.runSecond)await sleep(J.runSecond);
  if(J.demo){const N=J.n||24;for(let k=0;k<N;k++){const a=await e(J.demo.replace(/\$k/g,k));if(typeof a==='string'&&!a.startsWith('ERR'))writeFileSync(path.join(OUT,String(k).padStart(3,'0')+'.jpg'),Buffer.from(a,'base64'));else{console.log('dfail',String(a).slice(0,300));break}if(J.probe&&k%(J.pevery||1)===0)console.log('f'+k,JSON.stringify(await e(J.probe)))}console.log('done',J.name);if(logs.length)console.log(logs.splice(0).slice(0,5).join('\n'));continue}
  await e('__manual()');
  const N=J.n||24,dt=J.dt||1000/30,every=J.every||1;let k=0;
  for(let i=0;i<N*every;i++){await e(`__tick(${dt})`);if(J.each)await e(J.each);if(i%every)continue;
   if(J.pre)await e(J.pre);await e('__tick(0.001)');
   const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});if(r&&r.data)writeFileSync(path.join(OUT,String(k).padStart(3,'0')+'.jpg'),Buffer.from(r.data,'base64'));
   if(J.probe)console.log('f'+k,JSON.stringify(await e(J.probe)));k++}
  await e('__auto()');
  console.log('done',J.name,k,'frames');if(logs.length)console.log(logs.splice(0).slice(0,5).join('\n'));
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
