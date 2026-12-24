// w3-farworld: far views of the observatory page (its own engine; camera held through its talking camera T). From the repo root, inside the slot limiter:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/farworld/page.mjs <page.html#hash> <outdir> '<views json>' 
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
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 const [file,hash]=page.split('#');await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,file))+(hash?'#'+hash:'')});
 let t0=Date.now();for(let i=0;i<400&&!await e('window.ready===true').catch(()=>0);i++)await sleep(300);
 console.log('ready after',(Date.now()-t0)/1000,'s');
 if(pre)console.log('pre',await e(pre).catch(x=>String(x).slice(0,300)));
 // views: [name, x, y, z (page metres: x east, y north, the dome's middle at 0,0, the terrace at z 0), bearing (0 north, clockwise), pitch, fov]
 for(const [vn,x,y,z,brg,pitch,fov,js] of views){if(js)await e(js);
  await e(`(()=>{const b=${brg}*Math.PI/180,p=${pitch}*Math.PI/180;window.__c={eye:[${x},${y},${z}],at:[${x}+Math.sin(b)*Math.cos(p)*100,${y}+Math.cos(b)*Math.cos(p)*100,${z}+Math.sin(p)*100],fov:${fov}*Math.PI/180};camera=()=>window.__c;return 1})()`);
  await sleep(2600);const rr=await c('Page.captureScreenshot',{format:'jpeg',quality:84});const f=path.join(OUT,vn+'.jpg');writeFileSync(f,Buffer.from(rr.data,'base64'));console.log('shot',path.relative(ROOT,f));
 }
 console.log('fw',await e('typeof FARWORLD==="object"?JSON.stringify(FARWORLD.stats):"none"').catch(x=>String(x).slice(0,200)));
 if(errs.length)console.log('ERRORS',errs.slice(0,6).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
