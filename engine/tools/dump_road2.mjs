// Runs inside launch-gpu.mjs (LIVE=1), for the race pages whose road is built by their own renderer (aries, altair-to-siberia, gemini, going-home)
// rather than by the shared kit K that dump_road.mjs reads. OUT = folder, ROAD = route folder name.
// It reloads the page with a small WebGL hook (every static vertex buffer, vertex layout, shader source and canvas / raw picture is kept),
// then writes: raw.bin (the vertex buffers as the page uploaded them), raw.json (which buffer each piece of road is, its layout and stretch),
// road.json (track, headings, widths, fog along the road, route, glows, lamps to bake), shaders.glsl (every shader source),
// tex_<name>.png / .raw (pictures the page drew itself). Pictures that came packed in the page are read from the html by port_road.py.
const {mkdirSync}=await import('node:fs');
const out=process.env.OUT,road=process.env.ROAD;mkdirSync(out,{recursive:true});
const HOOK=`(()=>{const P=WebGL2RenderingContext.prototype;window.__src=[];let ab=null,vao=null,bid=0;const T={};
const w=(n,f)=>{const g=P[n];P[n]=function(...a){f.apply(this,a);return g.apply(this,a)}};
w('shaderSource',function(h,t){__src.push(t)});
w('bindBuffer',function(t,b){if(t===this.ARRAY_BUFFER)ab=b});
w('bindVertexArray',function(v){vao=v});
w('bufferData',function(t,d,u){if(t!==this.ARRAY_BUFFER||!ab||!d||!d.buffer||u!==this.STATIC_DRAW)return;ab.__d=new Uint8Array(d.buffer,d.byteOffset,d.byteLength).slice();ab.__id=++bid});
w('vertexAttribPointer',function(i,sz,ty,no,st,of){if(vao)(vao.__lay=vao.__lay||{})[i]={b:ab,sz,ty,no,st,of}});
w('vertexAttribIPointer',function(i,sz,ty,st,of){if(vao)(vao.__lay=vao.__lay||{})[i]={b:ab,sz,ty,no:false,st,of}});
w('bindTexture',function(t,x){T[t]=x});
w('texImage2D',function(...a){const t=T[a[0]];if(!t)return;const s=a[a.length-1];if(s&&(s instanceof HTMLCanvasElement||s instanceof OffscreenCanvas))t.__cv=s;else if(s&&s.buffer&&a.length>=9)t.__raw={w:a[3],h:a[4],d:1,data:new Uint8Array(s.buffer,s.byteOffset,s.byteLength).slice()}});
w('texSubImage3D',function(...a){const t=T[a[0]];const s=a[a.length-1];if(t&&s&&s.buffer&&a[2]===0&&a[3]===0&&a[4]===0)t.__raw={w:a[5],h:a[6],d:a[7],data:new Uint8Array(s.buffer,s.byteOffset,s.byteLength).slice()}});
})()`;
await c('Page.enable');
await c('Page.addScriptToEvaluateOnNewDocument',{source:HOOK});
await c('Page.reload',{});await new Promise(r=>setTimeout(r,1500));
for(let i=0;i<240;i++){if(await e('!!window.ready&&!!window.__src'))break;await new Promise(r=>setTimeout(r,500))}
await new Promise(r=>setTimeout(r,1500));
// ---- the pieces of road, by renderer ----
const PLAN={
 aries:`const E=[];
  for(const c of chunks){for(const k of ['g','o'])if(c[k])E.push({vao:c[k].vao,n:c[k].n,kind:'env',far:0});if(c.h)E.push({vao:c.h.vao,n:c.h.n,kind:'halo',far:0})}
  for(const c of farChunks){for(const k of ['g','o'])if(c[k])E.push({vao:c[k].vao,n:c[k].n,kind:'env',far:1,from:c.lo,to:c.hi});if(c.h)E.push({vao:c.h.vao,n:c.h.n,kind:'halo',far:1,from:c.lo,to:c.hi})}
  return E`,
 'altair-to-siberia':`const E=[];
  for(const c of chunks)for(const k of ['g','o'])if(c[k])E.push(c.far?{vao:c[k].vao,n:c[k].n,kind:'env',far:1,from:c.lo,to:c.hi}:{vao:c[k].vao,n:c[k].n,kind:'env',far:0});
  return E`,
 gemini:`return chunks.map(c=>({vao:c.vao,n:c.n*4,quads:1,kind:'env',far:0,near:c.near?1:0,sight:c.sight}))`,
 'going-home':`return chunks.map(c=>({vao:c.vao,n:c.n,kind:'env',far:0,view:c.view}))`,
}[road];
await e(`window.__E=(()=>{${PLAN}})();
 window.__bufs=[];const seen=new Map;
 window.__meta=__E.map(x=>{const L=x.vao.__lay,lay={};let b=null;
  for(const [i,a] of Object.entries(L)){if(!seen.has(a.b)){seen.set(a.b,__bufs.length);__bufs.push(a.b.__d)}lay[i]={buf:seen.get(a.b),sz:a.sz,ty:a.ty,no:a.no,st:a.st,of:a.of}}
  const {vao,...m}=x;return {...m,lay}});
 (()=>{let t=0;const off=[];for(const b of __bufs){off.push(t);t+=b.byteLength}const a=new Uint8Array(t);__bufs.forEach((b,i)=>a.set(b,off[i]));window.__all=a.buffer;window.__off=off})();
 window.__b64=(b,o,n)=>{const u=new Uint8Array(b,o,Math.min(n,b.byteLength-o));let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};1`);
const total=await e('__all.byteLength'),parts=[];
for(let o=0;o<total;o+=12e6)parts.push(Buffer.from(await e(`__b64(__all,${o},12e6)`),'base64'));
writeFileSync(out+'/raw.bin',Buffer.concat(parts));
writeFileSync(out+'/raw.json',await e(`JSON.stringify({buffers:__off,bytes:__all.byteLength,pieces:__meta})`));
// ---- fog along the road, glows, lamps (for baking), by road ----
const AIR={
 aries:`s=>[640,.06,.075,.11]`,
 'altair-to-siberia':`s=>{const f=fogOf(s);return [f.far,...f.c]}`,
 gemini:`s=>[620,...airAt(wrapS(s))]`,
 'going-home':`s=>{const u=secFog(s),c=mixSec(FOGC,u),d=mixSec(FOGD,u);return [d[1],...c]}`,
}[road];
const GLOWS={
 aries:`[]`,
 'altair-to-siberia':`allBeacons.filter(a=>!a.dyn).map(a=>({p:a.p,c:a.c,r:a.r,range:0,from:-1e9,to:1e9,mv:a.mv||0}))`,
 gemini:`puffs.filter(p=>p[4]===0).map(([p,w,h,c])=>({p,c,r:w,range:0,from:-1e9,to:1e9}))`,
 'going-home':`[...beacons.map(b=>({p:b.p,c:b.c,r:b.r,range:0,from:-1e9,to:1e9})),...dots.map(d=>({p:d.slice(0,3),c:d.slice(3,6),r:d[6]*.5,range:5200,from:-1e9,to:1e9}))]`,
}[road];
const LAMPS={
 aries:`[]`,'altair-to-siberia':`[]`,
 gemini:`lampList.map(([p,c,pw,r,dn])=>({p,c:c.map(v=>v*pw*GAIN),R:r,down:dn}))`,
 'going-home':`beacons.filter(b=>b.l>0).map(b=>({p:b.p,c:b.c,w:b.l}))`,
}[road];
const info=JSON.parse(await e(`(()=>{const end=typeof roadEnd==='number'?roadEnd:roadStart+track.length-1,air=${AIR},rt={...RT};delete rt.air;delete rt.half;
 return JSON.stringify({start:roadStart,end,finish,track,heading:track.map((_,i)=>heading(i+roadStart)),
  half:track.map((_,i)=>RT.halfAt?RT.halfAt(i+roadStart):4.61),air:track.filter((_,i)=>i%10===0).map((_,i)=>air(i*10+roadStart)),
  marks:typeof M==='object'?M:typeof A==='object'?A:null,loop:typeof LOOP==='number'&&typeof wrapS==='function'?LOOP:null,
  route:rt,glows:${GLOWS},lamps:${LAMPS},parked:[]})})()`));
writeFileSync(out+'/road.json',JSON.stringify(info));
writeFileSync(out+'/shaders.glsl',await e(`JSON.stringify(__src)`));
// ---- pictures the page made itself ----
const names=JSON.parse(await e(`JSON.stringify(Object.keys(textures).filter(k=>textures[k]&&(textures[k].__cv||textures[k].__raw)))`));
for(const n of names){
 const cv=await e(`(()=>{const t=textures[${JSON.stringify(n)}];return t.__cv?t.__cv.toDataURL('image/png'):''})()`);
 if(cv){writeFileSync(`${out}/tex_${n}.png`,Buffer.from(cv.split(',')[1],'base64'));continue}
 const m=JSON.parse(await e(`(()=>{const r=textures[${JSON.stringify(n)}].__raw;return JSON.stringify({w:r.w,h:r.h,d:r.d,n:r.data.byteLength})})()`));
 if(m.n!==m.w*m.h*m.d*4)continue;   // float tables (lamps) are baked instead
 const b=[];for(let o=0;o<m.n;o+=12e6)b.push(Buffer.from(await e(`__b64(textures[${JSON.stringify(n)}].__raw.data.buffer,${o},12e6)`),'base64'));
 writeFileSync(`${out}/tex_${n}.raw`,Buffer.concat(b));writeFileSync(`${out}/tex_${n}.json`,JSON.stringify(m));
}
console.log(road,'pieces',(await e('__meta.length')),'bytes',total,'glows',info.glows.length,'lamps',info.lamps.length,'textures',names.join());
