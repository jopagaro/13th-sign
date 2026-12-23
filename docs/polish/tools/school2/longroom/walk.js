// the walk: from the quad's cloister by its west door up the stair into the Long Room, down the hall to the fire and the dais, through the loft door into the chapel,
// down its stair and out by the chapel's door to the quad; along the cloister to the west door again, up to the passage and down, and out
const P=globalThis.PFX||'walk-';
const st=async()=>e(`JSON.stringify({s:active.name,p:[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)),lr:doorways.find(d=>d.name==='longroom')?.door?.a?.toFixed(2),open:active.open.map(d=>d.name),cam:active.scene.camera().eye.map(v=>+v.toFixed(2)),place:active.scene.$('place')?.textContent})`);
const go=async(x,y,run=0)=>{let r;for(let i=0;i<220;i++){r=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y),done=d<.25;if(!done)w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=done?0:1;w.keys.ShiftLeft=done?0:${run};return {done,d:+d.toFixed(2),s:active.name,p:[p.x,p.y,p.z].map(v=>+v.toFixed(2))}})()`);if(r.done)break;await sleep(60)}
 log('to',x,y,JSON.stringify(r));if(!r.done)log('BLOCKED at',x,y);return r};
const shot=async n=>{await e(hide).catch(()=>0);await snap(P+n);log(n,await st())};
const look=async(yaw,pitch)=>{await e(`(()=>{active.scene.cam={camYaw:${yaw},camPitch:${pitch},since:0};return 1})()`);await sleep(1300)};
await e(`(()=>{for(const n in scenes)scenes[n].host.style.opacity=n==='yard'?1:0;active=scenes.yard;const s=active.scene;s.free=null;Object.assign(s.player,{x:-17.5,y:21.8,z:0,h:0,vx:0,vy:0});s.cam={camX:-17.5,camY:21.8,camYaw:-1.5,camPitch:.08,since:0};return 1})()`);
await sleep(1500);log(await st());
await go(-20.6,21.6);await look(0,.06);await shot('01-quad-west-door-opening');
await go(-20.6,22.9);await sleep(900);await shot('02-quad-west-door-open');
await go(-20.6,24.45);await sleep(500);await shot('03-stair-hall');
await go(-20.9,24.6);await go(-20.9,28.9);await look(Math.PI/2,.1);await shot('04-landing');
await go(-19.6,29.3);await go(-19.6,24.5);await go(-19.6,23.2);await sleep(300);await shot('05-passage');
await go(-17.8,22.6);await go(-16.75,22.6);await go(-16.75,24.3);await go(-12,25.3);await look(Math.PI/2,.0);await shot('06-hall-east');
await go(-8.8,27.6);await look(0,-.05);await shot('07-at-the-fire');
await go(-2,25.6);await go(4.4,26.9);await go(6.6,26.9);await look(-Math.PI/2,-.05);await shot('08-on-dais-west');
await go(8.2,27.2);await sleep(900);log('loft door',await st());await shot('09-loft-door-open');
await go(9.6,27.2);await go(10.4,27.2);await sleep(400);await look(-Math.PI/2,0);await shot('10-back-through-loft-door');
await go(14,27.0);await go(17.0,26.0);await go(21.0,26.6);await go(20.95,24.62);await go(13.0,24.62);await go(12.6,26.2);log('down in the chapel',await st());
await go(11,25.2);await sleep(400);await go(11,23.0);await sleep(500);await go(11,21.8);await sleep(600);log('out by the chapel door',await st());
await go(4,21.8);await go(-10,21.8);await go(-17.5,21.8);await go(-20.6,21.6);await go(-20.6,22.9);await sleep(800);await go(-20.6,24.45);
await go(-20.9,24.6);await go(-20.9,28.9);await go(-19.6,29.3);await go(-19.6,24.5);await go(-19.6,23.2);log('passage again',await st());
await look(Math.PI,-.3);await shot('11-passage-down-the-stairwell');
await go(-19.6,24.5);await go(-19.6,29.3);await go(-20.9,28.9);await go(-20.9,24.6);await go(-20.6,24.3);await go(-20.6,23.0);await sleep(600);await look(Math.PI,.05);await shot('12-going-out-west');
await go(-20.6,21.2);await sleep(600);await look(0,.08);await shot('13-quad-look-back');
await go(-17.5,19.0);await sleep(2500);log('door after leaving',await st());
