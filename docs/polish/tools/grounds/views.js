// school-grounds: the fixed cameras (campus frame). TAG and DIR come from the job's first line.
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const free=async(name,env,eye,at,fov=1.0,ms=2200)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(TAG+'-'+name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);await e(hide).catch(()=>0);
log(await e(`JSON.stringify({scenes:Object.keys(scenes),t:Sign13.time.label(),errs:(window.__errs||[]).length})`).catch(x=>String(x)));
const ALL=[
['quad-sw','yard',[-19,-17.5,1.7],[8,10,3],1.05],
['quad-ne','yard',[19,17,1.7],[-6,-8,3],1.05],
['quad-air','yard',[0,-34,26],[0,4,0],1.1],
['carpark','yard',[0,-31,1.8],[0,-60,2.5],1.05],
['lane','yard',[0,-60,1.7],[0,-130,8],1.0],
['west-lawn','yard',[-40,-12,1.7],[-62,6,3.5],1.1],
['west-walk','yard',[-41,-36,1.7],[-41,10,3],1.0],
['service-yard','yard',[-40,35,1.7],[-62,42,1.6],1.1],
['kitchen-court','yard',[6,33,1.7],[-18,38,2.6],1.1],
['forecourt','yard',[58,-12,1.7],[38,-2,5],1.1],
['avenue','yard',[62,-5.8,1.7],[160,-5.8,4],1.0],
['forest-floor','yard',[-48,-24,1.6],[-95,-40,6],1.05],
['field','yard',[-72,-78,2.2],[-110,-104,2],1.05],
['aerial','yard',[12,-24,36],[-14,-52,0],1.1],
['avenue-back','yard',[140,-5.8,1.7],[40,-5.8,8],1.0],
['whitcombe','yard',[-46,8,1.7],[-60,4,2.2],1.05],
['quad-south','yard',[5,-8,1.7],[-6,-20,1.5],1.05],
['pavilion','yard',[-66,-82,2.2],[-78,-58,3],1.05],
['service-yard2','yard',[-60,38,1.7],[-44,50,2],1.1],
['quad-tower','yard',[8,4,1.7],[20,0,4],1.05],
];
for(const v of (typeof ONLY!=='undefined'?ALL.filter(v=>ONLY.includes(v[0])):ALL))await free(...v);
