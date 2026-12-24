const NEED=["wing"];
// school-rooms: prepended to every job. free(name, scene, eye, at, fov) shoots one view with the HUD hidden; waits for the page and the wing first
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2200)=>{try{const ok=await e(`(()=>{if(!scenes.${env}||!scenes.${env}.scene)return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(let i=0;i<240;i++){if(await e("window.ready===true").catch(()=>0))break;await sleep(1500)}
const NEED_=typeof NEED!=="undefined"?NEED:[];for(let i=0;i<200;i++){if(await e(`(${JSON.stringify(NEED_)}).every(n=>scenes[n]&&scenes[n].scene)`).catch(()=>0))break;await sleep(1500)}
await sleep(6000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
for(const v of [
 ['stair-south','wing',[23.6,1.8,1.7],[24.6,-3.8,3.2],1.15],
 ['stair-east','wing',[22.4,0.4,1.7],[28.4,0.0,5.8],1.2],
 ['stair-north','wing',[24.0,-1.6,2.0],[26.3,3.8,8.0],1.2],
 ['stair-hall','wing',[22,0,1.9],[28.4,0,2],1.1],
 ['stair-up','wing',[21.6,-2.6,1.6],[27.5,2.5,7.5],1.25],
])await free(PFX+v[0],...v.slice(1));
