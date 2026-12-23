// node shoot.mjs <page relative to repo#hash> <name> '<plan json>'
// plan: {times:[s after ready...], drive:[metres...], pilot:'routes/x/pilot.js', views:[[name,eye,at,fov]] , w,h}
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync,rmSync,readFileSync,existsSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..'),OUT=path.join(ROOT,'docs/polish/shots/valley/'+(process.env.SUB||'after')+'');mkdirSync(OUT,{recursive:true});
const [page,name,planS]=process.argv.slice(2);const plan=JSON.parse(planS||'{}');const W=plan.w||1280,H=plan.h||720;
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[],logs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push('console: '+JSON.stringify(m.params.args.map(a=>a.value)).slice(0,600));else if(m.method==='Runtime.consoleAPICalled')logs.push(m.params.args.map(a=>a.value).join(' '));else if(m.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(m.params.exceptionDetails).slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async tag=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:85});const f=path.join(OUT,name+'-'+tag+'.jpg');writeFileSync(f,Buffer.from(r.data,'base64'));console.log('shot',f)};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 await c('Profiler.enable');await c('Profiler.setSamplingInterval',{interval:500});await c('Profiler.start');
 const [file,hash]=page.split('#');let t0=Date.now();await c('Page.navigate',{url:encodeURI('file://'+(file.startsWith('/')?file:path.join(ROOT,file)))+(plan.q||'')+(hash?'#'+hash:'')});
 for(let i=0;i<600&&!await e('window.ready===true').catch(()=>0);i++)await sleep(100);
 console.log('ready after',(Date.now()-t0)/1000,'s');
 const {profile}=await c('Profiler.stop');
 const byId=new Map(profile.nodes.map(n=>[n.id,n]));const self=new Map();const dt=profile.timeDeltas;
 for(let i=0;i<profile.samples.length;i++){const n=byId.get(profile.samples[i]);const f=n.callFrame;const k=(f.functionName||'(anon)')+':'+f.lineNumber;self.set(k,(self.get(k)||0)+(dt[i]||0))}
 // inclusive: walk parents
 const par=new Map();for(const n of profile.nodes)for(const ch of n.children||[])par.set(ch,n.id);
 const inc=new Map();for(let i=0;i<profile.samples.length;i++){let id=profile.samples[i];const seen=new Set();while(id){const f=byId.get(id).callFrame;const k=(f.functionName||'(anon)')+':'+f.lineNumber;if(!seen.has(k)){seen.add(k);inc.set(k,(inc.get(k)||0)+(dt[i]||0))}id=par.get(id)}}
 const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>(v/1000|0)+'ms '+k).join('\n');
 console.log('--- logs\n'+logs.slice(0,80).join('\n'));
 console.log('--- self\n'+top(self,40));console.log('--- inclusive\n'+top(inc,60));
 if(errs.length)console.log('ERRORS',errs.slice(0,5).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
