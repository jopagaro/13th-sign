// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(let i=0;i<120;i++){if(await e("!!(window.ready&&scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)").catch(()=>0))break;await sleep(2000)}log("wing",await e("!!(scenes.wing&&scenes.wing.scene)"),"CK",await e("!!(scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)"));
for(const v of [
 ['after-landing-gate','wing',[24.0,3.35,9.75],[21.9,2.2,9.6],1.1],
 ['after-stair-from-hall','wing',[25.6,-2.6,5.2],[21.9,2.0,11.2],1.2],
 ['after-room-overview','wing',[25.95,-2.35,16.3],[22.6,0.9,14.4],1.25],
 ['after-west-dial','wing',[24.6,0.4,15.1],[20.85,0,15.7],1.15],
 ['after-movement','wing',[24.3,1.45,15.05],[23.4,0,14.55],0.95],
 ['after-view-out','wing',[21.75,1.55,14.65],[20.2,0.75,14.1],0.95],
 ['after-stair-from-room','wing',[24.2,-1.2,15.5],[21.9,2.0,13.1],1.15],
 ['after-north-dial','wing',[23.9,-1.7,15.0],[23.55,2.7,15.9],1.15],
 ['after-weights','wing',[23.0,0.9,15.6],[25.6,-2.4,14.6],1.1],
])await free(v[0],...v.slice(1));
