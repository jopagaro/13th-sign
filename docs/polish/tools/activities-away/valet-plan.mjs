// node valet-plan.mjs → the plan JSON for shoot-grapes.mjs: the valet run at Altair from Marco's ask to the guest's twenty, driven by a little autopilot on the keys
const through=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120;i++){await w(250);const C=window.Sign13Choices;if(C&&C.active){C.choose(0);continue}if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(i>6)break}return JSON.stringify({err:Sign13.flag('err.valet'),k:Sign13.flag('err.valet.k')})})()`;
const use=id=>`(()=>{const s=Interact13.spots.find(s=>s.id==='${id}');return s&&s.when(Interact13.ctx(s))?(s.use(Interact13.ctx(s)),'used ${id}'):'not open ${id}'})()`;
const ON=process.argv[2]==='on',PTS=ON?[[0.6,38],[1.8,47],[2.0,61],[3.2,66.5],[8,70.4],[21.4,70.6],[26.2,67.4],[25.4,62.5],[25.3,59.6]]:[[0.6,38],[1.8,47],[2.4,60],[3.6,66],[5.5,71.5],[2,74.6],[-3.5,73.6],[-5.0,69],[-2.0,64],[-1.7,55],[-2.0,45],[-1.8,34.5],[-1.9,30.6],[-3.3,27.0],[-4.35,24.6],[-4.5,21.4]];
const pilot=`(()=>{const R=__awayValet,C=R.car,K=S.keys,P=${JSON.stringify(PTS)};let i=0;
 let back=1;window.__pil=setInterval(()=>{if(!R.drive){K.KeyW=K.KeyS=K.KeyA=K.KeyD=0;return}if(back){K.KeyA=K.KeyD=0;K.KeyW=0;K.KeyS=R.v>-1.2?1:0;if(C.y<27.9){back=0;K.KeyS=1}return}while(i<P.length-1&&Math.hypot(P[i][0]-C.x,P[i][1]-C.y)<(${ON?0:1}&&i>=P.length-4?1.6:3.2))i++;const t=P[i],end=i===P.length-1,d=Math.hypot(t[0]-C.x,t[1]-C.y);
  let e=Math.atan2(t[0]-C.x,t[1]-C.y)-C.h;e=Math.atan2(Math.sin(e),Math.cos(e));K.KeyD=e>.06?1:0;K.KeyA=e<-.06?1:0;const want=end?Math.min(${ON?2.2:1.4},d*.9):${ON?0:1}&&i>=P.length-4?1.3:(Math.abs(e)>.3?2.0:4.4);
  K.KeyW=R.v<want-.2?1:0;K.KeyS=R.v>want+.4||(end&&d<.35)?1:0;if(end&&d<.3&&Math.abs(R.v)<.3){K.KeyW=0;K.KeyS=0;K.KeyA=K.KeyD=0}},16);return 'pilot on'})()`;
const plan={w:1280,h:720,
 pre:`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<200&&(S.state!=='play'||Sign13.busy);i++){await w(250);if(Sign13.dialogue&&Sign13.dialogue.active)Sign13.input.inject('advance')}return S.state+' '+Sign13.busy+' '+Sign13.mission.step().id})()`,
 steps:[
  ["(()=>{const p=S.player;p.x=8.3;p.y=26.6;p.h=Math.atan2(9.55-8.3,27.25-26.6);p.vx=p.vy=0;S.cam={camX:p.x,camY:p.y,camYaw:p.h-.5,camPitch:.1,since:9};return 'at marco'})()",'1-marco',1600],
  ["Interact13.spots.filter(s=>s.when&&s.when(Interact13.ctx(s))).map(s=>s.id).join(',')",'1b-list',200],
  ["("+use('away-valet-ask').slice(1,-1)+")",'2-ask',1800],
  [through,'3-taken',900],
  ["(()=>{const p=S.player;p.x=3.0;p.y=30.6;p.h=0.3;S.cam={camX:p.x,camY:p.y,camYaw:.9,camPitch:.12,since:9};return 'at the car'})()",'4-car',1500],
  [use('away-valet-car'),'5-in',2200],
  [pilot,'6-pull-out',4000],
  ["JSON.stringify({x:__awayValet.car.x.toFixed(1),y:__awayValet.car.y.toFixed(1),v:__awayValet.v.toFixed(1),f:__awayValet.faults})",'7-street',6000],
  ["JSON.stringify({x:__awayValet.car.x.toFixed(1),y:__awayValet.car.y.toFixed(1),v:__awayValet.v.toFixed(1),f:__awayValet.faults})",'8-corner',6000],
  ["JSON.stringify({x:__awayValet.car.x.toFixed(1),y:__awayValet.car.y.toFixed(1),h:__awayValet.car.h.toFixed(2),v:__awayValet.v.toFixed(1),f:__awayValet.faults})",'9-ramp',6000],
  ["(async()=>{for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,250));const R=__awayValet;if(Math.abs(R.v)<.2&&i>8&&/leave it/.test(document.body.innerText))break}const R=__awayValet;return JSON.stringify({x:R.car.x.toFixed(1),y:R.car.y.toFixed(1),h:R.car.h.toFixed(2),v:R.v.toFixed(1),log:R.log})})()",'9b-in',1500],
  ["(async()=>{S.keys.KeyE=1;await new Promise(r=>setTimeout(r,200));S.keys.KeyE=0;return JSON.stringify({parked:__awayValet.parked,drive:__awayValet.drive,x:__awayValet.car.x.toFixed(1),y:__awayValet.car.y.toFixed(1),k:Sign13.flag('err.valet.k')})})()",'10-out',2200],
  ["(()=>{const p=S.player;p.x=8.9;p.y=26.4;p.h=Math.PI/2;S.cam={camX:p.x,camY:p.y,camYaw:Math.PI/2-.4,camPitch:.1,since:9};return 'back at the door'})()",'11-door',1500],
  [use('away-valet-guest'),'12-guest',1800],
  [through,'13-paid',1200]],
 post:`JSON.stringify({err:Sign13.flag('err.valet'),money:window.Money13?Money13.balance():null,rep:Sign13.flag('rep.pts.altair'),faults:__awayValet.faults,time:Sign13.time.label(),step:Sign13.mission.step().id})`};
console.log(JSON.stringify(plan));
