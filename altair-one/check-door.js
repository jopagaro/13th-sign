const wait=ms=>new Promise(r=>setTimeout(r,ms));
await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
await c('Page.navigate',{url:new URL('altair-one/The-13th-Sign-Altair-One.html',pathToFileURL(process.argv[2])).href+'#alone&m=friday&s=altair-street'});
for(let i=0;i<120;i++){await wait(150);const r=await e('window.ready||0');if(r){if(r!==true)throw Error(r);break}}
console.log(await e('[window.ready,active.name,Sign13.mission.here,stp(),GL.getError(),S.player.x,S.player.y]'));
const state=()=>e('[active.name,stp(),active.scene.state,active.scene.player.x,active.scene.player.y,D.a,GL.getError()]');
async function until(expr,label){for(let i=0;i<100;i++){if(await e(expr)){console.log(label,await state());return}await wait(100)}throw Error(label+' '+JSON.stringify(await state()))}
const frame=async name=>writeFileSync(process.env.PROBE_OUT+'/'+name+'.jpg',Buffer.from((await c('Page.captureScreenshot',{format:'jpeg',quality:90})).data,'base64'));
await until("S.state==='play'&&!Sign13.busy",'parked');
await e("Object.assign(S.player,{x:S.XR-1.2,y:S.DY-.45,h:Math.PI/2}); S.cam={camYaw:Math.PI/2,camX:S.player.x,camY:S.player.y,camZ:S.KH}");
console.log('door offer',await e('director.offer()?.[0]'));
await e('director.press()');
await until('D.a>.7','opening');
await frame('altair-door-open');
await e("S.cam={camYaw:Math.atan2(S.XR+.6-S.player.x,S.DY-.54-S.player.y),since:0};S.keys.KeyW=1");
await until('active===club','entered');
await e('S.keys.KeyW=0;C.keys.KeyW=0');
await frame('altair-door-entered');
await e("Sign13.mission.task('friends');Sign13.mission.task('aria');director.finish();Object.assign(C.player,{x:.54,y:C.VY+1.35,h:Math.PI});C.cam={camYaw:Math.PI,camX:.54,camY:C.VY+1.35};C.keys.KeyW=1");
await until('active===street','left');
await e('C.keys.KeyW=0;S.keys.KeyW=0');
await frame('altair-door-left');
await e("Object.assign(S.player,{x:6.2,y:19.2,h:0});S.cam={camX:6.2,camY:19.2}");
await until('Sign13.dialogue.active','Aria outside');
await e('Sign13.dialogue.skip()');
await until("director.talked&&Sign13.flag('dlg.leaving')",'saved the conversation');
await e("Object.assign(S.player,{x:S.CAR.spot.x,y:S.CAR.spot.y,h:Math.atan2(S.CAR.spot.look[0]-S.CAR.spot.x,S.CAR.spot.look[1]-S.CAR.spot.y)});director.press()");
for(let i=0;i<120;i++){
 await wait(150);
 let result;
 try{result=await e("[window.Sign13?.state.step,window.Sign13?.flag('dlg.leaving'),window.Sign13?.mission.here]")}catch{}
 if(result?.[0]==='aries'&&result[1]===1&&result[2]){console.log('Aries retained the conversation and save');break}
 if(i===119)throw Error('Aries handoff stalled '+JSON.stringify(result));
}

await c('Page.navigate',{url:'about:blank'});await wait(200);
