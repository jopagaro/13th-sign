const NEED=["wing","hall","room"];
// school-rooms: prepended to every job. free(name, scene, eye, at, fov) shoots one view with the HUD hidden; waits for the page and the wing first
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2200)=>{try{const ok=await e(`(()=>{if(!scenes.${env}||!scenes.${env}.scene)return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(let i=0;i<240;i++){if(await e("window.ready===true").catch(()=>0))break;await sleep(1500)}
const NEED_=typeof NEED!=="undefined"?NEED:[];for(let i=0;i<200;i++){if(await e(`(${JSON.stringify(NEED_)}).every(n=>scenes[n]&&scenes[n].scene)`).catch(()=>0))break;await sleep(1500)}
await sleep(6000);log(await info());await e(hide).catch(()=>0);
const PFX=globalThis.PFX||"";
await e("try{greatHall&&greatHall.set(1);scenes.wing.scene.GH.ghDoor(1)}catch(x){};0").catch(()=>0);
for(const v of [
 ['gh-doors','wing',[24.0,5.0,1.7],[29,17,2.4],1.15],
 ['gh-dais','wing',[28.25,18.7,2.6],[27,6,2.6],1.15],
 ['gh-west','wing',[33.2,10,1.9],[22.4,13.5,4.2],1.1],
 ['gh-fire','wing',[26.2,13.0,1.75],[28.25,19.6,2.4],1.0],
 ['gh-table','wing',[23.3,13.4,1.5],[25.4,10.5,.9],1.0],
 ['eh-arch','wing',[29.1,-.6,1.7],[34.3,0,1.6],1.15],
 ['eh-north','wing',[31.4,-3.3,1.7],[32,4.2,1.6],1.15],
 ['eh-south','wing',[31.4,3.2,1.7],[31.5,-4.2,1.4],1.15],
 ['stair-hall','wing',[22,0,1.9],[28.4,0,2],1.1],
 ['library','wing',[24,-6,2.2],[32,-16,2.6],1.1],
 ['library-desk','wing',[26,-15,1.7],[23,-18.5,1.0],1.0],
 ['corridor3','wing',[33,5.7,9.8],[22.5,5.7,9.6],1.1],
 ['clock-room','wing',[25.95,-2.35,16.3],[22.6,0.9,14.4],1.25],
 ['clock-weights','wing',[23.0,0.9,15.6],[25.6,-2.4,14.6],1.1],
 ['lr-hall','wing',[-15.5,25.3,6.6],[6,25.3,6.4],1.15],
 ['lr-fire','wing',[-8.8,23.5,6.4],[-8.8,30,7.4],1.25],
 ['lr-dais','wing',[-1.5,27.5,6.6],[7.5,24,6.2],1.1],
 ['ch-nave','wing',[15.4,29.6,1.7],[15.4,41,4.5],1.1],
 ['ch-ante','wing',[16.5,27.5,1.7],[11,23.8,1.6],1.1],
 ['ath-lobby','wing',[-43.6,-43.6,1.7],[-43.4,-49.9,3.9],1.15],
 ['ath-changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15],
 ['ath-lockers','wing',[-51.5,-47.8,1.6],[-47.2,-42.6,1.4],1.1],
 ['ath-gym','wing',[-42,-51.2,1.7],[-66,-60,2.5],1.15],
 ['ath-store','wing',[-60.1,-43.5,1.6],[-68,-48,1.0],1.15],
 ['nh-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['nh-pictures','hall',[1.2,12.2,1.6],[-1.8,16.5,1.6]],
 ['nh-common','hall',[.6,22,1.6],[6,27,1.0]],
 ['nh-common-fire','hall',[3,27.8,1.6],[6.6,22.5,1.1]],
 ['nh-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['nh-lobby-coats','hall',[-7.2,-9,-1.6],[-4.55,-5.5,-2.2]],
 ['r207','room',[4.1,.8,1.6],[4.1,5,1.2]],
 ['r207-wide','room',[5.9,.4,1.7],[2.6,4.6,.9]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
