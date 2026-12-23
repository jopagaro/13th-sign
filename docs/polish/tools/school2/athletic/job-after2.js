globalThis.PFX='after2-';
// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const V=[
 ['store','wing',[-60.1,-43.5,1.6],[-68,-48,1.0],1.15],
 ['store-west','wing',[-60.2,-48.6,1.7],[-69.5,-44,1.4],1.15],
 ['store-east','wing',[-68.4,-44.8,1.7],[-59,-43,1.4],1.15],
 ['changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15],
 ['changing-west','wing',[-50.5,-45,1.6],[-57.9,-43,1.3],1.15],
 ['changing-showers','wing',[-48.2,-48.6,1.6],[-57,-46,1.4],1.15],
 ['gym','wing',[-42,-51.2,1.7],[-66,-60,2.5],1.15],
 ['gym-back','wing',[-68,-64.5,1.7],[-46,-52,3],1.15],
 ['gym-north','wing',[-55,-64.6,1.7],[-55,-51,3.2],1.15],
 ['balcony','wing',[-50,-51.4,5.0],[-60,-60,2],1.15]];
const P=globalThis.PFX;for(const v of V)await free(P+v[0],...v.slice(1));
if(P==='after2-'){await free(P+'office','wing',[-61.6,-44.2,1.6],[-59.3,-41.2,1.1],1.1);await free(P+'store-bench','wing',[-66.8,-47.0,1.6],[-69.6,-48.6,1.4],1.1);await free(P+'changing-mirror','wing',[-55.0,-42.4,1.6],[-57.9,-42.9,1.4],1.1);await free(P+'gym-score','wing',[-58,-58,1.7],[-62.2,-50.1,4.2],1.1);await free(P+'gym-bleachers','wing',[-48,-60,1.7],[-41,-56,1.0],1.1)}
