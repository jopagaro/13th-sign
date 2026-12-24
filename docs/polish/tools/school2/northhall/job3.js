for(let i=0;i<300&&!(await e('window.ready===true').catch(()=>0));i++)await sleep(1000);log('ready2',await e('String(window.ready)'));await sleep(4000);
// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
for(const v of [
 ['hall-notice','hall',[.2,28.6,1.7],[1.8,29.75,1.7]],
 ['hall-crate','hall',[.1,29.2,1.3],[1.6,30.45,.3]],
 ['hall-stand','hall',[.3,11.2,1.3],[1.65,12.25,.6]],
 ['hall-kettle','hall',[3.4,22.6,1.45],[2.2,21.2,.85]],
 ['hall-hearth','hall',[5.0,23.2,1.3],[6.3,24.5,.2]],
 ['hall-lobby-front','hall',[-6.0,-8.5,-1.6],[-7.8,-12,-2.0]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
