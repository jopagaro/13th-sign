// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
await e("for(const d of ['lib-errand','chirp','shortcut'])Sign13.flag('dlg.'+d,1);0").catch(()=>0);
await e("(()=>{active=scenes.wing;for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;const w=active.scene;w.free=null;w.place(24.7,1.2,w.Z0,0);return 1})()");
await sleep(800);
const walk=async(pts,tag)=>{for(const [x,y,expectBlock] of pts){const t=Date.now();let d;
 while(Date.now()-t<(expectBlock?3500:9000)){d=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y);w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=d>.24?1:0;return d})()`);if(d<.24)break;await sleep(60)}
 await e("active.scene.keys.KeyW=0");const p=await e("[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)).concat([greatHall&&+greatHall.a.toFixed(2)])");
 log(tag,'to',x,y,'at',JSON.stringify(p),d<.24?'OK':expectBlock?'BLOCKED (expected)':'STUCK');}};
await walk([[24.7,3.0],[24.7,5.6],[24.7,8.0],[26.55,8.6],[26.55,15.8],[27.5,16.6],[28.0,18.4],[27.5,16.2],[26.55,15.6],[26.55,8.0],[24.7,6.0],[24.7,3.0],[24.7,1.0]],'GH');
await snap('walk-back-in-stairhall');
await walk([[22.9,11.0],[24.9,11.0,1]],'TABLE');
await e("(()=>{const w=active.scene;w.place(26.5,0,w.Z0,PI/2);return 1})()").catch(x=>log(String(x)));
await e("(()=>{const w=active.scene;w.place(26.5,0,w.Z0,Math.PI/2);return 1})()");await sleep(600);
await walk([[28.0,0],[29.6,0],[31.5,1.8],[33.6,0],[33.6,-1.2],[30.5,-2.0],[29.2,0],[27.0,0],[25.5,0.5]],'EH');
await walk([[27.0,0],[29.6,0],[30.5,-3.9,1]],'CABINET');
await walk([[34.6,0,1]],'FRONTDOOR');
log(await info());
