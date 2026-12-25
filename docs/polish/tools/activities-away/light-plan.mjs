// node light-plan.mjs > plan.json · the lighthouse errand on the Cancer page, offer to reward (used with shoot-grapes.mjs, SUB unset)
const sl='new Promise(r=>setTimeout(r,MS))';
const pre=`window.T={sleep:ms=>new Promise(r=>setTimeout(r,ms)),
 wait:async(f,ms=30000)=>{for(let t=0;t<ms&&!f();t+=100)await T.sleep(100);return !!f()},
 adv:async(n=80)=>{for(let i=0;i<n&&Sign13.dialogue.active;i++){if(Sign13Choices.active)return 'choice';Sign13.input.inject('advance');await T.sleep(260)}return Sign13.dialogue.active?'still':'done'},
 near:(p,ds,dx)=>{const e=W.eli;e.s=p.s+ds;e.x=p.x+dx;e.go=null;e.auto=0;offer();return W.prompt},
 log:[]};
 window.addEventListener('error',ev=>T.log.push(String(ev.message)));1`;
const steps=[
 // after the race: on foot by the parking, Coralie has talked, half an hour goes by, Charlie asleep
 [`(async()=>{await T.wait(()=>W.ph==='after',60000);for(let i=0;i<30&&W.beat!=='sleep';i++){await T.adv(4);await T.sleep(600)}await T.wait(()=>W.beat==='sleep'&&!W.busy,40000);await T.wait(()=>!W.coralie.go,15000);return [W.ph,W.beat,Sign13.time.label(),Away13.can('light')]})()`,'0-sleep',800],
 [`(async()=>{let p='';for(let i=0;i<50&&p!=='Coralie';i++){p=T.near(W.coralie,1.3,.9);if(p!=='Coralie')await T.sleep(200)}if(p!=='Coralie')return ['no prompt',p,W.busy,W.talking,W.eli.hide,W.coralie.go,W.ph];const f=W.act;f();await T.sleep(300);const r=await T.adv(40);return [p,r,JSON.stringify(Sign13Choices.active)]})()`,'1-ask',1200],
 [`(async()=>{Sign13Choices.choose(0);await T.adv(20);await T.sleep(400);return [Sign13.flag('err.light'),W.goal]})()`,'2-taken',600],
 [`(async()=>{const p=T.near({s:SOL.bay.red[0]-1.45,x:SOL.bay.red[1]+.6},0,0);const f=W.act;f();await T.wait(()=>W.ph==='lh-drive',40000);return [p,W.ph,r.s|0,r.x.toFixed(1)]})()`,'3-out',1500],
 [`(async()=>{let k=0;while(r.s<GATE.s-24&&k<120*400){raceStep(r,1/120,pilot(r));k++}r.v=min(r.v,8);for(let i=0;i<240&&!(W.prompt||'').startsWith('Park');i++){raceStep(r,1/120,{brake:r.v>3?1:0,gas:r.v<2?.4:0});}return [r.s|0,GATE.s|0,r.v.toFixed(1),W.prompt]})()`,'4-gate',1500],
 [`(async()=>{const f=W.act;f();await T.wait(()=>W.ph==='lh-foot',15000);const e=W.eli;await T.sleep(1500);return [W.ph,e.wx|0,e.wy|0,W.goal]})()`,'5-foot',800],
 [`(async()=>{const e=W.eli,D=LH13.DOOR;e.wx=D[0]+Math.cos(Math.atan2(D[1]-LH13.B[1],D[0]-LH13.B[0]))*1.2;e.wy=D[1]+Math.sin(Math.atan2(D[1]-LH13.B[1],D[0]-LH13.B[0]))*1.2;await T.sleep(300);const p=W.prompt;const f=W.act;f();await T.sleep(4200);return [p,W.ph]})()`,'6-climb',100],
 [`(async()=>{await T.wait(()=>W.ph==='lh-gallery',12000);await T.sleep(1800);return [W.ph,W.prompt,Away13.k('light')]})()`,'7-gallery',400],
 [`(async()=>{const f=W.act;f();await T.sleep(500);const g=LH13,e=[g.B[0]+Math.cos(g.g)*2.42,g.B[1]+Math.sin(g.g)*2.42,g.GAL+1.6],d=[g.HOUSE[0]-e[0],g.HOUSE[1]-e[1],g.HOUSE[2]-e[2]];g.yaw=Math.atan2(d[0],d[1])+.08;g.pitch=Math.atan2(d[2],Math.hypot(d[0],d[1]))+.05;await T.sleep(1200);return [W.ph,g.yaw.toFixed(2),g.pitch.toFixed(2)]})()`,'8-viewfinder',200],
 [`(async()=>{const f=W.act;f();await T.sleep(250);return [LH13.shot,Away13.k('light'),Sign13.flag('err.light')]})()`,'9-snap',2200],
 [`(async()=>{await T.wait(()=>W.ph==='lh-gallery',5000);const f=W.act;f();await T.wait(()=>W.ph==='lh-foot',15000);const e=W.eli,c=carOf('me'),sp=carPt(c,...INOUT.e911.stand),w=at(sp[0],sp[1]);e.wx=w[0]+.6;e.wy=w[1];await T.sleep(400);const p=W.prompt;const g=W.act;g();await T.wait(()=>W.ph==='lh-ret',15000);return [p,W.ph]})()`,'10-backin',800],
 [`(async()=>{let k=0;while(W.ph==='lh-ret'&&k<120*600){raceStep(r,1/120,pilot(r));k++}await T.wait(()=>W.ph==='after',30000);await T.sleep(1500);return [W.ph,W.beat,W.goal,k]})()`,'11-home',600],
 [`(async()=>{const p=T.near(W.coralie,1.2,.9);const f=W.act;f();await T.sleep(1800);return p})()`,'12-give',100],
 [`(async()=>{await T.adv(40);await T.sleep(600);return [Sign13.flag('err.light'),Sign13.flag('photo.lighthouse'),JSON.stringify(Sign13.flag('inv')),Sign13.flag('rep.pts.altair'),Sign13.flag('coralie.fed'),Sign13.time.label(),W.goal,T.log.join('|')]})()`,'13-paid',400],
 [`(async()=>{const p=T.near(SOL.loungers[9].length?{s:SOL.loungers[9][0],x:SOL.loungers[9][1]}:0,1.4,.6);return [p,W.beat]})()`,'14-charlie',200]
];
console.log(JSON.stringify({pre,steps,w:1280,h:720,pilot:'routes/cancer/pilot.js'}));
