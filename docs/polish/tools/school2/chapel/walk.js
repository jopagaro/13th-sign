// the walk: from the quad through the cloister door into the chapel, up the aisle to the rail, up the stair to the organ loft, down, and back out to the quad
const P=globalThis.PFX||'walk-';
const st=async()=>e(`JSON.stringify({s:active.name,p:[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)),door:doorways.find(d=>d.name==='chapel')?.door?.a?.toFixed(2),open:active.open.map(d=>d.name),cam:active.scene.camera().eye.map(v=>+v.toFixed(2))})`);
const go=async(x,y,run=0)=>{let r;for(let i=0;i<220;i++){r=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=d<.25;if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:${run};return {done,d:+d.toFixed(2),s:active.name,p:[p.x,p.y,p.z].map(v=>+v.toFixed(2))}})()`);if(r.done)break;await sleep(60)}
 log('to',x,y,JSON.stringify(r));if(!r.done)log('BLOCKED at',x,y);return r};
const shot=async n=>{await e(hide).catch(()=>0);await snap(P+n);log(n,await st())};
await e(`(()=>{for(const n in scenes)scenes[n].host.style.opacity=n==='yard'?1:0;active=scenes.yard;const s=active.scene;s.free=null;Object.assign(s.player,{x:11,y:17.8,z:0,h:0,vx:0,vy:0});s.cam={camX:11,camY:17.8,camYaw:0,camPitch:.08,since:0};return 1})()`);
await sleep(1500);log(await st());
await go(11,20.6);await sleep(200);await shot('1-quad-door-opening');
await go(11,22.6);await sleep(900);await shot('2-quad-door-open');
await go(11,25.4);await sleep(600);await shot('3-inside-door');
await go(13.6,27.4);await go(15.4,28.0);await go(15.4,30.0);await sleep(400);await shot('4-through-screen');
await go(14.1,30.4);await go(14.1,32.4);await go(15.4,33.6);await go(15.4,37.9);await sleep(500);await shot('5-at-rail');
// turn round and look back down the chapel to the organ and the rose
await e(`(()=>{const s=active.scene;s.cam={camYaw:Math.PI,camPitch:-.25,since:0};return 1})()`);await sleep(1200);await shot('6-back-to-rose');
await go(15.4,33.6);await go(14.1,32.4);await go(14.1,30.4);await go(15.4,29.4);await go(15.4,28.2);await go(13.0,26.8);await go(12.8,24.62);await go(17,24.62);await go(20.95,24.62);await sleep(300);log('on the stair top',await st());
await go(21.0,26.6);await go(17.0,26.0);await go(15.4,25.4);await sleep(600);await shot('7-organ-loft');
await e(`(()=>{const s=active.scene;s.cam={camYaw:0,camPitch:-.12,since:0};return 1})()`);await sleep(1200);await shot('8-loft-view');
await go(17.0,26.0);await go(21.0,26.6);await go(20.95,24.62);await go(13.0,24.62);await go(12.6,26.2);log('down',await st());
await go(11,25.2);await sleep(400);await go(11,23.0);await sleep(500);await shot('9-going-out');
await go(11,20.0);await sleep(600);await shot('10-back-in-quad');
await e(`(()=>{const s=active.scene;s.cam={camYaw:0,camPitch:.05,since:0};return 1})()`);await sleep(1500);await shot('11-quad-look-back');
await go(11,16.5);await sleep(2500);log('door after leaving',await st());
