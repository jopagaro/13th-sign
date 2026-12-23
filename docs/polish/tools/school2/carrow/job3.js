// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(const v of [
 ['out-common-n1','hall',[5.6,22.45,1.75],[8,22.2,1.5],.8],
 ['out-common-n2','hall',[5.6,27.55,1.75],[8,28.5,1.6],.8],
 ['out-bay-s','hall',[-.9,11,1.75],[-4,11.3,1.35],.8],
 ['out-landing-s','hall',[-4.3,4.6,1.75],[-7,4.2,1.4],.8],
 ['out-end-w','hall',[0,38.3,1.8],[0,41,1.7],.8],
 ['portrait','hall',[-.6,13,1.7],[1.8,13,1.85],.9],
])await free(v[0],v[1],v[2],v[3],v[4]);
