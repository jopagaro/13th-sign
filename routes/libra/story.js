// ---------- LIBRA: the drive to dinner and the front door. One page, one picture: no cut and no black ----------
// Saturday 14 October 2006. Steps of Saturday (../../systems/saturday.js): libra-road (the drive, 7:25 PM: from the student car park out of the
// Lodge Gate, down Blackwood Pass and through the tunnels, over Ascension Head and across the bridge, straight on down into downtown, left on
// Vallejo Street, left up Lantern Street into Harbour Heights, right at the Belvedere into Beaumont Street (drive.js), and he parks the car himself
// at the kerb under the awning of number 13, nose east) and libra-door (on foot, 7:58 PM: out of the car, the valet, sat-keys-inside, up the steps and in at the front door,
// which hands over to ../../beaumont, the house, by the game's join: the last picture held, no black).
// Opened alone, without #m=, or with ?test, there is no story: the page is the road, with the kit's own card at the end.
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.walking .s13-obj{display:block}';document.head.append(style);
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});
 if(!S.mission.here){S.ui.fade(false,1);return null}
 const step=S.mission.step(),card=step.title?{date:S.time.dateLabel(),title:step.title,sub:S.time.label()}:null;
 if(card&&!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}
 const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);if(card){document.querySelector('.s13-card').style.transition='';S.ui.card(card,1800)}S.ui.fade(false)},30);
 return {S,step:step.id}})();
// what is happening: none (loading), drive, park, out (getting out, the valet coming), walk, in (through the door), done
const W={ph:STORY?'none':'race',t:0,eli:null,valet:null,talking:false,busy:false,camA:PI/2,cam:null,camFrom:null,blend:1,lastCam:null,prompt:'',act:null,said:{}};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): in to the kerb and getting out, the valet and his lines (W.busy), in at
// the door. The drive up the hill and the walk to the door are the player's
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return undefined;
 if(p==='walk')return !!W.busy;
 return p==='park'||p==='out'||p==='in'||p==='done'};
const byName=n=>({ELI:W.eli,VALET:W.valet})[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
// motion-npc (wave 3): until() polls once per game step (untilTick, from raceStep, on the game clock W.t), no longer on a 30 ms real-time timer
// (that made the story's beats, and with them Eli's camera turn and everyone's walks, land on a different frame from run to run). A stand-in
// timer still polls if the game's step has stopped for 2 s (a menu, a hidden tab). Was: setInterval(() => { if (f() || W.t - t0 > ms/1000) ... }, 30)
const UNTILQ=[];let UNTILW=0;
function untilTick(step){if(step)UNTILW=performance.now();for(let i=0;i<UNTILQ.length;i++){const q=UNTILQ[i];let ok=false;try{ok=q.f()||W.t-q.t0>q.ms}catch(e){}if(ok){UNTILQ.splice(i--,1);q.res()}}}
setInterval(()=>{if(UNTILQ.length&&performance.now()-UNTILW>2000)untilTick(0)},250);
const until=(f,ms)=>new Promise(res=>UNTILQ.push({f,ms:ms/1000,t0:W.t,res}));
function objective(t){if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped)return;
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue)return;
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p)q.look=p;p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}

// ----- the people -----
const VPOST=[A.house+2.15,5.75];                         // where the valet stands, beside the awning, facing the street
const WAVE=[A.kerb-4.3,5.5];                             // libra-build: on the drive, at the kerb's edge at the far end of the space, waving him in
let ELITUX=null;
function cast(){
 if(W.eli)return;
 W.eli=person('x_eli',A.kerb,2.7,0,{player:1,hide:1});
 W.valet=person('valet',VPOST[0],VPOST[1],-PI/2,{speed:0});   // motion-npc: his own pace (was 1.45 m/s, 1.5x his walk's)
 blocks()}
// the player's car standing at the kerb under the awning: nobody at the wheel once he is out. libra-build (24 Dec): nose east (on the map; yaw PI
// against Beaumont Street's metres), as he came up Lantern Street and parked it; where he left it is saved (libra.park.s/x/a, ML metres from
// A.kerb), so the 10 PM steps, and the house page's view out of the front door, find it where he left it
const KERB=[A.kerb,3.92,PI];
function kerbPose(){const S=STORY&&STORY.S,f=k=>S?S.flag('libra.park.'+k):undefined,ds=f('s'),x=f('x'),a=f('a');
 return [ds,x,a].every(v=>typeof v==='number'&&Number.isFinite(v))?[A.kerb+ds,x,a]:KERB}
function parkMe(){const [s,x,yaw]=kerbPose();Object.assign(r,{s,x,yaw,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0})}
function hideRivals(){for(const o of r.o||[]){o.s=-1e5;o.v=0}}

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();blocks();
 if(id==='libra-road'){W.ph='drive';useDrive();RIDER.who.eli=ELITUX;W.eli.hide=1;RT.music=0;objective(null);Object.assign(W.valet,{s:WAVE[0],x:WAVE[1],a:0});W.clock0=S?S.time.get():0;return}
 if(id==='libra-door'){parkMe();RIDER.who.eli=ELITUX;W.ph='out';W.camFrom=null;W.blend=1;blocks();arrive()}}
// the drive (libra-build, 24 Dec: the route the user drew, drive.js). He drives it to the kerb and parks the car himself: no game hands, no card.
// The car goes along DRV.L (LINE) from the gate; on Beaumont Street, under walking pace, it is his to edge in, stop, and back up (slowStep: a
// car's own geometry, the 911's lock, S or the down arrow held at a stop to reverse); the guests' cars and the parked ones are solid (bump).
// Stopped in the space under the awning, close to the kerb and square to it, the car is parked where he left it: the step ends there (park).
function useDrive(alone){LINE=DRV.L;track=DRV.L.T;finish=alone?DRV.SPOT:DRV.END+60;ROUTE.length=finish;RT.stop=alone?DRV.SPOT+20:finish+6;
 RT.sections=DRV.SECTIONS;W.slow=0;W.u=0;W.rev=0;W.revT=0;W.stillT=0;W.parked=0;W.off=[]}
// Beaumont Street's own metres for a moment, with the car's place in them: for what stands there (the valet, the cars at the kerb)
function onML(f){if(typeof DRV==='undefined'||LINE!==DRV.L)return f();const L=LINE,s=r.s,x=r.x,y=r.yaw,[sm,xm]=DRV.toML(s,x),hd=heading(s)+y;
 LINE=null;r.s=sm;r.x=xm;r.yaw=wrap(hd-headingL(ML,sm));try{return f()}finally{LINE=L;r.s=s;r.x=x;r.yaw=y}}
// what the car can run into in Beaumont Street, in ML metres: the guests' cars and the parked ones ([s, x, a, length, width] as boxes)
let OBST=null;
function obstacles(){if(OBST)return OBST;OBST=[];const lo=A.turn+HL.m.street,hi=A.turn+HL.m.bel+20;
 for(const k in CARS){const c=CARS[k];if(c.show){const [l,w]=CARPATH.size(c.mesh==='jaguar'?'tourer':c.mesh);OBST.push(CARPATH.corners(c.s,c.x,c.a||0,l+.05,w+.05))}}
 for(const c of PARKED)if(typeof c.s==='number'&&c.s>lo&&c.s<hi&&typeof c.x==='number'){const [l,w]=CARPATH.size(c.mesh);OBST.push(CARPATH.corners(c.s,c.x,c.x<0?PI:0,l,w))}
 return OBST}
function blocked(){const [sm,xm]=DRV.toML(r.s,r.x),a=wrap(r.yaw+PI),me=CARPATH.corners(sm,xm,a,4.25,1.78);
 if(sm<A.turn+HL.m.bel-30)for(const p of me)if(abs(p[1])>4.98)return 1;for(const q of obstacles())if(CARPATH.sat(me,q)>0)return 2;return 0}
function bump(r,prev){if(r.s<DRV.B0-2||!blocked())return;Object.assign(r,prev);const hard=r.v>3||abs(W.u)>1.5;r.v=0;W.u=0;r.vel=0;if(hard)r.damage=1}
// under walking pace in Beaumont Street: a car's own geometry (bicycle: it turns as it rolls, by its lock), forward and back
function slowStep(r,h,a){
 const g=+a.gas||0,b=+a.brake||0,k=clamp((a.right||0)-(a.left||0),-1,1);let u=W.u;
 r.turn=ease(r.turn||0,k,6,h);
 if(!W.rev){if(b){u=max(0,u-9*h);W.revT=u<.05?W.revT+h:0;if(W.revT>.6){W.rev=1;W.revT=0}}else{W.revT=0;u=g?min(6,u+3.2*h):max(0,u-.7*h)}}
 else{if(b)u=max(-2.6,u-1.8*h);else if(g){u=min(0,u+7*h);if(u>-.05){u=0;W.rev=0}}else u=min(0,u+1.4*h)}
 const d=r.turn*1.85*CARPATH.SU,w=u*Math.tan(d)/CARPATH.WB;r.yaw=clamp(r.yaw+w*h,-1.2,1.2);
 r.s+=u*cos(r.yaw)*h;r.x+=u*sin(r.yaw)*h;W.u=u;
 Object.assign(r,{v:abs(u),vel:u*sin(r.yaw),skid:0,roll:ease(r.roll||0,0,4,h),brake:b&&!W.rev||(abs(u)<.05&&!g)?1:0,rpm:900+abs(u)*110,gear:1});
 W.odo=(W.odo||r.s)+u*h;CARPATH.wheels(W.odo);r.time+=h;
 if(!W.rev&&u>5.2){W.slow=0;CARPATH.wheels(null)}}
// in the space: stopped, the middle of the car within the space, close to the kerb, square to it
function inSpace(){const [sm,xm]=DRV.toML(r.s,r.x);return abs(sm-A.kerb)<3.3&&xm>2.85&&abs(wrap(r.yaw))<.33}
function driveStep(r,h,a){
 const S=STORY&&STORY.S,want={...a};if(W.t<2.2){want.gas=0;want.brake=1}
 const zone=r.s>DRV.B0-4,prev={s:r.s,x:r.x,yaw:r.yaw};
 if(zone&&W.t>2.2&&(W.slow||r.v<4.5)){if(!W.slow){W.slow=1;W.u=r.v;W.rev=0;W.revT=0;W.odo=r.s}slowStep(r,h,want)}
 else{if(W.slow){W.slow=0;CARPATH.wheels(null)}step0(r,h,want)}
 hideRivals();offTraffic(r,h);bump(r,prev);
 if(r.s>DRV.END-8){r.s=DRV.END-8;r.v=0;W.u=min(0,W.u)}
 paceClock();waveIn();
 // stopped: in the space, it is parked; anywhere else in the street, after a moment, how to put it right
 const still=W.slow&&abs(W.u)<.05;
 if(still&&inSpace()){W.stillT+=h;if(W.stillT>.35&&!W.parked)park()}else W.stillT=0;
 W.hint=still&&zone&&!inSpace()?(W.hint===undefined?W.t:W.hint):undefined}
function park(){
 const S=STORY&&STORY.S,[sm,xm]=DRV.toML(r.s,r.x),hd=heading(r.s)+r.yaw;W.parked=1;W.slow=0;CARPATH.wheels(null);
 LINE=null;track=ML.T;finish=A.kerb;ROUTE.length=finish;
 Object.assign(r,{s:sm,x:xm,yaw:wrap(hd-headingL(ML,sm)),v:0,vel:0,turn:r.turn||0,skid:0,brake:1,rpm:900});
 if(S){S.flag('libra.park.s',+(sm-A.kerb).toFixed(3));S.flag('libra.park.x',+xm.toFixed(3));S.flag('libra.park.a',+r.yaw.toFixed(4))}
 for(const e of W.off)e.gone=1;blocks();W.ph='out';W.outT=0;W.camFrom={...W.lastCam};W.blend=0;
 const c=paceClock(1);if(S)S.goal();arrive()}
// the clock goes with the drive: 7:25 at the gate, 7:58 at the kerb (the step after has 7:58 and does not jump)
function paceClock(all){if(!STORY)return;const S=STORY.S,t=(W.clock0||S.time.get())+round(33*(all?1:clamp(r.s/DRV.SPOT,0,1))),now=S.time.get();if(t>now)S.time.add(t-now)}
// the valet at the end of the space, his hand up, waving him in as the car comes along the street
function waveIn(){const v=W.valet;if(!v||W.parked)return;const near=r.s>DRV.BEL-60;
 if(near){v.aim=0;if(!v.reach)v.reach={k:'R',max:1e9,to:1};Object.assign(v.reach,{s:v.s+.32,x:v.x+.42+.24*sin(W.t*5.2),z:1.92,to:1,age:0})}
 else if(v.reach)v.reach.to=0}
// the traffic going his way: at the Vallejo crossroads it goes straight on, along Keep Up's road, while he turns left; drawn by offDraw until
// it is a long way down the avenue (out of sight behind the corner buildings)
function offTraffic(r,h){
 for(const e of r.tr||[])if(e.dir>0&&e.s>DRV.J0-1&&e.s<DRV.J0+400){W.off.push({mesh:e.mesh,paint:e.paint,k:e.s,x:max(1.4,e.x),v:max(6,e.v),u:e.u||16});e.s=-1e5;e.v=0}
 for(const o of W.off){o.v=ease(o.v,o.u,.5,h);o.k+=o.v*h;if(o.k>DRV.KJ+420)o.gone=1}
 for(let i=W.off.length-1;i>=0;i--)if(W.off[i].gone)W.off.splice(i,1)}
function offDraw(F){if(!W.off||!W.off.length)return;
 for(const o of W.off){const m=(typeof streetMesh==='function'&&streetMesh(o.mesh))||CARMESH[o.mesh];if(!m)continue;const q=atL(KL,o.k,o.x),M=mm(tr(q),rz(-headingL(KL,o.k))),e=sub(q,eye),d=hypot(...e);if(d>420)continue;
  fleetList.push({m,k:'car',s:o.k,x:o.x,yaw:0,dir:1,M,d,vis:dot(e,fwd)>-4,fade:sm(330,420,d),dim:1,paint:o.paint,ph:0,lean:0,brake:.12,steer:0,rs:1});if(F&&typeof carLamps==='function')carLamps(m,M,F,1,0)}}
// the map on the drive: the streets round about in grey, the way on in the kit's colours, the turn ahead, No. 13
let DMAP=null;
function driveMap(S){
 if(!DMAP){const W_=WAYS.lines,M=W_.M,ml=[];for(let s=A.turn;s<A.end2;s+=3)ml.push(atL(ML,s));
  const kl=[];for(let s=6150;s<8000;s+=3)kl.push(atL(KL,s));DMAP=[kl,W_.harbor.T.filter((p,i)=>i%3===0&&i<M.harbor.kl6880+600),W_.hill.T.filter((p,i)=>i%3===0&&i>M.bel&&i<M.foot+420),ml]}
 const x=126,y=585;ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
 const z=1.2,q=at(S.s,S.x),a=heading(S.s),P=w=>{const u=w[0]-q[0],v=w[1]-q[1];return [(u*cos(a)-v*sin(a))*z,30-(u*sin(a)+v*cos(a))*z]};
 for(const L of DMAP){let run=[];const flush=()=>{if(run.length>1)for(const [ww,cc] of [[13,'#090f1a'],[9,'#9aa0a0'],[6,'#3d444b']])path(run,cc,ww);run=[]};
  for(const p of L){if(abs(p[0]-q[0])<160&&abs(p[1]-q[1])<160)run.push(P(p));else flush()}flush()}
 const road=[];for(let i=-114;i<=160;i+=2)road.push(P(at(S.s+i)));for(const [w,c] of [[20,'#090f1a'],[15,'#dfdfd3'],[11,'#5f676c']])path(road,c,w);
 // the turn ahead: an arrow on the map where it is
 const T=DRV.TURNS.find(t=>t[0]>S.s-6);if(T&&T[0]-S.s<170){const [u,v]=P(at(T[0]+(T[1]==='PARK'?0:14),T[1]==='LEFT'?-4:T[1]==='RIGHT'?4:-4.5));arc(u,v,7,'#0e0f15',0);arc(u,v,5,T[1]==='PARK'?'#7fdc9a':gold,0)}
 {const [u,v]=P(atL(ML,A.house,9.6));if(abs(u)<84&&abs(v)<84){arc(u,v,6,'#0e0f15',0);arc(u,v,4,'#3f9a5c',0)}}
 ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()}
// out of the car: the door opens, he stands up out of it; the valet comes round the front of the car to him. Then they talk
async function arrive(){
 const e=W.eli,v=W.valet;W.busy=true;W.outT=0;objective(null);
 if(v.reach)v.reach.to=0;
 await wait(900);
 // libra-build: the driver's door is on the pavement side now (nose east): he comes along the pavement, outside the door's swing, to stand by Eli
 {const c=carOf(),q=carPt(c,INOUT.e911.stand[0]-.65,INOUT.e911.stand[1]),tg=[q[0]-1.25,max(5.65,q[1]+.25)];v.look=null;walkTo(v,[[min(v.s,tg[0]-1.4),6.6],tg],e)}
 await getOut(e,()=>{RIDER.who.eli=NONE});
 e.aim=.15;   // motion-entry: a stepping turn (was e.a=.15, one frame)
await until(()=>!v.go,9000);v.aim=e;e.aim=v;e.look=v;v.look=e;
 // he turns to the valet
 for(let i=0;i<30;i++){e.a+=wrap(atan2(v.x-e.x,v.s-e.s)-e.a)*.2;await wait(30)}
 W.ph='walk';W.camA=wrap(e.a);W.camFrom={...W.lastCam};W.blend=0;
 await talk('sat-keys-inside',{with:['ELI','VALET']});
 e.aim=null;e.look=null;v.look=null;objective(null);
 // he keeps his key; the valet stays by the car and watches him go
 v.aim=e;
 W.busy=false;W.camFrom={...W.lastCam};W.blend=0;W.camA=PI*.35;W.hintT=W.t}
async function getOut(p,unseat){
 // motion-entry: he waits in the seat until the door is well open (R.until), gets out facing out (no turn to face ahead in one frame: p.a=c.ah),
 // and steps out past the door's swing before it shuts
 const c=carOf();Object.assign(p,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0});p.ride={c,t:0,dur:1.9,out:1,until:()=>doorOpen(c)};rideStep(p,0);p.ride.t=0;p.hide=1;
 c.D.toL=1;await wait(250);if(unseat)unseat();p.hide=0;
 await until(()=>!p.ride||p.ride.t>=p.ride.dur,4500);p.ride=null;p.lift=0;p.w={stand:1};p.aim=null;
 {const S=INOUT[c.kind];walkTo(p,[carPt(c,S.stand[0]-.65,S.stand[1])],null);await until(()=>!p.go,2500);p.go=null}
 await wait(300);c.D.toL=0;await wait(450);p.ghost=0;blocks();clear_(p);p.auto=0}
// out of the car he may still stand inside its outline: put him on the nearest free spot (a few centimetres, never through the car)
function clear_(p){if(free(p.s,p.x,p))return;for(let r=.2;r<=1.5;r+=.1)for(let i=0;i<12;i++){const a=i*PI/6,s=p.s+cos(a)*r,x=p.x+sin(a)*r;if(free(s,x,p)){p.s=s;p.x=x;return}}}
// a safety net: if Eli is held (busy or auto) for 4 s with nothing going on, give him back to the player
function unstick(h){const e=W.eli;if(!e||W.ph!=='walk')return;const idle=!W.talking&&!(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)&&!e.go&&!e.ride&&!e.hide&&!(W.valet&&W.valet.go);
 if((W.busy||e.auto)&&idle){W.stuckT=(W.stuckT||0)+h;if(W.stuckT>4){W.stuckT=0;W.busy=false;e.auto=0;e.ghost=0;e.aim=null;console.warn('libra: gave Eli back after a stall')}}else W.stuckT=0}
// the walk: keys move Eli about the camera's view; no running in black tie: his brisker walk is the default and Shift slows him (fun-walks: Shift walks everywhere)
// motion-player: ../shared/walker.js (a real speed, the stride finished on a stop, eased and stepped turns); his walk 1.2 m/s, Shift 1.45 (was 1.5 and 2.1)
function walk(h){
 const p=W.eli,a=action;if(!W.talking&&!p.go&&!p.auto)p.want='stand';
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy,sp:[EW.walk,1.45],walkOnly:1})}
// the front doors open as he comes up to them (from inside: the house expects him); on the landing the last steps are his own way in
function doorWatch(){
 const e=W.eli,m=A.house;if(W.ph!=='walk'||W.busy)return;
 const near=e.x>5.2&&abs(e.s-m)<2.2&&hypot(e.s-m,(e.x-ST.door)*.8)<3.3;if(near&&DOOR.to<1){DOOR.to=1}
 if(e.x>8.0&&abs(e.s-m)<1.1&&DOOR.q>.6&&said('sat-keys-inside'))goIn()}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
// the house page starts with Eli just inside, at (0, 1.0) in its own metres, facing in, its camera over his right shoulder: this page ends on that picture
const LAST={eli:[0,1.0],eye:[.32,-1.885,1.93],at:[.32,1.0,1.62],f:.95*180/PI};
const lastCam=()=>({pos:HF(...LAST.eye),look:HF(...LAST.at),f:LAST.f});
async function goIn(){
 const e=W.eli,S=STORY&&STORY.S;W.ph='in';W.busy=true;W.camFrom={...W.lastCam};W.blend=0;W.inT=0;DOOR.to=1;
 const [s,x]=[A.house-LAST.eli[0],ST.door+LAST.eli[1]];e.speed=0;e.ghost=1;   // motion-npc: his own pace (was 1.25)
walkTo(e,[[s,ST.door-.35],[s,x]],PI/2);
 await until(()=>!e.go,8000);e.s=s;e.x=x;e.aim=PI/2;await until(()=>abs(wrap(e.a-PI/2))<.03&&W.blend>=1&&e.v<.05,4000);e.a=PI/2;
 W.ph='done';await wait(250);
 if(S){S.join.focus=[.47,.56];S.join.push=1.04;S.join.secs=5;S.goal()}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,pose0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;pose0=pose;
 ELITUX=RIDER.who.elitux||RIDER.who.eli;RIDER.who.eli=ELITUX;
 // while the Porsche's door is open the rig is drawn without it (rigDoors() in people.js)
 pose=(...a)=>{rigDoors();pose0(...a)};
 raceStep=(r,h,a)=>{
  W.t+=h;untilTick(1);   // motion-npc (wave 3): the story's until() on the game clock
  if(W.ph==='race'){step0(r,h,a);return}
  if(W.ph==='none')return;
  r.end=0;doorStep(h);doorsStep(h);
  if(W.ph==='drive'||W.ph==='park'){driveStep(r,h,a);onML(()=>peopleStep(h));return}
  if(W.ph==='out'){W.outT=(W.outT||0)+h;if(W.blend<1)W.blend=min(1,W.blend+h/2.4);peopleStep(h);return}
  if(W.blend<1)W.blend=min(1,W.blend+h/(W.ph==='in'?2.6:1.8));
  if(W.ph==='walk'){unstick(h);walk(h)}
  peopleStep(h);doorWatch()};
 // the camera: from the tower down to the car, behind the car on the road, round to the house at the kerb; on foot, behind Eli
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='none')v={pos:OPEN.eye.slice(),look:OPEN.at.slice(),f:OPEN.fov};
  else if(ph==='drive'&&W.t<OPEN.till)v=openShot(W.t,args);
  else if(ph==='park')v=arcMix(W.camFrom||{pos:args[0],look:args[1],f:args[2]},kerbCam(),sm(0,1,W.blend));
  else if(ph==='out')v=W.camFrom&&W.blend<1?arcMix(W.camFrom,kerbCam(),sm(0,1,W.blend)):kerbCam();
  else if(ph==='walk')v=walkCam();
  else if(ph==='in'||ph==='done')v=inCam();
  if(v){if(W.blend<1&&W.camFrom&&ph==='walk')v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{if(!STORY)movie0(t)};
 raceUI=(S,t)=>{ui0(S,t)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race')return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 // the engine only while he drives; nothing on foot (no footsteps)
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='drive'||W.ph==='park';if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25)};
 start=d=>{if(!STORY){useDrive(1);begin0(d);return}if(W.ph!=='none')return;begin0(d);silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)};
 title=()=>{silence();location.href='../../PLAY.html'};
 // libra-build: while the car is on the drive line, everything placed in Beaumont Street's own metres (the valet, the guests' cars, the parked
 // cars) is drawn and moved in them (onML); the map shows the streets round the route; the cars that go straight on at the Vallejo crossroads
 {const dp=drawPeople,pv=parkedInView,mp=mapHUD,fl=fleet;drawPeople=(t,air)=>onML(()=>dp(t,air));parkedInView=()=>onML(()=>pv());
  mapHUD=S=>typeof DRV!=='undefined'&&LINE===DRV.L&&(W.ph==='drive'||!STORY)?driveMap(S):mp(S);fleet=(t,S_,F,racing,yaw)=>{fl(t,S_,F,racing,yaw);offDraw(F)}}
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStep(p,h);continue}
 if(p===W.eli&&!p.auto&&!p.go){const I=RIDER.who[p.model].I;if(p.aim!=null&&W.talking){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}else if(typeof p.aim==='number'){npcTurn(p,p.aim,h,NPCW.turn)}else npcCoast(p,h);clips(p,h,I);faceStep(p,h,W.t)}   // motion-npc: eased, stepped turns (../shared/npcwalk.js)
 else stepPerson(p,h,W.t)}}

// ----- the cameras -----
// the opening: from over the car park wall, the clock tower above the lit quad (Keep Up's picture, ../keep-up/build.js OPEN), back and down to the car
function openShot(t,args){const [e,l,f]=args,k=sm(.7,OPEN.till,t),d=sm(.3,3.7,t),up=sm(.9,OPEN.till,t),dir=(p,q)=>unit(sub(q,p));
 const eye=[mix(OPEN.eye[0]+.12*t,e[0],k),mix(OPEN.eye[1],e[1],k),mix(OPEN.eye[2],e[2],up)],u=dir(OPEN.eye,OPEN.at),v=dir(e,l),w=u.map((x,i)=>mix(x,v[i],d));
 return {pos:eye,look:add(eye,mul(unit(w),20)),f:mix(OPEN.fov,f,k)}}
// at the kerb: from across the street, low, the Porsche in front of the awning, the steps and the lit door
function kerbCam(){const e=W.eli,v=W.valet,q=sm(0,1,(W.outT||0)/6);
 const pos=at(A.house-4.4+1.0*q,-5.6,1.65),   // weekend-fixes: 3.2 m on from where it was, past the SUV parked across the street (its roof filled the frame)
 look=at(A.house+.4-1.4*q,5.4,1.5-.2*q);return {pos,look,f:44-4*q}}
// on foot: behind Eli and a little above, turning after him; in a conversation the two of them from the side
function open(s,x){if(x<-8.4||x>8.45&&abs(s-A.house)>1.2||x>9.4)return false;for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3&&!(s1-s0>3))return false;return true}
function walkCam(){
 const e=W.eli,o=posOf(e),gz=zAt(e.s,e.x);
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));                    // motion-player: per second, not per frame (camK, ../shared/walker.js)
 if(W.talking&&W.talkWith&&W.talkWith.length>1){const p=W.talkWith.find(q=>q!==e)||W.valet,m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=3.6;
  // libra-build: first a place clear of the cars too (he parks nose east now, and they talk on the pavement: the square-on place was over the 911's roof)
  const K=[dir+PI/2+.35,dir-PI/2-.35,dir+PI/2,dir-PI/2,dir+PI/2+.8,dir-PI/2-.8,dir+PI/2-.8,dir-PI/2+.8],C=(s,x)=>open(s,x)&&!BLOCK.some(([s0,s1,x0,x1])=>s1-s0>3&&s>s0-.5&&s<s1+.5&&x<x0+.5&&x>x1-.5);
  let ang=dir+PI/2+.35;const k0=K.find(k=>C(m[0]-cos(k)*R,m[1]-sin(k)*R))??K.find(k=>open(m[0]-cos(k)*R,m[1]-sin(k)*R));if(k0!==undefined)ang=k0;
  W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const cs=m[0]-cos(W.tA)*R,cx=m[1]-sin(W.tA)*R;
  return {pos:at(cs,cx,zAt(cs,cx)+1.72),look:at(m[0],m[1],gz+1.42),f:40}}
 W.tA=undefined;
 const A_=W.camA,d=[cos(A_),sin(A_)];let D=3.9;
 for(;D>1.2;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx))break}D=camEase(e,d,D,open,{min:1.2,v:e.v});   // motion-eli: eased in, not snapped (walker.js camEase)
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;
 return {pos:at(cs,cx,gz+1.85),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,gz+1.2),f:44}}
// in at the door: from behind him to the house page's own first picture
function inCam(){const b=lastCam();return W.camFrom?arcMix(W.camFrom,b,sm(0,1,W.blend)):b}
const arcMix=(a,b,q)=>{const A_=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A_[2],l(A_)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A_);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A_)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture: where he is going, how far, the place; the bars while somebody speaks -----
const sectionAt=s=>{let n='';for(const [a,name] of (typeof DRV!=='undefined'&&LINE===DRV.L?DRV.SECTIONS:ROUTE.sections))if(s>=a)n=name;return n};
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'||W.ph==='drive'&&W.t>3&&W.t<14);
 const bars=W.talking||W.ph==='park'||W.ph==='out'||W.ph==='in'||W.ph==='done'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='drive'&&W.t>OPEN.till-1){ctx.save();ctx.globalAlpha=sm(OPEN.till-1,OPEN.till+.5,W.t);ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,(LINE===DRV.L?DRV.SPOT:A.kerb)-r.s);
  txt('13 BEAUMONT STREET',46,50,'italic bold 24px Arial',pearl,'left',1);txt(left<12?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',47,86,'italic bold 22px Arial',gold);
  txt(sectionAt(r.s),1230,50,'italic bold 18px Arial','#e9dfd3','right');txt(round(r.v*2.23694)+' MPH',1232,82,'bold 14px Arial',pearl,'right',2);ctx.restore();
  // a place's name, as he comes to it
  const n=sectionAt(r.s);if(n!==W.secName){W.secName=n;W.secT=W.t}const q=W.t-(W.secT||0);if(W.secT&&q<4.2&&W.t>OPEN.till+.5){ctx.save();ctx.globalAlpha=sm(0,.6,q)*(1-sm(3.2,4.2,q));ctx.shadowColor='#0008';ctx.shadowBlur=10;txt(n,64,640,'italic 36px Georgia','#fffaf0');ctx.restore()}}
 if(W.ph==='drive'&&LINE===DRV.L&&W.t>OPEN.till)turnHUD();
 const hq=W.t-(W.hintT??-99);if(W.ph==='walk'&&hq<9&&!W.talking&&!W.busy){ctx.save();ctx.globalAlpha=sm(.5,1.5,hq)*(1-sm(7.5,9,hq));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   WALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}}
// libra-build: the turn ahead, as a driver's directions (an arrow, which way, the street, how far), and at No. 13 how to park
function turnHUD(){
 const T=DRV.TURNS.find(t=>t[0]>r.s-(t[1]==='PARK'?40:4));if(!T)return;const d=T[0]-r.s,park=T[1]==='PARK';if(!park&&d>330||park&&d>150)return;
 const f=park?1:sm(330,290,d)*(1-sm(-1,-4,d));if(f<=.01)return;
 ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#000c';ctx.shadowBlur=8;const x=640,y=118;
 fill(x-210,y-34,420,64,'#060a12a8');
 ctx.save();ctx.translate(x-178,y-2);ctx.strokeStyle=park?'#9fe0b0':gold;ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 if(T[1]==='LEFT'){ctx.moveTo(8,18);ctx.lineTo(8,-4);ctx.lineTo(-10,-4);ctx.stroke();ctx.beginPath();ctx.moveTo(-18,-4);ctx.lineTo(-8,-13);ctx.lineTo(-8,5);ctx.fill()}
 else if(T[1]==='RIGHT'){ctx.moveTo(-8,18);ctx.lineTo(-8,-4);ctx.lineTo(10,-4);ctx.stroke();ctx.beginPath();ctx.moveTo(18,-4);ctx.lineTo(8,-13);ctx.lineTo(8,5);ctx.fill()}
 else{ctx.font='bold 30px Georgia';ctx.textAlign='center';ctx.fillText('P',0,11)}
 ctx.restore();
 txt(park?'PARK AT NO. 13':T[1]+(T[1]==='LEFT'&&T===DRV.TURNS[1]?' · UP THE HILL':''),x-140,y-8,'bold 16px Arial',park?'#9fe0b0':gold,'left',1.6);
 txt(park?'the space under the green awning, on the left':T[2].split(' · ')[0],x-140,y+16,'italic 15px Arial','#fffaf0','left');
 if(!park)txt(d<15?'NOW':round(max(0,d)/10)*10+' m',x+196,y+5,'bold 18px Arial',pearl,'right',1.4);
 // stopped in the street but not in the space: how to put it right
 if(park&&W.hint!==undefined&&W.t-W.hint>1.4){const [sm,xm]=DRV.toML(r.s,r.x),tip=sm<A.kerb-3.3?'Past it: hold S / \u2193 to back up':xm<2.85?'Closer to the kerb: steer left':abs(wrap(r.yaw))>=.33?'Straighten up, then stop':'Ease forward into the space';
  txt(tip,x,y+52,'bold 14px Arial',pearl,'center',2)}
 ctx.restore()}
