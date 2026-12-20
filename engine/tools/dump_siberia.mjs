// Run by launch-gpu.mjs (without LIVE: the page's ?test mode) on a copy of siberia/The-13th-Sign-Siberia.html with tools/capture_gl.js at its top. OUT = folder.
// Writes what tools/capture_glb.py reads (buf<id>.bin, capture.json with the hall program, its uniforms and the decor picture), plus the page's own
// layout in place.json: the three parts of the hall buffer (solid, blended, added light), lamps, glows, START, GOAL, AREAS, BOXES, CAM, bikes.
const {mkdirSync}=await import('node:fs');
const out=process.env.OUT;mkdirSync(out,{recursive:true});
for(let i=0;i<600&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
console.log('ready',await e('window.ready'));
await e('demo.shot({x:0,y:4.6,h:0,steps:4})');   // one full draw with every program
const pid=await e('hallPr.p.__cid'),vid=await e('hallVao.__cid');
const lay=JSON.parse(await e(`JSON.stringify(__cap.lay[${vid}])`));const bid=lay.a[0].buf;
// the whole buffer as the page built it (G, already sorted: solid, blended, added)
const b64=await e(`(()=>{const a=new Float32Array(G),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)})()`);
writeFileSync(`${out}/buf${bid}.bin`,Buffer.from(b64,'base64'));
const parts=JSON.parse(await e(`JSON.stringify((()=>{const kind=new Uint8Array(G.length/9);for(const [s,e,k] of TR)kind.fill(k,s/9,e/9);const c=[0,0,0];for(const k of kind)c[k]++;return c})())`));
const draw=JSON.parse(await e(`JSON.stringify(Object.values(__cap.draws).find(d=>d.p===${pid}&&d.v===${vid}))`));
const P=JSON.parse(await e(`JSON.stringify({src:__cap.progs[${pid}].src,uni:Object.fromEntries(Object.entries(__cap.uni).filter(([k])=>k.startsWith('${pid}/')).map(([k,v])=>[k.split('/')[1],v]))})`));
const meta={draws:[{prog:pid,vao:vid,buf:bid,layout:lay.a,first:0,count:parts[0],units:draw.units}],progs:{[pid]:P},tex:{},parts};
for(const t of Object.values(draw.units)){const ls=JSON.parse(await e(`JSON.stringify(__cap.layers(${t}))`));meta.tex[t]=ls.length;
 for(const l of ls){const u=await e(`__cap.png(${t},${l})`);if(u)writeFileSync(`${out}/tex${t}_${l}.png`,Buffer.from(u.split(',')[1],'base64'))}}
writeFileSync(`${out}/capture.json`,JSON.stringify(meta));
const info=await e(`JSON.stringify({parts:${JSON.stringify(parts)},lamps,glows,START,GOAL,AREAS,BOXES,CAM,POSTS,
 consts:{HX,HY,HH,MZ,MW,MY,CX,CY,CH,CH2,LZ,PZ,DZ},people:npcs.map(n=>({x:n.x,y:n.y,z:n.z||0,h:n.h,clip:n.clip}))})`);
writeFileSync(`${out}/place.json`,info);
console.log('buffer',bid,'program',pid,'parts',parts.join(),'pictures',Object.keys(meta.tex).join());
