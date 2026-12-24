// w3-people driver: opens a Motion page with a virtual clock, holds keys on a timeline (free roam), logs Eli (and optionally everyone) every frame,
// and optionally films it (jpeg per frame at 30 fps -> mp4 with ffmpeg afterwards).
//   bash docs/polish/tools/slot.sh node docs/motion/tools/w3-people/drive.mjs job.json [OUTDIR]
// job: [{name,url,wait?,setup?,setup2?,runFirst?,T (s),dt (ms, default 1000/30) | dts:[..] cycling, keys:[[t,code,1|0],...], film?:bool, every?:n, probe?:js, logAll?:bool, size?:[w,h]}]
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const JOBS=JSON.parse(readFileSync(process.argv[2],'utf8')),OUTROOT=process.argv[3]||path.join(ROOT,'docs/motion/shots/w3-people/run');
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.profile-w3p'+process.pid;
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
const timer=setTimeout(()=>{console.log('TIMEOUT');proc.kill();rmSync(prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||900)*1000);
const PROBE=readFileSync(path.join(HERE,'probe.js'),'utf8');
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');
 await c('Page.addScriptToEvaluateOnNewDocument',{source:CLOCK});if(process.env.SEED)await c('Page.addScriptToEvaluateOnNewDocument',{source:'{let s='+(+process.env.SEED)+';Math.random=()=>(s=(s*16807)%2147483647)/2147483647}'});
 for(const J of JOBS){const sz=J.size||[960,540];await c('Emulation.setDeviceMetricsOverride',{width:sz[0],height:sz[1],deviceScaleFactor:1,mobile:false});
  const OUT=path.join(OUTROOT,J.name);mkdirSync(OUT,{recursive:true});
  const [file,hash]=J.url.split('#');const [f2,qs]=file.split('?');
  await c('Page.navigate',{url:'about:blank'});await sleep(600);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,f2))+(qs?'?'+qs:'')+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<300;i++){ok=await e(J.ready||'window.ready');if(ok===true)break;await sleep(300)}
  console.log('ready',J.name,ok);await e(PROBE);await sleep(J.wait??3000);
  if(J.setup)console.log('setup',JSON.stringify(await e(J.setup)).slice(0,600));
  if(J.runFirst)await sleep(J.runFirst);
  if(J.setup2)console.log('setup2',JSON.stringify(await e(J.setup2)).slice(0,600));
  if(J.evalJs){await e(readFileSync(path.join(HERE,'ov.js'),'utf8'));await e('__manual()');const r=await e(J.evalJs);writeFileSync(path.join(OUT,'eval.json'),typeof r==='string'?r:JSON.stringify(r));await e('__auto()');console.log('eval',J.name,String(r).slice(0,300));continue}
  if(J.sweep){await e(readFileSync(path.join(HERE,'ov.js'),'utf8'));await e('__manual()');if(J.track)await e('window.__ovTrackOn=1;window.__BOX=typeof BOXES!=="undefined"?BOXES:[]');const r=await e(`JSON.stringify(__ovRun(${J.T},${J.sdt||1/30},${J.space??1.1}))`);writeFileSync(path.join(OUT,'ov.json'),typeof r==='string'?r:JSON.stringify(r));if(J.track)writeFileSync(path.join(OUT,'track.json'),await e('JSON.stringify({box:__BOX,f:window.__ovTrack||[]})'));await e('__auto()');console.log('swept',J.name,String(r).slice(0,200));if(logs.length)console.log(logs.splice(0).slice(0,6).join('\n'));continue}
  await e('__manual()');
  const dts=J.dts||[J.dt||1000/30],T=J.T*1000,keys=(J.keys||[]).slice().sort((a,b)=>a[0]-b[0]);let t=0,k=0,f=0,ki=0;const rows=[];let filmT=0;
  while(t<T){const dt=dts[f%dts.length];
   while(ki<keys.length&&keys[ki][0]*1000<=t){const [_,code,dn]=keys[ki++];await e(`dispatchEvent(new KeyboardEvent('${dn?'keydown':'keyup'}',{code:'${code}',key:'${code}'}))`)}
   await e(`__tick(${dt})`);t+=dt;f++;if(J.each)await e(J.each);
   const row=await e(J.probe||'__eliRow('+(J.logAll?1:0)+')');rows.push([+(t/1000).toFixed(4),dt,row]);
   if(J.film&&t>=filmT-1e-6){filmT+=1000/30;await e('__tick(0.001)');const r=await c('Page.captureScreenshot',{format:'jpeg',quality:82});if(r&&r.data)writeFileSync(path.join(OUT,String(k).padStart(4,'0')+'.jpg'),Buffer.from(r.data,'base64'));k++}}
  await e('__auto()');writeFileSync(path.join(OUT,'log.json'),JSON.stringify(rows));
  console.log('done',J.name,f,'frames',k,'shots');if(logs.length)console.log(logs.splice(0).slice(0,6).join('\n'));
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
