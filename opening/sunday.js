// ---------- Sunday, 9:40 to 10:45 AM: Damage Control (writing/sunday/SCRIPT.md; README.md's no-cuts table) ----------
// The steps sun-wake, damage-control and sun-car-park (../systems/sunday.js). The school as Saturday left it, by morning, with director.sun set: he is in his own clothes
// (people.js), and nothing of Friday's or Saturday's runs. The words are Sign13's (../writing/sunday/dialogue-sunday.js), played by id; the E key and the marks are afternoon.js's.
//  - sun-wake: Room 207 from his pillow as Saturday's end left it (satend.js): the dark, Charlie asleep on his bed in last night's clothes, still half red. He blinks, and the
//    light goes from night to grey to morning while Charlie's bed empties; Vera's text (9:40), Charlie's (9:52). Then he gets up and walks: the hall, the stairs, out of the
//    front doors, across the quad by daylight to the cloister, where seven boys sit on the bench outside the Headmaster's office.
//  - damage-control: the bench (sun-bench, sun-plan). Theo opens the office door (sunday/patch.py: the door at x -6.6 in the cloister's back wall). Inside (the office is a
//    copy of 207's code, sunday/office.js) he has as long as Father Benedict keeps Pembroke talking outside to get under the desk. Then the seven on the carpet: the player
//    picks a pair of shoes (left, right), E lets that boy talk (sun-turn-*), and Pembroke turns to him. While Pembroke is turned, hold F to swap that boy's key on the tray
//    for one of Theo's. When Pembroke turns back to the desk (his feet say so first, and the words at the bottom), the hand comes down or he sees it: caught (sun-caught-1/2),
//    walked out of his own door into the cloister, and back in on hands and knees by the side door (on the latch) while the next boy talks. Caught twice, he takes longer over
//    every turn and nobody is sent out again. Five keys: the Porsche starts under the window (Emmett), Pembroke goes to look, Eli is at the door (sun-window).
//  - sun-car-park: out along the cloister and across the quad handing the keys back (sun-keys-back), through the arch; Vera by the wall at the car park's end, helmet in her
//    hand (sun-vera-steps; her Ducati is out of sight in the redwoods); the Porsche running in its bay, Emmett leaving it. He gets in and drives off by the Lodge Gate, the city
//    road: the camera rises over the car park and the page hands over to the garage (routes/aquarius) with a join.
// Nothing here goes to black. Flags: virgo.won (Saturday night: which text he wakes to), sun.keys (how many he has swapped), dlg.<id>.
const Sunday=(()=>{
 const K=Afternoon.kit,{far2,ease,said}=K,DT=window.Sign13Data,flag=(k,v)=>v===undefined?$S.flag(k):($S.flag(k,v),$S.save()),on=()=>!!director.sun,mix=(a,b,k)=>a+(b-a)*k,wait=ms=>$S.cutscene.wait(ms);
 // skip-onfoot: the scripted beats are cutscenes (Sign13.cutscene): a tap of Esc fast-forwards one to where it ends (waits end at once, walks and the camera arrive, lines skipped, cues still fire)
 const CUT=label=>$S.cutscene.begin({label}),FF=()=>$S.cutscene.skipping;
 let R=null,H=null,Y=null,O=null,DO=null,DS=null,leaf_=null,sid='';
 const look=(S,n,as)=>({...S.castLook(n),as:as||n.replace(/_(night|shirt)$/,''),gone:0}),put=(S,list,n,as,x,y,h,clip,o)=>{const k=Object.assign(S.makeChar(x,y,h,look(S,n,as)),{home:h,clip,still:1,led:1},o);for(const l of list)l.push(k);return k};
 const pose=(k,clip)=>{if(k&&k.clip!==clip)Object.assign(k,{clip0:k.clip,idle0:k.idle,clip,idle:0,mixT:0})};
 const snd=()=>window.Sound13;

 // ---------- people who walk somewhere (as in saturday.js) ----------
 const walks=[];
 function go(k,pts,h,v=1.25){return new Promise(done=>{const i=walks.findIndex(w=>w.k===k);if(i>=0){walks[i].done();walks.splice(i,1)}if(/^sit/.test(k.clip))pose(k,'idle');walks.push({k,pts:pts.slice(),h,v,done,s:k.v||0,t:0,snap:FF()})})}
 function stepWalks(dt){for(const w of [...walks]){if(w.snap||FF()){const k=w.k,q=w.pts[w.pts.length-1];k.x=q[0];k.y=q[1];if(w.h!==undefined)k.h=k.home=w.h;k.v=0;walks.splice(walks.indexOf(w),1);w.done();continue}const k=w.k,q=w.pts[0],dx=q[0]-k.x,dy=q[1]-k.y,d=Math.hypot(dx,dy),end=w.pts.length<2,t=wrap(Math.atan2(dx,dy)-k.h);if(k.clip==='talk')pose(k,'idle');
   k.h+=Math.max(-4*dt,Math.min(4*dt,t));const top=typeof w.v==='function'?w.v():w.v;w.s+=((end?Math.min(top,d*2.4+.12):top)*Math.max(.05,Math.cos(t))-w.s)*ease(6,dt);k.v=w.s;const m=Math.min(d,Math.max(0,w.s)*dt);w.t+=dt;k.x+=Math.sin(k.h)*m;k.y+=Math.cos(k.h)*m;
   if(d<(end?.09:.38)||w.t>(w.pts.length>3?60:14)&&(w.t=0,true)){w.pts.shift();if(!w.pts.length){k.v=0;if(w.h!==undefined)k.home=w.h;walks.splice(walks.indexOf(w),1);w.done()}}}}
 const walking=k=>walks.some(w=>w.k===k),stop=k=>{const i=walks.findIndex(w=>w.k===k);if(i>=0){const w=walks[i];walks.splice(i,1);k.v=0;w.done()}};

 // ---------- a camera that travels (as in saturday.js); b may be a function, followed for as long as it is the shot ----------
 let shot=null,lock=null,estab=0;
 const cam=(v,dur=1.6)=>{if(FF())dur=1e-3;const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:v,t:0,dur}},camBack=(dur=1.2)=>{if(FF())dur=1e-3;shot={s:active.scene,a:active.scene.free,b:null,t:0,dur}};
 function stepCam(dt){if(!shot)return;const c=shot,s=c.s,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);if(!c.a||s!==active.scene){shot=null;return}c.t+=dt;if(FF())c.t=Math.max(c.t,c.dur);const k=smooth(0,1,c.t/c.dur);let b=typeof c.b==='function'?c.b():c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
  s.free={eye:m(c.a.eye,b.eye,k),at:m(c.a.at,b.at,k),fov:mix(c.a.fov,b.fov||.95,k)};if(c.t>=c.dur&&typeof c.b!=='function'){shot=null;if(!c.b)s.free=null}}

 $S.on('cutscene:skip',()=>{if(!on())return;stepWalks(0);if(shot)shot.t=shot.dur});   // at the tap itself: every walk arrives, the camera move ends
 // ---------- words of its own: his eyelids; under the desk, where Pembroke is looking, the five keys, the hand ----------
 K.host.insertAdjacentHTML('beforeend',`<style>#afternoon>.sunlids{position:absolute;inset:0;opacity:0}
#afternoon>.desk{position:absolute;left:50%;top:13%;transform:translateX(-50%);opacity:0;transition:opacity .3s;text-align:center;font-size:clamp(10px,1.05vw,15px);letter-spacing:.14em;text-transform:uppercase;white-space:nowrap}
#afternoon>.desk .eye{display:inline-block;padding:.35em .9em;border:1px solid #c9a24a88;border-radius:2em;background:rgba(8,12,26,.72);transition:background .2s,border-color .2s}
#afternoon>.desk .eye.warn{background:rgba(120,80,10,.85);border-color:#f0c050}#afternoon>.desk .eye.look{background:rgba(140,20,16,.9);border-color:#ff8070}
#afternoon>.desk .keys{margin-top:.6em}#afternoon>.desk .keys span{display:inline-block;margin:0 .35em;padding:.2em .5em;border:1px solid #c9a24a66;border-radius:.3em;color:#a89a7a;font-size:.8em}
#afternoon>.desk .keys span.got{color:#14100a;background:#c9a24a;border-color:#c9a24a}
#afternoon>.desk .hand{margin:.55em auto 0;width:16em;height:.42em;border:1px solid #c9a24a99;border-radius:.3em;overflow:hidden;background:rgba(0,0,0,.5)}#afternoon>.desk .hand i{display:block;height:100%;width:0;background:#c9a24a}
#afternoon>.desk .how{margin-top:.55em;font-size:.8em;color:#eadfc4cc}#afternoon>.desk .how b{padding:.05em .4em;border:1px solid #c9a24a;border-radius:.3em;color:#c9a24a;margin:0 .3em}</style>
<div class="sunlids"></div><div class="desk"><div class="eye"></div><div class="keys"></div><div class="hand"><i></i></div><div class="how"></div></div>`);
 const lidEl=K.host.querySelector('.sunlids'),hud=K.host.querySelector('.desk'),eyeEl=hud.querySelector('.eye'),keysEl=hud.querySelector('.keys'),handEl=hud.querySelector('.hand i'),howEl=hud.querySelector('.how');
 function lids(o){if(o>=1){lidEl.style.opacity=0;return}const h=1+o*o*130,s=16+o*16;lidEl.style.opacity=1;lidEl.style.background=`radial-gradient(ellipse 130% ${h.toFixed(2)}% at 50% 50%,#0000 0%,#0000 ${(100-s).toFixed(1)}%,#050304 100%)`}
 const setText=(el,t)=>{if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML=t}};

 // ================= 207, morning =================
 // his pillow (Saturday's views, satend.js and saturday.js): Charlie's bed across the room; the ceiling and the window
 const V7={charlie:{eye:[2.62,.66,.92],at:[5.35,1.0,.8],fov:.56},sit:{eye:[2.62,.66,.98],at:[5.3,1.45,1.08],fov:.74},ceiling:{eye:[2.62,.64,.88],at:[4.0,2.2,2.15],fov:.92},pillow:{eye:[2.60,.60,.98],at:[4.02,3.2,1.42],fov:.98}};
 const ASLEEP={turn:.9,lift:.2,feet:.7,splay:.05,tuck:.12,back:.15,side:'R',legs:[0,.14]};
 let waking=false,lid=1,lidTo=1,dawn=-1;
 function charlieAsleep(){const c=R.npcs[0];if(!c)return null;Object.assign(c,{x:5.66,y:1.08,z:-.24,h:0,home:0,clip:'idle',idle:.25,v:0,gone:0,led:1,halfRed:1,nod:0,loll:0,lie:{...ASLEEP}});
  Object.defineProperty(c,'bk',{configurable:true,get:()=>[.185-R.clock,1e6]});const she=R.npcs[1];if(she)she.gone=1;return c}
 async function wake(){const cs=CUT('sun-wake'),p=R.player,c=charlieAsleep();waking=true;director.hushed=true;$S.mission.objective(null);R.free=V7.charlie;p.gone=1;
  scenes.room.hour=22.6334;scenes.room.mate=1;scenes.room.dark=.62;lid=.02;lidTo=.72;
  await wait(3000);lidTo=0;await wait(900);
  // grey: he is sitting on the side of his bed, then he is not there
  scenes.room.dark=0;scenes.room.hour=6.3;if(c){delete c.lie;delete c.bk;Object.assign(c,{x:5.34,y:1.5,z:0,h:-PI/2,home:-PI/2,clip:'sit',nod:.3})}R.free=V7.sit;lidTo=.72;await wait(1700);lidTo=0;await wait(700);
  if(c)c.gone=1;scenes.room.hour=7.4;R.free=V7.ceiling;lidTo=.5;dawn=0;await wait(1800);lidTo=.12;await wait(500);lidTo=1;
  K.clock(9,40);$S.phone.enabled=true;await cs.guard($S.phone.receiveScript(flag('virgo.won')?'sun-vera-won':'sun-vera-lost'));await wait(1600);
  R.free=V7.pillow;K.clock(9,52);await cs.guard($S.phone.receiveScript('sun-summons'));await wait(900);
  if(cs.skipped){if(c){c.gone=1;delete c.lie;delete c.bk}scenes.room.dark=0;scenes.room.hour=9.7;dawn=-1;lid=lidTo=1;lids(1)}   // morning, Charlie gone; the texts still come in by themselves
  p.gone=0;R.reset();Object.assign(R.player,{mixk:1});camBack(1.8);director.hushed=false;waking=false;cs.end();$S.save()}

 // ================= North Hall at ten to ten on a Sunday: a few about, the lamps off =================
 const MODE={stairs:false,held:0,day:true,dusk:false,setup(){},start(){},hint:()=>'',update(){},
  hud(){const p=H.player,$=H.$,low=p.z<-1.6;$('clock').textContent=' \u00b7 Sunday '+$S.time.label();$('eye').style.opacity=0;$('goal').textContent=''}};
 function hallDay(){const cl=H.castLook,st=(n,at,clip,o)=>({...H.makeChar(at.x,at.y,at.h,cl(n)),z:at.z||0,still:1,clip,...o});
  H.cast([st('ansel',H.props.seat(H.sofaB,.14,2),'sit'),st('toby',{x:-H.DW-.05,y:11,z:.002,h:PI/2},'sit'),st('s04',{x:-.98,y:18.6,h:1.2},'talk'),st('henry',{x:-.35,y:19.1,h:-2.0},'idle')]);
  H.SPOTS.length=0;H.MODE=MODE;H.$('mark').style.display='none';H.$('place').innerHTML='<b>North Hall</b><span id="floor">second floor</span><span id="clock"></span>';director.low=undefined}

 // ================= the quad, Sunday morning =================
 // benches and lawn (as Saturday's, other people); the bench outside the Headmaster's office in the cloister (x -11, sunday/patch.py: 2.5 m long), seven on it
 const OUT_=[['hugo',-3.35,11.6,PI/2,'sit'],['sam',13.4,3.35,PI,'sit'],['kip',-9.6,1.05,1.2,'talk'],['raj',-8.7,1.5,-1.9,'idle'],['parker',3.35,-11.45,-PI/2,'sit'],
  ['felix',5.5,22.0,1.85,'talk'],['pierce',6.6,22.3,-1.35,'idle'],['cyrus',18.0,-2.6,-1.75,'stand'],['adrian',-9.5,-17.4,1.3,'idle']];   // a Sunday morning, not an empty set (23 Dec polish)
 const ORDER=['CHARLIE','JULIAN','DARIUS','THEO','SEBASTIAN','ELLIOT','TEDDY'],FRIENDS=ORDER.slice(0,5);
 // all seven have come from chapel, in the school's Sunday dress; Eli, who slept through it, is the one in his own clothes
 const LOOK={CHARLIE:'charlie',JULIAN:'julian',DARIUS:'darius',THEO:'theo',SEBASTIAN:'sebastian',ELLIOT:'elliot',TEDDY:'teddy'};
 const BENCH=ORDER.map((n,i)=>[-12.08+i*.36,23.3]);        // on the seat, side by side; sitting, each is set forward of it (sit())
 let QY=null,extras=null,PEM_Y=null,BEN_Y=null,EMM=null,VERA=null,helmet=null;
 const sit=(k,x,y,h)=>Object.assign(k,{x:x+Math.sin(h)*.24,y:y+Math.cos(h)*.24,h,home:h,clip:'sit',gone:0,v:0});
 function yardDay(){Y.setHour(10.2);scenes.yard.schoolDay=true;Saturday.carPark(Y,false);
  extras=OUT_.map(([n,x,y,h,clip])=>{const k=put(Y,[Y.chars],n,n,x,y,h,clip);if(/^sit/.test(clip)){k.x+=Math.sin(h)*.24;k.y+=Math.cos(h)*.24}return k});
  QY={};ORDER.forEach((n,i)=>{QY[n]=put(Y,[Y.chars],LOOK[n],n.toLowerCase(),0,0,PI,'sit',{gone:1});if(n==='CHARLIE')QY[n].halfRed=1});
  PEM_Y=put(Y,[Y.chars],'pembroke','pembroke',-2.9,22.2,-PI/2,'talk',{gone:1});BEN_Y=put(Y,[Y.chars],'benedict','benedict',-3.8,22.0,PI/2,'talk',{gone:1});
  EMM=put(Y,[Y.chars],'emmett','emmett',-9.35,-46.6,.4,'idle',{gone:1});
  Y.staticShadows()}
 const onBench=()=>{ORDER.forEach((n,i)=>sit(QY[n],BENCH[i][0],BENCH[i][1],PI))};
 // Vera, by the wall where the Masters' wing ends at the car park, her helmet in her hand (sunday/props.py). The model has no sitting clip: she stands against the wall
 const VSPOT=[-5.3,-28.55,2.5];
 function veraIn(){if(VERA||!Y.CROWD||!Y.CROWD.f)return;VERA=Object.assign(Y.makeChar(VSPOT[0],VSPOT[1],VSPOT[2],{...Y.CROWD.f.info.looks.vera_uniform,as:'vera_uniform'}),{home:VSPOT[2],clip:'stand',still:1,led:1});Y.chars.push(VERA);
  helmet={mesh:'helmet',x:0,y:0,h:0,z:0,paint:[-1,1,0]};Y.CARS.push(helmet);holdHelmet()}
 let helmetOn=0;
 function holdHelmet(){if(!helmet||!VERA)return;const h=VERA.h,f=[Math.sin(h),Math.cos(h)],r=[f[1],-f[0]];let x,y,z,hh;
  if(helmetOn){x=VERA.x+f[0]*.02;y=VERA.y+f[1]*.02;z=1.39*(VERA.tall||1)/.9465;hh=h}else{x=VERA.x+r[0]*.3+f[0]*.06;y=VERA.y+r[1]*.3+f[1]*.06;z=.62;hh=h+1.2}
  if(Math.abs(x-helmet.x)+Math.abs(y-helmet.y)+Math.abs(z-(helmet.z||0))+Math.abs(wrap(hh-helmet.h))<.003)return;Object.assign(helmet,{x,y,h:hh,z});helmet.model=Y.carModel(helmet);
  if(helmet.model&&helmet.model[14]!==undefined)helmet.model[14]=z}

 // ================= Pembroke's office =================
 // its frame is 207's turned half round: the doors in its north wall (y 6.4) are the cloister's at y 23.6, x -6.6 (his) and -7.95 (the side door). Room x = 4.7 - (quad x + 6.6)
 const OX=2,DESK={x0:3.82,x1:5.58,y0:1.66,y1:2.54},KNEE=[4.7,1.92],TRAY=[5.2,2.12,.79];
 const CARPET=ORDER.map((n,i)=>[4.7+(i-3)*.45,3.75]);         // where they stand, left to right as he sees them from under the desk: on the carpet, not on the border
 const VO={under:{eye:[4.7,1.98,.16],at:[4.7,4.5,.29],fov:.95},room:{eye:[7.05,1.1,1.85],at:[4.5,4.6,.95],fov:.95},door:{eye:[3.2,1.25,1.7],at:[5.2,6.1,1.05],fov:.9},
  photo:{eye:[4.35,5.35,1.62],at:[3.55,6.4,1.5],fov:.55},window:{eye:[2.55,1.9,2.85],at:[5.4,2.75,.8],fov:1.12},crawl:{eye:[4.9,.55,1.95],at:[6.35,4.4,.35],fov:1.0}};
 let PEM=null,B=null,inside=false,under=false,game=null,caught=0,keys=[0,0,0,0,0],sel=0,hand=0,talkOn=null,crawl=false,outSide=false,engine=null;
 function officeCast(){if(PEM)return;const L=[O.npcs,O.chars];for(const c of O.npcs)c.gone=1;
  PEM=put(O,L,'pembroke','pembroke',4.7,7.4,PI,'idle',{gone:1});B={};ORDER.forEach(n=>{B[n]=put(O,L,LOOK[n],n.toLowerCase(),4.7,7.4,PI,'idle',{gone:1});if(n==='CHARLIE')B[n].halfRed=1})}
 const ppl=()=>({PEMBROKE:PEM,...B});
 // ---------- the keys (../props/things.py, ../props/hold.js): Theo's five old ones from the pond, the five sets on Pembroke's tray, Mrs. Thayer's four pages under it ----------
 // KY.old: the bunch, Theo's hand to Eli's on the bench; KY.set[i] / KY.swap[i]: friend i's own set on the tray, and the old key that takes its place
 let KY=null;const OLDAT=i=>({x:TRAY[0]+(i-2)*.075,y:TRAY[1]+.015*((i%2)*2-1),z:TRAY[2]+.004,h:.3*(i-2)});
 function keysIn(){if(KY||!globalThis.Hold||!globalThis.THINGS)return KY;KY={};if(Y)KY.old=Hold.thing('oldkeys',Hold.carDrawer(Y)).hide();
  if(O&&scenes.office){const d=Hold.leafDrawer(scenes.office,(e,v,h,o)=>{const l=new Leaf(GL,v,h,o);e.leaves.push(l);return l});KY.set=[0,1,2,3,4].map(i=>Hold.thing('keyset'+i,d).hide());KY.swap=[0,1,2,3,4].map(()=>Hold.thing('oldkey',d).hide());
   KY.list=Hold.thing('pages',d).put({x:TRAY[0]+.17,y:TRAY[1]+.09,z:TRAY[2]-.012,h:.5,pitch:PI/2})}
  if(Y)KY.back=['CHARLIE','DARIUS','SEBASTIAN','THEO'].map(n=>Hold.thing('keyset'+FRIENDS.indexOf(n),Hold.carDrawer(Y)).hide());return KY}
 // a look at the top of the desk from in front of it, and back under it: Eli cannot see the tray from where he is, the player can
 const PEEK={eye:[4.55,3.25,1.5],at:[5.15,2.1,.82],fov:.62};
 const peek=(ms=2600)=>{cam(PEEK,.9);$S.after(ms,()=>{if(under)cam(VO.under,.9)})};
 // ---------- the hand: the speaker's key, or if his is done (or he has none), the next still on the tray ----------
 const keyFor=n=>{const i=FRIENDS.indexOf(n);if(i>=0&&!keys[i])return i;return keys.findIndex(v=>!v)};
 const nKeys=()=>keys.reduce((a,b)=>a+b,0);
 // Pembroke's attention: 'desk' (facing the desk: the hand is seen), 'turn' (walking to the one who talks), 'on' (turned to him), 'warn' then 'look' (a glance back),
 // 'back' (the talk is over; he is coming round). Every look is said first, in his feet and in the words at the bottom
 let att={s:'desk',t:0,who:null},glance=0;
 function attend(n){const k=B[n];att={s:'turn',t:0,who:n};PEM.still=1;go(PEM,[[mix(PEM.x,k.x,.5),3.0]],Math.atan2(k.x-mix(PEM.x,k.x,.5),k.y-3.0),.9).then(()=>{if(att.who===n&&att.s==='turn')att={s:'on',t:0,who:n}});glance=caught>=2?99:2.6+Math.random()*2.2}
 function backToDesk(slow){att={s:'back',t:0,who:null,dur:slow?2.4:1.15};}
 async function turn(n){if(talkOn)return;talkOn=n;K.showTip(null);const id='sun-turn-'+n.toLowerCase();attend(n);
  await K.talk(id,ppl(),{main:n,cue:{'pembroke-waits'(){glance=Math.max(glance,4)},'pembroke-looks'(){att={s:'glass',t:0,who:n};PEM.home=-PI/2},'sebastian-faints'(){faint()},'teddy-pass'(){}}});
  if(B.SEBASTIAN.lie&&n!=='SEBASTIAN')delete B.SEBASTIAN.lie;
  talkOn=null;backToDesk(caught>=2)}
 function faint(){const s=B.SEBASTIAN;Object.assign(s,{lie:{turn:.4,lift:.02,feet:.3,splay:.1,tuck:.2,back:0,side:'R',legs:[0,.1]},z:0});$S.after(5200,()=>{if(s.lie){delete s.lie;s.z=0}})}
 async function carpet(){const cs=CUT('sun-carpet');game='carpet';cam(VO.under,1.1);for(const k of [PEM_Y,BEN_Y,...Object.values(QY)])k.gone=1;
  // in through his own door: Pembroke first, then the seven, to their places on the carpet
  DO.swing(1);doorSound('open',{gain:.5});await wait(700);
  PEM.gone=0;Object.assign(PEM,{x:4.7,y:6.9,h:PI});go(PEM,[[4.7,5.6],[4.2,3.0]],0,1.0);
  ORDER.forEach((n,i)=>$S.after(500+i*520,()=>{if(cs.skipped)return;const k=B[n];Object.assign(k,{gone:0,x:4.7,y:6.9,h:PI,clip:'idle'});go(k,[[4.7,5.6],[CARPET[i][0],4.4],CARPET[i]],PI,1.05)}));
  await wait(500+7*520+3200);if(cs.skipped)ORDER.forEach((n,i)=>{const k=B[n];stop(k);Object.assign(k,{gone:0,x:CARPET[i][0],y:CARPET[i][1],h:PI,home:PI,clip:'idle'})});   // the seven on the carpet
  DO.swing(0);doorSound('close',{gain:.4});await wait(600);
  keysIn();
  await K.talk('sun-carpet',ppl(),{main:'PEMBROKE',cue:{'keys-out'(){go(PEM,[[5.25,2.95]],PI,.8);if(KY&&KY.set){peek(3600);for(let i=0;i<5;i++)$S.after(500+i*380,()=>{KY.set[i].put(Hold.handOf(PEM,'show'));KY.set[i].move(OLDAT(i),{secs:.3,arc:.04})})}
    for(let i=0;i<5;i++)$S.after(500+i*380,()=>{const s=snd();s&&s.step&&s.step('wood',.35,0)})}}});
  K.clock(10,8);if(cs.skipped){stop(PEM);Object.assign(PEM,{x:5.25,y:2.95,h:PI,home:PI});cam(VO.under,.01)}cs.end();game='turns';att={s:'desk',t:0,who:null};pace()}
 // between turns he walks up and down in front of the desk, looking at it
 function pace(){if(game!=='turns'||talkOn||att.s!=='desk')return;const x=PEM.x<4.7?5.45:3.95;go(PEM,[[x,2.95]],PI,.55).then(()=>$S.after(900,pace))}
 // caught: he sees the hand (or the loafers). He walks Eli out of his door into the cloister himself and shuts it
 async function caughtNow(){if(game!=='turns')return;const cs=CUT('sun-caught');game='caught';caught++;flag('sun.caught',caught);hand=0;const p=O.player;stop(PEM);PEM.home=PI;
  if(talkOn){$S.dialogue.skip();await wait(200)}
  await K.talk('sun-caught-'+Math.min(2,caught),ppl(),{main:'PEMBROKE'});
  under=false;lock=null;p.gone=0;p.crouch=false;Object.assign(p,{x:5.97,y:1.58,h:0,v:0});cam(VO.door,1.3);
  go(PEM,[[5.9,3.0],[5.3,5.55]],0,1.1);await go(p,[[6.3,2.9],[6.65,4.4],[5.3,5.5],[4.7,5.75]],0,1.05);
  DO.swing(1);doorSound('open',{gain:.5});await wait(650);cs.end();outSide=true;go(p,[[4.7,6.6],[4.7,7.2]],0,1.0)}   // the last steps out of the door are walked, so the doorway is crossed
 function outInCloister(){const p=Y.player;lock=null;go(p,[[-6.6,22.75]],PI,1.0).then(()=>{DO.swing(0);doorSound('close',{gain:.55});go(PEM,[[4.2,2.95]],PI,1.0)});Y.free=null;shot=null;
  for(const n of ORDER)B[n].home=PI}
 // back in: on hands and knees through the side door, round behind the carpet and under the desk, while the next boy talks
 function next(){const n=FRIENDS.find((m,i)=>!keys[i]);return n||'ELLIOT'}
 async function sideIn(){const p=Y.player;K.showTip(null);crawl=true;DS.swing(1);doorSound('open',{gain:.18});p.crouch=true;await go(p,[[-7.95,23.25],[-7.95,24.3]],0,.75);if(active.name==='yard')crawl=false}
 async function crawlIn(){const p=O.player;p.crouch=true;inside=true;game='turns';const n=next();turn(n);cam(VO.crawl,.8);
  await go(p,[[6.05,5.8],[6.7,4.5],[6.72,3.0],[5.97,1.62],[5.25,1.25],[KNEE[0],KNEE[1]]],0,.85);DS.swing(0);goUnder()}
 function goUnder(){const p=O.player;under=true;crawl=false;p.crouch=true;Object.assign(p,{x:KNEE[0],y:KNEE[1],h:0,v:0,vx:0,vy:0});lock=[p.x,p.y];p.gone=1;cam(VO.under,.9)}
 // the fifth key: the Porsche under the window, Pembroke to look at it, Eli at the door
 async function windowNow(){const cs=CUT('sun-window');game='window';K.showTip(null);under=false;const p=O.player;director.hushed=true;
  await K.talk('sun-window',ppl(),{main:'PEMBROKE',cue:{
   'porsche-starts'(){stop(PEM);startEngine(.55)},
   'eli-crawls-out'(){go(PEM,[[4.7,.6]],PI,1.0);cam(VO.window,1.6);lock=null;p.gone=0;Object.assign(p,{x:5.97,y:1.6,h:0,crouch:true});go(p,[[6.72,3.0],[6.6,4.6],[5.55,5.7]],PI,1.75).then(()=>{p.crouch=false;p.home=PI})},
   'the-photograph'(){cam(VO.photo,1.3);$S.after(2600,()=>cs.skipped||cam(VO.window,1.4))}}});
  if(cs.skipped){lock=null;p.gone=0;p.crouch=false;p.home=PI;stop(PEM);Object.assign(PEM,{x:4.7,y:.6,h:PI,home:PI})}
  // the boys file out behind him into the cloister
  K.clock(10,40);engineGain(.3);flag('sun.keys',5);$S.goal();DO.swing(1);doorSound('open',{gain:.5});cam(VO.door,1.3);
  ORDER.forEach((n,i)=>$S.after(300+i*420,()=>go(B[n],[[4.7,5.6],[4.7,7.0]],0,1.25).then(()=>B[n].gone=1)));
  await wait(900);cs.end();outSide=true;go(p,[[4.7,6.0],[4.7,7.2]],0,1.2)}
 // ---------- the car's engine: Emmett starts it, badly, then well ----------
 function startEngine(g){const S=snd();if(!S||!S.engine||engine)return;try{engine=S.engine('flat6');let t=0;engine.update({rpm:320,throttle:.6,gain:0,pan:.2});
  const seq=[[0,300,.6],[260,90,0],[600,380,.7],[900,140,0],[1250,2100,.85],[1700,1300,.2],[2300,950,0]];for(const [ms,rpm,th] of seq)$S.after(ms,()=>engine&&engine.update({rpm,throttle:th,gain:g}))}catch(e){engine=null}}
 const engineGain=g=>{if(engine)engine.update({rpm:900,throttle:0,gain:g})};

 // ================= the car park =================
 let walkBack=null,driving=null;
 async function keysBack(){const cs=CUT('sun-keys-back'),p=Y.player;director.hushed=true;K.hush();
  const F={};for(const n of ['CHARLIE','DARIUS','SEBASTIAN','THEO']){F[n]=QY[n]}
  const P=[[-5.2,22.25],[-2.2,21.8],[-1.25,19.4],[-1.25,8],[-3.7,3.2],[-3.7,-2.8],[-1.0,-5.6],[-1.0,-17.5]];   // round the armillary's stepsObject.assign(p,{x:-6.6,y:22.6,h:PI/2});
  const OFF={CHARLIE:[.75,.5],DARIUS:[-.7,.45],SEBASTIAN:[.65,1.35],THEO:[-.6,1.4]};
  for(const n in F){const o=OFF[n];Object.assign(F[n],{gone:0,clip:'idle',x:-6.6-o[1],y:22.6+o[0]*.3,h:PI/2,home:PI/2});go(F[n],P.map(([x,y],i)=>i<2?[x-o[1],y+o[0]*.3]:[x+o[0],y+o[1]]),PI,1.38)}
  if(EMM)Object.assign(EMM,{gone:0,x:-9.35,y:-46.6,h:.4,home:.4,clip:'idle'});
  go(p,P,PI,1.38);// along the cloister the camera waits at its east end and they walk toward it; once they are out in the quad it follows behind (kept off the cloister's back wall)
  cam(()=>{const h=p.h,k=smooth(20.8,18.6,p.y),F={eye:[.5,22.55,2.05],at:[p.x,p.y,1.25]},B={eye:[p.x-Math.sin(h)*2.9,Math.min(22.9,p.y-Math.cos(h)*2.9),2.5],at:[p.x+Math.sin(h)*2.6,p.y+Math.cos(h)*2.6,1.0]};
   return {eye:F.eye.map((v,i)=>mix(v,B.eye[i],k)),at:F.at.map((v,i)=>mix(v,B.at[i],k)),fov:.95}},estab?3.6:.6);estab=0;
  keysIn();if(KY&&KY.back){const who=['CHARLIE','DARIUS','SEBASTIAN','THEO'];who.forEach((n,i)=>{KY.back[i].hold(p,{grip:'side',off:[.0,.02*i,-.01*i]});$S.after(1600+i*2300,()=>cs.skipped?KY.back[i].hide():KY.back[i].pass(F[n],{grip:'show',secs:.7}).then(()=>{KY.back[i].hold(F[n],{grip:'side'});$S.after(2500,()=>KY.back[i].hide())}))})}
  await K.talk('sun-keys-back',F,{main:'CHARLIE'});K.clock(10,45);if(cs.skipped&&KY&&KY.back)KY.back.forEach(k=>k.hide());   // the keys are back with their owners
  // they go back toward North Hall; he goes on through the arch
  for(const n in F)go(F[n],[[F[n].x-1.5,F[n].y+3],[-18.5,1.0]],-PI/2,1.3).then(()=>F[n].gone=1);
  stop(p);camBack(1.4);director.hushed=false;if(!VERA)scenes.yard.byCar=true;cs.end();$S.save()}
 async function veraTalk(){const cs=CUT('sun-vera-steps');director.hushed=true;K.hush();const p=Y.player;stop(p);lock=null;
  // a two-shot from the car park side: he stops a step in front of her, the camera beside them
  const f=[Math.sin(VSPOT[2]),Math.cos(VSPOT[2])],r=[f[1],-f[0]],E=[VSPOT[0]+f[0]*1.25,VSPOT[1]+f[1]*1.25],M=[(VSPOT[0]+E[0])/2,(VSPOT[1]+E[1])/2];
  go(p,[E],VSPOT[2]+PI,1.1);VERA.home=Math.atan2(E[0]-VERA.x,E[1]-VERA.y);
  cam({eye:[M[0]+r[0]*2.7-f[0]*.5,M[1]+r[1]*2.7-f[1]*.5,1.62],at:[M[0],M[1],1.32],fov:.8},1.4);
  await K.talk('sun-vera-steps',{VERA},{main:'VERA',side:.55,cue:{dust(){VERA.home=Math.atan2(p.x-VERA.x,p.y-VERA.y)},'vera-helmet-on'(){helmetOn=1;holdHelmet()}}});
  // she goes off toward the Lodge Gate and the redwoods, where the motorcycle is; Emmett leaves the Porsche running and walks back up to the school
  go(VERA,[[-2.4,-33],[2.2,-45],[1.6,-56.5],[2.4,-64]],PI,1.35).then(()=>{VERA.gone=1;helmet.x=-90;helmet.model=Y.carModel(helmet)});
  camBack(1.4);director.hushed=false;scenes.yard.byCar=true;if(cs.skipped&&!helmetOn){helmetOn=1;holdHelmet()}cs.end();$S.save()}
 // the road out: from his bay, round the turning circle and out by the Lodge Gate (courtyard/layout.js: PORSCHE, GY)
 const ROAD=[[-11,-48.6],[-8.8,-48.6],[-6.3,-49.1],[-3.6,-50.5],[-1.5,-52.6],[-.4,-55.2],[0,-58],[0,-63],[0,-70]];
 const curve=(()=>{const P=[];for(let i=0;i<ROAD.length-1;i++){const a=ROAD[Math.max(0,i-1)],b=ROAD[i],c=ROAD[i+1],d=ROAD[Math.min(ROAD.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);P.push([f(0),f(1)])}}P.push(ROAD[ROAD.length-1]);
  const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return {len:S[S.length-1],at(s){s=Math.max(0,Math.min(S[S.length-1]-1e-3,s));let i=S.findIndex(v=>v>s);if(i<1)i=1;const k=(s-S[i-1])/(S[i]-S[i-1]||1);return [mix(P[i-1][0],P[i][0],k),mix(P[i-1][1],P[i][1],k)]}}})();
 // the 911 is drawn where EnterCar's body matrix puts it: it is moved by moving that, its door (shut), its lamps, and him in it
 function startDrive(){const C=Y.CAR,p=Y.player;if(!C||driving)return;const loc=(x,y)=>C.local(x,y);
  driving={s:0,v:0,t:0,h0:PI/2,lights:C.lights.map(l=>[...loc(l.p[0],l.p[1]),l.p[2]]),glows:C.glows.map(g=>[...loc(g.p[0],g.p[1]),g.p[2]]),me:[...loc(p.x,p.y)],dh:p.h-PI/2};
  // if Vera is still on her way out by the Lodge Gate, she steps off the road beside it and watches him go
  if(VERA&&!VERA.gone){const w=walks.find(w=>w.k===VERA);if(w&&VERA.y>-52){w.pts=[[3.3,-53.2]];w.h=-PI/2;w.done=()=>{}}}
  const S=snd();if(S&&S.vehicle&&S.vehicle.use){try{S.vehicle.use('flat6')}catch(e){}}if(engine){engine.stop(.6);engine=null}}
 function stepDrive(dt){const d=driving,C=Y.CAR,p=Y.player;if(!d||!C)return;d.t+=dt;const top=d.t<.6?0:Math.min(9,1.2+d.s*.35);d.v+=Math.max(-6*dt,Math.min(2.2*dt,top-d.v));d.s+=d.v*dt;
  const a=curve.at(d.s-1.2),b=curve.at(d.s+1.2),c=curve.at(d.s),h=Math.hypot(b[0]-a[0],b[1]-a[1])>.3?Math.atan2(b[0]-a[0],b[1]-a[1]):d.h0,x=c[0],y=c[1];d.h0=h;d.x=x;d.y=y;
  const ch=Math.cos(h),sh=Math.sin(h),W=(u,v)=>[x+u*ch+v*sh,y-u*sh+v*ch],M=[ch,-sh,0,0,sh,ch,0,0,0,0,1,0,x,y,0,1];C.model.body.set(M);C.model.door.set(M);
  C.lights.forEach((l,i)=>{const q=d.lights[i],w=W(q[0],q[1]);l.p[0]=w[0];l.p[1]=w[1]});C.glows.forEach((g,i)=>{const q=d.glows[i],w=W(q[0],q[1]);g.p[0]=w[0];g.p[1]=w[1]});
  const m=W(d.me[0],d.me[1]);p.x=m[0];p.y=m[1];p.h=h+d.dh;
  const S=snd();if(S&&S.vehicle&&S.vehicle.update)try{S.vehicle.update({rpm:900+d.v*420,throttle:d.v<top?.45:.1,speed:d.v,gear:1})}catch(e){}
  // the camera: behind the car as it pulls out, then up over the car park until the Lodge Gate and the lane into the redwoods fill the picture
  const k=smooth(.4,6.2,d.t),e0=W(3.0,4.6),a0=W(0,.4),eye0=[e0[0],e0[1],1.45],eye1=[-5.6,-40.5,8.6],at0=[a0[0],a0[1],.8],at1=[.4,-63,1.4],l=(u,v)=>u.map((q,i)=>q+(v[i]-q)*k);
  Y.free={eye:l(eye0,eye1),at:l(at0,at1),fov:mix(.95,.78,k)}}
 const drove=()=>!!driving&&driving.t>7.2;

 // ================= what he is after =================
 let shown='';
 function aim(a,p){const n=a.name,st=stp();if(waking||director.hushed||$S.busy)return null;
  if(st==='sun-wake'){const O_='Pembroke\u2019s office \u00b7 across the quad, by the cloister';
   if(n==='room')return [O_,D.r7&&D.r7.d.isOpen?null:[4.1,5.4,2.1],'Door'];
   if(n==='hall')return p.z<-1.6?[O_,[H.OUTX,H.YE,H.FL+2.4],'Front doors']:[O_,[-6.35,-2.2,H.FL+2.4],'Stairs'];
   if(n==='yard')return [O_,[-11,22.4,2.4],'The bench'];return [O_,null]}
  if(st==='damage-control'){
   if(game==='door')return n==='yard'?['Get into Pembroke\u2019s office \u00b7 the door is open',[-6.6,23.6,2.5],'Office']:['Get under the desk before he comes in',[4.7,1.2,1.1],'Desk'];
   if(game==='out')return ['Back in by the side door \u00b7 Elliot left it on the latch',[-7.95,23.6,2.3],'Side door'];
   if(game==='turns'&&under)return ['Swap your friends\u2019 keys \u00b7 '+nKeys()+' of 5',null];
   if(!said('sun-bench'))return ['Pembroke\u2019s office \u00b7 the bench outside',n==='yard'?[-11,22.4,2.4]:null,'The bench'];
   return null}
  if(st==='sun-car-park'){if(n!=='yard')return null;if(!said('sun-keys-back'))return null;
   if(!said('sun-vera-steps')&&VERA&&!VERA.gone)return ['The Porsche \u00b7 student car park',p.y>-23?[0,-20,3.2]:[VERA.x,VERA.y,2.05],p.y>-23?'The arch':'Vera'];
   return Y.CAR&&Y.CAR.busy||driving?null:['The Porsche \u00b7 it\u2019s running',[-10.9,-48.2,1.75],'Porsche']}
  return null}

 // ================= hooks =================
 const isSun=id=>id&&(id.startsWith('sun-')||id==='damage-control');
 HOOKS.connect.push((leaf,id)=>{if(!isSun(id))return;sid=id;leaf_=leaf;R=at('room');H=at('hall');Y=at('yard');O=at('office');
  if(Y&&O){const OE=scenes.office,a=leaf(OE,O.LEAF,[5.155,6.4375],1.75),b=leaf(OE,OE.SIDE,[6.445,6.4375],1.6);
   DO=door(doorway('office',{env:scenes.yard,x:-6.6,y:23.76,z:0,h:0},{env:OE,x:4.7,y:6.4,z:0,h:PI},{half:.46,top:2.1}),a,a,{time:.9});DO.d.quad=[-6.6,23.555,.46,2.1];
   DS=door(doorway('side',{env:scenes.yard,x:-7.95,y:23.76,z:0,h:0},{env:OE,x:6.05,y:6.4,z:0,h:PI},{half:.40,top:1.95}),b,b,{time:.8});DS.d.quad=[-7.95,23.555,.40,1.95];
   officeCast()}});
 HOOKS.crossed.push((d,from,to)=>{if(!on())return false;const n=to.name;
  scene13(n==='yard'?'campus-night':n==='hall'?'dorm-hall':'dorm-night',{fade:2});
  if(n==='yard'&&stp()==='sun-wake')$S.mission.objective(null);
  if(n==='office'&&game==='door'){inside=true;benedict()}
  if(n==='office'&&(crawl||game==='out'))crawlIn();   // by E, or on his own through the side door once it is open
  if(n==='yard'&&outSide){outSide=false;inside=false;if(game==='window'){game='done';afterOffice()}else{game='out';outInCloister()}}
  return true});
 function left(k,a){const n=a.name;if(k==='r7')return n==='hall';if(k==='out')return n==='yard';return false}
 // Father Benedict keeps the Headmaster talking in the cloister: their words come through the door while he looks for somewhere to be
 function benedict(){const L=(DT.dialogue['sun-benedict']||[]).filter(l=>l.text);let t=600;for(const l of L){const w=({'FATHER BENEDICT':'FATHER BENEDICT',PEMBROKE:'PEMBROKE'})[l.who]||l.who;K.say(w,l.text,t);t=300}flag('dlg.sun-benedict',1);
  $S.after(1200,()=>{if(DO.to&&!under){DO.swing(0);doorSound('close',{gain:.3})}});for(const k of [PEM_Y,BEN_Y])k.gone=0}
 // the bench: the talk, Theo's plan, then Theo opens the door
 async function bench(){const cs=CUT('sun-bench');game='bench';director.hushed=true;const p=Y.player;go(p,[[-12.75,22.3]],1.16,1.2).then(()=>lock=[p.x,p.y]);cam({eye:[-8.75,20.75,1.62],at:[-11.5,23.0,.98],fov:.9},1.6);await wait(900);
  if(stp()==='sun-wake')$S.goal();K.clock(10,0);
  await K.talk('sun-bench',QY,{main:'JULIAN',cue:{'elliot-waves'(){pose(QY.ELLIOT,'sittalk')}}});
  keysIn();
  await K.talk('sun-plan',QY,{main:'THEO',cue:{'theo-keys'(){pose(QY.THEO,'sittalk');if(!KY||!KY.old)return;const T=QY.THEO;p.h=Math.atan2(T.x-p.x,T.y-p.y);KY.old.hold(T,{grip:'show'});if(cs.skipped){KY.old.hide();return}KY.old.pass(p,{grip:'show',secs:.8}).then(()=>{$S.after(2600,()=>KY.old.hide())});
    cam(Hold.beat({x:(T.x+p.x)/2,y:(T.y+p.y)/2,z:.98},{eye:[-8.75,20.75,1.62],dist:1.7,up:.35,fov:.6}),.9);$S.after(2600,()=>cs.skipped||cam({eye:[-8.75,20.75,1.62],at:[-11.5,23.0,.98],fov:.9},1.2))}}});
  // Theo gets up and opens it for him
  const T=QY.THEO;await go(T,[[-10.0,22.4],[-7.3,22.55]],0,1.3);DO.swing(1);doorSound('open',{gain:.45});go(T,[[-5.75,22.7]],-PI/2,.9);
  lock=null;camBack(1.3);director.hushed=false;game='door';cs.end();$S.save()}
 function afterOffice(){const p=Y.player;go(p,[[-6.6,22.6]],PI,1.0);DO.swing(0);doorSound('close',{gain:.5});
  // the office gives its memory back once its door is shut
  $S.after(1500,()=>{if(scenes.office&&!DO.d.isOpen){freeScene(scenes.office);O=null}});$S.after(400,keysBack)}

 // Saturday's end card ("Enter · Sunday morning") starts Sunday on this same page: Sign13 only enters the step, and this page sets its scenes up as it loads,
 // so it loads again at sun-wake (the card is already black, and the end= that would bring the card back is taken off the address)
 $S.on&&$S.on('step',s=>{if(s&&['sun-wake','damage-control','sun-car-park'].includes(s.id)&&window.ready===true&&!director.sun){history.replaceState(null,'',location.href.replace(/([#&])end=[^&]*&?/,'$1'));location.reload()}});
 let cWas=false;
 HOOKS.step.push((dt,a,p)=>{if(!on())return;const s=a.scene,n=a.name;K.pads();K.stepBark(dt);if(n!=='office')hud.style.opacity=0;if(KY)Hold.step(dt);
  // C crouches, as in the faculty mail (saturday.js), in the quad and the office
  const kc=!!(s.keys&&s.keys.KeyC);if(kc&&!cWas&&(n==='yard'||n==='office')&&!under&&!crawl&&!director.hushed)p.crouch=!p.crouch;cWas=kc;
  if(lid<1||lidTo<1){lid+=(lidTo-lid)*ease(3.4,dt);if(lidTo===1&&lid>.985)lid=1;lids(lid)}
  if(dawn>=0&&scenes.room){dawn+=dt;scenes.room.hour=7.4+2.3*smooth(0,3.2,dawn);if(dawn>3.4)dawn=-1}
  if(lock&&!walking(p)){p.x=lock[0];p.y=lock[1];p.v=p.vx=p.vy=0}
  stepWalks(dt);stepCam(dt);
  for(const G of [B,QY])for(const k in G||{}){const c=G[k];if(c.mixT<1)c.mixT=Math.min(1,c.mixT+dt/.45);if(!walking(c)&&c.home!==undefined&&!/^sit/.test(c.clip))c.h+=wrap(c.home-c.h)*ease(4,dt)}
  if(PEM&&!walking(PEM))PEM.h+=wrap(PEM.home-PEM.h)*ease(3.2,dt);if(VERA&&!walking(VERA))VERA.h+=wrap(VERA.home-VERA.h)*ease(3,dt);
  if(!waking&&!shot&&!s.free)K.facing(dt,p,s);
  if(Y){Y.swing.office=DO?DO.la.a:0;Y.swing.side=DS?DS.la.a:0;holdHelmet()}
  if(n==='room')room(dt,p);else if(n==='hall')hall(dt,p);else if(n==='office')office(dt,p);else if(n==='yard')yard(dt,p);
  const g=aim(a,p),[m0,m1]=K.marks;if(!(n==='office'&&under))K.mark(m1);if(g){if(g[0]!==shown||$S.mission._obj!==g[0]){shown=g[0];$S.mission.objective(g[0])}K.mark(m0,g[1],g[2])}else K.mark(m0);
  const T=$S.time.label(),pl=s.$('place');
  if(n==='room'){const e=s.$('now');if(e)e.textContent=T}else if(n==='yard'||n==='office'){const w=n==='office'?'<b>Pembroke\u2019s office</b>The cloister \u00b7 Sunday '+T:'<b>Redwood Academy</b>'+yardWhere(p)+' \u00b7 Sunday '+T;if(pl&&pl.dataset.w!==w){pl.dataset.w=w;pl.innerHTML=w}const gl=s.$('goal');if(gl)gl.textContent=''}});

 function room(dt,p){K.showTip(null);if(waking){p.v=p.vx=p.vy=0;return}
  if(D.r7&&!D.r7.to&&far2(p,4.1,5.5)<1.5&&scenes.hall&&!scenes.hall.open.length){D.r7.d.shut=false;D.r7.swing(1);doorSound('open',{gain:.45})}}
 function hall(dt,p){const o=D.out;K.showTip(null);
  if(p.z<-1.2&&!director.down){director.down=1;prepareYard()}
  // 207 shut behind him and him downstairs: the room gives its memory back
  if(p.z<-1.6&&scenes.room&&D.r7&&!D.r7.d.isOpen&&!D.r7.to){delete D.r7;freeScene(scenes.room);R=null}
  if(o){const r=far2(p,H.OUTX,H.YE),level=p.z<-2;if(!o.to&&r<2.6&&level&&!scenes.hall.open.length){o.swing(1);doorSound('open',{heavy:true,gain:.6})}}}
 function yard(dt,p){
  for(const k of Y.chars)if(k!==p&&!k.gone&&!(k===VERA)){const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy);if(d<.5&&d>1e-3&&!walking(p)){p.x+=dx/d*(.5-d);p.y+=dy/d*(.5-d)}}
  if(D.out&&D.out.to&&far2(p,-22,0)>4)D.out.swing(0);
  let t=null;const st=stp();
  if(st==='sun-wake'&&!game&&far2(p,-11,22.2)<3.2&&!$S.busy)bench();
  else if(st==='damage-control'){
   if(!game&&!$S.busy){if(far2(p,-11,22.2)<3.4)bench()}
   if(game==='door'&&DO&&!DO.to&&far2(p,-6.6,23.2)<1.6)t=['Open the door',()=>{DO.swing(1);doorSound('open',{gain:.4})}];
   if(game==='out'&&!crawl&&DS&&far2(p,-7.95,23.2)<1.5)t=['Crawl back in \u00b7 while '+next().charAt(0)+next().slice(1).toLowerCase()+' talks',()=>sideIn()];
   if(game==='door'&&PEM_Y&&!PEM_Y.gone)PEM_Y.home=Math.atan2(BEN_Y.x-PEM_Y.x,BEN_Y.y-PEM_Y.y)}
  else if(st==='sun-car-park'){
   if(VERA&&!VERA.gone&&!said('sun-vera-steps')&&said('sun-keys-back')&&!director.hushed&&far2(p,VERA.x,VERA.y)<3.4)veraTalk();
   if(EMM&&!EMM.gone&&said('sun-vera-steps')&&!walking(EMM)&&far2(p,EMM.x,EMM.y)<7){go(EMM,[[-7.2,-43.5],[-3.2,-36],[-1.2,-29.5],[-.8,-21]],0,1.35).then(()=>EMM.gone=1)}
   const C=Y.CAR;if(C&&C.state==='seated'&&C.t>1.0&&!driving)startDrive();stepDrive(dt);
   // by daylight the lamps read as lit glass, not glare: their halos are held low, as on the day pages
   // (the lens glows by lit.head, which EnterCar eases back up every update: so it is held down inside the update, before the yard reads it)
   if(C&&!C.dayLamps){C.dayLamps=1;for(const g of C.glows)g.full=g.full.map(v=>v*.35);const u=C.update;C.update=function(...a){const r=u.apply(this,a);if(C.lit.head>.22)C.lit.head=.22;return r}}
   if(engine&&!driving){const d=far2(p,-11,-48.6);engine.update({rpm:900,throttle:0,gain:Math.max(.04,.5-d*.012),pan:0})}}
  K.showTip(shot||director.hushed?null:t)}
 // under the desk: choose, let him talk, swap; Pembroke's attention every frame
 function office(dt,p){let t=null;const st=stp();
  if(game==='door'&&!under){p.crouch=!!p.crouch;if(far2(p,4.7,1.3)<1.25)t=['Get under the desk',()=>{goUnder();$S.after(900,carpet)}]}
  if(under||game==='turns'&&crawl){p.gone=under?1:0}
  const showHud=game==='turns'&&under;hud.style.opacity=showHud?1:0;
  if(game==='turns'){
   // what he is doing with his feet: the words say it before it matters
   att.t+=dt;if(att.s==='on'){glance-=dt;if(glance<=0&&talkOn){att={s:'warn',t:0,who:att.who}}}
   if(att.s==='warn'&&att.t>.9){att={s:'look',t:0,who:att.who};PEM.home=Math.atan2(TRAY[0]-PEM.x,TRAY[1]-PEM.y)}
   if(att.s==='look'&&att.t>1.3){const w=att.who;att={s:'on',t:0,who:w};if(w)PEM.home=Math.atan2(B[w].x-PEM.x,B[w].y-PEM.y);glance=99}
   if(att.s==='glass'&&att.t>2.6){const w=att.who;att={s:'on',t:0,who:w};PEM.home=Math.atan2(B[w].x-PEM.x,B[w].y-PEM.y)}
   if(att.s==='back'&&att.t>att.dur){att={s:'desk',t:0,who:null};PEM.home=PI;pace()}
   if(att.s==='on'&&att.who&&!walking(PEM))PEM.home=Math.atan2(B[att.who].x-PEM.x,B[att.who].y-PEM.y);
   const watching=att.s==='desk'||att.s==='look',k=talkOn?keyFor(talkOn):-1,held=!!(O.keys.KeyF||O.keys.KeyR);
   if(under&&held&&watching){if(caught<2)caughtNow();else hand=0}
   else if(under&&held&&k>=0&&(att.s==='on'||att.s==='glass'||att.s==='turn'&&att.t>.6||att.s==='warn'||att.s==='back')){hand+=dt/2.3;if(hand>=1){hand=0;keys[k]=1;flag('sun.keys',nKeys());if(KY&&KY.set){const q=OLDAT(k);KY.set[k].move({x:KNEE[0],y:KNEE[1],z:.4,h:0},{secs:.35}).then(()=>KY.set[k].hide());KY.swap[k].put({...q,z:q.z+.06}).move(q,{secs:.3})}const s=snd();s&&s.step&&s.step('wood',.25,0);$S.sfx&&$S.sfx('ok')}}
   if(!held)hand=Math.max(0,hand-dt*.15);
   // the words at the bottom
   if(showHud){const who=att.who?att.who.charAt(0)+att.who.slice(1).toLowerCase():'';
    const e=att.s==='desk'?'Pembroke is watching the desk':att.s==='look'?'He\u2019s looking at the desk \u00b7 hands down':att.s==='warn'?'Hm. \u00b7 He\u2019s turning':att.s==='back'?'He\u2019s coming back round':att.s==='glass'?'He\u2019s looking at himself in the bookcase':'Turned to '+who;
    setText(eyeEl,e);eyeEl.className='eye'+(att.s==='look'||att.s==='desk'?' look':att.s==='warn'||att.s==='back'?' warn':'');
    setText(keysEl,FRIENDS.map((n,i)=>'<span class="'+(keys[i]?'got':'')+'">'+n.charAt(0)+n.slice(1).toLowerCase()+'</span>').join(''));handEl.style.width=(hand*100).toFixed(1)+'%';
    setText(howEl,talkOn?(k>=0?'<b>F</b>hold to swap '+(FRIENDS[k].charAt(0)+FRIENDS[k].slice(1).toLowerCase())+'\u2019s key \u00b7 let go when he turns':'All five swapped'):'<b>\u2190</b><b>\u2192</b>choose shoes \u00b7 <b>E</b>let him talk')}
   // between talks: choose a pair of shoes
   if(under&&!talkOn&&att.s==='desk'&&!$S.busy){const kk=O.keys,l=kk.KeyA||kk.ArrowLeft,r=kk.KeyD||kk.ArrowRight;if(l&&!office.l)sel=(sel+6)%7;if(r&&!office.r)sel=(sel+1)%7;office.l=l;office.r=r;
    const c=B[ORDER[sel]],nm=ORDER[sel].charAt(0)+ORDER[sel].slice(1).toLowerCase();K.mark(K.marks[1],[c.x,c.y,.42],nm);t=['Let '+nm+' talk',()=>turn(ORDER[sel])]}
   else K.mark(K.marks[1]);
   // the script has him caught twice: a careful player is caught anyway, by the loafers, as Pembroke comes round after the second and the fourth key
   if(under&&!talkOn&&att.s==='back'&&att.t>.5&&(nKeys()>=2&&caught<1||nKeys()>=4&&caught<2))caughtNow();
   if(nKeys()>=5&&!talkOn&&att.s==='desk'&&under)windowNow()}
  K.showTip(t)}

 // ================= where the page begins (main.js) =================
 const director_crane=director.crane;
 director.crane=function(dt){if(!this.sun)return director_crane.call(this,dt);this.cr=this.cr||{t:0};this.cr.t=drove()?99:0};
 function begin(id){director.day=true;director.tux=0;sid=id;R=at('room');H=at('hall');Y=at('yard');O=at('office');
  if(Y){yardDay();Y.ENV.stay=()=>!drove();veraIn()}if(H)hallDay();
  if(O){scenes.office.hour=10.2;scenes.office.mate=1;O.reset();O.rise=1;O.player.mixk=1}
  if(id==='sun-wake'){scenes.room.hour=22.6334;scenes.room.mate=1;R.reset();R.rise=0;onBench();scene13('dorm-night',{fade:2});return scenes.room}
  if(id==='damage-control'){onBench();Object.assign(Y.player,{x:-11,y:19.5,z:0,h:0});Y.cam={camX:-11,camY:19.5,camYaw:0,camPitch:.08};scene13('campus-night',{fade:2});return scenes.yard}
  // sun-car-park: outside his door in the cloister, the four with him. The page opens on the car park itself (fix-school-2: its first frame was the quad), seen from over the
  // south range: the Porsche running in its bay, Vera by the wall; then the camera comes back over the quad to the five in the cloister as the keys go back.
  // Resumed after the keys are back, he starts under the arch, looking down the car park.
  if(!said('sun-keys-back')){Object.assign(Y.player,{x:-6.6,y:22.6,z:0,h:PI});Y.cam={camX:-6.6,camY:22.6,camYaw:PI,camPitch:.08};Y.free={eye:[-1.5,-29.5,21],at:[-8.6,-46.5,.6],fov:.85};estab=1;$S.after(2800,keysBack)}
  else{for(const n of ORDER)QY[n].gone=1;Object.assign(Y.player,{x:-1,y:-17.5,z:0,h:PI});Y.cam={camX:-1,camY:-17.5,camYaw:PI,camPitch:.08}}
  startEngine(.08);
  scene13('campus-night',{fade:2});return scenes.yard}
 HOOKS.start.push(id=>{if(id==='sun-wake'&&active===scenes.room)wake()});
 return {begin,left,get game(){return game},get keys(){return keys.slice()},get att(){return att.s},get caught(){return caught},get under(){return under},get driving(){return driving},get shot(){return shot},get B(){return B},get PEM(){return PEM},get QY(){return QY},get VERA(){return VERA},
  cam,VO,V7,turn,goUnder,carpet,caughtNow,windowNow,keysBack,startDrive,set sel(v){sel=v},_hand:v=>{hand=v}}})();
window.Sunday=Sunday;
