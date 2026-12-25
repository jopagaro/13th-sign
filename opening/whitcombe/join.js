// ---------- Whitcombe House, gone into (mischief, 24 Dec 2026; docs/design/WEEKEND-PLAY.md 6.3 to 6.5) ----------
// Friday night, Charlie's note (stealth/girlshouse.js has the lawn). Whitcombe has no rooms of its own: like Carrow (blacktie.js), it is North Hall's hall scene
// dressed as the girls' house (visual-places, whitcombe/house.js, ENV.house('Whitcombe House')). While he is out on the west lawn with the sneak on and every
// door shut, the hall is dressed and three of its doorways are turned round to Whitcombe's (whitcombe/yard.js draws them on the lawn side):
//  - the front doors (D.out) to Whitcombe's porch, x -60.5, y 1: Sloane's desk is just inside, the brightest place in the house
//  - the green door at the foot of the back stair (backstair/join.js) to the boot room's door in the north gable: Ashby's keys open it (prefect-keys); from inside
//    it is always open. Bursar is across the stair's foot
//  - the far window of the corridor (a doorway of its own, 'whit-fire') to the fire escape's landing: E there climbs in or out over the sill, no cut
// He walks back out on to the lawn the same way, and once he is well away towards North Hall with the doors shut the hall is North Hall again.
// Inside (WhitcombeIn, stealth/whitcombe.js, has the rules): Sloane at her desk, writing and looking up; Miss Rook in her study door, and up the corridor every
// ninety seconds; Paige's errand to No. 11; Clem on the sofa with the film; Margot at the ironing board; Bursar. They see as the hall's own stealth does (Stealth,
// the eye), crouching in the curtains, the linen cupboard or behind the piano hides him. The note goes under No. 12 (play-vera-door). Caught (6.5): a girl reads
// the note and lets him go (Clem shrieks: Miss Rook comes, five seconds to hide), running into one brings Sloane; Sloane takes the note (caught-sloane);
// Miss Rook (or Bursar's bark and no hiding place) sends him home (caught-rook, Mrs. Caldwell at North Hall). Nobody's room is gone into.
const WhitJoin=(()=>{
 const WI=()=>window.WhitcombeIn,GH=()=>window.GirlsHouse,MX=()=>window.Mischief13,DEG=PI/180;
 const FRONT={x:-60.5,y:1,z:0,h:PI/2},BACK={x:-62.6,y:14,z:0,h:0};
 const POLY={front:{ax:'x',at:-60.455,c:1,half:.7,cap:1.95,arch:true},back:{ax:'y',at:14.045,c:-62.6,half:.6,cap:2.0,arch:true},fire:{ax:'y',at:14.045,c:-65,half:.9,z:4.3,cap:.95}};
 // the yard: along the north gable, the fire escape's foot, its treads and landing, the back door's step (the stair has no underneath: yard.js whFloorAt)
 const AREAS=[[-73.0,15.6,-60.0,17.6],[-73.0,14.35,-72.25,17.6],[-72.6,14.35,-63.75,15.05],[-63.35,14.35,-61.85,17.6]];
 const SNEAK=['out','in','back'];
 let H=null,Y=null,F=null,B=null,yardRef=null,on=false,keep=null,climb=null,ins=null,said={};
 const W={on:false,inside:false,lift:0,POLY,AREAS,FRONT,BACK};
 const sneaking=()=>{const g=GH();return !!(g&&SNEAK.includes(g.state))};
 const talkOf=id=>{const D=window.Sign13Data;return (D&&D.dialogue&&D.dialogue[id])||null};
 const say=(who,text,ms)=>{const X=MX();if(X&&X.say)X.say(who,text,ms||1600+text.length*40)};
 const objective=t=>{try{$S.mission.objective(t)}catch(e){}};
 // ---------- the joins
 HOOKS.connect.push(()=>{
  if(!scenes.hall||!scenes.yard)return;H=at('hall');Y=at('yard');if(yardRef===scenes.yard&&F)return;yardRef=scenes.yard;
  if(Y.AREAS&&!Y.AREAS.whit){Y.AREAS.push(...AREAS.map(a=>a.slice()));Y.AREAS.whit=1}
  F=door(doorway('whit-fire',{env:scenes.hall,x:0,y:40,z:0,h:0},{env:scenes.yard,x:-65,y:14,z:3.35,h:0},{half:.86,top:2.9}),{a:0},{set a(v){Y.swing.whitfire=v;if(H&&H.ENV.whitFire)H.ENV.whitFire(v>0)}},{time:.7,walk:.55});
  F.d.poly=POLY.fire;F.d.reach=1.3;B=(doorways.find(d=>d.name==='back')||{}).door||null});
 const backOpen=()=>active===scenes.hall||!!(MX()&&MX().has('prefect-keys'))||!!(ins&&ins.over);
 function dress(want){if(want===on||!H||!B||!D.out)return;on=W.on=want;const o=D.out;
  H.ENV.house(on?'Whitcombe House':'North Hall');
  if(on){keep={outB:{x:o.d.b.x,y:o.d.b.y,z:o.d.b.z,h:o.d.b.h},backB:{x:B.d.b.x,y:B.d.b.y,z:B.d.b.z,h:B.d.b.h},npcs:H.npcs.slice(),spots:H.SPOTS.slice(),mode:H.MODE,state:H.state,open207:H.ENV.open207,place:H.$('place').innerHTML,yplace:Y.$&&Y.$('place')?Y.$('place').innerHTML:null};
   Object.assign(o.d.b,FRONT);o.d.poly=POLY.front;Object.assign(B.d.b,BACK);B.d.poly=POLY.back;B.d.whit=backOpen;
   H.ENV.open207=()=>{};H.MODE=MODE;H.state='play';H.$('place').innerHTML='<b>Whitcombe House</b>Girls \u00b7 <i style="font-style:normal" id="floor">first floor</i><span id="clock"></span>';house();H.SPOTS.length=0;H.SPOTS.push(...spots())}
  else{const k=keep;keep=null;Object.assign(o.d.b,k.outB);delete o.d.poly;Object.assign(B.d.b,k.backB);delete B.d.poly;delete B.d.whit;
   H.ENV.open207=k.open207;H.MODE=k.mode;H.state=k.state;H.$('place').innerHTML=k.place;if(k.yplace!=null&&Y.$('place'))Y.$('place').innerHTML=k.yplace;H.cast(k.npcs);H.SPOTS.length=0;H.SPOTS.push(...k.spots);ins=null;W.inside=false;
   for(const s of ['whitfront','whitback','whitfire'])Y.swing[s]=0;if(W.box&&Y.BOXES.indexOf(W.box)<0)Y.BOXES.push(W.box);$S.gait=undefined}}
 // ---------- over the sill: in from the landing, or out from the corridor's end
 function climbIn(){if(climb||!F||F.d.isOpen)return;climb={dir:'in',t:0};F.d.shut=false;F.swing(1);doorSound('open',{gain:.3});const p=Y.player;p.crouch=true}
 function climbOut(){if(climb||!F||F.d.isOpen)return;const p=H.player;climb={dir:'out',t:0,from:[p.x,p.y,p.z]};F.d.shut=false;F.swing(1);doorSound('open',{gain:.3});p.crouch=true;p.job={s:{view:[p.x,p.y]},ph:'in',t:0}}
 function stepClimb(dt,a,p){const c=climb;c.t+=dt;
  if(c.dir==='in'){
   if(a===scenes.yard&&!c.over){if(F.d.walking){Y.sim={to:[-65,13.3],f:0,r:0,run:false};p.crouch=true}W.lift=p.y<14.3?.16:0;if(c.t>5){Y.sim=null;W.lift=0;F.swing(0);climb=null}}
   else if(a===scenes.hall){if(!c.over){c.over=c.t;Y.sim=null;W.lift=0;H.sim={to:[0,38.55],f:0,r:0,run:false}}if(c.t-c.over>4||p.y<38.7)H.sim=null;if(c.t-c.over>1.2&&p.y<38.9){H.sim=null;F.swing(0);doorSound('close',{gain:.25});climb=null}}}
  else{
   if(a===scenes.hall&&!c.over){if(F.d.walking){const u=Math.min(1,(c.t-(c.go??(c.go=c.t)))/1.1),f=c.from;p.x=f[0]+(0-f[0])*u;p.y=f[1]+(40.4-f[1])*u;p.z=f[2]+.95*Math.sin(Math.PI*Math.min(1,u*1.2))*(u<.85?1:0)+.95*Math.max(0,u-.6)/.4;p.h=0;p.vx=p.vy=0}if(p.job){p.job.t=0;p.job.s.view=[p.x,p.y]}if(c.t>5){p.job=null;F.swing(0);climb=null}}
   else if(a===scenes.yard){if(!c.over){c.over=c.t;H.player.job=null;W.lift=-.8;Y.sim={to:[-65,14.75],f:0,r:0,run:false}}W.lift=Math.min(0,W.lift+dt*2.2);if(c.t-c.over>4||p.y>14.6)Y.sim=null;if(c.t-c.over>1.2&&p.y>14.45){Y.sim=null;F.swing(0);doorSound('close',{gain:.25});climb=null}}}}
 // ---------- inside: the people
 const look=n=>{for(const k of [n,'finch','caldwell']){try{const l=H.castLook(k);if(l)return {...l,as:n,gone:0}}catch(e){}}return null};
 const mk=(n,who,x,y,z,h,clip)=>{const l=look(n);return l?Object.assign(H.makeChar(x,y,h,l),{z,home:h,clip,still:1,guard:1,led:1,who,v:0}):null};
 function house(){const sp=H.ENV.whitSpots,I=WI(),s=sp.sloaneChair,r=I.ROOK.study,pg=I.PAIGE.home,ir=sp.ironing;
  const seat=i=>{try{const q=H.props.seat(H.sofaB,.14,i);return q&&isFinite(q.x)&&isFinite(q.y)?q:null}catch(e){return null}},cs=seat(0)||seat(2)||{x:4.65,y:26.51,z:.009,h:PI};
  const P={sloane:mk('sloane','SLOANE',s[0],s[1],s[2],s[3],'sit'),rook:mk('rook','MISS ROOK',r[0],r[1],r[2],r[3],'idle'),paige:mk('paige','PAIGE',pg[0],pg[1],0,pg[3],'idle'),
   clem:mk('clem','CLEM',cs.x,cs.y,cs.z,cs.h,'sit'),margot:mk('margot','MARGOT',ir[0]+.25,ir[1],0,-PI/2,'idle')};
  for(const k in P)if(!P[k])delete P[k];H.cast(Object.values(P));
  ins={P,t:0,sim:null,out:null,busy:false,over:false,done:{},alarm:null,way:null,delivered:false,grace:1.5,lv:'',sl:0};}
 function makeSim(){const w=H.world([]);w.areas=H.AREAS.slice();w.sight.push([H.CX0,H.YE,H.CX1,-2.3]);w.lights.push({rect:[H.CX0,H.YE,H.CX1,-2.3],level:.85});
  w.hides=(w.hides||[]).concat(WI().HIDES.map(h=>Object.assign({},h)));
  const still={walkSpeed:0,investigateSpeed:0,chaseSpeed:0,turn:0,hearing:0,keen:1,tNear:.45,tFar:1.9,drainDelay:.3},P=ins.P;
  const g=(id,name,o)=>P[id]?{who:'prefect',id,name,x:P[id].x,y:P[id].y,h:P[id].h,...still,...o}:null;
  ins.sim=Stealth.init({...w,guards:[g('rook','Miss Rook',{range:9,half:42*DEG,tFar:2.2}),g('sloane','Sloane',{range:7,half:45*DEG,tFar:2.6}),g('paige','Paige',{range:4.5,half:45*DEG,tNear:.7,tFar:2.2}),
   g('clem','Clem',{range:2.2,half:35*DEG,tNear:.9}),g('margot','Margot',{range:3,half:50*DEG,tNear:.7,tFar:2.2})].filter(Boolean),options:{shoutRadius:0},player:{crouchHeight:.62}})}
 // where everybody is, and how far each can see just now
 function people(dt,p){const I=WI(),P=ins.P,t=ins.t;
  if(P.rook){const q=I.rookAt(t),c=P.rook;if(q.ph!==ins.rph){ins.rph=q.ph;if(q.ph==='up')say('','Miss Rook\u2019s step on the stair.',1800)}Object.assign(c,{x:q.x,y:q.y,z:q.z,h:q.h,home:q.h,v:q.v})}
  if(P.paige){const q=I.paigeAt(t),c=P.paige;Object.assign(c,{x:q.x,y:q.y,z:0,h:q.h,home:q.h,v:q.v})}
  const S=ins.sim;if(!S)return;ins.sl=(ins.sl+dt)%12;const writing=ins.sl<8.5;
  for(const q of S.guards){const c=P[q.id];if(!c)continue;q.x=c.x;q.y=c.y;q.h=c.h;q.lookBase=c.h;
   let range={rook:I.rookAt(t).up?9:4.5,sloane:writing?1.4:7,paige:I.paigeAt(t).ph==='home'?2:4.5,clem:2.2,margot:3}[q.id]||0,close=1.1;
   if(q.id==='sloane'){q.h=q.lookBase=writing?PI/2:-PI/2-.35}          // looking up: the front door and the hall, not the stair's foot behind her
   if(ins.over||ins.done[q.id]||Math.abs((c.z||0)-p.z)>1.3||ins.grace>0){range=0;close=0}
   q.range=range;q.half=(q.id==='sloane'?(writing?30:75):q.id==='clem'?35:45)*DEG;q.closeRange=close;q.touchRange=close?.5:0}}
 // ---------- caught (6.5)
 async function caughtBy(id){if(ins.busy)return;ins.busy=true;ins.by=id;const p=H.player,I=WI(),c=ins.P[id==='bursar'?'rook':id],ran=!!c&&p.v>2.2&&Math.hypot(c.x-p.x,c.y-p.y)<1.5,r=I.caught(id,ran);
  p.vx=p.vy=0;if(c&&id!=='sloane'){c.v=0;c.h=c.home=Math.atan2(p.x-c.x,p.y-c.y)}
  const play=async k=>{const L=talkOf(k);if(L&&$S.dialogue){try{await $S.dialogue.play(L)}catch(e){}}};
  if(r.talk)await play(r.talk);
  const X=MX(),g=GH();
  if(r.then==='free'){ins.done[id]=1;ins.grace=2}
  else if(r.then==='alarm'){ins.done[id]=1;alarm('clem')}
  else if(r.then==='sloane'){if(r.talk!=='play-caught-sloane')await play('play-caught-sloane');if(X){X.take('note');X.demerit(1,'Whitcombe after lights out')}
   $S.flag('sneak.whitcombe','caught-sloane');$S.flag('gh.done','sloane');$S.flag('gh.caught',($S.flag('gh.caught')|0)+1);if(g)g.state='back';ins.over=true;objective('Out of Whitcombe \u00b7 Sloane says the front door')}
  else{if(X)X.demerit(1,'Whitcombe after lights out');$S.flag('sneak.whitcombe','caught-rook');$S.flag('gh.caught',($S.flag('gh.caught')|0)+1);ins.caldwell=1;
   const t=$S.time.get();if(t%1440<22*60)$S.time.set(t-t%1440+22*60);if(g)g.state='back';ins.over=true;objective('Back to North Hall \u00b7 it hasn\u2019t moved since 1912')}
  ins.alarm=r.then==='alarm'?ins.alarm:null;ins.busy=false}
 // a bark, or Clem: Miss Rook comes out of her study. Five seconds to be in a hiding place, or it is her
 function alarm(by){if(ins.alarm||ins.over)return;ins.alarm={t:5,by,z:by==='bursar'?WI().FL:0};{const X=MX();if(X&&X.hush)X.hush()}if(by==='bursar'){say('BURSAR','Wuff! Wuff-wuff-wuff!',1600);const L=talkOf('play-bursar');if(L&&L[0])setTimeout(()=>say(L[0].who,L[0].text),900)}
  else say('MISS ROOK','What is going on up there?',2000);objective(by==='bursar'?'Hide, or get upstairs \u00b7 Miss Rook is coming':'Hide, or get downstairs \u00b7 Miss Rook is coming')}
 function stepAlarm(dt,p){const A=ins.alarm;if(!A||ins.busy)return;A.t-=dt;if(A.t>0)return;ins.alarm=null;
  const hid=p.crouch&&ins.sim&&ins.sim.world.hideAt(p.x,p.y)||Math.abs(p.z-A.z)>1.5;/* in a hide, or off the floor she comes to look at */if(hid||active!==scenes.hall){const L=talkOf('play-bursar');say('MISS ROOK',A.by==='bursar'&&L&&L[1]?L[1].text:'Hm. Foxes.',2200);objective(goal());return}
  caughtBy('rook')}
 // ---------- what E does inside
 function spots(){const I=WI(),[dx,dy]=I.DOOR12,X=()=>MX();
  return [{x:dx-.25,y:dy,r:1.3,arc:3,label:'Slide the note under No. 12',on:()=>deliver(),off:()=>!ins||ins.delivered||ins.over||ins.busy||H.player.z<-1||!(X()&&X().has('note'))},
   {x:0,y:39.35,r:1.15,arc:2.4,label:'Climb out of the window',on:()=>climbOut(),off:()=>!ins||!!climb||ins.busy||H.player.z<-1},
   {x:I.BURSAR.at[0]+.6,y:I.BURSAR.at[1],r:1.5,arc:3,label:'Give Bursar the treacle tart',on:()=>tart(),off:()=>!ins||H.player.z>I.FL+.7||!!$S.flag('bursar.friend')||!(X()&&X().has('tart'))}]}
 async function deliver(){if(!ins||ins.delivered)return;ins.delivered=true;const g=GH();$S.flag('whitcombe.in',ins.way);if(g&&g.deliver)await g.deliver(ins.way||'front');else{const L=talkOf('play-vera-door');if(L)await $S.dialogue.play(L)}objective(goal())}
 async function tart(){const X=MX();if(!X||!X.has('tart'))return;X.take('tart');$S.flag('bursar.friend',1);const L=talkOf('play-bursar-tart');if(L&&$S.dialogue){try{await $S.dialogue.play(L)}catch(e){}}}
 const goal=()=>!ins?'':ins.over?'Out of Whitcombe':ins.delivered?'Out \u00b7 the back stair, the window or the front door':'No. 12 \u00b7 V. MORETTI \u00b7 the far end of the corridor';
 // ---------- the hall's mode while it is Whitcombe: the eye, the goal, no stairs hand-over
 const eye_={get out(){return ins&&ins.out},held:0,lv:'',get she(){const p=H.player,P=ins.P;let b=null,bd=1e9;for(const k in P){const c=P[k],d=Math.hypot(c.x-p.x,c.y-p.y)+(Math.abs((c.z||0)-p.z)>1.3?50:0);if(d<bd){bd=d;b=c}}return b||p}};
 const MODE={stairs:false,held:0,day:false,dusk:false,setup(){},start(){},
  hint(){if(!ins||!ins.sim||ins.over)return '';return H.NIGHT.hint.call({sim:ins.sim})},
  update(dt){},
  hud(dt){const $=H.$;if(ins&&ins.out&&!ins.busy&&!ins.over&&active===scenes.hall)H.NIGHT.hud.call(eye_,dt);else{const e=$('eye');if(e)e.style.opacity=0}
   const c=$('clock');if(c)c.textContent=' \u00b7 '+$S.time.label();const g=$('goal');if(g)g.textContent=goal();const f=$('floor');if(f)f.textContent=H.player.z<-1.6?'the hall':'first floor'}};
 // ---------- every frame
 HOOKS.step.push((dt,a,p)=>{if(!H||!F||!B||!D.out)return;
  if(climb)stepClimb(dt,a,p);
  const shut=!D.out.d.isOpen&&!B.d.isOpen&&!F.d.isOpen&&!scenes.hall.open.length,inYard=a===scenes.yard;
  if(!on&&sneaking()&&inYard&&p.x<-44&&shut)dress(true);
  else if(on&&inYard&&shut&&!climb&&(!sneaking()||p.x>-40))dress(false);
  if(!on)return;
  Y.swing.whitfront=D.out.la.a;
  // the house's own box keeps him out of it; while one of its doorways may be walked, its strip is the way in
  {const walk=!!(F.d.walking||B.d.walking||D.out.d.walking),Bx=Y.BOXES;if(!W.box)W.box=Bx.find(b=>Math.abs(b[0]+76.75)<.3&&Math.abs(b[3]-14.25)<.3)||null;
   if(W.box){const i=Bx.indexOf(W.box);if(walk&&i>=0)Bx.splice(i,1);else if(!walk&&i<0)Bx.push(W.box)}}
  W.inside=a===scenes.hall;
  if(inYard){const el=Y.$&&Y.$('place');if(el&&p.x<-44){const w='<b>Whitcombe House</b>'+(p.z>1.5?'The fire escape':p.y>14?'The north gable':'The west lawn')+' \u00b7 '+$S.time.label();if(el.dataset.wh!==w){el.dataset.wh=w;el.innerHTML=w}}
   const X=MX(),n=Math.hypot(p.x-BACK.x,p.y-BACK.y-.7);
   if(n<1.1&&!B.d.isOpen&&!backOpen()&&!said.lock){said.lock=1;say('ELI',(GH()&&GH().LINES.noKey)||'Locked. Obviously.',1400);setTimeout(()=>said.lock=0,6000)}
   if(X&&X.spot&&!said.spot){said.spot=1;X.spot({id:'wh-climb',kind:'sneak',r:1.0,at:[-65,14.65],label:'Climb in at the window',when:()=>on&&!climb&&!F.d.isOpen&&Math.abs(Y.player.y-14.65)<.5&&!(ins&&ins.over),use:()=>climbIn()})}}
  if(a!==scenes.hall||!ins)return;
  // he is in
  ins.t+=dt;if(ins.grace>0)ins.grace-=dt;$S.gait=p.crouch?'walk':undefined;
  if(!ins.sim)makeSim();
  people(dt,p);
  if(!ins.busy&&!ins.over&&!climb){ins.out=Stealth.update(dt,p);
   for(const g of ins.sim.guards)if(g.s>=.97&&!ins.done[g.id]){caughtBy(g.id);break}
   const b=WI().bursar(p,{friend:!!$S.flag('bursar.friend')});if(b&&!ins.alarm)alarm('bursar')}
  stepAlarm(dt,p)});
 // in through a door, out through one
 HOOKS.crossed.unshift((d,from,to)=>{if(!on)return false;const g=GH();
  if(to===scenes.hall){W.inside=true;{const X=MX();if(X&&X.hush)X.hush()}          /* the porch talk outside is not heard in here */if(!ins)house();ins.way=ins.way||(d.name==='out'?'front':d.name==='back'?'back':'fire');if(g&&g.enter)g.enter(ins.way);scene13('dorm-hall',{fade:2});objective(goal());return d.name!=='back'}
  if(to===scenes.yard){W.inside=false;scene13('campus-night',{fade:2});if(g&&ins)g.state=ins.delivered||ins.over?'back':g.state==='in'?'out':g.state;objective(ins&&(ins.delivered||ins.over)?'Back across the lawn to North Hall':'Whitcombe House');return d.name!=='back'}
  return false});
 // nothing of North Hall's own E prompts in Whitcombe; no fights or thefts in it either
 if(window.Interact13&&!Interact13.whit){const t0=Interact13.tick;Interact13.tick=function(q){if(on&&q&&q.scene==='hall'){Interact13.hide();return}return t0.apply(this,arguments)};Interact13.whit=1}
 W.caught=()=>ins&&ins.over;W.state=()=>ins&&{t:ins.t,way:ins.way,delivered:ins.delivered,over:ins.over,alarm:ins.alarm&&ins.alarm.t,P:Object.fromEntries(Object.entries(ins.P).map(([k,c])=>[k,[+c.x.toFixed(2),+c.y.toFixed(2),+(c.z||0).toFixed(2)]]))};
 W.climbIn=climbIn;W.climbOut=climbOut;W.dress=dress;W.alarm=alarm;W.caughtBy=id=>caughtBy(id);W.deliver=deliver;
 Object.defineProperty(W,'F',{get:()=>F});Object.defineProperty(W,'ins',{get:()=>ins});Object.defineProperty(W,'climbing',{get:()=>climb});
 return W})();
window.WhitJoin=WhitJoin;
