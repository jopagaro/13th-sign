// ---------- CAPRICORN: the gatehouse, the form, thirty-one corners up Blackwell's Mountain at sunset, the top, and down the far side into the city. One page, one picture ----------
// The words are in ../../writing/sunday (sun-conrad-sign, sun-board, sun-doors, and road: capricorn for the radio and the top). The texts sun-conrad and
// sun-bianca (5:20 and 5:24) are put in the phone at their own times if they have not come yet.
// Steps of Sunday (../../systems/sunday.js): capricorn-gate (the drive along the lane to the barrier, on foot at the gatehouse, the form), capricorn (the race),
// capricorn-after (at the top, then the drive down the far side, handed over to Elysium on the way down, the city lit below).
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const PACE=900;                                           // how much a bend slows Conrad, see corner in ROUTE
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.capricorn)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[],after:[]};
const TINT={CONRAD:'#c8d4e0',ELI:'#ffb3a3'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- the wind over the mountain -----
let WIND=null;
function hillWind(level){if(!audio)return;try{if(!WIND){const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),w=b.getChannelData(0);let z=0;for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.03;w[i]=z*2.2}
 n.buffer=b;n.loop=true;const g=audio.createGain(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=600;f.Q.value=.4;g.gain.value=0;n.connect(f);f.connect(g);g.connect(masters);n.start();WIND=g}
 WIND.gain.setTargetAtTime(level,audio.currentTime,1.2)}catch(e){}}

// ----- the story -----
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
// what is happening: arrive (the lane), walk (on foot, at the gatehouse or at the top), cars (each to his car), roll (to the line), race, after (at the top,
// the lines), board (back into the Porsche), drive (down the far side), view (the hand-over)
const W={ph:STORY?'none':'race',t:0,eli:null,conrad:null,talking:false,busy:false,said:{},prompt:'',label:null,camA:0,blend:1,goal:'',beat:'',shot:null};
const byName=n=>({ELI:W.eli,CONRAD:W.conrad})[n];
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): pulling up at the barrier and getting out, each to his car and the roll to
// the line, the finish up to the top, getting out and the talk there, back into the Porsche, the gate car's U-turn, the view at the hand-over. The
// walks, the form, the lane and the drive down are the player's. undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='arrive')return !!W.aM;
 return p==='park'||p==='cars'||p==='roll'||p==='after'||p==='board'||p==='gboard'||p==='uturn'||p==='view'};
const NONE={I:{neck:[0,0,0]}};let ELIDAY=null;
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p&&people.includes(p)){p.talk=1;for(const q of people)if(q!==p)q.look=p;p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
function talkLines(lines,opts){return talk(lines.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts)}
// the evening: how far it has gone (dayNight in day.js). Up the mountain the sun is low and going; at the top it is on the sea; down the far side, in the
// mountain's shadow, it has gone, the lamps come on and the city lights up below
function nightNow(s){
 if(W.ph==='drive'||W.ph==='view'){const q=sm(M.lot,HAND-250,s);return [.16+.84*q,.4+.6*sm(M.lot,M.lot+420,s),sm(M.lot,M.lot+240,s),.78*(1-sm(M.lot,M.lot+420,s))]}
 if(W.ph==='arrive'||W.gates&&(W.ph==='walk'||W.ph==='gboard'||W.ph==='uturn')||W.ph==='none'&&STORY&&STORY.step==='capricorn-gate')return [0,0,0,1.22-.22*sm(M.gate,-60,s)];
 if(W.ph==='after'||W.ph==='walk'&&W.top)return [.13,.4,0,.82];
 const q=clamp(s/M.top);return [.11*q,q>.8?.3*sm(.8,1,q):0,0,1-.16*q]}
const headLamps=()=>dayNight[2];
// the texts of a quarter past five, if they have not come: put in the phone at the times they were sent, unread
function backTexts(){if(!STORY)return;const S=STORY.S,D=window.Sign13Data||{};
 for(const [id,hm] of [['sun-conrad','17:20'],['sun-bianca','17:24']]){if(S.phone.delivered(id)||!D.texts||!D.texts[id])continue;const day=floor(S.time.get()/1440)*1440;let t=day+(+hm.slice(0,2))*60+(+hm.slice(3));
  for(const it of D.texts[id]){t+=(it.delay||0)/60000;const m=S.phone.receive(it.from,it.text,{thread:it.thread,silent:true,nosave:true});if(m)m.at=floor(t)}S.flag('sms.'+id,D.texts[id].length)}
 S.save()}

// ----- who is here -----
const CON0=[BARRIER.s-2.6,2.9];                       // where Conrad waits: by the barrier's post, in front of the gatehouse
function cast(){
 if(W.eli)return;
 W.eli=person('w_eli',-30,.4,0,{player:1});
 W.conrad=person('wc_conrad',CON0[0],CON0[1],PI*1.05);blocks()}   // motion-player: his own pace (npcPace; was 1.2)
function parkMe(s,x,a=0){Object.assign(r,{s,x,yaw:a,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900});RIDER.who.eli=NONE}
function hideRivals(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0}}
// a point beside a car standing at (s, x), turned h from the road: u to its right, v ahead; as [s, x]
function sideOf(s,x,h,u,v=0){const F=K.frameAt(at(s,x),heading(s)+h),p=F(u,v,0),h0=heading(s),d=sub(p,at(s,0));return [s+d[0]*sin(h0)+d[1]*cos(h0),d[0]*cos(h0)-d[1]*sin(h0)]}
// the walk: keys move Eli about the camera's view; Shift runs
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.eli,a=action;if(!W.talking&&!p.go)p.want='stand';W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy||!!FORM.open})}
const near=(p,s,x,rr)=>hypot(p.s-s,p.x-x)<rr;
// what E does where Eli stands now
function offer(){
 const e=W.eli,c=W.conrad,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy||e.once||FORM.open)return;
 const say=(txt,fn)=>{W.prompt=txt;W.act=fn};
 if(b==='meet'&&near(e,c.s,c.x,3.2))say('Conrad',()=>beat('sign'));
 else if(b==='form'&&near(e,c.s,c.x,2.6))say('Initial the form',()=>beat('initial'));
 else if(b==='form'&&!said('sun-board')&&e.s>BOARD.s[0]-1.2&&e.s<BOARD.s[1]+1.2&&e.x>LODGE.x[0]-2.6&&e.x<LODGE.x[0])say('The board',()=>beat('board'));
 else if(b==='form'&&!said('sun-doors')&&e.s>garS(13)-2.6&&e.s<garS(13)+2.6&&e.x<GAR.x+3.2)say('The garages',()=>beat('doors'));
 else if(b==='todrive'&&near(e,...sideOf(r.s,r.x,r.yaw,-1.1,.1),1.6))say('Drive',()=>beat('drive'));
 else if(b==='gates'&&near(e,...sideOf(r.s,r.x,r.yaw,-1.1,.1),1.8))say('Drive',()=>beat('gdrive'))}
// Conrad comes over to where Eli is, stops a step off, and turns to him
async function comeOver(){const c=W.conrad,e=W.eli,d=hypot(c.s-e.s,c.x-e.x);if(d<2.4)return;const k=(d-1.7)/d;walkTo(c,[[c.s+(e.s-c.s)*k,c.x+(e.x-c.x)*k]],e);for(let i=0;i<80&&c.go;i++)await wait(100);c.aim=e}
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,c=W.conrad;W.beat=id;
 if(id==='meet'){W.busy=false;objective('Conrad \u00b7 by the barrier, in front of the gatehouse');c.aim=e;return}   // chain-check: 'gdrive' (the Porsche at the Front Gates) set W.busy and nothing cleared it, so offer() never asked about Conrad
 if(id==='sign'){W.busy=true;e.aim=c;c.aim=e;
  await talk('sun-conrad-sign',{with:['ELI','CONRAD']});FORM.with='conrad';
  W.busy=false;e.aim=null;objective('Initial every page \u00b7 Conrad has the form');W.beat='form';return}
 if(id==='board'){W.busy=true;e.aim={s:(BOARD.s[0]+BOARD.s[1])/2,x:LODGE.x[0]};await comeOver();e.aim=null;
  await talk('sun-board',{with:['ELI','CONRAD']});W.busy=false;W.beat='form';return}
 if(id==='doors'){W.busy=true;e.aim={s:garS(13),x:GAR.x-2};await comeOver();e.aim=null;
  await talk('sun-doors',{with:['ELI','CONRAD']});W.busy=false;W.beat='form';return}
 if(id==='initial'){W.busy=true;e.aim=c;c.aim=e;W.camA=atan2(c.x-e.x,c.s-e.s)-.35;FORM.with='eli';FORM.open=1;FORM.page=0;FORM.t=0;W.beat='initial';return}
 if(id==='signed'){FORM.open=0;FORM.with='conrad';await wait(500);
  // he takes it back, looks at page four, and the barrier goes up; then each to his car
  e.aim=null;W.lift=W.t;await wait(700);W.busy=false;beat('race');return}
 if(id==='race'){W.busy=true;objective('');toCars();return}
 if(id==='drive'){W.busy=true;objective('');W.prompt='';toDrive();return}
 if(id==='gdrive'){W.busy=true;objective('Conrad\u2019s gatehouse \u00b7 over the hills, at the end of the lane');   // not '': that shows the step's 'by the barrier' words at the Front Gates
 W.prompt='';toGateCar();return}}
// E on the form: initials the page open and turns to the next; after the fourth it goes back to Conrad
function initialPage(){if(!FORM.open||FORM.done[FORM.page]||W.t-FORM.t<.45)return;FORM.done[FORM.page]=1;FORM.t=W.t;FORM.at=W.t;
 if(FORM.page<3)setTimeout(()=>{FORM.page++;FORM.t=W.t},520);else setTimeout(()=>beat('signed'),900)}

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();backTexts();
 CARS.slr.show=1;Object.assign(CARS.slr,{s:BAYS.slr[0],x:BAYS.slr[1],a:0,road:0,world:null,who:null,roll:undefined});GULL.open=GULL.want=0;
 W.aM=W.uM=null;   // motion-cars: no manoeuvre carried over
 if(id==='capricorn-gate'){
  // where the Rivalry leaves them: the Porsche inside the Front Gates, its nose to the school; Eli by the left pier, where Vera was (gates.js)
  W.gates=1;W.clkA=STORY?STORY.S.time.get():0;RT.music=0;hideRivals();const U=uturn();parkMe(GATE.car[0],GATE.car[1],U.a0);
  Object.assign(W.eli,{s:GATE.eli[0],x:GATE.eli[1],a:PI+.3,hide:0,lift:0,v:0,ghost:0,aim:null,look:null});W.conrad.hide=1;
  W.ph='walk';W.camA=PI+.2;W.blend=1;W.beat='gates';objective('The Porsche \u00b7 then over the hills to Conrad\u2019s gatehouse');blocks();return}
 if(id==='capricorn'){W.ph='walk';parkMe(-21,1.7);RIDER.who.eli=ELIDAY;FORM.done=[1,1,1,1];FORM.with=null;ARMUP=1;PIECES.arm.on=1;W.eli.hide=1;W.conrad.hide=1;CARS.slr.who='rc_conrad';W.busy=true;blocks();setTimeout(()=>toCars(true),300);return}
 if(id==='capricorn-after'){hideRivals();ARMUP=1;arrive(true)}}
// along the lane, then the forecourt: he drives; at the barrier the car brings itself to a stop and he gets out
function arriveStep(r,h,a){
 const want={...a},stop=-21,togo=stop-r.s;r.v=min(r.v,r.s<GATE.s+50?15:r.s<-760?29:22);clockTo(W.clkA,18*60,(r.s-M.start-30)/(stop-M.start-30));
 if(togo<34){want.gas=0;want.boost=0;want.brake=r.v>sqrt(max(0,togo)*2*3.2)+.3?1:0}
 step0(r,h,want);hideRivals();
 // motion-cars: the last 34 m to the barrier driven as a car (routes/shared/carpath.js): from the car as it is (its line, heading and speed: no
 // sideways ease with the nose held straight), braking at about 3.2 m/s^2 to the same place (s -21, x 1.7), its nose lined up before it stops
 if(togo<34){if(!W.aM)W.aM=CARPATH.manoeuvre([{pts:[[r.s,r.x],[stop-7,mix(r.x,1.7,.85)],[stop,1.7]],top:max(2,r.v),brake:3.2,lat:2.6,end:0}],{s:r.s,x:r.x,a:r.yaw||0,v:r.v,odo:0},{holdBrake:2});
  const M=CARPATH.step(W.aM,h);Object.assign(r,{s:M.s,x:M.x,yaw:M.a,v:M.v,vel:M.v*sin(M.a),turn:M.steer,brake:M.brake})}   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 if(W.aM?W.aM.done:r.s>stop-.25||togo<2&&r.v<.3){W.aM=null;W.ph='park';W.parkT=0;r.v=0;W.camFrom={...W.lastCam};W.blend=0;clockTo(W.clkA,18*60,1);W.label={t0:W.t+.6,text:'Capricorn',sub:'SUNDAY  \u00b7  '+(STORY?STORY.S.time.label():'6:00 PM')}}}
// the clock, run on as the road goes by: from the minute c0 (absolute) to hm (minutes after midnight, the same day), q of the way; never backwards
function clockTo(c0,hm,q){if(!STORY||c0==null)return;const S=STORY.S,c1=floor(c0/1440)*1440+hm;if(c1<=c0)return;const t=c0+floor((c1-c0)*clamp(q));if(t>S.time.get())S.time.set(t)}
function parkStep(r,h){W.parkT+=h;Object.assign(r,{v:0,vel:0,turn:0,brake:1,rpm:900});
 if(W.parkT>1.0&&!W.out){W.out=1;parkMe(r.s,r.x,r.yaw);Object.assign(W.eli,{hide:0,v:0,go:null});doorOut(W.eli,'me');W.outT=W.t;blocks()}
 if(W.out&&W.t-W.outT>2.6&&!W.eli.dr){W.eli.lift=0;W.ph='walk';W.camA=PI*.2;W.camFrom={...W.lastCam};W.blend=0;beat('meet')}}
// from the forecourt to the line: each to his car (Conrad's doors go up, he gets in, they come down), then the two of them roll under the barrier to the
// foot of the road, his ahead on the left, and the race begins from there. The camera stands behind them and follows at a walk
function toCars(direct){
 W.ph='cars';W.ct=0;W.prompt='';W.act=null;W.camFrom={...(W.lastCam||rollCam())};W.blend=direct?1:0;objective('');
 const e=W.eli,c=W.conrad,C=CARS.slr;W.cIn=W.eIn=0;W.cDone=W.eDone=0;
 if(direct){W.cDone=W.eDone=W.t-5;return}
 for(const p of [e,c]){p.ghost=1;p.aim=null;p.look=null;p.once=null}c.speed=1.5;
 const cd=standAt('slr'),ed=waitAt('me'),behind=v=>min(v,r.s-3.4);
 walkTo(c,c.s>C.s-1?[[BARRIER.s-1.9,c.x],[BARRIER.s-1.9,cd[1]],cd]:[[behind(c.s),c.x],[behind(c.s),cd[1]],cd],{s:C.s,x:C.x});
 walkTo(e,e.s>r.s+1?[[r.s+3.0,e.x],[r.s+3.0,ed[1]],ed]:[[behind(e.s),e.x],[behind(e.s),ed[1]],ed],{s:r.s,x:r.x})}
function carsStep(h){
 W.ct+=h;if(W.blend<1)W.blend=min(1,W.blend+h/2.4);peopleStep(h);const e=W.eli,c=W.conrad,C=CARS.slr;
 // Conrad: at his door it goes up; he turns and sits; it comes down
 if(!W.cDone){if(!c.go&&!W.cIn){W.cIn=W.t;W.cAt=[c.s,c.x];GULL.want=1}
  if(W.cIn){const q=W.t-W.cIn;if(q>.7&&!W.cRide){W.cRide=1;doorIn(c,'slr',()=>{C.who='rc_conrad';GULL.want=0;W.cDone=W.t})}}}
 // Eli: into the Porsche, as he got out of it
 if(!W.eDone){if(!e.go&&!W.eIn)W.eIn=W.t;
  if(W.eIn&&!W.eRide){W.eRide=1;doorIn(e,'me',()=>{RIDER.who.eli=ELIDAY;W.eDone=W.t})}}
 if(W.cDone&&W.eDone&&GULL.open<.01&&RDOOR.L<.01&&W.t-max(W.cDone,W.eDone)>.7)toRoll()}
// motion-cars: the two of them are driven as cars (routes/shared/carpath.js), not slid sideways with their noses straight: each from where it
// stands on a gentle S out to its place on the line (he x 1.6 at s 0, Conrad's SLR x -1.6 at s 7), the nose lined up before it stops; the
// heading only from where it rolls, the front wheels steered for it, the wheels rolled by the distance, brake lamps, the SLR on its springs
// (slrMotion). Unhurried, about as long as it took before; the camera goes at their pace (rollCam: W.rq)
function toRoll(){W.ph='roll';W.rt=0;W.r0=[r.s,r.x];W.c0=[CARS.slr.s,CARS.slr.x];const C=CARS.slr;W.rq=0;
 W.rM=CARPATH.manoeuvre([{pts:[[r.s,r.x],[mix(r.s,0,.5),mix(r.x,1.6,.5)],[0,1.6]],top:4.6,acc:1.4,brake:1.5,end:0}],{s:r.s,x:r.x,a:r.yaw||0,v:0,odo:0},{holdBrake:.6});
 W.cM=CARPATH.manoeuvre([{pts:[[C.s,C.x],[mix(C.s,7,.5),mix(C.x,-1.6,.5)],[7,-1.6]],top:5.4,acc:1.5,brake:1.5,end:0}],{s:C.s,x:C.x,a:C.a||0,v:0,odo:C.roll??C.s},{holdBrake:.6});
 if(STORY){const S=STORY.S;if(S.mission.step().id==='capricorn-gate')S.goal();W.label={t0:W.t+1.5,text:'',sub:S.time.label()}}}
const ROLL=7;
function rollStep(h){W.rt+=h;if(W.blend<1)W.blend=min(1,W.blend+h/2.4);const C=CARS.slr;
 // motion-cars: both moved by their manoeuvres (toRoll); the Conrad's car starts a breath after his
 const A=CARPATH.step(W.rM,h);Object.assign(r,{s:A.s,x:A.x,yaw:A.a,v:A.v,vel:A.v*sin(A.a),turn:A.steer,brake:A.brake,rpm:950+A.v*260});   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 if(W.rt>.35){const B=CARPATH.step(W.cM,h);Object.assign(C,{s:B.s,x:B.x,a:B.a,v:B.v,steer:B.steer,roll:B.odo,acc:B.acc,lat:B.lat,brake:B.brake})}hideRivals();
 W.rq=clamp(((r.s-W.r0[0])/max(1,-W.r0[0])+(C.s-W.c0[0])/max(1,7-W.c0[0]))/2);
 if((W.rM.done&&W.cM.done&&W.cM.t>.6||W.rt>ROLL+8)&&!W.raceOn){W.raceOn=1;startRace()}}
// motion-cars: Conrad's SLR on its springs (routes/shared/carpath.js body): the nose dips as it brakes, squats pulling away, leans out in the
// turn, rocks once when it stops and when the gull-wings come down, and shakes a little while its engine idles with him in it
function slrMotion(h){const C=CARS.slr;if(!C||!C.show)return;const B=C.bst||(C.bst={py:-.15,pz:.32});
 const shut=GULL.open<.02&&(C.go_||0)>=.02;C.go_=GULL.open;if(shut)CARPATH.slam(B,-1,.7);
 C.body=CARPATH.body(B,h,{acc:W.ph==='roll'?C.acc||0:0,lat:W.ph==='roll'?C.lat||0:0,idle:C.who&&(W.ph!=='roll'||(C.v||0)<.05)?1:0})}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;CARS.slr.show=0;CARS.slr.who=null;RIDER.who.eli=ELIDAY;RT.music=1;ARMUP=1;GULL.open=GULL.want=0;
 W.eli.hide=1;W.conrad.hide=1;FORM.with=null;
 W.camFrom={...W.lastCam};begin0(false);r.clock=0;FEAT.recover=true}

// ----- the race -----
// Conrad: knows every metre of it, drives it the way he talks, exactly. He does not wait; he does not like being passed (a little more pace when behind)
let GTM=1.21,GTV=null;
const gtLimit=s=>{if(!GTV){GTV=[];for(let q=roadStart;q<roadEnd-4;q+=2){const c=abs((heading(q+8)-heading(q-3))/11);let v=10;while(v<60&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*GTM)v+=.25;GTV.push(v)}
 for(let i=GTV.length-2;i>=0;i--)GTV[i]=min(GTV[i],sqrt(GTV[i+1]**2+2*2*(13/GTM+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)))}return GTV[clamp(floor((s-roadStart)/2),0,GTV.length-1)]};
let CPACE=1.0;
function drive(r,h){
 const [G]=r.o;if(!G)return;const d=G.d,gap=G.s-r.s;
 let p=CPACE;if(gap<-6)p*=mix(1.0,1.03,sm(6,60,-gap));if(gap>60)p*=mix(1,.975,sm(60,200,gap));
 const tight=.04*sm(.02,.05,abs(heading(G.s+16)-heading(G.s-2))/18),bend=min(26,abs(heading(G.s+16)-heading(G.s-2))/18*PACE);
 const rub=clamp((r.s-G.s)*.195,0,5);
 // and he gathers speed no faster than a car can up this hill: the kit's opponent accelerates at the same rate uphill and down, which out of every hairpin
 // on a nine per cent climb gave him ten metres. Wanted acceleration: about the Porsche's, less the grade
 const kr=clamp((r.s-G.s)*.195,-8,5),gr=(height(G.s+3)-height(G.s-3))/6,acc=max(.6,7.5-.1*G.v-9.8*gr);
 d.pace=min(p-tight-.5*rub/51,(gtLimit(G.s+3)*p+bend-.5-rub)/51,(G.v+acc/1.95+bend-kr)/51);
 d.lane=ease(d.lane,1.0,1,h);d.amp=.15;d.near=gap>0?5.4:9}
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
function radio(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;speak(r,l);return}
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&RADIO[pe].length&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}
// the corner coming: its number, and how many there are
function cornerHud(S){if(W.ph!=='race'&&STORY||S.end)return;const c=MTN.cornerAt(S.s);if(!c||S.s<c.from-70)return;const f=sm(c.from-70,c.from-55,S.s)*(1-sm(c.to+4,c.to+18,S.s));if(f<=0)return;
 ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('CORNER',1232,104,'bold 13px Arial',pearl,'right',3);txt(c.n+'  /  31',1232,138,'italic bold 30px Arial',c.kind==='nineteen'?'#ff8a6a':gold,'right');ctx.restore()}

// ----- the top: both cars stand where they rolled to; out of them, the last words; the dome; then back to the car -----
const STOP=M.top+40;
function arrive(direct){
 const S=STORY&&STORY.S;W.ph='after';W.af=0;W.top=1;W.camFrom={...(W.lastCam||{pos:at(STOP-24,-5,3),look:at(STOP,0,1.4),f:42})};W.blend=0;
 if(S&&!direct&&S.mission.step().id==='capricorn')S.goal();
 const G=r.o[0];let me=[r.s,r.x],him=[G?G.s:STOP+9,G?G.x:1.6];
 if(direct||!G||G.s<M.top||abs(me[0]-him[0])<5.5){me=[STOP,-1.5];him=[STOP+9.5,1.5]}
 Object.assign(r,{s:me[0],x:me[1],yaw:0,v:0,vel:0,turn:0,skid:0,brake:0,rpm:900});hideRivals();
 Object.assign(CARS.slr,{show:1,s:him[0],x:him[1],a:0,road:1,world:null,who:null,roll:0,brake:0});
 RIDER.who.eli=ELIDAY;CARS.slr.who='rc_conrad';GULL.open=GULL.want=0;W.outE=W.outC=0;
 const e=W.eli,c=W.conrad;for(const p of [e,c]){p.once=null;p.go=null;p.hold=0;p.ghost=1}
 const pe=sideOf(me[0],me[1],0,-1.45,-.2),pc=sideOf(him[0],him[1],0,-1.6,.3);
 Object.assign(e,{s:pe[0],x:pe[1],a:PI*.6,hide:1,aim:c,look:c,v:0});Object.assign(c,{s:pc[0],x:pc[1],a:-PI*.8,hide:1,aim:e,look:e,v:0});
 FORM.with=null;W.won=S?S.flag('capricorn.won'):!!r.won;W.lines=0;blocks()}
async function afterTalk(){
 const e=W.eli,c=W.conrad;await wait(400);W.busy=true;
 await talkLines(W.won?RADIO.won:RADIO.lost,{with:['ELI','CONRAD']});await wait(500);
 await talkLines(RADIO.after||[],{with:['ELI','CONRAD'],cue(k,skip){if(k==='one-light'){W.shot='dome';W.shotT=W.t;e.look={pos:DOMEWIN()};c.look=null}}});
 W.shot=null;e.look=null;
 // Conrad goes up the steps to the dome's terrace; Eli back to his car
 c.aim=null;c.ghost=1;walkTo(c,[[TOP.lot[0]+16,-9],[TOP.dome[0]-6,-24],[TOP.dome[0]-4,-34]],null);
 W.busy=false;e.ghost=0;e.aim=null;e.look=null;W.camA=PI;W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;
 objective('Elysium \u00b7 down the far side into the city \u00b7 Bianca\u2019s birthday at eight');W.beat='todrive'}
const DOMEWIN=()=>{const O=at(TOP.dome[0],TOP.dome[1]);return [O[0],O[1],TZ+TOP.dome[2]+2]};
// into the car and away: the kit's car again, the player at the wheel, the rest of the road open to the city's first street
function toDrive(){const e=W.eli;W.ph='board';W.bt=0;W.camFrom={...W.lastCam};W.blend=0;e.ghost=1;walkTo(e,[waitAt('me')],null)}
function boardStep(h){W.bt+=h;const e=W.eli;
 if(!e.go&&!W.inCar){W.inCar=1;doorIn(e,'me',()=>{RIDER.who.eli=ELIDAY;W.inT=W.t})}
 if(W.inCar&&W.inT&&W.t-W.inT>1.2){W.ph='drive';W.camFrom={...W.lastCam};W.blend=0;finish=M.end+600;r.end=0;r.v=0;FEAT.recover=true;FEAT.splits=false;W.conrad.hide=1;
  objective('Elysium \u00b7 the city \u00b7 eight o\u2019clock')}}
// ----- at the Front Gates: into the Porsche through its door (../rivalry/doors.js: RDOOR, the left door, the driver's), round on the avenue, out -----
function toGateCar(){const e=W.eli;W.ph='gboard';W.gIn=0;W.camFrom={...W.lastCam};W.blend=0;e.ghost=1;e.aim=null;walkTo(e,[sideOf(r.s,r.x,r.yaw,-1.25,-.2)],null)}
function gboardStep(h){const e=W.eli;if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
 if(!e.go&&!W.gIn){W.gIn=W.t;W.gAt=[e.s,e.x];e.aim=r.yaw+PI/2;RDOOR.toL=1}
 if(W.gIn){const q=W.t-W.gIn,seat=sideOf(r.s,r.x,r.yaw,-.36,.1);
  // the door open, he turns his back to the seat, sits down into it and swings round to face ahead; the door shut behind him
  if(q>.55)e.aim=r.yaw-PI/2*(1-sm(1.2,1.8,q));if(q>.7){const k=sm(.7,1.6,q);e.lift=-.62*k;e.s=mix(W.gAt[0],seat[0],k);e.x=mix(W.gAt[1],seat[1],k)}
  if(q>1.8&&!e.hide){e.hide=1;e.lift=0;RIDER.who.eli=ELIDAY}if(q>2.0)RDOOR.toL=0;
  if(q>2.9){W.ph='uturn';W.ut=0;W.ud=0;W.camFrom={...W.lastCam};W.blend=0}}
 peopleStep(h)}
// the turn: forward and round to the right across the avenue, nose to the gates, out through them in the right-hand lane. U.at(d): [s, x, yaw] d metres on
let UT=null;
function uturn(){if(UT)return UT;const S=GATE.car[0],X=GATE.car[1];
 let P=[[0,0],[-3,-.1],[-6.5,-.8],[-9.4,-2.4],[-11,-4.6],[-11,-6.8],[-9.5,-8.4],[-6.5,-8.9],[-2.5,-8.0],[2.5,-6.0],[8,-3.8],[13,-2.2],[19,-1.7],[30,-1.7]].map(([a,b])=>[S+a,X+b]);const P0=P;
 for(let k=0;k<3;k++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];Q.push([mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.75),mix(a[1],b[1],.75)])}Q.push(P[P.length-1]);P=Q}
 const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=D[D.length-1];
 const at_=d=>{d=clamp(d,0,L);let i=0;while(i<P.length-2&&D[i+1]<d)i++;const q=(d-D[i])/max(1e-6,D[i+1]-D[i]),a=P[i],b=P[i+1];return [mix(a[0],b[0],q),mix(a[1],b[1],q),atan2(b[1]-a[1],b[0]-a[0])]};
 UT={L,at:at_,a0:at_(.5)[2],P0};return UT}
// motion-cars: driven round as a car (routes/shared/carpath.js) on the same line: it pulls away, slows for the tight part of the turn (no faster
// than the grip there), the front wheels on the lock the bend needs, its heading only ever from where it rolls (it used to be eased after
// the line's segments), the wheels rolled by the distance; then on up to 9 m/s out through the gates as before. The line runs on 30 m past the
// hand-over so the car is not braking for an end it never reaches
function uturnStep(h){const U=uturn();W.ut+=h;if(W.blend<1)W.blend=min(1,W.blend+h/1.8);
 if(!W.uM){const S=GATE.car[0],X=GATE.car[1],P=CARPATH.path([...U.P0,[S+60,X-1.7]],{a0:r.yaw,end:0}),L=P.len-30;
  W.uM=CARPATH.manoeuvre([{P,top:d=>d<L-24?4.4:mix(4.4,9.4,sm(L-24,L,d)),lat:2.8,acc:1.8}],{s:r.s,x:r.x,a:r.yaw,v:0,odo:0},{maxSteer:2.6,rate:4});W.uL=L}   // motion-cars: the line's tightest part wants about 34 degrees of lock
 const M=CARPATH.step(W.uM,h);W.ud=min(U.L,M.c.d*U.L/W.uL);
 Object.assign(r,{s:M.s,x:M.x,yaw:M.a,v:M.v,vel:M.v*sin(M.a),turn:M.steer,brake:M.brake&&M.v<4?1:0,rpm:950+M.v*260});hideRivals();   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 if(M.c.d>=W.uL){W.ph='arrive';W.uM=null;W.aM=null;Object.assign(r,{v:M.v});W.camFrom={...W.lastCam};W.blend=0;W.conrad.hide=0;blocks();objective('Conrad\u2019s gatehouse \u00b7 over the hills, at the end of the lane')}}
// watching it: from the left of the avenue by the gates, as it comes round and goes out past
function uturnCam(){const q=sm(0,1,W.ud/uturn().L),p=W3(GATE.s-5,-6.6,1.7),c=at(r.s,r.x);c[2]=zAt(r.s)+.9;return {pos:p,look:lerp(c,add(p,mul(unit(sub(c,p)),20)),0),f:mix(40,46,q)}}
// Down the far side the clock runs on, faster while driving as the game does elsewhere (6:20 at the top, 7:58 where this page lets go), and the light goes
// with it from dusk to full night: the lamps come on, the sky goes dark blue to black, the city lights up. On the last long straight, which points at the
// city, the car goes on by itself at a steady speed while the camera rises behind it and looks out over the city lit below and the bay; Elysium's page
// takes over from that moving picture, and its first is Eli at the kerb
const HAND=HAND_S;
function clockRun(s){if(!STORY)return;if(W.clk0==null)W.clk0=STORY.S.time.get();clockTo(W.clk0,19*60+58,(s-M.lot)/(HAND+80-M.lot))}
function driveStep(r,h,a){
 const want={...a};r.v=min(r.v,30);hideRivals();step0(r,h,want);r.end=0;clockRun(r.s);
 if(r.s>HAND&&!W.viewed){W.viewed=1;W.ph='view';W.vt=0;W.camFrom={...W.lastCam};W.vv=clamp(r.v,13,19)}}
function viewStep(r,h){W.vt+=h;const want={gas:r.v<W.vv-.5?1:0,brake:r.v>W.vv+1.5?1:0,left:0,right:0,boost:0};step0(r,h,want);r.end=0;hideRivals();
 r.x=ease(r.x,1.7,1.2,h);r.yaw=ease(r.yaw,0,2.5,h);clockRun(r.s);
 if(W.vt>5.2&&!W.gone){W.gone=1;if(STORY){Object.assign(STORY.S.join,{focus:[.5,.42],push:1.12,secs:3.5});STORY.S.goal()}}}
const CITY=()=>{const e=CAPHEAD.e,A=CAPHEAD.A;return [e[0]+A[0]*1500,e[1]+A[1]*1500,40]};   // w3-head: out along the shared head's bridge to the far shore (was ahead on the last straight's line)
// transitions (SU4): the camera comes down close behind the car, the city's lights ahead past it (TAILCAM), and holds there; Elysium's page
// (../../elysium/story.js) opens on the same framing of the same car, at Elysium's kerb, and comes round as he gets out. (It used to rise over
// the city and hand over a picture with no car in it, and Elysium's first was Eli already getting out.) The bars go before the hand-over
const TAILCAM={back:4.6,up:1.55,ahead:6,at:.85,f:40};   // the same numbers as ../../elysium/story.js TAILCAM
function viewCam(a){const q=sm(0,2.6,W.vt),T=TAILCAM,p=at(r.s-T.back,r.x,0),l=at(r.s+T.ahead,r.x,0);p[2]=height(r.s-T.back)+T.up;l[2]=height(r.s+T.ahead)+T.at;
 return {pos:lerp(a.pos,p,q),look:lerp(a.look,l,q),f:mix(a.f,T.f,q)}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;
 RT.opponents[0].home=RT.opponents[0].lane;
 ELIDAY=RIDER.who.eliday||RIDER.who.eli;if(RIDER.who.eliday)RIDER.who.eli=ELIDAY;
 raceStep=(r,h,a)=>{
  W.t+=h;gullStep(h);doorsStep(h);slrMotion(h);   // motion-cars: the SLR's springs
  if(W.lift!==undefined)ARMUP=sm(0,2.2,W.t-W.lift-.4);
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end){drive(r,h);if(r.clock>.3)radio(r)}step0(r,h,a);
   if(r.end&&STORY){if(r.end>2.5)r.end=2.5;
    if(!W.ended){W.ended=1;W.endT=W.t;W.gapEnd=r.o[0].s-r.s;STORY.S.flag('capricorn.won',r.won?1:0);STORY.S.flag('capricorn.time',+r.finishTime.toFixed(2));W.won=r.won;W.camFrom={...W.lastCam}}
    if(r.still>.5&&(r.o[0].still>.3||W.t-W.endT>40)&&!W.homeT){W.homeT=1;arrive(false)}}
   return}
  if(W.ph==='arrive'){r.clock=(r.clock||0)+h;arriveStep(r,h,a);peopleStep(h);return}
  if(W.ph==='park'){parkStep(r,h);peopleStep(h);return}
  if(W.ph==='after'){r.end=2.5;r.v=0;W.af+=h;if(W.blend<1)W.blend=min(1,W.blend+h/2.6);r.clock=(r.clock||0)+h;
   // out of the cars: Eli from the Porsche; Conrad's doors go up, he climbs out, they come down
   const e=W.eli,c=W.conrad;if(W.af>.6&&!W.outE){W.outE=W.t;RIDER.who.eli=NONE;e.hide=0;doorOut(e,'me')}
   if(W.af>.4)GULL.want=1;if(W.af>1.5&&!W.outC){W.outC=W.t;CARS.slr.who=null;c.hide=0;doorOut(c,'slr')}if(W.af>3.6)GULL.want=0;
   peopleStep(h);if(W.af>3.2&&!W.lines){W.lines=1;afterTalk()}return}
  if(W.ph==='board'){r.end=2.5;r.v=0;if(W.blend<1)W.blend=min(1,W.blend+h/2.2);peopleStep(h);boardStep(h);return}
  if(W.ph==='gboard'){r.end=0;r.v=0;gboardStep(h);return}
  if(W.ph==='uturn'){r.end=0;r.clock=(r.clock||0)+h;uturnStep(h);return}
  if(W.ph==='drive'){r.clock=(r.clock||0)+h;driveStep(r,h,a);return}
  if(W.ph==='view'){r.clock=(r.clock||0)+h;viewStep(r,h);return}
  if(W.ph==='cars'){r.end=0;r.v=0;carsStep(h);return}
  if(W.ph==='roll'){r.end=0;rollStep(h);return}
  r.end=0;
  // on foot
  if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
  if(W.ph==='walk'){r.end=W.top?2.5:0;r.v=0}
  walk(h);peopleStep(h);offer();if(FORM.open){W.prompt='Initial';W.act=initialPage}};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='walk'||ph==='after'||ph==='board'||ph==='gboard')v=walkCam();
  else if(ph==='uturn')v=uturnCam();
  else if(ph==='cars'||ph==='roll')v=rollCam();
  else if(ph==='view')v=viewCam({pos:args[0],look:args[1],f:args[2]});
  else if(ph==='park')v=parkCam(args);
  else if(ph==='race'&&r.end&&W.ended)v=arcMix(W.camFrom||{pos:args[0],look:args[1],f:args[2]},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(W.t-W.endT)/2.5));
  else if(ph==='race'&&clock<RT.fly+3.4&&W.camFrom)v=arcMix({...W.camFrom,turn:1},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(clock-RT.fly)/3.4));
  else if((ph==='drive'||ph==='arrive')&&W.blend<1&&W.camFrom){W.blend=min(1,W.blend+1/60/2.4);v=arcMix(W.camFrom,{pos:args[0],look:args[1],f:args[2]},sm(0,1,W.blend))}
  if(v){if(W.blend<1&&W.camFrom&&(ph==='walk'||ph==='after'||ph==='board'||ph==='park'||ph==='cars'||ph==='gboard'||ph==='uturn')){v=arcMix(W.camFrom,v,sm(0,1,W.blend))}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{const f=sm(19.55,20.86,t);const b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
  const q=t-RT.fly;let at_=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at_&&q<at_+n)line(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 raceUI=(S,t)=>{ui0(S,t);captions(S);cornerHud(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'&&!r.end)return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race'||W.ph==='arrive'||W.ph==='drive'||W.ph==='park'&&W.parkT<1||W.ph==='view'||W.ph==='roll'||W.ph==='uturn';if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25);hillWind(W.ph==='race'?.05:.15)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;if(!FORM.open)W.act=null;f()}});
}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.dr&&doorRun(p,h))continue;if(p.hide)continue;if(p===W.eli){eliStep(p,h);continue}stepPerson(p,h,W.t)}}
// ----- fix-clipping: in and out of a car through its door, sitting into the seat and swinging round (../rivalry/doors.js: INOUT, carOf, carPt, rideStep),
// as the Front Gates board (gboardStep) and the Rivalry's getIn/getOut. They used to rise out of the tarmac beside a shut door and sink back into it.
// k: 'me' (the Porsche, its left door RDOOR) or a key of CARS (Conrad's SLR: its gull-wings are GULL, opened by the story round this). p.dr runs it
const standAt=k=>{const c=carOf(k),S=INOUT[c.kind]||INOUT.e911;return carPt(c,S.stand[0],S.stand[1])};
const waitAt=k=>doorWait(carOf(k));   // motion-entry: where to wait while the door swings (the 911's sweeps its stand; the SLR's gull-wings do not)
function doorIn(p,k,then){const c=carOf(k);p.go=null;p.ghost=1;p.once=null;if(k==='me')RDOOR.toL=1;p.dr={c,k,out:0,t:0,then}}
function doorOut(p,k,then){const c=carOf(k);p.go=null;p.ghost=1;p.once=null;p.hide=0;if(k==='me')RDOOR.toL=1;p.dr={c,k,out:1,t:0,then};p.ride={t:0,dur:1.9,c,out:1,side:'L'};rideStep(p,0)}
// motion-entry: in: he waits clear of the door's sweep facing the handle (walked to waitAt), the door opens, and only once it is well open does
// he step into the gap and sit in (seatK: ../rivalry/doors.js); out: he sits until it is well open. Was: stood in its sweep, in 0.45 s after it started
function doorRun(p,h){const R=p.dr;R.t+=h;const dur=1.9,me=R.k==='me',open=me?RDOOR.L>.75:R.t>=(R.out?.35:.45);
 if(!R.out&&!R.inGap){const I=RIDER.who[p.model].I;
  if(!open){const hd=doorHandle(R.c),tg=me?atan2(hd[1]-p.x,hd[0]-p.s):R.c.ah;npcTurn(p,tg,h,NPCW.turn);p.v=ease(p.v,0,10,h);clips(p,h,I);faceStep(p,h,W.t);return true}
  if(!R.walk){R.walk=1;walkTo(p,[standAt(R.k)],R.c.ah)}
  if(p.go){stepPerson(p,h,W.t);return true}
  R.inGap=1;p.aim=null}
 if(R.out&&!open){rideStep(p,0);faceStep(p,h,W.t);return true}
 if(!p.ride)p.ride={t:0,dur,c:R.c,out:R.out,side:'L'};rideStep(p,h);faceStep(p,h,W.t);
 if(p.ride.t<dur+.05)return true;p.ride=null;
 if(!R.out){p.hide=1;p.lift=0;p.w={stand:1};if(R.k==='me')RDOOR.toL=0;p.dr=null;if(R.then)R.then();return true}
 // out: stood up beside the door; a step clear of it, and the door shuts behind
 p.lift=0;p.w={stand:1};p.want='stand';const S=INOUT[R.c.kind]||INOUT.e911,q=carPt(R.c,S.stand[0]-.25,.45),o=carPt(R.c,S.stand[0]-.65,S.stand[1]);walkTo(p,[o,q],null);p.dr=null;   // motion-entry: out past the door's swing first (q is ahead of the open door)
 setTimeout(()=>{if(R.k==='me')RDOOR.toL=0;p.ghost=0},1100);if(R.then)R.then();return false}
function eliStep(p,h){const I=RIDER.who[p.model].I;if(p.go){stepPerson(p,h,W.t);return}
 if(p.aim){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}else npcCoast(p,h);   // motion-player: eased, stepped turns (../shared/npcwalk.js)
 clips(p,h,I);faceStep(p,h,W.t)}

// ----- the cameras -----
const W3=(s,x,z)=>{const o=at(s,x);o[2]=zAt(s)+z;return o};
function camOK(s,x){if(!(inRect(s,x,[M.start+2,GATE.s+40],[8.4,-8.4])||inRect(s,x,[FC.s[0]-2,FC.s[1]+16],[7.4,GAR.x+.5])||inRect(s,x,[M.top-24,TOP.lot[1]+2],[6,TOP.x[1]+1.5])||s>garS(13)-1.4&&s<garS(13)+1.4&&x<GAR.x&&x>GAR.x-GAR.deep+.5))return false;
 for(const [s0,s1,x0,x1] of BLOCK)if((s1-s0)*(x0-x1)>3&&s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3)return false;return true}
function walkCam(){
 const e=W.eli,run=W.run&&e.v>2;
 if(W.shot==='dome'){const q=sm(0,2.6,W.t-W.shotT),a={pos:W3(STOP-8,4.5,8.5),look:add(DOMEWIN(),[0,0,-3.2]),f:38};return W.domeFrom?arcMix(W.domeFrom,a,q):(W.domeFrom={...W.lastCam},W.lastCam)}
 W.domeFrom=null;
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 const sp=W.talking&&W.speaker;
 if(sp&&!FORM.open){const p=W.speaker===e?W.conrad:W.speaker;
  if(p&&p!==e&&!p.hide){const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=4.0,z=1.72;
   const sg=wrap(W.camA-dir)>0?1:-1;let ang=dir+PI+.85*sg;
   for(const k of [dir+PI/2*sg+.45*sg,dir-PI/2*sg-.45*sg,dir+PI/2*sg,dir-PI/2*sg,dir+PI+.85*sg,dir+PI-.85*sg]){const cs=m[0]-cos(k)*R,cx=m[1]-sin(k)*R;if(camOK(cs,cx)){ang=k;break}}
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const cs=m[0]-cos(W.tA)*R,cx=m[1]-sin(W.tA)*R;
   return {pos:W3(cs,cx,z),look:W3(m[0],m[1],1.38),f:40}}}
 W.tA=undefined;
 const A=W.camA,d=[cos(A),sin(A)];let D=run?4.6:3.9;
 for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(camOK(cs,cx))break}D=camEase(e,d,D,camOK,{v:e.v});   // motion-eli: eased in, not snapped (walker.js camEase)
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;
 return {pos:W3(cs,cx,1.85),look:W3(e.s+d[0]*2.2,e.x+d[1]*2.2,1.15),f:44}}
// out of the car at the barrier: from the forecourt's side, the car and the gatehouse and Conrad by the post
function parkCam(args){const k=W.lastCam||{pos:args[0],look:args[1],f:args[2]},a={pos:W3(-31,-4.6,1.9),look:W3(-18,2.2,1.1),f:44};W.parkFrom=W.parkFrom||{...k};return arcMix(W.parkFrom,a,sm(0,1,W.parkT/1.6))}
// behind the two cars at the barrier, low, the barrier up beyond them; as they roll to the line it follows at a walk
function rollCam(){const q=W.ph==='roll'?W.rq||0:0,C=CARS.slr,ms=(r.s+C.s)/2;
 return {pos:W3(mix(-31,-15,q),mix(-1.6,.1,q),mix(2.1,2.4,q)),look:W3(ms+mix(3,15,q),mix(-.8,0,q),mix(1.0,1.3,q)),f:42}}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture off the road -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',(W.ph==='walk'||W.ph==='arrive'||W.ph==='drive')&&!FORM.open);
 const bars=W.talking||W.ph==='cars'||W.ph==='roll'||W.ph==='after'||W.ph==='park'||W.ph==='board'||W.ph==='view'&&W.vt<3.8||W.ph==='gboard'||W.ph==='uturn'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(FORM.open)formUI(t);
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,FORM.open?688:646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,FORM.open?688:646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&(W.beat==='meet'||W.beat==='gates')&&!W.talking&&!W.hinted){W.hintT=(W.hintT||0)+1/60;ctx.save();ctx.globalAlpha=sm(0,1,W.hintT)*(1-sm(5.5,7,W.hintT));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   '+(W.beat==='gates'?'DRIVE':'TALK'),640,690,'bold 13px Arial',pearl,'center',2);ctx.restore();if(W.hintT>7)W.hinted=1}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;if(W.label.text)txt(W.label.text,62,604,'italic 40px Georgia','#fffaf0');txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 // driving: where to, how far, how fast
 if(W.ph==='arrive'||W.ph==='drive'){const left=max(0,-21-r.s);if(W.ph==='arrive'&&left>=1000){ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;txt('CONRAD\u2019S GATEHOUSE',50,52,'italic bold 20px Arial',pearl,'left',1);txt((left/1000).toFixed(1)+' km',50,84,'italic bold 22px Arial',gold,'left');txt(round(r.v*2.23694)+' MPH',50,110,'bold 14px Arial',pearl,'left',2);ctx.restore();return}ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;
  txt(W.ph==='arrive'?'CONRAD\u2019S GATEHOUSE':'ELYSIUM',50,52,'italic bold 20px Arial',pearl,'left',1);txt(W.ph==='drive'?'THE CITY':left<30?'HERE':round(left/10)*10+' m',50,84,'italic bold 22px Arial',gold,'left');txt(round(r.v*2.23694)+' MPH',50,110,'bold 14px Arial',pearl,'left',2);ctx.restore()}}
// the form: one page at a time, held out; most of it too small to read, the headings and the boxes not. Page two has a corner with a cross through its
// rail; page three a drawing of nineteen, tightening; page four is where it says what it says
function formUI(t){const q=sm(0,.35,W.t-FORM.t),p=FORM.page,x0=440,y0=70,w=400,h=560;ctx.save();fill(0,0,1280,720,'#04060a70');ctx.globalAlpha=.97;
 ctx.shadowColor='#0009';ctx.shadowBlur=24;fill(x0,y0+(1-q)*14,w,h,'#f6f2e6');ctx.shadowBlur=0;const y=y0+(1-q)*14;
 txt('BLACKWELL',x0+w/2,y+46,'bold 22px Georgia','#1c2f5a','center',4);txt('PAGE '+['ONE','TWO','THREE','FOUR'][p]+' OF FOUR',x0+w/2,y+74,'bold 12px Arial','#5a5248','center',3);
 ctx.fillStyle='#bdb5a6';for(let i=0;i<(p===2?6:15);i++){const lw=(i%5===4?.55:.92)*(w-80)*(.82+.18*hsh(i,p));ctx.fillRect(x0+40,y+104+i*17,lw,4)}
 if(p===1){ctx.strokeStyle='#2a2a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0+120,y+400);ctx.quadraticCurveTo(x0+200,y+330,x0+300,y+372);ctx.stroke();ctx.strokeStyle='#8c1410';ctx.beginPath();ctx.moveTo(x0+170,y+330);ctx.lineTo(x0+250,y+400);ctx.moveTo(x0+250,y+330);ctx.lineTo(x0+170,y+400);ctx.stroke();txt('6',x0+110,y+350,'bold 22px Arial','#2a2a2a','center')}
 if(p===2){ctx.strokeStyle='#2a2a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0+90,y+420);ctx.lineTo(x0+150,y+260);ctx.bezierCurveTo(x0+170,y+210,x0+260,y+200,x0+290,y+250);ctx.bezierCurveTo(x0+305,y+275,x0+290,y+300,x0+262,y+300);ctx.stroke();
  ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(x0+70,y+300);ctx.lineTo(x0+330,y+240);ctx.stroke();ctx.setLineDash([]);txt('19',x0+316,y+214,'bold 26px Arial','#8c1410','center')}
 if(p===3){ctx.fillStyle='#bdb5a6';for(let i=15;i<19;i++)ctx.fillRect(x0+40,y+104+i*17,(w-80)*.8,4)}
 // the box for the initials, and Eli's in it once he has
 ctx.strokeStyle='#1c2f5a';ctx.lineWidth=2;ctx.strokeRect(x0+w-150,y+h-86,110,52);txt('INITIALS',x0+w-95,y+h-96,'bold 10px Arial','#1c2f5a','center',2);
 if(FORM.done[p]){const k=clamp((W.t-FORM.at)/.4);ctx.save();ctx.beginPath();ctx.rect(x0+w-150,y+h-86,110*k,52);ctx.clip();txt('E.',x0+w-96,y+h-48,'italic 34px Georgia','#1a2a6a','center');ctx.restore()}
 ctx.restore()}
