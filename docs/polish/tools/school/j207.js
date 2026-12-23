const TAG='fs-207am',VIEWS=[['window','room',[4.1,1.4,1.6],[4.1,-3,1.75],1.0],['window-wide','room',[5.0,3.6,1.6],[4.1,-3,1.5],1.1]];await sleep(9000);
// fix-school (fork): window views from inside, with every overlay hidden. TAG and VIEWS are set per page by the runner line below
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading,.hudhost'))el.style.display='none';0`;
await sleep(3500);await e(hide).catch(()=>0);
const free=async(name,env,eye,at,fov=.95,ms=1800)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(const v of VIEWS)await free(...v);
