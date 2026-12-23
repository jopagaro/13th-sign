// motion-npc-routes: opens a page (real time), wraps walkTo to log every scripted walk (who, length, how long it took, whether it got there),
// presses Enter now and then (to advance any line that waits), and prints the log. bash docs/polish/tools/slot.sh node watch.mjs URL SECONDS [js-every-second]
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [url,secs,each]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.profile-npcw'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.exceptionThrown')console.log('EXC',(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));
 else if(m.method==='Runtime.consoleAPICalled'&&/warn|error/.test(m.params.type))console.log('CONSOLE',m.params.type,m.params.args.map(a=>a.value??a.description).join(' ').slice(0,200))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,300);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MON=`(()=>{if(window.__wl)return 1;window.__wl=[];const W0=walkTo;const name=p=>Object.keys(W).find(k=>W[k]===p)||p.model;
 walkTo=function(p,pts,face,run){const L=[[p.s,p.x],...pts];let d=0;for(let i=1;i<L.length;i++)d+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
  const rec={who:name(p),len:+d.toFixed(2),t0:+W.t.toFixed(2),run:!!run,speed:p.speed,pace:p.pace,end:pts[pts.length-1]};window.__wl.push(rec);W0(p,pts,face,run);const g=p.go;
  const k=setInterval(()=>{if(p.go!==g){clearInterval(k);rec.t1=+W.t.toFixed(2);rec.dur=+(rec.t1-rec.t0).toFixed(2);rec.off=+Math.hypot(p.s-rec.end[0],p.x-rec.end[1]).toFixed(2);rec.replaced=!!p.go}},50)};return 1})()`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:640,height:360,deviceScaleFactor:1,mobile:false});
 const [file,hash]=url.split('#');await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
 let ok;for(let i=0;i<200;i++){ok=await e('typeof W!=="undefined"&&typeof walkTo==="function"');if(ok===true)break;await sleep(100)}
 console.log('mon',await e(MON));
 const T=+secs||40;const key=async()=>{for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13})};
 for(let s=0;s<T;s++){await sleep(1000);if(process.env.KEYS&&s%(+process.env.KEYS)===0)await key();if(each){const r=await e(each);if(r!==undefined&&r!==null)console.log('t'+s,typeof r==='string'?r:JSON.stringify(r))}}
 const L=await e('JSON.stringify(window.__wl)');for(const r of JSON.parse(L||'[]'))console.log('WALK',JSON.stringify(r));
}catch(x){console.log('ERR',x)}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
