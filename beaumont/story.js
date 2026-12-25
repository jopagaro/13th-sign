// ---------- the evening: Saturday 8 PM, Libra (../systems/saturday.js, steps libra to libra-leaving; the words: ../writing/saturday/SCRIPT.md) ----------
// The page is one continuous evening: the hall and Lyle's scales, the salon, thirteen at table and a bear, the passage, the dance, the landing, the hall at nearly ten.
// Talks gather whoever is in them; the camera (../altair-one/frame.js) looks at the speaker over the listener's shoulder and never cuts. No footsteps are heard.
if(!/[#&]s=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#alone&m=saturday&s=libra');   // opened by itself: the evening from the door
const S=window.Sign13;
const T=TalkCam({clear:(x,y,z)=>inC(x,y,z),people:()=>chars.filter(c=>!c.off)});
const busy=()=>!!(ring||cine||S&&S.busy);
let ring=null,cine=false,step='',tip='',choose=null,hearing=false,hold=0;   // hold: spoken lines for which a picture chosen by hand stays
const say=n=>SAY[n];
// the walking camera, frame by frame (where the talking camera hands back to)
const follow=()=>walkCam();
// where someone's eyes are this frame, from the pose they are drawn in (the Head bone, a little above it): the cameras aim there
const HEADB={};
function headOf(k){const S=CROWD[k.model],I=S.info,b=HEADB[k.model]??=I.bone_names.indexOf('Head');poseOf(k);const P=S.pose,o=b*12,q=I.bind[b],r=[q[0],q[1],q[2]+.085];
 const px=P[o]*r[0]+P[o+1]*r[1]+P[o+2]*r[2]+P[o+3]-S.cx,py=P[o+4]*r[0]+P[o+5]*r[1]+P[o+6]*r[2]+P[o+7],pz=P[o+8]*r[0]+P[o+9]*r[1]+P[o+10]*r[2]+P[o+11]+S.oz;
 const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll||0),sr=sin(k.roll||0),cp=cos(k.pit||0),sp=sin(k.pit||0),R=[ca*cr,sa*cr,-sr,ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp,ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1));
 return [k.x+R[0]*px+R[3]*py+R[6]*pz,k.y+R[1]*px+R[4]*py+R[7]*pz,k.z+R[2]*px+R[5]*py+R[8]*pz]}
// the talking camera is given each person where their eyes really are (seated, leaning, tall or short)
const eyeOf=c=>{const h=headOf(c);return {x:h[0],y:h[1],z:h[2]-1.57*(c.tall||1),tall:c.tall,h:c.h,is:c}};
function gather(list){if(ring)return;ring={who:list.filter(Boolean),say:null,hear:null,was:new Map(list.filter(Boolean).map(n=>[n,[n.clip,n.h]]))};if(!T.on)T.begin(follow());showTip('')}
function turnTo(s,h){ring.say=s;ring.hear=h;if(step==='libra-dinner'&&cine&&!player.sitting)return;if(atTable())tableLook(seatShot(s,h),1.0);else T.frame(eyeOf(s),eyeOf(h))}
// ---------- the camera at the table ----------
// Each line is seen from across the table at the speaker's eye level: over the shoulders of whoever sits opposite (between two heads, never through one),
// or for the two ends from over the cloth. Head and shoulders, the head in the upper part of the picture. Candles and heads are kept out of the line.
const atTable=()=>step==='libra-dinner'&&player.sitting;
const WIDE={eye:[10.5,14.42,2.5],at:[8.75,11.0,1.05],fov:.98};    // the whole table from the mirror's end: thirteen, the bear, the candles, the salon through the door
const CANDLES=[[TABLE[0],TABLE[1]-.52],[TABLE[0],TABLE[1]+.52]];
const segD=(a,b,p)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1,t=clamp(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l,0,1);return [hypot(a[0]+d[0]*t-p[0],a[1]+d[1]*t-p[1],a[2]+d[2]*t-p[2]),t]};
function tableHeads(){const L=chars.filter(c=>!c.off&&c.zn===DINE).map(c=>[c,headOf(c)]);const q=PLACES[BEAR];L.push([null,[q.x+(TABLE[0]-q.x)*.05,q.y,q.z+.97]]);return L}
let lastSeat=null;
function seatShot(p,hear){const H=headOf(p),c0=TABLE[0],side=abs(p.x-c0)>.5,sx=Math.sign(p.x-c0),F=.8,heads=tableHeads(),hh=hear&&hear!==p&&(hear.seated||hear===player&&player.sitting)?headOf(hear):null;
 const tries=[];
 if(side){for(const x of [1.45,1.62,1.8])for(let o=-1.1;o<=1.11;o+=.05)tries.push([c0-sx*x,H[1]+o,0,o]);for(const x of [.05,.25])for(let o=-1;o<=1.01;o+=.1)tries.push([c0-sx*x,H[1]+o,1,o])}
 else{const dy=Math.sign(TABLE[1]-p.y);for(const x of [-.45,-.25,0,.25,.45])for(const d of [1.25,1.5,1.75,2.0])tries.push([c0+x,H[1]+dy*d,1,x])}
 let best=null;
 for(const [x,y,fam,o] of tries){const eye=[x,y,max(H[2]+.02,1.66)];if(y<9.98||y>14.45||x<6.97||x>10.98||!inC(...eye))continue;let c=fam?.55:.7*abs(abs(o)-.42),bad=false;
  for(const [k,q] of heads){if(k===p)continue;const e=hypot(q[0]-eye[0],q[1]-eye[1],q[2]-eye[2]);if(e<.52){bad=true;break}const [n,t]=segD(eye,H,q);if(t>.03&&t<.97){if(n<.17)c+=8+(.17-n)*40;else if(n<.27)c+=(.27-n)*6}
   // and their shoulders: a dark tuxedo across half the picture is no better than a head
   const sh=[q[0],q[1],q[2]-.32],[m,u]=segD(eye,H,sh);if(u>.03&&u<.9&&m<.24)c+=(.24-m)*(q===hh?6:22)}
  if(bad)continue;
  for(let t=.05;t<1;t+=.05){const z=eye[2]+(H[2]-eye[2])*t,X=eye[0]+(H[0]-eye[0])*t,Y=eye[1]+(H[1]-eye[1])*t;for(const [cx,cy] of CANDLES)if(z>.9&&z<1.8&&hypot(X-cx,Y-cy)<.3)c+=2.4}
  if(hh&&Math.sign(hh[0]-c0)!==sx){const [n,t]=segD(eye,H,hh);c+=.8*min(1,abs(n-.3)/.3)+(t>.5?.4:0)}
  if(lastSeat&&lastSeat.p===p)c+=.25*hypot(eye[0]-lastSeat.eye[0],eye[1]-lastSeat.eye[1]);
  if(!best||c<best.c)best={c,eye}}
 const eye=best?best.eye:[c0-sx*.1,H[1]+(H[1]<TABLE[1]?.9:-.9),H[2]+.02],d=hypot(H[0]-eye[0],H[1]-eye[1],H[2]-eye[2]);lastSeat={p,eye};
 return {eye,at:[H[0],H[1],H[2]-F*.1],fov:2*Math.atan(F/2/d)}}
// its own moves between pictures: eased, and arcing up over the cloth when it goes from one side of the table to the other, so it never passes through anyone
const TC={on:0,a:null,b:null,k:1,s:1,lift:0,now:null};
function tableLook(c,s=1.0){if(!ring||fast())return;const q=T.on&&T.cam?T.cam:camera(),cur=TC.now&&hypot(...sub(TC.now.eye,q.eye))<.05?TC.now:{eye:q.eye.slice(),at:q.eye.map((v,i)=>v+(q.at[i]-v)*3),fov:q.fov};
 const way=hypot(c.eye[0]-cur.eye[0],c.eye[1]-cur.eye[1]),cross=(cur.eye[0]-TABLE[0])*(c.eye[0]-TABLE[0])<0&&abs(cur.eye[0]-TABLE[0])>.45&&abs(c.eye[0]-TABLE[0])>.45;
 if(way<.03&&hypot(...sub(c.at,cur.at))<.03)return;
 Object.assign(TC,{on:1,a:cur,b:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov},k:0,s:s*clamp(.75+.18*way,.85,1.5)*(cross?1.25:1),lift:cross?.85:min(.25,.08*way),mx:cross?TABLE[0]:null});
 if(!T.on)T.begin(q);T.look(c,TC.s)}
function tableStep(dt){if(!TC.on)return;TC.k=min(1,TC.k+dt/TC.s);const k=TC.k,u=k*k*k*(k*(k*6-15)+10),A=TC.a,B=TC.b,m=[TC.mx??(A.eye[0]+B.eye[0])/2,(A.eye[1]+B.eye[1])/2,max(A.eye[2],B.eye[2])+TC.lift];
 const eye=[0,1,2].map(i=>(1-u)*(1-u)*A.eye[i]+2*u*(1-u)*m[i]+u*u*B.eye[i]),at=A.at.map((v,i)=>v+(B.at[i]-v)*u),fov=A.fov+(B.fov-A.fov)*u,d=sub(at,eye);
 TC.now={eye,at,fov};T.cam={eye,at,fov};T.cur={eye,yaw:atan2(d[0],d[1]),pitch:atan2(d[2],hypot(d[0],d[1])),fov};if(k>=1)TC.on=0}
// to: {line number: name} where a line is not meant for Eli; cue(name of the cue, line): the beats without words
function converse(id,{to={},cue,letterbox,keep,line:line_}={}){
 let last=ring.who[0]||player;const rest=n=>ring.was.has(n)?ring.was.get(n)[0]:'idle';
 return S.dialogue.play(id,{letterbox,onLine(name,line,i,info){
  if(!name){if(cue)cue(line.cue,line,info&&info.skipped);return}
  if(info&&info.skipped)return;
  if(line_)line_(i,name);
  const s=name==='ELI'?player:say(name)||last,h=s===player?last:to[i]?say(to[i]):player;
  if(s!==player){last=s;s.says=performance.now()}
  for(const n of ring.who)if(!n.path&&!n.route&&!n.seated&&n.clip!=='slow'){const r=rest(n);n.clip=n===s&&!/glass|tray|violin|cello/.test(r)?'talk':r==='talk'?'stand':r}
  for(const n of ring.who)if(n.seated&&n.clip!=='sitdown'&&n.clip!=='standup')n.clip=n===s?'sittalk':/sitglass/.test(rest(n))?'sitglass':'sit';
  if(hold>0){hold--;ring.say=s;ring.hear=h}else if(!keep)turnTo(s,h)}}).then(()=>{for(const n of ring?ring.who:[]){n.says=undefined;if(!n.path&&!n.route&&n.clip!=='slow'&&n.clip!=='sitdown'&&n.clip!=='standup')n.clip=n.seated?/glass/.test(rest(n))?'sitglass':'sit':rest(n)}});
}
// the walking camera again; toward: where he goes next
function disperse(toward,yaw){hold=0;if(!ring)return;TC.on=0;TC.now=null;for(const [n,[clip,h]] of ring.was){n.heed=null;if(!n.path&&!n.route&&!n.seated&&!n.stays)n.back=h}ring=null;   // motion-npc-clubs: heads come back (heed)
 if(yaw!==undefined)camYaw=yaw;else if(toward){const want=atan2(toward[0]-player.x,toward[1]-player.y);let best=null;for(let a=-1.5;a<=1.51;a+=.15){camYaw=want+a;const c=camTarget(),cost=abs(a)*.5+(3-c.dist);if(!best||cost<best[0])best=[cost,camYaw]}camYaw=best[1]}else camYaw=player.h;
 camPitch=.12;camD=camTarget().dist;lastLook=clock+1;T.end(follow)}
async function talk(id,list,o={}){gather(list);await converse(id,o);if(!o.stay)disperse(o.toward);S.mission.objective(null)}
function showTip(t){if(t===tip)return;tip=t;const el=$('tip');el.textContent=t;el.style.opacity=t?1:0}
const near=(a,b,r)=>a&&!a.off&&hypot(a.x-b.x,a.y-b.y)<r&&abs((a.z||0)-(b.z||0))<1.2;
const said=id=>S.flag('dlg.'+id);
// skip-onfoot: the stretches he only watches are cutscenes (../systems/sign13.js): one tap of Esc / X goes to where they end. While one is
// being skipped, walks arrive at once and waits are over at once, so each script runs straight to its own end
const CUT=(label,skip)=>S.cutscene?S.cutscene.begin({label,skip}):{end(){},skipped:false,guard:p=>p};
const skipping=()=>!!(S.cutscene&&S.cutscene.skipping);
// the dinner, once skipped, stays skipped for the hands still passing things along the table (scarfBack, listOut)
let DIN=null;const fast=()=>skipping()||!!(DIN&&DIN.skipped),dwait=s=>fast()?Promise.resolve(false):wait(s);
function snapTo(x,y){Object.assign(player,{x,y,z:floorZ(x,y),vx:0,vy:0});camX=x;camY=y;camZ=player.z}
function walkNow(){if(!sim||!sim.to)return;const s=sim;sim=null;snapTo(s.to[0],s.to[1]);if(s.done)s.done()}
function walkTo(x,y,done,left=8){if(skipping()){sim=null;snapTo(x,y);if(done)done();return}sim={f:0,r:0,run:0,to:[x,y],done,left}}
// ---------- the doors, the scales, the frame, the courses: things that move ----------
let doorTo=0;
const SCALE={k:0,to:0,mode:0},FRAME_={a:0,to:0};let COURSE=-1;
// which picture of the scales: level before his key; going down with it; level again (more keys since) at nearly ten
const scaleAt=()=>SCALE.mode===2?1:SCALE.mode===1?1+Math.round(clamp(SCALE.k,0,1)*5):0,frameAt=()=>FRAME_.a;
// close on the scales: both pans, the silver tags lying on the keys, his hand coming in from the right
const PANS={eye:[SCALES[0]-.5,SCALES[1]-.74,1.52],at:[SCALES[0]+.1,SCALES[1]+.02,1.1],fov:.62};
// his key: out of his pocket, a step to the table (round to its east side, past the pan, beside Lyle: the one place the pan is in reach), his hand
// into the east pan, and it is let go; that pan goes down
let MYKEY=null;
function putKeyIn(){const p=player;if(MYKEY)ungrip(MYKEY);MYKEY=grip(p,KEYG,{size:.95,pinch:1});walkTo(SCALES[0]+.86,SCALES[1]-.15,()=>{},2.5);
 const t=setInterval(()=>{if(sim)return;clearInterval(t);p.vx=p.vy=0;p.h=atan2(SCALES[0]+.36-p.x,SCALES[1]-p.y);p.reach=[{side:'R',at:[SCALES[0]+.35,SCALES[1]+.01,1.2],t0:clock,up:.8,hold:.5,down:.8}];
  S.after(1000,()=>{if(MYKEY)ungrip(MYKEY);MYKEY=null;SCALE.mode=1;SCALE.k=0;SCALE.to=1})},40)}
function things(dt){for(const d of DOORS)d.a+=(doorTo-d.a)*ease(2.4,dt);
 SCALE.k+=(SCALE.to-SCALE.k)*ease(3,dt);FRAME_.a+=(FRAME_.to-FRAME_.a)*ease(2.5,dt);
 if(VERA_GO.on)veraBike(dt)}
// the Ducati outside, if the sound layer is packed: it starts, idles, pulls away down the street
const VERA_GO={on:false,t:0,e:null};
function veraBike(dt){const Sn=window.Sound13;VERA_GO.t+=dt;const t=VERA_GO.t;if(!Sn){VERA_GO.on=false;return}
 try{if(!VERA_GO.e)VERA_GO.e=Sn.engine('vtwin',{});const go=t>3.2,rpm=t<.6?600+1000*t:go?min(9000,1500+(t-3.2)*3200):1150+180*sin(t*9),g=t<3.2?.55:max(0,.55-(t-3.2)*.09);
  VERA_GO.e.update({rpm,throttle:go?.8:.12,gear:go?1+floor((t-3.2)/1.6):0,gain:g,pan:-.2});if(g<=0){VERA_GO.e.stop(.4);VERA_GO.on=false}}catch(e){VERA_GO.on=false}}
// Mr. Beaumont's chair at the end by the salon does not block: with it the far side of the table could not be left (a walk behind its back, as the staff do)
{const c=PLACES[12];for(let i=BOXES.length-1;i>=0;i--){const b=BOXES[i];if(abs((b[0]+b[2])/2-c.x)<.35&&abs((b[1]+b[3])/2-c.y)<.45&&b[2]-b[0]<1.2)BOXES.splice(i,1)}}
// ---------- the seats at dinner ----------
// PLACES (beaumont.js): 0 to 5 down the side by the windows' wall, 6 to 11 across from them, 12 the end by the door, 13 the far end. 1 is the bear's.
const SEATING={tripp:0,eli:2,odette:3,thayer:4,pembroke:5,grant:6,coralie:7,alexander:8,bianca:9,kingsley:10,fitz:11,philippe:12,helene:13};
const DINERS=Object.keys(SEATING).filter(k=>k!=='eli');
// where someone stands behind their chair before sitting: a little back from it, away from the table
// the table and its chairs fill the room but for a walk round them: the end by the salon is open, so is the strip behind each row of chairs
const behind=i=>{const q=PLACES[i];if(i===12)return [TABLE[0]+.55,10.05];if(i===13)return [TABLE[0]+.6,14.2];return [q.x>TABLE[0]?10.78:7.33,q.y]};
const aroundTable=i=>{const q=PLACES[i],b=behind(i);if(i===13)return [[10.78,10.1],[10.78,14.2],b];if(i===12)return [b];return q.x>TABLE[0]?[[10.78,10.1],b]:[[7.33,b[1]<11.4?b[1]:11.4],b]};
// from the salon to the dining room: up the two steps through the wide opening
const toDining=(i,from)=>[[5.7,from[1]<11?11.4:13.0],[6.9,from[1]<11?11.6:12.8],[7.3,10.1],...aroundTable(i)];
// he slides in from behind his chair as he sits, and out again as he stands
// motion-seat: sitting down in a bergère in the sitting room through people/seat.js (walk on to just in front of it, round on the feet, hands back to the seat,
// down, settle), then the talking loop with the engine's own fade. armchair() is false where people/seat.js isn't packed in: then the old way.
const armchair=()=>typeof SEAT==='object'&&SEAT.CFG.on;
function intoArmchair(n,i){return armchair()&&SEAT.sit(n,SEATS[i],{clip:'sit',then:m=>{m.clip='sittalk'}})}
function seatEli(){const q=PLACES[SEATING.eli];player.slide={x0:player.x,y0:player.y,x1:q.x,y1:q.y,k:0};Object.assign(player,{h:q.h,vx:0,vy:0,v:0});player.sitting=true;ELI.actor.play('sitdown',{in:.25,then:'sit'})}
function standEli(){const b=behind(SEATING.eli);player.slide={x0:player.x,y0:player.y,x1:b[0],y1:b[1],k:0,up:1};ELI.actor.play('standup',{in:.2,then:'idle'})}
// ---------- courses: soup, fish, the main course; drawn on the plates of the thirteen (beaumont.js, COURSES) ----------
// Grant eats: from the fish on, a forkful every few seconds (beaumont.js, eatArm), and a fork in his hand
let FORK=null;
function course(n){COURSE=n;const g=who.grant;if(n>=1&&!g.eat){const [x,y]=PLATE(SEATING.grant);g.eat={ph:1.3,every:5.2,plate:[x+(TABLE[0]-x)*.1,y,PZT+.04]};FORK=grip(g,FORKG,{turn:.3})}
 if(n<0&&g.eat){g.eat=null;ungrip(FORK);FORK=null}}
// ---------- overheard: scraps that play when he walks near, once each (heard:<id>) ----------
const HEAR=[{id:'boat',at:'libra',who:['walsh','moretti'],z:SALON},{id:'jet-ski',at:'libra',who:['ellery','malhotra'],z:SALON},{id:'quartet',at:'any',who:['q1','q4'],z:SALON},{id:'fitz-aria',at:'libra',who:['fitz','aria'],z:SALON},
 {id:'count-them',at:'libra',who:['helene','lyle'],z:SALON},{id:'incentive',at:'libra-after',who:['philippe','kingsley'],z:SIT},{id:'bear-fish',at:'libra-after',who:['w4','w3'],z:DINE},{id:'presbyterian',at:'libra-after',who:['odette','pembroke'],z:DINE}];
const OVER=Object.fromEntries(((window.Sign13Data||{}).overheard||[]).map(o=>[o.id,o]));
function overhear(){if(busy())return;for(const h of HEAR){const o=OVER[h.id];if(!o||S.flag('heard:'+h.id)||h.at!=='any'&&h.at!==step)continue;const a=who[h.who[0]],b=who[h.who[1]];if(!a||!b||a.off||b.off||a.route||b.route)continue;
 const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:min(a.z,b.z)};if(!near(m,player,2.3)||zoneOf(m.x,m.y,m.z)!==h.z||zoneOf(player.x,player.y,player.z)!==h.z)continue;S.flag('heard:'+h.id,1);hearing=true;
 // heard in passing: the lines go on by themselves and he can keep walking
 S.dialogue.play(o.lines.map(l=>l.who?{...l,auto:900+l.text.length*45}:l),{letterbox:false,onLine(n){const p=say(n);if(p&&p!==player)p.says=performance.now()}}).then(()=>{hearing=false});return}}
// ---------- the talks that are his to start (E): the guests in the salon before dinner, Fitz with his tray ----------
const OPTIONAL=[{id:'sat-families',p:'aldrich',name:'Mrs. Aldrich',at:'libra'},{id:'sat-mr-walsh',p:'walsh',name:'Mr. Walsh',at:'libra'},{id:'sat-mr-kingsley',p:'kingsley',name:'Mr. Kingsley',at:'libra'},{id:'sat-fitz-tray',p:'fitz',name:'Fitz',at:'libra-after',again:1}];
function nearGuest(){if(busy())return null;for(const g of OPTIONAL){const p=who[g.p];if(g.at!==step||!p||p.route||p.off)continue;if(near(p,player,1.7)&&(!g.again||said(g.id)))return g}return null}
async function talkToGuest(){const g=nearGuest();if(!g)return;const p=who[g.p];
 if(said(g.id)){const r=((window.Sign13Data||{}).repeat||{})[g.id];if(r){gather([p]);await converse(r);disperse()}return}
 await talk(g.id,[p])}
// ---------- the steps ----------
function enter(id,first){step=id;showTip('');if(first)where(id);
 if(id==='libra')return arrive();
 if(id==='libra-dinner')return dinner();
 if(id==='libra-after')return after();
 if(id==='libra-landing')return landing();
 if(id==='libra-leaving')return leaving()}
function seatDiners(){for(const k of DINERS){const n=who[k];sitAt(n,PLACES[SEATING[k]],'sit');n.extras=[]}const q=PLACES[SEATING.eli];Object.assign(player,{x:q.x,y:q.y,h:q.h});player.sitting=true;ELI.actor.stand('sit',.01)}
function where(id){const at=(x,y,h)=>{Object.assign(player,{x,y,z:floorZ(x,y),h,vx:0,vy:0});camX=x;camY=y;camZ=player.z;camYaw=h};
 if(id!=='libra'){SCALE.mode=id==='libra-leaving'?2:1;SCALE.k=SCALE.to=1;for(const k of ['lyle'])who[k].off=1}
 if(id==='libra-dinner')at(5.6,12.2,PI/2);
 if(id==='libra-after')seatDiners();
 if(id!=='libra'&&id!=='libra-dinner')setTimeout(pagesToPembroke,0);   // fix-props: the list stays in the headmaster's hand from dinner on
 if(id==='libra-landing'||id==='libra-leaving'){for(const k of DINERS)if(k!=='odette'&&k!=='pembroke'){const n=who[k];n.extras=[];n.seated=null}
  sitAt(who.odette,PLACES[4],'sittalk');sitAt(who.pembroke,PLACES[5],'sittalk');Object.assign(who.bianca,{x:.4,y:12.6,h:PI});who.marina.x=-.6;who.marina.y=10.9;
  [['aria',-1.2,17.5],['gemma',-.4,17.75],['coralie',.4,17.6],['grant',1.2,17.8],['alexander',2.0,17.45]].forEach(([k,x,y])=>Object.assign(who[k],{x,y,z:0,h:PI,seated:null}));
  Object.assign(who.tripp,{x:9.2,y:6.3,z:0,h:-PI/2,seated:null});sitAt(who.kingsley,SEATS[4],'sittalk');sitAt(who.philippe,SEATS[3],'sittalk');Object.assign(who.fitz,{x:-2.15,y:9.35,z:0,h:-.4,extras:['tray'],clip:'tray'});Object.assign(who.thayer,{x:-1.5,y:9.95,h:-2.2});Object.assign(who.helene,{x:2.6,y:14.6,h:-1.6})}
 if(id==='libra-landing'){Object.assign(who.vera,{off:0,x:-3.35,y:7.75,z:UZ,h:0,clip:'idle'});HELMET.off=0;at(-2.95,7.0,-.5);carryPlate(true)}
 if(id==='libra-leaving'){at(-1.6,1.9,PI/2);CAKE=2;if(said('sat-grant-tripp')){Object.assign(who.bianca,{x:1.42,y:3.42,z:0,h:-PI/2});coatOn()}}}
// 8:00. Just inside the front door, which is still open behind him and closes; the hall in front: Lyle at the scales, Tripp, Brooks and Fitz further in
function arrive(){Object.assign(player,{x:START[0],y:START[1],h:0,vx:0,vy:0});camX=player.x;camY=player.y;camYaw=0;camPitch=.12;camD=2.9;for(const d of DOORS)d.a=1.45;doorTo=1.45;
 // he walks in out of the evening; the doors close behind him once he is through them
 const cs=CUT('arrive',()=>{walkNow();doorTo=0;for(const d of DOORS)d.a=0});   // skip-onfoot: skipped, he is in the hall and the doors are shut
 walkTo(0,3.1,()=>cs.end(),3.5);const shut=setInterval(()=>{if(player.y>2.4){clearInterval(shut);doorTo=0;try{window.Sound13&&Sound13.door('close',{heavy:true})}catch(e){}}},100);
 if(said('sat-bianca'))return toTable(true)}
// after Bianca: the thirteen go in and stand behind their chairs; he follows
function toTable(now){for(const k of DINERS){const n=who[k],i=SEATING[k];if(now){const b=behind(i);Object.assign(n,{x:b[0],y:b[1],z:.3,h:PLACES[i].h,route:null,seated:null});n.clip='idle';continue}
  go(n,toDining(i,[n.x,n.y]),null,{wait:.4+random()*2.2,face:PLACES[i].h})}}
// ---------- fix-props: things the dinner talks about, in hands (beaumont.js: PAGESG, CLUTCHG, SCARFG, COUPEG, FORKG; CLUTCH and PGLASS on the cloth) ----------
// a hand put somewhere and kept there (handGo), or brought back to where the clip has it (handBack); each move eased from wherever the hand is now
function handGo(k,side,at,up=.8){k.reach=(k.reach||[]).filter(r=>r.hold==null||clock-r.t0<r.up+r.hold+r.down);k.reach.push({side,at,t0:clock,up,hold:null})}
function handBack(k,side,down=.8){const r=[...(k.reach||[])].reverse().find(q=>q.side===side);if(!r)return;const at=typeof r.at==='function'?r.at():r.at;k.reach=(k.reach||[]).filter(q=>q.side!==side);k.reach.push({side,at,t0:clock-.01,up:.01,hold:0,down})}
// which of a seated person's hands is on the side of a point: forward is (sin h, cos h), right (cos h, -sin h)
const sideOf=(k,p)=>((p[0]-k.x)*cos(k.h)-(p[1]-k.y)*sin(k.h))>0?'R':'L';
// a thing handed from one seat to the next: the giver's hand goes out, the taker's comes to meet it, it changes hands, both come back (or the taker keeps it up: at)
let PAGES=null,BAG=null,PCOUPE=null,SCARFH=null,DFORKS=[];
function handOver(h,to,o={}){return new Promise(done=>{const a=h.k,m=o.meet||[(a.x+to.x)/2,(a.y+to.y)/2,o.z||1.2],sb=o.side||sideOf(to,m),up=o.up||.7;
 if(fast()){ungrip(h);const n=grip(to,h.g,{hand:sb,...(o.grip||{})});handBack(a,h.hand,.3);if(o.keep)handGo(to,sb,o.keep,.3);else if(!o.hold)handBack(to,sb,.3);done(n);return}   // skipped: it has changed hands
 handGo(a,h.hand,m,up);S.after(up*450,()=>handGo(to,sb,[m[0],m[1],m[2]-.02],up*.75));
 S.after(up*1000+150,()=>{ungrip(h);const n=grip(to,h.g,{hand:sb,...(o.grip||{})});handBack(a,h.hand,.8);if(o.keep)handGo(to,sb,o.keep,.8);else if(!o.hold)handBack(to,sb,.8);done(n)})})}
// Mrs. Thayer's list: out of the clutch, across to the headmaster, who keeps it up in front of him (and has it in his hand for the rest of the evening)
const readAt=()=>{const [x,y]=PLATE(SEATING.pembroke);return [x+.17,y-.12,1.3]};
function pagesToPembroke(){if(PAGES)ungrip(PAGES);const p=who.pembroke;PAGES=grip(p,PAGESG,{hand:'L',turn:-.3});if(p.seated)handGo(p,'L',readAt(),.01);
 if(!BAG){CLUTCH=0;BAG=grip(who.thayer,CLUTCHG,{hand:'L'})}PGLASS=1}
const LISTCAM=()=>{const [x,y]=PLATE(SEATING.thayer),[,y5]=PLATE(SEATING.pembroke),m=(y+y5)/2;return {eye:[TABLE[0]-.62,m-.15,2.25],at:[x+.22,m+.06,1.18],fov:.98}};   // from high over the far side of the cloth: over the heads, clear of the candles
function clutchUp(){const t=who.thayer;if(BAG||!t.seated)return;const [x,y]=PLATE(SEATING.thayer);handGo(t,'L',[x+.03,y-.29,PZT+.02],.7);
 S.after(750,()=>{CLUTCH=0;if(!BAG)BAG=grip(t,CLUTCHG,{hand:'L'});handGo(t,'L',[x+.14,y-.12,1.17],.6)})}
async function listOut(skipped){const t=who.thayer,p=who.pembroke;if(skipped||!t.seated||!p.seated){pagesToPembroke();return}
 if(!BAG){clutchUp();await dwait(1.3)}
 tableLook(LISTCAM(),1.1);const [x,y]=PLATE(SEATING.thayer);
 // her right hand to the bag's mouth; the pages come out in it
 handGo(t,'R',[x+.15,y-.08,1.2],.6);await dwait(.65);if(PAGES)ungrip(PAGES);PAGES=grip(t,PAGESG,{hand:'R',turn:-.3});
 handGo(t,'R',[x+.16,y+.02,1.25],.4);await dwait(.5);
 PAGES=await handOver(PAGES,p,{meet:[x+.2,(y+PLATE(SEATING.pembroke)[1])/2,1.24],side:'L',grip:{turn:-.3},keep:readAt(),up:.8});
 handBack(t,'L',.9)}
// the headmaster's coupe: in his hand through the talk of the road, put down on the cloth when the Porsche turns out to be red
function coupeUp(){const p=who.pembroke;if(PCOUPE||PGLASS||!p.seated)return;const [x,y]=PLATE(SEATING.pembroke);PCOUPE=grip(p,COUPEG,{hand:'R'});handGo(p,'R',[x+.14,y+.12,1.16],.9)}
function coupeDown(){const p=who.pembroke;if(!PCOUPE){PGLASS=1;return}const [x,y]=PLATE(SEATING.pembroke);handGo(p,'R',[x-.1,y+.25,PZT+.035],.75);
 S.after(850,()=>{ungrip(PCOUPE);PCOUPE=null;PGLASS=1;handBack(p,'R',.8)})}
// four forks: Grant's, Coralie's, Alexander's and Eli's, stopped halfway to the mouth
function forksStop(){const four=[who.grant,who.coralie,who.alexander,player];DFORKS.forEach(ungrip);DFORKS=[];
 four.forEach((k,i)=>{const [x,y]=PLATE(SEATING[k===player?'eli':k.id]),dx=Math.sign(k.x-x);if(k!==who.grant)DFORKS.push(grip(k,FORKG,{turn:.3}));handGo(k,'R',[x+dx*.2,y+.05,1.24],.35+i*.08)})}
function forksGo(){for(const k of [who.grant,who.coralie,who.alexander,player])handBack(k,'R',.9);S.after(1200,()=>{DFORKS.forEach(ungrip);DFORKS=[]})}
// the scarf: out of his jacket and down the table, hand to hand, to Mrs. Beaumont at the end; then Fitz, with a fork, studying it
async function scarfBack(skipped){if(skipped)return;const [ex,ey]=PLATE(SEATING.eli);
 tableLook({eye:[TABLE[0]-.62,12.45,2.2],at:[TABLE[0]+.5,12.55,1.1],fov:.9},1.1);
 SCARFH=grip(player,SCARFG,{size:1.6});handGo(player,'R',[ex+.18,ey+.05,1.22],.6);await dwait(.7);
 const chain=[who.odette,who.thayer,who.pembroke,who.helene];let h=SCARFH;
 for(let i=0;i<chain.length;i++){const a=h.k,b=chain[i],m=[(a.x+b.x)/2+(b===who.helene?0:-.32),(a.y+b.y)/2,1.2];if(i===2)tableLook({eye:[TABLE[0],12.9,2.1],at:[TABLE[0]+.4,13.95,1.3],fov:.95},1.3);h=await handOver(h,b,{meet:m,up:.75,hold:b===who.helene})}
 SCARFH=h;const hl=who.helene;handGo(hl,h.hand,[hl.x,hl.y-.3,1.3],.7);
 const f=who.fitz,[fx,fy]=PLATE(SEATING.fitz);const FF=grip(f,FORKG,{turn:.3});handGo(f,'R',[fx-.18,fy,1.42],.7);
 await dwait(.6);tableLook({eye:[TABLE[0]+.35,fy-.35,1.75],at:[f.x+.1,f.y,1.42],fov:.62},1.1);await dwait(2.2);handBack(f,'R',.9);handBack(hl,h.hand,1.0);S.after(1100,()=>{ungrip(FF);if(SCARFH)ungrip(SCARFH);SCARFH=null})}
// 8:30, thirteen at table. He goes to his chair (between the bear and Odette), everybody sits when Mrs. Beaumont says so; soup, fish, the main course
async function dinner(){cine=true;showTip('');toTable(said('sat-dinner-scarf'));
 // skip-onfoot: the whole dinner is one cutscene; skipped, everyone is in their chair and every course talked through, and he stands up behind his
 const seatNow=()=>{for(const k of DINERS){who[k].route=null;who[k].then=null}seatDiners()};
 const cs=DIN=CUT('dinner',()=>{walkNow();if(player.sitting)seatNow()});const b=behind(SEATING.eli);let LIST=null;CLUTCH=BAG?0:1;
 for(const k of ['w1','w2'])Object.assign(who[k],{off:1});
 // a wide picture of the table from the end by the door while he goes round to his place
 if(!T.on)T.begin(follow());T.look(WIDE,2.2);
 for(const [x,y] of [[7.3,10.1],[10.78,10.1],b])await new Promise(r=>walkTo(x,y,r,6));player.h=PLACES[SEATING.eli].h;
 await wait(.5);
 // motion-seat: a guest still on the way in walks the rest of the way (a little brisker) instead of appearing behind the chair; one who is held up
 // (hemmed in by a group for 3 s, or still not there after 14 s) is put behind it as before. (The step in through the chair stays: the chairs are pushed right in under the cloth and fixed.)
 const sitDown=(n,q)=>{sitAt(n,q);n.clip='sitdown';n.idle=0;setTimeout(()=>{if(n.clip==='sitdown')n.clip='sit'},1600+random()*400)};
 const sitAll=()=>{if(player.sitting||step!=='libra-dinner')return;if(skipping()){seatNow();return}for(const k of DINERS){const n=who[k],i=SEATING[k],q=PLACES[i];n.extras=[];
  if(n.route){const rest=n.route.map(p=>p.slice());n.wait=0;go(n,[...rest,[q.x,q.y]],m=>sitDown(m,q),{pace:NPC.pace(n,1.2),face:q.h});
   let px=n.x,py=n.y,still=0,T0=clock;const chk=setInterval(()=>{if(!n.route||n.seated||n.route.length<2){clearInterval(chk);return}const mv=hypot(n.x-px,n.y-py);px=n.x;py=n.y;still=mv<.12?still+1:0;
    if(still>=3||clock-T0>14){clearInterval(chk);const b=behind(i);Object.assign(n,{x:b[0],y:b[1],z:.3});go(n,[[q.x,q.y]],m=>sitDown(m,q),{pace:.9,face:q.h})}},1000);continue}
  go(n,[[q.x,q.y]],m=>sitDown(m,q),{pace:.9,wait:random()*.5,face:q.h})}seatEli()};
 gather([who.helene,who.grant,who.pembroke,who.odette,who.tripp,who.bianca,who.coralie,who.alexander,who.fitz,who.thayer,who.philippe,who.kingsley]);
 S.time.advanceTo('20:30');
 await converse('sat-dinner-scarf',{line(i){if(i===0)setTimeout(sitAll,900)},cue(c,l,sk){if(c==='scarf-back'){if(l)l.pause=max(l.pause||0,7400);scarfBack(sk)}}});if(!player.sitting)sitAll();
 await wait(1.2);course(0);S.time.advanceTo('20:36');
 await converse('sat-dinner-odette',{to:{1:'ODETTE',5:'ODETTE',7:'ODETTE'},cue(c){if(c==='under-table')tableLook(tableShot(who.alexander),1.2)}});
 await wait(.6);course(1);S.time.advanceTo('20:44');
 await converse('sat-dinner-tennis',{to:{1:'MR. BEAUMONT',2:'MR. BEAUMONT',3:'MR. BEAUMONT',5:'MR. BEAUMONT'},cue(c){if(c==='all-turn')tableLook(tableShot(who.alexander),1.4)}});
 if(S.flag('tripp.calls'))await converse('sat-dinner-m6',{to:{1:'MR. KINGSLEY',2:'TRIPP',3:'MR. KINGSLEY'},cue(c){if(c==='tripp-phone')tableLook(tableShot(who.tripp),1.2)}});
 await wait(.6);course(2);S.time.advanceTo('20:52');
 await converse('sat-dinner-road',{to:{0:'MRS. BEAUMONT',1:'MRS. THAYER',2:'MRS. BEAUMONT',3:'MRS. THAYER',4:'PEMBROKE',6:'PEMBROKE',7:'GRANT',8:'CORALIE',12:'MR. BEAUMONT',13:'MR. BEAUMONT',18:'MR. BEAUMONT',19:'BIANCA',20:'MR. BEAUMONT',21:'MRS. THAYER',22:'MRS. THAYER',23:'PEMBROKE'},line(i){if(i===0)coupeUp();if(i===7)forksGo();if(i===23)clutchUp()},cue(c,l,sk){
  if(c==='forks'&&!sk){if(l)l.pause=max(l.pause||0,1900);forksStop();const q=seatShot(who.coralie,player);tableLook({eye:q.eye,at:[q.at[0],q.at[1],q.at[2]-.32],fov:min(1.05,q.fov*2.3)},1.1)}
  if(c==='pembroke-glass'){if(l)l.pause=max(l.pause||0,2000);coupeDown();const q=seatShot(who.pembroke,player);tableLook({eye:q.eye,at:[q.at[0],q.at[1],q.at[2]-.25],fov:min(1.0,q.fov*2)},1.0)}
  if(c==='list'){if(l)l.pause=max(l.pause||0,4300);LIST=listOut(sk)}}});
 if(LIST)await cs.guard(LIST);if(DFORKS.length)forksGo();
 await wait(.4);course(-1);S.time.advanceTo('21:00');
 await converse('sat-dinner-bear',{cue(c){if(c==='tripp-sees')tableLook(tableShot(who.tripp,1),1.4)}});
 cine=false;standEli();disperse([6.4,12.2]);cs.end();S.goal()}
// a picture of one person at the table from across it (or of the whole table)
function tableShot(p,low){if(!p)return WIDE;if(p.seated)return seatShot(p,player);const c=[TABLE[0],TABLE[1]],dx=c[0]-p.x,dy=c[1]-p.y,l=hypot(dx,dy)||1;
 return {eye:[p.x+dx/l*1.7+dy/l*.25,p.y+dy/l*1.7-dx/l*.25,1.62],at:[p.x,p.y,p.z+(low?.55:.82)],fov:.62}}
const wait=s=>S.cutscene?S.cutscene.wait(s*1000):new Promise(r=>S.after(s*1000,r));   // over at once while a cutscene is skipped
// 9:05, after dinner. Everybody gets up; coffee is in the sitting room, through the hall and the mirrored passage, where Tripp and his father are talking
function after(){cine=false;course(-1);if(player.sitting&&!(player.slide&&player.slide.up))standEli();if(T.on&&!ring)T.end(follow);player.extras=['tumbler'];
 for(const k of DINERS){if(k==='odette'||k==='pembroke')continue;const n=who[k];n.seated=null;n.ghost=1;n.clip='standup';n.idle=0}
 const later=(k,pts,o={})=>setTimeout(()=>{const n=who[k];if(n.clip==='standup')n.clip='idle';go(n,pts,o.then,o)},1500+(o.d||0)*1000);
 const out=[[6.9,12.4],[5.7,12.4]];
 // Tripp and his father in the passage between the hall and the sitting room
 later('tripp',[...out,[3.6,8.0],[3.6,6.2],[5.35,5.55]],{face:PI/2});later('kingsley',[...out,[3.3,8.1],[3.9,5.5],[6.05,5.45]],{face:-PI/2,d:.4});
 // Fitz by the drinks under the moonlit sea, Mrs. Thayer next to him; Bianca on the dance floor; Grant, Coralie and Alexander with Aria and Gemma by the windows
 later('fitz',[...out,[0,10.2],[-2.15,9.35]],{face:-.4,d:.8});later('thayer',[...out,[0,10.4],[-1.5,9.95]],{face:-2.2,d:1.2});
 later('bianca',[...out,[.4,12.6]],{face:PI,d:1.0});
 const W5=[['aria',-1.2,17.5],['gemma',-.4,17.75],['coralie',.4,17.6],['grant',1.2,17.8],['alexander',2.0,17.45]];
 W5.forEach(([k,x,y],i)=>{if(['grant','coralie','alexander'].includes(k))later(k,[...out,[3,14.5],[x,y]],{face:PI,d:1.5+i*.5});else go(who[k],[[x,y]],null,{face:PI})});
 later('philippe',[...out,[3.3,8.0],[3.8,5.5],[6.8,5.5],...(armchair()?[]:[[8.25,6.4]])],{d:2.2,then:n=>{if(!intoArmchair(n,3))sitAt(n,SEATS[3],'sittalk')}});   // motion-seat: into the bergère properly
 later('helene',[...out,[2.6,14.6]],{face:-1.6,d:2.4});
 // Odette has moved to the chair beside the headmaster; they stay at the table
 who.pembroke.clip='sittalk';setTimeout(()=>{const o=who.odette;o.clip='standup';o.idle=0;setTimeout(()=>{o.seated=null;go(o,[behind(3),behind(4),[PLACES[4].x,PLACES[4].y]],n=>{sitAt(n,PLACES[4],'sitdown');setTimeout(()=>n.clip='sittalk',1600)},{pace:.6})},1500)},6000);
 // the waiter and the waitress clearing at the sideboard; the trays go round again
 Object.assign(who.w3,{off:0});Object.assign(who.w4,{off:0});for(const k of ['w1','w2'])who[k].off=0;
 // Vera, up on the landing behind the glass, her helmet on the console beside her. Three songs already
 Object.assign(who.vera,{off:0,x:-3.35,y:7.75,z:UZ,h:0,clip:'idle'});HELMET.off=0;
 Object.assign(who.marina,{x:-.6,y:10.9,z:0,h:.3,clip:'stand'});
 S.time.advanceTo('21:05');camYaw=PI*1.5;lastLook=clock}
// the passage: father and son, in the mirrors first
function passage(){if(said('sat-kingsley-passage')||busy())return;const t=who.tripp,k=who.kingsley;if(t.route||k.route)return;if(!(player.x>2.6&&player.y>4.2&&player.y<7.2&&player.x<7))return;
 talk('sat-kingsley-passage',[k,t],{to:{0:'TRIPP',1:'MR. KINGSLEY',2:'TRIPP',3:'MR. KINGSLEY',4:'TRIPP',6:'TRIPP'},cue(c){if(c==='tripp-collar')T.look(faceShot(t),1.2)},toward:[0,9]}).then(()=>{
  go(t,[[7.6,5.5],[9.2,6.3]],n=>{n.back=-PI/2});if(armchair()){go(k,[[7.8,5.3]],n=>{if(!intoArmchair(n,4))sitAt(n,SEATS[4],'sittalk')},{wait:.8});return}   // motion-seat: on round the low table and down into the bergère, no jump into it
  go(k,[[7.8,5.3],[10.6,4.6]],n=>sitAt(n,SEATS[4],'sittalk'),{wait:.8})})}
const faceShot=(p,d=1.3)=>{const h=p.h,H=headOf(p);return {eye:[H[0]+sin(h)*d,H[1]+cos(h)*d,H[2]+.03],at:[H[0],H[1],H[2]-.07],fov:2*Math.atan(.42/d)}};
// Fitz by the drinks: Mrs. Thayer takes him for staff
function fitzTray(){if(said('sat-fitz-tray')||busy()||!said('sat-kingsley-passage'))return;const f=who.fitz,t=who.thayer;if(f.route||t.route||!near(f,player,2.8))return;
 talk('sat-fitz-tray',[f,t],{to:{0:'FITZ',1:'MRS. THAYER',2:'FITZ'},cue(c){if(c==='fitz-tray'){f.extras=['tray'];f.clip='tray';t.extras=['flute']}},toward:[who.bianca.x,who.bianca.y]})}
// the dance: Bianca takes his glass; left or right; Marina's hem; the landing over Bianca's shoulder; cake
let DANCE=null;
async function dance(){if(said('sat-dance')||busy()||!said('sat-fitz-tray'))return;const b=who.bianca;if(b.route||!near(b,player,1.9))return;
 gather([b]);await converse('sat-dance',{cue(c){if(c==='choose'){}}});
 player.extras=[];b.extras=[];
 const side=await new Promise(res=>{choose=res;showTip('A / \u2190  left \u00b7 right  D / \u2192')});showTip('');S.flag('libra.dance',side);
 // skip-onfoot: from the choice on it is a cutscene: skipped, the dance, the hem and the look up are over and he has the cake
 const cs=CUT('dance');startDance();await converse('sat-dance-'+side,{keep:0});
 // the turn brings them to the edge of the floor, where a young woman in pale silk is standing
 const m=who.marina;Object.assign(m,{x:player.x+sin(player.h+1.9)*.75,y:player.y+cos(player.h+1.9)*.75,z:0,h:player.h+1.9+PI,clip:'stand'});ring.who.push(m);ring.was.set(m,['stand',m.h]);
 await converse('sat-dress',{cue(c){if(c==='hem'){DANCE.hold=1.2;T.look(hemShot(m),1.0)}}});
 await converse('sat-dance-up',{cue(c){if(c==='looks-up'){hold=2;T.look(upShot(),1.8)}if(c==='cake'){hold=0;stopDance();carryPlate(true)}}});
 if(DANCE){stopDance();carryPlate(true)}cs.end();disperse([-2,1.6]);S.mission.objective(null);S.flag('libra.up',0)}
function startDance(){const b=who.bianca;DANCE={c:[player.x,player.y],h:player.h,hold:0};player.actor=null;player.clip='slow';player.idle=0;player.w=[1,0,0];b.clip='slow';b.ghost=1}
function stopDance(){if(!DANCE)return;DANCE=null;player.actor=ELI.actor;player.clip='idle';who.bianca.clip='stand'}
function danceStep(dt){if(!DANCE)return;const b=who.bianca;if(DANCE.hold>0)DANCE.hold-=dt;else{DANCE.h+=.13*dt}player.h=DANCE.h;player.x=DANCE.c[0]+.25*sin(clock*.4);player.y=DANCE.c[1]+.2*cos(clock*.33);player.vx=player.vy=0;together(player,b);b.z=player.z}
const hemShot=m=>({eye:[m.x+sin(m.h)*1.6+.4,m.y+cos(m.h)*1.6,.9],at:[m.x,m.y,.25],fov:.7});
// from the salon side of the dining-room door, the one place on the floor that sees up through the landing's glass to her
const upShot=()=>{const H=headOf(who.vera),e=[3.75,14.5,1.9],d=hypot(H[0]-e[0],H[1]-e[1],H[2]-e[2]);return {eye:e,at:[H[0],H[1],H[2]-.4],fov:2*Math.atan(1.15/d)}};
// 9:20, the landing: Vera, the cake, the photograph, the five below, and she goes
async function landing(){cine=false;S.time.advanceTo('21:20');const v=who.vera;gather([v]);
 // skip-onfoot: the landing is one cutscene; skipped, the cake is hers, the photograph looked at, she has waved and gone out of the front door
 const gone=()=>{v.route=null;v.then=null;v.off=1;v.extras=[];HELMET.off=1;CAKE=2;doorTo=0};const cs=CUT('landing',()=>{if(!v.off)gone()});
 // a moment for him to be standing where he stands before the first picture is chosen (it is framed on where his head is)
 await wait(.5);
 await converse('sat-landing',{cue(c){if(c==='cake-down'){player.extras=[];carryPlate(false);CAKE=1}if(c==='vera-cake'){v.extras=['plate'];CAKE=0}if(c==='vera-nearly')T.look(faceShot(v,1.1),1.3)}});
 await converse('sat-photograph',{cue(c){if(c==='frame'){FRAME_.to=.55}}});
 v.extras=[];CAKE=2;
 const five=['aria','gemma','coralie','grant','alexander'].map(k=>who[k]);for(const n of five){n.route=null;n.back=atan2(-3.3-n.x,8.0-n.y)}
 await converse('sat-wave',{to:{},cue(c,l,sk){
  if(c==='wave'&&!sk){hold=2;T.look({eye:[-2.95,7.55,UZ+1.65],at:[0.4,17.4,1.4],fov:.8},1.4);for(const n of five){n.clip=n===who.alexander?'wave2':'wave';n.idle=0}setTimeout(()=>{for(const n of five)n.clip='idle'},3200)}
  if(c==='helmet'){HELMET.off=1;v.extras=['helmet']}
  // her going down is watched from out over the stairwell: him at the top of the picture, her on the curve below
  if(c==='vera-down'){hold=9;T.look({eye:[-4.7,3.3,4.55],at:[-3.2,5.6,3.4],fov:1.0},1.8);go(v,veraDown(0),null,{pace:.9})}
  if(c==='vera-gone'&&sk){gone();VERA_GO.on=true;return}
  if(c==='vera-gone'){go(v,veraDown(1),n=>{n.off=1;doorTo=0;try{window.Sound13&&Sound13.door('close',{heavy:true})}catch(e){}setTimeout(()=>{VERA_GO.on=true},1200)},{pace:1.2});setTimeout(()=>{doorTo=1.2},2400);T.look({eye:[-4.6,3.4,4.5],at:[-1.2,1.6,1.3],fov:1.0},2.2)}}});
 if(!v.off){await new Promise(r=>{const t=setInterval(()=>{if(v.off){clearInterval(t);r()}},200)})}
 // then him, from over the top of the flight he will go down: the walking camera is turned so that it stands there, looking back up at him
 await wait(.2);player.h=atan2(-4.0-player.x,5.9-player.y);const fromStairs=atan2(player.x-(-4.35),player.y-5.15);T.look({eye:[-4.6,4.75,UZ+1.55],at:[player.x,player.y,UZ+1.2],fov:.9},1.6);await wait(1.7);
 disperse(null,fromStairs);cs.end();S.goal()}
// her way down: the landing to halfway, then the rest of the curve, the hall, the front door
function veraDown(part){const P=[];if(!part){P.push([-3.5,6.9]);for(let i=0;i<=5;i++)P.push(pol(2.85,mix(F1+.02,(F0+F1)/2,i/5),0).slice(0,2))}else{for(let i=1;i<=6;i++)P.push(pol(2.85,mix((F0+F1)/2,F0+.04,i/6),0).slice(0,2));P.push([-.6,1.3],[0,.6],[0,-1.6])}return P}
// 9:45, leaving: Tripp has found Grant; then the hall, nearly ten, Bianca with two keys
let COAT=null,KEYS=[];const coatOn=()=>{who.bianca.coat=COAT??=makeCoat('f','bianca',[.13,.12,.16])};
function pembrokeOut(){const n=who.pembroke;if(n.off||n.route)return;n.clip='standup';n.idle=0;
 setTimeout(()=>{n.seated=null;n.extras=[];n.reach=[];const q=behind(5);go(n,[q,[10.78,10.1],[7.3,10.1],[6.9,11.5],[5.7,11.4],[2.4,9.6],[1.2,8.6],[.9,6.4],[.35,3.0],[0,1.35],[0,-.4],[0,-2.2]],n=>{n.off=1},{pace:1.05});frontDoor(n)},1500)}
function leaving(){cine=false;S.time.advanceTo('21:45');HELMET.off=1;who.vera.off=1;stopDance();if(CAKE===1)CAKE=2;setTimeout(pembrokeOut,7000);
 const g=who.grant,t=who.tripp;Object.assign(g,{x:.9,y:9.35,z:0,h:2.6,route:null,seated:null,clip:'idle',off:0});Object.assign(t,{x:1.6,y:9.0,z:0,h:-1.9,route:null,seated:null,clip:'glass',extras:TUMBLER,off:0});
 for(const k of ['aria','gemma','coralie','alexander'])who[k].route=null;
 SCALE.mode=2}
function grantTripp(){if(said('sat-grant-tripp')||busy())return;const g=who.grant,t=who.tripp;if(!near(g,player,2.6))return;
 talk('sat-grant-tripp',[t,g],{to:{0:'GRANT',1:'TRIPP',2:'GRANT',3:'TRIPP',4:'GRANT',5:'TRIPP',6:'GRANT',7:'TRIPP'},toward:[1.2,3.6]}).then(()=>{S.time.advanceTo('21:55');coatOn();
  const b=who.bianca;go(b,[[1.0,8.6],[1.0,5.0],[1.42,3.42]],n=>{n.back=atan2(player.x-n.x,player.y-n.y)},{wait:0})})}
async function hillOrHarbor(){if(said('sat-hill-or-harbor')||busy()||!said('sat-grant-tripp'))return;const b=who.bianca;if(b.route||!near(b,player,1.9))return;
 // skip-onfoot: from here to the open front door is one cutscene; skipped, the keys are dealt, Bianca has gone out to her car and he is at the doors as they open
 const cs=CUT('keys',()=>{walkNow()});
 await talk('sat-hill-or-harbor',[b],{stay:1,cue(c,l,sk){
  if(sk){if(c==='lifts-keys')SCALE.mode=3;return}
  // (the beats are given time for the hands: the dialogue reads a beat's pause as it waits)
  if(l&&(c==='lifts-keys'||c==='his-key'))l.pause=max(l.pause||0,c==='lifts-keys'?2900:2700);
  // she turns to the scales and takes a key out of each pan, slowly, with both hands; the pans stay level. He comes a step nearer
  if(c==='lifts-keys'){hold=1;b.clip='idle';b.idle=0;b.h=0;b.back=undefined;const sp=[b.x-.62,b.y-.3];walkTo(sp[0],sp[1],()=>{player.h=atan2(b.x-player.x,b.y-player.y)},2.5);
   b.reach=[{side:'R',at:[SCALES[0]+.34,SCALES[1]-.02,1.19],t0:clock,up:1.3,hold:.55,down:1.0},{side:'L',at:[SCALES[0]-.34,SCALES[1]-.02,1.19],t0:clock+.12,up:1.3,hold:.55,down:1.0}];
   S.after(1500,()=>{KEYS.forEach(ungrip);KEYS=[grip(b,KEYG,{size:.95,pinch:1}),grip(b,KEYT,{hand:'L',size:.95,pinch:1})];SCALE.mode=3});
   T.look({eye:[SCALES[0]-.95,SCALES[1]+.5,1.58],at:[SCALES[0]-.02,SCALES[1]-.18,1.18],fov:.66},1.4)}
  // the one with no tag goes from her right hand into his: both hands meet between them; he has it for a moment, then it is in his pocket
  if(c==='his-key'){hold=1;b.clip='talk';b.idle=0;b.h=atan2(player.x-b.x,player.y-b.y);player.h=atan2(b.x-player.x,b.y-player.y);
   const m=[(b.x+player.x)/2,(b.y+player.y)/2],meet=()=>[(b.x+player.x)/2,(b.y+player.y)/2,1.02];
   b.reach=[{side:'R',at:meet,t0:clock,up:.9,hold:1.0,down:.9}];player.reach=[{side:'R',at:()=>{const q=meet();return [q[0],q[1],q[2]-.03]},t0:clock+.35,up:.7,hold:1.2,down:.9}];
   S.after(1250,()=>{if(KEYS[0])ungrip(KEYS[0]);KEYS[0]=null;if(MYKEY)ungrip(MYKEY);MYKEY=grip(player,KEYG,{size:.95,pinch:1});S.after(4200,()=>{if(MYKEY)ungrip(MYKEY);MYKEY=null})});
   // side-on, from whichever side is open: first close on the hands between them (the key going across), then back for both faces as he pockets it
   const sx=-(player.y-b.y),sy=player.x-b.x,l=hypot(sx,sy)||1,pick=(d,z)=>[1,-1].map(g=>{const e=[m[0]+g*sx/l*d,m[1]+g*sy/l*d,z];let c=inC(...e)?0:9;for(const n of chars)if(n!==b&&n!==player&&!n.off&&hypot(n.x-e[0],n.y-e[1])<.9)c+=3;for(let t=.15;t<.9;t+=.15)if(!inC(e[0]+(m[0]-e[0])*t,e[1]+(m[1]-e[1])*t,1.3))c+=2;return [c,e]}).sort((a,b)=>a[0]-b[0])[0][1];
   T.look({eye:pick(.62,1.14),at:[m[0],m[1],1.0],fov:.5},1.0);S.after(2700,()=>T.look({eye:pick(1.5,1.36),at:[m[0],m[1],1.22],fov:.72},1.3));setTimeout(()=>{b.clip='idle'},2400)}}});
 await wait(.8);KEYS.forEach(k=>k&&ungrip(k));KEYS=[];cine=true;
 // Bianca goes ahead, out of the front door to her car; the doors open for her and close behind her
 T.look({eye:[-.75,4.55,1.75],at:[.2,.7,1.25],fov:.85},1.8);b.clip='idle';
 if(!skipping()){frontDoor(b);await cs.guard(new Promise(r=>go(b,[[.55,2.3],[0,1.35],[0,-.4],[0,-2.2]],n=>{n.off=1;r()},{pace:1.15})))}
 if(!b.off){Object.assign(b,{route:null,then:null,off:1});doorTo=0;for(const d of DOORS)d.a=0}
 // (the doors swing in as she reaches them, and shut once she is through: see frontDoor)
 await wait(.6);
 // then he goes to the doors himself, and they start to open: the next page (routes/libra, libra-steps) is outside, the same doors opening and him coming out
 T.look({eye:[.5,4.3,1.82],at:[0,.2,1.4],fov:.78},2.2);await new Promise(r=>walkTo(0,1.85,r,6));player.h=PI;player.vx=player.vy=0;await wait(.35);
 doorTo=1.2;try{window.Sound13&&Sound13.door('open',{heavy:true})}catch(e){}await wait(.9);
 cs.end();Object.assign(S.join,{focus:[.5,.42],push:1.12,secs:3});S.goal()}
// the front doors for whoever is going out: open as they come to them, shut once they are through
function frontDoor(n){const t=setInterval(()=>{if(n.off||n.y<-1.4){clearInterval(t);doorTo=0;try{window.Sound13&&Sound13.door('close',{heavy:true})}catch(e){}return}if(n.y<2.2&&doorTo<1)doorTo=1.45},100)}
// ---------- each frame ----------
function story(dt){things(dt);danceStep(dt);
 // Eli: the actor walks him (and sits him at the table); in the dance he is posed from his own set
 eliStep(dt);T.step(dt);tableStep(dt);
 if(!S||!S.mission||!S.mission.here)return;
 const st=S.mission.step();if(st&&st.id!==step)enter(st.id);
 if(choose){const k=keys.KeyA||keys.ArrowLeft?'left':keys.KeyD||keys.ArrowRight?'right':null;if(k){const f=choose;choose=null;f(k)}}
 // motion-npc-clubs: everyone in the talk looks at the speaker (the speaker at whom they speak to) with the head and a little of the chest (c.heed, ../people/npcstep.js);
 // the body turns only past that, at a capped rate and stepping; seated people and dancers turn only their heads
 if(ring&&ring.say&&!sim){const face=(c,q,k)=>{if(c===player||!q||q===c)return;c.heed=q;if(!c.path&&!c.route&&!c.seated&&c.clip!=='slow')NPC.face(c,q,dt,{dead:k>5?.25:.45})};for(const c of ring.who)face(c,c===ring.say?ring.hear:ring.say,c===ring.say?6:3.5);
  if(!player.sitting&&!DANCE&&!player.route){const q=ring.say===player?ring.hear:ring.say;if(q&&q!==player)STEER.face(player,atan2(q.x-player.x,q.y-player.y),dt,5)}}   // motion-player: Eli turns at his standing rate, stepping
 if(busy()){showTip(choose?tip:'');return}
 if(step==='libra'){
  if(!said('sat-lyle')&&near(who.lyle,player,2.4))talk('sat-lyle',[who.lyle],{cue(c,l,sk){if(c==='scales'&&sk){SCALE.mode=1;SCALE.k=0;SCALE.to=1;return}if(c==='scales'){l.pause=max(l.pause||0,3400);hold=1;T.look(PANS,1.3);putKeyIn()}},toward:[3,6.4]}).then(()=>{S.after(500,parking)});
  else if(said('sat-are-you-parking')&&!said('sat-bianca')&&near(who.bianca,player,2.2))talk('sat-bianca',[who.bianca],{toward:[6.6,12.2]}).then(()=>{player.extras=[];toTable(false);setTimeout(()=>go(who.bianca,toDining(SEATING.bianca,[who.bianca.x,who.bianca.y]),null,{face:PLACES[SEATING.bianca].h}),900)});
  else if(said('sat-bianca')&&zoneOf(player.x,player.y,player.z)===DINE&&player.x>7.0){S.goal();return}}
 if(step==='libra-after'){passage();fitzTray();dance();
  if(said('sat-dance-up')&&player.z>UZ-.3&&near(who.vera,player,2.0)){S.flag('libra.up',1);S.goal();return}}
 if(step==='libra-leaving'){grantTripp();hillOrHarbor()}
 overhear();const g=nearGuest();showTip(g?'E \u00b7 talk to '+g.name:'')}
async function parking(){if(said('sat-are-you-parking'))return;const t=who.tripp,b=who.brooks,f=who.fitz;
 await talk('sat-are-you-parking',[t,b,f],{to:{0:'TRIPP'},cue(c){if(c==='brooks-laugh'){b.clip='talk';setTimeout(()=>b.clip='idle',900);T.look(faceShot(b,1.4),1.0)}},toward:[0,9]});
 // Bianca is by the dining room steps; Bianca's ginger ales: one for her, one for him. Fitz goes to find Aria at the drinks; Lyle and Mrs. Beaumont count the guests at the dining room door
 who.bianca.extras=['tumbler'];go(f,[[1.5,7.6],[0,9.0],[-2.0,9.4]],n=>{n.back=-1.2},{wait:1.2});Object.assign(who.aria,{x:-2.6,y:9.85,h:2.2});
 go(who.lyle,[[2.6,6.2],[3.2,8.2],[5.0,11.0],[5.9,12.5]],n=>{n.back=-PI/2},{wait:4});go(who.helene,[[5.6,13.4]],n=>{n.back=PI*.8},{wait:6})}
// the cake plate: held up in front of him in his right hand, not swinging at his side
let PLATE_ARM=null;
function carryPlate(on){player.extras=on?['plate']:[];if(PLATE_ARM){try{ELI.actor.stop(PLATE_ARM)}catch(e){}PLATE_ARM=null}if(on)try{PLATE_ARM=ELI.actor.play(PLATE_CLIP,{part:'right',in:.35,out:.3,rate:.0001})}catch(e){}}
var PLATE_CLIP='phone';
// when he is given a glass, he has it in his right hand
function eliStep(dt){const p=player;
 if(p.slide){const s_=p.slide;s_.k=min(1,s_.k+dt/.7);const u=s_.k*s_.k*(3-2*s_.k);p.x=mix(s_.x0,s_.x1,u);p.y=mix(s_.y0,s_.y1,u);p.vx=p.vy=0;if(s_.k>=1){p.slide=null;if(s_.up)p.sitting=false}}
 if(p.sitting){const A=ELI.actor;p.z=floorZ(p.x,p.y);A.update(dt,p.x,p.y,p.z,p.h);p.mouth=[0,0,0];return}
 ELI.step(dt,p)}
// ---------- boot ----------
function startStory(){if(!S)return;S.boot({manual:true,fadeIn:false});S.ui.fade(false,1);$('goal').textContent='';$('keys').textContent='';
 if(!S.mission.here){S.phone.enabled=false;return}
 $('title').style.display='none';state='play';clock=0;
 S.input.on('advance',talkToGuest);
 const st=S.mission.step();$('place').lastChild.textContent='Saturday \u00b7 '+S.time.label();if(st)enter(st.id,true);
 // the clock in the corner follows the story
 S.on&&S.on('time',()=>{$('place').lastChild.textContent='Saturday \u00b7 '+S.time.label()})}
