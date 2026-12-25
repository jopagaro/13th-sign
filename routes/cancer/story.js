// ---------- CANCER: the drive there, the Solarium on foot, the race, and the parking after it. One page, one picture: no cut and no black ----------
// The words are in ../../writing/saturday (sat-beach-hello, sat-kevin, sat-tess, sat-no-roof, sat-leave-charlie, the texts, and road: cancer for the radio).
// Steps of Saturday (../../systems/saturday.js): coast-road (the drive), solarium (on foot), cancer (the race), cancer-after (on foot, then away).
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const PACE=1000;                                          // how much a bend slows Coralie, see corner in ROUTE
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.cancer)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[]};
const TINT={CORALIE:'#5fb7b0',CHARLIE:'#ffd08a',ELI:'#ffb3a3',TESS:'#e7c6ff'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause, and may sound
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue==='honk')S.honk=t;t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- sounds of the place: the sea, the horns at the lighthouse -----
let SURF=null;
function surf(level){if(!audio)return;try{if(!SURF){const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),w=b.getChannelData(0);let z=0;for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.09;w[i]=z}
 n.buffer=b;n.loop=true;const g=audio.createGain(),o=audio.createOscillator(),og=audio.createGain();g.gain.value=0;o.frequency.value=.13;og.gain.value=.12;o.connect(og);og.connect(g.gain);n.connect(g);g.connect(masters);n.start();o.start();SURF=g}
 SURF.gain.setTargetAtTime(level,audio.currentTime,1.2)}catch(e){}}
// two car horns, then after a moment the lighthouse's own, low and long
function horns(){if(!audio)return;try{const t=audio.currentTime,tone=(f,a,d,type,v)=>{const o=audio.createOscillator(),g=audio.createGain(),lp=audio.createBiquadFilter();o.type=type;o.frequency.value=f;lp.type='lowpass';lp.frequency.value=type==='sawtooth'?600:2400;
 g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(v,t+a+.03);g.gain.setValueAtTime(v,t+a+d-.08);g.gain.linearRampToValueAtTime(0,t+a+d);o.connect(lp);lp.connect(g);g.connect(masters);o.start(t+a);o.stop(t+a+d+.05)};
 for(const [a,f] of [[0,415],[0,523],[.62,392],[.62,494]])tone(f,a,.42,'square',.05);for(const [a,f] of [[2.1,98],[2.1,147]])tone(f,a,2.4,'sawtooth',.11)}catch(e){}}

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
// what is happening: drive, park, walk, torace, race, home, after, away
const W={ph:STORY?'none':'race',t:0,eli:null,charlie:null,coralie:null,tess:null,talking:false,busy:false,said:{},prompt:'',label:null,camA:-PI/2,cam:null,camT:0,fromCam:null,blend:1,
 got:0,goal:'',beat:'',seq:0,door:{eli:0,charlie:0},cab:{},changed:{}};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): out from the Crab Pot's kerb and the roll away, in to the Solarium's
// parking, every scripted beat on foot there (W.busy: getting out, the talks, the change, into the cars), the crane to the line, the finish and the
// way back into the bays, Coralie's talk after it, and away up the coast with Charlie's texts. The drive and walking about are the player's.
// undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='walk'||p==='after')return !!W.busy;
 return p==='kerb'||p==='pullout'||p==='roll'||p==='park'||p==='torace'||p==='home'||p==='away'};
const byName=n=>({ELI:W.eli,CORALIE:W.coralie,CHARLIE:W.charlie,TESS:W.tess})[n];
const NONE={I:{neck:[0,0,0]}};let ELIDAY=null,ELINIGHT=null;
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=async(f,ms=15000)=>{for(let t=0;t<ms&&!f();t+=60)await wait(60)};
// last night's clothes, as at the Crab Pot table: they drive in them and change at the Solarium's cabins (w_*night, castkit/race.py)
const NIGHT=m=>RIDER.who[m+'night']?m+'night':m;
function nightClothes(){if(W.changed.eli||W.changed.charlie)return;W.eli.model=NIGHT('w_eli');W.charlie.model=NIGHT('w_charlie')}
// the changing cabins in the pool house's wall to the deck (CABINS and DOORS in places.js; until they are there, the same places here. The kit's CABIN is a car's inside light)
const cab=()=>typeof CABINS!=='undefined'?CABINS:typeof CABIN!=='undefined'&&CABIN.eli?CABIN:{eli:{door:[-40,-41.2],stand:[-38.5,-41.2]},charlie:{door:[-40,-43.6],stand:[-38.5,-43.6]}};
const DOORS0={eli:0,charlie:0},doors=()=>typeof DOORS!=='undefined'?DOORS:DOORS0;
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks; the camera finds the two who matter
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p)q.look=p;p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null})}
// say a list of lines from the road data on foot (the race's ends)
function talkLines(lines,opts){return talk(lines.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts)}

// ----- getting there: the coast road, Charlie behind, the turn into the parking -----
// The page before (../regents/story.js, leaveTable()) walks them from the Crab Pot's table to their cars, sends Tripp (Brooks with him) and Sebastian back the
// other way, and drives Eli and Charlie out of Ellery Cove: it ends with the two cars rolling on at 11 m/s, Charlie 18 m behind, the camera turned to the
// water on the left of Eli's car. This page begins there (ROLL): the same look over the water (seaView), the cars rolling on, and the camera comes down behind him.
// (KERB, PULLOUT and the walk up to the cars below are the old start at a kerb; the step no longer begins there.)
const ROLL={s:-3322,v:11,gap:18,eliX:1.6,charlieX:1.9,secs:4.6};
// the first picture, as the Regents page's last (SEA there): out over the shore, down on open water to the left of the car, no land and no far shore in it.
// [back, side (left negative), eye over the sea, yaw from the road (left negative), pitch, lens]; the eye's height is over the sea, not the road
const SEA={back:3,side:-40,z:20,yaw:-1.45,pitch:-.5,f:34};
const seaView=()=>{const S=SEA,s=r.s-S.back,x=r.x+S.side,d=40,pos=at(s,x,0),look=at(s+d*cos(S.yaw)*cos(S.pitch),x+d*sin(S.yaw)*cos(S.pitch),0);pos[2]=S.z;look[2]=S.z+d*sin(S.pitch);return {pos,look,f:S.f}};
const KERB={eli:[-3324,3.5],charlie:[-3312,3.5]},KERBVIEW={pos:at(-3337,-1.2,2.3),look:at(-3310,2.6,1.0),f:42};   // (polish v2: Ellery Cove is 2300 m further back)
const PULLOUT=[[-3324,3.5],[-3322,3.3],[-3319.5,2.4],[-3317,1.4],[-3313,1.0],[-3306,1.1],[-3296,1.6]];
const chaseView=()=>({pos:at(r.s-6.6,r.x*.8,2.2),look:at(r.s+12,r.x*.9,1.0),f:45.4});     // where the kit's own camera settles behind the car
const ARRIVE={red:[[-62,1.0],[-50,-5.6],[-40,-12.8],[-30,-16.4],[-17,-16.6],[-11.6,-17.6],[-8.6,-20.4],[-8.2,-22.9]],charlie:[[-62,1.0],[-50,-5.6],[-40,-12.8],[-30,-16.4],[-20,-16.6],[-14.8,-17.6],[-11.8,-20.4],[-11.4,-22.9]]};
// a path of [s, x] points, sampled every 10 cm: s, x and heading at each, and its length
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0;while(i<out.length-2&&L[i+1]<d)i++;const q=clamp((d-L[i])/max(1e-6,L[i+1]-L[i])),A=out[i],B=out[i+1];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}
function follow(c,P,h,vmax){const left=P.len-c.d,v=min(max(vmax,c.v-6*h),c.v+3*h,sqrt(2*3.2*max(0,left)));c.v=max(0,v);c.d=min(P.len,c.d+c.v*h);const [s,x,a]=P.at(c.d);return [s,x,c.d>P.len-1.6?mix(a,-PI/2,sm(P.len-1.6,P.len,c.d)):a,left<.05]}

// ----- everyone on foot at the Solarium -----
function cast(){
 if(W.eli)return;
 W.eli=person('w_eli',SOL.bay.red[0]-1.6,SOL.bay.red[1]+.9,PI*.9,{player:1});
 W.charlie=person('w_charlie',SOL.bay.charlie[0]-1.6,SOL.bay.charlie[1]+.9,PI*.9);
 W.coralie=person('w_coralie',7.3,-30.6,0,{want:'stand',speed:1.45});      // at the grill, her back to the steps
 W.tess=person('w_tess',-23.85,-52.4,PI/2,{want:'lie',z0:SOL.z+.0});W.tess.w={lie:1};
 guests();blocks()}
// the walk: keys move Eli about the camera's view; Shift runs. Returns how far he went
function walk(h){
 const p=W.eli,a=action;if(p.auto)return 0;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||!n){p.v=ease(p.v,0,10,h);if(!W.talking)p.want='stand';return 0}
 const dir=W.camA+atan2(sd,f),run=!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 // standing where he may not be (left inside a car's outline by a door, say), any step is allowed until he is out of it: he is never boxed in
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;W.run=run;return m}
// Eli's own steps: the kit only sees his speed, so his clip is set here
function eliClip(p,h,t){const I=RIDER.who[p.model].I,c=p.v>2.4?'run':p.v>.25?'walk':p.talk?'talk':p.want;for(const k in I.clips)p.w[k]=ease(p.w[k]||0,k===c?1:0,8,h);
 for(const k of ['walk','run'])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride:I.stride):0);for(const k of ['stand','talk','hug'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
const near=(p,s,x,r)=>hypot(p.s-s,p.x-x)<r;
// beside a car standing in a bay, on either side
const door=(p,bay)=>near(p,bay[0]-1.45,bay[1]+.6,2.3)||near(p,bay[0]+1.45,bay[1]+.6,2.3);
// what E does where Eli stands now
function offer(){
 const e=W.eli,c=W.coralie,ch=W.charlie,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy)return;
 const say=(txt,fn)=>{W.prompt=txt;W.act=fn};
 if(b==='arrive'&&!W.cab.eli&&near(e,...cab().eli.stand,1.5))say('Change',()=>cabin('eli'));
 else if(b==='kevin'&&near(e,c.s,c.x,3.0))say('Talk to Coralie',()=>beat('kevin-talk'));
 else if(b==='tess'&&near(e,W.tess.s,W.tess.x,5.6)&&!ch.go)say('Talk',()=>beat('tess-talk'));
 else if(b==='roof'&&near(e,c.s,c.x,3.8))say('Talk to Coralie',()=>beat('roof-talk'));
 else if(b==='key'&&door(e,SOL.bay.cream))say('Get in',()=>beat('race'));
 else if(b==='sleep'&&near(e,SOL.loungers[9][0],SOL.loungers[9][1],2.8))say('Charlie',()=>beat('leave-talk'));
 else if(b==='go'&&door(e,SOL.bay.red))say('Get in',()=>beat('away'))}
// the order of things on foot. Each beat sets who goes where and what the player is asked
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,c=W.coralie,ch=W.charlie,ts=W.tess;W.beat=id;
 if(id==='arrive'){
  // still in last night's clothes: up the steps and along the deck to the changing cabins in the pool house. Charlie goes to the one next to Eli's
  nightClothes();objective('Change \u00b7 the cabins by the pool house');ch.look=null;ch.speed=1.5;
  walkTo(ch,[[-13,-19.8],[-5,-19.8],[-1.8,-24.8],[0,-26.5],[0,-28.8],[-4,-34.4],[-34.6,-34.4],cab().charlie.stand],PI,true);   // at a jog (people.js run, 3.4 m/s): walking, the 66 m kept Eli waiting ~40 s at the cabins
  const go=setInterval(()=>{if(W.beat!=='arrive'){clearInterval(go);return}
   if(!ch.go&&!W.cab.charlie&&near(ch,...cab().charlie.stand,.6))cabin('charlie');
   if(W.changed.eli&&W.changed.charlie){clearInterval(go);ch.speed=1.35;c.speed=1.7;c.look=e;beat('hello-wait')}},150)}
 // across to him with the tongs, wherever he has got to (along the walk between the loungers and the wall if he is down by the pool house)
 if(id==='hello-wait'){objective('Coralie');const go=setInterval(()=>{if(W.beat!=='hello-wait'){clearInterval(go);return}if(near(c,e.s,e.x,1.9)){clearInterval(go);c.go=null;c.aim=e;c.speed=1.45;beat('hello');return}
   if(!c.go||c.go.pts.length===1){const d=hypot(e.s-c.s,e.x-c.x),k=max(0,d-1.7)/d,via=c.s>-32&&e.s<-32&&e.x<-35.5?[[-33.4,-34.4]]:[];c.go={pts:[...via,[c.s+(e.s-c.s)*k,c.x+(e.x-c.x)*k]],face:e}}},150)}
 if(id==='hello'){W.busy=true;e.aim=null;e.a=atan2(c.x-e.x,c.s-e.s);c.aim=e;ch.aim=c;walkTo(ch,[[mix(e.s,c.s,.5)-1.4,mix(e.x,c.x,.5)+1.0]],c);
  await talk('sat-beach-hello',{with:['ELI','CORALIE','CHARLIE'],cue(k){if(k==='charlie-ice'){ch.carry=1;ch.look=null;iceRun()}if(k==='coralie-stops'){c.faceTo=[0,.18];setTimeout(()=>c.faceTo=null,1500)}}});
  W.busy=false;walkTo(c,[[2,-29.5],[SOL.grill[0],-32.3]],{s:SOL.grill[0],x:SOL.grill[1]});objective('Coralie \u00b7 the grill');beat('kevin')}
 if(id==='kevin-talk'){W.busy=true;c.aim=e;e.a=atan2(c.x-e.x,c.s-e.s);await talk('sat-kevin',{with:['ELI','CORALIE']});W.busy=false;
  // Charlie puts down the ice and goes to the girl by the pool
  ch.stopIce=1;objective('Find Charlie \u00b7 the pool');beat('tess');c.aim={s:SOL.grill[0],x:SOL.grill[1]}}
 if(id==='tess-talk'){W.busy=true;const sp=[ts.s+1.25,ts.x+.3];if(!near(ch,sp[0],sp[1],.8)){walkTo(ch,[sp],ts);await wait(1600)}ch.aim=ts;e.a=atan2(ts.x-e.x,ts.s-e.s);
  await talk('sat-tess',{with:['ELI','CHARLIE','TESS'],cue(k,skip){if(k==='charlie-knows'){ch.faceTo=[0,-.12];setTimeout(()=>ch.faceTo=null,1400)}if(k==='charlie-pool')intoPool(skip);if(k==='charlie-under')under(skip)}});W.busy=false;
  outOfPool();walkTo(c,[[-1,-29.8],[0,-25],[SOL.bay.turbo[0]+2.2,-19.4]],{s:SOL.bay.turbo[0],x:SOL.bay.turbo[1]});objective('Coralie \u00b7 the parking');beat('roof')}
 if(id==='roof-talk'){W.busy=true;c.aim=e;e.a=atan2(c.x-e.x,c.s-e.s);if(!near(ch,e.s,e.x,3.5))walkTo(ch,[[e.s+1.2,e.x+1.4]],c);
  await talk('sat-no-roof',{with:['ELI','CORALIE','CHARLIE'],cue(k,skip){if(k==='cream-cabriolet')pullSheet(skip);if(k==='key-toss')tossKey(skip)}});
  W.busy=false;objective('Get in the cream car');beat('key')}
 if(id==='race'){W.busy=true;objective('');const [cs]=SOL.bay.cream,[ts]=SOL.bay.turbo;
  // into the cars: Coralie to her door, between the two cars; Eli round the back of the cream car if he is on its far side
  const her=getIn(c,'turbo',()=>{CARS.turbo.who='coralie'},c.x<-20.4&&c.s>cs+.9&&c.s<ts-.9?[]:[[ts-1.25,-19.7]]);
  await getIn(e,'cream',()=>{CARS.cream.who='eliday'},e.s>cs-.6?[[e.s,max(e.x,-19.8)],[cs-1.3,-19.8]]:[]);await her;toRace()}
 if(id==='leave-talk'){W.busy=true;e.a=atan2(ch.x-e.x,ch.s-e.s);if(!near(c,e.s,e.x,3))walkTo(c,[[e.s+1.3,e.x+1.0]],e);await wait(600);
  await talk('sat-leave-charlie',{with:['ELI','CORALIE']});W.busy=false;
  objective('Back to the Porsche \u00b7 follow Coralie to the vineyard');beat('go');if(S){S.time.advanceTo('14:20');S.phone.enabled=true;S.phone.receiveScript('vera-fed')}
  walkTo(c,[[0,-27],[0,-24],[-2,-18.4],[SOL.bay.turbo[0]-1.25,-19.7]],{s:SOL.bay.turbo[0],x:SOL.bay.turbo[1]})}
 if(id==='away'){W.busy=true;objective('');const [rs]=SOL.bay.red,[ts]=SOL.bay.turbo;
  // into the cars, then away: Coralie (wherever she has got to on her way) to her door, Eli round the back of the red car if he is on its far side
  const her=getIn(c,'turbo',()=>{CARS.turbo.who='coralie'},[...(c.go?c.go.pts.slice(0,-1):[]),[ts-1.25,-19.7]]);
  await getIn(e,'red',()=>{CARS.red.who='eliday'},e.s>rs-.6?[[e.s,max(e.x,-19.8)],[rs-1.3,-19.8]]:[]);await her;away()}}
// a changing cabin: to its door, the door opens, in, the door shuts; a moment; it opens and he comes out in his day clothes, and it shuts behind him.
// The change itself happens behind the shut door. While Eli is in, Coralie, who saw them come up, starts along the deck towards the cabins
async function cabin(k){
 if(W.cab[k])return;W.cab[k]=1;const p=k==='eli'?W.eli:W.charlie,C=cab()[k],me=p===W.eli;
 if(me){W.busy=true;W.lockCam=1}
 Object.assign(p,{auto:1,ghost:1,aim:null,look:null});walkTo(p,[C.stand],PI);await until(()=>!p.go,6000);p.aim=PI;await wait(350);
 W.door[k]=1;await wait(750);
 walkTo(p,[[C.door[0]-.35,C.door[1]]],null);await until(()=>!p.go,4000);p.hide=1;await wait(200);W.door[k]=0;
 if(me&&W.beat==='arrive'&&!W.coralie.go)walkTo(W.coralie,[[.5,-29.4],[-5,-34.4],[-16,-34.4]],W.eli);
 await wait(me?2800:3600);
 p.model=k==='eli'?'w_eli':'w_charlie';W.door[k]=1;await wait(700);
 p.hide=0;p.a=0;p.aim=null;walkTo(p,[C.stand],0);await until(()=>!p.go,4000);await wait(250);W.door[k]=0;
 p.ghost=0;p.auto=0;W.changed[k]=1;if(me){W.busy=false;await wait(500);W.lockCam=0}}
function doorStep(h){const D=doors();for(const k of ['eli','charlie'])D[k]=clamp((D[k]||0)+clamp((W.door[k]||0)-(D[k]||0),-h/.6,h/.6))}
// ----- in and out of the cars (carOf(), rideStep() and the doors in people.js) -----
// in: along `via` to the driver's door, it opens, they sit down into the seat and swing round, it shuts. seat(): the driver the kit draws takes their place
async function getIn(p,k,seat,via=[]){
 let c=carOf(k);const st=carPt(c,...INOUT[c.kind].stand);Object.assign(p,{auto:1,ghost:1,aim:null,look:null,hide:0,talk:0,pose:null});
 walkTo(p,[...via,st],c.ah);await until(()=>!p.go,12000);p.go=null;p.aim=c.ah;await until(()=>abs(wrap(p.a-c.ah))<.08,900);
 c=carOf(k);c.D.toL=1;await wait(380);
 p.ride={c,t:0,dur:1.15,out:0};await until(()=>!p.ride||p.ride.t>=p.ride.dur,3000);
 p.hide=1;p.ride=null;p.lift=0;p.w={stand:1};if(seat)seat();await wait(120);c.D.toL=0;await wait(600)}
// out: the door opens, the driver at the wheel is the walker again, sitting; they swing round, stand up out of the car, and it shuts behind them
async function getOut(p,k,unseat){
 const c=carOf(k);Object.assign(p,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0,pose:null});p.ride={c,t:0,dur:1.15,out:1};rideStep(p,0);p.ride.t=0;p.hide=1;
 c.D.toL=1;await wait(200);if(unseat)unseat();p.hide=0;
 await until(()=>!p.ride||p.ride.t>=p.ride.dur,3000);p.ride=null;p.lift=0;p.w={stand:1};p.a=c.ah;p.aim=null;await wait(250);c.D.toL=0;await wait(450);clear_(p);p.ghost=0;p.auto=0}
// out of a car's outline: the nearest free spot within a metre and a half (rings of 12 directions), so nobody is left standing in the car
function clear_(p){if(free(p.s,p.x,p))return;for(let r=.2;r<=1.5;r+=.1)for(let i=0;i<12;i++){const a=i*PI/6,s=p.s+cos(a)*r,x=p.x+sin(a)*r;if(free(s,x,p)){p.s=s;p.x=x;return}}}
// the sheet off the cream car: Coralie to the back of it, takes the back edge and pulls it off towards herself, holds it, drops it (dustSheet() in places.js)
async function pullSheet(now){const c=W.coralie,[cs]=SOL.bay.cream;
 if(now||!c){SHEET.k=SHEET.N;return}
 c.look=null;walkTo(c,[[cs+2.2,-19.5],[cs,SHEET.x0]],-PI/2);await until(()=>!c.go,7000);c.go=null;c.s=cs;c.x=SHEET.x0;c.aim=-PI/2;await until(()=>abs(wrap(c.a+PI/2))<.06,900);
 // she reaches (.35 s), pulls (1.2 s: stages 1 to 14) stepping back, gathers it into her arms (.3 s), holds it, and lets it drop
 let T=0;c.pose=(p,h)=>{T+=h;const q=clamp((T-.35)/1.2),g=sm(0,.35,T)*(1-sm(2.25,2.65,T));
  SHEET.k=T<.3?0:T<1.55?1+min(13,floor(q*14)):T<1.85?15+min(2,floor((T-1.55)/.1)):T<2.3?SHEET.N-1:SHEET.N;
  p.s=cs;p.x=SHEET.x0+SHEET.back*sm(0,1,q);p.a=-PI/2;p.w={stand:1-g,hug:g};if(T>2.7)p.pose=null};
 await until(()=>!c.pose,5000);SHEET.k=SHEET.N;c.w={stand:1};c.look=W.eli}     // (if she was called away before the end, it is down all the same)
// the key: from her hand to his, under and up, about 0.7 s; she lifts her hands to throw it and he his to catch it (the hug at a third)
async function tossKey(now){const c=W.coralie,e=W.eli;if(now||!c||!e)return;
 await until(()=>!c.pose,5000);c.aim=e;await wait(350);
 const hand=(p,up)=>{const a=p.a;return add(at(p.s+cos(a)*.38,p.x+sin(a)*.38,zAt(p.s,p.x)),[0,0,up])};
 let T=0;const fly=.7,lift=(t,a,b)=>sm(a,a+.2,t)*(1-sm(b,b+.35,t));
 c.pose=(p,h)=>{T+=h;const g=.45*lift(T,0,.45);p.w={stand:1-g,hug:g};
  const q=clamp((T-.25)/fly);KEY.on=T>.25&&q<1;if(KEY.on){const A=hand(c,1.05),B=hand(e,1.12),P=lerp(A,B,q);P[2]+=1.9*q*(1-q);KEY.p=P;KEY.a=q*9;KEY.b=q*5}
  if(T>.25+fly+.6){p.pose=null;KEY.on=0}};
 e.pose=(p,h)=>{const g=.4*lift(T,.25+fly-.35,.25+fly+.15);if(g>.001)p.w={stand:(p.w.stand||0)*(1-g),talk:(p.w.talk||0)*(1-g),hug:g};if(T>.25+fly+.6)p.pose=null};
 await until(()=>!c.pose,4000);KEY.on=0;c.w={stand:1}}
// Charlie and the ice: from the bins at the pool house to the cooler by the grill and back, until somebody needs him
async function iceRun(){const ch=W.charlie,A=[SOL.ice[0]+1.2,SOL.ice[1]],B=[SOL.cooler[0]-.2,SOL.cooler[1]+1.3],via=[-6,-33.6];
 for(let i=0;i<40&&!ch.stopIce;i++){ch.carry=i%2===0?0:1;walkTo(ch,i%2?[via,B]:[via,A],i%2?{s:SOL.cooler[0],x:SOL.cooler[1]}:{s:SOL.ice[0],x:SOL.ice[1]-2});while(ch.go&&!ch.stopIce)await wait(200);if(ch.stopIce)break;await wait(900)}
 ch.carry=0;walkTo(ch,[[-12,-39.2],[-12.6,-50.1],[W.tess.s+1.25,W.tess.x+.3]],W.tess)}
// Charlie into the pool in his clothes, under, up again, out by the ladder
function intoPool(now){const ch=W.charlie;ch.ghost=1;walkTo(ch,[[W.tess.s+.4,-49.0],[W.tess.s+.4,-47.6]],0.5);ch.sink={t:W.t+(now?0:1.6),to:-.95}}
function under(now){const ch=W.charlie,k={t:W.t,to:-2.2};ch.sink=k;setTimeout(()=>{if(ch.sink===k)ch.sink={t:W.t,to:-1.0}},now?0:2600)}
function outOfPool(){const ch=W.charlie;ch.ghost=1;walkTo(ch,[[-15.6,-44],[-15.4,-40.6]],null);ch.sink={t:W.t+1.5,to:0,after:()=>{ch.ghost=0;ch.wet=1;walkTo(ch,[[-10,-37.5],[-1,-30],[0,-25.5],[SOL.bay.turbo[0]+3.6,-18.6]],W.coralie)}}}
function sinkStep(p,h){const k=p.sink;if(!k||W.t<k.t)return;p.lift=ease(p.lift,k.to,k.to<p.lift?2.2:1.6,h);if(abs(p.lift-k.to)<.02){p.lift=k.to;if(k.after){const f=k.after;k.after=null;f()}if(!k.to)p.sink=null}}

// ----- the cars: where they stand in each part of the afternoon -----
function lot(){
 Object.assign(CARS.red,{show:1,s:SOL.bay.red[0],x:SOL.bay.red[1],a:-PI/2,who:null});Object.assign(CARS.charlie,{show:1,s:SOL.bay.charlie[0],x:SOL.bay.charlie[1],a:-PI/2,who:null});
 Object.assign(CARS.turbo,{show:1,s:SOL.bay.turbo[0],x:SOL.bay.turbo[1],a:-PI/2,who:null});Object.assign(CARS.cream,{show:1,s:SOL.bay.cream[0],x:SOL.bay.cream[1],a:-PI/2,who:null});blocks()}
// the player's car (the kit's) standing in a bay: nobody at the wheel
function parkMe(bay){Object.assign(r,{s:bay[0],x:bay[1],yaw:-PI/2,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0});RIDER.who.eli=NONE}
function hideRivals(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0}}

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;
 if(id==='coast-road'){
  // rolling out of Ellery Cove as the Crab Pot's page left them: Eli at the wheel, Charlie behind, both in last night's clothes
  W.ph='roll';W.po=0;mine('red');CARS.red.show=0;RIDER.who.eli=ELINIGHT||ELIDAY;
  Object.assign(r,{s:ROLL.s,x:ROLL.eliX,yaw:0,v:ROLL.v,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900+ROLL.v*120,end:0});
  Object.assign(CARS.charlie,{show:1,s:ROLL.s-ROLL.gap,x:ROLL.charlieX,a:0,v:ROLL.v,who:RIDER.who.charlie?'charlie':'charlieday',lot:0,roll:0,brake:0});
  for(const k of ['turbo','cream','g1','g2','g3','g4'])CARS[k].show=1;CARS.turbo.lot=CARS.cream.lot=1;RT.music=0;objective('');cast();W.eli.hide=W.charlie.hide=1;return}
 if(id==='coast-road-kerb'){
  // (the old start) both cars at the kerb, nobody in them; Eli and Charlie walk up from lunch in last night's clothes and get in
  W.ph='kerb';W.kt=0;mine('red');CARS.red.show=0;RIDER.who.eli=NONE;
  Object.assign(r,{s:KERB.eli[0],x:KERB.eli[1],yaw:0,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0});
  Object.assign(CARS.charlie,{show:1,s:KERB.charlie[0],x:KERB.charlie[1],a:0,v:0,who:null,lot:0,roll:0,brake:0});
  for(const k of ['turbo','cream','g1','g2','g3','g4'])CARS[k].show=1;CARS.turbo.lot=CARS.cream.lot=1;RT.music=0;objective('');cast();W.eli.hide=W.charlie.hide=1;
  W.keli=person(NIGHT('w_eli'),KERB.eli[0]-6.4,1.95,0,{ghost:1});W.kch=person(NIGHT('w_charlie'),KERB.eli[0]+2.4,1.75,0,{ghost:1,speed:1.45});
  // each to his driver's door, on the road side; in, and the door shuts (getIn). Eli pulls out once both are in
  Promise.all([getIn(W.kch,'charlie',()=>{CARS.charlie.who=RIDER.who.charlie?'charlie':'charlieday'}),getIn(W.keli,'me',()=>{RIDER.who.eli=ELINIGHT||ELIDAY},[[KERB.eli[0]-4,2.0]])]).then(()=>{W.inAt=W.kt});return}
 cast();lot();
 if(id==='solarium'){W.ph='walk';mine('red');CARS.red.show=0;parkMe(SOL.bay.red);RIDER.who.eli=ELINIGHT||ELIDAY;CARS.charlie.who=RIDER.who.charlie?'charlie':'charlieday';nightClothes();W.eli.hide=W.charlie.hide=1;W.camA=wrap(W.eli.a);objective('');setTimeout(arrive,900)}
 if(id==='cancer'){SHEET.off=1;W.ph='walk';mine('red');CARS.red.show=0;parkMe(SOL.bay.red);const e=W.eli;e.s=SOL.bay.cream[0]-1.45;e.x=SOL.bay.cream[1]+.6;e.a=PI;W.camA=PI*.8;
  Object.assign(W.coralie,{s:SOL.bay.turbo[0]-1.4,x:-21.6});W.charlie.s=-2;W.charlie.x=-30.8;beat('key');setTimeout(()=>beat('race'),300)}
 if(id==='cancer-after'){SHEET.off=1;mine('cream');CARS.cream.show=0;CARS.red.show=1;parkMe(SOL.bay.cream);RIDER.who.eli=NONE;goHome(true)}}
// at the kerb: the two walk to their doors and get in; then Eli's car pulls out past Charlie's (the camera goes from the pavement to behind the car)
function kerbStep(r,h){
 W.kt+=h;hideRivals();
 // rolling on as the page before left them, at the same pace; then the player has the car
 if(W.ph==='roll'){W.po+=h;const C=CARS.charlie;r.s+=ROLL.v*h;Object.assign(r,{x:ROLL.eliX,yaw:0,v:ROLL.v,vel:0,turn:0,skid:0,rpm:900+ROLL.v*120});C.s+=ROLL.v*h;C.roll=(C.roll||0)+ROLL.v*h;C.v=ROLL.v;C.a=0;
  if(W.po>ROLL.secs){W.ph='drive';W.drive0=W.t;W.camFrom={...W.lastCam};objective('Drive to the Solarium')}return}
 if(W.ph==='kerb'){
  Object.assign(r,{s:KERB.eli[0],x:KERB.eli[1],yaw:0,v:0,vel:0,turn:0,skid:0,rpm:900});
  if(W.inAt&&W.kt>W.inAt+1.0){W.ph='pullout';W.po=0;W.PO={d:0,v:0,P:trail(PULLOUT)}}
  return}
 W.po+=h;const c=W.PO;c.v=min(c.v+2.4*h,6.5);c.d=min(c.P.len,c.d+c.v*h);const [s,x,a]=c.P.at(c.d);
 Object.assign(r,{s,x,yaw:a,v:c.v,vel:0,turn:0,skid:0,rpm:1100+c.v*150});
 if(c.d>=c.P.len&&W.po>3.6){W.ph='drive';W.drive0=W.t;W.camFrom={...W.lastCam};objective('Drive to the Solarium')}}
// the drive and the turn into the parking
function driveStep(r,h,a){
 const S=STORY&&STORY.S,C=CARS.charlie;
 if(W.ph==='drive'){
  const want={...a};if(r.v>27)want.gas=0;step0(r,h,want);r.v=min(r.v,29);hideRivals();
  // Charlie pulls out behind him once he is past, then follows about twenty metres back, on the same side of the road
  if(!C.who)C.who=RIDER.who.charlie?'charlie':'charlieday';
  const gap=r.s-C.s,x0=C.x;C.v=clamp(C.v+h*clamp((r.v+(gap-20)*.35-C.v)*1.4,-6,4),0,31);C.s+=C.v*h;C.roll+=C.v*h;C.x=ease(C.x,1.9+.25*sin(C.s*.013),min(1,C.v*.18),h);
  C.a=C.v>.5?ease(C.a,clamp(atan2(C.x-x0,C.v*h),-.3,.3),8,h):C.a;C.brake=C.v<r.v-2?1:0;
  if(r.s>-700&&!W.said.julian){W.said.julian=1;if(S){S.time.advanceTo('12:24');S.phone.enabled=true;S.phone.receiveScript('julian-coralie')}}
  if(r.s>-118){W.ph='park';W.me={d:0,v:r.v,P:trail([[r.s,r.x],[r.s+20,mix(r.x,1,.5)],...ARRIVE.red.slice(0)])};W.ch={d:0,v:C.v,P:trail([[C.s,C.x],...ARRIVE.charlie])};W.parkT=0;W.camFrom=W.lastCam;W.blend=0;objective('')}
  return}
 // parking: both cars along their paths, the camera rising off the road to look down at the parking
 W.parkT+=h;const [s,x,ya,done]=follow(W.me,W.me.P,h,9.5);Object.assign(r,{s,x,yaw:ya,v:W.me.v,turn:0,vel:0,roll:0,skid:0,rpm:900+W.me.v*120});r.time+=h;hideRivals();
 if(W.parkT>1.6||C.s>-75){const [cs,cx,ca]=follow(W.ch,W.ch.P,h,10);C.roll+=(cs-C.s)*1;C.s=cs;C.x=cx;C.a=ca;C.brake=W.ch.v<3?1:0}else{C.s+=C.v*h;C.roll+=C.v*h}
 W.blend=min(1,W.blend+h/3.2);
 if(done&&W.ch.d>=W.ch.P.len-.05&&!W.parked){W.parked=1;C.v=0;C.brake=0;C.lot=1;blocks();parkMe(SOL.bay.red);RIDER.who.eli=ELINIGHT||ELIDAY;
  const e=W.eli;nightClothes();W.camA=atan2(-4-e.x,-50-e.s)+PI;W.ph='walk';W.camFrom={...W.lastCam};W.blend=0;
  if(S)S.goal();arrive()}}
// out of the two cars in the parking, both at once (getOut); then up the steps to the cabins
function arrive(){W.busy=true;W.eli.hide=W.charlie.hide=1;
 Promise.all([getOut(W.eli,'me',()=>{RIDER.who.eli=NONE}),getOut(W.charlie,'charlie',()=>{CARS.charlie.who=null})]).then(()=>{W.busy=false;beat('arrive')})}
// from the parking to the line: the camera goes up and out over the sea, the two cars are taken to the line meanwhile, and it comes back down behind them
function toRace(){W.ph='torace';W.prompt='';W.act=null;W.camFrom={...W.lastCam};W.blend=0;W.tr=0;if(STORY){const S=STORY.S;if(S.mission.step().id==='solarium')S.goal();W.label={t0:W.t+2.4,text:'',sub:S.time.label()}}}
// the race is over: both cars have stopped by the parking on the way back. They turn in, round, and into their bays; the camera watches from the road
// (the race's s is past the turn: on the way back a point is finish - s on the way out, on the other side)
function goHome(direct){
 W.ph='home';W.hm=0;W.direct=direct;FEAT.recover=false;W.camFrom={...(W.lastCam||{pos:at(-62,3,5.5),look:at(-20,-22,1),f:42})};W.blend=0;
 if(STORY&&!direct)STORY.S.goal();
 if(direct){placeAfter();return}
 const C=r.o[0],g=v=>v.s>A.k?finish-v.s:v.s,xo=v=>v.s>A.k?-v.x:v.x;
 const lane=(o,dx)=>[[g(o),xo(o)],[min(g(o)-6,-44),xo(o)-.6+dx],[-49.5,-4.2+dx],[-48.8,-9.6+dx],[-43,-13.4+dx],[-33,-16.2]];
 W.hmMe={d:0,v:r.v,P:trail([...lane(r,0),[-25,-16.6],[-22.6,-17.8],[-21.1,-20.3],[SOL.bay.cream[0],SOL.bay.cream[1]]])};
 W.hmHer={d:0,v:0,P:trail([...lane(C,-.8),[-20,-16.4],[-18.6,-17.4],[-17.8,-19.8],[SOL.bay.turbo[0],SOL.bay.turbo[1]]])};
 const her={show:1,who:'coralie',lot:0,s:g(C),x:xo(C),a:0,roll:0};CARS.cream.show=0;hideRivals();RIDER.who.eli=ELIDAY;
 cast();lot();Object.assign(CARS.turbo,her);CARS.cream.show=0;W.eli.hide=W.coralie.hide=1;charlieRail()}     // (lot() puts every car in its bay: hers is still on the road, with her in it)
function homeStep(r,h){
 const T=CARS.turbo;if(W.direct)return;
 const [s,x,a,done]=follow(W.hmMe,W.hmMe.P,h,6.5);Object.assign(r,{s,x,yaw:a,v:W.hmMe.v,vel:0,turn:0,skid:0,rpm:900+W.hmMe.v*110});
 let herDone=true;if(W.hm>1.6){const q=follow(W.hmHer,W.hmHer.P,h,6.5);T.roll=(T.roll||0)+(q[0]-T.s);T.s=q[0];T.x=q[1];T.a=q[2];herDone=q[3];T.brake=W.hmHer.v<2?1:0}else herDone=false;
 if(done&&herDone&&!W.placed){W.placed=1;W.placedAt=W.hm;placeAfter()}}
// Charlie at the rail of the deck with the third radio, where he stood through the race (he lies down later, while the camera looks up the coast)
function charlieRail(){const ch=W.charlie;if(ch.sleep)return;Object.assign(ch,{s:-3,x:-56.5,a:-PI/2,z0:undefined,want:'stand',go:null,aim:null,carry:0,lift:0,sink:null,ghost:0,stopIce:1,look:null,hide:0,auto:0});ch.w={stand:1}}
function placeCharlie(){
 // Charlie on his lounger, asleep, half in the shade
 const ch=W.charlie,[ls,lx]=SOL.loungers[9];Object.assign(ch,{s:ls-.15,x:lx-.15,a:-PI/2,z0:SOL.z,want:'lie',go:null,aim:null,sleep:1,carry:0,lift:0,sink:null,ghost:1,stopIce:1,look:null,wet:0,hide:0});ch.w={lie:1}}
function placeAfter(){
 cast();lot();CARS.red.show=1;CARS.cream.show=0;mine('cream');parkMe(SOL.bay.cream);RIDER.who.eli=ELIDAY;Object.assign(CARS.turbo,{who:'coralie',lot:1,s:SOL.bay.turbo[0],x:SOL.bay.turbo[1],a:-PI/2,brake:0});
 // out of the cars, both at once (getOut): Eli by his door, Coralie by hers; then she comes round to him (afterTalk waits for W.outing)
 const e=W.eli,c=W.coralie;Object.assign(e,{hide:1,aim:null,go:null});Object.assign(c,{go:null,aim:null,hide:1});
 charlieRail();W.tess.hide=0;hideRivals();blocks();
 W.outing=1;(async()=>{if(W.direct)await wait(900);     // opened at this step: once the picture has come up
  await Promise.all([getOut(e,'me',()=>{RIDER.who.eli=NONE}),getOut(c,'turbo',()=>{CARS.turbo.who=null})]);W.outing=0;c.look=e})()}
// away: Eli in the red car, Coralie ahead in hers, out of the parking and up the road; the texts come, then the day goes on
function away(){
 const S=STORY&&STORY.S;W.ph='away';W.prompt='';W.act=null;mine('red');CARS.red.show=0;CARS.red.who=null;CARS.cream.show=1;Object.assign(CARS.cream,{s:SOL.bay.cream[0],x:SOL.bay.cream[1],a:-PI/2});parkMe(SOL.bay.red);RIDER.who.eli=ELIDAY;
 W.eli.hide=1;W.coralie.hide=1;Object.assign(CARS.turbo,{who:'coralie',lot:0,roll:0});
 // each backs out of the bay, then drives out of the parking by the gap in the kerb and up the coast road towards Ellery Cove
 const out=(b,x0)=>({back:trail([[b[0],b[1]],[b[0]+.2,-20.6],[b[0]+1.6,-18.6],[b[0]+3.6,x0]]),fwd:trail([[b[0]+3.6,x0],[b[0]-2,x0+.4],[-30,-16.6],[-43,-13],[-47.5,-7.5],[-53,-2.6],[-64,-1.8],[-160,-1.8],[-900,-1.8]]),d:0,v:0,leg:0});
 W.out={me:out(SOL.bay.red,-18.0),her:out(SOL.bay.turbo,-17.9),t:0};
 W.camFrom={...W.lastCam};W.blend=0;
 // well up the road, the Solarium out of sight behind, the camera rises over the coast while the rest of the half hour goes by; Charlie wakes and texts
 (async()=>{if(S){await until(()=>W.out.me.leg&&r.s<-240,60000);W.crane={t:0,from:{...W.lastCam}};await wait(3400);S.time.advanceTo('14:50');W.label={t0:W.t,text:'',sub:S.time.label()};
  await wait(1600);S.phone.enabled=true;await S.phone.receiveScript('charlie-woke');W.unbar=1;await wait(2500);S.goal()}})()}   // transitions: W.unbar, the bars go before the hand-over (the Taurus page has none)
// one car leaving: backwards out of the bay (facing the way it came), then forwards; returns [s,x,yaw,speed]
function pullOut(c,h,go){
 if(!go)return null;const P=c.leg?c.fwd:c.back,vmax=c.leg?min(15,2+c.t*1.4):1.8;c.t=(c.t||0)+h;
 const left=P.len-c.d;c.v=max(0,min(vmax,c.v+2.5*h,c.leg?99:sqrt(2*1.2*max(0,left))+.2));c.d=min(P.len,c.d+c.v*h);const [s,x,a]=P.at(c.d);
 if(!c.leg&&c.d>=P.len-.02){c.leg=1;c.d=0;c.t=0;c.v=0}
 return [s,x,c.leg?a:a+PI,c.leg?c.v:-c.v]}
function awayStep(r,h){const O=W.out;O.t+=h;const T=CARS.turbo;if(W.crane)W.crane.t+=h;
 const q=pullOut(O.her,h,O.t>1.2);if(q){T.roll=(T.roll||0)+q[3]*h;T.s=q[0];T.x=q[1];T.a=q[2];T.brake=abs(q[3])<.3?1:0}
 const m=pullOut(O.me,h,O.t>3.6);if(m)Object.assign(r,{s:m[0],x:m[1],yaw:m[2],v:m[3],rpm:1000+abs(m[3])*140})}

// ----- the race -----
// Coralie: quick everywhere, a little quicker when somebody is on her bumper, never waits long. Eli has to drive well to beat her
function drive(r,h){
 const [C]=r.o;if(!C)return;const d=C.d,gap=C.s-r.s;
 let p=1.075;if(gap>40)p=mix(1.075,1.03,sm(40,140,gap));if(gap<-4)p=mix(1.085,1.13,sm(4,70,-gap));if(r.s>finish-700&&gap>-30)p=max(p,1.085);
 const tight=.06*sm(.018,.032,abs(heading(C.s+16)-heading(C.s-2))/18);d.pace=p-tight;
 // she holds the middle when he is close behind, and moves over once
 r.block=r.block||{t:0,x:.6};const b=r.block;b.t-=h;
 if(gap>6&&gap<30&&b.t<=0&&abs(r.x-C.x)>.9){b.x=clamp(r.x*.8,-2.6,2.6);b.t=3.8}if(gap<=4||gap>50)b.x=.6;d.lane=ease(d.lane,b.x,1.2,h);d.amp=gap<50&&gap>4?.12:.3;d.near=gap>0?5.4:9}
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
function radio(r){
 const C=r.o[0];if(!C)return;const gap=C.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;     // kept until the radio is free; a pass or a pass back wins over 'near'
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;if(r.s<s+300)speak(r,l);return}
 if(r.s<160)return;                                                         // not off the line: they are side by side there
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>4&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,pose0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;pose0=pose;
 RT.opponents[0].home=RT.opponents[0].lane;
 ELINIGHT=RIDER.who.eli;ELIDAY=RIDER.who.eliday||RIDER.who.eli;if(RIDER.who.eliday)RIDER.who.eli=ELIDAY;     // the packed 'eli' is Eli in last night's clothes
 // the cream car is the player's from the race on: painted cream, the rig without its roof (see mine() in people.js)
 // (and while one of its doors is open the rig is drawn without them, see rigDoors() in people.js)
 pose=(...a)=>{rigDoors();if(MINE==='cream'){const u=use(vehicle,VT);gl.uniform4f(u.paint,...CREAM,1)}pose0(...a)};
 raceStep=(r,h,a)=>{
  W.t+=h;const S=STORY&&STORY.S;
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end){drive(r,h);if(r.clock>.3)radio(r)}step0(r,h,a);
   if(r.end&&STORY&&r.end>2.5)r.end=2.5;   // chain-check: held under the kit's 5.3 s depart(), which left the story (Space/Enter after the line)
   if(r.end&&STORY&&!W.ended){W.ended=1;W.gapEnd=r.o[0].s-r.s;S.flag('cancer.won',r.won?1:0);S.flag('cancer.time',+r.finishTime.toFixed(2));W.won=r.won}
   if(r.end&&STORY&&r.still>.4&&!W.homeT){W.homeT=1;goHome(false)}
   if(r.honk!==undefined&&r.clock>=r.honk){r.honk=undefined;horns()}
   if(W.ph==='race'&&STORY)peopleStep(h);
   return}
  r.end=0;
  if(W.ph==='kerb'||W.ph==='pullout'||W.ph==='roll'){kerbStep(r,h);peopleStep(h);return}
  if(W.ph==='drive'||W.ph==='park'){driveStep(r,h,a);return}
  if(W.ph==='away'){awayStep(r,h);peopleStep(h);return}
  if(W.ph==='home'){r.end=2.5;W.hm+=h;homeStep(r,h);if(W.direct&&!W.placed){W.placed=1;W.placedAt=0}peopleStep(h);
   if(W.placed&&!W.outing&&W.hm>W.placedAt+(W.direct?1.5:1.2)&&!W.walkOn){W.walkOn=1;W.ph='after';W.camA=wrap(W.eli.a);W.camFrom={...W.lastCam};W.blend=0;afterTalk()}return}
  if(W.ph==='torace'){W.tr+=h;peopleStep(h);if(W.tr>3.4&&!W.raceOn){W.raceOn=1;startRace()}return}
  // on foot
  if(W.look)W.look.t+=h;unstick(h);walk(h);peopleStep(h);offer()};
 // a safety net: on foot, if Eli is held (busy, or walked by the story) while nothing is going on (no talk, no line on screen, no walk, no door, no camera move)
 // for four seconds, he is given back to the player. Whatever left him held, he is never stuck by a car or on the deck
 function unstick(h){const e=W.eli,idle=!W.talking&&!W.look&&!W.crane&&!W.outing&&!(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)&&!e.go&&!e.ride&&!e.hide&&!(W.coralie&&W.coralie.go)&&!(W.charlie&&W.charlie.go);
  if((W.busy||e.auto)&&idle){W.stuckT=(W.stuckT||0)+h;if(W.stuckT>4){W.stuckT=0;W.busy=false;e.auto=0;e.ghost=0;e.aim=null;W.lockCam=0;console.warn('cancer: gave Eli back after a stall',W.ph,W.beat)}}else W.stuckT=0}
 // the camera: the kit's behind the car while driving and racing; on foot, behind Eli and a little above, turning after him
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='after'&&W.look)v=lookCam();
  else if(ph==='walk'||ph==='after'||ph==='home'&&W.direct)v=walkCam();
  else if(ph==='roll')v=arcMix(seaView(),chaseView(),sm(.6,ROLL.secs,W.po));
  else if(ph==='kerb')v=KERBVIEW;
  else if(ph==='pullout')v=arcMix(KERBVIEW,chaseView(),sm(0,1,W.po/3.6));
  else if(ph==='drive'&&W.drive0!==undefined&&W.t-W.drive0<3.4)v=arcMix(chaseView(),{pos:args[0],look:args[1],f:args[2]},sm(1.4,3.4,W.t-W.drive0));   // the kit's camera takes a moment to come up behind
  else if(ph==='park')v=parkCam(args);
  else if(ph==='home')v=homeCam(args);
  else if(ph==='torace')v=toRaceCam();
  else if(ph==='away')v=awayCam();
  else if(ph==='race'&&clock<RT.fly+3.4&&W.camFrom)v=arcMix({...W.camFrom,turn:-1},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(clock-RT.fly)/3.4));
  if(v){if(W.blend<1&&W.camFrom&&(ph==='walk'||ph==='after')){v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.blend=min(1,W.blend+.012)}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 // in the countdown the kit fades in from black and shows the road's name: here the picture is already there, so neither; Coralie's words on the grid instead
 movie=t=>{const f=sm(19.55,20.86,t);const b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
  const q=t-RT.fly;let at=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at&&q<at+n)line(l.who,l.text,sm(at,at+.14,q)*(1-sm(at+n-.16,at+n,q)),648);at+=n+.12}};
 raceUI=(S,t)=>{ui0(S,t);captions(S)};
 // the map in the corner (the kit's, ../../racekit/ui.js, and the same here): coming up to the point and round it, the whole loop is drawn at once, with gold arrows the way round
 mapHUD=S=>{
  const x=126,y=585;
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
  arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);
  ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
  const q=at(S.s,S.x),a=heading(S.s);
  const P=(s,x=0)=>{const [u,v]=sub(at(s,x),q);return [(u*cos(a)-v*sin(a))*1.2,30-(u*sin(a)+v*cos(a))*1.2]};
  const road=[],loop=S.s>A.j-200&&S.s<A.k+30;
  for(let i=-114;i<=160;i+=2)road.push(P(S.s+i));
  const L=[];if(loop)for(let s=A.j-30;s<=A.k;s+=2)L.push(P(s));
  for(const [w,c] of [[20,'#090f1a'],[15,'#dfdfd3'],[11,'#5f676c']]){if(loop)path(L,c,w);path(road,c,w)}
  if(loop)for(let s=A.j+45;s<A.k-20;s+=50){const [u,v]=P(s),[u2,v2]=P(s+4),d=hypot(u2-u,v2-v)||1,f=[(u2-u)/d,(v2-v)/d],n=[-f[1],f[0]];
   path([[u-f[0]*4+n[0]*3.6,v-f[1]*4+n[1]*3.6],[u+f[0]*3,v+f[1]*3],[u-f[0]*4-n[0]*3.6,v-f[1]*4-n[1]*3.6]],gold,2.6)}
  if(RT.park){const b=RT.park;if(abs(S.s-b.from)<190)path([P(b.from,b.x[0]),P(b.from,b.x[1]),P(b.to,b.x[1]),P(b.to,b.x[0])],ice,0)}
  else if(abs(S.s-finish)<140)path([P(finish,-8),P(finish,8)],gold,4);
  for(const e of S.tr)if(abs(e.s-S.s)<120){const [u,v]=P(e.s,e.x);arc(u,v,4,'#0e0f15',0);arc(u,v,2.8,'#aab3c2',0)}
  for(const o of S.o)if(abs(o.s-S.s)<170){const [u,v]=P(o.s,o.x);arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,RT.mode==='cruise'?ice:red,0)}
  ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()};
 // off the road, the picture is the page's own: no race card, no hints for the pedals; what to do, and who is speaking, is Sign13's
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'&&!(r.end&&W.homeT))return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 // the engine sound only while somebody drives; the sea always, louder on foot
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race'||W.ph==='drive'||W.ph==='park'||W.ph==='away'||W.ph==='pullout'||W.ph==='roll';if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25);surf(W.ph==='race'?.12:.30)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;mine('cream');CARS.cream.show=0;CARS.turbo.show=0;CARS.red.show=1;SHEET.off=1;RIDER.who.eli=ELIDAY;RT.music=1;
 // Charlie on the deck with the third radio; Coralie in her car; Eli in his. The others stay at the rail
 const ch=W.charlie;Object.assign(ch,{s:-3,x:-56.5,a:-PI/2,go:null,lift:0,sink:null,ghost:0,carry:0,want:'stand'});W.eli.hide=1;W.coralie.hide=1;
 W.camFrom={...W.lastCam};begin0(false);r.clock=0;FEAT.recover=true}
// everybody on foot, a step; p.ride: getting in or out of a car (rideStep), p.pose(p, h): a move laid over their own for a moment (the sheet, the key)
function peopleStep(h){doorStep(h);doorsStep(h);for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStep(p,h);continue}sinkStep(p,h);
 if(p===W.eli&&!p.auto){eliClip(p,h,W.t);if(p.aim&&W.talking){const tg=atan2(p.aim.x-p.x,p.aim.s-p.s);p.a+=wrap(tg-p.a)*min(1,h*4)}faceOnly(p,h)}else stepPerson(p,h,W.t);if(p.pose)p.pose(p,h)}}
function faceOnly(p,h){let f=[0,.04];const L=p.look||W.speaker;if(L&&L!==p&&W.talking){const a=headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));p.next-=h;if(p.next<0)p.next=2+hsh(floor(W.t*3),2)*4;p.blink=max(pulse((p.next-.1)/.07),0);p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(W.t*9.7)*.6+sin(W.t*14.3+1)*.4):0,16,h)}
async function afterTalk(){
 const c=W.coralie,e=W.eli;W.busy=true;c.look=e;
 // she comes round the back of the cars to him
 walkTo(c,[[c.s,-19.0],[e.s+.6,-19.2],[e.s-.2,-20.0]],e);for(let i=0;i<40&&c.go;i++)await wait(200);c.aim=e;e.aim=c;
 const won=STORY?STORY.S.flag('cancer.won'):1;
 await talkLines(won?RADIO.won:RADIO.lost,{with:['ELI','CORALIE'],cue(k){
  if(k==='coralie-bread'){c.aim=-PI/2;c.look=null;c.faceTo=[0,.2];setTimeout(()=>{c.faceTo=null},1300)}
  if(k==='hug'){c.aim=e;walkTo(c,[[e.s+cos(e.a)*.55,e.x+sin(e.a)*.55]],e);setTimeout(()=>{c.want='hug';W.eli.want='hug';W.hug=1},700);setTimeout(()=>{c.want='stand';W.eli.want='stand';W.hug=0},3400)}}});
 await wait(800);c.aim=null;e.aim=null;walkTo(c,[[0,-24],[0.6,-29.5],[-6.6,-31.6]],W.charlie);
 // the rest of lunch: the camera looks up the coast while half an hour goes by, and comes back. Meanwhile, out of the picture, Charlie has lain down on his lounger
 W.look={t:0,from:{...W.lastCam}};await until(()=>W.look.t>=2.7);placeCharlie();
 if(STORY){STORY.S.time.advanceTo('14:15');W.label={t0:W.t,text:'',sub:STORY.S.time.label()}}
 await until(()=>W.look.t>=8.6);W.look=null;W.busy=false;objective('Charlie \u00b7 the loungers');W.beat='sleep'}

// ----- the camera on foot, and on the way between -----
const flatView=v=>({pos:v.pos,look:v.look,f:v.f});
// can the camera stand here (on the deck or the parking, not in a car, a table, the pool house)
function open(s,x){const lot=inRect(s,x,[-55,24],[-6.9,-25.5]),deck=inRect(s,x,[SOL.s0,SOL.s1],[-25.5,-59.4]);if(!lot&&!deck)return false;for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.4&&s<s1+.4&&x<x0+.4&&x>x1-.4)return false;return true}
function walkCam(){
 const e=W.eli,o=posOf(e),run=W.run&&e.v>2,talking=W.talking&&W.speaker;
 // behind him: the camera turns to his heading while he walks, stays where it is while he stands
 if(e.v>.3&&!W.talking&&!W.lockCam)W.camA+=wrap(e.a-W.camA)*min(1,.016*(1+e.v*.6));
 let A=W.camA,D=run?4.6:3.9,Hc=1.85;
 if(talking){const p=W.speaker===e?(e.aim&&e.aim.s!==undefined?e.aim:null):W.speaker;if(p&&p.s!==undefined){const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s);W.talkA=W.talkA??W.camA;const want=dir-PI/2*(wrap(W.camA-dir+PI/2)>0?1:-1)*0+(wrap(W.camA-(dir-PI/2))<wrap(W.camA-(dir+PI/2))?-PI/2:PI/2);
   const sg=wrap(W.camA-dir)>0?1:-1;let ang=dir+PI+.85*sg;void want;
   const low=W.tess&&(p===W.tess||W.beat==='tess-talk'),R=low?5.2:4.2;   // somebody lying down: the camera stands back and looks down so the lounger is in the picture
   for(const k of [dir+PI+.85*sg,dir+PI-.85*sg,dir+PI/2*sg,dir-PI/2*sg,dir+PI]){const cs=m[0]-cos(k)*R,cx=m[1]-sin(k)*R;if(open(cs,cx)){ang=k;break}}
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const pos=at(m[0]-cos(W.tA)*R,m[1]-sin(W.tA)*R,zAt(e.s,e.x)+(low?2.45:1.75)),look=at(m[0],m[1],zAt(e.s,e.x)+(low?.85:1.35));return {pos,look,f:low?44:40}}}
 W.tA=undefined;
 // fix-clipping: in along the line from him to where the camera would be when it meets an umbrella's pole (the deck's other things are lower than
 // the eye; the pool house is kept off below); in at once, back out slowly. Under an umbrella (its valance hangs from 1.86 m over the deck, a table's
 // from 2.0) the eye goes down to 1.55 m instead of through the canvas
 {const d=[cos(A),sin(A)],Dm=D,poles=[...SOL.brellas,...SOL.tables];for(let t=.3;t<=Dm+.31;t+=.15){const qs=e.s-d[0]*t,qx=e.x-d[1]*t;if(poles.some(([s,x])=>hypot(qs-s,qx-x)<.3)){D=max(.7,t-.35);break}}
  W.camD=W.camD===undefined||D<W.camD?D:W.camD+(D-W.camD)*.035;D=W.camD;const cs=e.s-d[0]*D,cx=e.x-d[1]*D;
  for(const [s,x,R] of [...SOL.brellas.map(([s,x])=>[s,x,1.6]),...SOL.tables.map(([s,x])=>[s,x,2.0])])if(hypot(cs-s,cx-x)<R+.35)Hc=min(Hc,1.55)}
 W.camH=W.camH===undefined?Hc:W.camH+(Hc-W.camH)*.08;Hc=W.camH;
 // never inside the pool house: by its wall (the cabins) the camera stays on the deck side
 const d=[cos(A),sin(A)],cx=e.x-d[1]*D,cs=cx<-28.4&&cx>-58.6?max(e.s-d[0]*D,-39.5):e.s-d[0]*D,pos=at(cs,cx,zAt(e.s,e.x)+Hc),look=at(e.s+d[0]*2.2,e.x+d[1]*2.2,zAt(e.s,e.x)+1.15);
 // over the deck's edge the camera rises instead of sinking into the parking
 const zc=zAt(e.s-d[0]*D,e.x-d[1]*D);if(zc<zAt(e.s,e.x))pos[2]+=zAt(e.s,e.x)-zc;
 return {pos,look,f:44}}
function parkCam(args){const a=W.camFrom||{pos:args[0],look:args[1],f:args[2]},me=at(r.s,r.x,.7),q=sm(0,1,W.blend);   // the camera goes to the road's edge and keeps the car in the middle
 return {pos:lerp(a.pos,at(-66,9.5,6.5),q),look:lerp(a.look,me,sm(0,.35,W.blend)),f:mix(a.f,38,q)}}
// up the coast from the parking, away from the deck (the loungers and the rail are out of the picture), and back to Eli
function lookCam(){const L=W.look,up={pos:at(-22,-16.5,4.6),look:at(170,-58,14),f:46};if(L.t<2.7)return arcMix(L.from,up,sm(0,1,L.t/2.7));if(L.t<5.9)return up;return arcMix(up,walkCam(),sm(0,1,(L.t-5.9)/2.7))}
function toRaceCam(){const q=W.tr/3.4,sea={pos:at(-6,-34,6.5),look:at(30,-200,6),f:46};return arcMix(W.camFrom,{...sea,turn:-1},sm(0,1,q))}
function homeCam(args){
 // from behind the car, up and round to the road's edge by the turn, looking at the cream car as it comes in
 const me=at(r.s,r.x,.7),b={pos:at(-30,-3.2,5.2),look:me,f:44};if(!W.homeFrom)W.homeFrom={pos:args[0],look:args[1],f:args[2]};
 return arcMix(W.homeFrom,b,sm(0,1,W.hm/3.2))}
function awayCam(){const O=W.out,still={pos:at(-30,-3.2,5.2),look:lerp(at(-12,-20,.6),at(r.s,r.x,.8),sm(0,4,O.t)),f:44};if(!O.me.leg)return still;
 const ch={pos:at(r.s+8.5,r.x+.6,3.1),look:at(r.s-14,r.x,1.1),f:46},v=arcMix(still,ch,sm(0,4.5,O.me.t));if(!W.crane)return v;
 // up and back over the coast, looking on down the road the way they go
 const up={pos:at(r.s+34,9,24),look:at(r.s-150,-24,2),f:50};return arcMix(v,up,sm(0,1,W.crane.t/5.5))}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture off the road: what E does, the time when it jumps, the bars while somebody speaks -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'||W.ph==='after'||W.ph==='drive');
 const bars=(W.talking||W.look||W.crane||W.ph==='kerb'||W.ph==='pullout'||W.ph==='torace'||W.ph==='home'||W.ph==='park'||W.ph==='away')&&!W.unbar?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='drive'){ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,-r.s-20);txt('THE SOLARIUM',1230,52,'italic bold 20px Arial',pearl,'right',1);txt(left<30?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',1232,84,'italic bold 22px Arial',gold,'right');txt(round(r.v*2.23694)+' MPH',1232,110,'bold 14px Arial',pearl,'right',2);ctx.restore()}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if((W.ph==='walk'||W.ph==='after')&&W.t<8&&!W.talking&&W.beat==='arrive'){ctx.save();ctx.globalAlpha=sm(1,2,W.t)*(1-sm(6.5,8,W.t));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;if(W.label.text)txt(W.label.text,62,604,'italic 40px Georgia','#fffaf0');txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 if(W.ph==='race'||W.ph==='home')captions(r)}
