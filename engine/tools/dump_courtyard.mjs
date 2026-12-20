// Run by launch-gpu.mjs on courtyard/The-13th-Sign-Courtyard.html. OUT = folder. Reads the page's own globals: the built geometry, lamps, layout, pictures and the surface shader.
const {mkdirSync}=await import('node:fs');
const out=process.env.OUT;mkdirSync(out,{recursive:true});
for(let i=0;i<600&&!await e('typeof bakeLamps!=="undefined"&&typeof surfTex!=="undefined"&&!!surfTex');i++)await new Promise(r=>setTimeout(r,100));
await new Promise(r=>setTimeout(r,1500));
const geo=JSON.parse(await e(`JSON.stringify((()=>{const parts={solid:__G.G,panel:__G.GD,cut:__G.GC,fill_tower:FILL.tower,fill_porch:FILL.porch};LEAVES.forEach((l,i)=>parts['leaf'+i]=l.V);return Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,v.length]))})())`));
// floats in chunks: Runtime.evaluate returns JSON, so pass them as base64
const names=Object.keys(geo);let off=0;const index={};const bufs=[];
for(const n of names){const src=n.startsWith('leaf')?`LEAVES[${n.slice(4)}].V`:{solid:'__G.G',panel:'__G.GD',cut:'__G.GC',fill_tower:'FILL.tower',fill_porch:'FILL.porch'}[n];
 const b64=await e(`(()=>{const a=new Float32Array(${src}),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)})()`);
 const buf=Buffer.from(b64,'base64');bufs.push(buf);index[n]={offset:off,floats:buf.length/4};off+=buf.length}
writeFileSync(out+'/geo.bin',Buffer.concat(bufs));
const info=JSON.parse(await e(`JSON.stringify({stride:STRIDE,parts:${JSON.stringify(index)},leaves:LEAVES.map(l=>({name:l.name,hinge:l.hinge,turn:l.turn})),
 lamps:lamps.map(l=>({p:l.p,i:l.i,c:l.c,zone:l.zone})),glows,boxes:BOXES,occ:OCC,tall:TALL,areas:AREAS,cam:CAM,spill:SPILL,cars:CARS,hours:HOURS,
 porsche:PORSCHE,door:DOOR,start:START,QX,QY,SB,CX,GY,surfK:DATA.surf.map(s=>s.k)})`));
writeFileSync(out+'/scene.json',JSON.stringify(info));
const pics=JSON.parse(await e(`(async()=>{const r={};const im=new Image;im.src=DATA.atlas;await im.decode();r.decor=art(im).toDataURL('image/png');
 const iv=new Image;iv.src=DATA.ivy;await iv.decode();{const L=leafArt(iv),lc=document.createElement('canvas');lc.width=L.width;lc.height=L.height;lc.getContext('2d').putImageData(L,0,0);r.leaf=lc.toDataURL('image/png')}DATA.surf.forEach((s,i)=>r['surf'+i]=s.src);
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);let s=77;for(let i=0;i<65536;i++){s=s*16807%2147483647;const v=s/2147483647*256|0;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);r.nz=c.toDataURL('image/png');return JSON.stringify(r)})()`));
for(const [k,u] of Object.entries(pics)){const ext=u.slice(11,15).replace(';','').replace('jpeg','jpg');writeFileSync(`${out}/${k}.${ext}`,Buffer.from(u.split(',')[1],'base64'))}
writeFileSync(out+'/world.frag',await e(`'#define NL 40\\n#define GW 34\\n#define GH 62\\n'+worldFS`));
console.log('parts',JSON.stringify(index),'lamps',info.lamps.length,'pictures',Object.keys(pics).join());
