// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(let i=0;i<120;i++){if(await e("!!(window.ready&&scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)").catch(()=>0))break;await sleep(2000)}
const PFX='after';
for(const v of [
 ['lr-south','wing',[-4.4,28.6,6.9],[-4.4,20.55,7.4],1.1],
 ['gh-east','wing',[25.2,11.3,2.3],[34.1,11.3,2.5],1.15],
 ['gh-headmaster','wing',[26.3,12.0,1.9],[22.4,14.7,2.9],0.75],
 ['lr-pic','wing',[-2.2,23.4,6.6],[0,20.55,7.6],0.9],
])await free(PFX+'-'+v[0],v[1],v[2],v[3],v[4]);
