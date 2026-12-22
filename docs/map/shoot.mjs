// Photographs of the school from the game itself, for the posters' bottom row (out/game-<day|night>-<n>-<caption>.png).
// Opens the race pages in a hidden headless Chrome, waits for them, takes over the race camera (camera() in racekit/engine.js) and
// shoots each view. Campus coordinates as in docs/CAMPUS.md; Keep Up's world is campus (x, y) -> (-1 - x, -65 - y) + at(0); the Regents' page has its own campusPt()
// (its road leaves by the forecourt, east), and its opening camera is replaced too. Both from the packed pages' own at().
//   node docs/map/shoot.mjs            (needs Playwright's chrome-headless-shell, or CHROME_HEADLESS_SHELL=/path/to/it)
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..'),OUT=path.join(HERE,'out');mkdirSync(OUT,{recursive:true});
const SHOTS=[
 ['routes/keep-up/The-13th-Sign-Keep-Up.html#alone&m=friday&s=keep-up',[['night-1','Keep Up, Friday 11 PM: the grid on the lane outside the Lodge Gate, the school behind',[28,-150,48],[0,-40,6],42,1.5]]],
 ['routes/regents/The-13th-Sign-The-Regents.html#alone&m=saturday&s=regents',[['day-1','The Regents page by day: the forecourt and the start of the avenue from above, where the drive from the car park arrives (the new front exit)',[40,-34,38],[95,-6,0],55,1]],'regents'],
];
const exe=process.env.CHROME_HEADLESS_SHELL||process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof=path.join(OUT,'.profile'+process.pid);
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const CAPS={};let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
 for(const [page,views,frame] of SHOTS){
  const [file,hash]=page.split('#');await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+'#'+hash});
  for(let i=0;i<150&&!await e('window.ready===true').catch(()=>0);i++)await sleep(300);await sleep(2500);
  await e(`(()=>{const o=at(0);window.CW=${frame==='regents'?'campusPt':'(X,Y,Z=0)=>[-1-X+o[0],-65-Y+o[1],Z+o[2]]'};for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';
   if(window.visible){const v=visible;visible=function(){return v().filter(c=>!c.blend)}}
   if(typeof openingCamera==='function')openingCamera=()=>{const k=window.__cam;return k?{eye:CW(...k[0]),at:CW(...k[1]),f:k[2]}:{eye:CW(60,-48,40),at:CW(100,-6,2),f:50}};const c0=camera;camera=function(at,look,fov,bank,near){const k=window.__cam;return k?c0(CW(...k[0]),CW(...k[1]),k[2],0,1):c0(at,look,fov,bank,near)};
   scene.width=1600;scene.height=900;return 1})()`);
  for(const [name,cap,at,look,fov,gain] of views){
   await e(`window.__cam=${JSON.stringify([at,look,fov])};document.querySelector('canvas').style.filter='brightness(${gain})';0`);await sleep(2200);
   const r=await c('Page.captureScreenshot',{format:'png'});writeFileSync(path.join(OUT,'game-'+name+'.png'),Buffer.from(r.data,'base64'));CAPS['game-'+name+'.png']=cap;console.log('shot',name)}
 }
writeFileSync(path.join(OUT,'game.json'),JSON.stringify(CAPS,null,1))
}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
