// eli-look: open a page headless (?test), wait for window.ready, run setup, then each shot expression (it returns a JPEG's base64, or a data URL); saved as <out>-<name>.jpg.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/eli-look/shot.mjs <page> <hash> <out prefix> '<setup>' name='<expr>' ...
import {spawn} from 'node:child_process';import {rmSync,writeFileSync} from 'node:fs';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';const [PAGE,hash,OUT,SETUP,...SH]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-eli'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--enable-unsafe-swiftshader','--allow-file-access-from-files','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.consoleAPICalled'&&/error/.test(m.params.type))errs.push(m.params.type+': '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,300));
 else if(m.method==='Runtime.exceptionThrown')errs.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,400))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:120000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:+(process.env.W||1280),height:+(process.env.H||720),deviceScaleFactor:1,mobile:false});
 const t0=Date.now();await c('Page.navigate',{url:encodeURI('file://'+ROOT+'/'+PAGE)+(process.env.NOTEST?'':'?test')+(hash?'#'+hash:'')});
 let ok=false;for(let i=0;i<600;i++){if(await e("window.ready===true").catch(()=>0)){ok=true;break}await sleep(200)}
 console.log('ready',ok,'after',(Date.now()-t0)/1000,'s');await sleep(+(process.env.WAIT||3000));
 if(SETUP)console.log('setup',JSON.stringify(await e(SETUP).catch(x=>String(x).slice(0,600))).slice(0,600));
 for(const s of SH){const k=s.indexOf('=');const name=s.slice(0,k),x=s.slice(k+1);
  try{let v=await e(x);if(v==='SCREEN'){await sleep(400);v=(await c('Page.captureScreenshot',{format:'jpeg',quality:92})).data}
   if(typeof v!=='string'||v.length<1000){console.log(name,'->',JSON.stringify(v).slice(0,300));continue}
   writeFileSync(OUT+'-'+name+'.jpg',Buffer.from(v.replace(/^data:image\/\w+;base64,/,''),'base64'));console.log('saved',OUT+'-'+name+'.jpg')}catch(x){console.log(name,'ERR',String(x).slice(0,400))}}
 if(errs.length)console.log('ERRORS\n'+[...new Set(errs)].slice(0,12).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
