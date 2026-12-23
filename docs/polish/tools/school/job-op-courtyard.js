const TAG='op-courtyard',VIEWS=[["aerial-se","yard",[70,-120,60],[0,-15,5]],["aerial-nw","yard",[-90,85,55],[0,-5,5]],["quad-to-tower","yard",[-18,-2,1.7],[20,0,16]],["quad-to-northhall","yard",[16,3,1.7],[-30,0,12]],["carpark-to-lodgegate","yard",[0,-30,1.7],[0,-75,7]],["carpark-to-tower","yard",[-4,-53,1.7],[12,0,20]],["top-down","yard",[0,-2,190],[0,0,0],1.0],["aerial-east","yard",[130,-10,45],[0,-5,8]]];
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
log(await info());
await e(`for(const el of document.querySelectorAll('.s13-card,.s13-fade,#card,#loading'))el.style.display='none';0`).catch(()=>0);
await sleep(4000);await snap(TAG+'-00-default');
const free=async(name,env,eye,at,fov=.95,ms=1800)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await snap(TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(const v of VIEWS)await free(...v);
log(await info());
