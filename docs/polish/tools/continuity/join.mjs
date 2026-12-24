// continuity-joins: shoot a page hand-off the way the game makes it. node join.mjs <jobs.json> [only-name]   (run through docs/polish/tools/slot.sh)
// A job: {name, url: page A + story hash (repo-relative), end: how A gets to its end, b: [ms after B's held picture is let go, ...], wait: s}
//  end.kind 'race'  : a racekit page: skips the crane shot, puts the player 'jump' m before the finish ahead of the field and drives him on to the line
//                     with a centre-keeping pilot; the page's own finish, roll-up, talk and hand-off follow.
//  end.kind 'drive' : the same for a cruise (follows the leader to the park bay).
//  end.kind 'js'    : end.js is evaluated once the page is ready (after end.delay ms); it should bring the step to its end.
//  end.kind 'none'  : the page ends by itself (a cine).
// A's hand-off is caught at Sign13._env.go: the held picture Sign13.join stored is saved as <name>-A.jpg, a full screenshot as <name>-Afull.jpg,
// then the browser goes on to the next page exactly as the game would (the same tab, so held.js shows the picture), and B is shot at
// <name>-B0.jpg (its first live frame, the held picture taken away) and <name>-B<ms>.jpg after.
import {spawn} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.resolve(ROOT,process.env.OUTDIR||'docs/polish/shots/continuity/raw');mkdirSync(OUT,{recursive:true});
const JOBS=JSON.parse(readFileSync(process.argv[2],'utf8')).filter(j=>!process.argv[3]||process.argv[3].split(',').includes(j.name));
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profjoin'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;const logs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')logs.push('ERR '+m.params.args.map(a=>a.value||a.description).join(' ').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async nm=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:85});writeFileSync(path.join(OUT,nm+'.jpg'),Buffer.from(r.data,'base64'));console.log('shot',nm)};
const ready=async(tries=400)=>{for(let i=0;i<tries;i++){const v=await e('window.ready').catch(()=>0);if(v===true)return 1;await sleep(300)}return 0};
const PILOT=`window.__auto=r=>{if(r.end)return {};const s=r.s,h=typeof heading==='function'?(heading(s+16)-heading(s-1))*2.7:0;const tx=window.__tx??-1.4;const d=Math.max(-1,Math.min(1,(tx-r.x)*.45-.14*(r.vel||0)+h));return {left:Math.max(0,-d),right:Math.max(0,d),gas:r.v<(window.__vmax||32)?1:0,brake:r.v>(window.__vmax||32)+4?.5:0}};
 if(!window.__wrapped){window.__wrapped=1;const rs=raceStep;raceStep=function(q,h,a){return rs(q,h,window.__auto&&q===r?window.__auto(q):a)}}`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 for(const job of JOBS){
  logs.length=0;const [file,hash]=job.url.split('#');await c('Page.navigate',{url:'about:blank'});await sleep(600);
  await e('sessionStorage.clear()').catch(()=>0);
  await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
  const okA=await ready();console.log(job.name,'A ready',okA);if(!okA){console.log(job.name,'LOGS',logs.join('\n'));continue}
  await sleep(job.settle||2500);
  await e(`(()=>{window.__went=null;const S=window.Sign13;if(S&&S._env){S._env.go=u=>{window.__went=u}}return !!(S&&S._env)})()`).then(v=>console.log('hooked',v));
  const end=job.end||{kind:'none'};
  if(end.kind==='race'||end.kind==='drive'){
   await e(PILOT);if(end.vmax)await e('window.__vmax='+end.vmax);if(end.tx!=null)await e('window.__tx='+end.tx);
   // through the crane shot to the start
   for(let i=0;i<120;i++){const k=await e('typeof clock!=="undefined"&&phase==="play"?clock:-99').catch(()=>-99);if(k>=21)break;if(k>-99&&k<20.5)await e('clock=20.5').catch(()=>0);await sleep(250)}
   const j=end.jump??90;const fin=await e('typeof finish==="number"?finish:0').catch(()=>0);if(!(fin>0&&fin<1e6)){console.log('no finite finish: no jump');end.kind='skip'}
   if(end.kind==='race')await e(`(()=>{r.s=finish-${j};r.x=window.__tx??-1.4;r.v=30;r.time=Math.max(r.time,${end.time||80});(r.o||[]).forEach((o,i)=>{o.s=r.s-14-9*i;o.v=26;if(o.p)o.p.s=o.s});return [r.s|0,finish]})()`).then(v=>console.log('jumped',v)).catch(x=>console.log('jumperr',String(x).slice(0,200)));
   else if(end.kind==='drive')await e(`(()=>{r.s=finish-${j};r.v=12;(r.o||[]).forEach((o,i)=>{o.s=r.s+30+12*i;o.v=12});return [r.s|0,finish]})()`).then(v=>console.log('jumped',v)).catch(x=>console.log('jumperr',String(x).slice(0,200)));
  }else if(end.kind==='js'){await sleep(end.delay||0);try{console.log('endjs',JSON.stringify(await e(end.js)).slice(0,300))}catch(x){console.log('endjs err',String(x).slice(0,300))}}
  // shots along the way (e.g. the last seconds)
  let went=null,forced=0;const t0=Date.now(),lim=(job.wait||120)*1000;let k=0;
  while(Date.now()-t0<lim){went=await e('window.__went').catch(()=>null);if(went)break;await sleep(400);
   if(job.force!=null&&!forced&&Date.now()-t0>job.force*1000){forced=1;console.log(job.name,'forcing the step to its end',await e('(()=>{const S=Sign13,s=S.mission.step();S.goal&&S.goal();S.mission.complete(undefined,{force:true});return s&&s.id})()').catch(x=>String(x).slice(0,200)))}
   if(job.every&&(++k)%Math.round(job.every/400)===0)await shot(job.name+'-Aw'+String(Math.round((Date.now()-t0)/1000)).padStart(3,'0'));
   if(job.poke)await e(job.poke).catch(()=>0)}
  if(!went){console.log(job.name,'NO HAND-OFF in',job.wait||120,'s',await e(job.diag||'JSON.stringify({step:Sign13.mission.step()&&Sign13.mission.step().id,r:typeof r!=="undefined"?{s:r.s|0,end:r.end,v:r.v}:0})').catch(x=>String(x)));await shot(job.name+'-Astuck');console.log('LOGS',[...new Set(logs)].slice(0,8).join('\n'));continue}
  console.log(job.name,'went',went.slice(0,120),forced?'(forced)':'');if(forced)writeFileSync(path.join(OUT,job.name+'-FORCED.txt'),'A was forced to its end with Sign13.mission.complete()\n');
  await shot(job.name+'-Afull');
  for(let i=0;i<30;i++){const img=await e(`(()=>{try{const d=JSON.parse(sessionStorage.getItem('s13.held')||'null');return d&&d.img}catch(e){return null}})()`);if(img){writeFileSync(path.join(OUT,job.name+'-A.jpg'),Buffer.from(img.split(',')[1],'base64'));console.log('held saved');break}await sleep(200)}
  if(logs.length)console.log(job.name,'A LOGS',[...new Set(logs)].slice(0,6).join('\n'));logs.length=0;
  if(job.noB)continue;
  await e('location.href=window.__went');await sleep(800);
  const okB=await ready();console.log(job.name,'B ready',okB);
  if(job.bpilot){await e(PILOT).catch(x=>console.log('bpilot err',String(x).slice(0,200)));await e('window.__tx='+(job.btx??2.3)+';window.__vmax='+(job.bvmax||22)).catch(()=>0)}
  if(job.bpre){try{await e(job.bpre)}catch(x){console.log('bpre err',String(x).slice(0,200))}}
  // B's own first live picture: wait until held.js lets go (or 6 s), then take the held picture away at once
  for(let i=0;i<40;i++){const g=await e('!window.S13HELD||window.S13HELD.gone||!document.getElementById("s13-held")').catch(()=>1);if(g)break;await sleep(150)}
  await e('(()=>{const h=document.getElementById("s13-held");if(h)h.remove();return 1})()').catch(()=>0);
  await shot(job.name+'-B0');
  let last=0;for(const ms of job.b||[2500]){await sleep(ms-last);last=ms;await e('(()=>{const h=document.getElementById("s13-held");if(h)h.remove();return 1})()').catch(()=>0);await shot(job.name+'-B'+ms)}
  if(job.bjs){try{console.log('bjs',JSON.stringify(await e(job.bjs)).slice(0,job.bjsMax||400))}catch(x){console.log('bjs err',String(x).slice(0,200))}}
  if(logs.length)console.log(job.name,'B LOGS',[...new Set(logs)].slice(0,6).join('\n'));
 }
}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
