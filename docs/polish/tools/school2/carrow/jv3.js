// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(const v of [
 ['racquet2','hall',[-.6,34.7,1.1],[-1.8,33.2,.45],.8],
 ['decanter','hall',[-.6,24.0,1.45],[-1.5,24.5,.95],.7],
 ['gramophone','hall',[3.2,27.4,1.5],[2.2,28.7,.95],.8],
 ['prints2','hall',[.9,15.9,1.8],[-1.8,15.3,2.1],.8],
 ['farcommode','hall',[-.6,36.8,1.65],[1.8,38.6,1.7],.9],
])await free(v[0],v[1],v[2],v[3],v[4]);
