// motion-npc (wave 3): record everybody on foot, every car and every block of a route page, frame by frame, stepped by hand (1/30 s),
// for the people overlap sweep (ana.py) and for real-time films. Always through the limiter:
//   bash docs/polish/tools/slot.sh node docs/motion/tools/overlap-routes/rec.mjs plan.json [outdir]
// plan: [{name, url (repo-relative, or absolute for a verification copy), wait, setup (js), steps:[{f, js}], frames, ms, talk (advance the dialogue
//         every n frames), enter (press Enter every n frames), shoot (every k frames, 0 none), cam (js run every frame before drawing), each (js every eachEvery frames; a truthy result is logged), w, h, probe}]
// Everything is in the page's own road metres (s along, x across), the frame the people, BLOCK and the cars all share.
// Writes <outdir>/<name>/tel.json {meta, frames:[{t, ph, ppl:[[i,name,model,s,x,a,flags]], cars:[[key,mesh,s,x,a,moving]], blk (every 15 frames)}]}
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const PLAN=JSON.parse(readFileSync(process.argv[2],'utf8')),OUT0=path.resolve(process.argv[3]||path.join(ROOT,'docs/motion/shots/overlap-routes/rec'));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// per frame: people (flags: h hidden, s seated, r riding/in a car, g walking by script, e Eli, l lifted), cars (the page's CARS, the player's car, the fleet)
const TEL=`(()=>{window.__PR=[];let n=0;
 const nm=p=>{if(p.__nm)return p.__nm;let k=null;if(typeof W==='object'&&W){for(const q in W)if(W[q]===p){k=q;break}if(!k&&W.P)for(const q in W.P)if(W.P[q]===p){k=q;break}}return p.__nm=(k||p.model)};
 window.__PRflush=(t)=>{const fr={t,ph:(typeof W==='object'&&W)?W.ph:null,ppl:[],cars:[]};
  if(typeof PEOPLE_ON!=='undefined')PEOPLE_ON.forEach((p,i)=>{let f='';if(p.hide)f+='h';if(p.sitting||(p.w&&p.w.sit>.5)||p.seat)f+='s';if(p.ride)f+='r';if(p.go)f+='g';if(typeof W==='object'&&W&&p===W.eli)f+='e';if((p.lift||0)>.15)f+='l';
   fr.ppl.push([i,nm(p),p.model,+(+p.s).toFixed(3),+(+p.x).toFixed(3),+(+p.a||0).toFixed(3),f,+(p.v||0).toFixed(2)])});
  if(typeof CARS==='object'&&CARS)for(const k in CARS){const c=CARS[k];if(!c||c.show===0||c.show===false||c.hide||c.s==null)continue;fr.cars.push([k,c.mesh||c.kind||'car',+(+c.s).toFixed(3),+(+c.x).toFixed(3),+(+(c.a??c.h??c.yaw??0)).toFixed(3),0])}
  if(typeof r==='object'&&r&&r.s!=null)fr.cars.push(['ME',(typeof ME!=='undefined'&&ME==='bike')?'bike':'e911',+r.s.toFixed(3),+r.x.toFixed(3),+(r.yaw||0).toFixed(3),+(r.v||0).toFixed(2)]);
  if(typeof fleetList!=='undefined')for(const e of fleetList)if(e&&e.s!=null&&!e.me)fr.cars.push(['F'+(e.who||''),e.k==='bike'?'bike':'car',+(+e.s).toFixed(3),+(+e.x).toFixed(3),+(+e.yaw||0).toFixed(3),1]);
  if(n++%15===0&&typeof BLOCK!=='undefined')fr.blk=BLOCK.map(b=>b.slice(0,4).map(v=>+(+v).toFixed(3)));
  window.__PR.push(fr)};return 'ok'})()`;
function driver(){
 const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.prof-ovr'+process.pid;mkdirSync(prof,{recursive:true});
 const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
 let n=0,buf='',sid;const wait=new Map,logs=[];
 proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300))}});
 const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
 const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400);return r.result?.value};
 return {proc,c,e,logs,prof,set sid(v){sid=v}}}
const D=driver();const timer=setTimeout(()=>{console.log('TIMEOUT');D.proc.kill();rmSync(D.prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||1800)*1000);
const key=async(k='Enter',code=13)=>{for(const type of ['keyDown','keyUp'])await D.c('Input.dispatchKeyEvent',{type,key:k,code:k,windowsVirtualKeyCode:code})};
try{
 const {targetId}=await D.c('Target.createTarget',{url:'about:blank'});D.sid=(await D.c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await D.c('Page.enable');await D.c('Runtime.enable');
 for(const p of PLAN){
  const OUT=path.join(OUT0,p.name);rmSync(OUT,{recursive:true,force:true});mkdirSync(OUT,{recursive:true});
  await D.c('Emulation.setDeviceMetricsOverride',{width:p.w||640,height:p.h||360,deviceScaleFactor:1,mobile:false});
  const [file,hash]=p.url.split('#');
  await D.c('Page.navigate',{url:'about:blank'});await sleep(600);D.logs.length=0;
  await D.c('Page.navigate',{url:encodeURI('file://'+(file.startsWith('/')?file:path.join(ROOT,file)))+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<500;i++){ok=await D.e('window.ready');if(ok===true||(typeof ok==='string'&&ok.startsWith('failed')))break;await sleep(300)}
  console.log('ready',p.name,ok);await sleep(p.wait??3000);
  console.log('freeze',await D.e(`(()=>{window.__q=[];window.__TT=performance.now();window.requestAnimationFrame=cb=>{__q.push(cb);return 1};
   window.__adv=(n,ms)=>{for(let i=0;i<n;i++){__TT+=ms;if(window.__CAMF)try{__CAMF()}catch(e){};const q=__q;__q=[];for(const cb of q)cb(__TT);if(window.__PRflush)__PRflush(__TT)}return __q.length};
   for(const el of document.querySelectorAll('body *')){if(el.tagName==='CANVAS'||el.querySelector('canvas'))continue;if(!${!!p.ui})el.style.visibility='hidden'}return 1})()`));
  await sleep(200);
  if(p.setup)console.log('setup',String(JSON.stringify(await D.e(p.setup))).slice(0,600));
  console.log('tel',await D.e(TEL));
  const steps=(p.steps||[]).slice().sort((a,b)=>a.f-b.f);let chunks=[];
  for(let i=0;i<(p.frames||300);i++){
   while(steps.length&&steps[0].f<=i){const s=steps.shift();console.log('step',i,String(JSON.stringify(await D.e(s.js))).slice(0,400))}
   if(p.enter&&i%p.enter===p.enter-1)await key();
   if(p.each&&i%(p.eachEvery||3)===0){const r=await D.e(p.each);if(r)console.log('each',i,JSON.stringify(r).slice(0,200))}
   await D.e(`__adv(1,${p.ms||1000/30})`+(p.talk&&i%p.talk===0?';try{(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)&&Sign13.dialogue.advance&&Sign13.dialogue.advance()}catch(e){};try{STORY&&STORY.S.dialogue.advance()}catch(e){}':''));
   if(p.shoot&&i%p.shoot===0){const r=await D.c('Page.captureScreenshot',{format:'jpeg',quality:85});if(r&&r.data)writeFileSync(path.join(OUT,'f'+String(i).padStart(5,'0')+'.jpg'),Buffer.from(r.data,'base64'))}
   if(i%150===149){const v=await D.e('JSON.stringify(__PR.splice(0))');if(typeof v==='string'&&v[0]==='[')chunks.push(...JSON.parse(v))}
   if(p.probe&&i%(p.probeEvery||60)===0)console.log('probe',i,String(JSON.stringify(await D.e(p.probe))).slice(0,500));
  }
  const v=await D.e('JSON.stringify(__PR.splice(0))');if(typeof v==='string'&&v[0]==='[')chunks.push(...JSON.parse(v));
  writeFileSync(path.join(OUT,'tel.json'),JSON.stringify({meta:{name:p.name,url:p.url,ms:p.ms||1000/30},frames:chunks}));
  console.log('frames',chunks.length,'errors',D.logs.slice(0,4));
  if(p.end)console.log('end',String(JSON.stringify(await D.e(p.end))).slice(0,800));
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);D.proc.kill();await sleep(400);rmSync(D.prof,{recursive:true,force:true})}
