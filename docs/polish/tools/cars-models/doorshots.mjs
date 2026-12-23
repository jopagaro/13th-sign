// Door openings of a parked car on a race page, frame by frame. node doorshots.mjs <page.html> <hash> <label> <setupJS> [qs]
// setupJS runs in the page with q (0..1, how far open) in scope and must return {c, open(q)} or set window.__car = {q:[s,x,z], h, open:q=>{}}.
// Writes docs/polish/shots/cars-models/doors/<label>-<view>-<q>.jpg from two cameras round the car's left door.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT=path.join(ROOT,'docs/polish/shots/cars-models/doors');mkdirSync(OUT,{recursive:true});
const [page,hash,label,setup,qs='0,.35,.7,1']=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-doors'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text)}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},400000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+(path.isAbsolute(page)?page:path.join(ROOT,page)))+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(500);
 if(!ok)throw Error('not ready');await sleep(1500);
 console.log(label,await e(`(()=>{scene.width=1280;scene.height=720;window.__cam=null;
  const c0=camera;camera=function(at,look,fov,bank,near){const k=window.__cam;return k?c0(k[0],k[1],k[2],0,.05):c0(at,look,fov,bank,near)};
  ${setup};const C=window.__car;window.SS=fresh();SS.s=C.s;SS.x=C.x;SS.v=0;SS.time=0;
  const M=C.M||mm(tr(C.q),rz(-C.h)),P=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];
  window.__views=[['l34',[P(-4.2,3.0,1.7),P(-.7,-.1,.75),40]],['lrear',[P(-3.4,-3.6,2.3),P(-.8,.2,.7),40]],['top',[P(-2.2,.2,4.6),P(-.6,.1,.6),46]]];
  return JSON.stringify(C.q)})()`));
 for(const q of qs.split(',').map(Number))for(const v of ['l34','lrear','top']){
  const url=await e(`(()=>{__car.open(${q});const v=__views.find(w=>w[0]==='${v}');__cam=v[1];take(40,SS,0);take(40.02,SS,0);return scene.toDataURL('image/jpeg',.88)})()`);
  writeFileSync(path.join(OUT,`${label}-${v}-${q}.jpg`),Buffer.from(url.split(',')[1],'base64'))}
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
