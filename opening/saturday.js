// ---------- Saturday, 9:30 to 11:00 AM (writing/saturday/SCRIPT.md): he wakes in Room 207, gets the group essay from under Gus, slips it into the faculty mail, and Tripp is on the grass ----------
// The steps sat-morning and sat-quad (systems/saturday.js). The same school, doors and walk as on Friday (main.js), with director.sat set: he is in last night's clothes, the hall and the quad have
// other people, and nothing of Friday's afternoon runs. The words on the screen, the talks and the E key are afternoon.js's (Afternoon.kit).
// Flags: sat.essay (he has it), sat.mailed (it is in the pile), dlg.<id>. Loaded again half way he stands where the last of these left him.
const Saturday=(()=>{
 const K=Afternoon.kit,{far2,ease,said}=K,DT=window.Sign13Data,flag=(k,v)=>v===undefined?!!$S.flag(k):($S.flag(k,v),$S.save()),on=()=>!!director.sat&&!director.bt&&!director.satEnd,mix=(a,b,k)=>a+(b-a)*k,wait=ms=>$S.cutscene.wait(ms);
 // skip-onfoot: the scripted beats below are cutscenes (Sign13.cutscene). A tap of Esc fast-forwards one: its waits end at once, walks and the camera arrive, the lines are skipped (cues still fire)
 const CUT=label=>$S.cutscene.begin({label}),FF=()=>$S.cutscene.skipping;
 $S.on('cutscene:skip',()=>{if(!on())return;stepWalks(0);if(shot)shot.t=shot.dur});   // at the tap itself: every walk arrives, the camera move ends
 let R=null,H=null,W=null,Y=null,leaf_=null;
 const look=(S,n,as)=>({...S.castLook(n),as:as||n.replace('_night','')}),put=(S,list,n,as,x,y,h,clip,o)=>{const k=Object.assign(S.makeChar(x,y,h,look(S,n,as)),{home:h,clip,still:1,led:1},o);for(const l of list)l.push(k);return k};
 const pose=(k,clip)=>{if(k.clip!==clip)Object.assign(k,{clip0:k.clip,idle0:k.idle,clip,idle:0,mixT:0})};

 // ---------- people who walk somewhere ----------
 const walks=[];
 function go(k,pts,h,v=1.25){return new Promise(done=>{const i=walks.findIndex(w=>w.k===k);if(i>=0)walks.splice(i,1);if(/^sit/.test(k.clip))pose(k,'idle');walks.push({k,pts:pts.slice(),h,v,done,s:k.v||0,t:0,snap:FF()})})}
 function stepWalks(dt){for(const w of [...walks]){if(w.snap||FF()){const k=w.k,q=w.pts[w.pts.length-1];k.x=q[0];k.y=q[1];if(w.h!==undefined)k.h=k.home=w.h;k.v=0;walks.splice(walks.indexOf(w),1);w.done();continue}const k=w.k,q=w.pts[0],dx=q[0]-k.x,dy=q[1]-k.y,d=Math.hypot(dx,dy),end=w.pts.length<2,t=wrap(Math.atan2(dx,dy)-k.h);if(k.clip==='talk')pose(k,'idle');
   k.h+=Math.max(-4*dt,Math.min(4*dt,t));const top=typeof w.v==='function'?w.v():w.v;w.s+=((end?Math.min(top,d*2.4+.12):top)*Math.max(.05,Math.cos(t))-w.s)*ease(6,dt);k.v=w.s;const m=Math.min(d,Math.max(0,w.s)*dt);w.t+=dt;k.x+=Math.sin(k.h)*m;k.y+=Math.cos(k.h)*m;
   if(d<(end?.09:.38)||w.t>(w.pts.length>3?60:14)&&(w.t=0,true)){w.pts.shift();if(!w.pts.length){k.v=0;if(w.h!==undefined)k.home=w.h;walks.splice(walks.indexOf(w),1);w.done()}}}}
 const walking=k=>walks.some(w=>w.k===k);

 // ---------- a camera that travels: from where it is to a place, or back to him ----------
 let shot=null,lock=null;                 // lock: he stands where he is while the picture is elsewhere
 const cam=(v,dur=1.6)=>{if(FF())dur=1e-3;const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:v,t:0,dur}},camBack=(dur=1.2)=>{if(FF())dur=1e-3;shot={s:active.scene,a:active.scene.free,b:null,t:0,dur}};
 function stepCam(dt){if(!shot)return;const c=shot,s=c.s,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);if(!c.a){shot=null;return}c.t+=dt;if(FF())c.t=Math.max(c.t,c.dur);const k=smooth(0,1,c.t/c.dur);let b=typeof c.b==='function'?c.b():c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
  s.free={eye:m(c.a.eye,b.eye,k),at:m(c.a.at,b.at,k),fov:mix(c.a.fov,b.fov||.95,k)};if(c.t>=c.dur&&typeof c.b!=='function'){shot=null;if(!c.b)s.free=null}}

 // ---------- words of its own: his eyelids, and Gus's breath ----------
 K.host.insertAdjacentHTML('beforeend',`<style>#afternoon>.lids{position:absolute;inset:0;opacity:0}
#afternoon>.breath{position:absolute;left:50%;bottom:23%;width:7.5em;height:7.5em;margin-left:-3.75em;opacity:0;transition:opacity .25s;font-size:clamp(10px,1.1vw,15px)}
#afternoon>.breath i{position:absolute;inset:0;border-radius:50%;border:2px solid #c9a24a;box-shadow:0 0 .5em #000}#afternoon>.breath u{position:absolute;inset:0;border-radius:50%;background:#c9a24a55;border:1px solid #eadfc4aa}
#afternoon>.breath b{position:absolute;left:-4em;right:-4em;top:110%;text-align:center;font-weight:normal;letter-spacing:.14em;text-transform:uppercase}</style><div class="lids"></div><div class="breath"><i></i><u></u><b></b></div>`);
 const lidEl=K.host.querySelector('.lids'),brEl=K.host.querySelector('.breath'),brIn=brEl.querySelector('u'),brTx=brEl.querySelector('b');
 // o: 0 shut, 1 wide open. The edges are soft, and curve a little
 function lids(o){if(o>=1){lidEl.style.opacity=0;return}const h=1+o*o*130,s=16+o*16;lidEl.style.opacity=1;lidEl.style.background=`radial-gradient(ellipse 130% ${h.toFixed(2)}% at 50% 50%,#0000 0%,#0000 ${(100-s).toFixed(1)}%,#050304 100%)`}
 const held=()=>{const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);return K.held||!!(g&&g.buttons[0]&&g.buttons[0].pressed)};

 // a box in any direction, for a leaf (the few things that are carried about): c its middle, X Y Z its half sides
 function slab(V,c,X,Y_,Z,k,uv=[0,0,1,1]){for(const [A,B,N] of [[X,Y_,Z],[Y_,Z,X],[Z,X,Y_]])for(const g of [-1,1]){const l=Math.hypot(...N),n=N.map(v=>v*g/l),P=(a,b)=>c.map((v,i)=>v+N[i]*g+A[i]*a*g+B[i]*b);
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V.push(...P(a,b),...n,uv[0]+(uv[2]-uv[0])*(a+1)/2,uv[1]+(uv[3]-uv[1])*(b+1)/2,k)}return V}
 const hide=(env,l)=>{const i=env.leaves.indexOf(l);if(i>=0)env.leaves.splice(i,1)},show=(env,l)=>{if(!env.leaves.includes(l))env.leaves.push(l)};
 const shift=(l,d)=>{l.at??=new Float32Array(l.v);for(let i=0;i<l.v.length;i+=9)for(let j=0;j<3;j++)l.v[i+j]=l.at[i+j]+d[j];l.turned=undefined};

 // ================= Room 207: four faces and a ruler =================
 const V={pillow:{eye:[2.60,.60,.98],at:[4.02,3.2,1.42],fov:.98},faces:{eye:[2.52,.70,.98],at:[3.80,1.74,1.50],fov:1.10},all:{eye:[2.42,4.35,1.72],at:[3.45,1.20,1.02],fov:.98}};
 const SPOT={THEO:[3.56,1.02,-1.2],CHARLIE:[3.62,1.68,-1.95],JULIAN:[4.55,1.50,-1.6],SEBASTIAN:[3.74,2.42,-2.45]},AFTER={THEO:[4.95,4.52,-2.4],JULIAN:[4.55,1.18,-.9],SEBASTIAN:[3.62,1.02,.2]};
 let B=null,ruler=null,waking=false,dawn=-1,lid=1,lidTo=1;
 function friends(){if(B)return;const L=[R.npcs,R.chars];B={CHARLIE:R.npcs[0]};B.CHARLIE.led=1;for(const [k,n] of [['THEO','theo_night'],['JULIAN','julian_night'],['SEBASTIAN','sebastian_night']])B[k]=put(R,L,n,k.toLowerCase(),4.1,6.6,PI,'idle',{gone:1})}
 const stand=S=>{for(const k in S){const [x,y,h]=S[k];Object.assign(B[k],{x,y,h,home:h,gone:0,v:0,clip:'idle'})}};
 const roomTalk=(id,cue={})=>{const quiet=()=>{for(const k in B)pose(B[k],/^sit/.test(B[k].clip)?'sit':'idle')};return $S.dialogue.play(id,{onLine(who,l){if(l&&l.cue&&cue[l.cue]){cue[l.cue]();return}quiet();const n=B[who];if(n)pose(n,/^sit/.test(n.clip)?'sittalk':'talk')}}).then(quiet)};
 async function wake(){const cs=CUT('sat-wake'),p=R.player;waking=true;director.hushed=true;$S.mission.objective(null);R.free=V.pillow;p.gone=1;scenes.room.hour=5.5;dawn=0;lid=.02;lidTo=.30;Object.assign(B.CHARLIE,{x:5.34,y:1.5,h:-PI/2,home:-PI/2,clip:'sit'});
  // the dark goes gray, then gold; the door; feet
  await wait(4300);D.r7.swing(1);doorSound('open',{gain:.3});
  const in_=k=>{Object.assign(B[k],{gone:0,x:4.1,y:6.3});return go(B[k],[[4.1,5.1],[4.12,3.4],SPOT[k]],SPOT[k][2],1.35)},A=[in_('THEO')];await wait(1150);A.push(in_('JULIAN'));A.push(go(B.CHARLIE,[[4.7,1.95],SPOT.CHARLIE],SPOT.CHARLIE[2],1.1));await wait(1150);A.push(in_('SEBASTIAN'));await Promise.all(A);
  const tap=()=>{const s=sound();for(const t of [0,230])$S.after(t,()=>s&&s.step&&s.step('wood',1,0))};
  await roomTalk('sat-wake',{ruler(){show(scenes.room,ruler);tap();cam(V.faces,1.2)},'eyes-open'(){lidTo=1}});
  $S.after(5200,()=>hide(scenes.room,ruler));
  await roomTalk('dorm-saturday');p.gone=0;R.reset();cam(V.all,2.2);
  await roomTalk('sat-essay');flagAll();
  for(const k in AFTER)go(B[k],k==='THEO'?[[4.1,3.3],AFTER[k]]:[AFTER[k]],AFTER[k][2],1.1);go(B.CHARLIE,[[4.75,1.7],[5.3,1.5]],-PI/2,1).then(()=>Object.assign(B.CHARLIE,{x:5.34,y:1.5,h:-PI/2,home:-PI/2,clip:'sit'}));
  camBack(1.5);director.hushed=false;waking=false;if(cs.skipped){dawn=-1;scenes.room.hour=9.5;lid=lidTo=1;lids(1);hide(scenes.room,ruler)}cs.end()}
 const flagAll=()=>$S.save();
 function room(dt,p){let t=null;if(waking){R.rise=0;p.v=p.vx=p.vy=0}
  else if(!$S.busy&&far2(p,B.THEO.x,B.THEO.y)<1.45&&!walking(B.THEO))t=['Talk to Theo',()=>said('sat-essay-about')?K.again('sat-essay-about',{THEO:B.THEO}):K.talk('sat-essay-about',{THEO:B.THEO})];
  if(!waking&&!K.talking&&D.r7&&!D.r7.to&&far2(p,4.1,5.5)<1.6&&!scenes.hall.open.length){D.r7.d.shut=false;D.r7.swing(1);doorSound('open',{gain:.45})}
  return t}

 // ================= North Hall: Gus =================
 // asleep in the armchair by the fire, on top of the essay. Hold E while he breathes out; pull while he breathes in and he stirs
 let G=null,paper=null,pull=null,breath=0;const IN=1.7,OUT=2.2;
 function hallDay(){const cl=H.castLook,st=(n,at,clip,o)=>({...H.makeChar(at.x,at.y,at.h,cl(n)),z:at.z||0,still:1,clip,...o});
  G=st('s05',H.props.seat(H.chairA,0,1),'sit',{nod:.62,loll:.18});Object.defineProperty(G,'bk',{get:()=>[.185-H.clock,1e6]});                 // his eyes stay shut
  H.cast([G,{...H.makeChar(-.95,14,0,cl('s10')),a:9,b:33,dir:1,lane:-.95,wait:0},st('ansel',H.props.seat(H.sofaB,.14,2),'sit'),st('toby',{x:-H.DW-.05,y:11,z:.002,h:PI/2},'sit'),st('s04',{x:-.98,y:18.6,h:1.2},'talk'),st('henry',{x:-.35,y:19.1,h:-2.0},'idle')]);
  H.SPOTS.length=0;H.SPOTS.push({x:H.DW-.3,y:32.5,r:1.3,arc:4,label:'Open your door \u00b7 207',on:()=>H.ENV.open207(),off:()=>H.ENV.is207()});H.$('mark').style.display='none'}
 const MODE={stairs:false,held:0,day:true,setup(){hallDay()},start(){},hint:()=>'',update(){},hud(){H.$('clock').textContent=' \u00b7 '+$S.time.label();H.$('goal').textContent='';H.$('eye').style.opacity=0}};
 const gusView=()=>{const f=[Math.sin(G.h),Math.cos(G.h)],r=[f[1],-f[0]];return {eye:[G.x+f[0]*1.12+r[0]*.62,G.y+f[1]*1.12+r[1]*.62,1.40],at:[G.x+f[0]*.14,G.y+f[1]*.14,.86],fov:.90}};
 async function gus(){K.hush();cam(gusView(),1.4);MODE.held=1;const p=H.player;p.h=Math.atan2(G.x-p.x,G.y-p.y);await $S.dialogue.play('sat-gus',{onLine(w,l){if(l&&l.cue==='gus-rolls')roll()}});start_()}
 const roll=()=>{G.to=-(G.loll>0?.22:-.18)};
 function start_(){pull={p:0,stir:0};breath=0;MODE.held=1}
 async function pulled(){const cs=CUT('sat-gus-pulled');pull=null;brEl.style.opacity=0;hide(scenes.hall,paper);const s=sound();s&&s.rustle&&s.rustle(.6);roll();flag('sat.essay',1);K.clock(9,44);await wait(500);camBack(1.2);await wait(900);MODE.held=0;cs.end();K.say('ELI',"Got it. 'The Pigeon in the Poem.'")}
 async function stirred(){const cs=CUT('sat-gus-wakes');pull=null;brEl.style.opacity=0;shift(paper,[0,0,0]);G.nodTo=.12;G.awake=1;await $S.dialogue.play('sat-gus-wakes');G.nodTo=.62;roll();await wait(700);cs.end();start_()}
 function hall(dt,p){let t=null;
  // he breathes: the head goes up and down with it
  breath=(breath+dt)%(IN+OUT);const out=breath>IN,k=out?1-(breath-IN)/OUT:breath/IN,e=k*k*(3-2*k);if(G.to!==undefined)G.loll+=(G.to-G.loll)*ease(2.2,dt);G.base??=.62;G.base+=((G.nodTo??.62)-G.base)*ease(3,dt);G.nod=G.base-.075*e;
  if(pull){const h=held();brEl.style.opacity=$S.busy?0:1;brIn.style.transform='scale('+(.32+.68*e).toFixed(3)+')';brIn.style.background=out?'#8fc27a66':'#c9a24a33';const w=(out?'Now':'Wait')+'|'+(padded()?'A':'E');if(brTx.dataset.w!==w){brTx.dataset.w=w;brTx.textContent=out?'Hold '+w.slice(-1)+' and pull':'He is breathing in'}
   if(h&&out)pull.p+=dt/3.1;else if(h&&breath>.28)pull.stir+=dt*1.25;else pull.stir=Math.max(0,pull.stir-dt*.4);if(pull.stir>.2)G.nod-=pull.stir*.25;
   const f=[Math.sin(G.h),Math.cos(G.h)],r=[f[1],-f[0]];shift(paper,[(f[0]*.9+r[0]*.4)*.26*pull.p,(f[1]*.9+r[1]*.4)*.26*pull.p,0]);
   if(pull.p>=1)pulled();else if(pull.stir>=1)stirred()}
  else if(!$S.busy&&!MODE.held&&said('sat-essay')&&!flag('sat.essay')&&far2(p,G.x,G.y)<1.95)t=['Try to get the essay',()=>said('sat-gus')?(cam(gusView(),1.2),start_()):gus()];
  return t}
 const padded=()=>!!(navigator.getGamepads&&[...navigator.getGamepads()].some(p=>p&&p.connected));

 // ================= the main building: Mr. Hargreaves and the pigeonholes =================
 // They hang over the long table by the Great Hall's doors. He sorts with his back to the room; now and then he looks round. He sees what moves
 let hg=null,look_=null,slip=0,sent=false,doing=false,cTap=0;addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat)cTap=1});   // C crouches by the cupboard, as in Carrow House
 const HG=[27.1,2.42,0],PILE=[26.22,3.16,1.32],AT=[26.0,2.45];
 function wingDay(){for(const n of W.npcs)if(n.who!=='hargreaves')n.gone=1;hg=W.npcs.find(n=>n.who==='hargreaves');Object.assign(hg,{x:HG[0],y:HG[1],z:W.Z0,h:HG[2],home:HG[2],path:null,chair:null,clip:'idle',v:0});look_={ph:'sort',t:2.2};cTap=0}
 function mail(dt,p){let t=null;const low=p.z<.7&&p.y>-3.9,d=far2(p,hg.x,hg.y);hg.h+=wrap(hg.home-hg.h)*ease(5,dt);if(cTap){cTap=0;if(low&&!doing&&!$S.busy&&!flag('sat.mailed'))p.crouch=!p.crouch}if(!low||doing)return null;
  if(!flag('sat.mailed')&&$S.time.get()%1440<600)K.clock(10,2);
  if(sent){hg.home=Math.atan2(p.x-hg.x,p.y-hg.y);if(!$S.busy&&d<2.6&&!K.barking)K.say('MR. HARGREAVES','Outside.');return null}
  if(flag('sat.mailed')||$S.busy)return null;
  look_.t-=dt;
  // red light, green light: while he sorts, move; when he says "Hm." stop. Standing still (or crouched below the cupboard) he does not see you, however close;
  // moving while he looks, he does. Running near him makes him look up sooner. The slip keeps what it has while he looks, and carries on when he turns back
  if(look_.ph==='sort'){hg.home=HG[2];if(look_.t<=0){look_={ph:'tell',t:1.1};K.say('MR. HARGREAVES','Hm.',900)}else if(p.v>2.1&&!p.crouch&&d<9&&look_.t>.6)look_.t=.6}
  else if(look_.ph==='tell'){if(look_.t<=0)look_={ph:'look',t:1.9}}
  else{const a=Math.atan2(p.x-hg.x,p.y-hg.y);hg.home=Math.atan2(23.2-hg.x,-.4-hg.y)+.25*Math.sin(look_.t*2.4);const seen_=look_.t<1.6&&(p.crouch?p.v>.55&&d<3:p.v>.16);
   if(seen_){caught(a);return null}if(look_.t<=0)look_={ph:'sort',t:4.5+Math.random()*2.5}}
  const looking=look_.ph!=='sort';
  if(flag('sat.essay')&&far2(p,AT[0],AT[1])<1.1){t=[looking?'He\u2019s looking \u00b7 keep still':'Hold to slip it under the others',()=>{}];if(held()&&!looking){slip+=dt/1.2;if(slip>=1){mailed();return null}}else if(!held())slip=Math.max(0,slip-dt*.4)}
  else{slip=0;if(looking&&d<8)t=['He\u2019s looking \u00b7 keep still (C crouches)',null]}
  return t}
 async function caught(a){doing=true;slip=0;W.player.crouch=false;hg.home=a;K.hush();W.player.v=W.player.vx=W.player.vy=0;await K.talk('sat-mail-caught',{'MR. HARGREAVES':hg});doing=false;sent=true;W.player.v=0}
 async function mailed(){const cs=CUT('sat-mail-done');doing=true;slip=0;W.player.crouch=false;flag('sat.mailed',1);const s=sound();s&&s.rustle&&s.rustle(.5);hg.home=HG[2];
  go(W.player,[[24.9,1.55]],PI*.75,1.2);K.clock(10,20);cam({eye:[25.0,1.2,1.95],at:[26.75,3.1,1.40],fov:.74},1.9);await wait(1700);
  await $S.dialogue.play('sat-mail-done',{onLine(w,l){if(l&&l.cue==='under-the-pile')go(hg,[[26.45,2.42]],-.2,.8);if(l&&l.cue==='files-it')go(hg,[[27.15,2.42]],0,.8)}});camBack(1.3);await wait(900);doing=false;if(cs.skipped)hg.home=HG[2];cs.end()}

 // ================= the quad: Tripp's car on the grass =================
 // over the lawn, between the last hedge and the wall, and out through the arch
 // Tripp's M6 goes off the grass, through the arch and down to the turning circle (2.4, -45), nose to the Lodge Gate. The race page starts from these same
 // places (OPENING.bays in ../routes/regents/story.js) and drives all four cars out of the Lodge Gate, left round the car park wall and up to the forecourt:
 // Saturday leaves by the Front Gates, not by Friday's lane (docs/CAMPUS.md, "The two ways out").
 const CAR0=[10.6,-6.7,-1.74],ROAD=[[10.6,-6.7],[8.0,-7.2],[6.4,-9.2],[5.7,-12],[4.9,-14.6],[3.3,-16.7],[1.35,-18.5],[.25,-20.7],[0,-24],[0,-29],[.2,-33],[1.2,-37],[2.2,-41],[2.4,-45]];
 // Tripp sits on the side of his car, Brooks leans on it beside him (SCRIPT.md: they are leaning on it); Ashby has the Keep Off the Grass board he pulled up so that
 // Tripp could park, and its empty post stands beside the car's nose; the car's tyre marks run back across the grass toward the arch (quadprops.py)
 const onCar=(a,b)=>[CAR0[0]+Math.sin(CAR0[2])*a+Math.cos(CAR0[2])*b,CAR0[1]+Math.cos(CAR0[2])*a-Math.sin(CAR0[2])*b];
 const PLACES={TRIPP:['tripp_night',...onCar(1.1,1.22),CAR0[2]+PI/2,'sit',{z:.27}],BROOKS:['brooks_night',...onCar(-.7,1.12),CAR0[2]+PI/2-.15,'lean'],ASHBY:['ashby',7.45,-4.4,.5,'idle'],CHARLIE:['charlie_night',10.35,-1.75,PI+.55,'idle'],SEBASTIAN:['sebastian_night',7.0,-1.55,PI-.6,'stand']};
 const OUT_=[['parker',3.35,-11.45,-PI/2,'sit'],['bram',3.35,-12.2,-PI/2,'sittalk'],['sam',13.4,3.35,PI,'sit'],['hugo',-3.35,11.6,PI/2,'sit'],['donnelly',1.25,9.0,-1.7,'talk'],['dash',.15,9.35,1.95,'stand'],['kip',-9.6,1.05,1.2,'talk'],['raj',-8.7,1.5,-1.9,'idle'],
  // a Saturday morning, not an empty set (23 Dec polish): two in the cloister, one on the tower steps, one on the west cross path's bench, two on the south walk
  ['pierce',-13.8,21.9,1.85,'talk'],['felix',-12.6,22.3,-1.35,'idle'],['cyrus',18.0,-2.6,-1.75,'stand'],['callum',-13.4,-3.35,0,'sit'],['adrian',-9.5,-17.4,1.3,'talk'],['tucker',-8.4,-17.1,-1.8,'idle']];
 let Q=null,extras=null,m6=null,drive=null,phase='',board=null;
 function yardDay(){Y.setHour(10.4);scenes.yard.schoolDay=true;carPark(Y,false);
  extras=OUT_.map(([n,x,y,h,clip])=>{const k=put(Y,[Y.chars],n,n,x,y,h,clip);if(/^sit/.test(clip)){k.x+=Math.sin(h)*.24;k.y+=Math.cos(h)*.24}return k});Y.staticShadows()}
 const carBox=(k,L=2.45,W=.95)=>{const a=Math.abs(Math.sin(k.h)),b=Math.abs(Math.cos(k.h)),X=a*L+b*W+.28,Z=b*L+a*W+.28;return [k.x-X,k.y-Z,k.x+X,k.y+Z]};
 // ---------- the student car park as the day leaves it: all Saturday, morning and evening (Black Tie calls it too: blacktie.js) ----------
 // Charlie's blue coupe and Sebastian's green tourer in the two west bays by the arch; Theo's silver motorcycle beside Eli's bay, on its side stand, where he left it
 // on Friday night (../routes/going-home); in the evening Tripp's silver M6 back at the turning circle, nose to the Lodge Gate, where the morning left it (the race
 // pages' cars: ../routes/sagittarius/school.js parks the same ones in the same places, THEOBIKE the bike)
 const THEOBIKE={x:-11.9,y:-51.5,h:-PI/2-.3},M6AT=[2.4,-45,PI];
 function carPark(Y,evening){if(Y.parked)return;Y.parked=1;const c=Y.CARS,add=(k,L,W)=>{k.model=Y.carModel(k);c.push(k);Y.BOXES.push(carBox(k,L,W));return k};
  Object.assign(c[1],{mesh:'coupe',paint:[.025,.13,.34]});Object.assign(c[2],{mesh:'tourer',paint:[-1,1,.2],h:PI/2-.02});for(const k of [c[1],c[2]])k.model=Y.carModel(k);
  add({mesh:'bike',...THEOBIKE,paint:[.60,.62,.66]},.95,.32);
  if(evening)add({mesh:'v10',x:M6AT[0],y:M6AT[1],h:M6AT[2],paint:[-1,1,0]});
  Y.staticShadows()}
 function regents(){if(Q)return;m6={mesh:'v10',x:CAR0[0],y:CAR0[1],h:CAR0[2],paint:[-1,1,0]};m6.model=Y.carModel(m6);Y.CARS.push(m6);m6.box=carBox(m6);Y.BOXES.push(m6.box);Q={};for(const k in PLACES){const [n,x,y,h,clip,o]=PLACES[k];Q[k]=put(Y,[Y.chars],n,k.toLowerCase(),x,y,h,clip,o)}
  const prop=(mesh,x,y,h)=>{const k={mesh,x,y,h,paint:[-1,1,0]};k.model=Y.carModel(k);Y.CARS.push(k);return k};board=prop('board',0,0,0);holdBoard();const po=prop('post',...onCar(2.0,1.6),CAR0[2]);Y.BOXES.push([po.x-.09,po.y-.09,po.x+.09,po.y+.09]);   // beside the car's nose, clear of the way it drives off
  for(const s of [4.0,7.2]){const a=curve.at(s-1),b=curve.at(s+1),c=curve.at(s);prop('marks',c[0],c[1],Math.atan2(b[0]-a[0],b[1]-a[1]))}Y.staticShadows();
  radiosIn();if(said('sat-quad'))settled()}
 // ---------- Charlie's dad's marine radios (sat-radios; ../props/things.py, ../props/hold.js): the canvas bag at his side all morning, one radio each ----------
 // E Eli's, S Sebastian's, C Charlie's own, T the one thrown in Tripp's window. Every "channel thirteen" afterwards is one of these
 let RAD=null;
 function radiosIn(){if(RAD||!globalThis.Hold||!globalThis.THINGS)return;const d=Hold.carDrawer(Y);RAD={bag:Hold.thing('radio_bag',d)};for(const k of ['E','S','C','T'])RAD[k]=Hold.thing('radio',d).hide();RAD.bag.hold(Q.CHARLIE,{grip:'side',side:'L'})}
 // the bag's mouth, where a radio comes out of; Tripp's passenger seat, where the thrown one lands (the M6 faces the Lodge Gate, -y: its right side is -x)
 const bagMouth=()=>{const b=RAD.bag.now();return {x:b.x,y:b.y,z:b.z+.02,h:b.h}},m6Seat=()=>{const f=[Math.sin(m6.h),Math.cos(m6.h)],r=[f[1],-f[0]];return {x:m6.x+r[0]*.36-f[0]*.12,y:m6.y+r[1]*.36-f[1]*.12,z:.62,h:m6.h+.4,pitch:-1.2}};
 // Tripp in the driver's seat of the M6 with the engine running, from the end of the quad talk until he drives to the race (left-hand drive: his seat is on the car's left)
 function trippInM6(){const T=Q.TRIPP,f=[Math.sin(m6.h),Math.cos(m6.h)],r=[f[1],-f[0]];Object.assign(T,{gone:0,x:m6.x-r[0]*.37+f[0]*.12,y:m6.y-r[1]*.37+f[1]*.12,z:-.14,h:m6.h,home:m6.h,clip:'sit',v:0})}
 // loaded again after the talk: everybody is by the cars
 // the board goes where Ashby goes, held in front of him, and away with him
 function holdBoard(){const A=Q.ASHBY;if(!board)return;if(A.gone){Y.CARS.splice(Y.CARS.indexOf(board),1);board=null;Y.staticShadows();return}
  const x=A.x+Math.sin(A.h)*.22,y=A.y+Math.cos(A.h)*.22;if(Math.abs(x-board.x)+Math.abs(y-board.y)+Math.abs(wrap(A.h-board.h))<.004)return;Object.assign(board,{x,y,h:A.h});board.model=Y.carModel(board);if(!drive)Y.staticShadows()}
 function settled(){for(const k of ['TRIPP','BROOKS'])Q[k].gone=1;Q.ASHBY.gone=1;holdBoard();const [x,y]=ROAD[ROAD.length-1];Object.assign(m6,{x,y,h:PI});place_();Object.assign(Q.CHARLIE,{x:PARK.CHARLIE[0],y:PARK.CHARLIE[1],h:PARK.CHARLIE[2],home:PARK.CHARLIE[2]});Object.assign(Q.SEBASTIAN,{x:PARK.SEBASTIAN[0],y:PARK.SEBASTIAN[1],h:PARK.SEBASTIAN[2],home:PARK.SEBASTIAN[2]});phase=said('sat-radios')?'go':'park';if(phase==='go')ready_();
  // loaded again after the radios: his is in his hand, the others have gone with theirs; before them, Tripp is already in his car
  if(RAD){trippInM6();if(phase==='go'){Q.CHARLIE.gone=Q.SEBASTIAN.gone=1;RAD.bag.hide();RAD.E.hold(Y.player,{grip:'side'});RAD.T.hold(Q.TRIPP,{grip:'chest'})}}}
 const PARK={CHARLIE:[-6.9,-45.1,-.6],SEBASTIAN:[-7.5,-43.9,-1.9]};
 function place_(){m6.model=Y.carModel(m6);m6.box.splice(0,4,...carBox(m6))}
 // the road he drives, as a curve through the points
 const curve=(()=>{const P=[];for(let i=0;i<ROAD.length-1;i++){const a=ROAD[Math.max(0,i-1)],b=ROAD[i],c=ROAD[i+1],d=ROAD[Math.min(ROAD.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);P.push([f(0),f(1)])}}P.push(ROAD[ROAD.length-1]);const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return {len:S[S.length-1],at(s){s=Math.max(0,Math.min(S[S.length-1]-1e-3,s));let i=S.findIndex(v=>v>s);if(i<1)i=1;const k=(s-S[i-1])/(S[i]-S[i-1]||1);return [mix(P[i-1][0],P[i][0],k),mix(P[i-1][1],P[i][1],k)]}}})();
 function stepCar(dt,p){if(!drive)return;const left=curve.len-drive.s,f=[Math.sin(m6.h),Math.cos(m6.h)],dx=p.x-m6.x,dy=p.y-m6.y,ahead=dx*f[0]+dy*f[1],side=Math.abs(dx*f[1]-dy*f[0]);
  const block=[p,Q.CHARLIE,Q.SEBASTIAN].some(q=>{const u=q.x-m6.x,w=q.y-m6.y,a=u*f[0]+w*f[1],b=Math.abs(u*f[1]-w*f[0]);return a>0&&a<6.2&&b<1.5}),top=block?0:Math.min(4.6,.35+left*.8,1.2+drive.s*.55);
  drive.v+=Math.max(-7*dt,Math.min(1.7*dt,top-drive.v));drive.s+=drive.v*dt;const a=curve.at(drive.s-1.3),b=curve.at(drive.s+1.3),c=curve.at(drive.s);m6.x=c[0];m6.y=c[1];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.5)m6.h+=wrap(Math.atan2(b[0]-a[0],b[1]-a[1])-m6.h)*ease(6,dt);place_();Y.staticShadows();
  if(left<.12&&drive.v<.6){drive=null;if(RAD)trippInM6()}}
 // 10:40 (activities, round 3): when the free morning is over (play13's sat-morning window has ended) and Eli is out on the quad, Tripp gets off
 // the M6 and comes across the grass for him (a wave, then the page's own walker, following him), says his piece, walks him back to the car and
 // sits on it again; then the talk, as approved. Walking up to the car first still starts it at once, as before.
 let come=null;
 const comeNow=p=>{const P=window.Play13;return !!P&&!!flag('play.sat-morning.end')&&Math.abs(p.x)<20.5&&Math.abs(p.y)<19.5};
 function trippComes(dt,p){const T=Q.TRIPP;
  if(!come){come={t:9,home:{x:T.x,y:T.y,z:T.z,h:T.h,clip:T.clip}};phase='come';Object.assign(T,{z:0,clip:'idle'});
   if(typeof MOVES13!=='undefined')try{if(MOVES13.has(T,'wave'))MOVES13.play(T,'wave')}catch(x){}}
  if(phase!=='come')return;const d=far2(p,T.x,T.y);
  if(d<1.9){phase='met';walks.splice(0,walks.length,...walks.filter(w=>w.k!==T));T.h=Math.atan2(p.x-T.x,p.y-T.y);T.home=T.h;met(p);return}
  come.t+=dt;if(come.t>.5){come.t=0;const k=Math.max(0,(d-1.4)/d);go(T,[[T.x+(p.x-T.x)*k,T.y+(p.y-T.y)*k]],Math.atan2(p.x-T.x,p.y-T.y),1.35)}}
 async function met(p){const T=Q.TRIPP,H=come.home,L=(Sign13Data.dialogue||{})['play-sat-tripp-comes']||(Sign13Data.playTodo||{})['play-sat-tripp-comes'];
  const cs=CUT('sat-quad-come');director.hushed=true;if(L)await $S.dialogue.play(L);
  const f=[Math.sin(H.h),Math.cos(H.h)];go(p,[[8.72,-1.72]],PI,1.3);await go(T,[[H.x+f[0]*.7,H.y+f[1]*.7]],H.h,1.3);
  Object.assign(T,H,{home:H.h});cs.end();phase='';quadTalk()}
 async function quadTalk(){const cs=CUT('sat-quad');phase='talk';K.hush();K.clock(10,40);director.hushed=true;const p=Y.player;go(p,[[8.72,-1.72]],PI,1.3).then(()=>lock=[p.x,p.y]);cam({eye:[10.15,.55,1.86],at:[8.55,-4.3,1.12],fov:.78},1.6);await wait(1100);await K.talk('sat-quad',{TRIPP:Q.TRIPP,BROOKS:Q.BROOKS,CHARLIE:Q.CHARLIE,SEBASTIAN:Q.SEBASTIAN},{main:'TRIPP',side:-.75});phase='leave';
  // the picture is on Eli and his two friends while the others get into the car
  cam({eye:[8.55,-5.0,1.62],at:[8.75,-1.5,1.46],fov:.92},1.5);await wait(700);Object.assign(Q.TRIPP,{z:0,clip:'idle'});go(Q.TRIPP,[[10.3,-5.0]],-2.6,1.2);await wait(800);
  const door=()=>doorSound('close',{heavy:true,gain:.35});Q.TRIPP.gone=1;door();$S.after(420,()=>{Q.BROOKS.gone=1;door()});go(Q.ASHBY,[[4.6,-1.2],[2.6,2.4],[-2.4,2.6],[-18.5,.6]],-PI/2,1.3).then(()=>Q.ASHBY.gone=1);
  await wait(900);drive={s:0,v:0};cam(()=>({eye:[7.9,-2.9,1.95],at:[m6.x,m6.y-.2,.72],fov:.86}),1.5);const far=w=>()=>{const g=PARK[w],k=Q[w],pd=far2(p,g[0],g[1]);return pd<far2(k,g[0],g[1])+4?3.3:1.65};
  const WAY=[[6.2,-1.5],[3.2,-2.4],[2.1,-4.4],[1.35,-8],[1.3,-17],[1.3,-29.5],[-3.5,-35.5]];go(Q.CHARLIE,[...WAY,[-5.6,-42],PARK.CHARLIE],PARK.CHARLIE[2],far('CHARLIE'));$S.after(500,()=>cs.skipped||go(Q.SEBASTIAN,[...WAY.map(([x,y])=>[x-.75*(y<-5?1:0),y+(y<-5?0:.7)]),[-5.8,-41],PARK.SEBASTIAN],PARK.SEBASTIAN[2],far('SEBASTIAN')));
  await wait(4300);lock=null;camBack(1.4);director.hushed=false;phase='park';
  if(cs.skipped){drive=null;for(const w of [...walks])if(w.k===Q.CHARLIE||w.k===Q.SEBASTIAN)walks.splice(walks.indexOf(w),1);settled();shot=null;Y.free=null}   // as it is once it has all played: the M6 at the turning circle with Tripp in it, Charlie and Sebastian by their cars
  cs.end();$S.save()}
 const ready_=()=>{scenes.yard.byCar=true;phase='go'};
 // As he comes up, Charlie lobs one across the car park into the M6's open window (that is the line "I threw one in his window"); then one each, out of the bag,
 // hand to hand, with the picture on the hands (above the words at the bottom of the screen). Lines are matched by their words (writing/saturday/SCRIPT.md)
 let radioLine=null;if(globalThis.Sign13&&Sign13.on)Sign13.on('line',(who,l)=>{if(radioLine&&l&&l.text)radioLine(who,l.text)});
 async function radios(){phase='talk';const p=Y.player,C=Q.CHARLIE,S=Q.SEBASTIAN,T=Q.TRIPP;
  if(!RAD){await K.talk('sat-radios',{CHARLIE:C,SEBASTIAN:S},{main:'CHARLIE',side:.6});return radiosDone()}
  const cs=CUT('sat-radios');K.hush();director.hushed=true;go(p,[[C.x+Math.sin(C.h)*1.25,C.y+Math.cos(C.h)*1.25]],C.h+PI,1.1).then(()=>{lock=[p.x,p.y];p.h=Math.atan2(C.x-p.x,C.y-p.y)});   // facing him: the talk's own turning stops while the camera is ours
  const knock=(g=.8)=>{const s=sound();s&&s.step&&s.step('wood',g,0)},eyeOf=()=>{const c=Y.free||Y.camera();return c.eye};
  // the throw: out of the bag, a look over Charlie's shoulder at the M6, a long lob, a thump on the seat, and Tripp's hand comes up with it
  RAD.T.put(bagMouth());await cs.guard(RAD.T.pick(C,{grip:'show'}));C.home=Math.atan2(m6.x-C.x,m6.y-C.y);
  const f=[Math.sin(C.home),Math.cos(C.home)];cam({eye:[C.x-f[0]*2.6+f[1]*.9,C.y-f[1]*2.6-f[0]*.9,1.9],at:[m6.x,m6.y,.9],fov:.62},.9);await wait(800);
  const atM6=()=>cam({eye:[m6.x+2.5,m6.y-1.0,1.5],at:[m6.x+.55,m6.y+.1,1.12],fov:.55},1.1);   // from his side of the car: his window, his hand out of it
  RAD.T.toss(m6Seat(),{secs:1.25,arc:1.9,spin:9}).then(()=>knock(.9));await wait(700);atM6();await wait(1100);RAD.T.pick(T,{grip:'ear',side:'L',off:[-.3,.06,.1]});await wait(1500);C.home=Math.atan2(p.x-C.x,p.y-C.y);camBack(1.0);await wait(600);
  // the hands between two people, from the side, at chest height, above the words
  const two=(a,b,k=1)=>{const m=[(a.x+b.x)/2,(a.y+b.y)/2],d=[b.x-a.x,b.y-a.y],l=Math.hypot(...d)||1,n=[-d[1]/l*k,d[0]/l*k],e=eyeOf(),q=(e[0]-m[0])*n[0]+(e[1]-m[1])*n[1]<0?-1:1;return cam({eye:[m[0]+n[0]*q*2.1,m[1]+n[1]*q*2.1,1.62],at:[m[0],m[1],.98],fov:.66},.9)};
  const beat=(X,o)=>cam(Hold.beat(X,{eye:eyeOf(),dist:1.05,...o}),.9);
  radioLine=(who,t)=>{
   if(/Everybody gets one/.test(t)){RAD.E.put(bagMouth());RAD.E.pick(C,{grip:'show'}).then(()=>RAD.E.pass(p,{grip:'show',secs:.75})).then(()=>RAD.E.hold(p,{grip:'read'}));two(C,p);
    $S.after(1500,()=>{RAD.S.put(bagMouth());RAD.S.pick(C,{grip:'show'}).then(()=>RAD.S.pass(S,{grip:'show',secs:.8})).then(()=>RAD.S.hold(S,{grip:'chest'}))})}
   else if(/^My dad's boat/.test(t)){RAD.bag.pass(C,{grip:'show',side:'L',secs:.6});two(C,S)}
   else if(/Does he know/.test(t)){RAD.bag.pass(C,{grip:'side',side:'L',secs:.6});camBack(1.1)}
   else if(/threw one in his window/.test(t)){atM6();RAD.T.pass(T,{grip:'ear',side:'L',off:[-.3,.06,.18],secs:.4})}
   else if(/coast guard/.test(t)){RAD.C.put(bagMouth());RAD.C.pick(C,{grip:'mouth',secs:.6});$S.after(500,()=>beat(RAD.C,{dist:1.5,up:.12,drop:.02,fov:.7}))}};
  await K.talk('sat-radios',{CHARLIE:C,SEBASTIAN:S},{main:'CHARLIE',side:.6});radioLine=null;lock=null;director.hushed=false;camBack(1.2);
  if(cs.skipped){shot=null;Y.free=null;RAD.bag.hold(C,{grip:'side',side:'L'});RAD.E.hold(p,{grip:'side'});RAD.C.hold(C,{grip:'side'});RAD.S.hold(S,{grip:'side'});RAD.T.hold(T,{grip:'chest'});C.home=Math.atan2(p.x-C.x,p.y-C.y)}   // one each, as after the talk
  else{RAD.E.pass(p,{grip:'side',secs:.5});RAD.C.pass(C,{grip:'side',secs:.5});RAD.S.pass(S,{grip:'side',secs:.5});RAD.T.pass(T,{grip:'chest',secs:.6})}cs.end();radiosDone()}
 function radiosDone(){K.clock(10,52);ready_();const gone=k=>()=>{Q[k].gone=1;doorSound('close',{gain:.3});if(RAD){RAD[k[0]].hide();if(k==='CHARLIE')RAD.bag.hide()}};go(Q.SEBASTIAN,[[-7.8,-41.2],[-9.6,-40.3]],PI,1.4).then(gone('SEBASTIAN'));go(Q.CHARLIE,[[-7.4,-41.5],[-7.9,-37.4],[-9.8,-36.6]],PI,1.5).then(gone('CHARLIE'))}
 function yard(dt,p){let t=null;
  for(const n of Y.chars)if(n!==p&&!n.gone){const dx=p.x-n.x,dy=p.y-n.y,d=Math.hypot(dx,dy);if(d<.52&&d>1e-3){p.x+=dx/d*(.52-d);p.y+=dy/d*(.52-d)}}
  if(!Q||$S.busy)return null;
  if(!said('sat-quad')){if(phase===''&&far2(p,8.75,-4.15)<3.3)quadTalk();else if(phase==='come'||phase===''&&comeNow(p))trippComes(1/60,p)}
  else if(phase==='park'&&!walking(Q.CHARLIE)&&!walking(Q.SEBASTIAN)&&p.y<-28&&far2(p,Q.CHARLIE.x,Q.CHARLIE.y)<4.2)radios();
  return t}

 // ================= what he is after, and every frame =================
 let shown='';
 function aim(a,p){const n=a.name;if(waking||$S.busy||director.hushed)return null;
  if(stp()==='sat-quad'){if(n!=='yard'||!Q)return ['Go outside',null];if(!said('sat-quad'))return ['See what Tripp wants',[Q.TRIPP.x,Q.TRIPP.y,2.15],'Tripp'];if(phase==='go')return Y.CAR&&Y.CAR.busy?null:['Get in the Porsche \u00b7 race Tripp to Ellery Cove',[-10.9,-48.2,1.75],'Porsche'];return ['Get to the cars',p.y>-27?[0,-20,3.2]:[Q.CHARLIE.x,Q.CHARLIE.y,2.1],p.y>-27?'The arch':'Charlie']}
  if(!flag('sat.essay')){if(n==='hall')return ['Get the essay from Gus \u00b7 common room',p.z>-.5&&!pull?[G.x,G.y,1.75]:null,'Gus'];return ['Get the essay from Gus \u00b7 common room',null]}
  if(!flag('sat.mailed')){if(n==='room'||n==='hall')return ['Take the essay across the quad to the faculty mail',null];if(n==='yard')return [sent?'Try again: the faculty mail':'Take the essay to the main building',[20.2,0,3.4],'Main building'];
   if(sent)return ['Go outside, then try again',[20.8,0,2.6],'Out'];return ['Slip it into the pile while his back is turned \u00b7 freeze when he looks',[PILE[0],PILE[1],1.95],'Mail']}
  return ['Go outside',n==='wing'?[20.8,0,2.6]:null,'Out']}
 HOOKS.connect.push((leaf,id)=>{if(!id.startsWith('sat-')||id==='sat-home'||id==='sat-bed')return;   // the end of the night is satend.js's
 leaf_=leaf;R=at('room');H=at('hall');W=at('wing');Y=at('yard');
  if(R){const a=[3.42,1.12,1.16],b=[2.74,.70,.99],d=a.map((v,i)=>v-b[i]),l=Math.hypot(...d),X=d.map(v=>v/2),u=[-d[1]/l,d[0]/l,0].map(v=>v*.017),w=[-d[0]*d[2],-d[1]*d[2],d[0]*d[0]+d[1]*d[1]],wl=Math.hypot(...w);ruler=leaf(scenes.room,slab([],a.map((v,i)=>(v+b[i])/2),X,u,w.map(v=>v/wl*.003),13),[0,0],0);hide(scenes.room,ruler);friends()}
  if(H){hallDay();const f=[Math.sin(G.h),Math.cos(G.h)],r=[f[1],-f[0]],c=[G.x+f[0]*.32+r[0]*.19,G.y+f[1]*.32+r[1]*.19,G.z+.50];paper=leaf(scenes.hall,slab([],c,[f[0]*.15+r[0]*.03,f[1]*.15+r[1]*.03,-.012],[r[0]*.105-f[0]*.02,r[1]*.105-f[1]*.02,.01],[0,0,.004],16),[0,0],0);if(flag('sat.essay'))hide(scenes.hall,paper)}
  if(W){const V_=[],z=W.Z0,x0=26.04,x1=27.72,yb=3.79,y0=3.47,za=1.02,zb=2.02,nx=7,nz=4;const bx=(a,b,c,d,e,g,k)=>slab(V_,[(a+d)/2,(b+e)/2,(c+g)/2],[(d-a)/2,0,0],[0,(e-b)/2,0],[0,0,(g-c)/2],k);
   // the cupboard they stand on: a plinth, the case, a top with an edge, two framed doors with brass knobs
   const ca=x0-.02,cb=x1+.02,cy=2.98;bx(ca+.03,cy+.05,z,cb-.03,yb,z+.09,13);bx(ca,cy,z+.09,cb,yb,z+.98,13);bx(ca-.03,cy-.035,z+.98,cb+.03,yb,z+za-.02,13);
   for(const s of [0,1]){const a=mix(ca,cb,s/2)+.05,b=mix(ca,cb,(s+1)/2)-.05,F=(p,q,r,t)=>bx(p,cy-.018,q,r,cy+.002,t,13);F(a,z+.15,a+.09,z+.92);F(b-.09,z+.15,b,z+.92);F(a+.09,z+.15,b-.09,z+.24);F(a+.09,z+.83,b-.09,z+.92);const k=s?a+.045:b-.045;bx(k-.014,cy-.05,z+.53,k+.014,cy-.018,z+.558,5)}
   W.BOXES.push([ca-.2,cy-.27,cb+.3,yb,z]);bx(x0-.04,yb-.012,z+za-.04,x1+.04,yb,z+zb+.04,13);bx(x0-.06,y0-.02,z+zb,x1+.06,yb,z+zb+.05,13);bx(x0-.05,y0-.01,z+za-.05,x1+.05,yb,z+za,13);for(let i=0;i<=nx;i++){const x=mix(x0,x1,i/nx);bx(x-.012,y0,z+za,x+.012,yb,z+zb,13)}for(let j=1;j<nz;j++){const h=mix(za,zb,j/nz);bx(x0,y0+.005,z+h-.009,x1,yb,z+h+.009,13)}
   let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(rn()<.62){const x=mix(x0,x1,i/nx)+.03,h=mix(za,zb,j/nz)+.012;for(let k=0,n=1+rn()*3|0;k<n;k++){const e=y0+.02+rn()*.06;bx(x+rn()*.02,e,z+h+k*.011,x+.155+rn()*.02,yb-.02,z+h+k*.011+.008,PAPER)}}
   for(let k=0;k<9;k++){const o=rn()*.03-.015,q=rn()*.03-.015;bx(PILE[0]-.15+o,PILE[1]-.11+q,PILE[2]+k*.008,PILE[0]+.15+o,PILE[1]+.11+q,PILE[2]+k*.008+.007,PAPER)}leaf(scenes.wing,V_,[0,0],0)}});
 const PAPER=9;
 HOOKS.crossed.push((d,from,to)=>{if(!on())return false;const n=to.name;
  scene13(n==='yard'?'campus-night':'dorm-hall',{fade:2});
  if(n==='yard'){sent=false;if(W&&W.player)W.player.crouch=false;if(look_)look_={ph:'sort',t:2.2};K.clock(9,50);if(flag('sat.mailed')&&stp()==='sat-morning'){$S.goal();$S.after(2600,()=>$S.phone.receiveScript('vera-aria'))}}
  return true});
 HOOKS.step.push((dt,a,p)=>{if(!on())return;const s=a.scene,n=a.name;K.pads();K.stepBark(dt);
  if(dawn>=0){dawn+=Math.max(0,dt);scenes.room.hour=5.5+4*smooth(.4,6.6,dawn);if(dawn>7)dawn=-1}
  if(lid<1||lidTo<1){lid+=(lidTo-lid)*ease(3.4,dt);if(lidTo===1&&lid>.985)lid=1;lids(lid)}
  if(lock&&!walking(p)){p.x=lock[0];p.y=lock[1];p.v=p.vx=p.vy=0}
  stepWalks(dt);stepCam(dt);for(const G_ of [B,Q])for(const k in G_||{}){const c=G_[k];if(c.mixT<1)c.mixT=Math.min(1,c.mixT+dt/.45);if(!walking(c)&&c.home!==undefined&&!/^sit/.test(c.clip))c.h+=wrap(c.home-c.h)*ease(4,dt)}
  if(!waking&&!shot&&!s.free)K.facing(dt,p,s);K.giveWay(p,s);if(Y&&n==='yard'){stepCar(dt,p);if(Q)holdBoard();if(RAD&&RAD.E.held===p){const st=Y.CAR&&Y.CAR.busy&&Y.CAR.state;if(st==='in'||st==='seated')RAD.E.hide();else RAD.E.show()}}if(globalThis.Hold)Hold.step(dt);
  if(Y&&!Q&&(stp()==='sat-quad'||flag('sat.mailed')&&!scenes.yard.open.length&&n==='wing'))regents();
  let t=null;if(n==='room')t=room(dt,p);else if(n==='hall')t=hall(dt,p);else if(n==='wing')t=mail(dt,p);else t=yard(dt,p);K.showTip(shot||waking?null:t);
  const g=aim(a,p),[m0,m1]=K.marks;K.mark(m1);if(g){if(g[0]!==shown||$S.mission._obj!==g[0]){shown=g[0];$S.mission.objective(g[0])}K.mark(m0,g[1],g[2])}else K.mark(m0);
  const T=$S.time.label(),pl=s.$('place');
  if(n==='room')s.$('now').textContent=T;else if(n!=='hall'){const w=n==='wing'?'<b>Main building</b>The tower stair \u00b7 Saturday '+T:'<b>Redwood Academy</b>'+yardWhere(p)+' \u00b7 Saturday '+T;if(pl.dataset.w!==w){pl.dataset.w=w;pl.innerHTML=w}s.$('goal').textContent=''}});
 // ---------- where the page begins (main.js) ----------
 function begin(id){director.day=true;
  if(Y)yardDay();if(W)wingDay();if(R){scenes.room.hour=9.5;scenes.room.mate=1}if(H){H.MODE=MODE;MODE.setup();const f=H.$('floor');if(f)f.textContent='second floor'}
  if(id==='sat-quad'){regents();Object.assign(Y.player,{x:15.4,y:0,z:0,h:-PI/2});Y.cam={camX:15.4,camY:0,camYaw:-PI/2,camPitch:.08};scene13('campus-night',{fade:2});if(said('sat-quad')){Object.assign(Y.player,{x:0,y:-30.5,h:PI});Y.cam={camX:0,camY:-30.5,camYaw:PI}}return scenes.yard}
  if(flag('sat.essay')){if(flag('sat.mailed')||0){W.place(22.6,0,W.Z0,-PI/2);return scenes.wing}H.place(3.2,24.9,-PI/2,-PI/2);return scenes.hall}
  if(said('sat-essay')){stand(AFTER);R.rise=1;Object.assign(R.player,{x:4.1,y:2.9,h:0,mixk:1});R.cam={camX:4.1,camY:2.9,camZ:0,camYaw:0,camPitch:.1};scene13('dorm-night',{fade:2});return scenes.room}
  R.reset();scene13('dorm-night',{fade:2});return scenes.room}
 HOOKS.start.push(id=>{if(id==='sat-morning'&&!said('sat-essay')&&active===scenes.room)wake()});
 return {begin,carPark,get B(){return B},get Q(){return Q},get gus(){return G},get pull(){return pull},get waking(){return waking},get phase(){return phase},get m6(){return m6},get radios(){return RAD},get driving(){return drive},get hg(){return hg},get wing(){return W},get mailLook(){return look_&&look_.ph},get look(){return look_},cam,V,start_}})();
window.Saturday=Saturday;
