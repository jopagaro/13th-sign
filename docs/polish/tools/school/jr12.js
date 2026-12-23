const TAG='fs-r12mon',VIEWS=[['window','classroom',[-2.6,5,1.7],[-10,5,1.4],1.0],['window-r','classroom',[-2.6,3,1.7],[-10,9,1.5],1.0],['window-l','classroom',[-2.6,8,1.7],[-10,3,1.5],1.0]];
// fix-school (fork): window views from inside, with every overlay hidden. TAG and VIEWS are set per page by the runner line below
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading,.hudhost'))el.style.display='none';0`;
await sleep(3500);await e(hide).catch(()=>0);
const free=async(name,env,eye,at,fov=.95,ms=1800)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(const v of VIEWS)await free(...v);
