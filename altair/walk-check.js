// Run with LIVE=1 node game/launch.mjs PLAY.html altair/walk-check.js in a fresh browser profile.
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
 try{return await e(`window.ready&&Sign13.mission.here&&({id:Sign13.state.step,stage:typeof stage==='number'?stage:null,state:typeof state==='string'?state:'',x:typeof player==='object'?player.x:0,y:typeof player==='object'?player.y:0,yaw:typeof camYaw==='number'?camYaw:0,busy:Sign13.busy,dialog:Sign13.dialogue.active,talk:typeof talk==='object'&&!!talk,flags:Sign13.state.flags})`)}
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
const url=await e("new URL('altair/The-13th-Sign-Altair.html#alone&m=friday&s=altair',location.href).href");
await c('Page.navigate',{url});
await until(p=>p.id==='altair','club');
await walk(.6,6,.1,p=>p.stage===1);
await until(advance,'friends');
await walk(-1.35,11.75,.39);
await press('KeyE');await waitFor(130);await press();
await until(p=>p.dialog,'Vera');
await until(advance,'Vera done');
await walk(.74,11.3,.1,p=>p.state==='meet');
await until(async p=>{if(p.stage===2)return true;await advance(p);return false},'Aria',30000);
await walk(0,-3.3,.1,p=>p.state==='door');
await until(advance,'door');
await until(p=>p.id==='leaving','street');
await walk(7.6,25.45);
await walk(3.32,24.55);
await walk(3.25,20.96,.32,p=>p.dialog);
await until(p=>p.dialog,'street talk');
await until(advance,'street talk done',25000);
await walk(3.25,20.96,.7);
await press('KeyE');await waitFor(150);await press();
const race=await until(p=>p.id==='aries','Aries',22000);
if(!race.flags['dlg.leaving']||!race.flags['dlg.altair-vera-lost'])throw Error('lost conversation history');
console.log('PASS: Altair to Aries');
