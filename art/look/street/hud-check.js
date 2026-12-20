const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const base=pathToFileURL(process.argv[2]).href.replace(/PLAY.html$/,'');
await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await c('Page.addScriptToEvaluateOnNewDocument',{source:'{let n=314;Math.random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296}'});
for (const [tag,path] of Object.entries({old:'altair-street/The-13th-Sign-Altair-Street.html',new:'art/look/street/preview.html'})){
 await c('Page.navigate',{url:base+path+'#alone&m=friday&s=leaving'});await sleep(1000);
 for(let i=0;i<90&&!await e('window.ready');i++)await sleep(100);
 if(!await e('window.ready'))throw Error('No ready flag on '+path);
 await sleep(950);
 for(const [name,pos] of [['hud',null],['aria',[6.72,21.5,-2.86]]]){
  if(pos)await e('player.x=camX=6.72;player.y=camY=21.5;camYaw=player.h=-2.86');
  await sleep(pos?3280:350);
  console.log(tag,name,await e('[Sign13.state.step,Sign13.mission.here,Sign13.dialogue.active,gl.getError()]'));
  const data=await c('Page.captureScreenshot',{format:'jpeg',quality:95});
  writeFileSync(process.env.OUT+'/'+name+'-'+tag+'.jpg',Buffer.from(data.data,'base64'));
 }
}
await c('Page.navigate',{url:'about:blank'});await sleep(450);
