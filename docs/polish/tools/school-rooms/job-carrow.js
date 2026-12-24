const NEED=["hall"];
// school-rooms: prepended to every job. free(name, scene, eye, at, fov) shoots one view with the HUD hidden; waits for the page and the wing first
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2200)=>{try{const ok=await e(`(()=>{if(!scenes.${env}||!scenes.${env}.scene)return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(let i=0;i<240;i++){if(await e("window.ready===true").catch(()=>0))break;await sleep(1500)}
const NEED_=typeof NEED!=="undefined"?NEED:[];for(let i=0;i<200;i++){if(await e(`(${JSON.stringify(NEED_)}).every(n=>scenes[n]&&scenes[n].scene)`).catch(()=>0))break;await sleep(1500)}
await sleep(6000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
for(const v of [
 ['carrow-decanter','hall',[-.6,24.0,1.45],[-1.5,24.5,.95],.7],
 ['carrow-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['carrow-common','hall',[.6,22,1.6],[6,27,1.0]],
])await free(PFX+v[0],...v.slice(1));
