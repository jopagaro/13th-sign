// ---------- AQUARIUS: noon at Naomi's garage, the race up the mountain on her motorcycles, the ride down the far side to Ellery Cove. One page, no cut and no black ----------
// The words are in ../../writing/sunday (sun-garage-door, sun-naomi, sun-tape, sun-upgrades, sun-hooks, sun-crew, sun-cones, road: aquarius for the race, and the texts
// sun-charlie-noon, sun-theo-months, sun-tripp-harbor). Steps of Sunday (../../systems/sunday.js): garage (the drive in and on foot), aquarius (the race), aquarius-after (the ride down).
// The 911 is moved by this page (CARS.red, carStep()); the kit's player is the motorcycle Eli borrows (ROUTE.player 'bike'), parked among Naomi's twelve until the race.
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const PACE=900;
const D13=window.Sign13Data||{};
const RADIO=(D13.road&&D13.road.aquarius)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[],after:[]};
const REPEAT=D13.repeat||{};
const TINT={NAOMI:'#6f8fd8',THEO:'#9fd0ff',ELI:'#ffb3a3',ODELL:'#d8b46f',PRU:'#c9a0d8'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause, and may do something (the view)
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue==='the-view')S.viewAt=t;t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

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
// what is happening: drive, park, walk, cones, carin, wait, torace, race, summit, down, cove
const W={ph:STORY?'none':'race',t:0,eli:null,naomi:null,odell:null,pru:null,theo:null,talking:false,busy:false,said:{},prompt:'',act:null,label:null,camA:0,camFrom:null,blend:1,beat:'',hideMe:0};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): in to the garage's place, every scripted beat on foot (W.busy: Odell at
// the door, Naomi, the tape, the hooks, the crew, the cones' end and Naomi taking the car in, sitting till half past two), the bikes to the line, the
// finish and the talk at the summit, and in at the cove (the key to Odell, the join). The drive, the cones, walking about, the pick of two upgrades
// (W.choose) and the ride down are the player's. undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(W.choose)return false;
 if(p==='race')return r.end>0||undefined;
 if(p==='drive')return !!W.parking;
 if(p==='cones')return !!(W.cn&&W.cn.end)||!!W.cp;
 if(p==='walk')return !!W.busy||!!W.endingCones;
 return p==='wait'||p==='torace'||p==='summit'||p==='cove'};
const byName=n=>({ELI:W.eli,NAOMI:W.naomi,ODELL:W.odell,PRU:W.pru,THEO:W.theo})[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=async(f,ms=8000)=>{const t0=W.t;while(!f()&&W.t-t0<ms/1000)await wait(60)};
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p&&!q.fixLook)q.look=p;if(!p.fixLook)p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
// some of a talk's lines (by number), played as they come: the cones and the upgrade bench. The talk counts as said once its last line has been
function part(id,from,to,opts){const L=((D13.dialogue||{})[id]||[]).slice(from,to);if(!L.length)return Promise.resolve();return talk(L.map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts).then(()=>{if(STORY&&to===undefined)STORY.S.flag('dlg.'+id,1)})}
function again(id,opts){const R=REPEAT[id]||[];if(!R.length)return Promise.resolve();const k='rep.'+id,n=STORY?STORY.S.flag(k)||0:0;if(STORY)STORY.S.flag(k,n+1);return talk([R[n%R.length]],opts)}
const near=(p,s,x,r)=>hypot(p.s-s,p.x-x)<r;
// the clock only goes forward, on the same day: m is minutes after midnight
function clockTo(m){if(!STORY)return;const T=STORY.S.time,now=((T.get()%1440)+1440)%1440;if(m>now)T.add(m-now)}

// ----- the 911, driven by this page: in from the corner, round the cones; a car in (s, x) with its heading a against the road -----
// steer, throttle and brakes of a road car at yard speeds; the tyres let go above about 0.85 g and it slides wide. ok(s, x, a) says where it may be
function carStep(c,h,a,ok){
 const k=clamp((+a.right||0)-(+a.left||0),-1,1),th=+a.gas||0,br=+a.brake||0;
 c.steer=ease(c.steer||0,k*.58/(1+abs(c.v)*.075),7,h);
 if(br&&c.v>.3)c.v=max(0,c.v-9.5*h);else if(br)c.v=max(-3.2,c.v-3.5*h);else if(th)c.v=c.v<0?min(0,c.v+9*h):min(c.vmax||24,c.v+h*(5.4-c.v*.11));else c.v-=sign(c.v)*min(abs(c.v),h*(.7+.025*c.v*c.v));
 c.brake=br&&c.v>.5?1:0;
 let yr=c.v*Math.tan(c.steer)/2.45;const lim=8.3/max(1.5,abs(c.v));c.slip=ease(c.slip||0,abs(yr)>lim?1:0,6,h);if(abs(yr)>lim){yr=sign(yr)*lim;c.v-=sign(c.v)*h*1.4}
 const kc=(heading(c.s+1)-heading(c.s-1))/2,ds=c.v*cos(c.a)/(1-c.x*kc),dx=c.v*sin(c.a)+c.slip*sign(yr)*-.25*abs(c.v)*.08;
 const ns=c.s+ds*h,nx=c.x+dx*h,na=c.a+(yr-kc*ds)*h;
 if(ok(ns,nx,na)){c.s=ns;c.x=nx;c.a=wrap(na);c.hit=0}
 // against a kerb or a wall at a glancing angle it scrapes along and turns with it; head on it stops
 else if(abs(wrap(c.a))<.7&&ok(ns,c.x,c.a*.9)){c.s=ns;c.a*=.9;c.v*=1-1.5*h;c.hit=0}else if(ok(c.s,c.x-sign(c.x)*.06,na)){c.x-=sign(c.x)*.06;c.a=na;c.v*=1-2*h;c.hit=0}else{if(abs(c.v)>3&&!c.hit)c.bump=W.t;c.v*=-.2;c.hit=1}
 c.roll=(c.roll||0)+c.v*h}
// the car's four corners and middle, in (s, x)
const corners=(s,x,a)=>[[0,0],[1.0,2.2],[-1.0,2.2],[1.0,-2.2],[-1.0,-2.2]].map(([u,v])=>[s+v*cos(a)-u*sin(a),x+v*sin(a)+u*cos(a)]);
const inGarage=(s,x,m=0)=>s>GA.s[0]-m&&s<GA.s[1]+m&&x<GA.x[0]+m&&x>GA.x[1]-m;
const yardBad=(cs,cx)=>cx<-43.2||cx<-7.4&&inGarage(cs,cx,.2)||cs>-80&&cs<-74.6&&cx<-9.6&&cx>-13.8||cs>-77.4&&cs<-74.6&&cx<-14.2&&cx>-15.6||cs>-53.4&&cs<-47.4&&cx<-18.6&&cx>-21.4||cs>-53.5&&cs<-51.8&&cx<-12.4&&cx>-13.6||cs>-41&&cs<14&&cx<-22.4||cs>-67.6&&cs<-66&&cx<-12.3&&cx>-13.6||typeof bldBad==='function'&&bldBad(cs,cx);   // boatyard-buildings: buildings.js
function yardOK(s,x,a){for(const [cs,cx] of corners(s,x,a))if(cx>7.4||cs<-158||cs>18||yardBad(cs,cx))return false;return true}
function streetOK(s,x,a){for(const [cs,cx] of corners(s,x,a)){const yard=cs>-158&&cs<18;if(cx>7.4||!yard&&cx<-7.4||yard&&yardBad(cs,cx))return false}return true}
// motion-cars: the front wheels show the lock that turns the car (c.steer is in radians; the kit's unit is 0.23 rad: it showed 37 % of it),
// and the body rides on its springs (routes/shared/carpath.js body()): squat, dive, lean in the turns, a shake while it idles
function showCar(c){const h=clamp(W.t-(c.tb??W.t),0,.1);c.tb=W.t;const B=c.bst||(c.bst={}),acc=h>0?(c.v-(c.v0??c.v))/h:0,lat=h>0?c.v*CARPATH.wrapA(c.a-(c.a0??c.a))/h:0;c.v0=c.v;c.a0=c.a;
 const body=h>0?CARPATH.body(B,h,{acc:clamp(acc,-9,9),lat:clamp(lat,-9,9),idle:CARS.red.who&&abs(c.v)<.1?1:0}):B.M||null;
 Object.assign(CARS.red,{s:c.s,x:c.x,a:c.a,roll:c.roll,steer:(c.steer||0)/.23,brake:c.brake,show:1,body});keepR(c.s,c.x)}
// the kit's own position follows whoever the picture is about, so that the land and the light are those of the place
function keepR(s,x){Object.assign(r,{s,x,v:0,vel:0,yaw:0});if(r.p)Object.assign(r.p,{s,x,v:0,e:0,lean:0})}
const CAR={s:0,x:0,a:0,v:0,steer:0,roll:0};
// a car moved along a path by the story: Eli parking it, Naomi taking it in onto the lift
// motion-cars: routes/shared/carpath.js: from the car as it is (its own heading and speed, no whip at the hand-over), its heading only from
// where it rolls, the wheels steered from the bend and rolled by the distance, braking comfortably, lined up before it stops (it used to turn
// on the spot over the last 1.6 m to endA). legs: a ready list of legs (see the overshoot in driveStep)
async function carPath(pts,vmax,endA,who,legs){const M=CARPATH.manoeuvre(legs||[{pts,top:vmax,end:endA,brake:2.2,lat:2.0}],{s:CAR.s,x:CAR.x,a:CAR.a,v:max(0,CAR.v),steer:(CAR.steer||0)/.23,odo:CAR.roll||0},{holdBrake:.8});
 CARS.red.who=who;W.cp={M};await until(()=>!W.cp,60000)}
function carPathStep(h){const q=W.cp;if(!q)return;const M=CARPATH.step(q.M,h);Object.assign(CAR,{s:M.s,x:M.x,a:M.a,v:M.v*(M.dir||1),steer:M.steer*.23,roll:M.odo,brake:M.brake});showCar(CAR);
 if(M.done&&M.t>.5){CAR.v=0;CARS.red.brake=0;W.cp=null}}

// ----- everyone -----
function cast(){
 if(W.eli)return;
 W.eli=person('v_eli',GA.park[0]+.4,GA.park[1]-1.4,-PI/2,{player:1,hide:1});
 W.odell=person('wa_odell',-73.6,-12.6,PI*.55,{});   // motion-npc: each at their own pace (they were 1.2 to 1.45 m/s, 1.2x to 1.7x their walks')
 W.pru=person('wa_pru',-75.2,-13.4,PI*.4,{});
 W.naomi=person('wa_naomi',GA.lift[0]-2.4,GA.lift[1]+2.6,PI/2,{speed:1.05});   // motion-npc: a little brisk (she works; 1.2x her walk's pace)
 W.theo=person('wa_theo',-52.6,-13.0,PI*.9,{});
 blocks()}
// the motorcycles: Naomi's twelve (the one Eli borrows is the kit's own, standing in the fifth place; the eleventh up on the bike table, the twelfth under its dust sheet), the V-Rods outside, Theo's Honda
const MINE=4;
function bikesStand(){
 const col=['#e8e6e0','#1d2a44','#b8241c','#2a2b2e','#d8d2c0','#3c5a3e','#8a8d92','#e8e6e0','#c46a12','#14161a','#6e1820','#d8d8d8'];
 // cars-models: not twelve 996s but a mix (the 996, Hondas, MVs, Yamahas: cars/media cbr, f4, r1); the eleventh, up on the table, a 996
 const kind=['996','cbr','f4','996','996','r1','cbr','f4','996','r1','996','996'];
 GA.machines.forEach(([s,x],i)=>{if(i===MINE||i===11)return;BIKES['m'+i]={s,x,a:i===10?PI/2:-PI/2+((i*7)%3-1)*.13,paint:paintOf(col[i]),show:1,z:i===10?.76:0,mesh:kind[i]}});
 BIKES.naomi={s:-66.6,x:-16.0,a:-PI/2-.3,paint:paintOf('#e8e6e0'),show:1,mesh:'cbr'};                          // hers, inside the door, ready
 BIKES.vrod1={s:-76.4,x:-10.9,a:PI*.95,paint:paintOf('#0b0b0d'),show:1};BIKES.vrod2={s:-78.6,x:-10.9,a:PI*.95,paint:paintOf('#1a1c20'),show:1};
 BIKES.theo={s:-50.8,x:-11.6,a:PI*.92,paint:paintOf('#c9ccd2'),show:1,mesh:'cbr'};blocks()}
// the borrowed one standing in its place among the twelve: the kit's player, nobody on it, shown as a parked machine
function bikeMine(on){if(on){const [s,x]=GA.machines[MINE];BIKES.mine={s,x,a:-PI/2,paint:RT.paint,show:1}}else if(BIKES.mine)BIKES.mine.show=0}

// ----- the walk: keys move Eli about the camera's view; Shift runs -----
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.eli,a=action;if(!W.talking&&!p.sitting&&!p.go&&!p.auto)p.want='stand';W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy||!!W.choose})}
// what E does where Eli stands now
function offer(){
 const e=W.eli,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy||e.once||e.hide)return;
 const say=(txt,fn)=>{W.prompt=txt;W.act=fn};
 if(b==='door'&&near(e,W.odell.s,W.odell.x,3.2))say('Odell and Pru',()=>beat('door-talk'));
 else if(b==='naomi'&&near(e,W.naomi.s,W.naomi.x,3.0))say('Naomi',()=>beat('naomi-talk'));
 else if(b==='tape'&&near(e,CAR.s,CAR.x-1.6,3.0))say('The tape',()=>beat('tape-talk'));
 else if(b==='cones'&&near(e,CAR.s+.4,CAR.x-1.3,2.4))say('Get in',()=>beat('cones-in'));
 else if(b==='free'&&near(e,GA.hooks[0],GA.hooks[1]-1,2.4))say('The hooks',()=>beat('hooks'));
 else if(b==='free'&&near(e,W.odell.s,W.odell.x,2.8))say(said('sun-crew')?'Odell and Pru':'The V-Rods',()=>beat('crew'));
 // economy (24 Dec): Naomi's bench sells parts for the 911 and things for its looks (../../systems/garage13.js), paid from the wallet
 else if(b==='free'&&window.Garage13&&near(e,-72.3,-20,2.2))say('Naomi\u2019s bench \u00b7 parts and prices',()=>{W.busy=true;Garage13.open().then(()=>{W.busy=false})});
 else if(b==='free'&&near(e,GA.seat[0]+cos(GA.seat[2])*.6,GA.seat[1]+sin(GA.seat[2])*.6,1.6))say('Sit and wait for half past two',()=>beat('sit'))}
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,n=W.naomi,o=W.odell,p=W.pru,t=W.theo;W.beat=id;
 if(id==='door'){objective('Odell and Pru \u00b7 at the steel door');o.aim=e;p.aim=e}
 if(id==='door-talk'){W.busy=true;e.aim=o;e.a=atan2(o.x-e.x,o.s-e.s);
  await talk('sun-garage-door',{with:['ELI','ODELL','PRU']});
  // Odell lifts the door: it rolls up into its drum, the white floor inside
  walkTo(o,[[GA.door-2.8,GA.x[0]+1.3]],PI*1.5);await until(()=>!o.go,11000);W.doorGo=1;   // motion-npc: 8.8 m at his own pace is about 9 s (at 1.2 m/s it was 7.3 s and the 6 s wait cut it short)await until(()=>DOOR.up>.95,9000);
  walkTo(o,[[-73.6,-12.6]],e);walkTo(p,[[-75.6,-13.2]],e);W.busy=false;objective('Naomi \u00b7 by the lift');beat('naomi')}
 if(id==='naomi-talk'){W.busy=true;n.aim=e;e.a=atan2(n.x-e.x,n.s-e.s);walkTo(t,[[n.s+1.6,n.x+1.2]],e);
  PAD.on=1;await talk('sun-naomi',{with:['ELI','NAOMI','THEO'],cue(k){if(k==='naomi-writes'||k==='naomi-writes-again'){n.faceTo=[0,.45];PAD.write=1;setTimeout(()=>{n.faceTo=null;PAD.write=0},1400)}}});PAD.on=0;
  // she goes out to the car and gets in at the driver's door
  objective('The 911 \u00b7 Naomi is in it');walkTo(n,[[GA.door,GA.x[0]-1.2],[GA.door-1.5,GA.x[0]+2.2],[CAR.s+.3,CAR.x-1.3]],0);walkTo(t,[[GA.door+1,GA.x[0]-1],[GA.door-4,GA.x[0]+2.5],[CAR.s-2.6,CAR.x-2.2]],{s:CAR.s,x:CAR.x});
  W.busy=false;W.beat='tape';await until(()=>!n.go,20000);n.hide=1;CARS.red.who='na_naomi';blocks()}
 if(id==='tape-talk'){W.busy=true;W.shot='tape';W.camFrom={...W.lastCam};W.blend=0;e.aim={s:CAR.s+.4,x:CAR.x};e.fixLook=1;e.look={pos:wp(CAR.s+.4,CAR.x,1.05)};
  await talk('sun-tape',{with:['ELI','THEO'],cue(k){if(k==='eject'){TAPE.on=1;TAPE.t=W.t}}});e.fixLook=0;e.look=null;
  // the bench: two of three. She leans out of the door to say it
  await part('sun-upgrades',0,3,{with:['ELI','THEO']});
  W.choose={sel:0,pick:[],t:W.t};await until(()=>W.choose&&W.choose.done,6e5);
  const up=W.choose.pick.map(i=>UPG[i].id);W.choose=null;if(S){S.flag('aquarius.up',up.join(','));for(const u of UPG)S.flag('upgrade.'+u.id,up.includes(u.id)?1:0)}
  await part('sun-upgrades',3,undefined,{with:['ELI','THEO']});TAPE.on=0;W.shot=null;W.camFrom={...W.lastCam};W.blend=0;
  // she gets out; the cones before the car goes up: she wants to see him drive it as it is
  CARS.red.who=null;n.hide=0;Object.assign(n,{s:CAR.s+.3,x:CAR.x-1.3,a:-PI/2});walkTo(n,[[-90,-24]],{s:-120,x:-24});walkTo(t,[[-87.5,-22.6]],{s:-120,x:-24});
  W.busy=false;objective('The 911 \u00b7 round Naomi\u2019s cones in the yard, twice');beat('cones')}
 if(id==='cones-in'){W.busy=true;W.prompt='';W.act=null;e.hide=1;CARS.red.who='eliday';W.ph='cones';W.camFrom={...W.lastCam};W.blend=0;
  // he drives it from where it stands: round in the street, and into the cones from the line by the garage
  CONES.forEach(c=>c.hit=0);W.cn={lap:0,gate:0,hits:0,t0:null,started:0,said:0};W.busy=false;objective('Round the cones, twice \u00b7 through each pair, in order (the marks)')}
 if(id==='hooks'){W.busy=true;const [hs,hx]=GA.hooks;e.a=atan2(hx-e.x,hs-e.s);e.fixLook=1;e.look={pos:wp(hs,hx,1.7)};
  walkTo(t,[[hs-1.3,hx-1.6]],{s:hs,x:hx});walkTo(n,[[hs+1.4,hx-1.7]],{s:hs,x:hx});await until(()=>!t.go&&!n.go,7000);
  if(said('sun-hooks'))await talk([((D13.dialogue||{})['sun-hooks']||[]).slice(-1)[0]].filter(Boolean),{with:['ELI','NAOMI']});else await talk('sun-hooks',{with:['ELI','NAOMI','THEO']});
  e.fixLook=0;e.look=null;W.busy=false;beat('free')}
 if(id==='crew'){W.busy=true;e.aim=o;e.a=atan2(o.x-e.x,o.s-e.s);if(said('sun-crew'))await again('sun-crew',{with:['ELI','ODELL','PRU']});else await talk('sun-crew',{with:['ELI','ODELL','PRU']});W.busy=false;beat('free')}
 if(id==='free'){objective('Look round, or sit and wait for half past two \u00b7 the crates by the small door')}
 if(id==='sit'){W.busy=true;W.prompt='';objective('');const [s,x,a]=GA.seat;walkTo(e,[[s+cos(a)*.6,x+sin(a)*.6]],a);e.ghost=1;await until(()=>!e.go,5000);e.ghost=0;await new Promise(res=>sitDown(e,GA.seat,res));
  // the afternoon goes by in the windows: Naomi at the car on the lift, Theo at the bikes, the texts
  W.ph='wait';W.wt=0;W.camFrom={...W.lastCam};W.blend=0;walkTo(n,[[GA.lift[0]+2.2,GA.lift[1]+1.8]],{s:GA.lift[0],x:GA.lift[1]});walkTo(t,[[-56.6,-31.5]],PI*1.5);
  const tm=[12*60+40,14*60+22],T0=W.t,L=11;let texted=0;
  while(W.t-T0<L){const q=(W.t-T0)/L,m=round(mix(tm[0],tm[1],sm(0,1,q)));clockTo(m);
   if(!texted&&m>=13*60+10){texted=1;if(S&&!S.phone.delivered('sun-charlie-noon')){S.phone.enabled=true;S.phone.receiveScript('sun-charlie-noon')}}
   if(q>.5&&!W.bikesOut){W.bikesOut=1;walkTo(n,[[-74,-19.5]],PI/2)}await wait(120)}
  clockTo(14*60+24);await wait(2500);if(S)S.phone.enabled=false;
  await new Promise(res=>standUp(e,res));W.busy=false;toRace()}}
// the bench: what she can do by two
const UPG=[{id:'brakes',name:'BRAKES',sub:'Stops shorter'},{id:'tires',name:'TIRES',sub:'Holds a corner'},{id:'springs',name:'SPRINGS',sub:'Turns in quicker'}];
let chooseKey={};
function chooseStep(){const c=W.choose;if(!c||c.done)return;const a=action,edge=k=>{const v=!!a[k],was=chooseKey[k];chooseKey[k]=v;return v&&!was};
 if(edge('left'))c.sel=(c.sel+2)%3;if(edge('right'))c.sel=(c.sel+1)%3}
function choosePick(){const c=W.choose;if(!c||c.done)return;const i=c.pick.indexOf(c.sel);if(i>=0)c.pick.splice(i,1);else if(c.pick.length<2)c.pick.push(c.sel);if(c.pick.length===2){c.done=1}}

// ----- the cones -----
const GATES=[0,1,2,3,4,5].map(i=>[CONES[2*i],CONES[2*i+1]]);
function conesStep(h){
 const c=W.cn;if(!c)return;carStep(CAR,h,c.end?{brake:1}:action,yardOK);showCar(CAR);
 if(!c.started&&CAR.v>.5){c.started=1;c.t0=W.t}
 // knocked: a cone inside the car's outline goes over
 for(const k of CONES){if(k.hit)continue;const ds=k.s-CAR.s,dx=k.x-CAR.x,v=ds*cos(CAR.a)+dx*sin(CAR.a),u=-ds*sin(CAR.a)+dx*cos(CAR.a);
  if(abs(u)<1.05&&abs(v)<2.35&&abs(CAR.v)>.4){k.hit=1;k.t=W.t;const dir=heading(k.s)+CAR.a;k.dir=dir;k.ds=cos(CAR.a)*1.2;k.dx=sin(CAR.a)*1.2;c.hits++;
   if(c.hits<=3&&!W.talking)part('sun-cones',c.hits-1,c.hits,{with:['NAOMI']})}}
 // the gates in order; a lap at the line with most of them behind
 const g=GATES[c.gate%6];if(g){const ms=(g[0].s+g[1].s)/2,mx=(g[0].x+g[1].x)/2;if(hypot(CAR.s-ms,CAR.x-mx)<3.4)c.gate++}
 c.lap=floor(c.gate/6);if(c.lap>=2&&!c.end){c.end=W.t;endCones()}}
async function endCones(){const S=STORY&&STORY.S,e=W.eli,n=W.naomi;W.endingCones=1;await until(()=>abs(CAR.v)<.2&&!W.talking,8000);
 W.cn.done=1;CARS.red.who=null;e.hide=0;Object.assign(e,{s:CAR.s-.4*cos(CAR.a)+1.3*sin(CAR.a),x:CAR.x-1.3*cos(CAR.a),a:CAR.a+PI/2,go:null});W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;blocks();
 walkTo(n,[[CAR.s-2.2,CAR.x-2.6]],e);await until(()=>!n.go,8000);n.aim=e;e.aim=n;W.busy=true;
 await part('sun-cones',3,undefined,{with:['ELI','NAOMI']});if(S)S.flag('dlg.sun-cones',1);
 // she takes it in and up onto the lift herself
 // motion-cars: she drives it round as a car goes, not swung through 135 degrees at the door: a little way back on the left lock to point it
 // out of the yard, then past the end of the garage, a right-hand curve out in front of it, a left on a steady lock that lines it up with the
 // door, and straight in onto the lift (routes/shared/carpath.js; checked clear of the yard's things from where the cones leave it)
 objective('');n.hide=1;{const phi=clamp(.8-CAR.a,.3,1.2),arc=CARPATH.arc(CAR.s,CAR.x,CAR.a+PI,5.6,phi,1),e=arc[arc.length-1];
  await carPath(null,0,0,'na_naomi',[{pts:[[CAR.s,CAR.x],...arc],back:true,end:CAR.a+phi,top:1.3,brake:1,acc:.9,pause:.7},
   {pts:[e,[-82,-16],[-81.2,-8],[-78,-1],[-72,2.2],[-67,2],[-63.5,-1],[GA.door-.1,-5],[GA.door,GA.x[0]+5],[GA.door,GA.x[0]-1],[...GA.lift]],top:4.5,end:-PI/2,brake:2.2,lat:2.0,from:false}])}
 Object.assign(CAR,{a:-PI/2});CARS.red.who=null;Object.assign(n,{hide:0,s:GA.lift[0]-1.4,x:GA.lift[1]+1.2,a:PI*.5});blocks();W.liftGo=1;
 clockTo(12*60+40);W.busy=false;W.endingCones=0;beat('free')}

// ----- the cars, the bikes and the people where they belong for each step -----
function hideRivals(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0}}
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();bikesStand();
 if(id==='garage'){W.ph='drive';W.hideMe=1;bikeMine(1);Object.assign(CAR,{s:-1262,x:2.2,a:0,v:12,steer:0,roll:0});CARS.red.who='eliday';showCar(CAR);W.open=0;objective('Naomi\u2019s garage \u00b7 the Boatyards, along the shore road');return}
 if(id==='aquarius'){bikeMine(1);W.hideMe=1;W.liftGo=1;LIFT.up=1;DOOR.up=1;W.doorGo=1;Object.assign(CAR,{s:GA.lift[0],x:GA.lift[1],a:-PI/2});CARS.red.z=1.75;showCar(CAR);
  Object.assign(W.eli,{hide:0,s:-66.4,x:-21.8,a:PI/2});W.ph='walk';W.camA=PI/2;keepR(-66.4,-21.8);setTimeout(toRace,600);return}
 if(id==='aquarius-after'){W.liftGo=1;LIFT.up=1;DOOR.up=1;CARS.red.show=0;W.eli.hide=1;for(const k in BIKES)BIKES[k].show=0;W.hideMe=0;
  Object.assign(r,{s:A.stop-4,x:4.2,v:0});if(r.p)Object.assign(r.p,{s:A.stop-4,x:4.2,v:0,e:0});startDown(true)}}
// in from the corner: past the sheds, the cones on the left, to the front of the garage. Close to it the car parks itself
function driveStep(h){
 if(!W.parking){carStep(CAR,h,CAR.s<-1200?{...action,gas:action.gas||CAR.v<9?1:0}:action,streetOK);showCar(CAR);
  if(CAR.s>-104&&CAR.s<-60&&CAR.x<-2.5||CAR.s>-82&&CAR.s<-55){W.parking=1;carPath([[CAR.s,CAR.x],[GA.park[0]-6,GA.park[1]+1.5],GA.park],6,0,'eliday').then(parked)}   // motion-cars (wave 3): in by a metre wider of the two V-Rods behind the place (x +1.5, was +.5): from close in, the old line's side crossed them by up to 0.8 m
  // motion-cars: past the place: he stops, and backs into it (it used to loop round ahead and spin the last of the way on the spot)
  if(CAR.s>-62&&!W.parking){W.parking=1;const d=max(1.5,CAR.v*CAR.v/5+.8),e=[CAR.s+cos(CAR.a)*d,CAR.x+sin(CAR.a)*d];
   carPath(null,0,0,'eliday',[{pts:[[CAR.s,CAR.x],e],top:max(1,CAR.v),brake:2.5,pause:.8},{pts:[e,[GA.park[0],GA.park[1]]],back:true,end:0,top:1.6,brake:1,acc:.9,from:false}]).then(parked)}
  return}
 carPathStep(h)}
function parked(){if(W.ph!=='drive')return;const e=W.eli;CARS.red.who=null;Object.assign(e,{hide:0,s:CAR.s+.5,x:CAR.x-1.35});e.a=W.camA=atan2(W.odell.x-e.x,W.odell.s-e.s);W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;blocks();
 clockTo(12*60+1);beat('door')}
// from the garage to the line: the camera goes up over the yard, the three bikes are taken to the line meanwhile, and it comes down behind them
function toRace(){W.ph='torace';W.prompt='';W.act=null;W.camFrom={...W.lastCam};W.blend=0;W.tr=0;objective('');
 if(STORY){const S=STORY.S;if(S.mission.step().id==='garage')S.goal()}}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=false;W.hideMe=0;bikeMine(0);BIKES.naomi.show=0;BIKES.theo.show=0;RT.music=0;
 for(const k of ['eli','naomi','theo'])W[k].hide=1;W.camFrom={...W.lastCam};begin0(false);r.clock=0;finish=A.fin}
// the race is over and everybody has stopped in the lay-by at the top
async function summit(){
 const S=STORY&&STORY.S;W.ph='summit';W.sm=0;W.camFrom={...W.lastCam};W.blend=0;
 await wait(900);const won=STORY?STORY.S.flag('aquarius.won'):W.won;
 await talkRace(won?RADIO.won:RADIO.lost);
 // Theo rolls in from the bush
 const T=r.o[1];if(T&&T.s<A.stop-80){T.s=A.stop-90;T.v=13}
 await talkRace(RADIO.after,{cue(k){if(k==='theo-arrives')W.watchTheo=1}});W.watchTheo=0;
 // the afternoon at the top: the view, the spreadsheet; the light moves on to twenty past three
 W.lapse=1;const T0=W.t;while(W.t-T0<6){const m=round(mix(14*60+42,15*60+20,sm(0,1,(W.t-T0)/6)));clockTo(m);await wait(120)}W.lapse=0;
 startDown(false)}
function talkRace(list,opts={}){return talk(list.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts)}
// the ride down the far side to Ellery Cove. Theo and Naomi stay at the top with her spreadsheet, Theo's texts come, and then they catch him up
function startDown(direct){
 const S=STORY&&STORY.S;W.ph='down';finish=1e9;r.end=0;r.time=r.time||0;FEAT.recover=true;FEAT.splits=false;hideRivals();W.camFrom={...W.lastCam};W.blend=direct?1:0;
 ESC.naomi={s:-1e4,x:-1.4,v:0,on:0,rider:'naomi',paint:paintOf('#e8e6e0'),lean:0};ESC.theo={s:-1e4,x:1.4,v:0,on:0,rider:'theo',paint:paintOf('#c9ccd2'),lean:0};
 objective('Ellery Cove \u00b7 down the far side, to the harbour wall');if(S&&S.mission.step().id==='aquarius')S.goal();RT.music=0}
const ESC={};
function downStep(h){
 const S=STORY&&STORY.S,q=clamp((r.s-A.stop)/(A.park-A.stop)),m=round(15*60+20+q*5);   // qa-weekend: 3:20 at the top to 3:25 at the harbor wall (rivalry-terms is 15:25 now; it was 37 min to 3:57, and Sign13 then put the Cove on Monday)
 if(S&&m>(W.lastM||0)){W.lastM=m;clockTo(m)}
 if(S&&q>=20/37&&!W.tx1){W.tx1=1;S.phone.enabled=true;S.phone.receiveScript('sun-theo-months')}
 if(S&&q>=35/37&&!W.tx2){W.tx2=1;if(!S.phone.delivered('sun-tripp-harbor')){S.phone.enabled=true;S.phone.receiveScript('sun-tripp-harbor')}}
 // the two catch him up after the texts: a long way back, faster than he is, until they are thirty metres behind; then his pace
 if(q>=23/37)for(const [k,lag,dx] of [['theo',26,1.5],['naomi',40,-1.3]]){const E=ESC[k];if(!E.on){E.on=1;E.s=r.s-420-lag;E.v=r.v+8}
  const gap=r.s-E.s,want=gap>lag+12?r.v+9:gap<lag-6?max(0,r.v-4):r.v+(gap-lag)*.35;E.v=ease(E.v,clamp(want,0,40),1.2,h);E.s+=E.v*h;E.x=ease(E.x,dx,.6,h);
  const c=(heading(E.s+10)-heading(E.s-6))/16;E.lean=ease(E.lean,clamp(atan(E.v*E.v*c/9.8)*1.1,-.8,.8),4,h)}
 if(r.s>A.park-120&&!W.parkIn){W.parkIn=1;coveIn()}}
function escorts(){const out=[];for(const k in ESC){const E=ESC[k];if(!E.on||E.s<roadStart+5)continue;const M=surface(E.s,E.x,E.a??(E.back?PI:0)),e=sub([M[12],M[13],M[14]],eye),d=hypot(...e);if(d>260||dot(e,fwd)<-4)continue;
 out.push({m:CARMESH['996'],k:'bike',s:E.s,M,d,vis:1,paint:E.paint,brake:E.stop?1:.1,steer:0,lean:E.lean,rider:E.rider,P:barsOf(BIKE.rival(W.t,E.odo??E.s,E.v,E.lean,E.stop?1:0),E.bars)})}
const barsOf=(P,b)=>{if(b)P[23]=mm(P[23],rz(-b));return P};   // motion-cars: the front wheel steered
 return out}
// into the Cove: the bike along the parking strip on the harbour side to behind the Porsche, where Odell is waiting by it in his socks
const PORS={s:7586,x:-6.6,a:PI};   // where Odell left it: ../rivalry/story.js PORSCHE (its s -14, x 6.6) in these metres
async function coveIn(){
 const S=STORY&&STORY.S;W.ph='cove';W.ci={M:CARPATH.manoeuvre([{pts:[[r.s,r.x],[r.s+40,mix(r.x,-3.5,.5)],[PORS.s-24,-5.6],[PORS.s-9.6,-6.5]],top:9,end:0,brake:2.2}],{s:r.s,x:r.x,a:r.p?r.p.e||0:r.yaw||0,v:r.v,odo:r.s},{wb:1.43})};   // motion-cars: routes/shared/carpath.jsobjective('');
 Object.assign(CARS.red,{show:1,s:PORS.s,x:PORS.x,a:PORS.a,z:0,who:null,lot:0,roll:0,steer:0,brake:0});W.odell.hide=0;Object.assign(W.odell,{s:PORS.s+1.2,x:PORS.x+1.6,a:PI,go:null,aim:null});
 await until(()=>W.ci.done,40000);W.hideMe=1;BIKES.mine={s:r.s,x:r.x,a:0,paint:RT.paint,show:1,z:0};
 const e=W.eli;Object.assign(e,{hide:0,s:r.s+.2,x:r.x+.9,a:PI*.85,ghost:1});W.camFrom={...W.lastCam};W.blend=0;W.shot='cove';
 walkTo(e,[[PORS.s-1.6,-5.0],[PORS.s+.4,-5.15]],PI*.5);W.odell.aim=e;W.odell.look=e;await until(()=>!e.go,12000);e.look=W.odell;
 // the keys, from his hand to Eli's; he gets on the borrowed bike, and the three ride away up the hill
 await wait(500);KEY.on=1;KEY.t=W.t;KEY.a=W.odell;KEY.b=e;await wait(2200);KEY.on=0;walkTo(W.odell,[[r.s-.8,-5.4],[r.s,r.x+.7]],0);W.odell.ghost=1;await until(()=>!W.odell.go,10000);W.odell.hide=1;BIKES.mine.rider='odell';
 for(const k in ESC){const E=ESC[k];E.stop=0}await wait(800);
 W.leaving=1;await wait(4200);
 if(S){clockTo(15*60+25);S.phone.enabled=false;W.shot='join';await wait(1800);S.goal()}}
function coveStep(h){
 const q=W.ci;if(q&&!q.done){const M=CARPATH.step(q.M,h),s=M.s,x=M.x,a=M.a;Object.assign(r,{s,x,v:M.v,yaw:a,vel:0});if(r.p)Object.assign(r.p,{s,x,v:M.v,e:a,lean:ease(r.p.lean||0,0,3,h)});if(M.done){q.done=1;r.v=0;if(r.p)r.p.v=0}}
 // the two pull in behind and stop; when Odell is on, all three go back up the road
 for(const [k,stopS,dx] of [['theo',PORS.s-18,-5.2],['naomi',PORS.s-25,-5.0]]){const E=ESC[k];if(!E.on)continue;
  if(!W.leaving){const left=stopS-E.s;E.v=left<.3?0:min(E.v,sqrt(4*max(0,left))+.5);E.s+=E.v*h;E.x=ease(E.x,dx,.8,h);E.lean=ease(E.lean,0,3,h);E.stop=E.v<.2?1:0}
  else turnBack(E,h,k==='naomi'?0:.6,2.2)}
 if(W.leaving&&BIKES.mine&&BIKES.mine.rider){const B=BIKES.mine;B.ride=1;turnBack(B,h,1.6,2.0)}}
// motion-cars: going back up the road, each rider turns round as a motorcycle does, never flipped on the spot: away from the kerb on a U of
// (half the road) a few metres across, leaning into it at walking pace, then up the far side. Naomi (the last in) first, then Theo, then Odell on
// the borrowed bike, so nobody meets anybody. The bars turn with it and the wheels roll the way it goes (routes/shared/carpath.js)
function turnBack(E,h,delay,xTo){E.wt=(E.wt||0)+h;if(E.wt<delay){E.stop=1;return}
 if(!E.M){const R=max(2.6,(xTo-E.x)/2),a0=E.a??0;E.M=CARPATH.manoeuvre([{pts:[[E.s,E.x],...CARPATH.arc(E.s,E.x,a0,R,PI-a0,1),[E.s-240,xTo]],top:13,lat:2.2,acc:3,brake:3}],{s:E.s,x:E.x,a:a0,v:0,odo:E.s},{wb:1.43,maxSteer:2.2})}
 const M=CARPATH.step(E.M,h);Object.assign(E,{s:M.s,x:M.x,a:M.a,v:M.v,odo:M.odo,bars:M.steer*.23,stop:M.v<.2?1:0,lean:ease(E.lean||0,clamp(atan(M.lat/9.8),-.45,.45),6,h)})}

// ----- the race: Naomi rides to her number; Theo goes into a bush at .44 -----
function drive(r,h){
 const [N,T]=r.o;if(!N)return;const gap=N.s-r.s,d=N.d;
 // she rides her own line a little above the kit's pace, quicker when he sits right behind her and again once he is past; tuned with pilot.js (README)
 let p=1.02;if(gap>0&&gap<14)p=1.03;if(gap<-8)p=mix(1.03,1.06,sm(8,60,-gap));
 // ahead of him she does not wait for him much (the kit holds a leader back by up to 8 m/s; she gives back a quarter of that)
 if(gap>0)p+=.25*min(8,gap*.195)/51;
 // on the open straights at the top she uses all of the bike
 const c=abs(heading(N.s+50)-heading(N.s))/50;p+=.16*(1-sm(.0015,.005,c));
 d.pace=p;d.lane=ease(d.lane,.6,1,h);d.amp=.25;d.near=6;
 if(T){const td=T.d;if(r.s>.44*finish&&!r.bush){r.bush=1}td.pace=r.bush?.78:p*.985;if(r.bush&&!r.bushX){r.bushX=1;if(typeof AIK==='object'&&AIK.on()&&T.ai){aiCrash(T);td.push=.9}else T.v*=.3}}}   // racing: in a race he goes down, by the riders' own rule
const AT=(RADIO.at||[]).map(a=>[a.share*A.fin,a.lines]);
function radio(r){
 const N=r.o[0];if(!N)return;const gap=N.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):'';r.was=ahead;
 if(ev)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;speak(r,l);return}
 const pe=r.pend;r.pend=null;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<A.fin-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,fleet0,rdraw0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;fleet0=fleet;rdraw0=RIDER.draw;
 // parked machines have nobody on them
 RIDER.draw=(M,P,air,o)=>o&&o.who==='none'?null:rdraw0(M,P,air,o);
 // on foot and in the 911 the kit's motorcycle is somewhere else: not drawn
 fleet=(...a)=>{fleet0(...a);if(W.hideMe){const i=fleetList.findIndex(e=>e.me);if(i>=0)fleetList.splice(i,1)}};
 raceStep=(r,h,a)=>{
  W.t+=h;const S=STORY&&STORY.S;piecesPlace(W.t);doorsLift(h);
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end){drive(r,h);if(r.clock>.3)radio(r)}step0(r,h,a);
   if(r.end&&!W.ended){W.ended=1;W.won=r.won;W.gap=r.s-r.o[0].s;if(STORY){S.flag('aquarius.won',r.won?1:0);S.flag('aquarius.time',+r.finishTime.toFixed(2))}}
   // the kit fades and leaves for the next page a few seconds after the line (main.js PARK): the story holds its clock short of that
   if(r.end&&STORY){r.end=min(r.end,4);W.endT=(W.endT||0)+h;if((r.still>.4&&r.o[0].still>.2||W.endT>9)&&!W.sumT){W.sumT=1;summit()}}
   return}
  if(W.ph==='summit'){r.end=min(max(r.end,3),4);step0(r,h,{});r.end=min(r.end,4);return}
  if(W.ph==='down'){r.end=0;step0(r,h,a);downStep(h);return}
  if(W.ph==='cove'){r.end=0;coveStep(h);peopleStep(h);return}
  r.end=0;
  if(W.ph==='drive'){hideRivals();driveStep(h);peopleStep(h);return}
  if(W.ph==='cones'){hideRivals();if(W.cp)carPathStep(h);else conesStep(h);peopleStep(h);return}
  if(W.ph==='torace'){W.tr+=h;peopleStep(h);if(W.tr>2.0&&!W.gridded){W.gridded=1;W.eli.hide=1;W.naomi.hide=1;W.theo.hide=1;bikeMine(0);BIKES.naomi.show=0;BIKES.theo.show=0}if(W.tr>3.6&&!W.raceOn){W.raceOn=1;startRace()}return}
  // on foot (and sat on the crate)
  hideRivals();
  if(W.cp)carPathStep(h);
  if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
  chooseStep();walk(h);peopleStep(h);offer();const e=W.eli;if(!W.cp)keepR(e.s,e.x)};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='walk'||ph==='wait')v=W.cp?carWatchCam():walkCam();
  else if(ph==='drive'||ph==='cones')v=W.cp&&ph==='cones'&&W.beat!=='cones-in'?carWatchCam():carCam();
  else if(ph==='torace')v=toRaceCam();
  else if(ph==='summit')v=summitCam(args);
  else if(ph==='cove')v=coveCam(args);
  else if(ph==='race'&&clock<RT.fly+3.4&&W.camFrom)v=arcMix({...W.camFrom,turn:1},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(clock-RT.fly)/3.4));
  else if((ph==='race'||ph==='down')&&r.viewAt!==undefined&&r.clock>r.viewAt&&r.clock<r.viewAt+2.4){const q=(r.clock-r.viewAt)/2.4,k=sm(0,.25,q)*(1-sm(.75,1,q)),L=sub(args[1],args[0]),y=1.25*k,c=cos(y),s=sin(y);v={pos:args[0],look:add(args[0],[L[0]*c+L[1]*s,-L[0]*s+L[1]*c,L[2]+.04*k*hypot(L[0],L[1])]),f:args[2]}}
  if(ph==='down'&&W.blend<1&&W.camFrom){W.blend=min(1,W.blend+1/60/2.5);v=arcMix(W.camFrom,{pos:args[0],look:args[1],f:args[2]},sm(0,1,W.blend))}
  // transitions: the drive in opens on the school page's last picture (opening/sunday.js, the drive out by the Lodge Gate): high behind the car and to its right,
  // looking down the road at it; then down to the car camera in 3.2 s, from the moment the picture is shown (held while the page is still being handed over)
  if(v&&ph==='drive'&&W.open!==undefined&&W.open<1){const J=STORY&&STORY.S.join;if(!(J&&J.arriving&&!J.released))W.open=min(1,W.open+1/60/3.2);v=arcMix(openCam(),v,sm(0,1,W.open))}
  if(v){if(W.blend<1&&W.camFrom&&(ph==='walk'||ph==='wait'||ph==='drive'||ph==='cones'||ph==='summit'||ph==='cove')){W.blend=min(1,W.blend+1/60/(ph==='drive'?3.2:2.2));v=arcMix(W.camFrom,v,sm(0,1,W.blend))}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{const f=sm(19.55,20.86,t);const b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
  const q=t-RT.fly;let at_=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at_&&q<at_+n)line(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 // no clock on the screen: Naomi's watch is the only one
 raceUI=(S,t)=>{if(W.ph==='down'){downHUD(S);return}const t0=txt;let skip=0;txt=(s,...a)=>{if(s==='TIME'){skip=1;return}if(skip){skip=0;return}return t0(s,...a)};try{ui0(S,t)}finally{txt=t0}captions(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  // past the line the kit's result card never shows: the story's own picture takes over at once, and the talk at the top gives the time
  if(!STORY||mode!=='play'||W.ph==='race'&&!r.end||W.ph==='down')return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race'||W.ph==='down'||W.ph==='summit'||W.ph==='cove'&&W.ci&&!W.ci.done;if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.choose){choosePick();return}if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
// the door rolls up when Odell lifts it, the lift goes up with the car
function doorsLift(h){if(W.doorGo&&DOOR.up<1){DOOR.up=min(1,DOOR.up+h/4.2);if(DOOR.up>.75&&!W.doorB){W.doorB=1;blocks()}}if(W.liftGo&&LIFT.up<1){LIFT.up=min(1,LIFT.up+h/7);CARS.red.z=LIFT.up*1.75}
 if(TAPE.on){PIECES.tape.on=1;PIECES.tape.M=mm(carM(),tr(tapeAt()))}else PIECES.tape.on=0;
 // the key from Odell's hand to Eli's; Naomi's pad in her hand while she talks to him
 PIECES.key.on=KEY.on;if(KEY.on){const q=sm(.3,1.3,W.t-KEY.t),A_=hand(KEY.a,.32),B=hand(KEY.b,.22),p=lerp(A_,B,q);p[2]+=.08*sin(q*PI);PIECES.key.M=mm(tr(p),rz(-(heading(KEY.b.s)+KEY.b.a)))}
 PIECES.pad.on=PAD.on;if(PAD.on){const n=W.naomi,w=PAD.write?1:0;PIECES.pad.M=mm(mm(tr(hand(n,.26,w?.98:.9)),rz(-(heading(n.s)+n.a))),rx(-(w?.5:1.2)))}}
// a point at hand height in front of someone, out from them by o
function hand(p,o,z=.98){const P=posOf(p),h=heading(p.s)+p.a;return [P[0]+sin(h)*o+cos(h)*.1,P[1]+cos(h)*o-sin(h)*.1,P[2]+z]}
// the car's own frame (x across, y along, z up) and a point in it; which side of it Eli stands
function carM(){const M=surface(CAR.s,CAR.x,CAR.a);return mm(tr([M[12],M[13],YZ+(CARS.red.z||0)]),rz(-(heading(CAR.s)+CAR.a)))}
function carP(l){const m=mm(carM(),tr(l));return [m[12],m[13],m[14]]}
function eliSide(){const E=posOf(W.eli),d=l=>{const p=carP(l);return hypot(p[0]-E[0],p[1]-E[1])};return d([1.4,0,1])<d([-1.4,0,1])?1:-1}
// the cassette: out of the slot in the middle of the dash, then Naomi holds it up at the open window on his side
function tapeAt(){const t=W.t-TAPE.t,q=min(1,t/.5),r=sm(.6,1.9,t),sd=eliSide();return [mix(.30,sd*.80,r),mix(.48-.06*q,.30,r),mix(.74,1.04,r)]}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p===W.eli){eliStep(p,h);continue}stepPerson(p,h,W.t)}}
function eliStep(p,h){const I=RIDER.who[p.model].I;if(p.go){stepPerson(p,h,W.t);return}if(p.aim&&W.talking&&!p.sitting){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}else npcCoast(p,h);clips(p,h,I);faceStep(p,h,W.t)}   // motion-npc: an eased, stepped turn (../shared/npcwalk.js)

// ----- the cameras -----
function open(s,x){if(!inRect(s,x,[-162,22],[6,-45]))return false;for(const [s0,s1,x0,x1] of BLOCK)if((s1-s0)*(x0-x1)>.5&&s>s0-.35&&s<s1+.35&&x<x0+.35&&x>x1-.35)return false;return true}
function clearLine(a,b){for(let k=1;k<12;k++){const q=k/12,s=mix(a[0],b[0],q),x=mix(a[1],b[1],q);for(const [s0,s1,x0,x1] of BLOCK)if((s1-s0)*(x0-x1)>.4&&!((s1-s0)<1.3&&(x0-x1)<1.3)&&s>s0&&s<s1&&x<x0&&x>x1)return false}return true}
const cw=(s,x,z)=>wp(s,x,z);
function walkCam(){
 const e=W.eli,run=W.run&&e.v>2,talking=W.talking&&W.speaker,low=e.sitting?.42:0;
 if(W.shot==='tape'){   // in at the open window on his side, on the dash; when the cassette is out, close on it in her hand at the window
  const sd=eliSide(),out=TAPE.on?sm(.6,1.9,W.t-TAPE.t):0,T=TAPE.on?tapeAt():[.3,.48,.74];
  const a={pos:carP([sd*1.3,.1,1.25]),look:carP([sd*.12,.5,.82])},b={pos:carP([T[0]+sd*.40,T[1]-.24,T[2]+.32]),look:carP(T)};
  return {pos:lerp(a.pos,b.pos,out),look:lerp(a.look,b.look,out),f:34}}
 if(W.ph==='wait'){const [s,x]=GA.seat;return {pos:cw(s+.6,x-5.6,2.3),look:cw(GA.lift[0],GA.lift[1]+.6,1.9),f:46}}
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 if(talking){const p=W.speaker===e?(e.look&&e.look.s!==undefined?e.look:W.talkWith&&W.talkWith.find(q=>q!==e&&!q.hide)):W.speaker;
  if(p&&p.s!==undefined&&p!==e&&!p.hide){const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=4.0,z=1.72,sg=wrap(W.camA-dir)>0?1:-1;let ang=dir+PI+.85*sg;
   for(const k of [dir+PI/2*sg+.45*sg,dir-PI/2*sg-.45*sg,dir+PI/2*sg,dir-PI/2*sg,dir+PI+.85*sg,dir+PI-.85*sg]){const cs=m[0]-cos(k)*R,cx=m[1]-sin(k)*R;if(open(cs,cx)&&clearLine([cs,cx],m)){ang=k;break}}
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const cs=m[0]-cos(W.tA)*R,cx=m[1]-sin(W.tA)*R;return {pos:cw(cs,cx,z),look:cw(m[0],m[1],1.38),f:40}}
  if(e.look&&e.look.pos){const L=e.look.pos,a=W.camA,cs=e.s-cos(a+.7)*3.0,cx=e.x-sin(a+.7)*3.0;return {pos:cw(cs,cx,1.75),look:[mix(posOf(e)[0],L[0],.6),mix(posOf(e)[1],L[1],.6),YZ+1.2],f:42}}}
 W.tA=undefined;
 const A_=W.camA,d=[cos(A_),sin(A_)];let D=(run?4.6:3.9)-(e.sitting?.6:0);
 for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx)&&clearLine([cs,cx],[e.s,e.x]))break}D=camEase(e,d,D,open,{v:e.v,eye:(s,x)=>open(s,x)&&clearLine([s,x],[e.s,e.x])});   // motion-eli: eased in, not snapped (walker.js camEase)
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;return {pos:cw(cs,cx,1.85-low),look:cw(e.x===e.x?e.s+d[0]*2.2:0,e.x+d[1]*2.2,1.15-low*.8),f:44}}
// behind the 911, low; it turns after the car's heading
function carCam(){const c=CAR,H=heading(c.s)+c.a,P=at(c.s,c.x,0);W.cH=W.cH===undefined?H:W.cH+wrap(H-W.cH)*min(1,.06+abs(c.v)*.004);const f=[sin(W.cH),cos(W.cH)],D=W.ph==='cones'?8.2:7.0;
 return {pos:[P[0]-f[0]*D,P[1]-f[1]*D,P[2]+(W.ph==='cones'?3.2:2.25)],look:[P[0]+f[0]*4,P[1]+f[1]*4,P[2]+.8],f:W.ph==='cones'?48:46}}
// transitions: the school page's last picture as this road would take it: 28.4 m behind the car, 5.6 m to its right, 8.6 m up, looking down the road just
// short of it, 44.7 degrees (opening/sunday.js stepDrive: eye1, at1 and fov .78 rad, with the car at the Lodge Gate 7.2 s into its drive)
function openCam(){const c=CAR,H=heading(c.s)+c.a,P=at(c.s,c.x,0),f=[sin(H),cos(H)],rt=[cos(H),-sin(H)];
 return {pos:[P[0]-f[0]*28.4+rt[0]*5.6,P[1]-f[1]*28.4+rt[1]*5.6,P[2]+8.6],look:[P[0]-f[0]*5.9-rt[0]*.4,P[1]-f[1]*5.9-rt[1]*.4,P[2]+1.4],f:44.7}}
// somebody else moving the car: watched from where Eli stands
function carWatchCam(){const e=W.eli.hide?null:W.eli,P=at(CAR.s,CAR.x,.9+(CARS.red.z||0));if(!e)return {pos:cw(GA.door+5,GA.x[0]+6,2.6),look:P,f:44};const o=posOf(e),d=sub(P,o),l=hypot(d[0],d[1])||1;return {pos:[o[0]-d[0]/l*2.6+d[1]/l*.8,o[1]-d[1]/l*2.6-d[0]/l*.8,o[2]+1.9],look:P,f:44}}
// up over the yard and down again behind the three bikes on the line
function toRaceCam(){const q=W.tr/3.6,up={pos:cw(-30,4,26),look:cw(60,0,0),f:46},a=W.camFrom||up,v=arcMix(a,{...up,turn:1},sm(0,1,q));
 const out=cw(GA.door,GA.x[0]+3,max(2.4,a.pos[2]-YZ));v.pos=lerp(lerp(a.pos,out,sm(0,.4,q)),up.pos,sm(.3,1,q));return v}
// at the top: from the lay-by's far end, the three of them and the bay beyond; Theo coming up the road when he comes
function summitCam(args){const me=at(r.s,r.x,1.0);let b={pos:at(A.stop+16,9.5,2.1),look:me,f:40};
 if(W.watchTheo){const T=r.o[1];if(T)b={pos:at(A.stop+10,8.5,2.0),look:at(T.s,T.x,1),f:42}}
 // weekend-fixes: the lapse camera stood at x 11, inside the roadside bushes, for all six seconds and as the ride down began; now over the road's far side, a little higher
 if(W.lapse){const B=BAYO;b={pos:at(A.stop+14,1.5,3.4),look:[mix(me[0],B[0],.06),mix(me[1],B[1],.06),me[2]-6],f:38}}
 if(!W.smFrom)W.smFrom={pos:args[0],look:args[1],f:args[2]};W.sm+=1/60;W.smC=W.smC?{pos:lerp(W.smC.pos,b.pos,.02),look:lerp(W.smC.look,b.look,.04),f:mix(W.smC.f,b.f,.03)}:b;return arcMix(W.smFrom,W.smC,sm(0,1,W.sm/3))}
// at the Cove: behind the bike to the harbour wall, then where the next page's first picture is (../rivalry/story.js: 'arrive')
function coveCam(args){
 if(W.shot==='join'||W.shot==='cove'){const t={pos:at(7578.5,-3.0,1.55),look:at(7586.5,-5.0,1.15),f:42},v=W.shot==='cove'?{pos:at(r.s-7,-1.6,2.0),look:posOf(W.eli),f:42}:t;W.cc=W.cc?{pos:lerp(W.cc.pos,v.pos,.025),look:lerp(W.cc.look,v.look,.04),f:mix(W.cc.f,v.f,.04)}:v;return W.cc}
 W.cc=null;return {pos:args[0],look:args[1],f:args[2]}}
const arcMix=(a,b,q)=>{const A_=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A_[2],l(A_)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A_);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A_)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture off the road -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'||W.ph==='drive'||W.ph==='cones');
 const bars=W.talking||W.ph==='race'&&r.end||W.ph==='torace'||W.ph==='summit'||W.ph==='wait'||W.shot==='join'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='drive'&&!W.parking){ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,(CAR.s<-300?(-300-CAR.s)+238:-62-CAR.s));txt('NAOMI\u2019S GARAGE',1230,52,'italic bold 20px Arial',pearl,'right',1);txt(left<30?'HERE':round(left/10)*10+' m',1232,84,'italic bold 22px Arial',gold,'right');txt(round(abs(CAR.v)*2.23694)+' MPH',1232,110,'bold 14px Arial',pearl,'right',2);ctx.restore()}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&W.beat==='door'&&W.t<40&&!W.talking){ctx.save();ctx.globalAlpha=.9;ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(W.ph==='cones'&&W.cn&&!W.cn.end){ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;txt('CONES',1230,52,'italic bold 20px Arial',pearl,'right',1);txt('LAP '+min(2,W.cn.lap+1)+' / 2',1232,84,'italic bold 22px Arial',gold,'right');ctx.restore();
  const g=GATES[W.cn.gate%6];if(g){for(const k of g){const p=project(wp(k.s,k.x,.9));if(p)txt('\u25BC',p[0],p[1],'bold 16px Arial',gold,'center')}}}
 if(W.choose){const c=W.choose;ctx.save();fill(0,0,1280,720,'#02040899');txt('WHAT SHE CAN DO BY TWO',640,226,'bold 15px Arial',gold,'center',3);txt('Pick two',640,258,'italic 20px Georgia',pearl,'center');
  UPG.forEach((u,i)=>{const x=310+i*330,on=c.pick.includes(i),sel=c.sel===i;fill(x-130,300,260,170,on?'#3a1712e8':'#0a0e16e0');ctx.strokeStyle=sel?'#f3c969':'#ffffff40';ctx.lineWidth=sel?3:1;ctx.strokeRect(x-130,300,260,170);
   txt(u.name,x,366,'italic bold 32px Arial',on?'#ffb3a3':pearl,'center',2);txt(u.sub,x,404,'16px Arial','#e9dfd3','center');txt(on?'\u2713  CHOSEN':'',x,446,'bold 13px Arial',gold,'center',2)});
  txt('A / D   CHOOSE        E   TAKE IT  /  PUT IT BACK',640,530,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 if(W.ph==='summit')captions(r)}
// the ride down: where it goes and how far, as the drive in had it
function downHUD(S){ctx.save();fill(0,0,1280,138,grad(0,0,0,138,DAY&&DAY.top||'#071a3c78','#03050a00'));ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,A.park-S.s);txt('ELLERY COVE',1230,52,'italic bold 20px Arial',pearl,'right',1);txt(left<30?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',1232,84,'italic bold 22px Arial',gold,'right');txt(round(S.v*2.23694)+' MPH',1232,110,'bold 14px Arial',pearl,'right',2);ctx.restore()}
// a world point on the screen, or null behind the camera
function project(p){const e=sub(p,eye),z=dot(e,fwd);if(z<.5)return null;return [640+dot(e,right)/z*focus*360,360-dot(e,topV)/z*focus*360]}
