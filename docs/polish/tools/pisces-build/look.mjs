// pisces-build: stills along the rebuilt Long Way Home. node look.mjs <outdir> '<jobs json: [[name,s,back,up,ahead,x,fov]]>'
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync} from 'node:fs';import path from 'node:path';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';const [outd,jobsS,extra]=process.argv.slice(2);const jobs=JSON.parse(jobsS);const OUT=path.resolve(outd);mkdirSync(OUT,{recursive:true});
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-pb'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type))errs.push(m.params.type+': '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400));
 else if(m.method==='Runtime.exceptionThrown')errs.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,600))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:20000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 if(process.env.PRE){await c('Page.enable');await c('Page.addScriptToEvaluateOnNewDocument',{source:process.env.PRE})}
 await c('Page.navigate',{url:encodeURI('file://'+ROOT+'/routes/pisces/The-13th-Sign-Pisces.html')+'#alone&m=sunday&s=long-way-home'});
 const t0=Date.now();for(let i=0;i<400;i++){if(await e('window.ready===true').catch(()=>0))break;await sleep(300)}
 console.log('ready after',(Date.now()-t0)/1000,'s');
 await e(`(()=>{
  window.__setCam=(p,l,fov,near=.3)=>{nearZ=near;eye=p;fwd=unit(sub(l,eye));right=unit(cross(fwd,up));topV=cross(right,fwd);const [a,b,c]=right,[d,e2,f]=topV,[g,h,i]=fwd;focus=1/tan(fov*PI/360);
   VP=mm([focus*.5625,0,0,0,0,focus,0,0,0,0,1.00002,1,0,0,-near*2,0],[a,d,g,0,b,e2,h,0,c,f,i,0,-dot(right,eye),-dot(topV,eye),-dot(fwd,eye),1])};
  const c0=camera;camera=function(...a){if(window.__cam){const q=window.__cam;return c0(q[0],q[1],q[2],0,.3)}return c0(...a)};
  window.__veil=typeof WARP==='object'&&WARP.veil?WARP.veil.style.opacity:'none';setInterval(()=>{if(typeof WARP==='object'&&WARP.veil)WARP.veil.style.display='none'},50);   // skip-race's veil stays up in headless (see report)
  window.__hold=setInterval(()=>{if(window.__S!=null&&typeof r==='object'&&r){r.s=window.__S;r.x=window.__X||0;r.v=0;if('vel' in r)r.vel=0;for(const o of r.o||[]){o.s=window.__S+14;o.x=1.6;o.v=0}}},5);return 1})()`);
 console.log('veil at start',await e('window.__veil'));
 if(extra)console.log('extra',await e(extra).catch(x=>String(x)));
 for(const [nm,s,brg=null,upz=3.2,pitch=0,x=0,fov=62] of jobs){
  const v=await e(`(()=>{window.__S=${s};window.__X=${x};const p=at(${s},${x},${upz});const h=${brg===null?'heading('+s+')':'heading('+s+')+'+brg+'*Math.PI/180'},pt=${pitch}*Math.PI/180;const l=[p[0]+Math.sin(h)*Math.cos(pt)*100,p[1]+Math.cos(h)*Math.cos(pt)*100,p[2]+Math.sin(pt)*100];window.__cam=[p,l,${fov}];
    let k=typeof tagAt==='function'?tagAt(${s}).leg:'';return {leg:k,clock:typeof clockAt==='function'?clockAt(${s}):0,zr:+height(${s}).toFixed(1)}})()`).catch(x=>String(x).slice(0,200));
  await sleep(2200);const rr=await c('Page.captureScreenshot',{format:'jpeg',quality:82});const f=path.join(OUT,nm+'.jpg');writeFileSync(f,Buffer.from(rr.data,'base64'));console.log('shot',nm,JSON.stringify(v))}
 if(errs.length)console.log('ERRORS\n'+[...new Set(errs)].slice(0,12).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
