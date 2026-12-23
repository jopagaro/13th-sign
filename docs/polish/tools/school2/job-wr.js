// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(let i=0;i<120;i++){if(await e("!!(window.ready&&scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)").catch(()=>0))break;await sleep(2000)}
const PFX=globalThis.PFX||'before';
for(const v of [
 ['gh-south','wing',[33.3,5.0,3.1],[25.0,17.5,2.6],1.2],
 ['gh-north','wing',[28.2,18.8,3.6],[28.2,6.0,2.3],1.2],
 ['gh-west','wing',[33.2,12.1,2.5],[22.4,12.1,3.4],1.15],
 ['gh-dais','wing',[29.5,11.0,2.0],[27.0,19.6,3.6],1.1],
 ['eh','wing',[33.7,-3.7,2.3],[29.0,2.4,1.7],1.25],
 ['eh-west','wing',[33.5,1.5,2.0],[28.8,-1.0,2.2],1.1],
 ['lr-east','wing',[7.6,25.3,7.4],[-15.0,25.3,6.4],1.15],
 ['lr-west','wing',[-15.5,25.3,7.3],[6.0,25.3,6.6],1.15],
 ['lr-north','wing',[-4.0,21.4,6.8],[-4.0,30.1,7.2],1.2],
 ['ck','wing',[25.95,-2.35,16.3],[22.6,0.9,14.4],1.25],
 ['ck-north','wing',[24.0,-2.2,15.2],[23.3,2.7,15.3],1.2],
])await free(PFX+'-'+v[0],...v.slice(1));
