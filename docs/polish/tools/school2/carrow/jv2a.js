// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
log('nl',await e('JSON.stringify(scenes.hall.scene.ENV.carrowNL())').catch(x=>String(x)));
const ex=[
 ['decanter','hall',[-.6,24.0,1.45],[-1.5,24.5,.95],.7],
 ['gramophone','hall',[3.2,27.4,1.5],[2.2,28.7,.95],.8],
 ['racquet','hall',[.2,31.8,1.3],[-1.8,33.3,.45],.8],
 ['seat','hall',[-.6,16.2,1.5],[-2.1,17.4,.4],.8],
 ['prints','hall',[1.2,13.6,1.7],[-1.8,14.2,1.8],1.0],
 ['bigpic','hall',[1.0,7.0,1.7],[-1.8,8.8,1.9],1.0],
 ['farcommode','hall',[-.6,36.8,1.65],[1.8,38.6,1.7],.9],
];
for(const v of ex)await free(v[0],v[1],v[2],v[3],v[4]);
const hide2=`for(const el of document.querySelectorAll('body *'))if(/^(goal|eye|place|hint|dlg|bubble)/i.test(el.id||'')||/dlg|bubble|say|hint|goal/i.test(el.className||''))el.style.visibility='hidden';0`;
for(const v of [
 ['corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['corridor-back','hall',[0,38,1.6],[0,10,1.3]],
 ['fitz-end','hall',[.4,27,1.6],[-1.2,38,1.2]],
 ['console','hall',[1.2,22.2,1.6],[-1.8,25.6,1.3],.9],
 ['commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['commonroom-fire','hall',[2.4,23,1.7],[7,25.5,1.3]],
 ['commonroom-books','hall',[5.2,27.6,1.6],[3.6,21,1.2]],
 ['commonroom-chest','hall',[4.6,22.3,1.6],[4.2,29,1.2]],
 ['coffee','hall',[3.2,24.3,1.5],[4.4,25,.4],.9],
 ['portrait','hall',[-.6,13,1.7],[1.8,13,1.85],.9],
 ['nearend','hall',[0,8,1.6],[0,0,1.6]],
 ['landing','hall',[-1.2,.6,1.65],[-6,5.5,.8]],
 ['lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['lobby-back','hall',[-6,-3,-1.45],[-6,-12,-1.6]],
 ['floor','hall',[0,14,1.7],[0,18,0],.9],
])await free(v[0],v[1],v[2],v[3],v[4]||1.0);
log(await info());
