// ---------- Naomi's jobs (activities-away, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §4 #8) on the Aquarius page, step `garage` ----------
// Packed after ../../routes/aquarius/story.js (files.txt): W, beat, offer, talk, walkTo, CAR, carStep, carPath, GA, LIFT... are that page's.
// While he waits for half past two (beat 'free'), Naomi offers work: "You can wait or you can work." Three short jobs between her own, $25 each
// as it ends; after the third she offers parts instead, at forty (flag garage.credit: economy's shop can spend it). The clock and the story's
// beats are unchanged: sitting on the sofa still runs the afternoon to 2:24 and the race.
//   1 the CBR's front brake: her count, "Pump. Hold. Release.", E as the needle crosses the mark, three rounds;
//   2 the Porsche's rattle: the lift comes down, she backs it out for him, one lap of the yard, stop where the rattle is loudest and look in the
//     door pocket (the cassette she ejected from the deck this morning, loose in there); back along the front, she takes it in and up again;
//   3 the 10 mm socket nobody can find: Odell has it, in his pocket.
(()=>{
 if(typeof W==='undefined'||!STORY||!window.Away13)return;
 const S=STORY.S,A13=window.Away13,UI=A13.ui,ID='naomi';
 const J={on:0,game:null,drive:null,socket:0};
 window.AwayGarage=J;
 const free=()=>W.ph==='walk'&&W.beat==='free'&&!W.talking&&!W.busy&&!W.cp&&!W.eli.hide&&!W.eli.sitting;
 const k=()=>A13.k(ID),taken=()=>A13.state(ID)==='taken';
 const BIKE=()=>BIKES.naomi||{s:-66.6,x:-16.0};
 const SPOT=[-128,-3.2];                      // the rough strip along the front of the yard, by the cones' far end: the cassette rattles loudest there
 const OBJ=['Naomi\u2019s CBR \u00b7 inside the door, the front brake','The Porsche\u2019s rattle \u00b7 by the lift','The 10 mm socket \u00b7 nobody has seen it'];
 const freeObjective=()=>beat('free');
 const jobObjective=()=>{if(taken())objective(OBJ[k()]||'');else freeObjective()};
 // her pay choice (systems/choices.js), after "Twenty-five. Or forty in parts."
 const C=window.Sign13Choices;
 if(C&&C.moment)C.moment({id:'err-naomi-pay',in:'play-err-naomi-pay',after:{who:'NAOMI',text:'Twenty-five. Or forty in parts.'},
  options:[{key:'cash',tone:'Cash',label:'Keep the cash'},{key:'parts',tone:'Parts',label:'Parts \u00b7 forty a job'}]});
 const paid=n=>{A13.pay({cash:25,why:'Naomi, a job'});A13.paid('+$25','Naomi \u00b7 '+['the brake','the rattle','the socket'][n])};
 async function jobDone(n){
  paid(n);const r=A13.step(ID);
  if(r==='done'){W.busy=true;const n0=W.naomi;n0.aim=W.eli;W.eli.aim=n0;await talk('play-err-naomi-pay',{with:['ELI','NAOMI']});
   if(C&&C.pick&&C.pick('err-naomi-pay')==='parts'){const M=window.Money13;if(M&&M.spend)M.spend(75,'Naomi: parts instead of cash');else S.flag('play.cash',(S.flag('play.cash')||0)-75);
    S.flag('garage.credit',(S.flag('garage.credit')||0)+120);S.save();A13.paid('$120 in parts','Naomi\u2019s shop credit')}
   W.busy=false;W.eli.aim=null;n0.aim=null;freeObjective()}
  else jobObjective()}

 // ---------------------------------------------------------------- 1. the brake: a needle, a mark, her count
 const COUNT=['Pump.','Hold.','Release.'];
 async function brake(){
  const e=W.eli,n=W.naomi,b=BIKE();W.busy=true;objective('The CBR\u2019s front brake \u00b7 on Naomi\u2019s count');e.a=atan2(b.x-e.x,b.s-e.s);
  walkTo(n,[[b.s-1.4,b.x+.3]],{s:b.s,x:b.x});await until(()=>!n.go,9000);n.aim={s:b.s,x:b.x};
  J.game={i:0,round:0,t:0,zone:.42,miss:0,flash:0,T0:W.t};
  await until(()=>!J.game||J.game.done,6e4);UI.meter(null);UI.hint('');J.game=null;
  n.aim=e;e.aim=n;await talk('play-err-naomi-brake',{with:['ELI','NAOMI']});e.aim=null;n.aim=null;W.busy=false;jobDone(0)}
 function brakeStep(h){const g=J.game;if(!g||g.done)return;g.t+=h;
  const per=1.35,q=(g.t%(2*per))/per,at=q<1?q:2-q;g.at=at;
  UI.meter({label:'NAOMI \u00b7 \u201c'+COUNT[g.i%3]+'\u201d',sub:g.flash>W.t?(g.ok?'Good':'Again'):'Round '+(g.round+1)+' of 3 \u00b7 E on the mark',at,zone:[g.zone,g.zone+.17]});
  if(W.t-g.T0>55){g.done=1}}
 function brakePress(){const g=J.game;if(!g||g.done)return;const ok=g.at>=g.zone-.02&&g.at<=g.zone+.19;g.ok=ok;g.flash=W.t+.6;
  if(ok){g.i++;g.zone=[.22,.58,.36,.66,.28,.5,.7,.4,.55][g.i%9];if(g.i%3===0)g.round++;if(g.round>=3)g.done=1}else g.miss++}

 // ---------------------------------------------------------------- 2. the rattle: down off the lift, one lap of the yard, the loudest place
 async function rattle(){
  const e=W.eli,n=W.naomi;W.busy=true;objective('The Porsche \u00b7 off the lift, out into the yard');
  walkTo(n,[[GA.lift[0]+1.6,GA.lift[1]+2.2]],{s:GA.lift[0],x:GA.lift[1]});
  W.liftGo=0;J.lower=1;await until(()=>LIFT.up<=0,12000);J.lower=0;LIFT.up=0;CARS.red.z=0;
  // in at the driver's door; she waves him back out of the door
  e.hide=1;CARS.red.who='eliday';W.ph='cones';W.camFrom={...W.lastCam};W.blend=0;blocks();
  await carPath(null,0,0,'eliday',[{pts:[[CAR.s,CAR.x],[GA.door,-13.2],[GA.door+.6,-9.6],[GA.door+3.2,-6.6]],back:true,end:PI,top:1.5,brake:1,acc:.8}]);
  J.drive={t:0,d:0,found:0,still:0,clk:0,park:0};W.busy=false;objective('Drive round the yard \u00b7 stop where the rattle is loudest');UI.hint('Listen. Stop where it\u2019s loudest, and look.')}
 function rattleStep(h){const R=J.drive;if(!R)return false;
  if(W.cp){carPathStep(h);return true}
  if(R.park)return true;
  const was=[CAR.s,CAR.x];carStep(CAR,h,action,yardOK);showCar(CAR);R.t+=h;R.d+=hypot(CAR.s-was[0],CAR.x-was[1]);
  const d=hypot(CAR.s-SPOT[0],CAR.x-SPOT[1]),loud=R.found?0:Math.pow(clamp(1-d/45,0,1),1.6)*(abs(CAR.v)>.4?1:.55);R.loud=loud;
  if(!R.found)UI.meter({label:'THE RATTLE',sub:loud>.8?'Loud':loud>.45?'Louder':loud>.15?'There':'Faint',at:loud});
  rattleSound(h,loud);
  W.prompt='';W.act=null;
  if(!R.found){const still=abs(CAR.v)<.5;R.still=still?R.still+h:0;if(abs(CAR.v)>2&&R.hinted){R.hinted=0;UI.hint('Listen. Stop where it\u2019s loudest, and look.')}
   if(still&&d<5.5&&R.d>25){W.prompt='Here \u00b7 the door pocket';W.act=found}
   else if(R.still>1.4&&R.d>25){R.hinted=1;UI.hint(d<14?'Close. A little further.':'Quieter here.')}}
  else if(!R.park&&CAR.s>-104&&CAR.s<-74&&CAR.x>-11&&cos(CAR.a)>.3){   // back along the front: in by the garage door, as he parked this morning
   R.park=1;UI.hint('');objective('Back to Naomi \u00b7 she\u2019ll take it in');carPath([[CAR.s,CAR.x],[GA.park[0]-6,GA.park[1]+1.5],GA.park],5,0,'eliday').then(backIn)}
  return true}
 function found(){const R=J.drive;if(!R||R.found)return;R.found=1;UI.meter(null);CAR.v=0;
  UI.hint('The cassette from the deck, loose in the door pocket.');objective('Back to Naomi \u00b7 along the front to the garage door')}
 async function backIn(){
  const e=W.eli,n=W.naomi,R=J.drive;J.drive=null;CARS.red.who=null;e.hide=0;Object.assign(e,{s:CAR.s+.5,x:CAR.x-1.35,a:CAR.a-PI/2,go:null});
  W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;blocks();
  walkTo(n,[[CAR.s+3.3,CAR.x-.7]],e);await until(()=>!n.go,9000);n.aim=e;e.aim=n;W.busy=true;
  await talk('play-err-naomi-rattle',{with:['ELI','NAOMI']});e.aim=null;n.aim=null;
  // she takes it in and up onto the lift herself
  n.hide=1;await carPath(null,0,0,'na_naomi',[{pts:[[CAR.s,CAR.x],[-67.5,-10.6],[-64.4,-12.2],[-62.6,-14.6],[GA.door,-16.5],[...GA.lift]],end:-PI/2,top:2.2,brake:1.4,acc:.9}]);
  Object.assign(CAR,{a:-PI/2});CARS.red.who=null;Object.assign(n,{hide:0,s:GA.lift[0]-1.4,x:GA.lift[1]+1.2,a:PI*.5});blocks();W.liftGo=1;
  W.busy=false;UI.hint('');jobDone(1)}
 let clickT=0;
 function rattleSound(h,loud){if(typeof audio==='undefined'||!audio||!masters||loud<.04)return;clickT-=h;if(clickT>0)return;clickT=1/(3+loud*16)*(.6+Math.random()*.8);
  try{const t=audio.currentTime,n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*.03,audio.sampleRate),w=b.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=(Math.random()*2-1)*Math.exp(-i/(w.length*.18));
   n.buffer=b;const f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=1800+Math.random()*900;f.Q.value=3;const g=audio.createGain();g.gain.value=.05+.32*loud;n.connect(f);f.connect(g);g.connect(masters);n.start(t)}catch(e){}}

 // ---------------------------------------------------------------- 3. the socket: in Odell's pocket
 async function socket(){
  const e=W.eli,o=W.odell,n=W.naomi;W.busy=true;e.aim=o;o.aim=e;e.a=atan2(o.x-e.x,o.s-e.s);
  // she comes to the door to ask across the yard
  if(!near(n,o.s,o.x,4.5)){walkTo(n,[[GA.door-1.2,GA.x[0]-.9],[o.s+2.4,o.x-1.3]],o);await until(()=>!n.go,14000)}n.aim=o;
  await talk('play-err-naomi-socket',{with:['ELI','NAOMI','ODELL']});e.aim=null;o.aim=null;J.socket=1;W.busy=false;
  objective('The 10 mm socket \u00b7 back to Naomi');UI.hint('')}
 async function giveSocket(){J.socket=0;jobDone(2)}

 // ---------------------------------------------------------------- E where he stands (before the page's own offers in 'free')
 const offer0=offer;
 offer=function(){
  offer0();
  if(J.game){W.prompt='';W.act=brakePress;return}
  if(!free())return;
  const e=W.eli,n=W.naomi,say=(t,f)=>{W.prompt=t;W.act=f};
  if(!A13.state(ID)&&near(e,n.s,n.x,2.6)&&!n.go&&A13.can(ID))say('Naomi \u00b7 work',()=>{W.busy=true;n.aim=e;e.aim=n;e.a=atan2(n.x-e.x,n.s-e.s);
   A13.ask(ID,id=>talk(id,{with:['ELI','NAOMI']})).then(yes=>{W.busy=false;e.aim=null;n.aim=null;if(yes){jobObjective();UI.hint('Three jobs. $25 each.')}})});
  else if(taken()&&k()===0){const b=BIKE();if(near(e,b.s,b.x,2.2))say('Naomi\u2019s CBR \u00b7 the front brake',brake)}
  else if(taken()&&k()===1&&LIFT.up>.9&&near(e,GA.lift[0],GA.lift[1]+1.6,3.0))say('The Porsche \u00b7 find the rattle',rattle);
  else if(taken()&&k()===2&&!J.socket&&near(e,W.odell.s,W.odell.x,2.8))say('Odell \u00b7 the 10 mm socket',socket);
  else if(taken()&&k()===2&&J.socket&&near(e,n.s,n.x,2.6))say('Naomi \u00b7 the socket',giveSocket)};
 // the yard drive runs in the page's 'cones' phase (its own camera behind the car); the cones themselves are not counted
 const cones0=conesStep;
 conesStep=function(h){if(J.drive){rattleStep(h);return}return cones0(h)};
 const lift0=doorsLift;
 doorsLift=function(h){lift0(h);brakeStep(h);if(J.lower){LIFT.up=max(0,LIFT.up-h/5.5);CARS.red.z=LIFT.up*1.75}};
 // he sits down to wait with a job half done: nothing lost, it is simply left (the phone's Errands page says Missed after the step)
})();
