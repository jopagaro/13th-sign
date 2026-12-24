for(let i=0;i<300&&!(await e('window.ready===true').catch(()=>0));i++)await sleep(1000);log('ready2',await e('String(window.ready)').catch(x=>String(x)));await sleep(4000);
// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(const v of [
 ['carrow-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['carrow-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['carrow-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
 ['carrow-sticks','hall',[-1.1,9.3,1.5],[1.8,12.6,.8]],
 ['carrow-kettle','hall',[3.4,22.6,1.45],[2.2,21.2,.85]],
 ['carrow-lobby-bike','hall',[-5.3,-7.5,-1.6],[-8.15,-4.2,-2.6]],
 ['carrow-lobby-front','hall',[-6.0,-8.5,-1.6],[-7.8,-12,-2.0]],
])await free((globalThis.PFX||'')+v[0],...v.slice(1));
log(await info());
