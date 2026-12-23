// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
await e("greatHall&&greatHall.set(1);scenes.wing.scene.GH.ghDoor(1);0").catch(x=>log('open fail',String(x)));
for(const v of [
 ['gh-fire-close','wing',[28.25,15.2,1.9],[28.25,19.6,2.0],1.0],
 ['gh-heads-board','wing',[31.0,10.5,1.8],[32.25,7.6,2.2],.9],
 ['gh-doors-inside','wing',[26.0,9.0,1.7],[24.7,4.4,2.0],1.0],
 ['eh-office','wing',[31.5,1.0,1.6],[32.6,4.2,1.7],.9],
 ['eh-memorial','wing',[31.0,-2.0,1.7],[28.8,-2.7,2.2],.9],
 ['eh-desk','wing',[32.6,-1.2,1.7],[33.3,-3.0,1.1],.9],
])await free(v[0],...v.slice(1));
// gameplay camera: walk in through the doors
await e("(()=>{const w=scenes.wing.scene;w.free=null;active=scenes.wing;w.place(24.7,2.4,w.Z0,0);return 1})()");await sleep(500);
for(let i=0;i<70;i++){const d=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(24.7-p.x,8.5-p.y);w.cam={camYaw:Math.atan2(24.7-p.x,8.5-p.y)+.0,since:0};w.keys.KeyW=d>.3?1:0;return d})()`);if(d<.3)break;await sleep(60)}
await e("active.scene.keys.KeyW=0");await sleep(800);await e(hide).catch(()=>0);await snap('play-in-hall');
log(await e("JSON.stringify(active.scene.$('place').textContent)"));
