// w3-farworld: far views of a road page. From the repo root, inside the slot limiter:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/farworld/page.mjs <page.html#hash> <outdir> '<views json>' [pre-js]
// views: [[name, s, bearing (page compass degrees, 0 = +y, clockwise), eye height over the road (m), pitch (deg), fov, x (m right of the road)]]
// The player is held at s (so the page's chunks and fog are those of that place) and the camera is put at the road there.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT=process.cwd();const [page,outd,viewsS,pre]=process.argv.slice(2);const views=JSON.parse(viewsS);const OUT=path.resolve(ROOT,outd);mkdirSync(OUT,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-fwp'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push('console: '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,500));
 else if(m.method==='Runtime.exceptionThrown')errs.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,800))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:20000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const e0=e;const eT=(x,ms=30000)=>Promise.race([e0(x),new Promise((_,j)=>setTimeout(()=>j(Error('page busy > '+ms/1000+' s')),ms))]);
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 const [file,hash]=page.split('#');await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
 let t0=Date.now();let busy=0;for(let i=0;i<300&&!await eT('window.ready===true').catch(x=>{busy++;return 0});i++){if(busy>3){console.log('page never answers (busy)');break}await sleep(300)}
 console.log('ready after',(Date.now()-t0)/1000,'s');
 if(pre)console.log('pre',await e(pre).catch(x=>String(x).slice(0,300)));
 await e(`(()=>{
  // the engine's camera() (racekit/engine.js), set again just before the page draws its world, whatever the story's own camera did
  window.__setCam=(p,l,fov,near=.3)=>{nearZ=near;eye=p;fwd=unit(sub(l,eye));right=unit(cross(fwd,up));topV=cross(right,fwd);const [a,b,c]=right,[d,e2,f]=topV,[g,h,i]=fwd;focus=1/tan(fov*PI/360);
   VP=mm([focus*.5625,0,0,0,0,focus,0,0,0,0,1.00002,1,0,0,-near*2,0],[a,d,g,0,b,e2,h,0,c,f,i,0,-dot(right,eye),-dot(topV,eye),-dot(fwd,eye),1])};
  const d0=drawEnvironment;drawEnvironment=function(s,x,...a){if(window.__cam){window.__setCam(...window.__cam);s=window.__S;x=window.__X||0}return d0.call(this,s,x,...a)};
  window.__hold=setInterval(()=>{if(window.__S!=null&&typeof r==='object'&&r){r.s=window.__S;r.x=window.__X||0;r.v=0;if('vel' in r)r.vel=0}},5);return 1})()`);
 for(const [vn,s,brg,h,pitch,fov,x] of views){
  const v=await e(`(()=>{window.__S=${s};window.__X=${x||0};const p=at(${s},${x||0},${h});const b=${brg}*Math.PI/180,pt=${pitch||0}*Math.PI/180;window.__cam=[p,[p[0]+Math.sin(b)*Math.cos(pt)*100,p[1]+Math.cos(b)*Math.cos(pt)*100,p[2]+Math.sin(pt)*100],${fov||55}];return p.map(Math.round)})()`).catch(x=>String(x).slice(0,200));
  await sleep(2600);const rr=await c('Page.captureScreenshot',{format:'jpeg',quality:84});const f=path.join(OUT,vn+'.jpg');writeFileSync(f,Buffer.from(rr.data,'base64'));console.log('shot',path.relative(ROOT,f),JSON.stringify(v))}
 if(errs.length)console.log('ERRORS',errs.slice(0,6).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
