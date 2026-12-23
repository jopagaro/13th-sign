globalThis.PFX='after3-';
// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
const V=[
 ['changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15],
 ['changing-arch','wing',[-50.2,-42.6,1.6],[-56.4,-46.5,1.5],1.1],
 ['changing-island','wing',[-48.0,-48.8,1.6],[-52.0,-44.6,1.3],1.1],
 ['changing-lockers','wing',[-51.5,-47.8,1.6],[-47.2,-42.6,1.4],1.1],
 ['changing-board','wing',[-49.8,-44.4,1.6],[-49.4,-49.9,1.9],1.0],
 ['gym','wing',[-42,-51.2,1.7],[-66,-60,2.5],1.15],
 ['gym-back','wing',[-68,-64.5,1.7],[-46,-52,3],1.15],
 ['gym-basket','wing',[-60.5,-60.5,1.7],[-66.5,-58.3,3.2],1.1],
 ['gym-basket-e','wing',[-49.5,-56.0,1.7],[-43.5,-58.3,3.2],1.1],
 ['gym-horse','wing',[-60.2,-61.2,1.6],[-64.6,-63.6,.9],1.1],
 ['gym-north','wing',[-55,-64.6,1.7],[-55,-51,3.2],1.15],
 ['balcony','wing',[-50,-51.4,5.0],[-60,-60,2],1.15],
 ['balcony-pics','wing',[-52.0,-51.4,4.6],[-52.0,-50.1,4.7],1.2],
 ['hall-pics','wing',[-43.6,-43.6,1.7],[-43.4,-49.9,3.9],1.15],
 ['hall-lost','wing',[-44.6,-42.6,1.6],[-46.6,-41.3,.9],1.1],
 ['gym-mop','wing',[-58.6,-53.0,1.6],[-61.0,-50.4,.7],1.1],
 ['store','wing',[-60.1,-43.5,1.6],[-68,-48,1.0],1.15]];
const P=globalThis.PFX;for(const v of V)await free(P+v[0],...v.slice(1));
