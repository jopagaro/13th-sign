// Usage: node road.mjs <page.html> <outdir> <prefix> '<json shots>'
// shots: [{f:.1}|{s:100}, cam?, eye:[ds,x,z], at:[ds,x,z], fov, n]
// f is a fraction of `finish`; eye/at are offsets from s in road coords (ds along, x across, z up).
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';
const [page,out,prefix,shotsJ]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Log.entryAdded')console.error('LOG',JSON.stringify(m.params.entry).slice(0,300));else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')console.error('CONSOLE',JSON.stringify(m.params.args).slice(0,300));else if(m.method==='Runtime.exceptionThrown')console.error('EXC',JSON.stringify(m.params.exceptionDetails).slice(0,400))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));process.on('SIGTERM',()=>{try{proc.kill()}catch{};process.exit(1)});
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Log.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:pathToFileURL(path.resolve(page)).href+'?test'+(process.env.HASH||'')});
 let ok=0;for(let i=0;i<1000;i++){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(300)}
 console.log('ready',ok,await e('typeof finish!=="undefined"?finish:-1').catch(x=>String(x)));
 if(!ok){console.log('diag',await e('JSON.stringify({d:typeof data,cam:typeof camera,st:document.getElementById("status")?.textContent,title:document.title})'));process.exitCode=2;}
 else await e(`var FREE=null;const camera0=camera;camera=function(...a){FREE?camera0(at(FREE.s+FREE.eye[0],FREE.eye[1],FREE.eye[2]),at(FREE.s+FREE.at[0],FREE.at[1],FREE.at[2]),FREE.fov||55,0,.1):camera0(...a)};
 function snap(o){const s=o.s??Math.round(o.f*finish);const S=fresh();S.s=o.ps??s;S.x=o.x??-1.4;S.b=s+(o.gap??14);S.bx=1.3;S.v=o.v??40;S.time=s/45;S.rpm=5200;S.gear=4;S.tr=[];S.ents=[...S.o];FREE=o.eye?Object.assign({s},o):null;
  paint(21+s/45,S,o.cam||0,'play',true);paint(21+s/45+.01,S,o.cam||0,'play',true);return [s,scene.toDataURL('image/jpeg',.9).split(',')[1]]}0`);
 if(ok)for(const o of JSON.parse(shotsJ)){
  try{if(o.pre)await e(o.pre);const [s,a]=await e('snap('+JSON.stringify(o)+')');const nm=prefix+'-'+(o.n||('s'+String(s).padStart(5,'0')+(o.eye?'f':'')+(o.cam?'c'+o.cam:'')))+'.jpg';writeFileSync(path.join(out,nm),Buffer.from(a,'base64'));console.log('shot',nm)}catch(x){console.log('fail',JSON.stringify(o),String(x).slice(0,300))}
 }
}finally{proc.kill();await sleep(500);rmSync(prof,{recursive:true,force:true})}
