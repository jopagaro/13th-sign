// fix-school (fork): Carrow House (bt-carrow: North Hall's hall in its Carrow dress) — corridor and windows
await sleep(6000);
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading,.hudhost'))el.style.display='none';0`;
for(const [n,eye,at] of [['corr',[.3,9,1.6],[0,30,1.4]],['win-a',[.3,12,1.6],[-6,12,1.8]],['win-b',[.3,12,1.6],[6,12,1.8]],['lobby',[.6,30,1.6],[0,20,1.3]]]){
 await e(`active=scenes.hall;for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:1.0};0`);await sleep(1800);await e(hide).catch(()=>0);await snap('fs-carrow-'+n)}
