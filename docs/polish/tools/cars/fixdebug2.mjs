// Close-ups of every vehicle on one race page. node carshots.mjs <page.html> <hash> <label> <Y> [extraJS]
import {readFileSync} from 'node:fs';const require_dbg=()=>readFileSync(process.env.DEBUG,'utf8');
// Opens with ?test (no run loop), poses the race at distance Y with every opponent placed round the player, and draws take() with the camera taken over.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT=path.join(ROOT,'docs/polish/shots/cars',process.env.SUB||'after');mkdirSync(OUT,{recursive:true});
const [page,hash,label,Y='300',extra='']=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-cars'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')console.log('CONSOLE',JSON.stringify(m.params.args.map(a=>a.value||a.description)).slice(0,500))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const kill=setTimeout(()=>{console.log('timeout');proc.kill('SIGKILL');process.exit(2)},420000);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 let ok=0;for(let i=0;i<300&&!(ok=await e('window.ready===true').catch(()=>0));i++)await sleep(500);
 if(!ok){console.log('not ready',await e('document.body.innerText.slice(0,300)').catch(x=>String(x)));throw Error('not ready')}
 await sleep(1500);
 const views=await e(`(()=>{scene.width=1280;scene.height=720;window.__cam=null;
  const c0=camera;camera=function(at,look,fov,bank,near){const k=window.__cam;return k?c0(k[0],k[1],k[2],0,.05):c0(at,look,fov,bank,near)};
  const Y=${+Y};window.SS=fresh();const S=SS;S.s=Y;S.x=RT.startX;S.v=34;S.time=Y/34;S.yaw=0;if(S.p){S.p.s=Y;S.p.x=RT.startX;S.p.v=34}
  const slots=[[7,1.9],[-7,1.9],[15,-1.0],[-15,2.4],[22,1.9],[-22,-1.0],[29,1.0]];
  S.o.forEach((o,i)=>{const q=slots[i%7];o.s=Y+q[0];o.x=q[1];o.v=34;o.y=0;o.lean=0;o.br=0});
  ${extra}
  const pose=(s,x)=>{const M=surface(s,x,0);return {p:[M[12],M[13],M[14]],f:[M[4],M[5],M[6]],r:[M[0],M[1],M[2]]}};
  const V=(P,a,b,h,lh,fov)=>[add(add(add(P.p,mul(P.f,a)),mul(P.r,b)),[0,0,h]),add(P.p,[0,0,lh]),fov];
  const out=[['chase',null,0]];if(${process.env.MOTION?1:0}){window.__views=[['m-chase',null,0],['m-bumper',null,1],['m-overhead',null,2],['m-cockpit',null,3]];return __views.map(v=>v[0])}const me=pose(Y,RT.startX);
  out.push(['me-34front',V(me,5.6,3.4,1.25,.55,34)],['me-34rear',V(me,-5.8,-3.2,1.4,.6,34)],['me-side',V(me,.2,6.5,.8,.55,34)]);
  S.o.forEach((o,i)=>{const P=pose(o.s,o.x),nm=(o.d.name||('o'+i))+'-'+(o.d.mesh||o.k);out.push([nm+'-34front',V(P,5.4,3.6,1.1,.55,33)],[nm+'-34rear',V(P,-5.6,-3.4,1.3,.6,33)],[nm+'-nose',V(P,3.6,1.5,.75,.5,22)])});
  out.push(['pack-wide',V(me,-14,5,3.5,.8,46)]);
  window.__views=out;return out.map(v=>v[0])})()`);
 console.log(label,views.join(' '));if(process.env.DEBUG){const r=await e(require_dbg());r.forEach((u,i)=>u.startsWith("data:")?writeFileSync(OUT+"/dbg"+i+".jpg",Buffer.from(u.split(",")[1],"base64")):console.log(u));if(0)r.forEach((u,i)=>writeFileSync(OUT+"/dbg"+i+".png",Buffer.from(u.split(",")[1],"base64")));throw Error("debug done")}

 for(let i=0;i<views.length;i++){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(views[i]))continue;
  const url=await e(`(()=>{const v=__views[${i}];__cam=v[1];const mv=${process.env.MOTION?1:0};take(40,SS,v[2]);if(mv){SS.s+=.75;SS.o.forEach(o=>o.s+=.75);SS.time+=.02}take(40.02,SS,v[2]);if(mv){SS.s-=.75;SS.o.forEach(o=>o.s-=.75)}return scene.toDataURL('image/jpeg',.9)})()`);
  writeFileSync(path.join(OUT,label+'-'+views[i].replace(/[^a-z0-9-]/gi,'_')+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
 }
}catch(x){console.log('ERR',x.message)}finally{clearTimeout(kill);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
