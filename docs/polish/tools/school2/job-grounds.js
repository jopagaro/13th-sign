// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const errs=await e("(window.__errs||[]).length");log('errs',errs);log(await e("JSON.stringify(window.ready)"));
for(const v of [
['g-kitchen-court','yard',[6,33,1.7],[-18,38,2.6],1.1],
['g-kitchen-court2','yard',[-21,32.2,1.7],[0,40,3],1.1],
['g-kitchen-court3','yard',[-4,36,1.7],[-28,30,4.5],1.1],
['g-kitchen-court-air','yard',[8,24,18],[-14,40,0],1.1],
['g-lane-arch','yard',[-20,50,1.7],[-40,50,2.4],1.1],
['g-service-yard','yard',[-40,35,1.7],[-62,42,1.6],1.1],
['g-yard-nwblock','yard',[-52,40,2],[-34.5,30,5],1.1],
['g-west-lawn','yard',[-40,-12,1.7],[-62,6,3.5],1.1],
['g-whitcombe','yard',[-45,8,2],[-61,1,4],1.0],
['g-whitcombe-porch','yard',[-53,4,1.7],[-60.5,1,3],1.0],
['g-forecourt','yard',[58,-12,1.7],[38,-2,5],1.1],
['g-avenue','yard',[62,-5.8,1.7],[160,-5.8,6],1.0],
['g-avenue-back','yard',[150,-4,1.7],[50,-5.8,5],1.0],
['g-north-air','yard',[-6,6,58],[-14,38,0],1.0],
['g-west-air','yard',[-20,-30,35],[-55,8,0],1.1]])await free(...v);
