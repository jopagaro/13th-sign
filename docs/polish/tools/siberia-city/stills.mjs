// siberia-city: still frames of the drive at road metres, the page's own chase camera (take()), one page load.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/siberia-city/stills.mjs <page.html> <hash> '<jobs json>' <out folder> [js after ready]
// jobs: [{n:'name', s:metre, x:lateral (default 2.2), b:Aria's metre (default s+14), js:'js before the frame', cam:[[px,py,pz],[lx,ly,lz],fov] world camera}]
import {spawn} from 'node:child_process';import {rmSync,writeFileSync,mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,hash,list,out,pre='0']=process.argv.slice(2);const jobs=JSON.parse(list);mkdirSync(out,{recursive:true});
const W=+(process.env.W||1280),H=+(process.env.H||720);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-scs'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(m.params.exceptionDetails).slice(0,400))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+(page.startsWith('/')?page:path.join(ROOT,page)))+'#'+hash});
 let ok=0;for(let i=0;i<900;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready');
 await sleep(1500);await e(`(()=>{try{phase='play';paused=true;changed=false}catch(x){}return 1})()`);console.log('pre:',JSON.stringify(await e(pre)));
 for(const j of jobs){
  await e(`(()=>{${j.js||''};const S=fresh();S.s=${j.s};S.x=${j.x??2.2};S.v=25;S.time=${j.s}/25;S.b=${j.b??j.s+16};S.bx=${j.bx??2.2};S.by=0;S.lean=0;if(S.o&&S.o[0]){S.o[0].s=S.b;S.o[0].x=S.bx;S.o[0].v=25}
   window.__cam0=window.__cam0||camera;${j.cam?`const C=${typeof j.cam==='string'?j.cam:JSON.stringify(j.cam)};camera=function(p,l,f,b,nr){return __cam0(C[0],C[1],C[2]||40,0,.1)};`:'camera=__cam0;'}
   r=S;clock=60;for(let i=0;i<3;i++)take(60+i/60,S,0);return 1})()`);
  const s=await c('Page.captureScreenshot',{format:'jpeg',quality:90});writeFileSync(path.join(out,j.n+'.jpg'),Buffer.from(s.data,'base64'));
 }
 console.log('post:',JSON.stringify(await e(process.env.POST||'0').catch(x=>String(x))));
 if(errs.length)console.log('ERRORS',errs.slice(0,4).join('\n'));
}catch(err){console.log('ERR',err.message,errs.slice(0,3).join('\n'))}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
