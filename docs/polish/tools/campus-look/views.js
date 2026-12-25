// campus-look: fixed eye-height cameras on the newer outdoor areas (campus frame) + the quad as the bar. TAG, HOURS (list of 'HH:MM' or null) come from the job's first lines.
const hide=`(()=>{const off=root=>{for(const el of root.querySelectorAll('body *, :host *'))if(el.tagName!=='CANVAS'&&!el.shadowRoot&&!el.querySelector('canvas'))el.style.visibility='hidden'};off(document);for(const n in scenes){const r=scenes[n].host&&scenes[n].host.shadowRoot;if(r)for(const el of r.querySelectorAll('*'))if(el.tagName!=='CANVAS'&&!el.querySelector('canvas'))el.style.visibility='hidden'}return 0})()`;
const cost=async()=>e(`(()=>{const S=scenes.yard.scene,gl=S.gl,px=new Uint8Array(4);S.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let i=0;i<12;i++){S.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return +((performance.now()-t)/12).toFixed(2)})()`).catch(x=>-1);
const free=async(name,env,eye,at,fov=1.0,ms=2400)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(TAG+'-'+name);COST[name]=await cost()}catch(x){log('free fail',name,String(x).slice(0,200))}};
const ALL=[
['quad','yard',[-19,-17.5,1.7],[8,10,3],1.05],
['forecourt','yard',[60.5,-14,1.7],[46,-4,3],1.05],
['east-front','yard',[52,-17,1.7],[34.5,2,7],1.05],
['avenue','yard',[66,-5.8,1.7],[160,-5.8,5],1.0],
['avenue-back','yard',[120,-6.5,1.7],[40,-5.8,7],1.0],
['kitchen-court','yard',[6,33.5,1.7],[-18,38,2.6],1.1],
['service-lane','yard',[30,50,1.7],[-30,50,3],1.0],
['west-walk','yard',[-41,-36,1.7],[-41,10,3],1.0],
['west-lawn','yard',[-40,-12,1.7],[-62,6,3.5],1.1],
['whitcombe','yard',[-46,8,1.7],[-60.5,1,2.6],1.05],
['service-yard','yard',[-40,35,1.7],[-62,42,1.6],1.1],
];
const COST={};
await sleep(5000);await e(hide).catch(()=>0);
for(const H of HOURS){
 if(H){await e(`Sign13.time.set('${H}')`);await sleep(4500)}
 log(await e(`JSON.stringify({t:Sign13.time.label(),now:scenes.yard.scene.NOW===scenes.yard.scene.HOURS.night?'night':scenes.yard.scene.NOW===scenes.yard.scene.HOURS.dusk?'dusk':scenes.yard.scene.NOW===scenes.yard.scene.HOURS.morning?'morning':'afternoon'})`).catch(x=>String(x)));
 const T0=TAG;TAG=T0+(H?'-'+H.replace(':',''):'');
 for(const v of (typeof ONLY!=='undefined'?ALL.filter(v=>ONLY.includes(v[0])):ALL))await free(...v);
 TAG=T0;log('cost ms',JSON.stringify(COST));
}
