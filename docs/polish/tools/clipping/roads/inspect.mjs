// Road clipping probe: captures every static world-space vertex buffer the page uploads (hooked before the page runs),
// projects the triangles onto the road (s along, x across, z above the road at s) and reports solid geometry inside the
// car's envelope, low overhead geometry (camera), road-mesh height vs height(s), and missing ground under the kerb.
// Usage: bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads/geo.mjs <page.html> <hash> <outname>
import {spawn} from 'node:child_process';import {writeFileSync,rmSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));const ROOT=path.resolve(HERE,'../../../../..');
const [page,hash,outName]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-roads'+process.pid;mkdirSync(prof,{recursive:true});
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.error('EXC',(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text||'').slice(0,300))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const HOOK=`(()=>{const P=WebGL2RenderingContext.prototype;window.__V=[];let cur=null;
const bv=P.bindVertexArray;P.bindVertexArray=function(v){cur=v;return bv.call(this,v)};
const bd=P.bufferData;P.bufferData=function(t,d,u,...r){try{if(d&&ArrayBuffer.isView(d)&&u===this.STATIC_DRAW){const b=this.getParameter(t===this.ARRAY_BUFFER?this.ARRAY_BUFFER_BINDING:this.ELEMENT_ARRAY_BUFFER_BINDING);
 if(t===this.ARRAY_BUFFER&&d instanceof Float32Array&&d.length>=27&&b)b.__d=d;if(t===this.ELEMENT_ARRAY_BUFFER&&cur)cur.__i=d}}catch(x){}return bd.call(this,t,d,u,...r)};
const vap=P.vertexAttribPointer;P.vertexAttribPointer=function(i,nn,ty,no,st,off){try{if(i===0&&nn===3&&ty===this.FLOAT){const b=this.getParameter(this.ARRAY_BUFFER_BINDING);if(b&&b.__d){const o={d:b.__d,st:(st||12)/4,off:off/4,vao:cur};window.__V.push(o)}}}catch(x){}return vap.call(this,i,nn,ty,no,st,off)};
})();`;
const ANALYSE=`(()=>{const ids=(window.__IDS||[]);return JSON.stringify(ids.map(i=>{const o=window.__V[i];if(!o)return null;const d=o.d,st=o.st,off=o.off,nv=Math.floor((d.length-off)/st);
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let v=0;v<nv;v++)for(let k=0;k<3;k++){const x=d[v*st+off+k];mn[k]=Math.min(mn[k],x);mx[k]=Math.max(mx[k],x)}
return {i,st,off,nv,idx:!!(o.vao&&o.vao.__i),mn:mn.map(x=>+x.toFixed(1)),mx:mx.map(x=>+x.toFixed(1)),v0:Array.from(d.slice(0,st*3)).map(x=>+x.toFixed(3))}}))})()`;

try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:HOOK});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 const t0=Date.now();let ok=0;while(Date.now()-t0<120000){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(500)}
 await sleep(4000);console.log('ready',ok,'buffers',await e('window.__V.length'));
 await e('window.__IDS='+(process.env.IDS||'[]'));const t1=Date.now();const j=await e(ANALYSE);console.log(j);process.exit(0);console.log('analysed in',Date.now()-t1,'ms');
 writeFileSync(path.join(HERE,'out',outName+'.json'),j);const o=JSON.parse(j);console.log(o.id,o.mode,'S',o.S0,o.S1,'tris',o.tris,'samples',o.samp,'body',o.body.length,'cam',o.cam.length,'bufs',o.stats,'small',o.small);
}catch(x){console.error('FAIL',x.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
