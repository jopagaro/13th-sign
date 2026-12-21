// Run with the muted headless launcher, PLAY.html and this script. Set LIVE=1.
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const menu=pathToFileURL(process.argv[2]).href;
const opening=new URL('opening/The-13th-Sign-Opening.html',menu).href;
await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
async function until(expr,label){
 for(let i=0;i<170;i++){
  const value=await e(expr);
  if(value){console.log(label,value);return value}
  const err=await e('typeof window.ready==="string"&&window.ready');
  if(err)throw Error(err);
  await wait(110);
 }
 throw Error('Timed out '+label)
}
async function frame(name){
 const pic=await c('Page.captureScreenshot',{format:'jpeg',quality:93});
 if(process.env.PROBE_OUT)writeFileSync(process.env.PROBE_OUT+'/'+name+'.jpg',Buffer.from(pic.data,'base64'));
}
await e("document.getElementById('start').click()");
await until('window.ready===true&&Sign13.state.step==="classroom"','full campaign classroom');
await until("Sign13.dialogue.active&&active.scene.npcs.some(n=>n.model==='f'&&!n.gone)",'Vera rendered');
console.log(await e("({people:!!window.People,models:[...new Set(active.scene.npcs.map(n=>n.model))],errors:GL.getError()})"));
await wait(900);await frame('full-campaign-vera');
await e('Sign13.dialogue.skip()');await wait(750);
await e("const r=active.scene;r.free=null;Object.assign(r.player,{x:r.DOORX,y:.92,h:Math.PI,vx:0,vy:0,seat:0,rise:0});r.cam={camX:r.DOORX,camY:.92,camYaw:Math.PI};r.keys.KeyW=1");
await until("active.name!=='classroom'&&Sign13.state.step==='hall'",'classroom exit');
await e("active.scene.keys.KeyW=0");
await frame('full-campaign-classroom-exit');
for(const step of ['service-entrance','bed']){
 await c('Page.navigate',{url:'about:blank'});await wait(220);
 await c('Page.navigate',{url:opening+'#alone&m=friday&s='+step});
 await until("window.ready===true&&Sign13.state.step==='"+step+"'",step);
 console.log(step,await e('[active.name,active.scene.player.model,GL.getError()]'));
 await frame('full-campaign-'+step);
}
await c('Page.navigate',{url:'about:blank'});await wait(240);
