// launch-gpu.mjs with LIVE=1 on a tagged copy of altair-one/The-13th-Sign-Altair-One.html (capture_gl.js at its top, globalThis.__tag='altair' around the club's
// start and 'altair_street' around the street's). The page draws both scenes once behind its title card, so waiting for ready is enough; then it writes, per scene,
// its world vertex buffers and layouts, programs, uniforms and pictures (as dump_walk.mjs), and a few reference pictures of the web page. OUT = folder, SHOTS = pictures.
const {mkdirSync}=await import('node:fs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.OUT,SHOTS=process.env.SHOTS;
await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
const base=await e('location.href');await c('Page.navigate',{url:base.split('#')[0].split('?')[0]+'#alone&m=friday&s=altair-street'});
for(let i=0;i<300;i++){await wait(150);let r=0;try{r=await e('window.ready||0')}catch{}if(r){if(r!==true)throw Error(r);break}}
console.log('ready',await e('[active.name,stp(),S.XR,S.DY,S.KH,C.VY]'));
for(let i=0;i<100&&!await e("S.state==='play'&&!Sign13.busy");i++)await wait(100);await wait(600);
// ---- where things are (web coordinates)
const info=await e(`JSON.stringify({XR:S.XR,DY:S.DY,KH:S.KH,VY:C.VY,car:S.CAR&&S.CAR.spot,carAt:S.CAR&&{x:S.CAR.x,y:S.CAR.y,h:S.CAR.h},player:{x:S.player.x,y:S.player.y,h:S.player.h},
 street:S.npcs.map(n=>({who:n.who,x:n.x,y:n.y,h:n.h})),club:C.npcs.map(n=>({who:n.who,x:n.x,y:n.y,h:n.h,z:n.z})),veraWay:director.veraWay})`);
mkdirSync(SHOTS,{recursive:true});(await import('node:fs')).writeFileSync(SHOTS+'/positions.json',info);console.log(info.slice(0,3000));
// ---- write the capture
const Sm=JSON.parse(await e('JSON.stringify(__cap.summary())'));
for(const [tag,draws] of Object.entries(Sm)){if(!tag.startsWith('altair'))continue;const dir=`${OUT}/${tag}`;mkdirSync(dir,{recursive:true});const meta={draws:[],progs:{},tex:{}};
 for(const d of draws){const L=JSON.parse(await e(`JSON.stringify(__cap.lay[${d.v}]||null)`));if(!L||!L.a[0])continue;const a0=L.a[0];
  if(a0.ty!==5126||a0.sz!==3||!(a0.st===36))continue;
  const bid=a0.buf;if(!await e(`!!__cap.bufs[${bid}]`))continue;
  writeFileSync(`${dir}/buf${bid}.bin`,Buffer.from(await e(`__cap.b64(${bid})`),'base64'));
  meta.draws.push({prog:d.p,vao:d.v,buf:bid,layout:L.a,first:d.first,count:d.count,units:d.units});
  if(!meta.progs[d.p]){meta.progs[d.p]=JSON.parse(await e(`JSON.stringify({src:__cap.progs[${d.p}].src,uni:Object.fromEntries(Object.entries(__cap.uni).filter(([k])=>k.startsWith('${d.p}/')).map(([k,v])=>[k.split('/')[1],v]))})`))}
  for(const t of Object.values(d.units))if(!meta.tex[t]){const ls=JSON.parse(await e(`JSON.stringify(__cap.layers(${t}))`));meta.tex[t]=ls.length;
   for(const l of ls){const u=await e(`__cap.png(${t},${l})`);if(u)writeFileSync(`${dir}/tex${t}_${l}.png`,Buffer.from(u.split(',')[1],'base64'))}}}
 writeFileSync(`${dir}/capture.json`,JSON.stringify(meta));console.log(tag,'meshes',meta.draws.length,'programs',Object.keys(meta.progs).join(' '),'pictures',Object.keys(meta.tex).length)}
// ---- the club's own door leaf: made by night.js (Leaf) from the club's LEAF after the club first drew, so the capture above never saw it.
// Written as one more world buffer of the club (buf9001, drawn by the hall program) so capture_glb.py takes it in and place.gd makes it a door.
if(OUT){const dir=`${OUT}/altair`,lf=await e("(()=>{const l=club.leaves[0];if(!l)return null;const u=new Uint8Array(l.o.buffer,l.o.byteOffset,l.o.byteLength);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)})()");
 if(lf){writeFileSync(`${dir}/buf9001.bin`,Buffer.from(lf,'base64'));const meta=JSON.parse(readFileSync(`${dir}/capture.json`,'utf8')),d0=meta.draws.find(d=>d.count>1000);
  meta.draws.push({...d0,vao:9001,buf:9001,first:0,count:Buffer.from(lf,'base64').length/36});writeFileSync(`${dir}/capture.json`,JSON.stringify(meta));console.log('club leaf',Buffer.from(lf,'base64').length/36,'vertices')}}
// ---- reference pictures: a free camera in either scene. VIEWS=[{name,club,eye,at,fov}]
const frame=async name=>writeFileSync(SHOTS+'/'+name+'.jpg',Buffer.from((await c('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64'));
const views=JSON.parse(process.env.VIEWS||'[]');
for(const v of views){await e(`(()=>{active=${v.club?'club':'street'};active.scene.free={eye:${JSON.stringify(v.eye)},at:${JSON.stringify(v.at)},fov:${v.fov||.95}}})()`);
 await wait(1200);await frame(v.name)}
