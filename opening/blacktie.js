// ---------- Saturday, 6:30 to 7:20 PM · Black Tie (writing/saturday/SCRIPT.md, "6:30 PM · Black Tie"): the invitation, the empty hanger, Carrow House, the tie ----------
// The steps bt-card, bt-hanger, bt-carrow and bt-dressed (systems/saturday.js), all on this page and one walk: Mrs. Caldwell at North Hall's front doors, Room 207, across the
// quad to Carrow House and back. Carrow House has no rooms of its own: its front door (carrow/patch.py, in the south range at x 11) opens on North Hall's own lobby, stairs and
// corridor, with other people in them. While he is out in the quad with both doors shut, North Hall's front doors are turned round to Carrow's (the doorway's quad side moves),
// and the hall is dressed for the house he is going into. Ashby at the foot of the stairs, Tripp and Brooks in the common room and Fitz at his door are ../stealth/stealth.js:
// a meter of how much they have seen, crouching (C) to be smaller. Nobody chases: Ashby talks, Brooks counts to ten, Tripp walks him back to the stairs.
// Flags: bt.tux (he has it), bt.ashby ('talked' | 'sneaked'), bt.brooks, bt.tripp (caught by), dlg.<id>.
const BlackTie=(()=>{
 const K=Afternoon.kit,{far2,ease,said}=K,mix=(a,b,k)=>a+(b-a)*k,wait=ms=>new Promise(r=>$S.after(ms,r)),flag=(k,v)=>v===undefined?$S.flag(k):($S.flag(k,v),$S.save());
 const on=()=>!!director.bt,DL=()=>window.Sign13Data.dialogue;
 let R=null,H=null,Y=null,leaf_=null,mode='north';
 const pose=(k,clip)=>{if(k&&k.clip!==clip)Object.assign(k,{clip0:k.clip,idle0:k.idle,clip,idle:0,mixT:0})};
 const look=(S,n,as)=>({...S.castLook(n),as:as||n.replace(/_(night|tux|shirt)$/,''),gone:0});

 // ---------- people who walk somewhere, and a camera that travels (as in saturday.js) ----------
 const walks=[];
 function go(k,pts,h,v=1.2){return new Promise(done=>{const i=walks.findIndex(w=>w.k===k);if(i>=0)walks.splice(i,1);if(/^sit/.test(k.clip))pose(k,'idle');walks.push({k,pts:pts.slice(),h,v,done,s:k.v||0,t:0})})}
 function stepWalks(dt){for(const w of [...walks]){const k=w.k,q=w.pts[0],dx=q[0]-k.x,dy=q[1]-k.y,d=Math.hypot(dx,dy),end=w.pts.length<2,t=wrap(Math.atan2(dx,dy)-k.h);if(k.clip==='talk')pose(k,'idle');
   k.h+=Math.max(-4*dt,Math.min(4*dt,t));w.s+=((end?Math.min(w.v,d*2.4+.12):w.v)*Math.max(.05,Math.cos(t))-w.s)*ease(6,dt);k.v=w.s;const m=Math.min(d,Math.max(0,w.s)*dt);w.t+=dt;k.x+=Math.sin(k.h)*m;k.y+=Math.cos(k.h)*m;
   if(d<(end?.09:.38)||w.t>20){w.t=0;w.pts.shift();if(!w.pts.length){k.v=0;if(w.h!==undefined)k.home=w.h;walks.splice(walks.indexOf(w),1);w.done()}}}}
 const walking=k=>walks.some(w=>w.k===k);
 let shot=null;
 const cam=(v,dur=1.6)=>{const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:v,t:0,dur}},camBack=(dur=1.2)=>{shot={s:active.scene,a:active.scene.free,b:null,t:0,dur}};
 function stepCam(dt){if(!shot)return;const c=shot,s=c.s,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);if(!c.a||s!==active.scene){shot=null;return}c.t+=dt;const k=smooth(0,1,c.t/c.dur);let b=typeof c.b==='function'?c.b():c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
  s.free={eye:m(c.a.eye,b.eye,k),at:m(c.a.at,b.at,k),fov:mix(c.a.fov,b.fov||.95,k)};if(c.t>=c.dur&&typeof c.b!=='function'){shot=null;if(!c.b)s.free=null}}
 // a box in any direction (c its middle, X Y Z its half sides), for the tux on the floor
 function slab(V,c,X,Y_,Z,k){for(const [A,B,N] of [[X,Y_,Z],[Y_,Z,X],[Z,X,Y_]])for(const g of [-1,1]){const l=Math.hypot(...N),n=N.map(v=>v*g/l),P=(a,b)=>c.map((v,i)=>v+N[i]*g+A[i]*a*g+B[i]*b);
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V.push(...P(a,b),...n,(a+1)/2,(b+1)/2,k)}return V}
 const hide=(env,l)=>{const i=env.leaves.indexOf(l);if(i>=0)env.leaves.splice(i,1)},show=(env,l)=>{if(!env.leaves.includes(l))env.leaves.push(l)};

 // ---------- the invitation, held up to the screen while Mrs. Caldwell waits ----------
 const card=document.createElement('div');card.id='bt-card';document.body.append(card);
 card.innerHTML=`<style>#bt-card{position:fixed;inset:0;z-index:40;display:block!important;pointer-events:none;opacity:0;transition:opacity .5s;font-family:Georgia,"Times New Roman",serif}
#bt-card>div{position:absolute;left:50%;top:15%;width:24em;margin-left:-12em;padding:2.1em 2em 2.4em;box-sizing:border-box;background:linear-gradient(160deg,#fbf7ec,#efe6d0);color:#26211b;text-align:center;
 border:.32em solid #f6f0e2;outline:2px solid #b58a3c;outline-offset:-.75em;box-shadow:0 .6em 1.8em rgba(0,0,0,.65);transform:rotate(-1.4deg);font-size:min(1.45vw,2.5vh);line-height:1.5}
#bt-card em{display:block;font-style:normal;letter-spacing:.24em;font-size:.78em;color:#7d6431}#bt-card strong{display:block;font-weight:normal;font-size:1.55em;margin:.5em 0 .7em;letter-spacing:.03em}
#bt-card u{display:block;text-decoration:none;font:italic 1.6em "Snell Roundhand","Bradley Hand","Segoe Script",cursive;color:#2e3a63;margin-top:.9em;transform:rotate(-4deg)}</style>
<div><em>MR. AND MRS. PHILIPPE BEAUMONT</em><strong>request the pleasure of your company at dinner</strong>Saturday, the fourteenth of October<br>at eight o'clock<br><br><em>BLACK TIE</em><u>Bianca</u></div>`;
 const showCard=v=>{card.style.opacity=v?1:0};

 // ================= the quad: Mrs. Caldwell at North Hall's front doors =================
 let mrsC=null;
 function yardPeople(){if(mrsC||!Y)return;mrsC=Object.assign(Y.makeChar(-21.05,.98,PI/2+.35,look(Y,'caldwell')),{home:PI/2+.35,clip:'idle',still:1,led:1});Y.chars.push(mrsC);if(said('sat-card')||stp()!=='bt-card')mrsC.gone=1}
 async function cardTalk(){busy=true;K.hush();const p=Y.player;go(p,[[-19.25,-.85]],-PI/2+.55,1.2);cam({eye:[-16.9,-1.55,1.72],at:[-20.5,.45,1.38],fov:.74},1.6);await wait(900);
  await K.talk('sat-card',{'MRS. CALDWELL':mrsC},{cue:{card(){showCard(1);$S.after(5200,()=>showCard(0))}}});showCard(0);
  camBack(1.3);busy=false;
  // she goes back in by the cloister door on the north side, as far from his way as she can
  go(mrsC,[[-19.4,1.0],[-17.5,1.6],[-9.5,1.6],[-5.3,2.2],[-5.3,18.6],[-6.6,19.6]],0,1.15).then(()=>{mrsC.gone=1;doorSound('close',{gain:.25})})}

 // ================= Room 207: Darius, Charlie, Julian, and a hanger =================
 const RV={all:{eye:[5.75,1.05,1.72],at:[3.55,4.35,1.15],fov:1.0},closet:{eye:[3.75,2.55,1.62],at:[2.6,5.1,1.25],fov:.85},tie:{eye:[5.65,3.5,1.6],at:[4.0,3.58,1.42],fov:.72},boys:{eye:[3.3,3.2,1.5],at:[5.4,1.3,1.0],fov:.95}};
 let B=null;
 function friends(){if(B||!R)return;const L=[R.npcs,R.chars],put=(n,as,x,y,h,clip)=>{const k=Object.assign(R.makeChar(x,y,h,look(R,n,as)),{home:h,clip,still:1,led:1});for(const l of L)l.push(k);return k};
  B={CHARLIE:R.npcs[0],DARIUS:put('darius','darius',2.72,3.9,1.45,'idle'),JULIAN:put('julian_night','julian',4.62,1.2,-.85,'idle')};
  Object.assign(B.CHARLIE,{x:5.34,y:1.5,h:-PI/2,home:-PI/2,clip:'sit',led:1,halfRed:1});charlieDay()}   // exactly half red, a straight line down the middle of his face (SCRIPT.md, sat-hanger): crowd.glsl.js
 // Charlie changed into his day clothes at the Solarium (../routes/cancer) and is still in them: people.js dresses the room's Charlie in last night's when Eli's clothes
 // change (dress()), so he is put back in these whenever that has happened
 let CDAY=null;function charlieDay(){if(!B||!R)return;if(!CDAY){const {outfit,face,hairdo,tall}=R.castLook('charlie');CDAY={outfit,face,hairdo,tall}}if(B.CHARLIE.outfit!==CDAY.outfit)Object.assign(B.CHARLIE,CDAY)}
 const roomTalk=(id,cue={})=>{const quiet=()=>{for(const k in B)pose(B[k],/^sit/.test(B[k].clip)?'sit':'idle')};return $S.dialogue.play(id,{onLine(who,l){if(l&&l.cue&&cue[l.cue]){cue[l.cue]();return}quiet();const n=B[who];if(n)pose(n,/^sit/.test(n.clip)?'sittalk':'talk')}}).then(()=>{quiet();$S.save()})};
 async function hanger(){busy=true;$S.mission.objective(null);const p=R.player;go(p,[[3.95,4.05]],-1.69,1.1);cam(RV.all,1.8);await wait(1300);
  await roomTalk('sat-hanger',{closet(){cam(RV.closet,1.4);doorSound('open',{gain:.25})},note(){},quiet(){cam(RV.boys,2.2)}});
  camBack(1.5);busy=false}
 function room(dt,p){let t=null;if(!B||busy)return null;
  const near=(k,r)=>!k.gone&&far2(p,k.x,k.y)<r;
  if(stp()==='bt-hanger'&&said('sat-hanger')){
   // whichever of the two he is nearer
   const dc=far2(p,B.CHARLIE.x,B.CHARLIE.y),dj=said('sat-julian-calls')?9:far2(p,B.JULIAN.x,B.JULIAN.y);
   if(dj<1.5&&dj<=dc)t=['Talk to Julian',()=>K.talk('sat-julian-calls',{JULIAN:B.JULIAN})];
   else if(dc<1.6)t=['Talk to Charlie',()=>said('sat-charlie-face')?K.again('sat-charlie-face',{CHARLIE:B.CHARLIE}):K.talk('sat-charlie-face',{CHARLIE:B.CHARLIE})];
   // on his way out Julian has his idea anyway
   else if(!said('sat-julian-calls')&&far2(p,4.1,5.5)<1.25&&!K.talking){K.talk('sat-julian-calls',{JULIAN:B.JULIAN});return null}}
  if(!K.talking&&D.r7&&!D.r7.to&&far2(p,4.1,5.5)<1.5&&!scenes.hall.open.length&&(stp()!=='bt-hanger'||said('sat-julian-calls'))&&stp()!=='bt-dressed'){D.r7.d.shut=false;D.r7.swing(1);doorSound('open',{gain:.45})}
  return t}
 // back with the tux: Fitz's texts, a minute out of sight by the wardrobe, then Darius does the tie
 async function dressed(){busy=true;$S.mission.objective(null);const p=R.player;await wait(600);go(p,[[4.2,4.3]],PI,1);cam(RV.all,1.8);
  await wait(700);await $S.phone.receiveScript('fitz-tux');await wait(1200);
  // he changes by the wardrobe while the picture is on the other two
  cam(RV.boys,1.6);await go(p,[[3.55,4.75]],-PI/2,1);await wait(1500);director.tux=true;$S.save();await wait(900);
  await go(p,[[4.05,3.2]],0,.9);Object.assign(B.DARIUS,{x:4.05,y:3.92,h:PI,home:PI});cam(RV.tie,1.8);await wait(1500);
  K.clock(19,15);await roomTalk('sat-dressed',{scarf(){}});
  camBack(1.6);busy=false;$S.mission.objective('Dinner at the Beaumonts\u2019 \u00b7 eight o\u2019clock');K.clock(19,20);await wait(2600);$S.goal()}

 // ================= North Hall or Carrow House: who is in the hall =================
 // North Hall at half past six: a couple of boys about. Carrow House: Ashby at the foot of the stairs, Tripp and Brooks in the common room, Fitz at his door
 const G_ASH=[-7.55,-3.35,PI],G_TIE={BROOKS:[4.65,25.0,-PI/2],TRIPP:[4.05,25.0,PI/2]},G_AFTER={BROOKS:[6.2,25.0,PI/2],TRIPP:[3.35,21.55,.75]},G_FITZ=[-.85,32.5,-PI/2],G_WIN=[0,38.55,0],TUX=[-.7,31.55];
 let C=null,tux=null,sim=null,out=null,ash={up:false,t:3,writing:false},room_={ph:'wait',t:0,i:0,brooksT:5,brooksUp:0},fitz={ph:'mirror',t:0},caught=null,grace=0,busy=false;
 const hc=(n,as,[x,y,h],clip,o)=>Object.assign(H.makeChar(x,y,h,look(H,n,as)),{z:0,home:h,clip,still:1,guard:1,led:1},o);
 function northHall(){const cl=H.castLook,st=(n,at,clip,o)=>({...H.makeChar(at.x,at.y,at.h,cl(n)),z:at.z||0,still:1,clip,...o});
  H.cast([st('ansel',H.props.seat(H.sofaB,.14,2),'sit'),st('toby',{x:-H.DW-.05,y:11,z:.002,h:PI/2},'sit'),st('s04',{x:-.98,y:18.6,h:1.2},'talk'),st('henry',{x:-.35,y:19.1,h:-2.0},'idle')]);
  H.SPOTS.length=0;H.SPOTS.push({x:H.DW-.3,y:32.5,r:1.3,arc:4,label:'Open your door \u00b7 207',on:()=>H.ENV.open207(),off:()=>H.ENV.is207()});if(tux)hide(scenes.hall,tux)}
 function carrowHall(){C={ASHBY:hc('ashby','ashby',G_ASH,'idle',{z:H.FL}),BROOKS:hc('brooks_tux','brooks',G_TIE.BROOKS,'idle'),TRIPP:hc('tripp_shirt','tripp',G_TIE.TRIPP,'idle'),FITZ:hc(flag('bt.tux')?'fitz_shirt':'fitz_tux','fitz',flag('bt.tux')?G_WIN:G_FITZ,'idle')};
  if(said('sat-carrow-tie'))for(const k of ['BROOKS','TRIPP'])Object.assign(C[k],{x:G_AFTER[k][0],y:G_AFTER[k][1],h:G_AFTER[k][2],home:G_AFTER[k][2]});
  H.cast(Object.values(C));H.SPOTS.length=0;ash={up:false,t:3,writing:flag('bt.ashby')==='talked'};room_={ph:said('sat-carrow-tie')?'after':'wait',t:0,i:0,brooksT:5,brooksUp:0};fitz={ph:flag('bt.tux')?'window':said('sat-carrow-dad')?'gone':'mirror',t:0};
  if(tux){if(said('sat-carrow-dad')&&!flag('bt.tux'))show(scenes.hall,tux);else hide(scenes.hall,tux)}makeSim()}
 // the stealth: a world of the second floor (the hall's own, night.js) and the ground floor's corridor; four people who see, none who walk after him
 function makeSim(){const w=H.world([]);w.areas=H.AREAS.slice();w.sight.push([H.CX0,H.YE,H.CX1,-2.3]);w.lights.push({rect:[H.CX0,H.YE,H.CX1,-2.3],level:.75});
  const still={walkSpeed:0,investigateSpeed:0,chaseSpeed:0,turn:0,hearing:0,keen:1,tNear:.45,tFar:1.7,drainDelay:.3};
  const g=(id,name,c,o)=>({who:'prefect',id,name,x:c.x,y:c.y,h:c.h,...still,...o});
  sim=Stealth.init({...w,guards:[g('ashby','Ashby',C.ASHBY,{range:7.5,half:40*DEG_,tFar:3.2}),g('brooks','Brooks',C.BROOKS,{range:11,half:40*DEG_}),g('tripp','Tripp',C.TRIPP,{range:11,half:45*DEG_}),g('fitz','Fitz',C.FITZ,{range:0,half:.1})],options:{shoutRadius:0},player:{crouchHeight:.62}});
  out=null;grace=1.5}
 const DEG_=PI/180;
 // how far each of them can see at this moment
 function eyes(dt){const G=id=>sim.guard(id);if(!sim)return;
  // nobody who is not looking sees him, even close: Ashby writing it down or past caring, Brooks counting, Fitz at all
  const a=G('ashby'),off=ash.writing||!!flag('bt.tux')||flag('bt.ashby')==='talked';a.range=off?0:ash.up?7.5:1.6;a.half=(ash.up?40:22)*DEG_;a.closeRange=off?0:1.3;a.touchRange=off?0:.5;
  const f=G('fitz');f.closeRange=f.touchRange=0;
  const b=G('brooks'),t=G('tripp');
  if(room_.ph==='tie'||room_.ph==='wait'){b.range=room_.chin?1.0:11;t.range=1.2}
  else{b.range=flag('bt.brooks')?0:room_.brooksUp?11:1.2;t.range=room_.trippUp?11:1.2}
  b.closeRange=flag('bt.brooks')?0:1.3;b.touchRange=flag('bt.brooks')?0:.5;
  if(walking(C.TRIPP)&&room_.ph==='escort')t.range=0;
  for(const k of ['ASHBY','BROOKS','TRIPP','FITZ']){const q=G(k.toLowerCase()),c=C[k];q.x=c.x;q.y=c.y;q.h=c.h;q.lookBase=c.h}}

 // ---------- the foot of the stairs: Ashby ----------
 // He writes, head down, and every few seconds looks up at the door for a moment. Seen by him, or walking up to him, there is the talk: he turns his back on the stairs to write down
 // what Eli says Tripp said, and Eli goes up behind him. Unseen past him to the stairs, he never knew.
 function ashby(dt,p){if(ash.writing)return null;ash.t-=dt;if(ash.t<=0){ash.up=!ash.up;ash.t=ash.up?1.9:4.2+((room_.i++*0.618)%1)*2.4;pose(C.ASHBY,ash.up?'idle':'stand')}
  if(p.z<H.FL+.4&&!flag('bt.ashby')&&far2(p,C.ASHBY.x,C.ASHBY.y)<2.3&&p.y<C.ASHBY.y)return ['Talk to Ashby',()=>ashbyTalk()];
  if(!flag('bt.ashby')&&p.z>H.FL+.9){flag('bt.ashby','sneaked')}
  return null}
 async function ashbyTalk(){if(busy)return;busy=true;caught=null;K.hush();const p=H.player,A=C.ASHBY;p.crouch=false;const g=hold();
  // seen, he walks up to the desk: Ashby has looked up and waits for him
  const a=Math.atan2(p.x-A.x,p.y-A.y);A.home=a;if(far2(p,A.x,A.y)>1.6)await go(g,[[A.x+Math.sin(a)*1.3,A.y+Math.cos(a)*1.3]],a+PI,1.25);A.h=A.home=Math.atan2(p.x-A.x,p.y-A.y);
  await K.talk('sat-ashby-door',{ASHBY:C.ASHBY},{cue:{'eli-lies'(){},'ashby-writes'(){ash.writing=true;go(C.ASHBY,[[C.ASHBY.x-.05,C.ASHBY.y-.35]],PI,.6).then(()=>pose(C.ASHBY,'stand'))}}});
  flag('bt.ashby','talked');ash.writing=true;free();busy=false;makeSim()}

 // ---------- the common room: Tripp ties Brooks's bow tie, then the two of them wait to go ----------
 const TIE_GAP={TRIPP:1300,BROOKS:1500};
 async function tieScene(){room_.ph='tie';room_.chin=1;const L=DL()['sat-carrow-tie'];for(const l of L){if(caught||room_.ph!=='tie'){await until(()=>!caught);if(room_.ph!=='tie')return}
   if(l.cue==='tie-done'){go(C.TRIPP,[[3.55,25.0]],PI/2,.6);room_.chin=0;await wait(l.pause||1400);continue}
   room_.chin=l.who==='BROOKS'||/There/.test(l.text)?0:1;pose(C[l.who],'talk');K.say(l.who,l.text);await wait(900+l.text.length*62+TIE_GAP[l.who]);pose(C[l.who],'idle');room_.chin=l.who==='BROOKS'?1:room_.chin}
  $S.flag('dlg.sat-carrow-tie',1);$S.save();afterTie()}
 const until=f=>new Promise(r=>{const k=()=>f()?r():$S.after(200,k);k()});
 function afterTie(){room_.ph='after';room_.brooksT=4;go(C.TRIPP,[[3.4,24.2],[3.35,21.9],G_AFTER.TRIPP.slice(0,2)],G_AFTER.TRIPP[2],1.0).then(()=>pose(C.TRIPP,'idle'));$S.after(900,()=>go(C.BROOKS,[[5.6,25.0],G_AFTER.BROOKS.slice(0,2)],G_AFTER.BROOKS[2],.9))}
 function commonRoom(dt,p){
  if(room_.ph==='wait'&&p.z>-.3&&p.y>9&&!said('sat-carrow-tie'))tieScene();
  if(room_.ph==='after'&&!walking(C.BROOKS)){
   // Brooks at the mirror over the fireplace; every few seconds he turns round to the room and the hall, as if somebody had come in
   room_.brooksT-=dt;if(room_.brooksT<=0){room_.brooksUp=!room_.brooksUp;room_.brooksT=room_.brooksUp?2.6:5.2+((room_.i++*0.618)%1)*2.6}
   if(!(flag('bt.brooks')&&room_.count>0)){const want=room_.brooksUp?-PI/2:PI/2;C.BROOKS.home=want;C.BROOKS.h+=wrap(want-C.BROOKS.h)*ease(5,dt)}}
  // Tripp talks to Brooks's back from the end of the room, and now and then looks round at the corridor
  if(room_.ph==='after'&&!walking(C.TRIPP)){room_.trippT=(room_.trippT??6)-dt;if(room_.trippT<=0){room_.trippUp=!room_.trippUp;room_.trippT=room_.trippUp?2.2:7.4+((room_.i++*0.618)%1)*2.8}
   const want=room_.trippUp?-1.0:G_AFTER.TRIPP[2];C.TRIPP.home=want;C.TRIPP.h+=wrap(want-C.TRIPP.h)*ease(5,dt)}
  if(room_.count>0){room_.count-=dt;if(room_.count<=0){room_.count=0;C.BROOKS.home=PI/2}}}

 // ---------- Fitz at his door, then the telephone ----------
 function fitzStep(dt,p){let t=null;
  if(fitz.ph==='mirror'){fitz.t-=dt;if(p.z>-.3&&p.y>22&&fitz.t<=0&&!K.barking){fitz.t=11;const L=DL()['sat-carrow-mirror'],l=L[(fitz.i=(fitz.i||0)+1)%L.length];pose(C.FITZ,'talk');K.say(l.who,l.text);$S.after(2200,()=>pose(C.FITZ,'idle'));$S.flag('dlg.sat-carrow-mirror',1)}
   if(p.z>-.3&&p.y>28.6&&far2(p,C.FITZ.x,C.FITZ.y)<5.2)t=['Text Julian \u00b7 you\u2019re outside Fitz\u2019s door',()=>dadCall()]}
  if(tux&&fitz.ph==='gone'&&!flag('bt.tux')&&far2(p,TUX[0],TUX[1])<1.35&&p.z>-.3)t=['Take your tux \u00b7 jacket and pants',()=>takeTux()];
  return t}
 async function dadCall(){if(busy)return;busy=true;hold();K.hush();const p=H.player;await $S.phone.receiveScript('julian-outside');await wait(1400);
  cam({eye:[p.x*.4+.55,Math.min(p.y,30.2),1.72],at:[-.95,32.6,1.32],fov:.82},1.6);await wait(900);
  const sw=n=>{const l=look(H,n,'fitz');const {outfit,face,hairdo,tall,sweater,trousers,shoe,hair,skin}=l;Object.assign(C.FITZ,{outfit,face,hairdo,tall,sweater,trousers,shoe,hair,skin})};
  await $S.dialogue.play('sat-carrow-dad',{onLine(who,l){pose(C.FITZ,who==='FITZ'?'talk':'idle');
   // the jacket comes off (a shirt and his black trousers), then the trousers: he goes off down the hall in his shirt and socks, the tux left in a heap at his door
   if(l&&l.cue==='fitz-jacket'){const s=look(H,'fitz_shirt','fitz'),q=look(H,'tripp_shirt');Object.assign(C.FITZ,{outfit:s.outfit,face:s.face,hairdo:s.hairdo,sweater:s.sweater,trousers:q.trousers,shoe:q.shoe})}
   if(l&&l.cue==='fitz-goes'){sw('fitz_shirt');show(scenes.hall,tux);const s=sound();s&&s.rustle&&s.rustle(.5);fitz.ph='gone';go(C.FITZ,[[-.3,35.2],G_WIN.slice(0,2)],G_WIN[2],1.15).then(()=>pose(C.FITZ,'idle'))}}});
  fitz.ph='gone';K.clock(18,55);camBack(1.3);free();busy=false}
 function takeTux(){hide(scenes.hall,tux);flag('bt.tux',1);const s=sound();s&&s.rustle&&s.rustle(.6);K.clock(18,58);fitz.ph='window'}

 // ---------- he stands, or is walked, while something happens: a stand-in walks and MODE.update puts him where it is (the hall's own hold would stop his legs) ----------
 let ghost=null;
 const hold=()=>{const p=H.player;p.crouch=false;ghost={x:p.x,y:p.y,h:p.h,v:0,clip:'idle'};return ghost},free=()=>{ghost=null};

 // ---------- caught upstairs ----------
 async function caughtBy(id){if(busy)return;if(id==='ashby'){await ashbyTalk();return}busy=true;caught=id;const p=H.player;K.hush();const g=hold();
  const k=C[id.toUpperCase()],o=id==='tripp'?C.TRIPP:C.BROOKS;walks.splice(0,walks.length,...walks.filter(w=>w.k!==o));
  // he comes out into the hall to Eli
  // caught in the middle of the tie: it is done all the same, and the two of them go on to the mirror and the window seat
  if(room_.ph==='tie'||room_.ph==='wait'){$S.flag('dlg.sat-carrow-tie',1);room_.ph='after';room_.chin=0;const b=C.BROOKS;if(id==='tripp')go(b,[[5.6,25.0],G_AFTER.BROOKS.slice(0,2)],G_AFTER.BROOKS[2],.9)}
  const a=Math.atan2(p.x-o.x,p.y-o.y),d=far2(p,o.x,o.y);if(d>1.3)await go(o,[[p.x-Math.sin(a)*1.05,p.y-Math.cos(a)*1.05]],undefined,1.5);
  if(id==='brooks'){await K.talk('sat-carrow-brooks',{BROOKS:k});flag('bt.brooks',1);
   // he counts to ten with his back turned, at the mirror again
   room_.count=10;go(k,[G_AFTER.BROOKS.slice(0,2)],PI/2,1.1);room_.brooksUp=0}
  else{await K.talk('sat-carrow-tripp',{TRIPP:k});flag('bt.tripp',1);
   // back to the stairs: Tripp walks him there, an arm round his shoulders, and goes back to the window seat
   room_.ph='escort';cam(()=>({eye:[g.x+.9,g.y-2.9,1.85],at:[g.x+.2,g.y+.6,1.05],fov:.9}),1.4);const way=[[.15,Math.min(p.y,20.5)],[0,8.5],[-.7,3.3]];
   await Promise.all([go(g,way,-PI/2,1.25),wait(250).then(()=>go(k,way.map(([x,y])=>[x+.55,y+.75]),undefined,1.25))]);g.h=-PI/2;
   camBack(1.2);go(k,[[.6,14],[1.2,22],[3.35,22.2],G_AFTER.TRIPP.slice(0,2)],G_AFTER.TRIPP[2],1.2).then(()=>{room_.ph='after'})}
  free();busy=false;caught=null;grace=2.5;makeSim()}

 // ---------- the hall's mode while Black Tie is on: the people, the eye, the words ----------
 const MODE={stairs:false,held:0,day:false,get dusk(){return stp()!=='bt-dressed'&&stp()!=='bt-out'},setup(){},start(){},
  hint(){if(mode!=='carrow'||!sim)return '';const h=H.NIGHT.hint.call({sim});return h},
  update(dt){const p=H.player;if(ghost){p.x=ghost.x;p.y=ghost.y;p.h=ghost.h;p.vx=p.vy=0;p.v=ghost.v||0}},
  hud(dt){const p=H.player,low=p.z<-1.6,$=H.$;$('clock').textContent=' \u00b7 '+$S.time.label();
   if(mode==='carrow'&&out&&!busy){H.NIGHT.hud.call(eye_,dt)}else{$('eye').style.opacity=0}
   $('goal').textContent=mode!=='carrow'?(low&&stp()!=='bt-out'?'Up the stairs to Room 207':''):flag('bt.tux')?(low?'Out the front door':'Down the stairs'):low?(ash.writing?'Up the stairs':ash.up?'Ashby is looking up':'Ashby is writing'):fitz.ph==='gone'?'Your tux \u00b7 at Fitz\u2019s door':'Fitz \u00b7 '+far2(p,G_FITZ[0],G_FITZ[1]).toFixed(0)+' m'}};
 const eye_={get out(){return out},held:0,lv:'',get she(){const p=H.player;return p.z<-1.6?C.ASHBY:far2(p,C.BROOKS.x,C.BROOKS.y)<far2(p,C.TRIPP.x,C.TRIPP.y)?C.BROOKS:C.TRIPP}};
 function hallStep(dt,p){let t=null;if(mode!=='carrow'||!C)return null;
  eyes(dt);
  if(!busy){out=Stealth.update(dt,p);if(grace>0){grace-=dt;for(const g of sim.guards)g.s=0}
   for(const g of sim.guards)if(g.s>=.97&&!caught&&g.id!=='fitz'&&!(g.id==='ashby'&&flag('bt.ashby')==='talked')){caughtBy(g.id);break}}
  if(busy)return null;
  if(p.z<H.FL+.4)t=ashby(dt,p);else if(p.z<H.FL+.9&&!flag('bt.ashby'))flag('bt.ashby','sneaked');
  commonRoom(dt,p);t=t||fitzStep(dt,p);return t}

 // ---------- the two front doors: North Hall's, and Carrow House's (the same doorway, turned round to it while both are shut) ----------
 const PORCH={x:-22,y:0,h:PI/2},CARROW={x:11,y:-20,h:0};
 let dressedAs=null;
 function setMode(m){if(m===dressedAs)return;dressedAs=mode=m;director.carrow=m==='carrow';const b=D.out.d.b,q=m==='carrow'?CARROW:PORCH;b.x=q.x;b.y=q.y;b.h=q.h;D.out.d.carrow=m==='carrow';
  if(m==='carrow')carrowHall();else{C=null;sim=null;out=null;northHall()}
  if(H.ENV.house)H.ENV.house(m==='carrow'?'Carrow House':'North Hall');
  H.$('place').innerHTML='<b>'+(m==='carrow'?'Carrow House':'North Hall')+'</b><span id="floor">ground floor</span><span id="clock"></span>';director.low=undefined}
 function doors(dt,a,p){const o=D.out;if(!o)return;
  // a door that has swung shut is shut (one told to close before it had begun to open is left marked open by door() in shell.js)
  if(!o.to&&o.a===0&&o.d.isOpen)o.d.set(false);
  const d=o.d,side=d.a.env===a?d.a:d.b.env===a?d.b:null;
  if(side){const r=Math.hypot(p.x-side.x,p.y-side.y),level=Math.abs(p.z-(side.z||0))<.8;
   if(o.to&&(r>3.9||!level))o.swing(0);
   else if(!o.to&&r<2.4&&level&&!a.open.length&&!d.other(a).open.length&&!busy){o.swing(1);doorSound('open',{heavy:true,gain:.6})}}
  const sw=Y.swing;sw.carrow=mode==='carrow'?o.la.a:0;sw.porch=mode==='carrow'?0:o.la.a;
  // in the quad with both doors shut, the doorway goes to whichever house he is after
  if(a.name==='yard'&&!d.isOpen&&!o.to)setMode(stp()==='bt-carrow'&&!flag('bt.tux')?'carrow':'north')}
 // which side of a door he is heading for, so that it shuts behind him once he is through (main.js)
 function left(k,a){const st=stp(),n=a.name;if(k==='r7')return n===(st==='bt-hanger'||st==='bt-out'?'hall':'room');
  const inward=st==='bt-card'||st==='bt-carrow'&&(mode==='carrow')!==!!flag('bt.tux');return n===(inward?'hall':'yard')}

 // ================= what he is after =================
 let shown='';
 function aim(a,p){const n=a.name,st=stp();if(busy||director.hushed)return null;
  if(st==='bt-card'){const O='Mrs. Caldwell has something for you \u00b7 North Hall\u2019s front doors';if(!said('sat-card'))return n==='yard'&&mrsC?p.y<-22?[O,[0,-20,3.2],'The arch']:[O,[mrsC.x,mrsC.y,2.1],'Mrs. Caldwell']:['Mrs. Caldwell has something for you',null];
   return ['Go up to Room 207 \u00b7 Darius is waiting to dress you',n==='yard'?[-21.4,0,2.6]:n==='hall'&&p.z>-.5?[H.DW,32.5,2.2]:null,n==='yard'?'North Hall':'207']}
  if(st==='bt-hanger'){if(!said('sat-hanger'))return null;if(n==='room'&&!said('sat-julian-calls'))return ['Julian has an idea \u00b7 talk to him',[B.JULIAN.x,B.JULIAN.y,2.0],'Julian'];
   return ['Get your tux back from Fitz \u00b7 Carrow House, across the quad',n==='room'?[4.1,5.5,2.2]:n==='hall'?null:null,'Out']}
  if(st==='bt-carrow'){
   if(flag('bt.tux'))return ['Take the tux back to Room 207 \u00b7 North Hall',n==='yard'?[-21.4,0,2.6]:n==='hall'&&mode==='north'&&p.z>-.5?[H.DW,32.5,2.2]:null,n==='yard'?'North Hall':'207'];
   if(n==='yard')return ['Get your tux back from Fitz \u00b7 Carrow House, across the quad',[11,-20.2,2.7],'Carrow House'];
   if(n==='hall'&&mode==='carrow'){if(p.z<-1.6)return [ash.writing?'Up the stairs while Ashby writes it down':'Get past Ashby to the stairs \u00b7 or talk your way past him',ash.writing?[-6.35,-2.2,1.6]:null,'Stairs'];
    if(fitz.ph==='gone')return ['Take your tux while Fitz is at the window',[TUX[0],TUX[1],.6],'Your tux'];
    if(p.y<29.5)return ['Fitz has your tux \u00b7 his door is past the common room \u00b7 crouch (C) by the far wall',null];return ['Text Julian when you\u2019re outside Fitz\u2019s door',[C.FITZ.x,C.FITZ.y,2.1],'Fitz']}}
  // dressed: out of 207, down North Hall's stairs, out of its front doors, across the quad and through the arch to the Porsche
  if(st==='bt-out'){if(Y.CAR&&Y.CAR.busy)return null;const O='Dinner at the Beaumonts\u2019 \u00b7 the Porsche, in the student car park';
   if(n==='room')return [O,[4.1,5.5,2.2],'Out'];
   if(n==='hall')return p.z>-.5?[O,[-5.6,1.9,1.4],'Stairs']:[O,[H.OUTX,H.YE+.2,H.FL+2.5],'North Hall\u2019s front doors'];
   if(n==='yard')return p.y>-21.5?[O,[0,-20,3.2],'The arch']:[O,[-10.9,-48.2,1.75],'Porsche']}
  return null}

 // ================= hooks =================
 HOOKS.connect.push((leaf,id)=>{if(!id.startsWith('bt-'))return;leaf_=leaf;R=at('room');H=at('hall');Y=at('yard');
  if(H){const V=[];slab(V,[TUX[0],TUX[1],.045],[.28,.06,0],[-.05,.22,0],[0,0,.04],29);slab(V,[TUX[0]+.12,TUX[1]+.22,.03],[.2,-.12,0],[.08,.14,0],[0,0,.028],29);slab(V,[TUX[0]-.02,TUX[1]+.02,.092],[.07,.012,0],[-.01,.1,0],[0,0,.004],16);tux=leaf(scenes.hall,V,[0,0],0);hide(scenes.hall,tux)}
  if(R)friends();if(Y)yardPeople()});
 HOOKS.crossed.push((d,from,to)=>{if(!on())return false;const n=to.name,st=stp();
  scene13(n==='yard'?'campus-night':n==='room'?'dorm-night':'dorm-hall',{fade:2});
  if(d.name==='out'&&n==='hall'&&mode==='carrow'){grace=2.5;ash.up=false;ash.t=3.4;pose(C.ASHBY,'stand')}
  if(d.name==='207'&&n==='room'){if(st==='bt-card'&&said('sat-card')){$S.goal();hanger()}else if(st==='bt-carrow'&&flag('bt.tux')){$S.goal();dressed()}}
  if(d.name==='out'&&n==='yard'&&st==='bt-hanger'&&said('sat-hanger')){K.clock(18,45);$S.goal()}
  return true});
 // ---------- 7:20, dressed: out to the Porsche (bt-out). The hall is North Hall's and stays so: nothing of Carrow House or the stealth runs. The car answers his key
 // (the quad's own: scenes.yard.byCar), getting in is the quad's, and the camera rising to the tower is main.js's crane, as on Friday night; then the quad hands over ----------
 let outOn=false;
 function outStart(){outOn=true;director.tux=true;scenes.yard.byCar=true;if(H){setMode('north');H.SPOTS.length=0}
  if(B&&walking(B.DARIUS)===false&&far2(B.DARIUS,2.72,3.9)>.2)go(B.DARIUS,[[2.72,3.9]],1.45,.9)}   // Darius steps back out of his way to the door
 // ---------- the light goes with the story's clock: dusk at half past six, deeper by seven, night by twenty past (the quad: courtyard/layout.js HOURS.dusk
 // going over to HOURS.night; Room 207's window by its own hours, day.js). It follows the clock slowly, so when the clock moves on the light never jumps ----------
 let DUSK=null,dark=-1;
 function light(dt,now){const m=(($S.time.get()%1440)+1440)%1440/60,k=Math.pow(Math.max(0,Math.min(1,(m-18.5)/.83)),1.6);   // 6:45 .15, 7:00 .42, 7:05 .56, 7:20 1
  dark=now||dark<0?k:dark+(k-dark)*Math.min(1,dt*.1);
  if(Y&&Y.HOURS){const D=Y.HOURS.dusk,N=Y.HOURS.night;if(!DUSK)DUSK=JSON.parse(JSON.stringify(D));for(const key of ['sunC','amb0','amb1','fog','glow','fogD','hill','zen','hor'])for(let i=0;i<3;i++)D[key][i]=mix(DUSK[key][i],N[key][i],dark);D.lamp=mix(DUSK.lamp,N.lamp,dark)}
  if(R)scenes.room.hour=mix(18.5,20.4,dark)}
 HOOKS.step.push((dt,a,p)=>{if(!on())return;const s=a.scene,n=a.name;K.pads();K.stepBark(dt);light(dt);charlieDay();if(!outOn&&stp()==='bt-out')outStart();
  if(B&&stp()==='bt-card')B.DARIUS.gone=said('sat-card')?0:1;   // Darius comes up to 207 once Mrs. Caldwell has told him ("Caldwell says you've got a black-tie thing"): not there before the card
  stepWalks(dt);stepCam(dt);
  for(const G_ of [B,C])for(const k in G_||{}){const c=G_[k];if(c.mixT<1)c.mixT=Math.min(1,c.mixT+dt/.45);if(!walking(c)&&c.home!==undefined&&!/^sit/.test(c.clip))c.h+=wrap(c.home-c.h)*ease(4,dt)}
  if(mrsC&&!walking(mrsC)&&!mrsC.gone)mrsC.h+=wrap(mrsC.home-mrsC.h)*ease(4,dt);
  if(!shot&&!s.free)K.facing(dt,p,s);K.giveWay(p,s);
  if(Y&&H&&D.out)doors(dt,a,p);
  let t=null;
  if(n==='yard'){if(stp()==='bt-card'&&!said('sat-card')&&!busy&&mrsC&&far2(p,mrsC.x,mrsC.y)<4.6)cardTalk()}
  else if(n==='room')t=room(dt,p);
  else if(n==='hall')t=hallStep(dt,p);
  K.showTip(shot||busy?null:t);
  const g=aim(a,p),[m0,m1]=K.marks;K.mark(m1);if(g){if(g[0]!==shown||$S.mission._obj!==g[0]){shown=g[0];$S.mission.objective(g[0])}K.mark(m0,g[1],g[2])}else K.mark(m0);
  const T=$S.time.label(),pl=s.$('place');
  if(n==='room')s.$('now').textContent=T;else if(n==='yard'){const w='<b>Redwood Academy</b>'+(p.y<-24?'Student car park':'Main quad')+' \u00b7 Saturday '+T;if(pl.dataset.w!==w){pl.dataset.w=w;pl.innerHTML=w}s.$('goal').textContent=''}});
 const sound=()=>window.Sound13;

 // ---------- where the page begins (main.js) ----------
 function begin(id){director.day=true;director.bt=true;
  if(Y){Y.setHour(18.5);scenes.yard.schoolDay=true;if(Y.setWet)Y.setWet(0);Saturday.carPark(Y,true)}   // the car park as the day has left it (saturday.js)
  if(R)scenes.room.mate=1;
  light(0,true);if(Y)Y.staticShadows();
  if(H){H.MODE=MODE;setMode(id==='bt-carrow'&&!flag('bt.tux')?'carrow':'north')}
  director.tux=id==='bt-out'||id==='bt-dressed'&&said('sat-dressed');
  const yardAt=(x,y,h)=>{Object.assign(Y.player,{x,y,z:0,h});Y.cam={camX:x,camY:y,camYaw:h,camPitch:.08};scene13('campus-night',{fade:2});return scenes.yard};
  const roomAt=(x,y,h)=>{R.reset();R.rise=1;Object.assign(R.player,{x,y,h,mixk:1});R.cam={camX:x,camY:y,camZ:0,camYaw:h,camPitch:.1};scene13('dorm-night',{fade:2});return scenes.room};
  // 6:30: he has just put the Porsche in its bay (the Sagittarius page drives it there from the forecourt and hands over here): by its driver's door, facing the arch
  if(id==='bt-card'){if(said('sat-card'))return yardAt(-18.6,.2,-PI/2);return yardAt(-9.4,-46.2,.35)}
  if(id==='bt-hanger'){const r=roomAt(4.1,4.5,PI);if(!said('sat-hanger'))$S.after(700,hanger);return r}
  if(id==='bt-carrow')return flag('bt.tux')?yardAt(8.5,-17.2,-PI/2-.6):yardAt(-18.4,-.6,PI/2+.35);
  if(id==='bt-dressed'){const r=roomAt(4.1,4.5,PI);if(!said('sat-dressed'))$S.after(700,dressed);else $S.after(1500,()=>$S.goal());return r}
  if(id==='bt-out')return roomAt(4.05,3.3,0);                                     // dressed, the tie done, facing the door
  return yardAt(17.6,-1.2,-PI/2)}
 return {begin,left,get mode(){return mode},get C(){return C},get B(){return B},get sim(){return sim},get ash(){return ash},get room(){return room_},get fitz(){return fitz},get busy(){return busy},setMode,cam}})();
window.BlackTie=BlackTie;
