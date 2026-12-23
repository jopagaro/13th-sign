const TAG='fs-neck';await sleep(6000);
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading,.hudhost'))el.style.display='none';0`;
const who=await e(`JSON.stringify(scenes.yard.scene.chars.map(c=>[c.as||c.look&&c.look.as||'?',+c.x.toFixed(1),+c.y.toFixed(1),+(c.h||0).toFixed(2),c.gone||0]))`);log(who);
const L=JSON.parse(who);
for(const [n,x,y,h,g] of L){if(g||!['charlie','julian','sebastian','theo','darius'].includes(n))continue;
 const fx=Math.sin(h),fy=Math.cos(h),eye=[x-fx*.75,y-fy*.75,1.62],at=[x,y,1.42];
 await e(`active=scenes.yard;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:.6};0`);await sleep(1500);await e(hide).catch(()=>0);await snap(TAG+'-'+n)}
