// ---------- TAURUS: the road inland, the vineyard on foot, one lap of the estate road, and the table after it. One page, one picture: no cut and no black ----------
// The words are in ../../writing/saturday (sat-grant, sat-empty-chair, sat-alexander, sat-boots, sat-sinclair, sat-when-finished, and road: taurus for the radio).
// Steps of Saturday (../../systems/saturday.js): vineyard-road (the drive), vineyard (on foot), taurus (the race), taurus-after (on foot, then the day's end card for now).
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const PACE=900;                                           // how much a bend slows Grant, see corner in ROUTE
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.taurus)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[]};
const REPEAT=(window.Sign13Data&&Sign13Data.repeat)||{};
const TINT={CORALIE:'#5fb7b0',GRANT:'#e8c37a',ELI:'#ffb3a3',ALEXANDER:'#9fd0ff'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause, and may do something
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue==='grant-cake')S.cakeAt=t;t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- sounds of the place: wind in the vines, now and then a bird -----
let WIND=null;
function vineWind(level){if(!audio)return;try{if(!WIND){const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),w=b.getChannelData(0);let z=0;for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.03;w[i]=z*2.2}
 n.buffer=b;n.loop=true;const g=audio.createGain(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.4;g.gain.value=0;n.connect(f);f.connect(g);g.connect(masters);n.start();WIND=g}
 WIND.gain.setTargetAtTime(level,audio.currentTime,1.2)}catch(e){}}

// ----- the story: who is where, what is said, what the player is asked to do -----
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
// what is happening: drive, park, walk, torace, race, home, after
const W={ph:STORY?'none':'race',t:0,eli:null,coralie:null,grant:null,alex:null,sinclair:null,boots:null,talking:false,busy:false,said:{},prompt:'',label:null,camA:-PI/2,cam:null,camT:0,fromCam:null,blend:1,
 goal:'',beat:'',seq:0};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): in to the vineyard's parking, every scripted beat on foot (W.busy: the
// chair and the talks at the table, Sinclair, the boots, into the cars, the case back to his place), the drive to the line, the finish and the way
// back into the bays, and Grant's lines by the cars (until "Take the case"). The drive and walking about are the player's.
// undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='walk')return !!W.busy;
 if(p==='after')return !!W.busy||W.beat!=='case';
 return p==='park'||p==='torace'||p==='home'};
const byName=n=>({ELI:W.eli,CORALIE:W.coralie,GRANT:W.grant,ALEXANDER:W.alex,SINCLAIR:W.sinclair,BOOTS:W.boots})[n];
const NONE={I:{neck:[0,0,0]}};let ELIDAY=null;
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
// a conversation: everybody in it looks at whoever speaks; the camera finds the two who matter
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;W.talkId=typeof id==='string'?id:'';
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p&&!q.fixLook)q.look=p;if(!p.fixLook)p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
function talkLines(lines,opts){return talk(lines.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts)}
// a line said again (the script's `again` lines), one after another each time
function again(id,opts){const R=REPEAT[id]||[];if(!R.length)return Promise.resolve();const k='rep.'+id,n=STORY?STORY.S.flag(k)||0:0;if(STORY)STORY.S.flag(k,n+1);return talk([R[n%R.length]],opts)}

// ----- getting there: the county road inland, Coralie ahead, the gate, the drive up through the vines, the yard -----
const ARRIVE={red:[[-100,1.8],[-72,1.4],[-58,-2.6],[-46,-9.4],[-36,-14.4],[-24,-16.4],[-16.4,-17.0],[-12.8,-18.6],[-12.1,-20.4],[-12.0,-21.6]],
 turbo:[[-100,1.8],[-72,1.4],[-56,-2.2],[-44,-8.8],[-32,-13.6],[-20,-15.6],[-12.6,-16.0],[-9.4,-17.4],[-8.7,-19.8],[-8.6,-21.6]]};
// a path of [s, x] points, sampled every 10 cm: s, x and heading at each, and its length
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0;while(i<out.length-2&&L[i+1]<d)i++;const q=clamp((d-L[i])/max(1e-6,L[i+1]-L[i])),A=out[i],B=out[i+1];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}
function follow(c,P,h,vmax,endA=-PI/2){const left=P.len-c.d,v=min(max(vmax,c.v-6*h),c.v+3*h,sqrt(2*3.2*max(0,left)));c.v=max(0,v);c.d=min(P.len,c.d+c.v*h);const [s,x,a]=P.at(c.d);return [s,x,c.d>P.len-1.6?a+wrap(endA-a)*sm(P.len-1.6,P.len,c.d):a,left<.05]}

// ----- everyone on foot at the vineyard -----
function cast(){
 if(W.eli)return;
 W.eli=person('v_eli',YD.bay.red[0]-1.5,YD.bay.red[1]+.9,PI*.9,{player:1});
 W.coralie=person('v_coralie',YD.bay.turbo[0]+1.5,YD.bay.turbo[1]+.9,PI*.1,{speed:1.45});
 W.grant=person('v_grant',0,0,PI,{carve:1});seatAt(W.grant,'grant');
 W.alex=person('v_alexander',68,-24,PI,{hide:1,speed:1.25});
 W.sinclair=person('v_sinclair',YD.sinclair[0],YD.sinclair[1],-PI*.62,{box:1});
 W.boots=person('v_boots',YD.boots[0],YD.boots[1],PI,{want:'under',ghost:1});W.boots.w={under:1};
 blocks()}
// the walk: keys move Eli about the camera's view; Shift runs. Returns how far he went
function walk(h){
 const p=W.eli,a=action;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||p.sitting||p.once||!n){p.v=ease(p.v,0,10,h);if(!W.talking)p.want='stand';return 0}
 const dir=W.camA+atan2(sd,f),run=!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 // never boxed in: from a spot he may not be in, any step is allowed
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;W.run=run;return m}
const near=(p,s,x,r)=>hypot(p.s-s,p.x-x)<r;
const door=(p,bay)=>near(p,bay[0]-1.45,bay[1]+.6,2.3)||near(p,bay[0]+1.45,bay[1]+.6,2.3);
// what E does where Eli stands now
function offer(){
 const e=W.eli,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy||e.once)return;
 const say=(txt,fn)=>{W.prompt=txt;W.act=fn};const bs=besideSeat('eli');
 if((b==='arrive'||b==='back')&&!e.sitting&&near(e,bs[0],bs[1],1.9))say('Sit down',()=>beat(b==='arrive'?'sit':'sit2'));
 else if(b==='chair'&&e.sitting)say('The empty chair',()=>beat('chair-talk'));
 else if((b==='barn'||b==='back')&&!e.sitting&&near(e,W.sinclair.s,W.sinclair.x,2.7))say(said('sat-sinclair')?'Miss Sinclair':'Miss Sinclair',()=>beat('sinclair-talk'));
 else if((b==='barn'||b==='back')&&!e.sitting&&near(e,YD.boots[0]-1.3,YD.boots[1]+.6,2.2))say('The boots',()=>beat('boots-talk'));
 else if((b==='barn'||b==='back')&&!e.sitting&&near(e,W.alex.s,W.alex.x,2.2)&&said('sat-alexander'))say('Alexander',()=>beat('alex-again'));
 else if((b==='barn'||b==='back')&&!e.sitting&&near(e,W.grant.s,W.grant.x,2.6))say('Grant',()=>beat('grant-again'));
 else if(b==='case'&&near(e,CASE.s,CASE.x,2.4))say('Take the case',()=>beat('take'))}
// the order of things on foot. Each beat sets who goes where and what the player is asked
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,c=W.coralie,g=W.grant,al=W.alex,sc=W.sinclair;W.beat=id;
 if(id==='arrive'){
  objective('The table under the oaks');c.look=null;walkTo(c,[[-6.2,-24.6],[1.5,-27.6],[10.5,-32.2],[16.0,-31.7],besideSeat('coralie')],null);
  const go=setInterval(()=>{if(W.beat!=='arrive'&&W.beat!=='sit'){clearInterval(go);return}if(!c.go&&!c.sitting){clearInterval(go);sitDown(c,'coralie')}},200)}
 if(id==='sit'||id==='sit2'){W.busy=true;W.prompt='';const [s,x,a]=YD.seat.eli;
  // into the place: a step to the chair, turned to the table, and down
  for(let i=0;i<30&&(hypot(e.s-s,e.x-x)>.04||abs(wrap(e.a-a))>.05);i++){e.s=mix(e.s,s,.25);e.x=mix(e.x,x,.25);e.a+=wrap(a-e.a)*.3;e.v=.4;await wait(30)}
  e.v=0;await new Promise(res=>sitDown(e,'eli',res));W.camA=-PI/2;
  if(id==='sit'){if(!c.sitting){for(let i=0;i<60&&!c.sitting;i++)await wait(150)}await wait(300);await grantTalk()}
  else await finishedTalk()}
 if(id==='chair-talk'){W.busy=true;e.faceTo=[-.5,.25];e.fixLook=1;e.look=null;
  await talk('sat-empty-chair',{with:['ELI','GRANT']});e.faceTo=null;e.fixLook=0;
  // Alexander comes up past the barn, in the middle of a story
  al.hide=0;Object.assign(al,{s:50,x:-47.5,a:PI,speed:1.5});walkTo(al,[[38.4,-47],[35.5,-37],[29,-33.2],[24.6,-32.4]],e);
  for(let i=0;i<60&&!near(al,24.6,-32.4,12);i++)await wait(100);
  await talk('sat-alexander',{with:['ELI','CORALIE','ALEXANDER']});
  for(let i=0;i<40&&al.go;i++)await wait(100);al.aim=e;
  await wait(500);await new Promise(res=>standUp(e,res));W.busy=false;W.camA=PI*.25;objective('The barn');beat('barn')}
 if(id==='sinclair-talk'){W.busy=true;sc.aim=e;e.a=atan2(sc.x-e.x,sc.s-e.s);if(said('sat-sinclair')){await again('sat-sinclair',{with:['ELI','SINCLAIR']});W.busy=false;beat(W.after||'back');return}
  await talk('sat-sinclair',{with:['ELI','SINCLAIR']});W.busy=false;sc.aim=-PI*.62;W.after='back';objective('Back to the table');beat('back')}
 if(id==='boots-talk'){W.busy=true;e.a=atan2(YD.boots[1]-e.x,YD.boots[0]-.4-e.s);e.fixLook=1;e.look={pos:[YD.boots[1],YD.boots[0]-.3,YZ+.2]};
  const B=W.boots;W.boots.talkAt=1;
  if(said('sat-boots'))await again('sat-boots',{with:['ELI']});
  else await talk('sat-boots',{with:['ELI'],cue(k){if(k==='wrench'){B.want='reach';setTimeout(()=>{B.want='under'},2600)}}});
  e.fixLook=0;e.look=null;W.busy=false;beat(said('sat-sinclair')?'back':'barn')}
 if(id==='alex-again'){W.busy=true;e.a=atan2(al.x-e.x,al.s-e.s);await again('sat-alexander',{with:['ELI','ALEXANDER']});W.busy=false;beat(said('sat-sinclair')?'back':'barn')}
 if(id==='grant-again'){W.busy=true;e.a=atan2(g.x-e.x,g.s-e.s);await again('sat-grant',{with:['ELI','GRANT']});W.busy=false;beat(said('sat-sinclair')?'back':'barn')}
 if(id==='race'){W.busy=true;objective('');toRace()}
 if(id==='take'){W.busy=true;W.prompt='';CASE.on=0;e.hold=1;e.want='stand';if(S)S.flag('taurus.case',1);objective('');
  // with the case, back along the table to his place: he puts it down beside his plate and sits. The next page (cake, half an hour on) finds it there and him in his chair
  await wait(1100);const [bs,bx]=besideSeat('eli');
  for(let i=0;i<260&&hypot(e.s-bs,e.x-bx)>.06;i++){const d=hypot(bs-e.s,bx-e.x),st=min(d,1.25*.03);e.a+=wrap(atan2(bx-e.x,bs-e.s)-e.a)*.3;e.s+=(bs-e.s)/d*st;e.x+=(bx-e.x)/d*st;e.v=d>.2?1.25:.4;await wait(30)}
  const [s0,x0,a0]=YD.seat.eli;for(let i=0;i<20&&abs(wrap(a0-e.a))>.05;i++){e.a+=wrap(a0-e.a)*.3;e.v=.3;await wait(30)}e.v=0;await wait(250);
  e.hold=0;Object.assign(CASE,{on:1,s:20.35,x:-29.62});CASE.p=[CASE.x,CASE.s,YZ+YD.table.top];CASE.a=-PI/2;await wait(500);
  for(let i=0;i<30&&(hypot(e.s-s0,e.x-x0)>.04||abs(wrap(e.a-a0))>.05);i++){e.s=mix(e.s,s0,.25);e.x=mix(e.x,x0,.25);e.a+=wrap(a0-e.a)*.3;e.v=.4;await wait(30)}
  e.v=0;await new Promise(res=>sitDown(e,'eli',res));await wait(1400);W.busy=false;if(S){S.time.advanceTo('16:30');S.goal()}}}
async function grantTalk(){
 const e=W.eli,g=W.grant,c=W.coralie;W.busy=true;g.look=e;e.look=g;
 await talk('sat-grant',{with:['ELI','CORALIE','GRANT'],cue(k,skip){
  if(k==='eats'){g.carve=0;e.eat=1;setTimeout(()=>{e.eat=0},skip?0:3400);GLASS.on=1;BOTTLE.on=1}
  if(k==='label'){BOTTLE.turn=1;e.faceTo=[.35,.35];setTimeout(()=>{e.faceTo=null},skip?0:1500)}}});
 e.eat=0;W.busy=false;objective('');beat('chair')}
async function finishedTalk(){
 const e=W.eli,g=W.grant,al=W.alex;W.busy=true;
 if(!near(al,24.6,-32.4,1.5))walkTo(al,[[24.6,-32.4]],e);
 g.carve=1;
 await talk('sat-when-finished',{with:['ELI','GRANT','ALEXANDER','CORALIE'],cue(k,skip){
  if(k==='grant-finishes'){g.carve=0;g.eat=1;W.watch=g;setTimeout(()=>{g.eat=0;W.watch=null},skip?0:4200)}}});
 g.eat=0;W.watch=null;beat('race')}
// Hank's case: on the table at Grant's end once the race is over
function placeCase(){Object.assign(CASE,{on:1,s:16.55,x:-30.05,a:PI/2});CASE.p=[CASE.x,CASE.s,YZ+YD.table.top];CASE.a=-PI/2}
const GLASS={on:0},BOTTLE={on:0,turn:0};

// ----- the cars: where they stand in each part of the afternoon -----
function lot(){
 Object.assign(CARS.red,{show:1,s:YD.bay.red[0],x:YD.bay.red[1],a:-PI/2,who:null,road:0});Object.assign(CARS.turbo,{show:1,s:YD.bay.turbo[0],x:YD.bay.turbo[1],a:-PI/2,who:null,lot:1,road:0});
 Object.assign(CARS.grant,{show:1,s:YD.bay.grant[0],x:YD.bay.grant[1],a:-PI/2,who:null,lot:1,road:0});blocks()}
// the player's car (the kit's) standing in a bay: nobody at the wheel
function parkMe(bay,a=-PI/2){Object.assign(r,{s:bay[0],x:bay[1],yaw:a,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0});RIDER.who.eli=NONE}
function hideRivals(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0}}

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;
 if(id==='vineyard-road'){W.ph='drive';CARS.red.show=0;Object.assign(r,{s:-1440,x:1.8,v:14,yaw:0});cast();lot();CARS.red.show=0;
  Object.assign(CARS.turbo,{show:1,s:-1405,x:1.8,a:0,v:14,who:'coralie',lot:0,road:1,roll:0});W.eli.hide=W.coralie.hide=1;RT.music=0;W.open=0;objective('Follow Coralie to the vineyard');blocks();return}
 cast();lot();
 if(id==='vineyard'){W.ph='walk';CARS.red.show=0;parkMe(YD.bay.red);W.camA=wrap(W.eli.a);objective('The table under the oaks');setTimeout(()=>beat('arrive'),400)}
 if(id==='taurus'){W.ph='walk';CARS.red.show=0;parkMe(YD.bay.red);seatAt(W.coralie,'coralie');seatAt(W.eli,'eli');W.alex.hide=0;Object.assign(W.alex,{s:24.6,x:-32.4,a:-PI/2});W.camA=-PI/2;setTimeout(()=>beat('race'),300)}
 if(id==='taurus-after'){CARS.red.show=1;goHome(true)}}
// the drive and the turn into the yard: Coralie ahead, waiting a little if he falls back, slower at the gate and in the yard
function coralieWants(s){return s<A.gate-170?25:s<A.gate+30?mix(25,8.5,sm(A.gate-170,A.gate-40,s)):s<-170?mix(8.5,15,sm(A.gate+30,A.gate+80,s)):mix(15,9,sm(-170,-110,s))}
function driveStep(r,h,a){
 const S=STORY&&STORY.S,C=CARS.turbo;
 if(W.ph==='drive'){
  // he follows her: close behind he cannot go faster than she does
  const want={...a},gap=C.s-r.s;if(r.v>27)want.gas=0;if(gap<24&&r.v>C.v+.5)want.gas=0;if(gap<14&&r.v>C.v+1.5){want.brake=1;want.boost=0}if(r.s<-1430)want.gas=1;step0(r,h,want);if(gap<9)r.v=min(r.v,C.v+.3);r.v=min(r.v,29);hideRivals();veraStep(h);
  if(!W.cp){const gap=C.s-r.s,v=coralieWants(C.s)*(gap>60?.65:gap>40?.85:gap<22?1.12:1);C.v=clamp(C.v+h*clamp((v-C.v)*1.2,-7,4),0,31);C.s+=C.v*h;C.roll+=C.v*h;C.x=ease(C.x,1.8,1,h);C.a=ease(C.a,0,4,h);C.brake=C.v>v+1.5?1:0;
   if(C.s>-104){W.cp={d:0,v:C.v,P:trail([[C.s,C.x],...ARRIVE.turbo])};C.road=0}}
  else herPark(h);
  if(estate(r.s))dustFrom('me',at(r.s,r.x),heading(r.s)+r.yaw,r.v,envT);if(estate(C.s)&&C.v>3)dustFrom('her',at(C.s,C.x),heading(C.s)+C.a,C.v,envT);
  if(r.s>A.gate-40&&!W.said.gate){W.said.gate=1;if(S)S.time.advanceTo('14:57')}
  if(r.s>-106){W.ph='park';W.me={d:0,v:r.v,P:trail([[r.s,r.x],...ARRIVE.red])};W.parkT=0;W.camFrom=W.lastCam;W.blend=0;objective('')}
  return}
 // into the yard: both cars along their paths, the camera rising off the drive to look down at the parking
 W.parkT+=h;veraStep(h);const [s,x,ya,done]=follow(W.me,W.me.P,h,8.5);Object.assign(r,{s,x,yaw:ya,v:W.me.v,turn:0,vel:0,roll:0,skid:0,rpm:900+W.me.v*120});r.time+=h;hideRivals();
 if(W.me.v>3)dustFrom('me',at(r.s,r.x),heading(r.s)+r.yaw,W.me.v,envT);
 const herDone=W.cp?herPark(h):false;W.blend=min(1,W.blend+h/3.2);
 if(done&&herDone&&!W.parked){W.parked=1;blocks();parkMe(YD.bay.red);
  const e=W.eli;e.hide=0;W.coralie.hide=0;Object.assign(e,{s:YD.bay.red[0]-1.45,x:YD.bay.red[1]+1.0,a:PI*.15});Object.assign(W.coralie,{s:YD.bay.turbo[0]-1.45,x:YD.bay.turbo[1]+1.0,a:PI*.1});
  W.camA=PI*.18;W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;
  if(S)S.goal();setTimeout(()=>beat('arrive'),900)}}
function herPark(h){if(!W.cp)return false;const C=CARS.turbo,[cs,cx,ca,dn]=follow(W.cp,W.cp.P,h,9);C.roll=(C.roll||0)+hypot(cs-C.s,cx-C.x);C.s=cs;C.x=cx;C.a=ca;C.v=W.cp.v;C.brake=W.cp.v<3?1:0;if(dn&&!W.cpDone){W.cpDone=1;C.who=null;C.lot=1;C.brake=0;blocks()}return !!W.cpDone}
// from the table to the line: Grant and Eli get up, the camera goes up and out over the vines, the two cars are taken to the line meanwhile,
// and it comes back down behind them
function toRace(){W.ph='torace';W.prompt='';W.act=null;W.camFrom={...W.lastCam};W.blend=0;W.tr=0;
 standUp(W.grant);if(W.eli.sitting)standUp(W.eli);
 if(STORY){const S=STORY.S;if(S.mission.step().id==='vineyard')S.goal();W.label={t0:W.t+2.8,text:'',sub:S.time.label()}}}
// the race is over: both cars have stopped beyond the line, beside the barn. They turn round into the yard and stop by the oaks; the camera watches from the yard
const HOME={me:[[40.5,-11.6]],him:[[47.5,-8.4]]};
function goHome(direct){
 W.ph='home';W.hm=0;W.direct=direct;FEAT.recover=false;W.camFrom={...(W.lastCam||{pos:at(20,-20,3.5),look:at(40,-10,1),f:42})};W.blend=0;W.homeFrom=null;
 if(STORY&&!direct)STORY.S.goal();
 if(direct){placeAfter();return}
 const G=r.o[0],loc=v=>v.s-finish;
 const way=(o,end,dx)=>{const l=min(loc(o),70);return trail([[loc(o),o.x],[l+4.5,o.x-1.2],[l+7,-2.6+dx],[l+5.5,-7.6+dx],[l,-11.0+dx],[end[0]+7,end[1]+.2],end])};
 W.hmMe={d:0,v:r.v,P:way(r,HOME.me[0],0)};W.hmHim={d:0,v:0,P:way(G,HOME.him[0],1.2)};
 Object.assign(CARS.grant,{show:1,who:'grant',lot:0,road:1,s:loc(G),x:G.x,a:0,roll:0});hideRivals();RIDER.who.eli=ELIDAY;
 cast();CARS.red.show=0;W.eli.hide=W.grant.hide=1;standAt()}
function homeStep(r,h){
 const T=CARS.grant;if(W.direct)return;
 const [s,x,a,done]=follow(W.hmMe,W.hmMe.P,h,6.5,PI);Object.assign(r,{s,x,yaw:a,v:W.hmMe.v,vel:0,turn:0,skid:0,rpm:900+W.hmMe.v*110});if(W.hmMe.v>3)dustFrom('me',at(s,x),heading(s)+a,W.hmMe.v,envT);
 let himDone=true;if(W.hm>1.2){const q=follow(W.hmHim,W.hmHim.P,h,6.5,PI);T.roll=(T.roll||0)+hypot(q[0]-T.s,q[1]-T.x);T.s=q[0];T.x=q[1];T.a=q[2];T.road=T.s>-2&&q[1]>-3?1:0;himDone=q[3];T.brake=W.hmHim.v<2?1:0}else himDone=false;
 if(done&&himDone&&!W.placed){W.placed=1;W.placedAt=W.hm;placeAfter()}}
// the others where they wait out the race: Coralie at her place, Alexander standing by the table
function standAt(){const c=W.coralie,al=W.alex;if(!c.sitting)seatAt(c,'coralie');Object.assign(al,{hide:0,s:24.6,x:-32.4,a:-PI/2,go:null,aim:null,look:null,want:'stand'})}
function placeAfter(){
 cast();lot();CARS.red.show=0;CARS.grant.lot=1;Object.assign(CARS.grant,{show:1,who:null,road:0,s:HOME.him[0][0],x:HOME.him[0][1],a:PI,brake:0});parkMe(HOME.me[0],PI);RIDER.who.eli=NONE;
 // out of the cars: Eli by his door, Grant by his
 const e=W.eli,g=W.grant;if(g.sitting){g.sitting=0;delete SEATED.grant}if(e.sitting){e.sitting=0;delete SEATED.eli}
 Object.assign(e,{s:HOME.me[0][0]+.4,x:HOME.me[0][1]+1.45,a:PI*.85,hide:0,aim:null,once:null});Object.assign(g,{s:HOME.him[0][0]+.4,x:HOME.him[0][1]+1.45,a:-PI*.8,go:null,aim:null,look:e,hide:0,once:null,carve:0,eat:0});
 standAt();hideRivals();placeCase();blocks()}
async function afterTalk(){
 const g=W.grant,e=W.eli;
 // they say it by the cars, as they get out: nobody waits half a minute for a walk; then Grant goes back to the table, to the end where the case is, and Eli follows
 await wait(600);W.busy=true;g.aim=e;g.look=e;e.look=g;e.a=atan2(g.x-e.x,g.s-e.s);
 const won=STORY?STORY.S.flag('taurus.won'):1;
 await talkLines(won?RADIO.won:RADIO.lost,{with:['ELI','GRANT']});
 W.busy=false;g.look=null;e.look=null;objective('Take the case');W.beat='case';
 e.a=atan2(CASE.x-e.x,CASE.s-e.s);W.camFrom={...W.lastCam};W.blend=0;W.camA=wrap(e.a);   // he turns to the table, and the camera comes round behind him
 walkTo(g,[[g.s-4,-14],[30,-22],[24.0,-28.3],[17.2,-28.4]],{s:CASE.s,x:CASE.x})}

// ----- the race -----
// Grant: steady and unhurried, he does not like to be followed. Until the cake is mentioned; then he goes noticeably faster
function drive(r,h){
 const [G]=r.o;if(!G)return;const d=G.d,gap=G.s-r.s,cake=r.cakeAt!==undefined&&r.clock>r.cakeAt;
 let p=cake?1.04:.985;if(!cake&&gap<-6)p=mix(.99,1.03,sm(6,60,-gap));if(!cake&&gap>50)p=mix(p,.955,sm(50,140,gap));
 const tight=.05*sm(.02,.04,abs(heading(G.s+16)-heading(G.s-2))/18);d.pace=p-tight;d.push=cake?1:.97;   // racing: the fair AI reads only push (share of his own limits)
 // he keeps to the middle of the road when Eli is close behind
 r.block=r.block||{t:0,x:.4};const b=r.block;b.t-=h;
 if(gap>6&&gap<26&&b.t<=0&&abs(r.x-G.x)>.9){b.x=clamp(r.x*.75,-2.2,2.2);b.t=4.2}if(gap<=4||gap>45)b.x=.4;d.lane=ease(d.lane,b.x,1.1,h);d.amp=gap<45&&gap>4?.1:.3;d.near=gap>0?5.4:9}
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
function radio(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;speak(r,l);return}
 if(r.s<160&&r.pend!=='near'&&r.pend!=='pass')return;   // at the lights he is a car ahead: 'stay back there', then the pass
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;
 RT.opponents[0].home=RT.opponents[0].lane;
 ELIDAY=RIDER.who.eliday||RIDER.who.eli;if(RIDER.who.eliday)RIDER.who.eli=ELIDAY;
 raceStep=(r,h,a)=>{
  W.t+=h;const S=STORY&&STORY.S;
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end){drive(r,h);if(r.clock>.3)radio(r)}step0(r,h,a);
   if(r.clock>.2){if(estate(r.s))dustFrom('me',at(r.s,r.x),heading(r.s)+r.yaw,r.v,envT);const G=r.o[0];if(G&&G.s>-50)dustFrom('him',at(G.s,G.x),heading(G.s)+G.y,G.v,envT)}
   if(r.end&&STORY&&r.end>2.5)r.end=2.5;   // chain-check: held under the kit's 5.3 s depart(), which left the story (a big win, or Space/Enter after the line)
   if(r.end&&STORY&&!W.ended){W.ended=1;W.endT=W.t;W.gapEnd=r.o[0].s-r.s;S.flag('taurus.won',r.won?1:0);S.flag('taurus.time',+r.finishTime.toFixed(2));W.won=r.won}
   if(r.end&&STORY&&r.still>.4&&(r.o[0].still>.2||W.t-W.endT>9)&&!W.homeT){W.homeT=1;goHome(false)}
   if(W.ph==='race'&&STORY)peopleStep(h);
   return}
  r.end=0;
  if(W.ph==='drive'||W.ph==='park'){driveStep(r,h,a);peopleStep(h);return}
  if(W.ph==='home'){r.end=2.5;W.hm+=h;homeStep(r,h);if(W.direct&&!W.placed){W.placed=1;W.placedAt=0}peopleStep(h);
   if(W.placed&&W.hm>W.placedAt+(W.direct?1.5:1.2)&&!W.walkOn){W.walkOn=1;W.ph='after';W.camA=wrap(W.eli.a);W.camFrom={...W.lastCam};W.blend=0;afterTalk()}return}
  if(W.ph==='torace'){W.tr+=h;peopleStep(h);if(W.tr>2.0&&!W.gridded){W.gridded=1;CARS.grant.show=0;CARS.red.show=0}if(W.tr>3.6&&!W.raceOn){W.raceOn=1;startRace()}return}
  // on foot
  if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
  walk(h);peopleStep(h);offer()};
 // the camera: the kit's behind the car while driving and racing; on foot, behind Eli and a little above, turning after him
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='walk'||ph==='after'||ph==='home'&&W.direct)v=walkCam();
  else if(ph==='park')v=parkCam(args);
  else if(ph==='home')v=homeCam(args);
  else if(ph==='torace')v=toRaceCam();
  else if(ph==='race'&&clock<RT.fly+3.4&&W.camFrom)v=arcMix({...W.camFrom,turn:1},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(clock-RT.fly)/3.4));
  // transitions: the drive opens on the Cancer page's last picture (its awayCam 'up'), as this road takes it: 34 m behind his car and 10.8 m to its left, 24 m up,
  // looking 150 m on down the road and 22 m to its right, Coralie's car ahead; then down to the car camera in 3.2 s from when the picture is shown
  else if(ph==='drive'&&W.open!==undefined&&W.open<1){const J=STORY&&STORY.S.join;if(!(J&&J.arriving&&!J.released))W.open=min(1,W.open+1/60/3.2);
   v=arcMix({pos:at(r.s-34,r.x-10.8,24),look:at(r.s+150,r.x+22.2,2),f:50},{pos:args[0],look:args[1],f:args[2]},sm(0,1,W.open))}
  if(v){if(W.blend<1&&W.camFrom&&(ph==='walk'||ph==='after')){v=arcMix(W.camFrom,v,sm(0,1,W.blend))}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 // in the countdown the kit fades in from black and shows the road's name: here the picture is already there, so neither; Grant's words on the grid instead
 movie=t=>{const f=sm(19.55,20.86,t);const b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
  const q=t-RT.fly;let at_=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at_&&q<at_+n)line(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 raceUI=(S,t)=>{ui0(S,t);captions(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'&&!(r.end&&W.homeT))return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 // the engine only while somebody drives; the wind in the vines always, louder on foot
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race'||W.ph==='drive'||W.ph==='park'||W.ph==='home';if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25);vineWind(W.ph==='race'?.05:.14)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;CARS.grant.show=0;CARS.red.show=0;RIDER.who.eli=ELIDAY;RT.music=1;
 // at the table: Coralie in her place, Alexander standing; Grant and Eli in their cars
 standAt();W.eli.hide=1;W.grant.hide=1;if(W.grant.sitting){W.grant.sitting=0;delete SEATED.grant}if(W.eli.sitting){W.eli.sitting=0;delete SEATED.eli}W.eli.once=W.grant.once=null;
 W.camFrom={...W.lastCam};begin0(false);r.clock=0;FEAT.recover=true}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p===W.eli){eliStep(p,h);continue}stepPerson(p,h,W.t)}}
// Eli's own steps: the keys move him (walk()); here his clip, his turn to whoever he talks to, and his face
function eliStep(p,h){const I=RIDER.who[p.model].I;if(p.aim&&W.talking&&!p.sitting){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tg-p.a)*min(1,h*4)}clips(p,h,I);faceStep(p,h,W.t)}

// ----- the camera on foot, and on the way between -----
// can the camera stand here: in the yard, not in a wall, a tree or a car standing tall (it is above the tables and chairs)
function open(s,x){if(!inRect(s,x,[-60,80],[-3,-66]))return false;for(const [s0,s1,x0,x1] of CAMB())if(s>s0-.35&&s<s1+.35&&x<x0+.35&&x>x1-.35)return false;return true}
const CAMB=()=>BLOCK.filter(b=>!(b[1]-b[0]<.6&&b[2]-b[3]<.6)&&!(b===BLOCK[0]))
// nothing solid between two points (for the camera: it never looks through a wall)
function clearLine(a,b){for(let k=1;k<12;k++){const q=k/12,s=mix(a[0],b[0],q),x=mix(a[1],b[1],q);for(const [s0,s1,x0,x1] of WALLS())if(s>s0&&s<s1&&x<x0&&x>x1)return false}return true}
const WALLS=()=>BLOCK.filter(b=>(b[1]-b[0])*(b[2]-b[3])>.4&&!(b[1]-b[0]<1.3&&b[2]-b[3]<1.3)).slice(0);
// continuity (24 Dec): is a point in the leaves of a vine row (land.js vinesB: the rows of each block, ROW apart across it, inside its headland,
// where vines grow and not within 9 m of a road; the canopy .5 m to 1.95 m up, a little wider than its .27 m each side)
function inVines(x,y,z){if(typeof VBLK!=='function'||typeof vin!=='function'||typeof TAURUS_LAND==='undefined')return false;
 const B=VBLK(floor((x-1.3)/VB.W),floor(y/VB.H)),h=VB.head;if(x<B.x0+h||x>B.x1-h||y<B.y0+h||y>B.y1-h)return false;
 const o=(x-B.c[0])*B.n[0]+(y-B.c[1])*B.n[1];if(abs(o-round(o/ROW)*ROW)>.48)return false;
 const g=ground(x,y);if(z<g+.45||z>g+1.95||vin(x,y)<=.5||nearest(x,y)[0]<9)return false;return !(typeof keepOff==='function'&&keepOff(x,y))}
function clearVines(P,L){for(let k=2;k<=14;k++){const q=k/14;if(inVines(mix(L[0],P[0],q),mix(L[1],P[1],q),mix(L[2],P[2],q)))return false}return true}
function walkCam(){
 const e=W.eli,o=posOf(e),run=W.run&&e.v>2,talking=W.talking&&W.speaker,low=e.sitting?.42:0;
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*min(1,.016*(1+e.v*.6));
 // somebody's turn to be watched (Grant finishing his lunch)
 if(W.watch){const g=W.watch,m=[(e.s+g.s)/2,(e.x+g.x)/2];const pos=at(m[0]-1.0,m[1]+2.6,YZ+1.55-height(m[0])),look=at(g.s,g.x,YZ+.95-height(g.s));return {pos,look,f:36}}
 if(talking){const p=W.speaker===e?(e.look&&e.look.s!==undefined?e.look:W.talkWith&&W.talkWith.find(q=>q!==e)):W.speaker;
  // somebody far off (Alexander coming up): from behind Eli, looking at them
  if(p&&p.s!==undefined&&p!==e&&hypot(p.s-e.s,p.x-e.x)>5.5){const d=[p.s-e.s,p.x-e.x],l=hypot(...d),u=[d[0]/l,d[1]/l],cs=e.s-u[0]*2.4+u[1]*.9,cx=e.x-u[1]*2.4-u[0]*.9,hp=headPos(p);
   return {pos:[cx,cs,YZ+(e.sitting?1.55:1.85)],look:[hp[0],hp[1],hp[2]-.25],f:34}}
  if(p&&p.s!==undefined&&p!==e){const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=e.sitting?3.3:4.0,z=e.sitting?1.45:1.72;
   const sg=wrap(W.camA-dir)>0?1:-1;let ang=dir+PI+.85*sg;
   // continuity (24 Dec): nor through the vine rows' leaves (Grant's crate, with the estate's own row: the camera sat in it); if no side is clear at
   // this distance, nearer. Out of the yard (the estate's row across the road) open() has no say, the leaves do
   const lz=YZ+(e.sitting||p.sitting?1.05:1.38),KS=[dir+PI/2*sg+.45*sg,dir-PI/2*sg-.45*sg,dir+PI/2*sg,dir-PI/2*sg,dir+PI+.85*sg,dir+PI-.85*sg];let RR=R,found=0;
   for(const f of [1,.78,.6]){for(const k of KS){const cs=m[0]-cos(k)*R*f,cx=m[1]-sin(k)*R*f;if((open(cs,cx)||!inRect(cs,cx,[-60,80],[-3,-66]))&&clearLine([cs,cx],m)&&clearVines([cx,cs,YZ+z],[m[1],m[0],lz])){ang=k;RR=R*f;found=1;break}}if(found)break}
   if(!found)for(const k of KS){const cs=m[0]-cos(k)*R,cx=m[1]-sin(k)*R;if(open(cs,cx)&&clearLine([cs,cx],m)){ang=k;break}}
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;W.tR=W.tR===undefined?RR:W.tR+(RR-W.tR)*.05;const cs=m[0]-cos(W.tA)*W.tR,cx=m[1]-sin(W.tA)*W.tR;
   return {pos:[cx,cs,YZ+z],look:[m[1],m[0],YZ+(e.sitting||p.sitting?1.05:1.38)],f:40}}
  // talking to somebody who is not a person standing there (the boots): from beside, low
  if(e.look&&e.look.pos){const L=e.look.pos,d=[L[1]-e.s,L[0]-e.x],a=atan2(d[1],d[0]),k=a+PI*.72,cs=e.s-cos(k)*3.2,cx=e.x-sin(k)*3.2;return {pos:[cx,cs,YZ+1.6],look:[mix(e.x,L[0],.5),mix(e.s,L[1],.5),YZ+.6],f:42}}}
 W.tA=undefined;W.tR=undefined;
 const A=W.camA,d=[cos(A),sin(A)];let D=(run?5.2:4.5)-(e.sitting?.6:0),pos,look; // back and up from Eli, looking on past him: the yard and where he is going, not his shoulders
 for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx)&&clearLine([cs,cx],[e.s,e.x]))break}W.camD=W.camD===undefined||D<W.camD?D:W.camD+(D-W.camD)*.035;D=W.camD;
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;pos=[cx,cs,YZ+2.05-low];look=[e.x+d[1]*3.4,e.s+d[0]*3.4,YZ+1.2-low*.8];
 return {pos,look,f:46}}
function parkCam(args){const a=W.camFrom||{pos:args[0],look:args[1],f:args[2]},me=at(r.s,r.x,.7),q=sm(0,1,W.blend);
 // the car drives on under the camera's straight way to its place, so the camera swings out to the right and up round it (a curve through ctl), never over its roof
 const end=[6.5,-46,YZ+4.2],ctl=[a.pos[0]+16,a.pos[1]+12,YZ+8.5],pos=add(add(mul(a.pos,(1-q)*(1-q)),mul(ctl,2*q*(1-q))),mul(end,q*q));
 return {pos,look:lerp(a.look,me,sm(0,.35,W.blend)),f:mix(a.f,42,q)}}
// up over the vines and down again behind the two cars on the line
function toRaceCam(){const q=W.tr/3.6,up={pos:[-14,4,YZ+16],look:[60,90,YZ+2],f:46},a=W.camFrom,v=arcMix(a,{...up,turn:1},sm(0,1,q));
 // the table is under the oaks: first out from under them, low, towards the road, and only then up (a straight line from the table to the sky goes through their crowns)
 // (w4-vineyard) out to x -9.5 and only then up: from -12.5 the climb began inside the crown of the yard oak at s 28, x -22.6 (crown 9.5 m)
 const out=[-9.5,min(a.pos[1],16),max(a.pos[2],YZ+1.9)];v.pos=lerp(lerp(a.pos,out,sm(0,.5,q)),up.pos,sm(.44,1,q));return v}
function homeCam(args){const me=at(r.s,r.x,.7),b={pos:[-17.5,31,YZ+3.4],look:me,f:44};if(!W.homeFrom)W.homeFrom={pos:args[0],look:args[1],f:args[2]};return arcMix(W.homeFrom,b,sm(0,1,W.hm/3.2))}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture off the road: what E does, the time when it jumps, the bars while somebody speaks -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'||W.ph==='after'||W.ph==='drive');
 const bars=W.talking||W.ph==='torace'||W.ph==='home'||W.ph==='park'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='drive'){ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,-r.s-30);txt('STERLING VINEYARD',1230,52,'italic bold 20px Arial',pearl,'right',1);txt(left<30?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',1232,84,'italic bold 22px Arial',gold,'right');txt(round(r.v*2.23694)+' MPH',1232,110,'bold 14px Arial',pearl,'right',2);ctx.restore()}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if((W.ph==='walk'||W.ph==='after')&&W.t<8&&!W.talking&&W.beat==='arrive'){ctx.save();ctx.globalAlpha=sm(1,2,W.t)*(1-sm(6.5,8,W.t));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;if(W.label.text)txt(W.label.text,62,604,'italic 40px Georgia','#fffaf0');txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 if(W.ph==='race'||W.ph==='home')captions(r)}
