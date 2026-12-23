// Minimal headless-Chrome (GPU) driver for the clipping audit. Import it from a probe script and run that script through the slot limiter:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/myprobe.mjs
// const B=await open('routes/cancer/The-13th-Sign-Cancer.html#alone&m=saturday&s=solarium'); await B.e('1+1'); await B.shot('docs/polish/shots/clipping/x.png'); await B.close();
import {spawn} from 'node:child_process';import {writeFileSync,rmSync,mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const HERE=path.dirname(fileURLToPath(import.meta.url));export const ROOT=path.resolve(HERE,'../../../..');
const exe=process.env.CHROME_HEADLESS_SHELL||process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function open(page,{w=1280,h=720,ready='window.ready===true',timeout=60000,extraWait=2500}={}){
 const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-libra'+process.pid+'-'+Math.random().toString(36).slice(2,7);mkdirSync(prof,{recursive:true});
 const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
 let n=0,buf='',sid;const wait=new Map,logs=[];
 proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.consoleAPICalled')logs.push(m.params.args.map(a=>a.value??a.description).join(' '));else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text))}});
 const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
 const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
 const close=async()=>{try{proc.kill()}catch{}await sleep(300);rmSync(prof,{recursive:true,force:true})};
 try{
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  const [file,hash]=page.split('#');await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
  const t0=Date.now();while(Date.now()-t0<timeout){if(await e(ready).catch(()=>0))break;await sleep(300)}await sleep(extraWait);
 }catch(err){await close();throw err}
 const key=async(code,type='keyDown',k)=>c('Input.dispatchKeyEvent',{type,code,key:k||code,windowsVirtualKeyCode:0});
 const hold=async(code,ms)=>{await key(code,'keyDown');await sleep(ms);await key(code,'keyUp')};
 const shot=async(file)=>{const r=await c('Page.captureScreenshot',{format:'png'});writeFileSync(path.isAbsolute(file)?file:path.join(ROOT,file),Buffer.from(r.data,'base64'))};
 return {c,e,key,hold,shot,close,logs,proc};
}
