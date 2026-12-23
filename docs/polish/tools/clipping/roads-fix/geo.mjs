// Road clipping probe: captures every static world-space vertex buffer the page uploads (hooked before the page runs),
// projects the triangles onto the road (s along, x across, z above the road at s) and reports solid geometry inside the
// car's envelope, low overhead geometry (camera), road-mesh height vs height(s), and missing ground under the kerb.
// Usage: bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads/geo.mjs <page.html> <hash> <outname>
import {spawn} from 'node:child_process';import {writeFileSync,rmSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));const ROOT=path.resolve(HERE,'../../../../..');
const [page,hash,outName,outDir]=process.argv.slice(2);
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
 if(t===this.ARRAY_BUFFER&&d instanceof Float32Array&&d.length>=27&&b)b.__d=d;if(t===this.ARRAY_BUFFER&&d instanceof Uint8Array&&d.byteOffset%4===0&&d.byteLength>=112&&b){b.__d=new Float32Array(d.buffer,d.byteOffset,d.byteLength>>2);b.__u8=d}if(t===this.ELEMENT_ARRAY_BUFFER&&cur)cur.__i=d}}catch(x){}return bd.call(this,t,d,u,...r)};
const vap=P.vertexAttribPointer;P.vertexAttribPointer=function(i,nn,ty,no,st,off){try{if(i===0&&nn===3&&ty===this.FLOAT){const b=this.getParameter(this.ARRAY_BUFFER_BINDING);if(b&&b.__d){const o={d:b.__d,st:(st||12)/4,off:off/4,vao:cur,u8:b.__u8};window.__V.push(o)}}}catch(x){}return vap.call(this,i,nn,ty,no,st,off)};
})();`;
const ANALYSE=`(()=>{
const __f=new Float32Array(1),__u=new Uint32Array(__f.buffer);const H=RT.halfAt||(()=>4.61);const S0=typeof roadStart==='number'?roadStart:0,S1=Math.min(track.length+S0-2,(typeof finish==='number'?finish:1e5)+(RT.stop?RT.stop-finish+60:150));
// road samples every metre
const T=[];for(let s=S0;s<=S1;s++){const p=at(s,0,0),q=at(s,1,0);T.push([s,p,[q[0]-p[0],q[1]-p[1]]])}
const C=12,G=new Map,key=(x,y)=>Math.floor(x/C)+','+Math.floor(y/C);
T.forEach((t,i)=>{const k=key(t[1][0],t[1][1]);(G.get(k)||G.set(k,[]).get(k)).push(i)});
function proj(x,y,z){const cx=Math.floor(x/C),cy=Math.floor(y/C);let best=-1,bd=1e9;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.get((cx+a)+','+(cy+b));if(!L)continue;for(const i of L){const p=T[i][1],dx=x-p[0],dy=y-p[1],dz=(z-p[2])*.5,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;best=i}}}
 if(best<0)return null;const [s,p,l]=T[best];const ll=Math.hypot(l[0],l[1]);const lx=l[0]/ll,ly=l[1]/ll;const tx=-ly,ty=lx; // along = perpendicular of lateral
 const dx=x-p[0],dy=y-p[1];let ds=dx*tx+dy*ty;if(Math.abs(ds)>1.2)ds=Math.sign(ds)*1.2;const s2=s+ds;const P=at(s2,0,0);
 return [s2,(x-P[0])*lx+(y-P[1])*ly,z-P[2]]}
const body={},cam={},surf={},edge={},stats=[];const halfCache=new Map;const half=s=>{const k=Math.round(s);let v=halfCache.get(k);if(v===undefined){v=H(k);halfCache.set(k,v)}return v};
let tris=0,samp=0;
for(const [bi,o] of window.__V.entries()){
 const d=o.d,st=o.st,off=o.off,nv=Math.floor((d.length-off)/st);if(nv<3)continue;
 let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;for(let v=0;v<nv;v+=Math.max(1,nv>>8)){const x=d[v*st+off],y=d[v*st+off+1];mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y)}
 const diag=Math.hypot(mxx-mnx,mxy-mny);const idx=o.vao&&o.vao.__i;const u8=o.u8||(st===7?new Uint8Array(d.buffer,d.byteOffset,d.byteLength):null);const kindOf=u8&&st===7?(v=>u8[v*28+27]):st===9?(v=>{const f=d[v*st+8];if(f>=0&&f<1000&&Math.abs(f-Math.round(f))<1e-3)return Math.round(f);__f[0]=f;return __u[0]>>>24}):(v=>-1);
 stats.push({bi,nv,st,diag:Math.round(diag),idx:!!idx});if(diag<12)continue;
 const quad=!!o.u8&&!idx;const nt=idx?Math.floor(idx.length/3):quad?Math.floor(nv/4)*2:Math.floor(nv/3),V=t=>{if(idx)return idx[t];if(quad){const q=Math.floor(t/6),k=t%6;return q*4+[0,1,2,0,2,3][k]}return t};
 for(let t=0;t<nt;t++){const a=V(3*t),b=V(3*t+1),cc=V(3*t+2);if(a>=nv||b>=nv||cc>=nv)continue;
  const A=[d[a*st+off],d[a*st+off+1],d[a*st+off+2]],B=[d[b*st+off],d[b*st+off+1],d[b*st+off+2]],Cc=[d[cc*st+off],d[cc*st+off+1],d[cc*st+off+2]];
  const cx=(A[0]+B[0]+Cc[0])/3,cy=(A[1]+B[1]+Cc[1])/3,cz=(A[2]+B[2]+Cc[2])/3;
  const e1=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),e2=Math.hypot(Cc[0]-B[0],Cc[1]-B[1],Cc[2]-B[2]),e3=Math.hypot(A[0]-Cc[0],A[1]-Cc[1],A[2]-Cc[2]),me=Math.max(e1,e2,e3);
  if(!(me<400))continue;
  // quick reject: centroid far from every road sample
  const gx=Math.floor(cx/C),gy=Math.floor(cy/C),R=Math.ceil((me*.7+14)/C);let near=false;
  for(let i=-R;i<=R&&!near;i++)for(let j=-R;j<=R;j++)if(G.has((gx+i)+','+(gy+j))){near=true;break}
  if(!near)continue;tris++;const kind=kindOf(a);
  const m=Math.min(70,Math.max(1,Math.ceil(me/.45)));
  for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,w=j/m,z0=1-u-w;
   const x=A[0]*z0+B[0]*u+Cc[0]*w,y=A[1]*z0+B[1]*u+Cc[1]*w,z=A[2]*z0+B[2]*u+Cc[2]*w;samp++;
   const P=proj(x,y,z);if(!P)continue;const [s,lx,zr]=P;if(s<S0+2||s>S1-2)continue;const hf=half(s),ax=Math.abs(lx),bin=Math.round(s/2)*2,side=lx<0?-1:1;
   if(zr>.18&&zr<1.35&&ax<hf+.95){const k=bin+'|'+side+'|'+kind;const r=body[k]||(body[k]={s:bin,side,kind,cl:9,zmin:9,zmax:-9,buf:bi,n:0});if(ax-hf<r.cl){r.wx=+x.toFixed(1);r.wy=+y.toFixed(1);r.lx=+lx.toFixed(2)}r.cl=Math.min(r.cl,ax-hf);r.zmin=Math.min(r.zmin,zr);r.zmax=Math.max(r.zmax,zr);r.n++}
   if(zr>1.6&&zr<3.1&&ax<hf+1.3){const k=bin+'|'+side+'|'+kind;const r=cam[k]||(cam[k]={s:bin,side,kind,cl:9,zmin:9,buf:bi,n:0});r.cl=Math.min(r.cl,ax-hf);r.zmin=Math.min(r.zmin,zr);r.n++}
   if(ax<hf-.4&&Math.abs(zr)<.7){const r=surf[bin]||(surf[bin]={s:bin,n0:0,n:0,lo:9,hi:-9,near:9});r.n++;if(Math.abs(zr)<.06)r.n0++;r.lo=Math.min(r.lo,zr);r.hi=Math.max(r.hi,zr);if(Math.abs(zr)<Math.abs(r.near))r.near=zr}
   if(ax>=hf+.1&&ax<=hf+.95&&zr>-.45&&zr<.18){const k=bin+'|'+side;edge[k]=(edge[k]||0)+1}
  }}
}
const hs=[];for(let s=S0;s<=S1;s+=2)hs.push([s,+half(s).toFixed(2)]);
return JSON.stringify({id:RT.id,mode:RT.mode,S0,S1,finish:typeof finish==='number'?finish:null,tris,samp,stats:stats.filter(x=>x.diag>=12).length,small:stats.filter(x=>x.diag<12).length,
 body:Object.values(body),cam:Object.values(cam),surf:Object.values(surf),edge,hs,tunnels:RT.tunnels})})()`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:HOOK});
 await c('Page.navigate',{url:encodeURI('file://'+path.join(ROOT,page))+'?test#'+hash});
 const t0=Date.now();let ok=0;while(Date.now()-t0<120000){if(await e('window.ready===true').catch(()=>0)){ok=1;break}await sleep(500)}
 await sleep(4000);console.log('ready',ok,'buffers',await e('window.__V.length'));
 const t1=Date.now();const j=await e(ANALYSE);console.log('analysed in',Date.now()-t1,'ms');
 writeFileSync(path.join(outDir||path.join(HERE,'out'),outName+'.json'),j);const o=JSON.parse(j);console.log(o.id,o.mode,'S',o.S0,o.S1,'tris',o.tris,'samples',o.samp,'body',o.body.length,'cam',o.cam.length,'bufs',o.stats,'small',o.small);
}catch(x){console.error('FAIL',x.message)}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
