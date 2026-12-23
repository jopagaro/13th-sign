// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(const v of [
['t-quad-south','yard',[0,-17,1.7],[0,10,3],1.1],
['t-quad-air','yard',[-14,-14,12],[4,12,0],1.1],
['t-cloister','yard',[-18,21.8,1.65],[10,21.8,1.9],1.1],
['t-kitchen-court','yard',[4,36,1.7],[-18,33,2.5],1.1],
['t-kitchen-court-air','yard',[-8,48,14],[-8,30,0],1.1],
['t-carpark','yard',[0,-24,1.7],[-4,-50,1],1.1],
['t-forecourt','yard',[60,-6,1.7],[36,0,4],1.1],
['t-avenue','yard',[80,-5.8,1.7],[200,-5.8,2],1.1],
['t-west-lawn','yard',[-25,-10,1.7],[-55,10,3],1.1],
['t-redwood-grounds','yard',[-40,-30,1.7],[-80,-60,6],1.1],
['t-lodge-gate','yard',[0,-45,1.7],[0,-70,2],1.1],
['t-service-yard','yard',[-30,45,1.7],[-50,50,2],1.1]])await free(...v);
