// Runs inside launch-gpu.mjs (hidden, muted). Saves the finished road of a packed page as plain files.
// OUT = folder to write to.
const out=process.env.OUT;
for(let i=0;i<240;i++){if(await e('!!(window.__road&&window.ready)'))break;await new Promise(r=>setTimeout(r,500))}
const list=JSON.parse(await e('JSON.stringify(__road.map(c=>({n:c.f.length/9,blend:c.blend?1:0,from:c.from,to:c.to,far:c.far??0,bay:c.bay?1:0,flat:c.flat?1:0})))'));
await e(`window.__b64=(b,o,n)=>{const u=new Uint8Array(b,o,Math.min(n,b.byteLength-o));let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
(()=>{let t=0;for(const c of __road)t+=c.f.byteLength;const a=new Uint8Array(t);let o=0;for(const c of __road){a.set(new Uint8Array(c.f.buffer),o);o+=c.f.byteLength}window.__all=a.buffer})();1`);
const total=await e('__all.byteLength'),parts=[];
for(let o=0;o<total;o+=12e6)parts.push(Buffer.from(await e(`__b64(__all,${o},12e6)`),'base64'));
writeFileSync(out+'/road.bin',Buffer.concat(parts));
const info=JSON.parse(await e(`JSON.stringify({
 start:roadStart,end:roadEnd,finish,track,heading:[...HD],
 half:track.map((_,i)=>RT.halfAt?RT.halfAt(i+roadStart):4.61),paved:typeof paved==='function'?track.map((_,i)=>paved(i+roadStart)):null,
 air:RT.air?track.filter((_,i)=>i%10===0).map((_,i)=>RT.airAt(i*10+roadStart)):null,
 marks:typeof A==='object'?A:null,cityZ:typeof cityZ==='number'?cityZ:null,seaZ:typeof seaZ==='number'?seaZ:null,
 route:{...RT,air:undefined,half:undefined},
 glows:sceneInfo&&sceneInfo.glows||[],lamps:window.__lamps||[],
 parked:typeof PARKED==='object'?PARKED.map(c=>({mesh:c.mesh,paint:paintOf(c.paint||'black'),p:c.p||at(c.s,c.x),h:c.p?c.h:heading(c.s)+(c.turn||0)})):[]})`));
writeFileSync(out+'/road.json',JSON.stringify({...info,chunks:list}));
const names=JSON.parse(await e(`JSON.stringify(Object.keys(__images))`));
for(const n of names){const u=await e(`__images[${JSON.stringify(n)}]`);if(typeof u==='string'&&u.startsWith('data:'))writeFileSync(`${out}/${n}.${u.slice(11,15).replace(';','').replace('jpeg','jpg')}`,Buffer.from(u.split(',')[1],'base64'))}
const city=await e(`(()=>{const c=window.__city;return c&&c.width>8?c.toDataURL('image/png'):''})()`);
if(city)writeFileSync(out+'/city.png',Buffer.from(city.split(',')[1],'base64'));
writeFileSync(out+'/shaders.glsl',(await e(`JSON.stringify(__src)`)));
console.log('chunks',list.length,'triangles',total/36/3,'lamps',info.lamps.length,'glows',info.glows.length,'parked',info.parked.length,'images',names.join(),'city',city.length);
