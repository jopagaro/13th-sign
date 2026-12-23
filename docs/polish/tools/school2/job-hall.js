// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
for(const v of [
 ['wing-stair-to-greathall-doors','wing',[26.5,-2.5,1.9],[24.7,3.8,1.6]],
 ['wing-stair-foot-east','wing',[22,0,1.9],[28.4,0,2]],
 ['wing-library','wing',[24,-6,2.2],[32,-16,2.6]],
 ['wing-corridor','wing',[33,5.7,9.8],[22.5,5.7,9.6]],
 ['yard-cloister-east-chapel-door','yard',[3,16,1.7],[11,23.6,2.2]],
 ['yard-quad-north','yard',[-15,-16,2],[4,24,7]],
 ['yard-quad-west-northhall','yard',[12,-8,1.8],[-22,-10,3.5]],
 ['yard-carpark-west-wall','yard',[6,-44,1.7],[-15,-42,1.8]],
 ['yard-carpark-east-wall','yard',[-6,-44,1.7],[15,-42,1.8]],
 ['hall-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['hall-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['hall-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['room-207','room',[4.1,.8,1.6],[4.1,5,1.2]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
