// Run with the muted headless launcher, PLAY.html and this script. Set LIVE=1.
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const url=await e("new URL('opening/The-13th-Sign-Opening.nh2.html#alone&m=friday&s=classroom',location.href).href");
await c('Emulation.setDeviceMetricsOverride',{width:900,height:506,deviceScaleFactor:1,mobile:false});
await c('Page.navigate',{url:process.env.WING_HALL?url.replace('s=classroom','s=hall'):url});
for(let i=0;i<160;i++){await wait(130);const ready=await e('window.ready||0');if(ready){if(ready!==true)throw Error(ready);break}}
console.log(await e('[window.ready,active.name,stp(),GL.getError()]'));
if(!process.env.WING_HALL){
 for(let i=0;i<90&&!await e('Sign13.dialogue.active');i++)await wait(100);
 await e('Sign13.dialogue.skip()');
 await wait(950);
 await e("const r=active.scene;r.free=null;Object.assign(r.player,{x:r.DOORX,y:.92,h:Math.PI,vx:0,vy:0,seat:0,rise:0});r.cam={camX:r.DOORX,camY:.92,camYaw:Math.PI};r.keys.KeyW=1");
 for(let i=0;i<75&&!await e("active.name==='wing'");i++)await wait(120);
 await e("active.scene.keys.KeyW=0");
}
await wait(500);
console.log(await e('[active.name,stp(),active.scene.player.x,active.scene.player.y,active.scene.player.z,GL.getError()]'));
// nobody stops him on the way: the afternoon's conversations count as had (afternoon.js)
await e("for(const d of ['lib-errand','chirp','shortcut'])Sign13.flag('dlg.'+d,1);0");
if(await e("active.name==='wing'")){
 const path=[[28.5,5.36],[23.4,5.36],[23.4,3.09],[23.92,3.08],[26.8,3.09],[27.71,3.09],[27.71,-2.93],[26.8,-3.07],[22.35,-3.04],[21.93,-2.13],[21.64,-.15]];
 for(const [x,y] of path){
  const t=Date.now();
  let d;
  while(Date.now()-t<6500){
   d=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y);w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=d>.24?1:0;return d})()`);
   if(d<.24)break;
   await wait(60);
  }
  console.log('wing walk',x,y,await e('[active.scene.player.x,active.scene.player.y,active.scene.player.z]'));
  if(d>=.24)throw Error('Blocked at '+x+','+y);
 }
 if(!await e('active.scene.player.z<.55'))throw Error('Ground floor not reached');
}
async function snapshot(name) {
 const result=await e("({scene:active.name,step:stp(),p:[active.scene.player.x,active.scene.player.y,active.scene.player.z],door:D.west?.a,portal:stat.two,error:GL.getError()})");
 console.log(name,result);
 if(process.env.PROBE_OUT){
  const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:89});
  writeFileSync(process.env.PROBE_OUT+'/'+name+'.jpg',Buffer.from(shot.data,'base64'));
 }
 return result;
}
async function walk(x,y,{to=null,run=false}={}) {
 let result;
 for(let i=0;i<160;i++){
  result=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=${JSON.stringify(to)}?active.name===${JSON.stringify(to)}:d<.24;
   if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:+${run};return {done,d,p:[p.x,p.y,p.z],scene:active.name};})()`);
  if(result.done)return result;
  await wait(60);
 }
 throw Error(JSON.stringify({blocked:[x,y],to,result}));
}
await snapshot('wing');
if(await e("!!D.west")){
 await walk(20.15,0,{to:'yard'});
 await walk(16,0);
 await snapshot('daylight-quad');
 for(const [x,y] of [[4,0],[3,-3],[-4,-3],[-9,0],[-16,0],[-20.4,0]])await walk(x,y,{run:true});
 await walk(-22.6,0,{to:'hall'});
 await snapshot('north-hall-ground');
 for(const [x,y] of [[-6.35,-8],[-6.35,.9],[-5.55,1.06],[-1.05,1.06],[0,5],[0,21],[.9,32.5]])await walk(x,y,{run:true});
 await e("active.scene.ENV.open207()");
 await walk(4.6,32.5,{to:'room'});
 const room=await snapshot('room-207');
 if(room.scene!=='room'||room.error)throw Error('North Hall traversal did not reach Room 207 cleanly');
}
await c('Page.navigate',{url:'about:blank'});
