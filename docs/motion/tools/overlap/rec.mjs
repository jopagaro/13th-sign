// motion-cars (wave 3): record every vehicle, person and block of a racekit page, frame by frame, stepped by hand (1/30 s, or any rate),
// for the overlap sweep (ana.py) and for continuous films. Always through the limiter:
//   bash docs/polish/tools/slot.sh node docs/motion/tools/overlap/rec.mjs plan.json [outdir]
// plan: [{name, url (repo-relative, or absolute for a verification copy), wait (ms after ready), setup (js), steps:[{f, js}],
//         frames, ms (frame step, default 1000/30), talk (advance the dialogue every n frames, a reader), jitter:[{f, ms}] (a long frame here), shoot (every k frames, 0 none), shootFrom/shootTo (frames), w, h}]
// Writes <outdir>/<name>/tel.json ({meta:{blocks}, frames:[{t, ph, me, cars:[{k,mesh,L,W,who,p}], people:[{n,p}]}]}) and f0000.jpg...
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const PLAN=JSON.parse(readFileSync(process.argv[2],'utf8')),OUT0=path.resolve(process.argv[3]||path.join(ROOT,'docs/motion/shots/overlap/rec'));
const SIZES=readFileSync(path.join(HERE,'sizes.json'),'utf8');
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// telemetry: one record per stepped frame. pose() gives the player's car (when it is drawn) and the fleet (fleetList + parkedInView, as
// fleetDraw takes them); RIDER.stand gives everyone on foot (root position); BLOCK (the page's walking blocks) once, in world corners.
const TEL=`(()=>{if(window.__OV)return 'again';const SZ=${SIZES};window.__OV=[];let cur=null,ppl=[];
 const nameOf=m=>{if(!m)return '';if(m.__n)return m.__n;for(const k in CARMESH)if(CARMESH[k]===m)return m.__n=k;return m.__n='?'};
 const dimOf=(m,k)=>{const n=nameOf(m),s=SZ[n];if(s)return [n,s[0],s[1]];if(k==='bike')return [n,2.05,.78];return [n,4.3+((m&&m.len)||0),1.9]};
 const P=M=>[+M[12].toFixed(3),+M[13].toFixed(3),+M[14].toFixed(3),+M[4].toFixed(4),+M[5].toFixed(4)];
 let last=[];const wrapPV=()=>{if(typeof parkedInView!=='function'||parkedInView.__w)return;const f=parkedInView;parkedInView=function(){const o=f.apply(this,arguments);last=o||[];return o};parkedInView.__w=1};wrapPV();
 const p0=pose;pose=function(t,mCar,mBike){wrapPV();if(typeof MIRRORING!=='undefined'&&MIRRORING)return p0.apply(this,arguments);
  const fr={ph:(typeof W==='object'&&W)?W.ph:null,me:null,cars:[]};
  if(typeof ME!=='undefined'&&ME==='car'&&mCar)fr.me={k:'car',mesh:'e911',L:SZ.e911[0],W:SZ.e911[1],p:P(mCar),v:typeof r==='object'?+(r.v||0).toFixed(2):0};
  for(const q of (typeof fleetList!=='undefined'?fleetList:[]).concat(last||[]))if(q&&q.M&&(q.k==='car'||q.k==='bike')){const [n,L,Wd]=dimOf(q.m,q.k);
   if(q.fade>.98)continue;fr.cars.push({k:q.k,mesh:n,L,W:Wd,who:q.who||q.rider||(q.me?'me':''),p:P(q.M),me:q.me?1:0})}
  cur=fr;return p0.apply(this,arguments)};
 if(typeof RIDER==='object'&&RIDER&&RIDER.stand&&!RIDER.stand.__w){const s0=RIDER.stand;RIDER.stand=function(n,M){if(!(typeof MIRRORING!=='undefined'&&MIRRORING)&&M)ppl.push({n,p:[+M[12].toFixed(3),+M[13].toFixed(3),+M[14].toFixed(3)]});return s0.apply(this,arguments)};RIDER.stand.__w=1}
 window.__OVflush=(t)=>{const fr=cur||{ph:null,me:null,cars:[]};fr.t=t;fr.people=ppl;window.__OV.push(fr);cur=null;ppl=[]};
 window.__OVblocks=()=>{const out=[];try{if(typeof BLOCK!=='undefined'&&typeof at==='function')for(const b of BLOCK){const c=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(([s,x])=>{const w=at(s,x,0);return [+w[0].toFixed(3),+w[1].toFixed(3)]});out.push({c,b})}}catch(e){out.push({err:''+e})}return out};
 return 'ok'})()`;
function driver(){
 const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.prof-ov'+process.pid;mkdirSync(prof,{recursive:true});
 const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
 let n=0,buf='',sid;const wait=new Map,logs=[];
 proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300))}});
 const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
 const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400);return r.result?.value};
 return {proc,c,e,logs,prof,set sid(v){sid=v}}}
const D=driver();const timer=setTimeout(()=>{console.log('TIMEOUT');D.proc.kill();rmSync(D.prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||1500)*1000);
try{
 const {targetId}=await D.c('Target.createTarget',{url:'about:blank'});D.sid=(await D.c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await D.c('Page.enable');await D.c('Runtime.enable');
 for(const p of PLAN){
  const OUT=path.join(OUT0,p.name);rmSync(OUT,{recursive:true,force:true});mkdirSync(OUT,{recursive:true});
  await D.c('Emulation.setDeviceMetricsOverride',{width:p.w||960,height:p.h||540,deviceScaleFactor:1,mobile:false});
  const [file,hash]=p.url.split('#');
  await D.c('Page.navigate',{url:'about:blank'});await sleep(800);D.logs.length=0;
  await D.c('Page.navigate',{url:encodeURI('file://'+(file.startsWith('/')?file:path.join(ROOT,file)))+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<500;i++){ok=await D.e('window.ready');if(ok===true||(typeof ok==='string'&&ok.startsWith('failed')))break;await sleep(300)}
  console.log('ready',p.name,ok);await sleep(p.wait??4000);
  // the page's own frame loop is caught and stepped by hand (as ../player/lib.mjs)
  console.log('freeze',await D.e(`(()=>{window.__q=[];window.__TT=performance.now();window.requestAnimationFrame=cb=>{__q.push(cb);return 1};
   window.__adv=(n,ms)=>{for(let i=0;i<n;i++){__TT+=ms;const q=__q;__q=[];for(const cb of q)cb(__TT);if(window.__OVflush)__OVflush(__TT)}return __q.length};
   for(const el of document.querySelectorAll('body *')){if(el.tagName==='CANVAS'||el.querySelector('canvas'))continue;el.style.visibility='hidden'}return 1})()`));
  await sleep(300);
  if(p.setup)console.log('setup',JSON.stringify(await D.e(p.setup)).slice(0,600));
  console.log('tel',await D.e(TEL));
  const steps=(p.steps||[]).slice().sort((a,b)=>a.f-b.f),jit=new Map((p.jitter||[]).map(j=>[j.f,j.ms]));let chunks=[];
  for(let i=0;i<(p.frames||300);i++){
   while(steps.length&&steps[0].f<=i){const s=steps.shift();console.log('step',i,JSON.stringify(await D.e(s.js)).slice(0,+process.env.STEPMAX||400))}
   await D.e(`__adv(1,${jit.get(i)||p.ms||1000/30})`+(p.talk&&i%p.talk===0?';try{STORY&&STORY.S.dialogue.advance()}catch(e){}':''));
   if(p.shoot&&i%p.shoot===0&&i>=(p.shootFrom||0)&&i<(p.shootTo||1e9)){const r=await D.c('Page.captureScreenshot',{format:'jpeg',quality:82});if(r&&r.data)writeFileSync(path.join(OUT,'f'+String(i).padStart(4,'0')+'.jpg'),Buffer.from(r.data,'base64'))}
   if(i%150===149){const v=await D.e('JSON.stringify(__OV.splice(0))');if(typeof v==='string'&&v[0]==='[')chunks.push(...JSON.parse(v))}
   if(p.probe&&i%(p.probeEvery||30)===0)console.log('probe',i,JSON.stringify(await D.e(p.probe)).slice(0,400));
  }
  const v=await D.e('JSON.stringify(__OV.splice(0))');if(typeof v==='string'&&v[0]==='[')chunks.push(...JSON.parse(v));
  const blocks=await D.e('JSON.stringify(window.__OVblocks?__OVblocks():[])');
  writeFileSync(path.join(OUT,'tel.json'),JSON.stringify({meta:{name:p.name,url:p.url,ms:p.ms||1000/30,blocks:JSON.parse(blocks||'[]')},frames:chunks}));
  console.log('frames',chunks.length,'errors',D.logs.slice(0,4));
  if(p.end)console.log('end',JSON.stringify(await D.e(p.end)).slice(0,600));
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);D.proc.kill();await sleep(400);rmSync(D.prof,{recursive:true,force:true})}
