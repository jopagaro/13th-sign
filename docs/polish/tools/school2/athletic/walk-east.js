// the walk: from the quad through the cloister door into the chapel, up the aisle to the rail, up the stair to the organ loft, down, and back out to the quad
const P='walk-';
const st=async()=>e(`JSON.stringify({s:active.name,p:[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)),door:doorways.find(d=>d.name==='athletic')?.door?.a?.toFixed(2),sw:JSON.stringify(scenes.yard.scene.swing),open:active.open.map(d=>d.name),cam:active.scene.camera().eye.map(v=>+v.toFixed(2))})`);
const go=async(x,y,run=0)=>{let r;for(let i=0;i<220;i++){r=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=d<.25;if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:${run};return {done,d:+d.toFixed(2),s:active.name,p:[p.x,p.y,p.z].map(v=>+v.toFixed(2))}})()`);if(r.done)break;await sleep(60)}
 log('to',x,y,JSON.stringify(r));if(!r.done)log('BLOCKED at',x,y);return r};
const shot=async n=>{await e(hide).catch(()=>0);await snap(P+n);log(n,await st())};
await e(`(()=>{for(const n in scenes)scenes[n].host.style.opacity=n==='yard'?1:0;active=scenes.yard;active.scene.free=null;return 1})()`);
// east: from the car park's east side
await e(`(()=>{const s=active.scene;Object.assign(s.player,{x:9,y:-42.1,z:0,h:Math.PI/2,vx:0,vy:0});s.cam={camX:9,camY:-42.1,camYaw:Math.PI/2,camPitch:.08,since:0};return 1})()`);await sleep(1500);
await go(12,-42.1);await go(13.6,-42.1);await sleep(1000);await shot('11-east-door-open');
await go(17,-42.1);await go(26.2,-42.1,1);await sleep(300);await shot('12-east-path-end');
await go(16.6,-42.1,1);await go(12,-42.1);await sleep(500);await shot('13-back-east');await go(8,-42.1);await free('e-outside-look','yard',[16.2,-40.9,1.7],[14.5,-43.2,1.2],1.1);await free('e-gate','yard',[22,-41,1.7],[28,-42.5,1.4],1.0);await sleep(2500);log('after east',await st());
