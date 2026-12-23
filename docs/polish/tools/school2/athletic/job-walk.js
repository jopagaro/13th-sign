// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
// the walk: from the quad through the cloister door into the chapel, up the aisle to the rail, up the stair to the organ loft, down, and back out to the quad
const P='walk-';
const st=async()=>e(`JSON.stringify({s:active.name,p:[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)),door:doorways.find(d=>d.name==='athletic')?.door?.a?.toFixed(2),sw:JSON.stringify(scenes.yard.scene.swing),open:active.open.map(d=>d.name),cam:active.scene.camera().eye.map(v=>+v.toFixed(2))})`);
const go=async(x,y,run=0)=>{let r;for(let i=0;i<220;i++){r=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=d<.25;if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:${run};return {done,d:+d.toFixed(2),s:active.name,p:[p.x,p.y,p.z].map(v=>+v.toFixed(2))}})()`);if(r.done)break;await sleep(60)}
 log('to',x,y,JSON.stringify(r));if(!r.done)log('BLOCKED at',x,y);return r};
const shot=async n=>{await e(hide).catch(()=>0);await snap(P+n);log(n,await st())};
await e(`(()=>{for(const n in scenes)scenes[n].host.style.opacity=n==='yard'?1:0;active=scenes.yard;const s=active.scene;s.free=null;Object.assign(s.player,{x:-9,y:-42.1,z:0,h:-Math.PI/2,vx:0,vy:0});s.cam={camX:-9,camY:-42.1,camYaw:-Math.PI/2,camPitch:.08,since:0};return 1})()`);
await sleep(1500);log(await st());
await go(-13.4,-42.1);await sleep(1000);await shot('1-west-door-open');
await go(-17,-42.1);await sleep(300);await shot('2-through-west-door');
await go(-23,-42.4,1);await go(-29,-42.6,1);await go(-34,-44.6,1);await sleep(300);await shot('3-forecourt');
await go(-38.6,-45);await sleep(1100);await shot('4-front-door-open');
await go(-42.2,-45);await sleep(500);await shot('5-in-lobby');
await go(-43.5,-47.6);await go(-43.5,-52.2);await sleep(300);await shot('6-gym');
await go(-50,-56,1);await go(-52,-51.6);await go(-52,-48.6);await go(-51.2,-46);await sleep(300);await shot('7-changing');
await go(-52,-48.6);await go(-52,-51.0);await go(-59.4,-51.0);await go(-59.4,-48.4);await go(-62,-46);await sleep(300);await shot('8-store');
await go(-59.4,-48.4);await go(-59.4,-51.0);await go(-50,-51.0,1);await go(-43.5,-52.2);await go(-43.5,-47.6);await go(-41.6,-45);await sleep(300);
await go(-38.4,-45);await sleep(700);await shot('9-back-out');
await go(-34,-44.6,1);await go(-29,-42.6,1);await go(-23,-42.4,1);await go(-17,-42.1);await go(-12.5,-42.1);await sleep(500);await shot('10-back-in-car-park');
await go(-9,-42.1);await sleep(2500);log('after',await st());
// east: from the car park's east side
await e(`(()=>{const s=active.scene;Object.assign(s.player,{x:9,y:-42.1,z:0,h:Math.PI/2,vx:0,vy:0});s.cam={camX:9,camY:-42.1,camYaw:Math.PI/2,camPitch:.08,since:0};return 1})()`);await sleep(1500);
await go(12,-42.1);await go(13.6,-42.1);await sleep(1000);await shot('11-east-door-open');
await go(17,-42.1);await go(26.2,-42.1,1);await sleep(300);await shot('12-east-path-end');
await go(16.6,-42.1,1);await go(12,-42.1);await sleep(500);await shot('13-back-east');await go(8,-42.1);await sleep(2500);log('after east',await st());
