// fix-school: the forest round the walked school, and how fast it draws. TAG from the page hash.
const TAG=(await e('location.hash')).match(/s=([\w-]+)/)[1],VIEWS=[["quad-to-tower","yard",[-18,-2,1.7],[20,0,16]],["quad-to-northhall","yard",[16,3,1.7],[-30,0,12]],["carpark-to-lodgegate","yard",[0,-30,1.7],[0,-75,7]],
 ["lane-south","yard",[0,-62,1.7],[0,-130,6]],["lane-to-gate","yard",[-2.7,-80,1.7],[0,-30,10]],["west-wall","yard",[-30,-42,1.7],[-14,-42,2]],["crane","yard",[30,-110,48],[0,-20,5]],["aerial-nw","yard",[-120,110,70],[0,-5,5]]];
await e(`for(const el of document.querySelectorAll('.s13-card,.s13-fade,#card,#loading'))el.style.display='none';0`).catch(()=>0);
await sleep(4000);await snap('fs-'+TAG+'-00-default');
const fps=async()=>e(`new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r((n/((performance.now()-t0)/1000)).toFixed(1))};requestAnimationFrame(f)})`);
log('fps default',await fps());
const free=async(name,env,eye,at,fov=.95,ms=1800)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await snap('fs-'+TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
for(const v of VIEWS){await free(...v);if(v[0]==='quad-to-tower'||v[0]==='lane-to-gate')log('fps',v[0],await fps())}
log(await e(`JSON.stringify({K:LOOK.K&&LOOK.K.shader,mem:performance.memory&&performance.memory.usedJSHeapSize/1e6|0})`).catch(x=>String(x)));
