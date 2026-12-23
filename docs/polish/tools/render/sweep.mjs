// Render audit: drive the chase camera along a race page from s0 to s1 and list every chunk of scenery that pops in (enters the draw list
// because of its draw distance `far` or its stretch `from`/`to`, not because the camera turned towards it), with how big it is on screen then.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/render/sweep.mjs <page.html> <hash> <s0> <s1> [ds=2] [kind=day|ku]
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,hash,s0,s1,ds='2',kind='day']=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-sweep'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails));return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 let ok=0;for(let i=0;i<200;i++){ok=await e('window.ready===true').catch(()=>0);if(ok)break;await sleep(300)}
 if(!ok)throw Error('not ready');await sleep(1000);
 const res=await e(`(()=>{const out=[],ix=new Map(chunks.map((c,i)=>[c,i]));let prev=null;const K='${kind}';
  for(let s=${s0};s<${s1};s+=${ds}){const S=fresh();S.s=s;S.x=-1.37;S.b=s+10;S.bx=1.3;S.v=39;take(40,S,0);
   const air=K==='ku'?airAt(s):null,list=K==='ku'?visibleChunks(air,chunks,0):visible(),now=new Set(list.map(c=>ix.get(c)));
   if(prev)for(const c of list){const i=ix.get(c);if(prev.has(i)||c.blend)continue;const e_=sub(c.c,eye),D=hypot(...e_),z=dot(e_,fwd),far=K==='ku'?(c.far||air[1]+25):c.far;
    const why=Math.abs(s-c.from)<=${ds}+1?'from':(D-c.rad>far-${ds}*3)?'far':'view';if(why==='view')continue;
    const dd=Math.max(0,D-c.rad),px=Math.round(Math.min(c.rad,40)/Math.max(dd,1)*focus*360),fog=K==='ku'?+(Math.min(1,Math.max(0,(dd-7)/(air[1]-7)))).toFixed(2):+((1-Math.exp(-Math.pow(dd*dayAir[0],1.25)))*dayAir[2]).toFixed(2);if(fog>=.8||z<-c.rad)continue;
    out.push({s,i,why,D:Math.round(D-c.rad),far:Math.round(far),rad:Math.round(c.rad),px,fog,n:c.n})}
   prev=now}
  return out})()`);
 console.log(JSON.stringify({pops:res.length}));for(const r of res)console.log(JSON.stringify(r));
}catch(err){console.log('ERR',err.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
