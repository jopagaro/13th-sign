// transitions: a tiny headless-Chrome driver shared by the transitions tools. Run tools through docs/polish/tools/slot.sh.
import {spawn} from 'node:child_process';import {writeFileSync,rmSync} from 'node:fs';
export const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function browser({w=1280,h=720,pre=null}={}){
 const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
 const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.prof-tr'+process.pid+'-'+Math.random().toString(36).slice(2,6);
 const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
 let n=0,buf='';const wait=new Map,logs=[],listeners=[];let sid;
 proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
  if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
  else if(m.method==='Runtime.exceptionThrown')logs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));
  else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')logs.push('ERR '+m.params.args.map(a=>a.value||a.description).join(' ').slice(0,300));
  for(const f of listeners)f(m)}});
 const c=(method,params={},s=sid)=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:s,method,params})+'\0')});
 const {targetId}=await c('Target.createTarget',{url:'about:blank'},undefined);sid=(await c('Target.attachToTarget',{targetId,flatten:true},undefined)).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
 if(pre)await c('Page.addScriptToEvaluateOnNewDocument',{source:pre});
 const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:30000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
 const shot=async(file,q=85)=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:q});writeFileSync(file,Buffer.from(r.data,'base64'))};
 const go=async url=>c('Page.navigate',{url});
 const file=(rel,hash)=>encodeURI('file://'+ROOT+'/'+rel)+(hash?'#'+hash:'');
 const ready=async(ms=120000)=>{const t=Date.now();while(Date.now()-t<ms){if(await e('window.ready===true').catch(()=>0))return (Date.now()-t)/1000;await sleep(200)}return -1};
 const key=async(code,keyName=code,ms=60)=>{await c('Input.dispatchKeyEvent',{type:'keyDown',code,key:keyName,windowsVirtualKeyCode:keyName==='Escape'?27:0});await sleep(ms);await c('Input.dispatchKeyEvent',{type:'keyUp',code,key:keyName,windowsVirtualKeyCode:keyName==='Escape'?27:0})};
 const close=async()=>{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})};
 return {c,e,shot,go,file,ready,key,close,logs,listeners};
}
