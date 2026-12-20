// launch-gpu.mjs with LIVE=1 on the tagged Schoolwalk page (capture_gl.js at its top). Walks classroom -> wing -> quad -> North Hall -> Room 207
// (as opening/wing/check.js does), then writes for each scene: its world vertex buffers and layouts, programs, uniforms and pictures. OUT = folder.
const {mkdirSync}=await import('node:fs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const OUT=process.env.OUT;
await c('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:false});
const base=await e('location.href');await c('Page.navigate',{url:base.split('#')[0]+'#alone&m=friday&s=classroom'});
for(let i=0;i<300;i++){await wait(150);const r=await e('window.ready||0');if(r){if(r!==true)throw Error(r);break}}
console.log('ready',await e('[active.name,stp()]'));
for(let i=0;i<90&&!await e('Sign13.dialogue.active');i++)await wait(100);
await e('Sign13.dialogue.active&&Sign13.dialogue.skip()');await wait(950);
await e("const r=active.scene;r.free=null;Object.assign(r.player,{x:r.DOORX,y:.92,h:Math.PI,vx:0,vy:0,seat:0,rise:0});r.cam={camX:r.DOORX,camY:.92,camYaw:Math.PI};r.keys.KeyW=1");
for(let i=0;i<75&&!await e("active.name==='wing'");i++)await wait(120);
await e("active.scene.keys.KeyW=0");await wait(500);
async function walk(x,y,{to=null,run=false}={}){let r;for(let i=0;i<200;i++){r=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=${JSON.stringify(to)}?active.name===${JSON.stringify(to)}:d<.24;
 if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:+${run};return {done,d,scene:active.name}})()`);if(r.done)return r;await wait(60)}console.log('blocked',x,y,JSON.stringify(r));return r}
for(const [x,y] of [[28.5,5.36],[23.4,5.36],[23.4,3.09],[23.92,3.08],[26.8,3.09],[27.71,3.09],[27.71,-2.93],[26.8,-3.07],[22.35,-3.04],[21.93,-2.13],[21.64,-.15]])await walk(x,y);
console.log('wing done',await e('[active.name,active.scene.player.z]'));
if(await e('!!D.west')){await walk(20.15,0,{to:'yard'});await walk(16,0);for(const [x,y] of [[4,0],[3,-3],[-4,-3],[-9,0],[-16,0],[-20.4,0]])await walk(x,y,{run:true});
 await walk(-22.6,0,{to:'hall'});for(const [x,y] of [[-6.35,-8],[-6.35,.9],[-5.55,1.06],[-1.05,1.06],[0,5],[0,21],[.9,32.5]])await walk(x,y,{run:true});
 await e("active.scene.ENV.open207()");await walk(4.6,32.5,{to:'room'});await wait(800)}
console.log('reached',await e('[active.name,stp()]'));
// ---- write ----
const S=JSON.parse(await e('JSON.stringify(__cap.summary())'));
for(const [tag,draws] of Object.entries(S)){const dir=`${OUT}/${tag}`;mkdirSync(dir,{recursive:true});const meta={draws:[],progs:{},tex:{}};
 for(const d of draws){const L=JSON.parse(await e(`JSON.stringify(__cap.lay[${d.v}]||null)`));if(!L||!L.a[0])continue;const a0=L.a[0];
  if(a0.ty!==5126||a0.sz!==3||!(a0.st===36||a0.st===52))continue;   // the world meshes: 9 or 13 floats a vertex
  const bid=a0.buf;if(!await e(`!!__cap.bufs[${bid}]`))continue;
  writeFileSync(`${dir}/buf${bid}.bin`,Buffer.from(await e(`__cap.b64(${bid})`),'base64'));
  meta.draws.push({prog:d.p,vao:d.v,buf:bid,layout:L.a,first:d.first,count:d.count,units:d.units});
  if(!meta.progs[d.p]){meta.progs[d.p]=JSON.parse(await e(`JSON.stringify({src:__cap.progs[${d.p}].src,uni:Object.fromEntries(Object.entries(__cap.uni).filter(([k])=>k.startsWith('${d.p}/')).map(([k,v])=>[k.split('/')[1],v]))})`))}
  for(const t of Object.values(d.units))if(!meta.tex[t]){const ls=JSON.parse(await e(`JSON.stringify(__cap.layers(${t}))`));meta.tex[t]=ls.length;
   for(const l of ls){const u=await e(`__cap.png(${t},${l})`);if(u)writeFileSync(`${dir}/tex${t}_${l}.png`,Buffer.from(u.split(',')[1],'base64'))}}}
 writeFileSync(`${dir}/capture.json`,JSON.stringify(meta));console.log(tag,'meshes',meta.draws.length,'programs',Object.keys(meta.progs).length,'pictures',Object.keys(meta.tex).length)}
