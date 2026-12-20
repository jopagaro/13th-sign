// Put at the very top of a web page: records, per scene, every vertex buffer, vertex layout, shader program, uniform value and picture the page gives WebGL,
// and which program draws which layout with which pictures. Read back with __cap.summary() and __cap.* helpers (dump_walk.mjs).
(()=>{const P=WebGL2RenderingContext.prototype,C=globalThis.__cap={bufs:{},lay:{},progs:{},uni:{},tex:{},draws:{}};let n=0;
const id=o=>o?(o.__cid||(o.__cid=++n)):0,tag=()=>globalThis.__tag||'page';
const cur={ab:null,vao:null,prog:null,unit:0,units:{}};
function wrap(name,f){const g=P[name];P[name]=function(...a){f.apply(this,a);return g.apply(this,a)}}
wrap('bindBuffer',function(t,b){if(t===this.ARRAY_BUFFER)cur.ab=b});
wrap('bindVertexArray',function(v){cur.vao=v});
wrap('bufferData',function(t,d){if(t!==this.ARRAY_BUFFER||!cur.ab||!d||!d.buffer)return;const u=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);if(u.length<36*3)return;C.bufs[id(cur.ab)]={tag:tag(),data:u.slice()}});
wrap('vertexAttribPointer',function(i,sz,ty,no,st,of){const v=id(cur.vao);(C.lay[v]=C.lay[v]||{tag:tag(),a:{}}).a[i]={buf:id(cur.ab),sz,ty,no,st,of}});
wrap('shaderSource',function(sh,src){sh.__src=src});
wrap('attachShader',function(p,sh){(p.__sh=p.__sh||[]).push(sh)});
wrap('linkProgram',function(p){C.progs[id(p)]={tag:tag(),src:(p.__sh||[]).map(s=>s.__src)}});
const gul=P.getUniformLocation;P.getUniformLocation=function(p,nm){const l=gul.call(this,p,nm);if(l){l.__n=nm;l.__p=id(p)}return l};
for(const f of Object.getOwnPropertyNames(P).filter(f=>/^uniform(1|2|3|4|Matrix)/.test(f)))wrap(f,function(l,...a){if(!l||!l.__n)return;const v=a.map(x=>x&&x.length!==undefined?Array.from(x):x);C.uni[l.__p+'/'+l.__n]={f,v}});
wrap('useProgram',function(p){cur.prog=p});
wrap('activeTexture',function(u){cur.unit=u-this.TEXTURE0});
wrap('bindTexture',function(t,x){cur.units[cur.unit]=x});
function keep(src,w,h,layer){const t=cur.units[cur.unit];if(!t)return;const r=t.__pics=t.__pics||{};let s=src;
 if(src&&src.buffer&&w&&h)s={raw:new Uint8Array(src.buffer,src.byteOffset,src.byteLength).slice(),w,h};r[layer||0]=s;C.tex[id(t)]={tag:t.__tag||(t.__tag=tag()),t}}
wrap('texImage2D',function(...a){const src=a[a.length-1];if(a.length>=9)keep(src,a[3],a[4],0);else keep(src,src&&src.width,src&&src.height,0)});
wrap('texSubImage2D',function(...a){const src=a[a.length-1];if(a.length>=9&&a[2]===0&&a[3]===0)keep(src,a[4],a[5],0);else if(a.length<9&&a[2]===0&&a[3]===0)keep(src,src.width,src.height,0)});
wrap('texSubImage3D',function(...a){const src=a[a.length-1];keep(src,a[5],a[6],a[4])});
function draw(mode,first,count){const p=id(cur.prog),v=id(cur.vao),k=p+'/'+v;if(C.draws[k])return;const u={};for(const [i,t] of Object.entries(cur.units))if(t)u[i]=id(t);C.draws[k]={tag:tag(),p,v,mode,first,count,units:u}}
wrap('drawArrays',function(m,f,c){draw(m,f,c)});
C.summary=()=>{const s={};for(const d of Object.values(C.draws)){const t=C.progs[d.p]?.tag||'?';(s[t]=s[t]||[]).push(d)}return s};
// a picture as a PNG data URL
C.png=(tid,layer=0)=>{const t=C.tex[tid];if(!t)return null;const s=t.t.__pics?.[layer];if(!s)return null;const c=document.createElement('canvas');
 if(s.raw){c.width=s.w;c.height=s.h;const n=s.w*s.h,ch=s.raw.length/n|0,d=new ImageData(s.w,s.h);for(let i=0;i<n;i++){const o=i*ch;d.data[i*4]=s.raw[o];d.data[i*4+1]=ch>1?s.raw[o+1]:s.raw[o];d.data[i*4+2]=ch>2?s.raw[o+2]:s.raw[o];d.data[i*4+3]=ch>3?s.raw[o+3]:255}c.getContext('2d').putImageData(d,0,0)}
 else if(s instanceof ImageData){c.width=s.width;c.height=s.height;c.getContext('2d').putImageData(s,0,0)}
 else{c.width=s.width||s.videoWidth;c.height=s.height||s.videoHeight;c.getContext('2d').drawImage(s,0,0)}return c.toDataURL('image/png')};
C.layers=tid=>Object.keys(C.tex[tid]?.t.__pics||{});
C.b64=bid=>{const u=C.bufs[bid].data;let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
})();
