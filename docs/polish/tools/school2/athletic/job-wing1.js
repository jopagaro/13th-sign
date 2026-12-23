// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
log(await info());
await free('w1-lobby','wing',[-41.2,-41.2,1.7],[-46,-48,1.4],1.1);
await free('w1-lobby-door','wing',[-45.5,-47,1.7],[-40,-44.5,1.4],1.1);
await free('w1-gym','wing',[-42,-51.2,1.7],[-66,-60,2.5],1.15);
await free('w1-gym-back','wing',[-68,-64.5,1.7],[-46,-52,3],1.15);
await free('w1-balcony','wing',[-50,-51.4,5.0],[-60,-60,2],1.15);
await free('w1-changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15);
await free('w1-showers','wing',[-56.5,-48.8,1.6],[-50,-42,1.2],1.15);
await free('w1-store','wing',[-59,-41.5,1.6],[-68,-48,1.0],1.15);
await free('w1-store2','wing',[-68.5,-49.2,1.7],[-60,-42,1.0],1.15);
