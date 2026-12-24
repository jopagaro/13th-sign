// r-feel frame sequences, whole picture (3D + HUD). node seq.mjs <page.html> <hash> <label> <scenario> [cam]
// Opens the page with ?test (no run loop), makes a fresh run, and drives it like main.js loop() does: clock in 1/60 steps, raceStep at 1/120
// while racing, paint(clock) each frame; every EVERY-th frame the scene and the HUD are composited and saved.
// Out: docs/polish/shots/r-feel/<SUB or before>/<label>-<scenario>-<frame>.jpg
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT=path.join(ROOT,'docs/polish/shots/r-feel',process.env.SUB||'before');mkdirSync(OUT,{recursive:true});
const [page,hash,label,scens,CAM='0']=process.argv.slice(2);let scen=scens;
const EVERY=+(process.env.EVERY||6);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-rfeel'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled')console.log('LOG',m.params.args.map(a=>a.value).join(' '))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},900000);
// scenarios. setup: JS run once on S (fresh) with clock T; inp: input by frame f and state S; F frames; from: first frame saved
const SC={
 start:{T:'RT.fly',F:'Math.round((22.6-RT.fly)*60)',setup:'',inp:'({gas:clock>20.6?1:0})'},
 launch:{T:'20.2',F:'150',setup:'',inp:'({gas:1})'},
 pass:{T:'40',F:'200',setup:'S.s=500;S.v=46;S.time=20;S.o.forEach((o,i)=>{o.s=S.s+14+i*30;o.x=S.x+.9;o.v=36});',inp:'({gas:1,left:f>20&&f<60?.6:0,right:f>70&&f<100?.4:0})'},
 draft:{T:'40',F:'180',setup:'S.s=700;S.v=44;S.time=20;S.o.forEach((o,i)=>{o.s=S.s+16+i*30;o.x=S.x;o.v=44});',inp:'({gas:1})'},
 fast:{T:'40',F:'150',setup:'S.s=900;S.v=58;S.time=30;S.o.forEach((o,i)=>{o.s=S.s-300-30*i;o.v=40});',inp:'({gas:1})'},
 finish:{T:'90',F:'600',setup:'S.s=finish-70;S.v=48;S.time=80;S.o.forEach((o,i)=>{o.s=S.s+3+i*4;o.x=-S.x*.9;o.v=47.5});',inp:'({gas:1})'},
 hood:{T:'40',F:'120',cam:4,setup:'S.s=900;S.v=40;S.time=30;S.o.forEach((o,i)=>{o.s=S.s+20+30*i;o.x=S.x+2;o.v=36});',inp:'({gas:1,left:f>40&&f<80?.7:0})'},
 bumper:{T:'40',F:'120',cam:5,setup:'S.s=900;S.v=40;S.time=30;S.o.forEach((o,i)=>{o.s=S.s+20+30*i;o.x=S.x+2;o.v=36});',inp:'({gas:1,left:f>40&&f<80?.7:0})'},
 cockpit:{T:'40',F:'150',cam:3,setup:'S.s=900;S.v=30;S.time=30;S.o.forEach((o,i)=>{o.s=S.s-200;o.v=30});',inp:'({gas:1})'},
 driver:{T:'40',F:'150',setup:'S.s=900;S.v=6;S.time=30;S.o.forEach((o,i)=>{o.s=S.s+5;o.x=S.x+3.2;o.v=6});FEEL.cam=(t,S)=>{const k=min(1,f0()/75);return [at(S.s+2.6-1.2*k,S.x+(k<.5?-.25:1.9),1.3-.2*k),at(S.s-.1,S.x-.2,.95),40,0,.02]};',inp:'({gas:1,left:f>60&&f<100?1:0})'},
 shift:{T:'40',F:'100',setup:'S.s=900;S.v=6;S.time=30;S.o.forEach((o,i)=>{o.s=S.s+5;o.x=S.x+3.2;o.v=6});FEEL.cam=(t,S)=>[at(S.s+1.45,S.x-.05,1.72),at(S.s-.35,S.x-.25,.72),46,0,.02];',inp:'({gas:1})'},
 replay:{T:'60',F:'1500',setup:'S.s=finish-760;S.v=44;S.time=60;S.o.forEach((o,i)=>{o.s=S.s+10+i*6;o.x=-S.x*.8;o.v=43.5});',inp:'({gas:1,left:f%400>200&&f%400<230?.5:0})',replay:1},
 bump:{T:'40',F:'160',setup:'S.s=600;S.v=40;S.time=20;S.o.forEach((o,i)=>{o.s=S.s+1+i*30;o.x=S.x+2.4;o.v=40});',inp:'({gas:1,right:f>10&&f<50?1:0})'},
};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(500);
 if(!ok){console.log('not ready',await e('document.body.innerText.slice(0,300)').catch(x=>String(x)));throw Error('not ready')}
 await sleep(1200);
 if(process.env.DBG){console.log('DBG',JSON.stringify(await e(process.env.DBG)));if(!scens||scens==='none')throw Error('dbg only')}
 for(const scen of scens.split(',')){const sc=SC[scen];window_reset:{}
 const F=await e(`(()=>{scene.width=1280;scene.height=720;phase='play';r=fresh();window.S=r;window.LOGEND=!!${!!process.env.LOGEND};const S=r;window.__el=0;window.__f=0;const f0=()=>window.__f;clock=${sc.T};${sc.setup};
  window.__shot=()=>{const k=document.createElement('canvas');k.width=1280;k.height=720;const g=k.getContext('2d');g.drawImage(scene,0,0,1280,720);g.drawImage(hud,0,0,1280,720);return k.toDataURL('image/jpeg',.88)};
  return ${sc.F}})()`);
 const t0=Date.now();
 for(let f=0;f<F;f++){
  const shoot=f%EVERY===EVERY-1&&f>=(+process.env.FROM||0);
  const url=await e(`(()=>{const S=r,f=${f};window.__f=f;const k=typeof FEEL==='object'&&FEEL.scale?FEEL.scale(S,clock):1;const was=clock;clock+=k/60;
   if(clock>=21){const inp=${sc.inp};let el=window.__el||0;el+=min(.15,clock-max(21,was));if(!S.end||S.end<12){while(el>=1/120){raceStep(S,1/120,inp);el-=1/120}}window.__el=el}
   paint(clock,S,${sc.cam??CAM});if(${shoot}&&window.LOGEND)console.log('END',f,S.end.toFixed(2),FEEL.resultAt(S.end).toFixed(2),RT.mode,!!S.park);return ${shoot}?__shot():null})()`);
  if(url)writeFileSync(path.join(OUT,`${label}-${scen}-${String(f+1).padStart(3,'0')}.jpg`),Buffer.from(url.split(',')[1],'base64'));
 }
 if(sc.replay){const ok=await e('FEEL.replay.start(r)');console.log('replay start',ok,await e('JSON.stringify(FEEL.replay.on)'));
  for(let f=0;f<(+process.env.RPF||2400)&&await e('FEEL.replay.on');f++){const shoot=f%EVERY===EVERY-1;
   const url=await e(`(()=>{FEEL.replay.frame(1/60);return ${shoot}&&FEEL.replay.on?__shot():null})()`);
   if(url)writeFileSync(path.join(OUT,`${label}-replayed-${String(f+1).padStart(4,'0')}.jpg`),Buffer.from(url.split(',')[1],'base64'))}
  console.log('replay over',await e('JSON.stringify({on:FEEL.replay.on,can:FEEL.replay.can(r),end:r.end})'))}
 console.log(label,scen,'done',F,'frames',((Date.now()-t0)/F|0)+' ms/frame',await e('JSON.stringify({s:r.s|0,x:+r.x.toFixed(2),v:+r.v.toFixed(1),end:+r.end.toFixed(2),won:r.won,place:r.place})'));
 }
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
