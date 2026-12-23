// Parked-car probe (same launcher as geo.mjs): every parked/story car list the page keeps, its footprint against half(s).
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
const ANALYSE=`(()=>{
const H=RT.halfAt||(()=>4.61);const S0=typeof roadStart==='number'?roadStart:0,S1=Math.min(track.length+S0-2,(typeof finish==='number'?finish:1e5)+(RT.stop?RT.stop-finish+60:150));
const T=[];for(let s=S0;s<=S1;s++){const p=at(s,0,0),q=at(s,1,0);T.push([s,p,[q[0]-p[0],q[1]-p[1]]])}
const C=12,G=new Map,key=(x,y)=>Math.floor(x/C)+','+Math.floor(y/C);T.forEach((t,i)=>{const k=key(t[1][0],t[1][1]);(G.get(k)||G.set(k,[]).get(k)).push(i)});
function proj(x,y,z){const cx=Math.floor(x/C),cy=Math.floor(y/C);let best=-1,bd=1e9;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.get((cx+a)+','+(cy+b));if(!L)continue;for(const i of L){const p=T[i][1],dx=x-p[0],dy=y-p[1],dz=(z-p[2])*.5,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;best=i}}}
 if(best<0)return null;const [s,p,l]=T[best];const ll=Math.hypot(l[0],l[1]);const lx=l[0]/ll,ly=l[1]/ll;const tx=-ly,ty=lx;
 const dx=x-p[0],dy=y-p[1];let ds=dx*tx+dy*ty;if(Math.abs(ds)>1.2)ds=Math.sign(ds)*1.2;const s2=s+ds;const P=at(s2,0,0);return [s2,(x-P[0])*lx+(y-P[1])*ly,z-P[2]]}
try{if(typeof parkedInView==='function')parkedInView()}catch(x){}
const lists={};for(const n of ['PARKED','HOME_CARS','PARK_HERE','props','parkedBikes','CARS','BIKES'])try{const v=eval(n);if(v)lists[n]=v}catch(x){}
const out=[];
for(const [n,L] of Object.entries(lists)){const arr=Array.isArray(L)?L:Object.entries(L).map(([k,v])=>Object.assign({name:k},v));
 for(const c of arr){if(!c)continue;if(n==='props'&&!(typeof CARMESH==='object'&&CARMESH[c.kind]))continue;if(n==='CARS'&&!c.show)continue;
  let M=c.M||c.m;if(M&&M.length!==16)M=null;let p=c.q||c.p||(M?[M[12],M[13],M[14]]:null);
  if(!p&&typeof c.s==='number'&&typeof c.x==='number')p=at(c.s,c.x,c.z||0);if(!p&&Array.isArray(c)&&typeof c[1]==='number')p=at(c[1],c[2],c[5]||0);if(!p)continue;
  const bike=c.k==='bike'||c.kind==='996';const hw=bike?.4:.92,hl=bike?1.05:2.3;
  let cl=1e9,sAt=null,xs=[];const pts=[[0,0]];for(const a of [-1,0,1])for(const b of [-1,1])pts.push([b*hw,a*hl]);for(const a of [-1,1])pts.push([0,a*hl]);
  for(const [u,w] of pts){let q;if(M)q=[M[12]+M[0]*u+M[4]*w,M[13]+M[1]*u+M[5]*w,M[14]+M[2]*u+M[6]*w];else q=[p[0],p[1],p[2]];const P=proj(q[0],q[1],q[2]+.5);if(!P||Math.abs(P[2])>4)continue;const c2=Math.abs(P[1])-H(P[0]);if(c2<cl){cl=c2;sAt=P}}
  if(sAt&&cl<1.4)out.push({list:n,name:c.name||c.mesh||c.kind||c[0],s:+sAt[0].toFixed(1),x:+sAt[1].toFixed(2),half:+H(sAt[0]).toFixed(2),clear:+cl.toFixed(2),zrel:+sAt[2].toFixed(2),show:c.show,lot:c.lot})}}
return JSON.stringify({id:RT.id,lists:Object.fromEntries(Object.entries(lists).map(([k,v])=>[k,Array.isArray(v)?v.length:Object.keys(v).length])),out:out.sort((a,b)=>a.clear-b.clear)})})()`;

try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 const t0=Date.now();let ok=0;while(Date.now()-t0<120000){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(500)}
 await sleep(4000);console.log('ready',ok);
 const t1=Date.now();const j=await e(ANALYSE);console.log('analysed in',Date.now()-t1,'ms');
 writeFileSync(path.join(HERE,'out',outName+'.parked.json'),j);const o=JSON.parse(j);console.log(o.id,JSON.stringify(o.lists));for(const x of o.out)console.log(JSON.stringify(x));
}catch(x){console.error('FAIL',x.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
