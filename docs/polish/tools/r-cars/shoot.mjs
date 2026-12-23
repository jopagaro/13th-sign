// r-cars: race-situation stills of the 911 and every rival, one car at a time, on one race page.
// node shoot.mjs <page.html> <hash> <label> <Y> [outdir]   env: ONLY (regex of view names), PAINTS (JS run after load, may set o.d.paint)
// Opens with ?test, puts the player at Y and the opponents either round it (grid) or alone (each car's own views), draws take() with the camera taken over.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';
const [page,hash,label,Y='400',outdir='before']=process.argv.slice(2);
const OUT=path.isAbsolute(outdir)?outdir:path.join(ROOT,'docs/polish/shots/r-cars',outdir);mkdirSync(OUT,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-rcars'+process.pid;
const W=+(process.env.W||1280),H=+(process.env.H||720);
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')console.log('CONSOLE',JSON.stringify(m.params.args.map(a=>a.value||a.description)).slice(0,500))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},600000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 const url=page.startsWith('/')?page:path.join(ROOT,page);
 await c('Page.navigate',{url:encodeURI('file://'+url)+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(500);
 if(!ok){console.log('not ready',await e('document.body.innerText.slice(0,300)').catch(x=>String(x)));throw Error('not ready')}
 await sleep(1500);
 const views=await e(`(()=>{scene.width=${W};scene.height=${H};window.__cam=null;
  const c0=camera;camera=function(at,look,fov,bank,near){const k=window.__cam;return k?c0(k[0],k[1],k[2],0,.05):c0(at,look,fov,bank,near)};
  const Y=${+Y};window.SS=fresh();const S=SS;S.s=Y;S.x=RT.startX;S.v=30;S.time=Y/30;S.yaw=0;if(S.p){S.p.s=Y;S.p.x=RT.startX;S.p.v=30}
  S.o.forEach(o=>{o.v=30;o.y=0;o.lean=0;o.br=0});
  ${process.env.PAINTS||''}
  const pose=(s,x)=>{const M=surface(s,x,0);return {p:[M[12],M[13],M[14]],f:[M[4],M[5],M[6]],r:[M[0],M[1],M[2]]}};
  const V=(P,a,b,h,la,lb,lh,fov)=>[add(add(add(P.p,mul(P.f,a)),mul(P.r,b)),[0,0,h]),add(add(add(P.p,mul(P.f,la)),mul(P.r,lb)),[0,0,lh]),fov];
  // where each car stands for a view: 'grid' two columns ahead of the player; otherwise the one car at Y (the player beside it for w2w), the rest far off
  window.__place=(who,how)=>{const far=Y+400;
   if(how==='grid'){S.s=Y;S.x=-1.3;S.o.forEach((o,i)=>{o.s=Y+7.5*(1+(i>>1));o.x=i%2?-1.3:1.3;o.br=1});return}
   S.s=who<0?Y:how==='w2w'?Y-.6:Y-45;S.x=who<0?-1.3:how==='w2w'?1.6:14;
   S.o.forEach((o,i)=>{o.br=0;if(i===who){o.s=Y;o.x=-1.3}else{o.s=S.s-120-i*10;o.x=0}})};
  const out=[['grid','grid',-1,P=>V(P,-11,0,3.4,14,0,.4,46)],['grid-low','grid',-1,P=>V(P,-5.5,2.6,.9,12,-.5,.6,40)]];
  const who=[[-1,'911']].concat(S.o.map((o,i)=>[i,(o.d.name||'o'+i)+'-'+(o.d.mesh||o.k)]));
  for(const [i,nm] of who){
   out.push([nm+'-chase','one',i,P=>V(P,-6.2,0,1.75,3,0,.6,52)],
    [nm+'-w2w','w2w',i,P=>V(P,-3.2,1.55,1.05,6,-.4,.55,60)],
    [nm+'-rear34','one',i,P=>V(P,-4.4,2.8,1.0,0,0,.55,38)],
    [nm+'-front34','one',i,P=>V(P,4.6,2.9,1.0,0,0,.5,36)],
    [nm+'-close','one',i,P=>V(P,2.6,1.75,.7,.6,.3,.45,42)],
    [nm+'-wheel','one',i,P=>V(P,1.25,2.0,.45,1.25,.8,.33,34)],
    [nm+'-side','one',i,P=>V(P,0,6.2,.75,0,0,.55,36)],
    [nm+'-tail','one',i,P=>V(P,-3.6,.5,.9,0,0,.6,34)])}
  window.__views=out;return out.map(v=>v[0])})()`);
 console.log(label,views.length,'views');
 for(let i=0;i<views.length;i++){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(views[i]))continue;
  const url=await e(`(()=>{const v=__views[${i}];__place(v[2],v[1]);const t=v[2]<0?null:SS.o[v[2]];const P=(()=>{const s=t?t.s:SS.s,x=t?t.x:SS.x,M=surface(s,x,0);return {p:[M[12],M[13],M[14]],f:[M[4],M[5],M[6]],r:[M[0],M[1],M[2]]}})();
   __cam=v[3](P);
   // MOVE: drive the last 10 frames up to this place at 30 m/s first, so what remembers motion (light streaks, fx) has a past
   if(${process.env.MOVE?1:0}){const dt=1/60,s0=SS.s,o0=SS.o.map(o=>o.s);for(let f=-10;f<0;f++){SS.s=s0+30*dt*f;SS.o.forEach((o,i)=>o.s=o0[i]+30*dt*f);take(40+f*dt,SS,0)}SS.s=s0;SS.o.forEach((o,i)=>o.s=o0[i])}
   take(40,SS,0);if(!${process.env.MOVE?1:0})take(40.02,SS,0);return scene.toDataURL('image/jpeg',.9)})()`);
  writeFileSync(path.join(OUT,label+'-'+views[i].replace(/[^a-z0-9-]/gi,'_')+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
 }
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
