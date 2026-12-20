// Script body for the project's muted headless launcher. Pass PLAY.html as the initial page.
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const base=pathToFileURL(process.argv[2]).href.replace(/PLAY.html$/,'');
const scenes={
 boulevard:{x:3.28,y:20.88,h:.27,yaw:.24,pitch:.085},
 cars:{x:3.1,y:21.5,h:1.6,cam:{eye:[-.55,12.3,1.12],at:[4.56,18.25,1.12],fov:.81}},
 gallery:{x:-6.38,y:29.62,h:-1.45,yaw:-1.48,pitch:.05},
 threshold:{x:6.9,y:23.86,h:1.1,yaw:1.1,pitch:-.09},
};
await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await c('Page.addScriptToEvaluateOnNewDocument',{source:'{let n=314;Math.random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296}'});
for(const [tag,path] of Object.entries({old:'altair-street/The-13th-Sign-Altair-Street.html',new:'art/look/street/preview.html'})){
 if(process.env.ONLY&&process.env.ONLY!==tag)continue;
 await c('Page.navigate',{url:base+path+'?test#alone&m=friday&s=leaving'});await sleep(900);
 for(let i=0;i<100&&!await e('window.ready');i++)await sleep(125);
 if(!await e('window.ready'))throw Error('No ready flag on '+path);
 for(const [name,options] of Object.entries(scenes)){
 const data=await e('demo.shot('+JSON.stringify({...options,t:5,steps:0})+')');
 writeFileSync(process.env.OUT+'/'+name+'-'+tag+'.jpg',Buffer.from(data,'base64'));
 console.log(name,tag,await e('gl.getError()'));
 }
}
await c('Page.navigate',{url:'about:blank'});await sleep(400);
