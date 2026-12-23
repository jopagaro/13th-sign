// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
log(await info());
await free('y1-west-wall','yard',[-4,-44,1.7],[-15,-42.1,1.4],1.0);
await free('y1-east-wall','yard',[4,-44,1.7],[15,-42.1,1.4],1.0);
await free('y1-west-path','yard',[-17,-42.3,1.7],[-40,-45,2.5],1.0);
await free('y1-front','yard',[-30,-41,1.8],[-40,-46,3.5],1.0);
await free('y1-front-far','yard',[-28,-56,5],[-55,-52,4],1.0);
await free('y1-high','yard',[-6,-36,12],[-50,-55,2],1.0);
await free('y1-east-path','yard',[16.5,-42.1,1.7],[28,-42.1,1.4],1.0);
await free('y1-air','yard',[-10,-25,40],[-70,-80,0],1.0);
