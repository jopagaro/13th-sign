// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
await e("greatHall&&greatHall.set(1);scenes.wing.scene.GH.ghDoor(1);0").catch(x=>log('open fail',String(x)));
for(const v of [
 ['gh-from-doors','wing',[24.0,5.0,1.7],[29,17,2.4],1.15],
 ['gh-from-dais','wing',[28.25,18.7,2.6],[27,6,2.6],1.15],
 ['gh-west-windows','wing',[33.2,10,1.9],[22.4,13.5,4.2],1.1],
 ['gh-gallery','wing',[27.5,15,1.8],[29,4.6,3.4],1.1],
 ['gh-fire','wing',[26.2,13.0,1.75],[28.25,19.6,2.4],1.0],
 ['gh-table','wing',[23.3,13.4,1.5],[25.4,10.5,.9],1.0],
 ['stair-to-gh-doors','wing',[26.5,-1.6,1.8],[24.7,4.8,1.5],1.1],
 ['stair-to-arch','wing',[22.2,.2,1.8],[30,0,1.6],1.1],
 ['eh-from-arch','wing',[29.1,-.6,1.7],[34.3,0,1.6],1.15],
 ['eh-north','wing',[31.4,-3.3,1.7],[32,4.2,1.6],1.15],
 ['eh-south','wing',[31.4,3.2,1.7],[31.5,-4.2,1.4],1.15],
 ['eh-west','wing',[33.6,0.6,1.7],[28.8,-.3,2.0],1.15],
])await free(v[0],...v.slice(1));
log(await info());
