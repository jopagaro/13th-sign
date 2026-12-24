// motion-hood film driver (copy of ../acting/film.mjs): a page on a virtual clock, stepped by hand at exactly 1/30 s, every frame shot, then an mp4 at 30 fps (real time).
//   bash docs/polish/tools/slot.sh node docs/motion/tools/acting/film.mjs job.json before|after [only-name] [page-override]
// job: [{name, url, ready?, wait? (ms real), setup? (js), warm? (frames stepped unshot, 1/30 s), until? (js; warm stops when true), maxWarm?,
//        each? (js every frame), cam? (js every frame before the shot), n (frames shot), probe? (js logged every 15 frames), keys? [[frame,code]]}]
import {spawn,execFileSync} from 'node:child_process';import {writeFileSync,readFileSync,mkdirSync,rmSync,existsSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [jobf,when='before',only,override]=process.argv.slice(2);const JOBS=JSON.parse(readFileSync(jobf,'utf8')).filter(j=>!only||only==='-'||j.name===only);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.profile-act'+process.pid;
const CLOCK=`(()=>{const rn=performance.now.bind(performance),rAF=window.requestAnimationFrame.bind(window),dn=Date.now,sT=window.setTimeout.bind(window);let manual=false,vt=0,d0=0,q=[],tq=[];
performance.now=()=>manual?vt:rn();Date.now=()=>manual?d0+vt:dn();
window.setTimeout=(f,ms,...a)=>{if(!manual)return sT(f,ms,...a);const id=1e6+Math.random()*1e9|0;tq.push({at:vt+(+ms||0),f,a,id});return id};
const cT=window.clearTimeout.bind(window);window.clearTimeout=id=>{const i=tq.findIndex(t=>t.id===id);if(i>=0)tq.splice(i,1);else cT(id)};
window.requestAnimationFrame=cb=>{if(manual){q.push(cb);return q.length}return rAF(t=>{if(manual)q.push(cb);else cb(t)})};
window.__manual=()=>{vt=rn();d0=dn()-vt;manual=true;return 1};
window.__tick=ms=>{vt+=ms;for(let k=0;k<50;k++){const due=tq.filter(t=>t.at<=vt);if(!due.length)break;for(const t of due){tq.splice(tq.indexOf(t),1);try{t.f(...t.a)}catch(e){console.error(e)}}}const c=q;q=[];for(const f of c){try{f(vt)}catch(e){console.error(e)}}return c.length}})()`;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map,logs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')logs.push('ERR '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const timer=setTimeout(()=>{console.log('TIMEOUT');proc.kill();rmSync(prof,{recursive:true,force:true});process.exit(2)},(+process.env.LIMIT||900)*1000);
const key=async code=>{const k=code==='Space'?' ':code.replace(/^Key/,'').toLowerCase();for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,code,key:k,windowsVirtualKeyCode:code==='Space'?32:k.toUpperCase().charCodeAt(0)})};
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:CLOCK});
 for(const J of JOBS){
  const WH=J.when||when,OUT=path.join(ROOT,'docs/motion/shots/hood',WH,J.name);rmSync(OUT,{recursive:true,force:true});mkdirSync(OUT,{recursive:true});
  const url=J.when?J.url:(override||J.url);const [file,hash]=url.split('#');
  await c('Page.navigate',{url:'about:blank'});await sleep(600);
  await c('Page.navigate',{url:encodeURI('file://'+(path.isAbsolute(file)?file:path.join(ROOT,file)))+(hash?'#'+hash:'')});
  let ok;for(let i=0;i<400;i++){ok=await e(J.ready||'window.ready');if(ok===true)break;await sleep(300)}
  console.log('ready',J.name,ok);await sleep(J.wait??4000);
  if(J.setup)console.log('setup',JSON.stringify(await e(J.setup)).slice(0,600));
  if(J.real)await sleep(J.real);
  await e('__manual()');const dt=1000/30;
  let w=0;const maxW=J.maxWarm??(J.warm||0);
  for(;w<maxW;w++){if(J.until&&w%(J.uEvery||10)===0&&await e(J.until)===true)break;if(!J.until&&w>=(J.warm||0))break;await e(`__tick(${dt})`);if(J.each)await e(J.each);if(J.keysWarm&&w%J.keysWarm===J.keysWarm-1)await key(J.warmKey||'KeyE')}
  console.log('warm',w,J.until?await e(J.until):'');if(J.setup2)console.log('setup2',JSON.stringify(await e(J.setup2)).slice(0,600));
  const N=J.n||150,K=new Map((J.keys||[]).map(([f,k])=>[f,k]));
  for(let k=0;k<N;k++){await e(`__tick(${dt})`);if(J.each)await e(J.each);if(K.has(k))await key(K.get(k));if(J.keyEvery&&k%J.keyEvery===J.keyEvery-1)await key(J.key||'KeyE');
   if(J.cam)await e(J.cam);await e('__tick(0.001)');
   const r=await c('Page.captureScreenshot',{format:'jpeg',quality:82});if(r&&r.data)writeFileSync(path.join(OUT,String(k).padStart(4,'0')+'.jpg'),Buffer.from(r.data,'base64'));
   if(J.probe&&k%15===0)console.log('f'+k,JSON.stringify(await e(J.probe)).slice(0,500))}
  console.log('done',J.name,N);if(logs.length)console.log(logs.splice(0).slice(0,8).join('\n'));
  try{execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','30','-i',path.join(OUT,'%04d.jpg'),'-vf','scale=640:360','-c:v','libx264','-pix_fmt','yuv420p','-crf','22',path.join(ROOT,'docs/motion/shots/hood',WH,J.name+'.mp4')])}catch(x){console.log('ffmpeg',String(x).slice(0,200))}
 }
}catch(x){console.log('ERR',x)}finally{clearTimeout(timer);proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
