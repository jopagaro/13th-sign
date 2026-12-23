// motion-cars-2 (copy of ../carmotion/seq.mjs; wheel source = what is drawn: FX.me.roll for the 911, rs*(fxRoll??s) for the others): node seq.mjs plan.json   (always through docs/polish/tools/slot.sh)
// plan: [{name, url, wait, setup, steps:[{at:ms, js}], frames, every, tel:true}]  url relative to repo root
// Loads a racekit page (no ?test, so its own loop runs in real time), runs setup, then takes `frames` screenshots `every` ms apart
// into docs/motion/shots/cars/<name>/fNN.jpg, and records per-frame vehicle telemetry (player car body matrix + wheel roll source + steer,
// every fleet / parkedInView vehicle) into <name>/tel.json.
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT0=path.resolve(HERE,'../../shots/carmotion-2',process.env.OUTSUB||'before');
const PLAN=JSON.parse(readFileSync(process.argv[2],'utf8'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.profile'+process.pid;
const W=+process.env.W||960,H=+process.env.H||540;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const timer=setTimeout(()=>{console.log('TIMEOUT');proc.kill();rmSync(prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||900)*1000);
// telemetry: wraps pose() (player car) and fleetDraw's inputs (fleetList + parkedInView) once per drawn frame
const TEL=`(()=>{if(window.__T)return 'again';window.__T=[];const P=(M)=>M?[+M[12].toFixed(3),+M[13].toFixed(3),+M[14].toFixed(3),+M[4].toFixed(4),+M[5].toFixed(4),+M[6].toFixed(4),+M[8].toFixed(4),+M[9].toFixed(4),+M[10].toFixed(4)]:null;
 let last=[];const wrapPV=()=>{if(typeof parkedInView!=='function'||parkedInView.__w)return;const f=parkedInView;parkedInView=function(){const o=f.apply(this,arguments);last=o;return o};parkedInView.__w=1};wrapPV();
 const p0=pose;pose=function(t,mCar,mBike,phone,dist,bdist,steer){wrapPV();if(typeof MIRRORING!=='undefined'&&MIRRORING)return p0.apply(this,arguments);const fr={t:performance.now(),ph:(typeof W==='object'&&W)?W.ph:null,me:typeof ME!=='undefined'&&ME==='car'?{p:P(mCar),s:+((typeof FX==='object'&&FX&&FX.me&&FX.me.M?FX.me.roll:dist)).toFixed(3),steer:+(steer||0).toFixed(3),v:typeof r==='object'?+(r.v||0).toFixed(2):0,br:typeof r==='object'?+(r.brake||0).toFixed(2):0}:null,cars:[]};
  for(const q of (typeof fleetList!=='undefined'?fleetList:[]).concat(last||[]))if(q&&q.M&&(q.k==='car'||q.k==='bike'))fr.cars.push({k:q.k,p:P(q.M),s:+((q.rs||1)*(q.fxRoll??q.s??0)).toFixed(3),steer:+(q.steer||0).toFixed(3),dir:q.dir??1,who:q.who||q.rider||'',br:q.brake||0,parts:!!(q.m&&(q.m.parts||q.m.rig!==undefined))});
  __T.push(fr);if(__T.length>4000)__T.shift();return p0.apply(this,arguments)};return 'ok'})()`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 for(const p of PLAN){
  const OUT=path.join(OUT0,p.name);mkdirSync(OUT,{recursive:true});
  const [file,hash]=p.url.split('#');const [f2,q]=file.split('?');
  await c('Page.navigate',{url:'about:blank'});await sleep(1000);
  await c('Page.navigate',{url:encodeURI('file://'+(f2.startsWith('/')?f2:path.join(ROOT,f2)))+(q?'?'+q:'')+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<400;i++){ok=await e('window.ready');if(ok===true||(typeof ok==='string'&&ok.startsWith('failed')))break;await sleep(300)}
  console.log('ready',p.name,ok);await sleep(p.wait??5000);
  if(p.setup)console.log('setup',JSON.stringify(await e(p.setup)).slice(0,800));
  if(p.tel!==false)console.log('tel',await e(TEL));
  let TS='[]';const t0=Date.now();const steps=(p.steps||[]).slice();
  for(let i=0;i<(p.frames||0);i++){
   const now=Date.now()-t0;while(steps.length&&steps[0].at<=now){const s=steps.shift();console.log('step',s.at,JSON.stringify(await e(s.js)).slice(0,400))}
   if(p.tel!==false&&i%20===19){const v=await Promise.race([e('JSON.stringify(window.__T||[])'),sleep(5000).then(()=>null)]);if(v&&v.length>5)TS=v}
   if(p.probe&&i%(p.probeEvery||10)===0)console.log('probe',i,JSON.stringify(await e(p.probe)).slice(0,500));
   const r=await Promise.race([c('Page.captureScreenshot',{format:'jpeg',quality:80}),sleep(8000).then(()=>null)]);if(!r){console.log('screenshot timeout',i);break}if(r&&r.data)writeFileSync(path.join(OUT,'f'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(r.data,'base64'));
   const left=(i+1)*(p.every||200)-(Date.now()-t0);if(left>0)await sleep(left);
  }
  while(steps.length){const s=steps.shift();await sleep(Math.max(0,s.at-(Date.now()-t0)));console.log('step',s.at,JSON.stringify(await e(s.js)).slice(0,400))}
  if(p.tel!==false){const T=await Promise.race([e('JSON.stringify(window.__T||[])'),sleep(8000).then(()=>TS)]);writeFileSync(path.join(OUT,'tel.json'),T||'[]');console.log('tel frames',(JSON.parse(T||'[]')).length)}
  if(p.end)console.log('end',JSON.stringify(await e(p.end)).slice(0,800));
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
