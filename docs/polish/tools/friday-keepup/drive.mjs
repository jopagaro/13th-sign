// friday-keepup: drive a race page in real time with its own scripted driver (pilot.js) and log every frame: time, road metre, canvas size.
// Prints, per stretch of the road (ROUTE.sections), frames, average, 95th percentile and worst frame time, and frames over 33 ms.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/friday-keepup/drive.mjs <page.html> <hash> <pilot.js> [opts json]
// opts: {init:'js at document start', W:1280,H:720,dsf:2, secs:300 (stop after), shots:[metres...] (screenshots while moving, prefix), prefix:'name', pre:'js before start',
//        raw:'file.json' (every frame), out:'folder for shots'}
import {spawn} from 'node:child_process';import {rmSync,writeFileSync,mkdirSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,hash,pil,optS='{}']=process.argv.slice(2);const O={W:1280,H:720,dsf:2,secs:330,shots:[],prefix:'x',...JSON.parse(optS)};
const OUT=O.out||path.join(ROOT,'docs/polish/shots/friday-keepup/raw');mkdirSync(OUT,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-fk'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--autoplay-policy=no-user-gesture-required','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(m.params.exceptionDetails).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// the recorder: one entry per frame, [ms since the last, road metre, canvas width]; registered before the page's own scripts so it runs first each frame
const REC=`window.__fk=[];window.__fkOn=false;(()=>{let l=0;const f=t=>{if(l&&window.__fkOn){let s=-1,w=0;try{s=r.s;w=scene.width}catch(x){}__fk.push([+(t-l).toFixed(2),+s.toFixed(1),w])}l=t;requestAnimationFrame(f)};requestAnimationFrame(f)})();`;
// the race's own scripted driver takes the wheel once the lights go (raceStep is a global function: the main loop calls it by name)
const DRIVE=pilot=>`${pilot};(()=>{const rs0=raceStep;raceStep=function(S,h,a){return rs0(S,h,(typeof r!=='undefined'&&S===r&&clock>=21)?pilot(S):a)};return 1})()`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:O.W,height:O.H,deviceScaleFactor:O.dsf,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:REC+(O.init||'')});
 const t0=Date.now();
 await c('Page.navigate',{url:encodeURI('file://'+(page.startsWith('/')?page:path.join(ROOT,page)))+'#'+hash});
 let ok=0;for(let i=0;i<900;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready');const readyS=(Date.now()-t0)/1000;
 await e(DRIVE(readFileSync(path.isAbsolute(pil)?pil:path.join(ROOT,pil),'utf8')));
 if(O.pre)console.log('pre',await e(O.pre).catch(x=>String(x)));
 await e(`(()=>{try{if(typeof phase!=='undefined'&&phase==='menu')start(true)}catch(x){};return 1})()`);
 await e('__fk.length=0;__fkOn=true;0');
 const sects=await e(`JSON.stringify((typeof ROUTE==='object'&&ROUTE.sections)||[])`).then(JSON.parse).catch(()=>[]);
 const fin=await e('typeof finish!=="undefined"?finish:0');
 const shots=O.shots.map(m=>m<=1?Math.round(m*fin):m).sort((a,b)=>a-b);let wall=0,lastS=0;   // a number up to 1 in shots is a fraction of the road
 while(wall<O.secs*1000){
  await sleep(100);wall+=100;
  const st=await e(`JSON.stringify([typeof r!=='undefined'?r.s:0,typeof r!=='undefined'?r.end:0,typeof clock!=='undefined'?clock:0])`).then(JSON.parse).catch(()=>[0,0,0]);
  lastS=st[0];
  while(shots.length&&st[0]>=shots[0]){const m=shots.shift();const s=await c('Page.captureScreenshot',{format:'jpeg',quality:90});if(s&&s.data)writeFileSync(path.join(OUT,`${O.prefix}-m${String(m).padStart(4,'0')}.jpg`),Buffer.from(s.data,'base64'))}
  if(st[1]>0.5&&!shots.length)break}
 const F=await e('JSON.stringify(__fk)').then(JSON.parse);
 if(O.raw)writeFileSync(O.raw,JSON.stringify({page,hash,O,sects,fin,F}));
 const stat=a=>{if(!a.length)return null;const d=a.map(f=>f[0]).sort((x,y)=>x-y);return {n:d.length,avg:+(d.reduce((x,y)=>x+y,0)/d.length).toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),max:+d[d.length-1].toFixed(1),over33:d.filter(v=>v>33.4).length,w:Math.round(a.reduce((x,f)=>x+f[2],0)/a.length)}};
 const racing=F.filter(f=>f[1]>0.5||true);
 console.log(JSON.stringify({page:path.basename(page),ready:readyS,reached:Math.round(lastS),finish:Math.round(fin),all:stat(F.filter(f=>f[1]>1))}));
 for(let i=0;i<sects.length;i++){const a=sects[i][0],b=i+1<sects.length?sects[i+1][0]:1e9;const st=stat(F.filter(f=>f[1]>=Math.max(a,1)&&f[1]<b));if(st)console.log(JSON.stringify({from:Math.round(a),name:sects[i][1],...st}))}
 if(errs.length)console.log('ERRORS',errs.slice(0,4).join('\n'));
}catch(err){console.log('ERR',err.message,errs.slice(0,3).join('\n'))}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
