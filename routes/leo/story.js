// ---------- LEO: the square in front of City Hall on foot, the speech and the scarf, the race, and the kerb outside Altair. One page, one picture ----------
// The words are in ../../writing/saturday (sat-aria, sat-speech, road: leo, sat-wheres-vera). Steps of Saturday: leo-plaza (on foot), leo (the race),
// leo-after (on foot outside Altair). Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card.
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.leo)||{at:[],near:[],pass:[],back:[],won:[],lost:[]};
const TINT={LEONARDO:'#e2b23c',ARIA:'#e0605a',GRANT:'#8c7a4e',CORALIE:'#5fb7b0',ALEXANDER:'#d9a441',GEMMA:'#7d9cf0',SCARLETT:'#c8394c',CHARLIE:'#ffd08a',ELI:'#ffb3a3',BIANCA:'#d8c7a6'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width;
 fill(640-w/2-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// lines on channel 13, one after another from the race clock on; a cue line is a pause and may act
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue)S.cues=(S.cues||[]).concat([[t,l.cue]]);t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- the steps this page plays: until they are in ../../systems/saturday.js (WIRING.md), the page puts them there itself, after Scorpio's -----
const LEO_PAGE='../routes/leo/The-13th-Sign-Leo.html';
const LEO_STEPS=[
 {id:'leo-plaza',scene:LEO_PAGE,mode:'onfoot',title:'Leo',time:'23:45',loc:'city',place:'City Hall plaza',
  objective:S=>S.flag('dlg.sat-aria')?'':'Aria \u00b7 sitting on her red car, at the front'},
 {id:'leo',scene:LEO_PAGE,mode:'race',time:'23:50',loc:'city',place:'Over the bridge and back to Altair',objective:'Keep up \u00b7 over the bridge, round the island, back to Altair'},
 {id:'leo-after',scene:LEO_PAGE,mode:'onfoot',time:'23:58',loc:'city',place:'Outside Altair',objective:S=>S.flag('dlg.sat-wheres-vera')?'':'Aria and Coralie \u00b7 by Altair\u2019s doors'}];
{const D=window.Sign13Data;const M=D&&D.missions&&D.missions.saturday;
 if(M&&!M.some(s=>s.id==='leo-plaza')){let i=-1;M.forEach((s,k)=>{if(/^scorpio/.test(s.id)||s.id==='libra-leaving')i=k});M.splice(i+1,0,...LEO_STEPS.map(s=>({...s})))}}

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
// what is happening: walk (the square), speech, getin, scarf, race, home (to the kerb), after (on foot outside Altair), done
const W={ph:STORY?'none':'race',t:0,talking:false,busy:false,said:{},prompt:'',act:null,beat:'',camA:0,blend:1,got:0,goal:''};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): every scripted beat on the square (W.busy: the texts and the keys, Aria,
// the speech, into the cars, the scarf), and after the line the parking at the kerb, getting out, Leo's talk, Aria and Coralie going in. Walking
// about is the player's. There is no fly-by here (the scarf starts it)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return undefined;
 if(p==='home')return true;
 if(p==='walk'||p==='after')return !!W.busy||W.beat==='alone';
 return false};
const byName=n=>({ELI:W.eli,ARIA:W.aria,LEONARDO:W.leo,BIANCA:W.bianca,GEMMA:W.gemma,CORALIE:W.coralie,GRANT:W.grant,ALEXANDER:W.alexander,SCARLETT:W.scarlett})[n];
const NONE={I:{neck:[0,0,0]}};let ELIWHEEL=null;
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=async(f,ms=15000)=>{for(let t=0;t<ms&&!f();t+=60)await wait(60)};
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks; the camera finds the speaker (speechCam) or the two who matter (walkCam)
function talk(src,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);
 return S.dialogue.play(src,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p)q.look=p;p.look=last&&last!==p?last:W.eli;W.speaker=p;W.shotT=0}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null})}
const lines=a=>a.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400});
const near=(p,s,x,r)=>hypot(p.s-s,p.x-x)<r;

// ----- who stands where on the square (Leo's metres: s along the street, x to the right, towards the square) -----
// Leo on the steps of the column with the star, Aria on her car's door, the others by their cars and bikes, Bianca by the Porsche she brought
const SPOT={eli:[-4.2,-1.7,0],bianca:[-3.6,-.2,PI*.8],aria:[8.1,-3.55,-PI/2],grant:[8.0,3.85,-1.2],coralie:[3.6,-4.7,PI*.8],alexander:[3.4,1.6,PI],gemma:[-2.6,-6.3,.5],scarlett:[-2.6,6.0,-.6],
 leo:[sOut(8468),31.6,-PI/2]};
const WALKER={eli:'l_eli',aria:'l_aria',leo:'l_leonardo',bianca:'l_bianca',gemma:'l_gemma',coralie:'l_coralie',grant:'l_grant',alexander:'l_alexander',scarlett:'l_scarlett'};
// who sits at each wheel once they are in (the kit's drivers, world.js), and on each motorcycle (its rider, by name)
const DRIVER={leo:'man1',aria:'aria',grant:'man2',coralie:'woman',alexander:'man1',gemma:'gemma',scarlett:'scarlett'};
function cast(){
 if(W.eli)return;
 for(const k in WALKER){const [s,x,a]=SPOT[k];W[k]=person(WALKER[k],s,x,a,{key:k,player:k==='eli'})}
 W.leo.z0=.62;W.aria.want='sit';W.aria.w={sit:1};W.aria.lift=.47;W.aria.z0=0;W.aria.x=-3.3;W.aria.plant={to:1,w:1}
 // motion-hood: perched on the top of the door, her own 'hood' clip (routes/leo/cast.py ARIADOOR: hips on the door's top at its real height, hands flat
 // on it, the legs over its outside, the left knee crossed over the right, breathing and a shift of weight); was the chair pose lifted 0.47: thighs straight out, feet in the air
 if(RIDER.who.l_aria&&RIDER.who.l_aria.I.clips.hood){Object.assign(W.aria,{want:'hood',w:{hood:1},lift:0,plant:null,perch:1})}}   // motion-acting: hands on the car's door she sits on (people/acting.js)

// ----- the walk: keys move Eli about the camera's view; Shift runs -----
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.eli,a=action;W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy})}
function offer(){
 const e=W.eli;W.prompt='';W.act=null;if(W.talking||W.busy||e.hide)return;
 const say=(t,fn)=>{W.prompt=t;W.act=fn};
 if(W.beat==='aria'&&near(e,W.aria.s,W.aria.x,2.6))say('Talk to Aria',()=>beat('aria-talk'));
 else if(W.beat==='kerb'&&near(e,ALT.meet[0],ALT.meet[1],3.2))say('Talk to Aria',()=>{W.beat='vera';beatAfter('vera')})}
// ----- in and out of the cars, and on and off the motorcycles (carOf, rideStep, mountStep and the doors in doors.js; as on the Solarium's lot, ../cancer) -----
// in: round whatever stands in the way to the driver's door (the left of a motorcycle), it opens, they turn their back to the seat and sit down into it,
// swing round, and it shuts; on a motorcycle, a leg over and onto the seat. seat(): the driver the kit draws takes their place. A later trip (p.trip) calls it off
async function getIn(p,k,seat,run=false){
 const me=p.trip=(p.trip||0)+1,gone=()=>p.trip!==me;let c=carOf(k);const S=INOUT[c.kind],st=carPt(c,...S.stand),face=c.ah;
 Object.assign(p,{auto:1,ghost:1,aim:null,look:null,hide:0,talk:0});
 // motion-entry: a car's swing door: wait behind its sweep facing the handle (doorWait, doorHandle in doors.js), it opens, then the step into the gap
 // (was: stood in its sweep as it opened through them, and sat in 0.38 s after it started, the door half open)
 const wt=doorWait(c),hd=doorHandle(c),hf=c.bike||DOORCUT[c.kind]&&DOORCUT[c.kind].up?face:atan2(hd[1]-wt[1],hd[0]-wt[0]);
 walkTo(p,route(p,wt),hf,run);await until(()=>!p.go||gone(),25000);if(gone())return;p.go=null;p.aim=hf;await until(()=>abs(wrap(p.a-hf))<.08||gone(),1500);if(gone())return;
 c=carOf(k);if(!c.bike){p.reach={s:hd[0],x:hd[1],z:.9,to:1};await wait(420);c.D.toL=1;await until(()=>!carOf(k).D||carOf(k).D.L>.3||gone(),900);if(p.reach)p.reach.to=0;/* motion-acting: the hand to the handle, then the door */await until(()=>doorOpen(carOf(k))||gone(),1500);if(gone())return;p.aim=null;if(hypot(wt[0]-st[0],wt[1]-st[1])>.05){walkTo(p,[st],face);await until(()=>!p.go||gone(),3500);if(gone())return;p.go=null}p.aim=null}
 p.ride={c,t:0,dur:c.bike?1.4:1.9,out:0};await until(()=>!p.ride||p.ride.t>=p.ride.dur,4000);if(gone())return;
 // on a motorcycle they sit on, bareheaded, until the camera is off them: then the kit's rider, helmet on and a boot down, is there instead
 if(c.bike){await until(()=>gone()||unseen(c.s,c.x),6e5);if(gone())return}
 p.hide=1;p.ride=null;p.lift=0;p.w={stand:1};if(seat)seat();await wait(120);if(!c.bike){c.D.toL=0;await wait(600)}}
// out: the door opens, the driver at the wheel is the walker again, sitting; they swing round, stand up out of the car, and it shuts behind them.
// Then a step clear of the car's outline, if they are in it (clear_)
async function getOut(p,k,unseat){
 // motion-entry: they stay in the seat until the door is well open (R.until), get out facing out, and step out past its swing before it shuts
 // (was: out while it opened, then turned to face ahead in one frame, p.a=c.ah)
 p.trip=(p.trip||0)+1;const c=carOf(k);Object.assign(p,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0,z0:undefined,want:'stand',bare:0});p.ride={c,t:0,dur:c.bike?1.4:1.9,out:1,until:()=>doorOpen(c)};rideStep(p,0);p.ride.t=0;p.hide=1;
 if(!c.bike){c.D.toL=1;await wait(200)}if(unseat)unseat();p.hide=0;
 await until(()=>!p.ride||p.ride.t>=p.ride.dur,4000);p.ride=null;p.lift=0;p.w={stand:1};if(c.bike)p.a=c.ah;p.aim=null;
 if(!c.bike){const S=INOUT[c.kind];walkTo(p,[carPt(c,S.stand[0]-.65,S.stand[1])],null);await until(()=>!p.go,2500);p.go=null}
 await wait(250);if(!c.bike){c.D.toL=0;await wait(450)}clear_(p);p.ghost=0;p.auto=0}
// out of a car's outline: the nearest free spot within a metre and a half (rings of 12 directions), so nobody is left standing in the car
function clear_(p){if(free(p.s,p.x,p))return;for(let d=.2;d<=1.5;d+=.1)for(let i=0;i<12;i++){const a=i*PI/6,s=p.s+cos(a)*d,x=p.x+sin(a)*d;if(free(s,x,p)){p.s=s;p.x=x;return}}}
// a way on foot from where p stands to `to`, round the cars and whatever else stands (free(), on a half-metre grid), straightened; the last step is straight in.
// The first metre may cross what is in the way (somebody standing right against a car)
function route(p,to){
 const G=.5,ok=(s,x)=>free(s,x,null),key=(i,j)=>i*4096+j,s0=p.s,x0=p.x,start=[round(s0/G),round(x0/G)];let goal=[round(to[0]/G),round(to[1]/G)];
 if(!ok(goal[0]*G,goal[1]*G)){let bd=1e9,best=null;for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const q=[goal[0]+i,goal[1]+j];if(!ok(q[0]*G,q[1]*G))continue;const d=hypot(q[0]*G-to[0],q[1]*G-to[1]);if(d<bd){bd=d;best=q}}if(!best)return [to];goal=best}
 const prev=new Map([[key(...start),null]]),q=[start];let n=0,found=0;
 while(n<q.length&&n<40000){const [i,j]=q[n++];if(i===goal[0]&&j===goal[1]){found=1;break}
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const c=[i+di,j+dj],kk=key(...c);if(prev.has(kk))continue;
   const free1=(a,b)=>ok(a*G,b*G)||hypot(a*G-s0,b*G-x0)<1;if(!free1(...c)||di&&dj&&(!free1(i+di,j)||!free1(i,j+dj)))continue;prev.set(kk,[i,j]);q.push(c)}}
 if(!found)return [to];
 const path=[];for(let c=goal;c;c=prev.get(key(...c)))path.unshift([c[0]*G,c[1]*G]);
 const seen=(a,b)=>{const m=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.2);for(let k=1;k<m;k++){const t=k/m;if(!ok(mix(a[0],b[0],t),mix(a[1],b[1],t)))return false}return true};
 const out=[];let a=[s0,x0],i=0;while(i<path.length-1){let j=path.length-1;while(j>i+1&&!seen(a,path[j]))j--;out.push(path[j]);a=path[j];i=j}
 out.push(to.slice());return out}

// ----- the beats on the square -----
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli;W.beat=id;
 if(id==='aria'){objective('Aria \u00b7 sitting on her red car, at the front')}
 if(id==='aria-talk'){W.busy=true;e.aim=W.aria;W.aria.look=e;objective('');
  await talk('sat-aria',{with:['ELI','ARIA'],cue(k){if(k==='aria-likes-it'){W.aria.faceTo=[.25,-.12];setTimeout(()=>W.aria.faceTo=null,1300)}}});
  W.busy=false;beat('speech')}
 if(id==='speech'){
  // the torch comes on at the column; everyone turns to it
  W.busy=true;W.cine={t:0};W.leo.torch=0;for(const p of PEOPLE_ON)if(p!==W.leo){p.look=W.leo;if(p!==W.aria)p.aim=W.leo}
  const T=setInterval(()=>{W.leo.torch=min(2.6,W.leo.torch+.25);if(W.leo.torch>=2.6)clearInterval(T)},60);await wait(900);
  // Aria gets down off her door for it
  // motion-acting: down off the door over 0.9 s (hips down, the step out to the same place, the hand off the door); was one frame: lift .47 to 0 and 25 cm sideways
  // motion-hood: off the door the way people do: forward onto her feet and up, a step out (her perch clip backwards, 1.65 s), then she stands there
  if(W.aria.perch){const A=W.aria,x0=A.x,c=RIDER.who[A.model].I.clips.hoodon,t0=W.t;A.want='hoodon';while(W.t-t0<c[2]&&W.t>=t0){A.ph.hoodon=(1-(W.t-t0)/c[2])*(c[1]-1)/c[1];await wait(16)}
   A.perch=0;A.x=x0-.32;A.want='stand';A.ph.stand=0;A.w={stand:1}}else
  {const A=W.aria,x0=A.x,l0=A.lift,t0=W.t;A.want='stand';if(A.plant)A.plant.to=0;while(W.t-t0<.9&&W.t>=t0){const k=(W.t-t0)/.9;A.lift=l0*(1-sm(.05,.75,k));A.x=x0-.25*sm(.1,.9,k);await wait(16)}A.lift=0;A.x=x0-.25}
  const all=Sign13Data.dialogue['sat-speech'],cut=all.findIndex(l=>l.cue==='bianca-scarf');
  await talk(lines(all.slice(0,cut)),{with:['ELI','LEONARDO','ARIA','GEMMA','CORALIE','GRANT','ALEXANDER','SCARLETT','BIANCA']});
  beat('getin');
  await until(()=>W.bianca.ready,30000);
  await talk(lines(all.slice(cut+1)),{with:['BIANCA','ELI'],cue(k,skip){if(k==='leo-goes'){W.cine={t:0,shot:'gone'};leoGoes(skip)}}});
  await wait(1500);beat('scarf')}
 if(id==='getin'){
  // everybody to their cars and motorcycles, Eli to the Porsche: the camera on his door while he gets in. Leo runs down from the column for his.
  // Bianca waits until the front row is in, then walks out through the fan (left of Leo's car, clear of his door) and turns to face them
  const b=W.bianca,e=W.eli;b.ghost=1;b.auto=1;b.speed=1.9;b.look=null;W.cine={t:0,shot:'door'};
  if(STORY){const P=STORY.S.phone;if(P.isOpen)P.close();P.enabled=false}
  setTimeout(()=>{W.leo.torch=0},600);
  intoCar('leo',true);
  const front=[intoCar('alexander',false,150)];for(const k of ['aria','grant','coralie','gemma','scarlett'])front.push(intoCar(k,false,300+hsh(k.length,3)*1300));
  const mine=intoCar('eli',false,500);
  await until(()=>!W.alexander.ride&&W.alexander.hide&&!(CARS.alexander.doors&&CARS.alexander.doors.L>.02),9000);
  walkTo(b,[[-2.6,.1],[4,.1],[10,0],[12.6,-3.3],[19.4,-3.3],[21.5,-.2]],PI);Object.assign(SCARF,{on:1,held:b,u:0,landed:0});   // fix-props: her mother's scarf in her hand as she walks out
  await mine;W.cine={t:0,shot:'bianca'};
  await until(()=>!b.go,30000);b.aim=PI;await wait(500);b.ready=1}
 if(id==='scarf'){
  // she lets it go at the height of her shoulder: it falls, turning, and lands. Then they go
  const b=W.bianca,o=posOf(b),h=yawOf(b);SCARF.on=1;SCARF.t=0;SCARF.held=null;SCARF.u=0;SCARF.landed=0;SCARF.p0=add(o,[sin(h)*.45,cos(h)*.45,1.5]);SCARF.p=SCARF.p0.slice();W.cine={t:0,shot:'scarf'};
  await until(()=>SCARF.landed,4000);
  walkTo(b,[[b.s+1.2,6.5],[b.s+3,8.6]],-PI/2,true);startRace()}}
// into their car (or onto their motorcycle) after `ms`: Eli to the Porsche, the kit's rig; the others to CARS, whose driver then sits at the wheel
function intoCar(k,run=false,ms=0){const p=W[k];if(k==='leo')p.down=1;return wait(ms).then(()=>k==='eli'?getIn(p,'me',()=>{RIDER.who.eli=ELIWHEEL}):getIn(p,k,()=>{CARS[k].who=DRIVER[k];if(CARS[k].k==='bike')CARS[k].lean=0},run))}
// Leo's car goes while everyone looks at Bianca: away down the street, the tail lamps going. It pulls out to the right, round her.
// Skipped (or Leo not in yet when it goes), he is in at once
function leoGoes(skip){const c=CARS.leo,L=W.leo;c.go=1;if(skip||!c.who){L.trip=(L.trip||0)+1;Object.assign(L,{hide:1,go:null,ride:null,auto:1});c.who=DRIVER.leo;if(c.doors)Object.assign(c.doors,{L:0,toL:0})}if(skip){c.s+=60;c.v=22}}
// Leo's torch: a light on whoever stands in front of the column (W.torch: where, and how strong)
function torchStep(){const L=W.leo;if(!L||!L.torch||L.hide){if(W.torch)W.torch[3]=0;return}const o=posOf(L),y=yawOf(L);W.torch=[...add(o,[sin(y)*3,cos(y)*3,1.6]),L.torch*.55]}
// motion-cars: driven by routes/shared/carpath.js: out to the right on a steered line round her and back into the middle, the front wheels turned
// for it, the wheels rolled by the distance, the body squatting as it goes (it used to slide out sideways with the wheels straight)
function leoStep(h){const c=CARS.leo;if(!c.go)return;
 if(!c.M){const f=FAN.leo[0];c.M=CARPATH.manoeuvre([{pts:[[c.s,c.x],...[[f+9,1.4],[f+18,2.6],[f+40,.6]].filter(p=>p[0]>c.s+4),[c.s+900,0]],top:28,acc:6,lat:3,end:0}],{s:c.s,x:c.x,a:c.a||0,v:c.v||0,odo:c.roll||c.s});c.bst={}}
 const M=CARPATH.step(c.M,h);Object.assign(c,{s:M.s,x:M.x,a:M.a,v:M.v,roll:M.odo,steer:M.steer,brake:M.brake});c.body=CARPATH.body(c.bst,h,{acc:M.acc,lat:M.lat,idle:0})}
// fix-props: two-keys. She drops the Porsche's keys into his hand and takes the motorcycle's out of his: two keys crossing between their hands,
// a close look from beside them, then both pocketed
const handAt=(p,out,side,z)=>{const a=yawOf(p),o=posOf(p);return [o[0]+sin(a)*out+cos(a)*side,o[1]+cos(a)*out-sin(a)*side,o[2]+z]};
const lerpv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),KEYMID=()=>lerpv(handAt(W.bianca,.2,.18,.9),handAt(W.eli,.2,.18,.9),.5);
function twoKeys(){const b=W.bianca,e=W.eli;LKEY.length=0;
 LKEY.push({on:1,col:[150,98,52],from:b,to:e,t:0,t0:.25,t1:1.15,drop:.1},{on:1,col:[22,22,25],from:e,to:b,t:0,t0:1.0,t1:1.9,drop:0});
 W.cine={t:0,shot:'keys'};const D=Sign13.dialogue.current&&Sign13.dialogue.runner&&Sign13.dialogue.runner.line();if(D&&D.cue==='two-keys')D.pause=max(D.pause||0,2600);
 // back to the walking camera by the cine camera's own ease (no cut), then let go of it
 setTimeout(()=>{if(W.cine&&W.cine.shot==='keys'){W.cine={t:0,shot:'walk'};setTimeout(()=>{if(W.cine&&W.cine.shot==='walk')W.cine=null},2600)}},3400)}
function keyStep(h){for(const K of LKEY){if(!K.on)continue;K.t+=h;const q=sm(K.t0,K.t1,K.t),A=handAt(K.from,.2,.18,.9),B=handAt(K.to,.2,.18,.88);K.p=lerpv(A,B,q);K.p[2]+=.2*sin(PI*q)-K.drop*sm(K.t1-.15,K.t1,K.t);K.a=yawOf(K.from)+q*PI*.8;if(K.t>2.9)K.on=0}}
function scarfStep(h){if(!SCARF.on||SCARF.landed||SCARF.held)return;SCARF.t+=h;const t=SCARF.t,g=max(0,1.5-1.5*sm(0,1.35,t));SCARF.u=sm(0,.45,t);
 SCARF.p=add(SCARF.p0,[.25*sin(t*3.1)*t,.18*sin(t*2.3+1)*t,-(1.5-g)]);SCARF.a=t*1.6;SCARF.b=.9*sin(t*4.2)*(1-sm(1,1.4,t))+(t>1.35?PI/2:0)*0;SCARF.c=.7*cos(t*3.3)*(1-sm(1,1.4,t));
 if(t>1.4){SCARF.landed=1;SCARF.b=0;SCARF.c=0;SCARF.p[2]=SCARF.p0[2]-1.5+.03}}

// ----- the race -----
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
// where each wants to be against Eli (metres ahead), and how quick each is: Leo leads; the others are a pack round him
const PACK={Leo:[34,1.045],Aria:[14,1.02],Grant:[4,1.0],Coralie:[-7,.99],Alexander:[9,1.0],Gemma:[20,1.02],Scarlett:[-13,1.01]};
const ALEX={from:sOut(7790),back:sOut(7180)};
function startRace(){
 W.ph='race';W.cine=null;FEAT.recover=true;FEAT.splits=true;RT.music=1;
 const leo=CARS.leo;for(const k in CARS)CARS[k].show=0;CARS.black.show=1;SCARF.on=1;RDOOR.toL=RDOOR.L=0;
 begin0(true);clock=21;refTime=undefined;r.clock=0;r.x=FAN.eli[1];r.yaw=FAN.eli[2];
 for(const o of r.o){const k=o.d.name.toLowerCase(),f=FAN[k];if(f)o.y=f[2]}
 const L=r.o[0];L.s=leo.go?leo.s:FAN.leo[0]+40;L.v=leo.go?leo.v:20;L.x=leo.go?leo.x:0;
 if(STORY&&STORY.S.mission.step().id==='leo-plaza')STORY.S.goal();
 for(const k of ['eli','aria','grant','coralie','alexander','gemma','scarlett','leo']){const p=W[k];p.trip=(p.trip||0)+1;Object.assign(p,{hide:1,go:null,ride:null})}RIDER.who.eli=ELIWHEEL;
 W.camFrom={...W.lastCam};W.label={t0:W.t+.5,text:'',sub:STORY?STORY.S.time.label():''}}
function pacing(r,h){
 // each runs at the road's own pace (the kit's, less for the bends) and no quicker than Eli plus what closes the gap to its place: so a clean drive has
 // the pack round it all the way, and a slow one sees them go: they never drop below four fifths of the road's pace, whoever is behind
 for(const o of r.o){if(o.home||o.away)continue;const d=o.d,P=PACK[d.name]||[0,1],g=o.s-r.s,e=g-P[0];
  const rb=min(5,max(-8,(r.s-o.s)*.195)),bc=abs(heading(o.s+16)-heading(o.s-2))/18,corner=min(26,bc*RT.corner),base=51*P[1]-corner;
  let T=clamp(max(r.v,9)+clamp(-e*.32,-9,7),base*.8,base+(e<-25?4:0));
  if(r.s>finish-900&&g>-30&&d.name!=='Leo')T=max(T,base);                   // the last kilometre: everyone goes
  if(d.name==='Leo'&&r.s>finish-1300)T=min(T,base*.93);                     // but Leonardo, waving at the pavements: a clean drive catches him
  if(r.clock<2.5)T=max(T,base*.6);
  // round the island: slow, and slowing in good time before it
  const toI=LN.a+2-o.s;d.cap=undefined;if(o.s<LN.b-6&&o.s>LN.a-400){const lim=o.s>LN.a-4?(o.k==='bike'?10.5:9.5):sqrt(10.2**2+2*(o.k==='bike'?8:9)*max(0,toI));T=min(T,lim)}   // racing: the fair AI takes the island on its own grip, as the player's car does (no d.cap)
  d.pace=max(.15,(T+corner-rb)/51)}}
// Alexander takes the wrong turn: straight on at the corner, out of sight, and back in from a side street a few blocks on
function alexander(r,h){const o=r.o.find(o=>o.d.name==='Alexander');if(!o)return;const A=o.alex=o.alex||{};
 if(!A.gone&&o.s>ALEX.from&&!o.home){A.gone=1;o.away=1;A.t=0;A.p=at(o.s,o.x);A.h=heading(o.s)+o.y;A.v=max(o.v,20)}
 if(A.gone&&!A.back){A.t+=h;A.p=add(A.p,[sin(A.h)*A.v*h,cos(A.h)*A.v*h,0]);
  if(A.t<3){const q=lProject(A.p,o.s);o.s=q.s;o.x=q.x;o.y=wrapA(A.h-heading(q.s));o.v=A.v}else{o.s=-1e4;o.x=0;o.v=0}
  // back: from the side street on the right, once at least two are still to come by it
  const behind=[r,...r.o].filter(q=>q!==o&&q.s<ALEX.back-25).length;
  // racing: in a race he is back no sooner than the side streets take him (a fifth longer than the road he left, at his speed), when the road there is clear
  const fair=typeof AIK==='object'&&AIK.on(),due=fair&&A.t>(ALEX.back-ALEX.from)*1.2/max(20,A.v)&&![r,...r.o].some(q=>q!==o&&abs(q.s-ALEX.back)<30);
  if(A.t>3&&(fair?due:behind>=2&&[r,...r.o].some(q=>q!==o&&q.s>ALEX.back-120&&q.s<ALEX.back-40))){A.back=1;A.in=0;o.s=ALEX.back-2;o.x=16;o.v=13;o.y=-1.2}}
 if(A.back&&o.away){A.in+=h;const q=sm(0,2.4,A.in);o.x=mix(16,2,q);o.y=-1.2*(1-q);o.v=min(30,o.v+h*5);o.s+=o.v*h*mix(.25,1,q);if(A.in>2.4){o.away=0;o.y=0}}}
// a world point to Leo's metres
function lProject(p,s){const was=KU;KU=0;for(let i=0;i<4;i++){const o=at(s),h=heading(s);s+=(p[0]-o[0])*sin(h)+(p[1]-o[1])*cos(h)}const o=at(s),h=heading(s),x=(p[0]-o[0])*cos(h)-(p[1]-o[1])*sin(h);KU=was;return {s,x}}
// past the line: each one to its place at Altair's kerb, at walking pace at the end (s, x of the place; yaw against the road)
const slotOf=k=>{const q=SLOT[k];return {s:sBack(q[0]),x:q[1],y:q[2]}};
// motion-cars: the same lines, driven by routes/shared/carpath.js: down to the speed that stops it at its place (hard just past the line,
// gently at the end), in to the kerb over the last ten metres with the front wheels steered for it, and stopped lined up (it used to stop,
// then slide the last of the way sideways and turn on the spot). A motorcycle turned out toward the road (gemma, scarlett) is ridden on past
// its gap beside the car after it, stopped with a foot down and paddled back into it, the back wheel swinging to the kerb (as Vera at Keep Up)
// motion-cars (wave 3): the lane past the kerb 0.3 m further out (2.1, was 2.4): it passed Leo's car, which stops out in the road, 2 cm into its
// corner. A place at the kerb with another place less than 9 m behind it (all but Eli's) is reversed into: on past it, stop, back in (forwards,
// its tail went through the car behind: places 5 to 7 m apart). The overlap sweep's Leo finish: up to 1.9 m before; none now (leo-park.mjs)
function parkLegs(q,T){const v0=max(16,q.v||0),T16=d=>max(16,sqrt(max(0,v0*v0-6*d))),BK=clamp(v0*v0/(2*max(20,T.s-q.s-8)),3.2,8),lane=T.x>6?2.1:T.x,   // motion-cars (wave 3): T16, from the speed it crosses the line at down to 16 m/s at 3 m/s² (top 16 had it brake at 10 m/s² on the line, the one behind into it); BK, one steady brake from the line to its place (its 3.2 could not stop it in time from race speed, so it braked at 10 m/s² on the line)
 // motion-cars (wave 3): the move over to its lane begins after the straight run CARPATH gives a car moving at speed (0.7 s), eased in and out
 // (smootherstep): begun inside that run it put a kink in the line that made it brake at 11 m/s² just past the line, and the ones behind into it
 // round 2: and as late as it can (30 m before it is done, at a speed the curve allows), each keeping to its own line while it brakes, BKx
 // the steady brake to that speed from the line: cars that cross close together are not on one line while they all brake
 ss=(a,b,s)=>{const t=clamp((s-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)},lb=T.x>6?T.s-25:T.s-8,la=max(lb-30,q.s+v0*.98),
 vlc=sqrt(3.5/(5.77*abs(lane-q.x0)/((lb-la)**2)+1e-4)),BKx=clamp((v0*v0-vlc*vlc)/(2*max(10,la-q.s)),BK,9),
 X=(s,tx)=>mix(mix(q.x0,lane,ss(la,lb,s)),tx,sm(T.s-12,T.s-1.5,s)),line=(to,tx)=>{const p=[[q.s,q.x]];
  for(let s=q.s+6;s<to-1.5;s+=6)p.push([s,X(s,tx)]);p.push([to,tx]);return p};
 const behind=Object.values(SLOT).map(p=>T.s-sBack(p[0])).filter(d=>d>.5).reduce((a,d)=>min(a,d),99);
 if(T.y>-.3&&T.x>6&&behind<9){const P=T.s+7;return [{pts:[...line(T.s-14,lane),[T.s-3.5,lane],[T.s+2.5,4.3],[P,5.6]],top:T16,brake:BKx,hard:11,lat:3.5,end:0,pause:.8},
  {pts:[[P,5.6],[T.s+3.4,7.2],[T.s,T.x]],back:true,end:T.y,top:2.2,brake:1.2,acc:1,from:false}]}   // motion-cars (wave 3)
 if(T.y>-.3)return [{pts:line(T.s,T.x),top:T16,brake:BKx,hard:11,lat:3.5,end:T.y}];
 const R=2.5,b=-T.y,x1=T.x-1.86,L=(T.x-x1-R*(1-cos(b)))/sin(b),s1=T.s+R*sin(b)+L*cos(b),arc=CARPATH.arc(s1,x1,PI,R,b,-1);
 return [{pts:line(s1,x1).map(([s,x])=>[s,s>s1-14?min(x,x1):x]),top:T16,brake:BKx,hard:11,lat:3.5,end:0,pause:.9},{pts:[[s1,x1],...arc,[T.s,T.x]],back:true,end:T.y,top:1,brake:.6,acc:.6,from:false}]}   // motion-cars (wave 3): paddled back a little quicker (1 m/s, was .55): the last of them still parks before the beat moves on
function parkStep(q,h,k){const T=q.slot||(q.slot=slotOf(k));if(q.x0===undefined)q.x0=q.x;
 // w3-links: already in its place (leo-after opened from the list or a save: begin() puts everyone there): nothing to drive. A manoeuvre from a
 // point to the same point has no length, and CARPATH's step returned NaN for s and x, which stopped the page in fx.js (surface of NaN)
 if(!q.M&&hypot(q.s-T.s,q.x-T.x)<.05){Object.assign(q,{s:T.s,x:T.x,yy:T.y,v:0,odo:q.odo??T.s,cpSteer:0,cpBrake:1,cpAcc:0,cpLat:0});q.parked=1;return}
 if(!q.M){const bike=T.y<-.3;q.M=CARPATH.manoeuvre(parkLegs(q,T),{s:q.s,x:q.x,a:q.yy??q.y??0,v:max(0,q.v),odo:q.odo??q.s},Object.assign({self:q.self||q,size:q.self?[4.25,1.78]:CARPATH.size(q.d&&q.d.mesh),claimT:1.5,follow:.6},bike?{wb:1.43,maxSteer:2.4,holdBrake:1.5}:{holdBrake:1}))}   // motion-cars (wave 3): self/size: it keeps clear (CARPATH.scene below)
 // motion-cars (wave 3): the two motorcycle places 1.6 m apart: the one that gets there second waits 6 m short of them until the other is in
 // (each rides on past its gap and paddles back, and the second one, come up alongside, stood in the other's way back: they waited for each other)
 if(T.y<-.3&&q.M.i===0&&pkR){const B=pkR.o.find(o=>o!==q&&o.slot&&o.slot.y<-.3&&abs(o.slot.s-T.s)<3),hp=B?min(T.s,B.slot.s)-6:0;
  if(B&&q.hold===undefined&&q.s>=hp-30)q.hold=B.home&&B.s>q.s&&!B.parked?1:0;if(q.hold===1&&B&&B.parked)q.hold=0;q.M.hold=q.hold===1;q.M.cap=q.hold===1?sqrt(2*2.5*max(0,hp-q.s)):undefined}
 const M=CARPATH.step(q.M,h);Object.assign(q,{s:M.s,x:M.x,yy:M.a,v:M.v,odo:M.odo,cpSteer:M.steer,cpBrake:M.brake,cpAcc:M.acc,cpLat:M.lat});if(M.done)q.parked=1}
// motion-cars (wave 3): what the ones parking keep clear of (routes/shared/carpath.js, keeping clear): everyone past the line (parking or parked),
// those still coming at it, and Eli's Porsche. They came over the line side by side and all ran into the one lane by the kerb at the same
// place, through each other (the overlap sweep: up to 1.9 m for 2 s); now each one that is behind waits its turn, a car's length back
let pkR=null;CARPATH.scene=()=>{const r=pkR,out=[];if(!r)return out;
 for(const o of r.o){if(o.off||o.s<-1e3||o.away&&!(o.alex&&o.alex.back))continue;const [L,Wd]=CARPATH.size(o.d&&o.d.mesh);out.push({ref:o,s:o.s,x:o.x,a:o.yy??o.y??0,L,W:Wd,M:o.M&&!o.M.done?o.M:null,vs:o.M?0:o.v||0})}   // motion-cars: vs, a racer still coming at its pace
 out.push({ref:r,s:r.s,x:r.x,a:r.yaw||0,L:4.25,W:1.78,M:r.pkM&&!r.pkM.done?r.pkM:null});return out};
// motion-cars: what the kit draws for the ones parking: the front wheels (and a motorcycle's bars) as they are steered, the wheels rolled by
// the distance driven, both ways (the kit's own steer is only the yaw times five)
if(typeof fleet==='function'){const fl=fleet;fleet=(t,S,F,racing,yaw)=>{fl(t,S,F,racing,yaw);if(!S||!S.o)return;
 for(const e of fleetList){if(!e.rider)continue;const o=S.o.find(o=>o.M&&o.d.name===e.rider);if(!o)continue;e.steer=o.cpSteer||0;e.s=o.odo;e.brake=max(e.brake||0,o.cpBrake||0);
  if(e.k==='bike'&&e.P&&typeof BIKE==='object'){e.P=BIKE.rival(t,o.odo,o.v,o.lean||0,o.cpBrake||0);e.P[23]=mm(e.P[23],rz(-(o.cpSteer||0)*.23))}}}}
function homeStep(r,h){
 W.hm+=h;pkR=r;   // motion-cars (wave 3): for CARPATH.scene
 for(const o of r.o){if(o.off||o.away&&!o.alex.back){o.s=-1e4;continue}
  if(o.s<finish-1&&!o.home){let w=30;for(const q of [r,...r.o]){if(q===o||q.s<-1e3)continue;const g=q.s-o.s;if(g>0&&g<60&&abs(q.x-o.x)<2.3)w=min(w,max(0,q.v+(g-6-.8*o.v)*1.2))}   // motion-cars (wave 3): still coming to the line once Eli is over it: never closer than 0.8 s behind the one in front in its lane (it raced on into the back of a car braking to park)
   o.v=max(0,min(ease(o.v,30,1,h),o.v+clamp(w-o.v,-9*h,3*h)));o.s+=o.v*h;continue}o.home=1;parkStep(o,h,o.d.name.toLowerCase());o.y=o.yy||0;o.lean=o.k==='bike'&&o.parked?ease(o.lean,.2,3,h):ease(o.lean,0,4,h);o.br=o.v<4?1:0}
 // a rider stopped at the kerb takes the helmet off while the camera is elsewhere: the kit's racer goes, and they sit on the motorcycle as themselves
 for(const o of r.o)if(o.k==='bike'&&o.parked&&!o.off&&unseen(o.s,o.x))bareOnBike(o.d.name.toLowerCase(),o);
 // and one still on the motorcycle at the kerb with the helmet on (outAtKerb), once the camera looks away; the look back ends when both are off
 if(W.outing)for(const k of ['gemma','scarlett'])if(CARS[k].who&&!W[k].bare&&unseen(CARS[k].s,CARS[k].x))bareOnBike(k);
 if(W.lookBack&&W.t-W.lookBack>1.8&&['gemma','scarlett'].every(k=>!CARS[k].who||W[k].bare)||W.lookBack&&W.t-W.lookBack>7)W.lookBack=0;
 const me={s:r.s,x:r.x,v:r.v,yy:r.yaw,slot:r.slot,x0:r.x0,M:r.pkM,odo:r.pkOdo,self:r};parkStep(me,h,'eli');Object.assign(r,{s:me.s,x:me.x,v:me.v,yaw:me.yy,slot:me.slot,x0:me.x0,pkM:me.M,pkOdo:me.odo,vel:0,turn:me.cpSteer||0,skid:0,fire:0,boost:0,rpm:900+me.v*110,brake:me.cpBrake||(me.v<3?1:0)});
 if(r.pkM){if(r.pkM.done&&r.pkM.t>1.2)CARPATH.wheels(null);else CARPATH.wheels(me.odo)}   // motion-cars: his wheels rolled by the distance, steered for the kerb
 r.time+=0;if(me.parked)r.parkedAt=r.parkedAt??W.hm}
function raceStep_(r,h,a){
 if(!r.o.length){step0(r,h,a);return}   // race-difficulty: a time trial (no opponents) is the kit's own; the story's race read r.o[0] and threw every step
 r.clock=(r.clock||0)+h;pkR=r;   // motion-cars (wave 3): for CARPATH.scene
 if(!r.end){pacing(r,h);alexander(r,h);if(r.clock>.3)radio(r);for(const c of r.cues||[])if(r.clock>=c[0]&&!c.done)c.done=1;
  // who is past the line before Eli is taken out of the kit's race, and parks
  const all=r.o,live=all.filter(o=>!o.home&&!o.away);for(const o of all)if(!o.home&&!o.away&&o.s>=finish)o.home=1;
  r.o=all.filter(o=>!o.home&&!o.away);r.ents=[...r.o,...r.tr];
  const L=all[0],leoHome=L.home;
  try{step0(r,h,a)}finally{r.o=all;r.ents=[...all,...r.tr]}void live;
  if(r.end&&r.s<finish){r.end=0;r.won=false;for(const o of all)if(o.s>=finish)o.home=1}   // somebody else over the line: the race goes on for Eli
  for(const o of all)if(o.home)parkStep(o,h,o.d.name.toLowerCase()),o.y=o.yy||0,o.br=o.v<4?1:0;
  r.place=1+all.filter(o=>o.home||o.s>r.s).length;
  if(r.end){r.won=!leoHome&&r.s>=L.s;r.finishTime=r.time;r.placeEnd=r.place;
   if(STORY&&!W.ended){W.ended=1;const S=STORY.S;S.flag('leo.won',r.won?1:0);S.flag('leo.time',+r.finishTime.toFixed(2));S.flag('leo.place',r.place)}
   W.ph='home';W.hm=0;r.end=2.5;W.camFrom={...W.lastCam};if(STORY&&STORY.S.mission.step().id==='leo')STORY.S.goal()}}}
function radio(r){
 const C=r.o[0];if(!C)return;const gap=C.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<14?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;if(r.s<s+500)speak(r,l);return}
 if(r.s<200)return;
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>4&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}

// ----- outside Altair -----
// ALT: the doors (where Altair's doorman stands, city.js), the front of the building, where Aria and Coralie wait
const ALT={wall:12.6,door:[0,12],meet:[0,10]};
// Altair's doors are Keep Up's (../keep-up/city.js, block 9: the house fronts at 13.5 m from the middle of the street, s = 8878.5 + y, the doors at y 25.5).
// The doorman stands to one side of them; Aria and Coralie wait on the pavement between the doors and the Porsche
function altairPlaces(){const s=sBack(8878.5+25.5);ALT.door=[s,13.1];ALT.wall=13.4;ALT.meet=[s-2.6,11.2]}
// at the kerb: the racers' cars and motorcycles become cars standing (CARS), each at its place with its driver still in it, and the kit's racers go.
// Then everybody gets out (outAtKerb): doors open, out, doors shut; the riders swing a leg off their motorcycles, which go back on their stands
function toKerb(){
 for(const o of r.o){const k=o.d.name.toLowerCase(),c=CARS[k],T=slotOf(k);if(!c||W[k].bare)continue;Object.assign(c,{s:T.s,x:T.x,a:T.y,show:1,v:0,roll:0,go:0,who:DRIVER[k],brake:0,lean:c.k==='bike'?o.lean||0:0});
  if(c.doors)Object.assign(c.doors,{L:0,R:0,toL:0,toR:0});Object.assign(o,{off:1,s:-1e4,v:0})}
 for(const k of ['eli','aria','grant','coralie','alexander','gemma','scarlett','leo']){const p=W[k];if(p.bare)continue;p.trip=(p.trip||0)+1;Object.assign(p,{hide:1,ghost:0,auto:1,go:null,ride:null,aim:null,look:null,want:'stand',lift:0,z0:undefined,torch:0});p.w={stand:1}}
 W.bianca.hide=1;blocks()}
// a rider at the kerb as themselves, sitting on the motorcycle, the helmet off: the kit's racer (o) goes, the motorcycle stands at its place with nobody
// drawn on it, and the walker sits where the mount leaves them. getOut later swings them off it from there
function bareOnBike(k,o){const c=CARS[k],T=slotOf(k),p=W[k];if(!c||!p)return;
 if(o)Object.assign(o,{off:1,s:-1e4,v:0});Object.assign(c,{s:T.s,x:T.x,a:T.y,show:1,v:0,roll:0,go:0,who:null,brake:0,lean:.13});
 p.trip=(p.trip||0)+1;Object.assign(p,{hide:0,ghost:1,auto:1,go:null,aim:null,look:null,want:'stand',lift:0,z0:undefined,torch:0,talk:0,bare:1});
 p.ride={c:carOf(k),t:1.4,dur:1.4,out:0};rideStep(p,0);blocks()}
async function outAtKerb(){
 W.outing=1;const all=[];
 // a rider who came in after Eli still has the helmet on, in sight: the camera first looks back along the kerb, at Leo's and Aria's doors, and the
 // helmets come off behind it (kerbStep). The riders get off once theirs is off
 if(['gemma','scarlett'].some(k=>CARS[k].who))W.lookBack=W.t;
 for(const [k,ms] of [['leo',300],['aria',700],['grant',1500],['gemma',1100],['scarlett',1900],['coralie',2300],['alexander',2700]])
  all.push(wait(ms).then(()=>CARS[k].k==='bike'?until(()=>W[k].bare,6000):0).then(()=>getOut(W[k],k,()=>{CARS[k].who=null;if(CARS[k].k==='bike')CARS[k].lean=.13})));
 await wait(1300);await getOut(W.eli,'me',()=>{RIDER.who.eli=NONE});await Promise.all(all);W.outing=0;blocks();
 // on foot now: the camera comes round behind Eli, facing Altair's doors
 W.ph='after';W.eli.a=atan2(ALT.door[1]-W.eli.x,ALT.door[0]-W.eli.s);W.camA=W.eli.a;W.camFrom={...W.lastCam};W.blend=0;afterTalk()}
async function afterTalk(){
 const S=STORY&&STORY.S,e=W.eli,L=W.leo;W.busy=true;
 L.ghost=1;L.auto=1;walkTo(L,route(L,[e.s+1.1,e.x-.7]),e);await until(()=>!L.go,24000);L.aim=e;e.aim=L;   // motion-player: 24 s (was 12): his 17 m to Eli takes 18.5 s at his pace; the talk began with him still walking
 const won=S?S.flag('leo.won'):0;
 await talk(lines(won?RADIO.won:RADIO.lost),{with:['ELI','LEONARDO']});
 // Leo goes in to tell it; the others too, all but Aria and Coralie, who wait by the doors
 W.busy=false;e.aim=null;intoAltair(L,0);for(const [k,d] of [['grant',800],['alexander',1500],['gemma',2300],['scarlett',2900]])setTimeout(()=>intoAltair(W[k],0),d);
 for(const [k,dx] of [['aria',0],['coralie',1.1]]){const p=W[k];walkTo(p,route(p,[ALT.meet[0]+dx,ALT.meet[1]]),e)}
 objective('Aria and Coralie \u00b7 by Altair\u2019s doors');W.beat='kerb'}
// to the doors and in: the doors are only opened for somebody (they.go)
function intoAltair(p,run){p.ghost=1;p.auto=1;p.look=null;p.speed=1.75;walkTo(p,[...route(p,[ALT.door[0]-1.2,ALT.door[1]-1.4]),[ALT.door[0],ALT.door[1]-.3]],null,run);
 const go=setInterval(()=>{if(!p.go){clearInterval(go);p.hide=1;doors(1)}},120)}
let NOISE=null;
function doors(open){W.doorT=W.t;W.doorOpen=open}
async function wheresVera(){
 const e=W.eli,A=W.aria,C=W.coralie,S=STORY&&STORY.S;W.busy=true;objective('');e.aim=A;A.aim=e;C.aim=e;
 await talk('sat-wheres-vera',{with:['ELI','ARIA','CORALIE'],cue(k){if(k==='they-go-in'){intoAltair(A);setTimeout(()=>intoAltair(C),500)}}});
 await until(()=>A.hide&&C.hide,9000);await wait(1800);W.beat='alone';W.busy=false;e.aim=null;
 // he stays outside; the street is quiet. The hour goes on to Virgo (1:00 AM) on its own page
 await wait(2500);if(S){S.time.advanceTo('23:59');S.goal()}}
async function beatAfter(id){if(id==='vera')return wheresVera()}
// the hum of Altair: loud while the doors stand open, a thud through the wall while they are shut
function noiseTick(){if(!audio)return;try{if(!NOISE){const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),w=b.getChannelData(0);let z=0;
  for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.05;const t=i/audio.sampleRate;w[i]=z*.8+.5*sin(TAU*55*t)*exp(-((t*2.1)%1)*9)}
  n.buffer=b;n.loop=true;const lp=audio.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const g=audio.createGain();g.gain.value=0;n.connect(lp);lp.connect(g);g.connect(masters);n.start();NOISE={g,lp}}
  const at=W.ph==='after'||W.ph==='home',open=W.doorOpen&&W.t-W.doorT<1.6;
  NOISE.g.gain.setTargetAtTime(at?(open?.55:.07):0,audio.currentTime,open?.08:.25);NOISE.lp.frequency.setTargetAtTime(open?2400:300,audio.currentTime,.1)}catch(e){}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,folk0,draw0,pose0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;folk0=folkInView;pose0=pose;
 // the player's rig with its driver's door open is drawn without its doors (doors.js)
 pose=(...a)=>{rigDoors();pose0(...a)};
 ELIWHEEL=RIDER.who.eliopen||RIDER.who.elitux||RIDER.who.eli;RIDER.who.eli=ELIWHEEL;
 SCARFMESH=scarfMesh();altairPlaces();
 // a motorcycle standing on its own has nobody on it
 draw0=RIDER.draw;RIDER.draw=(root,M,air,o)=>o&&o.who==='none'?null:draw0(root,M,air,o);
 folkInView=t=>{folk0(t);if(STORY)drawPeople(t)};
 countdown=t=>{};      // no lights: the scarf
 raceStep=(r,h,a)=>{
  W.t+=h;leoStep(h);scarfStep(h);keyStep(h);torchStep();
  if(W.ph==='race'){raceStep_(r,h,a);if(W.ph!=='race')return;return}
  if(W.ph==='none')return;
  r.end=0;
  if(W.ph==='home'){r.end=2.5;homeStep(r,h);peopleStep(h);
   if(!W.out&&(r.parkedAt!==undefined&&W.hm>r.parkedAt+1.2&&r.o.every(o=>o.parked||o.s<-1e3||o.s<finish-400)||W.hm>46)){W.out=1;for(const q of [r,...r.o]){if(q.parked&&q!==r)continue;const T=slotOf(q===r?'eli':q.d.name.toLowerCase());Object.assign(q,{s:T.s,x:T.x,v:0,parked:1,slot:T,away:0,home:1});if(q===r)r.yaw=T.y;else{q.y=T.y;q.yy=T.y}}toKerb();outAtKerb()}   // motion-cars (wave 3): waits up to 40 s (was 26) for the last to park: in a close finish they now queue and back in rather than drive through each other
   return}
  if(W.ph==='after'){r.end=2.5;homeStep(r,h)}
  // on foot (the square, or outside Altair)
  if(W.ph==='walk'||W.ph==='after'){hold(r);walk(h);peopleStep(h);offer();unstick(h)}};
 // a safety net: on foot, held while nothing goes on for four seconds, Eli is given back to the player
 function unstick(h){const e=W.eli,idle=!W.talking&&!(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)&&!e.go&&!e.hide&&!PEOPLE_ON.some(p=>p.go&&!p.hide);
  if((W.busy||e.auto)&&idle&&W.ph!=='home'&&W.beat!=='alone'&&!W.cine){W.stuckT=(W.stuckT||0)+h;if(W.stuckT>4){W.stuckT=0;W.busy=false;e.auto=0;e.ghost=0;e.aim=null;console.warn('leo: gave Eli back after a stall',W.ph,W.beat)}}else W.stuckT=0}
 // the cameras: the kit's behind the car while racing; on foot, behind Eli; in the speech, on whoever speaks; the scarf; the kerb
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(W.cine&&(ph==='walk'))v=cineCam();
  else if(ph==='walk'||ph==='after')v=walkCam();
  else if(ph==='home')v=homeCam(args);
  else if(ph==='race'&&r.clock<2.6&&W.camFrom)v=arcMix(W.camFrom,{pos:args[0],look:args[1],f:args[2]},sm(.2,2.6,r.clock));
  // transitions (SA10): Scorpio's page ends on the square (../shared/squarecam.js); this page opens on that same picture, an hour later, holds it a
  // moment under the card, and comes round to Eli, wherever the walking or talking camera is by then
  if(v&&W.open!=null&&ph==='walk'&&typeof SQUARECAM==='function'){const J=STORY&&STORY.S.join;if(J&&J.arriving&&!J.released)W.open=W.t;const q=sm(.8,3.6,W.t-W.open),c=SQUARECAM(),K=p=>kAt(p[0],p[1],p[2]);if(q<1)v=arcMix({pos:K(c.eye),look:K(c.look),f:c.f},v,q);else W.open=null}
  if(v){if(W.blend<1&&W.camFrom&&ph==='after'){v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.blend=min(1,W.blend+.01)}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{};
 raceUI=(S,t)=>{ui0(S,t);captions(S)};
 mapHUD=S=>{
  const x=126,y=585;
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
  arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);
  ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
  const q=at(S.s,S.x),a=heading(S.s),loop=S.s>LN.a-260&&S.s<LN.b+40,k=loop?.75:1.2;
  const P=(s,x=0)=>{const [u,v]=sub(at(s,x),q);return [(u*cos(a)-v*sin(a))*k,30-(u*sin(a)+v*cos(a))*k]};
  const road=[];for(let i=-114;i<=160;i+=2)road.push(P(S.s+i));
  const L=[];if(loop)for(let s=LN.a-60;s<=LN.b+60;s+=1.5)L.push(P(s));
  for(const [w,c] of [[20,'#090f1a'],[15,'#dfdfd3'],[11,'#5f676c']]){if(loop)path(L,c,w);path(road,c,w)}
  if(loop){const [u,v]=P(0,0);void u;void v;const c=sub(ISL.c,[q[0],q[1]]),cu=(c[0]*cos(a)-c[1]*sin(a))*k,cv=30-(c[0]*sin(a)+c[1]*cos(a))*k;arc(cu,cv,ISL.r*k+1,'#2c6b3a',0);
   for(let s=LN.a+6;s<LN.b-6;s+=13){const [u1,v1]=P(s),[u2,v2]=P(s+3),d=hypot(u2-u1,v2-v1)||1,f=[(u2-u1)/d,(v2-v1)/d],n=[-f[1],f[0]];path([[u1-f[0]*4+n[0]*3.6,v1-f[1]*4+n[1]*3.6],[u1+f[0]*3,v1+f[1]*3],[u1-f[0]*4-n[0]*3.6,v1-f[1]*4-n[1]*3.6]],gold,2.6)}}
  if(abs(S.s-finish)<140)path([P(finish,-8),P(finish,8)],gold,4);
  for(const o of S.o)if(abs(o.s-S.s)<170){const [u,v]=P(o.s,o.x);arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,o.d.name==='Leo'?'#ffd34d':red,0)}
  ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race')return paint0(t,S,view,mode,video);
  const F=take(t,S,view);
  // Leo's torch, pointed at himself: a small hot lamp in his hand
  if(W.leo&&W.leo.torch&&!W.leo.hide){const o=posOf(W.leo),y=yawOf(W.leo),p=add(o,[sin(y)*.32+cos(y)*.18,cos(y)*.32-sin(y)*.18,1.25]);F.glow.push({p,c:[1,.93,.78],r:.5,a:.9,min:4,far:220},{p,c:[1,.98,.92],r:.16,a:1,min:2,far:220})}
  ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused)paint0(t,S,view,mode,video)};
 // the Porsche's engine only while somebody is in it: silent while it stands empty on the square, idling once Eli is in, and off when he gets out at
 // Altair's kerb (nobody else's engine is heard off the road). The race's own sound, and Altair's hum at the kerb
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const inIt=RIDER.who.eli!==NONE;
  if(W.ph==='walk')liveGain.gain.setTargetAtTime(inIt?W.beat==='scarf'?.5:.36:0,audio.currentTime,inIt?.4:.15);
  else if(W.ph==='home'||W.ph==='after')liveGain.gain.setTargetAtTime(W.ph==='home'&&inIt?.4:0,audio.currentTime,.5);noiseTick()};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none')return;begin0(d);silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
// the player's car standing at its place in the fan, nobody in it; the racers hidden (their cars stand as CARS until the scarf)
function hold(r){if(W.ph==='walk')Object.assign(r,{s:FAN.eli[0],x:FAN.eli[1],yaw:FAN.eli[2],v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,boost:1});
 if(W.ph==='walk')for(const o of r.o){o.s=-1e4;o.v=0}}
function peopleStep(h){doorsStep(h);for(const p of PEOPLE_ON){if(p.hide)continue;
 // in or out of a seat; down off the column's steps (Leo)
 if(p.ride){rideStep(p,h);faceStep(p,h,W.t);continue}
 // motion-player: he steps down, a riser (17 cm) with each footfall, the drop just after the foot lands, by his legs' own phase (audit-npc 11: it was
 // a steady 0.55 m/s slide under a flat walk, his feet floating over and sinking through the stone); standing still more than a second, the old slide
 if(p.z0!==undefined&&p.down){const g=groundZ(p.s,p.x),ph=p.ph&&p.ph.walk||0,dph=p.lph==null?0:max(0,ph-p.lph);p.lph=ph;
  if(dph>0){p.still=0;const f=(ph*2)%1;p.z0=max(g,p.z0-.17*(f<.35?sin(PI*f/.35):0)*2*dph/.223)}
  else if((p.still=(p.still||0)+h)>1)p.z0=max(g,p.z0-h*.55);
  if(p.z0<=g+.001){p.z0=undefined;p.down=0;p.lph=null}}
 if(p===W.eli&&!p.auto){if(p.aim&&(W.talking||W.busy)){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}else npcCoast(p,h);eliClip(p,h);faceStep(p,h,W.t)}else stepPerson(p,h,W.t)}}   // motion-npc: an eased, capped turn (../shared/npcwalk.js)
// motion-player: his legs are npcLegs (../shared/npcwalk.js) on one phase for walk and run (they were two clocks cross-faded: the legs scissored
// halfway), by the speed his body really moves at, the stop on to the passing pose, the standing turn stepped
function eliClip(p,h){const I=RIDER.who[p.model].I;npcLegs(p,h,I,p.talk&&I.clips.talk?'talk':'stand',8);for(const k of ['stand','talk'])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}

// ----- where each step begins -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();fanCars();blocks();
 if(id==='leo-plaza'){W.ph='walk';RIDER.who.eli=NONE;W.camA=0;hold(r);RDOOR.L=RDOOR.toL=0;W.open=W.t;W.bars=32/34;   // transitions (SA10): the first picture is the square (camera below), under Scorpio's bars
  // Bianca has driven the Porsche over from Orpheus (Scorpio ends with Eli off his black F4, here in the square): she gives him its keys, and he races in it
  // First the boys' texts from 11:20 (writing/saturday: boys-tonight) catch up with him, the helmet off; he may walk about and read them (the phone is on
  // until everyone goes to the cars)
  const texts=S&&!S.phone.delivered('boys-tonight')?wait(1400).then(()=>{S.phone.enabled=true;return S.phone.receiveScript('boys-tonight')}).then(()=>wait(1200)):Promise.resolve();
  if(S&&!S.flag('dlg.sat-car-or-bike')){W.bianca.a=PI*1.1;W.eli.a=.2;W.bianca.look=W.eli;
   texts.then(()=>{W.busy=true;W.eli.aim=W.bianca;W.eli.look=W.bianca;return wait(500)}).then(()=>talk('sat-car-or-bike',{with:['ELI','BIANCA'],cue(k,skip){if(k==='two-keys'&&!skip)twoKeys()}})).then(()=>{W.busy=false;W.eli.aim=null;W.eli.look=null;W.bianca.look=null;W.bianca.aim=W.leo;beat('aria')})}
  else beat('aria');return}
 if(id==='leo'){
  // straight to the scarf: everyone in, Bianca out in front
  W.ph='walk';RIDER.who.eli=ELIWHEEL;hold(r);for(const k of ['eli','aria','grant','coralie','alexander','gemma','scarlett','leo']){W[k].hide=1;if(CARS[k]){CARS[k].who=DRIVER[k];if(CARS[k].k==='bike')CARS[k].lean=0}}
  Object.assign(W.bianca,{s:21.5,x:-.2,a:PI,ghost:1,auto:1});Object.assign(SCARF,{on:1,held:W.bianca,u:0,landed:0});CARS.leo.go=1;CARS.leo.s+=45;CARS.leo.v=22;W.busy=true;setTimeout(()=>beat('scarf'),1600);return}
 if(id==='leo-after'){
  // everyone already at the kerb, still in their seats: the camera on the far pavement while they get out (outAtKerb), then on foot
  W.ph='home';W.out=1;W.hm=99;W.hb=1;begin0(true);clock=21.5;refTime=undefined;r.end=2.5;RIDER.who.eli=ELIWHEEL;
  for(const o of r.o){const T=slotOf(o.d.name.toLowerCase());Object.assign(o,{s:T.s,x:T.x,y:T.y,v:0,home:1,parked:1,slot:T,lean:0})}
  const T=slotOf('eli');Object.assign(r,{s:T.s,x:T.x,yaw:T.y,v:0,slot:T,parked:1,parkedAt:0});for(const k in CARS)CARS[k].show=0;
  // the riders have their helmets off already: nobody has seen them arrive
  toKerb();for(const k of ['gemma','scarlett'])bareOnBike(k);outAtKerb();return}}

// ----- cameras on foot -----
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};
function walkCam(){
 const e=W.eli,o=posOf(e),run=W.run&&e.v>2;
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 if(W.talking&&W.speaker){const p=W.speaker===e?(e.aim&&e.aim.s!==undefined?e.aim:null):W.speaker;if(p&&p.s!==undefined){
   const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=max(3.6,hypot(p.s-e.s,p.x-e.x)*1.1+1.6);
   // of the two sides, the one nearer where the camera is; outside Altair, always the street's side (never inside the wall)
   let sg=wrap(W.camA-dir)>0?1:-1;if(W.ph==='after'){const xa=m[1]-sin(dir+PI+.85)*R,xb=m[1]-sin(dir+PI-.85)*R;sg=xa<xb?1:-1}
   const ang=dir+PI+.85*sg;
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const z=groundZ(e.s,e.x);return {pos:at(m[0]-cos(W.tA)*R,m[1]-sin(W.tA)*R,z+1.75),look:at(m[0],m[1],z+1.3),f:40}}}
 W.tA=undefined;
 // fix-clipping: the eye comes in along the line from him when that line meets a block (the trees, the lamps, the kiosk, the news stand, the column's base,
 // a car) or, outside Altair, the wall; in at once, back out slowly (it had no test at all: the camera stood in trunks, posts, the pedestal and the club)
 const A=W.camA,d=[cos(A),sin(A)],z=groundZ(e.s,e.x),Dmax=run?4.6:3.9;let D=Dmax;
 for(let t=.3;t<=Dmax+.31;t+=.15)if(!camOpen(e.s-d[0]*t,e.x-d[1]*t)){D=max(.6,t-.35);break}
 const Dn=camEase(e,d,D,camOpen,{min:.6,v:e.v});void o;   // motion-eli: eased in, not snapped (walker.js camEase)
 return {pos:at(e.s-d[0]*Dn,e.x-d[1]*Dn,z+1.85+.25*(1-Dn/Dmax)),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,z+1.15),f:44+8*(1-Dn/Dmax)}}
function camOpen(s,x){if(s>sBack(8850)-4&&s<sBack(8950)+4&&x>ALT.wall-.3)return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.22&&s<s1+.22&&x>x0-.22&&x<x1+.22)return false;return true}
// the speech: on whoever speaks, from beside Eli; Leo from among the cars with a long lens; Eli getting in; then Bianca walking out through the fan; the scarf
function cineCam(){
 const C=W.cine;C.t+=1/60;const e=W.eli,sp=W.speaker,b=W.bianca;let v;
 if(C.shot==='bianca'||C.shot==='scarf'){
  // from low behind the Porsche, between the cars, the lamps on her
  const tgt=C.shot==='scarf'?add(SCARF.p,[0,0,.2]):headPos(b);v={pos:at(-10.5,.9,2.2),look:tgt,f:C.shot==='scarf'?24:34}}
 else if(C.shot==='walk')v=walkCam();
 else if(C.shot==='keys'){const m=KEYMID();v={pos:add(m,[0,0,.38]),look:add(m,[0,0,.12]),f:40};const d=sub(headPos(b),headPos(e)),n=hypot(d[0],d[1])||1,sd=[d[1]/n,-d[0]/n,0],L=W.lastCam&&W.lastCam.pos||add(m,sd),g=dot(sub(L,m),sd)>0?1:-1;v.pos=add(v.pos,mul(sd,1.7*g))}
 else if(C.shot==='gone'){v={pos:at(5,-3.6,1.6),look:at(60,-.5,.8),f:34}}
 // Eli getting into the Porsche: from in front of the fan, between his car and Coralie's, on his door
 else if(C.shot==='door'){v={pos:at(4.6,-3.0,1.55),look:at(-.4,-2.15,.95),f:38}}
 else if(sp===W.leo||!sp){const L=headPos(W.leo);v={pos:at(-1.5,3.2,2.1),look:L,f:sp===W.leo?14:24}}
 else{const H=headPos(sp),E=headPos(e),d=sub(H,E),n=hypot(d[0],d[1])||1,side=[d[1]/n,-d[0]/n,0];v={pos:add(add(E,mul(d,-.35)),add(mul(side,.9),[0,0,.15])),look:H,f:30}}
 // to a new shot: the camera moves over, more slowly the farther it goes (so a long move does not smear)
 if(W.cineFrom&&W.cineKey===(C.shot||sp&&sp.key)){}else{W.cineFrom=W.lastCam||v;W.cineKey=C.shot||sp&&sp.key;W.cineB=0;W.cineN=clamp(hypot(...sub(v.pos,W.cineFrom.pos))*6,40,130)}
 W.cineB=min(1,(W.cineB||0)+1/(W.cineN||40));return arcMix(W.cineFrom,v,sm(0,1,W.cineB))}
// to the kerb: from behind the car, round to the pavement opposite Altair, looking at the cars pulling in
function homeCam(args){
 // the kit's camera behind the car until it is slowing for its place; then over to the far pavement, opposite Altair, watching it pull in at the kerb
 const T=slotOf('eli'),kit={pos:args[0],look:args[1],f:args[2]},side={pos:at(T.s-11,-4.2,2.3),look:at(max(r.s,T.s-30)+3,(r.x+T.x)/2,1.1),f:44};
 if(sm(0,1,(15-r.v)/10)>.02||W.hb)W.hb=min(1,(W.hb||0)+1/150);let v=arcMix(kit,side,sm(0,1,W.hb||0));
 // everyone parked: in closer and lower, on the doors opening along the kerb (outAtKerb)
 if(W.outing||W.ob)W.ob=min(1,(W.ob||0)+1/75);if(W.ob)v=arcMix(v,{pos:at(T.s-5.8,2.0,1.75),look:at(T.s+1,7.3,1.0),f:44},sm(0,1,W.ob));
 // while a rider's helmet is still on in sight (outAtKerb): from beside the Porsche's nose, back along the kerb, the motorcycles behind the camera
 W.lb=clamp((W.lb||0)+(W.lookBack?1:-1)/85);if(W.lb>0)v=arcMix(v,{pos:at(T.s+2.5,3.6,1.7),look:at(T.s-9,7.4,1.0),f:44},sm(0,1,W.lb));return v}
// ----- over the picture off the road: what E does, the bars while somebody speaks, the time when it moves on -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',(W.ph==='walk'||W.ph==='after')&&!W.cine);
 const bars=W.talking||W.cine||W.ph==='home'?1:W.open!=null&&W.t-W.open<1.3?32/34:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&W.t<8&&!W.talking&&W.beat==='aria'){ctx.save();ctx.globalAlpha=sm(1,2,W.t)*(1-sm(6.5,8,W.t));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 if(W.ph==='home')captions(r)}
