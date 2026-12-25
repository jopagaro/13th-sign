// ---------- Monday, 7:20 to 8:40 AM: the gates, late for class, English, the end (writing/sunday/SCRIPT.md, "7:20 AM · The Gates" to "8:40 AM · English") ----------
// The steps gates, late-for-class and class (../systems/sunday.js), with director.mon set. One walk on one page, as the README's "No cuts" asks:
//  - gates: the Long Way Home ends on the redwood lane short of the Lodge Gate, which Pembroke shut at ten last night and has sat at all night in a folding
//    chair with a blanket, his Jaguar beside him (sun-number). Marina draws him off; the camera goes up over the car park wall to the service gate in its
//    west side (./monday/patch.py), where Mr. Briggs waits (sun-briggs). He opens it, the Porsche rolls in with its lamps off and backs into its bay. Engine off,
//    Marina on Charlie's radio (sun-quite-good), the text from nobody (unknown-number), and he gets out. Then on foot, in his own clothes, with the sun just up:
//    the arch, the quad (Mrs. Caldwell, mon-caldwell), Main's west door, the stairs, the corridor, the back door of Room 12. The tower clock is ten minutes slow.
//  - late-for-class: Miss Sinclair has her back to the room and calls the register over the chalk. While the chalk goes he may move, when it stops he keeps still,
//    and the third board from the door is the one everybody knows. Brooks's foot, Fitz trying to tell, Charlie's question, Elliot's second "Here". Caught, he backs
//    out to the door and has it all again; the third time she writes until he is in his chair. Nobody can fail it. It ends when he sits.
//  - class: his head goes down on the star chart; the sun slides along the wall, the board fills and is wiped, pages turn too fast; then one pair of heels,
//    the plan's last scene word for word (mon-class), Vera looks over, he smiles, and the credits roll. Then Sign13's last card (missionMeta.sunday.end).
// Lines are played by id from Sign13Data; nothing anybody says is written here. Nothing goes to black but the credits.
const Monday=(()=>{
 const K=Afternoon.kit,{far2,ease}=K,mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wait=ms=>$S.cutscene.wait(ms),DT=window.Sign13Data;
 // skip-onfoot: the gates and the class are cutscenes (Sign13.cutscene): a tap of Esc fast-forwards one (waits end at once, walks, drives and the camera arrive, lines skipped, cues still fire)
 const CUT=label=>$S.cutscene.begin({label}),FF=()=>$S.cutscene.skipping;
 const on=()=>!!director.mon;
 let Y=null,W=null,C=null,phase='',lock=null;
 const st=()=>stp();
 const day3=m=>3*1440+m;                                     // Monday is day 3 of the story's clock
 const hm=(h,m)=>day3(h*60+m);

 // ---------- words of its own: lines said in passing (the room does not stop for them), the chalk, the credits ----------
 const host=document.createElement('div');host.id='monday';
 host.innerHTML=`<style>#monday{position:fixed;inset:0;pointer-events:none;z-index:35;font-family:Georgia,"Times New Roman",serif;color:#eadfc4}
#monday .say{position:absolute;left:50%;bottom:15%;transform:translateX(-50%);width:min(70%,52em);text-align:center;font-size:clamp(14px,1.45vw,21px);line-height:1.35;text-shadow:0 0 .5em #000,0 0 .15em #000;opacity:0;transition:opacity .2s}
#monday .say b{display:block;color:#c9a24a;letter-spacing:.16em;text-transform:uppercase;font-weight:normal;font-size:.68em;margin-bottom:.25em}
#monday .chalk{position:absolute;left:50%;top:7.5%;transform:translateX(-50%);font-size:clamp(12px,1.05vw,16px);letter-spacing:.2em;text-transform:uppercase;padding:.45em 1.1em;border:1px solid #eadfc455;background:#0007;opacity:0;transition:opacity .3s,color .15s,border-color .15s}
#monday .chalk.stop{color:#e8a08a;border-color:#e8a08a99}
#monday .roll{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 2.2s;overflow:hidden}
#monday .roll .in{position:absolute;left:0;right:0;top:100%;text-align:center;font-size:clamp(15px,1.55vw,24px);line-height:1.55;color:#d9cfb6}
#monday .roll h1{font-weight:normal;font-size:2.6em;letter-spacing:.12em;color:#eadfc4;margin:0 0 .2em}#monday .roll h2{font-weight:normal;font-size:.8em;letter-spacing:.3em;text-transform:uppercase;color:#c9a24a;margin:3.2em 0 .9em}
#monday .roll p{margin:.15em auto;max-width:38em}#monday .roll .n{color:#eadfc4}#monday .roll .s{font-size:.8em;color:#a99f88}#monday .roll .skip{position:absolute;right:2.5%;bottom:3%;font-size:.75em;letter-spacing:.18em;color:#776f60;text-transform:uppercase}</style>
<div class="say"></div><div class="chalk"></div><div class="roll"><div class="in"></div><div class="skip">Enter · faster</div></div>`;
 document.body.append(host);
 const sayEl=host.querySelector('.say'),chalkEl=host.querySelector('.chalk'),rollEl=host.querySelector('.roll'),rollIn=rollEl.querySelector('.in');
 {const A=window.Sound13;if(A&&A.defineScene)A.defineScene('mon-classroom',{music:'dorm',open:1,musicLevel:.3,room:.8,fire:0,space:'hall',send:.2,vehicle:0,tunnel:0})}   // as classroom.js's own, quieter
 const NAMES={SINCLAIR:'Miss Sinclair','MRS. CALDWELL':'Mrs. Caldwell','MR. BRIGGS':'Mr. Briggs',ELLIOT:'Elliot',TRIPP:'Tripp',DASH:'Dash',VERA:'Vera',CHARLIE:'Charlie',BROOKS:'Brooks',FITZ:'Fitz',ELI:'Eli',MARINA:'Marina'};
 const nameOf=w=>NAMES[w]||(w||'').toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
 // a talk read from Sign13Data.dialogue, said in passing: each line shown for as long as it takes to read; beats call their cue and wait their pause
 const barks=[];let bark=null,barkT=0;
 function pass(id,cues={},first=false){const L=DT.dialogue[id];if(!L)return Promise.resolve();return new Promise(done=>{const B=L.map((l,i)=>({l,cues,last:i===L.length-1?done:null}));if(first)barks.unshift(...B);else barks.push(...B)})}
 function hushBarks(){for(const b of barks)if(b.last)b.last();barks.length=0;bark=null;sayEl.style.opacity=0}
 function stepBarks(dt){if(bark){barkT-=dt*1000;if(barkT>0)return;if(bark.l.text)sayEl.style.opacity=0;const b=bark;bark=null;if(b.last)b.last();barkT=-180;return}
  if(barkT<0){barkT+=dt*1000;return}const b=barks.shift();if(!b)return;bark=b;const l=b.l;
  if(l.cue&&b.cues[l.cue])try{b.cues[l.cue]()}catch(e){console.error(e)}
  if(l.text){sayEl.innerHTML='<b></b><span></span>';sayEl.firstChild.textContent=nameOf(l.who);sayEl.lastChild.textContent=l.text;sayEl.style.opacity=1;barkT=(l.pause||0)*0+1000+l.text.length*58;if(window.People&&People.say)People.say(l.who,barkT)}
  else barkT=l.pause||300}
 const barking=()=>!!bark||barks.length>0;

 // ---------- a camera that travels (as in satend.js), here also over something: a third point it bends toward ----------
 let shot=null;
 const cam=(v,dur=1.6,via=null)=>{if(FF())dur=1e-3;const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:v,via,t:0,dur}},camBack=(dur=1.2)=>{if(FF())dur=1e-3;shot={s:active.scene,a:active.scene.free,b:null,t:0,dur}};
 function stepCam(dt){if(!shot)return;const c=shot,s=c.s,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);if(!c.a||s!==active.scene){shot=null;return}c.t+=dt;if(FF())c.t=Math.max(c.t,c.dur);const k=smooth(0,1,c.t/c.dur);let b=typeof c.b==='function'?c.b():c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
  let eye=m(c.a.eye,b.eye,k);if(c.via){const q=c.via,u=1-k;eye=c.a.eye.map((x,i)=>u*u*x+2*u*k*q[i]+k*k*b.eye[i])}
  s.free={eye,at:m(c.a.at,b.at,k),fov:mix(c.a.fov,b.fov||.95,k)};if(c.t>=c.dur&&typeof c.b!=='function'){shot=null;if(!c.b)s.free=null}}
 const follow=(f,dur=1.6)=>{const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:f,t:0,dur}};    // a camera that keeps moving: f() each frame

 // ---------- people who walk somewhere (saturday.js's go) ----------
 const walks=[];
 const pose=(k,clip)=>{if(k.clip!==clip)Object.assign(k,{clip0:k.clip,idle0:k.idle,clip,idle:0,mixT:0})};
 function go(k,pts,h,v=1.2,heels=null){return new Promise(done=>{const i=walks.findIndex(w=>w.k===k);if(i>=0)walks.splice(i,1);if(/^sit/.test(k.clip))pose(k,'idle');walks.push({k,pts:pts.slice(),h,v,done,s:k.v||0,t:0,heels,ph:0,snap:FF()})})}
 function stepWalks(dt){for(const w of [...walks]){if(w.snap||FF()){const k=w.k,q=w.pts[w.pts.length-1];k.x=q[0];k.y=q[1];if(w.h!==undefined)k.h=k.home=w.h;k.v=0;walks.splice(walks.indexOf(w),1);w.done();continue}const k=w.k,q=w.pts[0],dx=q[0]-k.x,dy=q[1]-k.y,d=Math.hypot(dx,dy),end=w.pts.length<2,t=wrap(Math.atan2(dx,dy)-k.h);
   k.h+=Math.max(-4*dt,Math.min(4*dt,t));const top=typeof w.v==='function'?w.v():w.v;w.s+=((end?Math.min(top,d*2.4+.12):top)*Math.max(.05,Math.cos(t))-w.s)*ease(6,dt);k.v=w.s;const m=Math.min(d,Math.max(0,w.s)*dt);w.t+=dt;k.x+=Math.sin(k.h)*m;k.y+=Math.cos(k.h)*m;
   if(w.heels){w.ph+=m/.62;if(w.ph>=1){w.ph-=1;heel(w.heels(k))}}
   if(d<(end?.06:.3)||w.t>20){w.pts.shift();w.t=0;if(!w.pts.length){k.v=0;if(w.h!==undefined)k.home=w.h;walks.splice(walks.indexOf(w),1);w.done()}}}}
 // the one sound the end has: a heel on old boards. Sound13's footsteps are off for the whole game, so this one is made here, short and dry
 function heel(gain=1){const S=window.Sound13,i=S&&S.instance,ctx=S&&S.ctx;if(!i||!ctx||ctx.state!=='running')return;const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*.09),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  for(let j=0;j<n;j++){const e=Math.exp(-j/(ctx.sampleRate*.006)),e2=Math.exp(-j/(ctx.sampleRate*.025));d[j]=(Math.random()*2-1)*e*.9+Math.sin(j/ctx.sampleRate*2*PI*190)*e2*.5}
  const src=ctx.createBufferSource();src.buffer=b;const f=ctx.createBiquadFilter();f.type='peaking';f.frequency.value=2600;f.Q.value=1.4;f.gain.value=8;const g=ctx.createGain();g.gain.value=.55*gain;src.connect(f);f.connect(g);g.connect(i.footBus||i.output);src.start(t)}

 // ---------- cars on a curve (saturday.js's way): the 911, Marina's car, the Jaguar ----------
 const curveOf=R=>{const P=[];for(let i=0;i<R.length-1;i++){const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)];for(let k=0;k<16;k++){const t=k/16,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);P.push([f(0),f(1)])}}P.push(R[R.length-1]);const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return {len:S[S.length-1],at(s){s=Math.max(0,Math.min(S[S.length-1]-1e-4,s));let i=S.findIndex(v=>v>s);if(i<1)i=1;const k=(s-S[i-1])/(S[i]-S[i-1]||1);return [mix(P[i-1][0],P[i][0],k),mix(P[i-1][1],P[i][1],k)]}}};
 const drives=[];let shadowsDirty=false,body0=null;
 function placeCar(k){k.model=Y.carModel(k);if(k===Y.CARS[0]&&Y.CAR){Y.CAR.model.body.set(k.model);Y.CAR.model.door.set(k.model)}shadowsDirty=true}
 function drive(k,pts,{top=5,acc=2.5,brake=3,rev=false,v0=0}={}){return new Promise(done=>{const i=drives.findIndex(d=>d.k===k);if(i>=0)drives.splice(i,1);drives.push({k,c:curveOf([[k.x,k.y],...pts]),s:0,v:v0,top,acc,brake,rev,done,snap:FF()})})}
 function stepDrives(dt){for(const d of [...drives]){if(d.snap||FF()){d.s=d.c.len;const a=d.c.at(d.s-1.8),p=d.c.at(d.s);d.k.x=p[0];d.k.y=p[1];d.k.h=Math.atan2(p[0]-a[0],p[1]-a[1])+(d.rev?PI:0);placeCar(d.k);drives.splice(drives.indexOf(d),1);d.done();continue}const left=d.c.len-d.s,top=Math.min(d.top,Math.sqrt(2*d.brake*Math.max(0,left))+.08);d.v+=clamp(top-d.v,-d.brake*1.6*dt,d.acc*dt);d.s+=d.v*dt;
   const a=d.c.at(d.s-.9),b=d.c.at(d.s+.9),p=d.c.at(d.s);d.k.x=p[0];d.k.y=p[1];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.25){const h=Math.atan2(b[0]-a[0],b[1]-a[1])+(d.rev?PI:0);d.k.h+=wrap(h-d.k.h)*ease(9,dt)}placeCar(d.k);
   if(left<.02){drives.splice(drives.indexOf(d),1);d.done()}}
  if(shadowsDirty&&Y&&!Y.gone){shadowsDirty=false;Y.staticShadows()}}

 // ================= 7:20 AM · the gates =================
 // the lane outside the Lodge Gate (0,-57): the turnout where the race leaves the two cars, Pembroke's chair in the gateway, the Jaguar beside him
 const BAY=[-11,-48.6,PI/2],TURN={eli:[-1.5,-70.6,0],marina:[1.7,-71.1,0]},CHAIR=[-.2,-58.55,PI],JAG=[4.3,-59.7,PI/2];
 // the service gate in the car park's west wall (./monday/patch.py): its two leaves hinged at the piers, Mr. Briggs inside it
 const SG={x:-15.2,n:-41.3,s:-43.7},BRIGGS=[-13.95,-40.6,-2.56],ASIDE=[-13.5,-39.2];
 const APPROACH=[[-27,-42.6],[-18.35,-42.5]],IN_FWD=[[-15.2,-42.5],[-11,-42.5],[-7.6,-41.8],[-5.2,-40.4]],IN_REV=[[-6.5,-41.3],[-7.5,-43.1],[-8.2,-45.6],[-9.2,-47.9],[-10.15,-48.5],[-11,-48.6]];
 const SHOT={tower:{eye:[1.2,-79.5,2.3],at:[16,-8,19],fov:.62},lane:{eye:[.25,-77.6,1.38],at:[.6,-60.5,1.55],fov:.52},drive:{eye:[-.6,-75.2,1.9],at:[9,-61,1.3],fov:.7},
  over:[-4,-56,9.5],gate:{eye:[-11.0,-44.3,1.7],at:[-16.8,-41.6,1.2],fov:.78},side:{eye:[-11.6,-45.6,1.8],at:[-17,-42.2,1.0],fov:.82},
  wind:{eye:[-7.9,-48.0,1.22],at:[-11.0,-48.25,1.02],fov:.62}};
 let G={};                                              // the props and people at the gates
 const prop=(mesh,x,y,h,paint=[-1,1,0])=>{const k={mesh,x,y,h,paint};k.model=Y.carModel(k);Y.CARS.push(k);return k};
 const unprop=k=>{const i=Y.CARS.indexOf(k);if(i>=0)Y.CARS.splice(i,1);shadowsDirty=true};
 const look=(S,n)=>({...S.castLook(n),as:n});
 const person=(S,n,x,y,h,clip,o)=>{const k=Object.assign(S.makeChar(x,y,h,look(S,n)),{home:h,clip,still:1,led:1},o);S.chars.push(k);return k};
 function sunrise(){const H=Y.HOURS&&Y.HOURS.morning;if(!H)return;
  // twenty minutes after sunrise: the sun low in the east and warm, long shadows, the sky still pale at the horizon (the scene's morning, lowered)
  const d=[.80,-.40,.33],l=Math.hypot(...d);H.dir=d.map(v=>v/l);H.sunC=[1.75,1.22,.78];H.amb0=[.27,.255,.25];H.amb1=[.42,.47,.58];H.glow=[.62,.42,.24];H.hor=[.80,.66,.52];H.zen=[.22,.36,.58];H.fog=[.62,.6,.6];H.wet=.35;H.win=.42;
  Y.setHour(15.5);Y.setHour(7.4)}
 function gatesSet(){if(!Y)return;sunrise();Y.ENV.home=false;
  const CS=Y.CARS,P=CS[0];body0=body0||Float32Array.from(Y.CAR?Y.CAR.model.body:[]);
  G.chair=prop('campchair',...CHAIR);G.lap=prop('lapblanket',...CHAIR);
  G.jag=prop('tourer',...JAG,[.03,.11,.06]);G.marina=prop('aria',TURN.marina[0],TURN.marina[1],TURN.marina[2],[.55,.56,.58]);   // her car: Aria's model in silver (elysium/street.js)
  G.gn=prop('gateleaf',SG.x,SG.n,PI/2);G.gs=prop('gateleaf',SG.x,SG.s,-PI/2);
  Object.assign(P,{x:TURN.eli[0],y:TURN.eli[1],h:TURN.eli[2]});placeCar(P);
  // Pembroke sits facing down the lane, his back to the shut gate; seated clips stand a quarter metre in front of the seat (saturday.js)
  G.pem=person(Y,'pembroke',CHAIR[0]+Math.sin(CHAIR[2])*.24,CHAIR[1]+Math.cos(CHAIR[2])*.24,CHAIR[2],'sit',{who:'PEMBROKE'});
  G.briggs=person(Y,'briggs',...BRIGGS,'idle',{who:'MR. BRIGGS'});
  Y.staticShadows()}
 // he sits in the 911 while it moves: his place in it is the clip's mark, carried with the car
 // (EnterCar puts him at its mark by the bay every frame; this moves him from there to where the car is now. mk: the mark in the car's own frame)
 function inCar(p){const C_=Y.CAR,P=Y.CARS[0];if(!C_||C_.state!=='seated')return;if(!C_.mk){const B=BAY,c=Math.cos(B[2]),s=Math.sin(B[2]),dx=p.x-B[0],dy=p.y-B[1];C_.mk=[dx*c-dy*s,dx*s+dy*c,wrap(p.h-B[2])]}const mk=C_.mk,c=Math.cos(P.h),s=Math.sin(P.h);
  p.x=P.x+mk[0]*c+mk[1]*s;p.y=P.y-mk[0]*s+mk[1]*c;p.h=P.h+mk[2];p.v=p.vx=p.vy=0}
 async function gatesPlay(){const cs=CUT('mon-gates');phase='cine';director.hushed=true;$S.mission.objective(null);const p=Y.player,C_=Y.CAR;
  // he is in the car: seated by the scene's own mark at the bay, carried from there (inCar)
  if(C_){C_.sit(p);C_.power(0);C_.lit.head=C_.lit.tail=0;for(const l of C_.lights)if(l.k!=='dome')l.i=0;for(const g of C_.glows)g.c.fill(0);C_.mk=null;inCar(p);placeCar(Y.CARS[0])}
  Y.free={...SHOT.tower};cam(SHOT.lane,5.2);await wait(2600);
  await $S.dialogue.play('sun-number',{letterbox:true,onLine(who,l){
   if(l.cue==='the-chair'){pose(G.pem,'stand');Object.assign(G.pem,{x:CHAIR[0]+Math.sin(CHAIR[2])*.5,y:CHAIR[1]+Math.cos(CHAIR[2])*.5});$S.after(1100,()=>{unprop(G.lap);G.fold=prop('foldblanket',...CHAIR)})}
   if(l.cue==='marina-goes'){marinaGoes()}}});
  await wait(900);
  // up over the car park wall to the service gate, while the 911 goes round the outside of the car park by the lane (out of the picture)
  cam(SHOT.gate,5.4,SHOT.over);await wait(1500);const P=Y.CARS[0];Object.assign(P,{x:APPROACH[0][0],y:APPROACH[0][1],h:PI/2});placeCar(P);$S.time.set(hm(7,41));
  await wait(1400);await drive(P,[APPROACH[1]],{top:3.2,brake:1.6,v0:3});await wait(500);
  await $S.dialogue.play('sun-briggs',{letterbox:true,onLine(who,l){if(l.cue==='briggs-opens'){openGate();cam(SHOT.side,2.2)}}});
  // in, lamps off, and back into his bay
  follow(()=>({eye:[-3.6,-45.2,2.5],at:[P.x,P.y,.7],fov:.8}));
  await drive(P,IN_FWD,{top:2.6,acc:1.4,brake:1.6,v0:.4});await wait(450);
  await drive(P,IN_REV,{top:1.5,acc:1.1,brake:1.2,rev:true});Object.assign(P,{x:-11,y:-48.6,h:PI/2});placeCar(P);if(C_)C_.model.body.set(body0),C_.model.door.set(body0);
  cam(SHOT.wind,2.4);await wait(1200);$S.time.set(hm(7,47));
  await $S.dialogue.play('sun-quite-good',{letterbox:true});
  await wait(900);$S.time.set(hm(7,49));await cs.guard($S.phone.receiveScript('unknown-number'));await wait(2600);
  // out of the car, and on foot
  if(cs.skipped){const P_=Y.CARS[0];Object.assign(P_,{x:-11,y:-48.6,h:PI/2});placeCar(P_);if(C_&&body0)C_.model.body.set(body0),C_.model.door.set(body0);$S.time.set(hm(7,49))}   // in his bay, as after the drive in
  shot=null;Y.free=null;cs.end();if(C_){C_.mk=null;C_.getOut(p)}phase='out';director.hushed=false;
  const t0=performance.now();while(C_&&C_.state!=='idle'&&performance.now()-t0<9000)await wait(100);
  Y.cam={camX:p.x,camY:p.y,camYaw:p.h+.25,camPitch:.08};phase='walk';$S.time.set(hm(7,50));walkT=0}
 $S.on('cutscene:skip',()=>{if(!on())return;stepWalks(0);stepDrives(0);if(shot)shot.t=shot.dur;if(lapse)lapse.k=1});   // at the tap itself: walks and drives arrive, the camera move and the time-lapse end
 function marinaGoes(){const M=G.marina,J=G.jag,Pm=G.pem;
  drive(M,[[1.9,-66.5],[3.6,-63.6],[9,-62.4],[22,-61.9],[60,-62]],{top:13,acc:6.5,brake:20}).then(()=>unprop(M));   // motion-cars (wave 3): half a metre further south past the Jaguar's nose (its old line ran 12 cm into it); same start, same way out
  engine('v12',M,6.5);
  cam(SHOT.drive,2.6);
  go(Pm,[[JAG[0]-.9,JAG[1]+1.05]],PI,1.1).then(()=>{Pm.x=-60;Pm.y=-90;Pm.gone=1;const S=window.Sound13;S&&S.door&&S.door('close',{gain:.5});
   $S.after(500,()=>{drive(J,[[9,-60.4],[22,-61.0],[60,-61.6]],{top:11,acc:4.5,brake:20}).then(()=>unprop(J));engine('v8',J,4.5)})})}
 // an engine for a car that drives off: Sound13's own, louder as it goes, then gone
 function engine(type,k,acc){const S=window.Sound13;if(!S||!S.engine)return;let e=null;try{const T=S.engineTypes||[];e=S.engine(T.includes(type)?type:T[0],{gain:.0})}catch(x){return}const t0=performance.now();
  const tick=()=>{const t=(performance.now()-t0)/1000;if(t>7||!e){e&&e.stop&&e.stop(.6);return}const d=Math.hypot(k.x-.4,k.y+77),g=clamp(5/(d+1),0,.9)*clamp(t*3,0,1);try{e.update({rpm:Math.min(7600,1800+t*1500),throttle:t<4.5?.9:.2,gain:g,gear:t<2.4?1:2})}catch(x){}requestAnimationFrame(tick)};tick()}
 function openGate(){const a={t:0};const tick=()=>{a.t=Math.min(1,a.t+1/60/2.2);const k=smooth(0,1,a.t);G.gn.h=PI/2+k*PI/2*.96;G.gs.h=-PI/2-k*PI/2*.96;placeCar(G.gn);placeCar(G.gs);if(a.t<1)requestAnimationFrame(tick)};$S.after(500,tick);
  const S=window.Sound13;S&&S.door&&S.door('open',{heavy:true,gain:.45});$S.after(1500,()=>go(G.briggs,[ASIDE],PI*.75,1))}

 // ---------- the walk: the arch, the quad, Main's west door, the stairs, Room 12 ----------
 let walkT=0,cald=null,caldSaid=false;
 function caldwell(){if(cald||!Y)return;cald=person(Y,'caldwell',.45,17.5,PI,'walk',{who:'MRS. CALDWELL'});cald.still=0;go(cald,[[.45,-6],[.4,-21],[.4,-27]],PI,1.05).then(()=>{cald.x=-60;cald.y=-90;cald.gone=1})}
 function doors(a,p){for(const o of [D.west,D.en]){if(!o)continue;const d=o.d,side=d.a.env===a?d.a:d.b.env===a?d.b:null;if(!side)continue;const r=Math.hypot(p.x-side.x,p.y-side.y),level=Math.abs(p.z-(side.z||0))<.9;
   if(o.to&&(r>3.6||!level))o.swing(0);else if(!o.to&&r<(o===D.en?1.6:2.4)&&level&&!a.open.length&&!d.other(a).open.length){o.swing(1);doorSound('open',{heavy:o===D.west,gain:o===D.en?.25:.55})}}}
 function aim(a,p){const n=a.name,id=st();if(phase!=='walk'||id!=='gates')return null;const O='English \u00b7 Room 12, on the third floor of Main';
  if(n==='yard')return p.y<-21.5?[O,[0,-20.5,3.4],'The arch']:[O,[20.4,0,3.3],'Main \u00b7 west door'];
  if(n==='wing'){const w=a.scene;return p.z<w.Z3-.6?[O,[25.5,4.6,p.z+2.6],'Up the stairs']:[O,[w.DOOR12,w.CY1,w.Z3+2.35],'Room 12']}
  return [O,null]}

 // ================= 8:02 AM · late =================
 // who sits where on Monday (classroom.js: COLX, ROWY; row 0 is the back row, by the door). The Regents in the back row, Vera at her own desk across the
 // aisle from his empty chair, and the window column in front of him left empty (the cameras stand there at the end)
 const COLX=[-2.55,-.85,.85,2.55],ROWY=[2.75,4.2,5.65,7.1],SEATY=-.47,SEAT=[-2.55,3.73],AISLE=[-1.91,3.78];
 const SEATS={charlie:[0,0,'charlie',.12],s04:[1,0,'s14',-.95],s05:[2,0,'s06',.05],s11:[3,0,'s08',-.08],julian:[1,1,'julian',-.04],s10:[3,1,'dash',.03],darius:[2,3,'darius',.06],s13:[1,2,'elliot',-.05],theo:[2,2,'theo',.04],sebastian:[3,2,'sebastian',-.06],s09:[3,3,'s09',.08],roommate:[1,3,'roommate',-.03]};
 const FOOT=[-1.62,2.38],FOOTBOX=[-2.05,2.12,-1.35,2.62],BOARD=[2.22,.6,3.06,1.12];
 let R={},chalk={on:true,t:3,grace:0,hold:0,lock:0,long:false},caught=0,boardSaid=false,used={},back=null,seated=0,inside=false;
 const fitzLine=()=>$S.flag('rivalry.won')?'mon-fitz-won':'mon-fitz-lost';
 function classSet(){C=at('classroom');if(!C)return;$S.flag('dlg.classroom',1);
  const L=window.People&&People.sets.s&&People.sets.s.info.looks,T=window.People&&People.sets.t&&People.sets.t.info.looks;
  for(const n of C.npcs){const k=n.as;if(SEATS[k]){const [i,j,look,h]=SEATS[k];if(L&&L[look]){const {outfit,face,hairdo,tall,model}=L[look];Object.assign(n,{outfit,face,hairdo,tall,...(model?{model}:{})})}
    Object.assign(n,{as:look,x:COLX[i],y:ROWY[j]+SEATY,z:0,h,clip:'sit',still:1,v:0,pit:0,roll:0,gone:0});R[look]=n}
   else if(k==='sinclair'){Object.assign(n,{x:.55,y:9.32,h:.0,clip:'talk',still:1});R.sinclair=n}
   else if(k==='vera_uniform'){Object.assign(n,{x:COLX[2],y:ROWY[1]+SEATY,h:0,clip:'sit',still:1,way:-1,gone:0,mixT:1,v:0});R.vera=n}}
  // Brooks asleep, turned to the aisle with his leg out in it
  if(R.s14)Object.assign(R.s14,{clip:'sitx',h:-.95});
  C.BOXES.push(R.footBox=FOOTBOX.slice());
  // Monday's board (paintBoard), and the star chart under his arm on the desk
  board(0,0);essay(true);
  // the morning: Room 12's windows face west over the quad (../docs/CAMPUS.md), so at eight the sun is behind the building, low in the east. No sun comes in and
  // there are no patches on the desks: the room is lit by the bright sky over the quad, cool, and the quad and North Hall's front outside are in full sun
  const Lt=C.ENV.cLIGHT;if(Lt){R.sun0=Lt.sunD.slice();R.sky0=Lt.skyC.slice();R.amb0=Lt.ambC.slice();setSun(0)}
  C.$('place').innerHTML='<b>English</b>Room 12 \u00b7 Monday';C.$('goal').textContent='';const t=C.$('toast');if(t)t.style.display='none'}   // Friday's last words, not Monday's
 function setSun(k){const Lt=C&&C.ENV.cLIGHT;if(!Lt)return;const d=[.78,mix(.34,.12,k),mix(.26,.48,k)],l=Math.hypot(...d);for(let i=0;i<3;i++)Lt.sunD[i]=d[i]/l;Lt.sunC[0]=Lt.sunC[1]=Lt.sunC[2]=0;
  // the sky's light through the glass grows as the morning goes on: that, the board and the pages are what show the time going by
  const f=mix(1.55,1.85,k);if(R.sky0)for(let i=0;i<3;i++){Lt.skyC[i]=R.sky0[i]*f*[.94,1,1.1][i];Lt.ambC[i]=R.amb0[i]*mix(1.25,1.4,k)*[.97,1,1.05][i]}}
 // the star chart he typed the essay on, face down on his desk, under his arm: a leaf of the classroom's own kind, with the page from its atlas
 let sheet=null;
 function essay(show){const env=scenes.classroom;if(!env||env.gone)return;if(!sheet){const T=r=>[r[0]/2048,r[1]/2048,(r[0]+r[2])/2048,(r[1]+r[3])/2048],uv=T([1264,1608,290,400]),x=SEAT[0]+.04,y=ROWY[1]-.06,z=.803,w=.105,d=.145,a=.12,c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+u*c+v*s,y-u*s+v*c,z];
   const V=[],q=[[-w,-d,uv[0],uv[3]],[w,-d,uv[2],uv[3]],[w,d,uv[2],uv[1]],[-w,-d,uv[0],uv[3]],[w,d,uv[2],uv[1]],[-w,d,uv[0],uv[1]]];for(const [u,v,s_,t] of q)V.push(...P(u,v),0,0,1,s_,t,8);sheet=new Leaf(GL,V,[0,0],0)}
  const i=env.leaves.indexOf(sheet);if(show&&i<0)env.leaves.push(sheet);if(!show&&i>=0)env.leaves.splice(i,1)}

 // ---------- the board: Monday's date, the reading, and the sentence she writes while she calls the register ----------
 const bc=document.createElement('canvas');bc.width=2048;bc.height=556;let boardKey='';
 const QUOTE=[['Cowards die many times before their deaths;',1],['The valiant never taste of death but once.',1],['Julius Caesar, II.ii',0]];
 const LONG=[['There is a tide in the affairs of men',1],['Which, taken at the flood, leads on to fortune;',1],['Omitted, all the voyage of their life',1],['Is bound in shallows and in miseries.',1],['On such a full sea are we now afloat,',1],['And we must take the current when it serves,',1],['Or lose our ventures.',1],['Brutus, IV.iii',0]];
 // k: how much of the writing is done (0 to 1); wipe: 0 written, 1 wiped away; set: 0 the register's quotation, 1 the long one, 2 the lesson (the time going by)
 function board(k,wipe,set=0){const key=[(k*60|0),(wipe*8|0),set].join();if(key===boardKey||!C)return;boardKey=key;const x=bc.getContext('2d'),W=2048,H=556;let sd=11;const r=()=>(sd=sd*16807%2147483647)/2147483647;
  x.fillStyle='#1d2427';x.fillRect(0,0,W,H);for(let i=0;i<300;i++){x.strokeStyle='rgba(215,222,212,'+(.012+.024*r()+.05*wipe)+')';x.lineWidth=26+70*r();const px=r()*W,py=r()*H,l=120+320*r(),a=(r()-.5)*.7;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+l*.5,py+70*(r()-.5),px+l*Math.cos(a),py+l*Math.sin(a));x.stroke()}
  const HAND='"Bradley Hand","Segoe Print","Comic Sans MS",cursive',chalkT=(t,px,py,size,o={})=>{x.save();x.translate(px,py);x.rotate(o.rot||0);x.font=(o.plain?'':'bold ')+size+'px '+HAND;x.textAlign=o.align||'left';x.textBaseline='alphabetic';x.fillStyle='rgba(240,238,226,'+((o.a??.93)*(1-wipe*.92))+')';x.shadowColor='rgba(240,238,226,.3)';x.shadowBlur=size*.07;x.fillText(t,0,0);const w=x.measureText(t).width;x.restore();return w};
  chalkT('English IV',52,62,40,{plain:1,a:.8});chalkT('Mon. 16 Oct.',W-52,62,40,{plain:1,a:.8,align:'right'});
  if(set<2){const w0=chalkT('ESSAYS IN TODAY',52,150,44);x.strokeStyle='rgba(240,238,226,.8)';x.lineWidth=4;x.beginPath();x.moveTo(52,164);x.lineTo(52+w0,166);x.stroke();chalkT('“Is character destiny?”',60,218,34,{plain:1,a:.8});chalkT('Act III, scene i for Tues.',60,270,32,{plain:1,a:.75})}
  // the sentence, letter by letter as far as the chalk has gone
  const lines=set===1?LONG:set===2?[['FATE  vs.  FREE WILL',1],['the conspirators: who chooses?',0]]:QUOTE,size=set===1?40:52,x0=set===1?640:700,y0=set===1?110:190,dy=set===1?52:72;
  let n=Math.floor(k*lines.reduce((a,l)=>a+l[0].length,0));lines.forEach(([t,big],i)=>{if(n<=0)return;const s=t.slice(0,n);n-=t.length;chalkT(s,big?x0:x0+760,y0+i*dy,big?size:30,{plain:!big,rot:-.004*i})});
  x.fillStyle='rgba(29,36,39,.6)';for(let i=0;i<18000;i++)x.fillRect(r()*W,r()*H,1+r()*2,1+r()*1.5);
  const tex=C.ENV.decorTex&&C.ENV.decorTex(),gl=C.gl;if(!tex)return;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,bc);gl.generateMipmap(gl.TEXTURE_2D)}

 // ---------- the sneak ----------
 let writ=0;                                                  // how far the sentence on the board has got
 function chalkStop(ms){chalk.on=false;chalk.lock=ms/1000;chalk.grace=.45}
 function lateStart(){phase='late';inside=true;caught=0;used={};seated=0;writ=0;chalk={on:true,t:3.2,grace:0,hold:0,lock:0,long:false};
  // the register: Kingsley, Marsh, Moretti, Okafor; and if his chair is still empty when she gets to it, Elliot answers for him
  pass('mon-register-1',{'vera-at-the-chair':()=>{if(R.vera){turn(R.vera,-.6,.5);$S.after(2200,()=>{if(R.vera&&phase==='late')turn(R.vera,0,.6)})}}}).then(()=>{if(phase!=='late'||seated)return;
   pass('mon-register-elliot',{'chalk-stops':()=>chalkStop(1900)})})}
 function caughtBy(why){if(back||seated)return;caught++;const id=caught===1&&why==='board'&&!boardSaid?'mon-caught-1':caught>=3?'mon-caught-3':boardSaid||caught===1?'mon-caught-2':'mon-caught-1';if(id==='mon-caught-1')boardSaid=true;
  hushBarks();pass(id);if(caught>=3)chalk.long=true;
  const S_=R.sinclair;if(S_){pose(S_,'idle');turn(S_,PI*.94,.45);$S.after(2800,()=>turn(S_,0,.6))}   // she turns round from the board
  // he backs out to the door, and all he had used is there again
  back={t:0};const s=C;s.sim={f:0,r:0,run:0,to:[2.8,.42]};used.charlie=false;chalk.on=true;chalk.t=4;chalk.lock=0}
 function stepLate(dt,p){const s=C;if(!s)return;
  // crouched, and slowly, until he sits
  if(!seated){p.crouch=true;const v=Math.hypot(p.vx,p.vy),top=back?1.1:.95;if(v>top){const k=top/v;p.x-=p.vx*(1-k)*dt;p.y-=p.vy*(1-k)*dt;p.vx*=k;p.vy*=k;p.v=top}}
  if(back){back.t+=dt;if(Math.hypot(p.x-2.8,p.y-.42)<.18||back.t>6){s.sim=null;back=null;p.vx=p.vy=0;s.cam={camYaw:0};chalk.cool=2.2}return}
  if(chalk.cool>0)chalk.cool-=dt;
  if(seated){return}
  // the chalk: writing for a few seconds, then a pause; after the third time she writes and does not stop until he sits
  if(chalk.lock>0){chalk.lock-=dt;if(chalk.lock<=0){chalk.on=true;chalk.t=2.5+Math.random()*1.2}}
  else if(chalk.long){chalk.on=true}
  else{chalk.t-=dt;if(chalk.t<=0){chalk.on=!chalk.on;chalk.t=chalk.on?2.6+Math.random()*1.8:1.25+Math.random()*.6;if(!chalk.on)chalk.grace=.45}}
  if(chalk.charlie>0){chalk.charlie-=dt;chalk.on=true;chalk.lock=0}
  if(chalk.on){writ=Math.min(1,writ+dt/(chalk.long?60:26));board(writ,0,chalk.long?1:0)}
  if(!chalk.on&&chalk.grace>0)chalk.grace-=dt;
  if(R.sinclair){pose(R.sinclair,chalk.on?'talk':'idle');R.sinclair.x=mix(.25,1.65,writ)+.05*Math.sin(s.clock*1.3)}
  // heard: moving while the chalk is still, or the board everybody knows about
  // (a moment's grace after each time he is sent back; after the third time she hears nothing more)
  if(p.y>.05&&!(chalk.cool>0)&&caught<3){if(!chalk.on&&chalk.grace<=0&&p.v>.16)return caughtBy('still');if(p.x>BOARD[0]&&p.x<BOARD[2]&&p.y>BOARD[1]&&p.y<BOARD[3]&&p.v>.05)return caughtBy('board')}
  // Charlie buys him time once (again after each time he has to go back): out in the open behind the back row, once the register has stopped
  if(!used.charlie&&p.y<1.95&&p.x<2.2&&p.x>-1.3&&p.x<1.95&&!barking()&&chalk.on){used.charlie=true;chalk.charlie=9;pass('mon-charlie')}
  // Fitz, as he passes behind him
  if(!used.fitz&&p.y<1.95&&Math.abs(p.x-COLX[2])<.55){used.fitz=true;const id=fitzLine();if(R.s06)pose(R.s06,'sittalk');pass(id,{'chalk-stops':()=>chalkStop(1400)}).then(()=>{if(R.s06)pose(R.s06,'sit')})}
  // Brooks's foot
  if(!used.brooks&&Math.hypot(p.x-FOOT[0],p.y-FOOT[1])<.95){used.brooks=true;pass('mon-brooks',{'foot-moves':()=>{if(R.s14)Object.assign(R.s14,{clip:'sit',h:-.15});const i=s.BOXES.indexOf(R.footBox);if(i>=0)s.BOXES.splice(i,1)}},true)}   // Brooks before anybody else: he is in the way
  // his chair
  if(Math.hypot(p.x-AISLE[0],p.y-AISLE[1])<.32&&!seated)sitDown(p)}
 function sitDown(p){seated=1;const s=C;s.sim={f:0,r:0,run:0};p.crouch=false;p.rise=0;hushBarks();chalkEl.style.opacity=0;
  const t={k:0};const tick=()=>{t.k=Math.min(1,t.k+1/60/.95);p.seat=smooth(0,1,t.k);p.x=mix(AISLE[0],SEAT[0],p.seat);p.y=mix(AISLE[1],SEAT[1],p.seat);p.h+=wrap(0-p.h)*.2;if(t.k<1)requestAnimationFrame(tick);else{p.seat=1;seated=2;
   $S.after(1400,()=>{if(st()==='late-for-class')$S.goal()})}};tick()}

 // ================= 8:40 AM · English, the end =================
 // the shots: from the window corner in front of him (nobody sits between), the room from the front, Vera from the front past Theo, his face
 const CV={eli:{eye:[-3.0,6.2,1.95],at:[-2.5,3.85,.95],fov:.55},board:{eye:[-3.2,2.2,1.9],at:[0,9.6,1.5],fov:.8},wide:{eye:[-3.4,9.2,2.3],at:[-.4,3.3,.9],fov:.9},vera:{eye:[.3,5.6,1.75],at:[.76,3.85,1.36],fov:.38},
  face:{eye:[-1.55,5.15,1.36],at:[-2.5,3.86,1.3],fov:.34},row:{eye:[-3.3,8.4,1.8],at:[-2.1,4.0,1.0],fov:.66},two:{eye:[-3.1,5.85,1.45],at:[-2.0,3.95,1.15],fov:.66}};
 let smile=0,headDown=0,lapse=null,gazeAt=null,lapseT0=0;
 // somebody seated turns in their chair (the room's people have no head of their own to turn)
 const turn=(k,h,dur)=>{const h0=k.h,t0=performance.now(),f=()=>{const u=Math.min(1,(performance.now()-t0)/1000/dur);k.h=h0+(h-h0)*smooth(0,1,u);if(u<1)requestAnimationFrame(f)};f()};
 async function classPlay(){const cs=CUT('mon-class');phase='class';director.hushed=true;const s=C,p=s.player;s.sim={f:0,r:0,run:0};chalkEl.style.opacity=0;hushBarks();
  // the essays have been on the desk since he sat; the clock only goes forward: from where it is (the step has already put it at 8:40) to 8:40 while the light goes by
  lapseT0=Math.min($S.time.get(),hm(8,40));headDown=1;
  s.free={...CV.eli};await wait(1600);cam(CV.board,2.5);$S.after(5200,()=>{if(phase==='class'&&!cs.skipped)cam(CV.wide,3.5)});
  // the time going by: the sun slides along the wall, the board fills and is wiped, pages turn too fast
  lapse={k:0};await new Promise(r=>{lapse.done=r});
  // then one pair of heels: Miss Sinclair down the row to his desk, collecting the essays
  const S_=R.sinclair;Object.assign(S_,{x:.4,y:8.85,h:PI,still:0,wait:1e9});pose(S_,'idle');cam(CV.row,4.2);
  await go(S_,[[-.25,7.92],[-1.72,7.78],[-1.72,4.55],[-1.74,4.32]],-PI/2,.95,k=>.9);
  await $S.dialogue.play('mon-class',{letterbox:true,onLine(who,l){
   if(l.cue==='the-essays'){essay(false);cam(CV.two,2.4)}
   if(who==='SINCLAIR'&&/Ophiuchus/.test(l.text||'')){$S.after(500,()=>{headDown=0})}
   if(l.cue==='vera-looks'){cam(CV.vera,1.4);if(R.vera)turn(R.vera,-.72,.9);gazeAt=[COLX[2],ROWY[1]-.2,1.15];
    const S_=R.sinclair;if(S_)go(S_,[[-1.72,7.8],[.4,8.9]],0,.95,k=>.7)}   // she goes back up the row with the essays; he looks across at Vera
   if(l.cue==='eli-smiles'){cam(CV.face,1.3);$S.after(500,()=>{smile=1})}
   if(l.cue==='credits')$S.after(cs.skipped?300:1700,roll)}});if(cs.skipped){headDown=0;smile=1}cs.end()}
 function stepLapse(dt){if(!lapse)return;const s=C,L=lapse;L.k=Math.min(1,L.k+dt/9.5);const k=L.k;setSun(k);
  {const m=Math.round(mix(lapseT0,hm(8,40),k));if(m>$S.time.get())$S.time.set(m)}
  // the board: written up, wiped, written again
  if(k<.38)board(k/.38,0,2);else if(k<.5)board(1,(k-.38)/.12,2);else board(Math.min(1,(k-.5)/.42),0,0);
  // everybody round him turns pages too fast: their idle runs six times over; Miss Sinclair is at the board, then at the window, then at the board
  for(const n of s.npcs)if(n!==R.sinclair&&!n.gone)s.animate(n,dt*5);
  if(R.sinclair){const q=Math.floor(k*7)%3;Object.assign(R.sinclair,q===1?{x:-.6,y:9.0,h:PI}:q===2?{x:1.9,y:9.3,h:0}:{x:.4,y:9.3,h:0})}
  if(k>=1){lapse=null;L.done()}}

 // ---------- the credits: on black, after he smiles ----------
 const CREDITS=`<h1>The 13th Sign</h1><p class="s">Friday, Saturday, Sunday. Redwood Academy, October 2006.</p>
<h2>The people</h2>${[['Eli Ophiuchus'],['Vera Moretti'],['Charlie Whitmore'],['Julian Reyes'],['Sebastian Walsh'],['Darius Bennett'],['Theo Park'],['Marina Delphine'],['Lowell Thatcher Kingsley III','Tripp'],['Elliot Marsh'],['Dash Okafor'],['Fitz Carrington'],['Brooks'],['Aria Bellini'],['Gemma Laurent'],['Naomi Akiyama'],['Conrad Blackwell'],['Owen Prewitt'],['Miss V. Sinclair','English'],['Mrs. Caldwell','North Hall'],['Mr. Briggs','the grounds'],['The Headmaster','Mr. Pembroke']].map(([n,s])=>`<p><span class="n">${n}</span>${s?` <span class="s">\u00b7 ${s}</span>`:''}</p>`).join('')}
<h2>Faces, bodies and hair</h2><p>Head, body and hair models by Vincent Freelance <span class="s">(sketchfab.com/VincentFreelance)</span></p><p class="s">CC BY 4.0, adapted for the game</p>
<h2>Skeleton and movement</h2><p>Skeleton, skin weights and clips: Quaternius, Universal Animation Library</p><p class="s">CC0</p>
<h2>Men in the traffic, the crowds and the school</h2><p>Microsoft Rocketbox Avatar Library <span class="s">\u00a9 2020 Microsoft</span></p><p>VALID: Virtual Avatar Library for Inclusion and Diversity <span class="s">\u00a9 2022 Tiffany Do</span></p><p class="s">MIT, adapted: heads joined to other bodies, clothes recoloured, new animation</p>
<h2>Furniture, props and surfaces</h2><p>Poly Haven <span class="s">(polyhaven.com)</span>: Rob Tuytel, Rico Cilliers, James Ray Cock, Jurita Burger, Ethan Place, Kirill Sannikov, Maximilian Schuster, Riley Queen, Caspian Fortune, John Malcolm, Monsta3D, Tina, Ulan Cabanilla, Yann Kervran</p><p>ambientCG <span class="s">(ambientcg.com)</span></p><p class="s">CC0</p>
<h2>Pictures on the walls</h2><p>The Metropolitan Museum of Art, Open Access</p><p>The Cleveland Museum of Art, Open Access</p><p class="s">CC0</p>
<h2>Sound and music</h2><p>Every engine, door, room and cue is made in code while you play. No recordings.</p>
<h2>Everything else</h2><p>Built for this game: the school, the roads, the cars, the cast's clothes and looks, the words.</p><p class="s">No real person is shown in it. Everybody in it is eighteen or over.</p>
<h2 style="margin-top:5em">&nbsp;</h2><p class="n" style="font-size:1.3em;letter-spacing:.12em">Thank you for playing.</p>`;
 let rolling=null;
 function roll(){if(rolling)return;rollIn.innerHTML=CREDITS;rollEl.style.opacity=1;smile=1;
  rolling={y:0,t:0,end:false};const skip=e=>{if(['Enter','NumpadEnter','Space','KeyE','Escape'].includes(e.code)&&rolling&&rolling.t>2){e.preventDefault();e.stopImmediatePropagation();rolling.skip=true}};addEventListener('keydown',skip,true);rolling.off=()=>removeEventListener('keydown',skip,true);
  const t0=performance.now();let last=t0;
  const tick=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;const R_=rolling;R_.t+=dt;const h=rollIn.offsetHeight,H=rollEl.offsetHeight;if(R_.t>2.2){R_.y+=dt*(R_.skip?900:H*.068)}rollIn.style.transform='translateY('+(-R_.y)+'px)';
   if(R_.y>h+H*.5||R_.skip&&R_.y>h){R_.off();rollIn.innerHTML='';rolling.end=true;director.hushed=false;$S.goal();$S.after(1600,()=>{rollEl.style.transition='opacity .6s';rollEl.style.opacity=0});return}requestAnimationFrame(tick)};requestAnimationFrame(tick)}

 // ================= hooks =================
 HOOKS.crossed.push((d,from,to)=>{if(!on())return false;const n=to.name;
  if(n==='yard')scene13('campus-night',{fade:2});
  if(n==='wing'){scene13('dorm-hall',{fade:2});const w=to.scene;w.$('place').innerHTML='<b>Main</b><span id="floor">ground floor</span> \u00b7 Monday';}
  if(n==='classroom'){Object.assign(to.scene.player,{seat:0,rise:1});scene13('mon-classroom',{fade:2});if(st()==='gates'){$S.time.set(hm(8,2));$S.goal()}lateStart()}
  return true});
 HOOKS.step.push((dt,a,p)=>{if(!on())return;const s=a.scene,n=a.name;K.pads();
  stepCam(dt);stepWalks(dt);stepBarks(dt);if(Y&&!Y.gone)stepDrives(dt);
  if(lock){p.x=lock[0];p.y=lock[1];p.v=p.vx=p.vy=0}
  // the tower clock: Theo put it back ten minutes
  if(Y&&!Y.gone&&Y.setHands)Y.setHands((($S.time.get()-10)%1440+1440)%1440/60);
  if(n==='yard'){if(phase==='cine'&&Y.CAR&&Y.CAR.state==='seated'){inCar(p);const c=Y.CAR,M=Y.CARS[0].model;if(M){c.model.body.set(M);c.model.door.set(M)}c.t=0;c.power(0);   // (entercar.js switches the engine and lamps on once he has sat for .15 s: keep the clock of that at nought)
   c.lit.head=c.lit.tail=0;for(const l of c.lights)if(l.k!=='dome')l.i=0;for(const g of c.glows)g.c.fill(0)}   // in with his lamps off
   if(phase==='walk'){walkT+=dt;const m=Math.min(hm(8,1),hm(7,50)+Math.floor(walkT/7));if(m>$S.time.get())$S.time.set(m);
    if(p.y>-21.5&&!cald)caldwell();if(cald&&!caldSaid&&!cald.gone&&far2(p,cald.x,cald.y)<3.4){caldSaid=true;pass('mon-caldwell')}
    const gl=s.$('goal'),g=aim(a,p);if(gl&&g&&g[1])gl.textContent=g[2]+' \u00b7 '+Math.hypot(p.x-g[1][0],p.y-g[1][1]).toFixed(0)+' m';
    const w='<b>Redwood Academy</b>'+(p.y<-24?'Student car park':'Main quad')+' \u00b7 Monday '+$S.time.label(),el=s.$('place');if(el&&el.dataset.w!==w){el.dataset.w=w;el.innerHTML=w}}}
  if(n==='wing'&&phase==='walk'){walkT+=dt;const m=Math.min(hm(8,1),hm(7,50)+Math.floor(walkT/7));if(m>$S.time.get())$S.time.set(m);const f=s.$('floor');if(f)f.textContent=p.z>7.9?'third floor':p.z<.55?'ground floor':'the tower stairs';
   s.$('goal').textContent=p.z<s.Z3-.6?'Up the stairs to the third floor':'Room 12 \u00b7 '+far2(p,s.DOOR12,s.CY1).toFixed(0)+' m';
   // the yard is done with once its door has shut behind him
   if(D.west&&!D.west.d.isOpen&&scenes.yard&&!scenes.yard.gone){delete D.west;freeScene(scenes.yard);Y=null}}
  if(phase==='walk')doors(a,p);
  if(n==='classroom'){
   if(D.en&&p.y>1.2&&D.en.to){D.en.swing(0);doorSound('close',{gain:.18})}
   if(D.en&&!D.en.d.isOpen&&p.y>.6&&scenes.wing&&!scenes.wing.gone){delete D.en;freeScene(scenes.wing);W=null}
   if(st()==='late-for-class'&&phase==='late')stepLate(dt,p);
   if(phase==='late'&&!seated&&!back){chalkEl.style.opacity=p.y>.05?1:0;chalkEl.className='chalk'+(chalk.on?'':' stop');chalkEl.textContent=chalk.on?'The chalk is going \u00b7 move':'The chalk has stopped \u00b7 keep still'}
   else if(phase==='late')chalkEl.style.opacity=0;
   if(phase==='class'){stepLapse(dt);p.seat=1;p.rise=0}
   // Eli's head on the desk, and his smile
   const A=window.People&&People.actor;if(A){if(headDown)A.look([SEAT[0]+.02,SEAT[1]+.62,.55],1);else if(phase==='class')A.look(gazeAt||[R.sinclair?R.sinclair.x:-1.7,R.sinclair?R.sinclair.y:4.3,1.55],1)}}
  const g=aim(a,p),[m0,m1]=K.marks;K.mark(m1);if(g){if($S.mission._obj!==g[0])$S.mission.objective(g[0]);K.mark(m0,g[1],g[2])}else K.mark(m0)});
 // his smile is a face of his own (the morph EE), laid over what People.step gives his mouth every frame
 if(window.People&&People.step&&!People.step.monday){const f=People.step;People.step=function(dt){
  // carried in the 911, he is not walking: the actor reads speed from how far he moved, so in the car he is placed afresh each frame
  if(on()&&phase==='cine'&&Y&&!Y.gone&&Y.CAR&&Y.CAR.state==='seated'&&People.actor)People.actor.x=null;
  f.call(this,dt);if(on()&&smile&&active&&active.scene){const p=active.scene.player;if(p)p.mouth=[.06,.08,.9*Math.min(1,smile)]}};People.step.monday=1}

 // ---------- where the page begins (main.js) ----------
 function begin(id){director.mon=true;director.day=true;director.lapse=1;   // his own clothes (people.js: dark), as he has worn all Sunday
  Y=at('yard');W=at('wing');C=at('classroom');
  if(W){for(const n of W.npcs||[])Object.assign(n,{x:-500,y:-500,gone:1});W.$('place').innerHTML='<b>Main</b><span id="floor">ground floor</span> \u00b7 Monday'}
  classSet();if(C)C.reset();
  if(id==='gates'&&Y){gatesSet();Y.reset();const P=Y.CARS[0];
   Object.assign(Y.player,{x:-11.4,y:-47.4,z:0,h:PI/2,v:0,vx:0,vy:0});Y.$('place').innerHTML='<b>Redwood Academy</b>The Lodge Gate \u00b7 Monday '+$S.time.label();
   scene13('campus-night',{fade:2});$S.after(10,()=>gatesPlay().catch(e=>console.error(e)));return scenes.yard}
  if(id==='late-for-class'){const p=C.player;C.reset();Object.assign(p,{x:2.8,y:1.25,z:0,h:0,seat:0,rise:1,v:0,vx:0,vy:0});C.cam={camX:2.8,camY:1.25,camZ:0,camYaw:0,camPitch:.15};   // a step inside the door: at the threshold the camera was pulled in against the frame, half a metre behind his head (the 'brown slab' was Eli's own hair)if(D.en){D.en.a=D.en.la.a=D.en.lb.a=0;D.en.to=0;D.en.d.set(false)}
   scene13('mon-classroom',{fade:2});$S.after(10,lateStart);return scenes.classroom}
  // class: he is in his chair already
  const p=C.player;C.reset();seated=2;scene13('mon-classroom',{fade:2});$S.after(10,()=>classPlay().catch(e=>console.error(e)));return scenes.classroom}
 // late-for-class ends with goal(); the next step (class) is on the same page: Sign13 enters it, and the end begins here
 $S.on&&$S.on('step',s=>{if(on()&&s&&s.id==='class'&&phase!=='class')$S.after(200,()=>classPlay().catch(e=>console.error(e)))});
 return {begin,roll,get phase(){return phase},get chalk(){return chalk},get caught(){return caught},get seated(){return seated},get shot(){return shot},G,R,board,setSun,
  get lapse(){return lapse},view(v){shot=null;active.scene.free=v},get rolling(){return rolling},sitDown:()=>C&&sitDown(C.player)}})();
window.Monday=Monday;
