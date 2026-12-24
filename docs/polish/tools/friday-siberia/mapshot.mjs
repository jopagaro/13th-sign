// top-down still of the world map + projection of given campus points (m) to pixels
import {spawn} from 'node:child_process'; import {writeFileSync, readFileSync, rmSync} from 'node:fs';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';
const [out, hash, viewJ, ptsFile, W, H] = process.argv.slice(2);
const PAGE='file://'+encodeURI(ROOT+'/map3d/The-13th-Sign-World-Map.html');
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.prof-map-'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:PAGE+'#'+hash});
 let ok=false;for(let i=0;i<240&&!(ok=await e('!!(window.MAP&&MAP.ready)').catch(()=>false));i++)await sleep(250);
 if(!ok)throw Error('not ready');
 await e(`MAP.view(${viewJ});0`);await sleep(4000);
 const r=await c('Page.captureScreenshot',{format:'png'});writeFileSync(out,Buffer.from(r.data,'base64'));
 console.log("ok",out);


}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
