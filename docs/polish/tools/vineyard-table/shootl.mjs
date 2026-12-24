// node shoot.mjs <page relative to repo#hash> <name> '<plan json>'
// plan: {times:[s after ready...], drive:[metres...], pilot:'routes/x/pilot.js', views:[[name,eye,at,fov]] , w,h}
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync,readFileSync,existsSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.join(ROOT,'docs/polish/shots/vineyard-table/'+(process.env.SUB||'after')+'');mkdirSync(OUT,{recursive:true});
const [planS,...pairs]=process.argv.slice(2);const plan=JSON.parse(planS||'{}');const name='t';let OUTD=OUT;const W=plan.w||1280,H=plan.h||720;
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push('console: '+JSON.stringify(m.params.args.map(a=>a.value)).slice(0,600));else if(m.method==='Runtime.consoleAPICalled'&&process.env.LOGS)console.log('log',JSON.stringify(m.params.args.map(a=>a.value)).slice(0,200));else if(m.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(m.params.exceptionDetails).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async tag=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:85});mkdirSync(OUTD,{recursive:true});const f=path.join(OUTD,name+'-'+tag+'.jpg');writeFileSync(f,Buffer.from(r.data,'base64'));console.log('shot',f)};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 for(const pr of pairs){const i=pr.indexOf('=');const sub=pr.slice(0,i),page=pr.slice(i+1);OUTD=path.join(ROOT,'docs/polish/shots/vineyard-table/'+sub);console.log('###',sub);
 const [file,hash]=page.split('#');await c('Page.navigate',{url:encodeURI('file://'+(file.startsWith('/')?file:path.join(ROOT,file)))+(plan.q||'')+(hash?'#'+hash:'')});
 let t0=Date.now();for(let i=0;i<300&&!await e('window.ready===true').catch(()=>0);i++)await sleep(300);
 console.log('ready after',(Date.now()-t0)/1000,'s',await e('window.ready'));
 if(plan.pre)console.log('pre',await e(plan.pre).catch(x=>String(x)));
 if(plan.pilot)await e(readFileSync(path.join(ROOT,plan.pilot),'utf8')+';window.__pil=setInterval(()=>{try{if(typeof phase!=="undefined"&&phase!=="menu"&&!r.end)action=pilot(r)}catch(e){}},30);1').catch(x=>console.log('pilot err',String(x).slice(0,200)));
 let last=0;for(const t of plan.times||[]){await sleep((t-last)*1000);last=t;if(plan.probe)console.log(t,await e(plan.probe).catch(x=>String(x).slice(0,200)));await shot('t'+String(t).padStart(3,'0'))}
 for(const m of plan.drive||[]){
  const res=await e(`(()=>{const T=${m}<=1?${m}*finish:${m};let k=0;while(r.s<T&&!r.end&&k<120*300){raceStep(r,1/120,pilot(r));k++;if(typeof clock!=='undefined')clock+=1/120}return [r.s|0,finish|0,!!r.end]})()`).catch(x=>String(x).slice(0,200));
  await sleep(1500);console.log('drive',m,res);await shot('d'+String(m).replace('0.','').padStart(4,'0'))}
 if(plan.views&&plan.views.length){await e(`(()=>{const c0=camera;window.__c0=c0;camera=function(a,l,f,b,nr){const k=window.__cam;return k?(typeof cam0==='function'?cam0:c0)(k[0],k[1],k[2],0,.3):c0(a,l,f,b,nr)};if(typeof openingCamera==='function'){const o0=openingCamera;openingCamera=function(...x){const k=window.__cam;return k?{eye:k[0],at:k[1],f:k[2]}:o0(...x)}}return 1})()`);
  for(const [vn,eye,look,fov] of plan.views){await e(`window.__cam=[${plan.atfn||'at'}(...${JSON.stringify(eye)}),${plan.atfn||'at'}(...${JSON.stringify(look)}),${fov||50}];0`);await sleep(1800);await shot('v-'+vn)}}
 for(const [js,tag,ms] of plan.steps||[]){console.log('step',tag,await e(js).catch(x=>String(x).slice(0,200)));await sleep(ms||1800);await shot('s-'+tag)}
 if(plan.post)console.log('post',await e(plan.post).catch(x=>String(x).slice(0,400)));
 if(errs.length){console.log('ERRORS',errs.slice(0,5).join('\n'));errs.length=0}}
 if(errs.length)console.log('ERRORS',errs.slice(0,5).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
