// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
for(const v of [
 ['hall-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['hall-corridor-back','hall',[-.3,31,1.6],[.2,10,1.3]],
 ['hall-pictures','hall',[1.2,12.2,1.6],[-1.8,16.5,1.6]],
 ['hall-sticks','hall',[-1.1,9.3,1.5],[1.8,12.6,.8]],
 ['hall-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
 ['hall-doors','hall',[-.8,30.5,1.5],[1.8,34.5,1.2]],
 ['hall-nearend','hall',[.8,4.5,1.5],[-1.2,0,.4]],
 ['hall-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['hall-common-tv','hall',[4.3,24.2,1.55],[4.3,29,1.6]],
 ['hall-common-dart','hall',[3.6,25.6,1.6],[2.6,29,1.6]],
 ['hall-common-corner','hall',[5.6,27.4,1.6],[2.2,21.4,.9]],
 ['hall-common-fire','hall',[3,27.8,1.6],[6.6,22.5,1.1]],
 ['hall-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['hall-lobby-coats','hall',[-7.2,-9,-1.6],[-4.55,-5.5,-2.2]],
 ['hall-lobby-trunk','hall',[-5,-10.6,-1.5],[-8.15,-7.6,-2.5]],
 ['hall-lobby-bike','hall',[-5.3,-7.5,-1.6],[-8.15,-4.2,-2.6]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
