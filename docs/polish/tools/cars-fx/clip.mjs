// Frame sequences of the player's car in motion (cars-fx). node clip.mjs <page.html> <hash> <label> <scenario,...> [Y]
// Opens the page with ?test (no run loop), puts a fresh race at distance Y, steps raceStep at 1/120 with a scripted input and draws take()
// at 60 frames a second, saving every EVERY-th frame from each camera in CAMS (chase = the game's own chase camera, side, rear, front, low).
// Out: docs/polish/shots/cars-fx/<SUB or before>/<label>-<scenario>-<cam>-<frame>.jpg
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT=path.join(ROOT,'docs/polish/shots/cars-fx',process.env.SUB||'before');mkdirSync(OUT,{recursive:true});
const [page,hash,label,scen,Y='300']=process.argv.slice(2);
const CAMS=(process.env.CAMS||'chase,side').split(','),EVERY=+(process.env.EVERY||8);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-carsfx'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled')console.log('LOG',m.params.args.map(a=>a.value).join(' '))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},600000);
// scenarios: start speed, frames, input by frame (f) and state (S)
const SC={
 launch:{v:0,F:150,inp:'({gas:1})'},
 brake:{v:52,F:130,inp:'f<25?{gas:1}:f<100?{brake:1}:{}'},
 drift:{v:34,F:140,inp:'f<20?{gas:1}:f<95?{gas:1,slide:1,right:1}:{gas:1,left:.4}'},
 turn:{v:38,F:120,inp:'f<15?{gas:1}:f<80?{gas:1,left:1}:{gas:1,right:1}'},
 scrape:{v:36,F:120,inp:'f<10?{gas:1}:{gas:1,right:1}'},
 rail:{v:38,F:90,inp:'f<4?{gas:1}:{gas:1,right:.7}'},
 fast:{v:56,F:120,inp:'({gas:1,boost:f>40})'},
 lift:{v:44,F:120,inp:'f<50?{gas:1}:f<90?{}:{gas:1}'},
 idle:{v:0,F:90,inp:'({})'},
};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(500);
 if(!ok){console.log('not ready',await e('document.body.innerText.slice(0,300)').catch(x=>String(x)));throw Error('not ready')}
 await sleep(1500);
 await e(`(()=>{scene.width=1280;scene.height=720;window.__cam=null;
  const c0=camera;camera=function(at,look,fov,bank,near){const k=window.__cam;return k?c0(k[0],k[1],k[2],0,.05):c0(at,look,fov,bank,near)};
  window.__view=(S,cam)=>{if(cam==='chase')return null;const oi=+(cam.match(/[0-9]+$/)||[-1])[0],O=S.o[oi],M=O?surface(O.s,O.x,O.y||0):surface(S.s,S.x,S.yaw);cam=cam.replace(/[0-9]+$/,'');const p=[M[12],M[13],M[14]],f=[M[4],M[5],M[6]],r=[M[0],M[1],M[2]];
   const V=(a,b,h,lh,fov,la=0)=>[add(add(add(p,mul(f,a)),mul(r,b)),[0,0,h]),add(add(p,mul(f,la)),[0,0,lh]),fov];
   return cam==='side'?V(.3,5.2,.75,.5,36):cam==='rear'?V(-5.4,-2.6,.9,.55,38,-.4):cam==='front'?V(5.6,2.8,1.0,.55,36):cam==='low'?V(-3.8,1.9,.32,.45,48,-1):cam==='wheel'?V(-.2,2.6,.45,.32,30,.8):null};
  return 1})()`);
 for(const name of scen.split(',')){const sc=SC[name];
  await e(`(()=>{window.SS=fresh();const S=SS;S.s=${+Y};S.x=${process.env.X||'RT.startX'};S.v=${sc.v};S.time=1;S.yaw=0;if(S.p){S.p.s=S.s;S.p.x=S.x;S.p.v=S.v}
   S.o.forEach((o,i)=>{o.s=S.s+${process.env.OPP||'-400-30*i'};o.x=o.d.lane||0;o.v=S.v});window.__f=0;window.__T=40;return 1})()`);
  for(let f=0;f<sc.F;f++){
   const shoot=f%EVERY===EVERY-1&&f>=(+process.env.FROM||0)&&f<(+process.env.TO||1e9);
   const urls=await e(`(()=>{const S=SS,f=${f};const inp=${sc.inp};raceStep(S,1/120,inp);raceStep(S,1/120,inp);__T+=1/60;const out=[];
    for(const cam of ${JSON.stringify(CAMS)}){__cam=__view(S,cam);take(__T,S,0);if(${shoot})out.push(scene.toDataURL('image/jpeg',.88))}
    return out})()`);
   if(process.env.DBGF&&f%4===0)console.log('F',f,await e(process.env.DBGF));
   if(shoot)CAMS.forEach((cam,i)=>writeFileSync(path.join(OUT,`${label}-${name}-${cam}-${String(f+1).padStart(3,'0')}.jpg`),Buffer.from(urls[i].split(',')[1],'base64')));
  }
  if(process.env.DBG)console.log('DBG',await e(process.env.DBG));
  console.log(label,name,'done',await e('JSON.stringify({s:SS.s|0,x:+SS.x.toFixed(2),v:+SS.v.toFixed(1)})'));
 }
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
