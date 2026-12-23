const TAG='op-courtyard2',VIEWS=[["lane-south","yard",[0,-62,1.7],[0,-130,6]],["northhall-west","yard",[-50,-10,1.7],[-30,10,10]],["service-lane","yard",[-10,50,1.7],[-40,45,5]]];
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
log(await info());
await e(`for(const el of document.querySelectorAll('.s13-card,.s13-fade,#card,#loading'))el.style.display='none';0`).catch(()=>0);
await sleep(4000);await snap(TAG+'-00-default');
const free=async(name,env,eye,at,fov=.95,ms=1800)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await snap(TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(const v of VIEWS)await free(...v);
log(await info());
