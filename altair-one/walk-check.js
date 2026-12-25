// Run with LIVE=1 node game/launch.mjs PLAY.html altair-one/walk-check.js in a fresh browser profile.
// Observe the live player and move only through the keyboard. Begin in the isolated Friday shortcut.
const waitFor = ms => new Promise(resolve => setTimeout(resolve, ms));
const key = (code,down) => c('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:code.replace('Key','').toLowerCase(),code});
let held=[];
async function press(...codes){
 for(const k of held)if(!codes.includes(k))await key(k,false);
 for(const k of codes)if(!held.includes(k))await key(k,true);
 held=codes;
}
const read = async () => {
 try{return await e(`window.ready===true&&Sign13.mission.here&&(() => {
  const room=typeof active==='object'&&active?.scene;
  return {id:Sign13.state.step,stage:room?.stage??null,state:room?.state??'',x:room?.player.x??0,y:room?.player.y??0,
   yaw:room?.cam.camYaw??0,busy:Sign13.busy,dialog:Sign13.dialogue.active,talk:!!room?.talk,
   flags:Sign13.state.flags,door:typeof D==='object'?D?.a:0,
   hasNewPage:typeof active==='object',offer:typeof director==='object'?director.offer()?.[0]:null};
 })()`)}
 catch{return null}
};
async function until(check,label,timeout=15000){
 const end=Date.now()+timeout;
 let p;
 while(Date.now()<end){
  p=await read();
  if(p&&await check(p)){await press();console.log(label,p.id,p.x.toFixed(2),p.y.toFixed(2));return p}
  await waitFor(40);
 }
 await press();throw Error(label+' stalled '+JSON.stringify(p));
}
async function walk(x,y,r=.38,done=()=>false){
 await until(async p=>{
  if(done(p))return true;
  const d=Math.hypot(x-p.x,y-p.y);
  if(d<r)return true;
  const a=Math.atan2(x-p.x,y-p.y)-p.yaw,b=Math.atan2(Math.sin(a),Math.cos(a)),keys=[];
  if(Math.abs(b)<.55)keys.push('KeyW');
  if(!(d>2.6&&Math.abs(b)<.28))keys.push('ShiftLeft');   // fun-walks: running is the default, Shift walks
  if(Math.abs(b)>.105)keys.push(b>0?'ArrowRight':'ArrowLeft');
  await press(...keys);return false;
 },'walk '+x+','+y);
}
async function advance(p){
 if(!p.dialog&&!p.talk)return true;
 await press('KeyE');await waitFor(75);await press();await waitFor(160);return false;
}
await c('Emulation.setDeviceMetricsOverride',{width:800,height:450,deviceScaleFactor:1,mobile:false});
const url=await e("new URL('altair-one/The-13th-Sign-Altair-One.html#alone&m=friday&s=altair',location.href).href");
await c('Page.navigate',{url});
await until(p=>p.id==='altair','club',22000);
await walk(.45,5.8,.3,p=>/friends/.test(p.offer));
await press('KeyE');await waitFor(130);await press();        // his talks start with E, like all the others
await until(p=>p.dialog,'friends');
await until(async p=>{if(p.stage===1&&p.state==='play')return true;await advance(p);return false},'friends done');
await walk(-1.35,11.75,.39);
await press('KeyE');await waitFor(130);await press();
await until(p=>p.dialog,'Vera');
await until(advance,'Vera done');
await walk(.5,11,.2,p=>p.offer==='Aria');
await press('KeyE');await waitFor(130);await press();
await until(p=>p.state==='talk','Aria turns');
await until(async p=>{if(p.stage===2)return true;await advance(p);return false},'Aria',30000);
await walk(.45,1.6,.3);          // into the line of the narrow way to the vestibule first: from the bar the straight line catches its corner
await walk(.54,-2.7,.3);
await until(advance,'on the way out');
await walk(.54,-5.25,.15,p=>p.id==='leaving');
await until(p=>p.id==='leaving'&&p.hasNewPage,'same-page street');
await walk(7.6,25.1,.4);
await walk(3.25,24.55,.4);
await walk(3.25,20.96,.27,p=>p.dialog);
await until(p=>p.dialog,'street talk');
await until(advance,'street talk done',25000);
await walk(3.26,20.96,.45);
const tap=async()=>{await press('KeyE');await waitFor(110);await press()};
await until(async p=>{
 if(p.state==='boarding'||p.id==='aries')return true;
 if(p.offer==='Get in'){await tap();return false}
 const bearing=Math.atan2(4.52-p.x,20.95-p.y)-p.yaw;
 const angle=Math.atan2(Math.sin(bearing),Math.cos(bearing));
 await press(angle>=0?'ArrowRight':'ArrowLeft');
 return false;
},'car');
const race=await until(p=>p.id==='aries','Aries',22000);
if(!race.flags['dlg.leaving']||!race.flags['dlg.altair-vera-lost'])throw Error('lost conversation history');
console.log('PASS: Altair to Aries through the same door');
