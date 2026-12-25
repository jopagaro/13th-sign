// ---------- VIRGO: outside Altair at one in the morning, the race home, the car park under the Lodge Gate. One page, one picture: no cut and no black ----------
// Saturday 14 October 2006, past midnight (Sunday 15 by the clock). The words are in ../../writing/saturday/SCRIPT.md, "1:00 AM · Virgo": sat-kerb, sat-why,
// sat-no-quartet, sat-challenge, road: virgo (the radio), sat-gates-won or -lost, sat-gates-end, and the texts charlie-eleven (02:05).
// Steps (WIRING.md says how they go into ../../systems/saturday.js): virgo-kerb (Eli on the Porsche's hood, Vera rides up, the two talks),
// virgo-dance (on foot: he asks her, the wall, the door, the challenge, into the car), virgo (the race), virgo-gates (the car park: her tag, the
// Ducati pushed off into the redwoods, Charlie's eleven texts; then the school page goes on from the picture Going Home ends on).
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.virgo)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[]};
const TINT={VERA:'#f3d7a4',ELI:'#ffb3a3',ALEXANDER:'#9fd0ff'};
const long=t=>max(1.6,.8+t.length*.055);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause, and its cue is acted on (onCue)
function speak(S,list,onCue){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue&&onCue)(S.cues=S.cues||[]).push([t,l.cue]);t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- the steps, if ../../systems/saturday.js has not got them yet (WIRING.md); the same objects as there -----
const HERE='../routes/virgo/The-13th-Sign-Virgo.html';
const VSTEPS=[
 {id:'virgo-kerb',scene:HERE,mode:'cine',title:'Virgo',time:'01:00',loc:'city',place:'Outside Altair',objective:''},
 {id:'virgo-dance',scene:HERE,mode:'onfoot',time:'01:20',loc:'city',place:'Outside Altair',objective:S=>S.flag('dlg.sat-challenge')?'Get in the Porsche':'Talk to Vera'},
 {id:'virgo',scene:HERE,mode:'race',time:'01:35',loc:'city',place:'Marlowe Street',objective:'Beat Vera home · the Lodge Gate'},
 {id:'virgo-gates',scene:HERE,mode:'cine',time:'01:41',loc:'academy',place:'Student car park',objective:''}];
(()=>{const D=window.Sign13Data;if(!D||!D.missions||!D.missions.saturday)return;const a=D.missions.saturday;if(a.some(s=>s.id==='virgo'))return;a.push(...VSTEPS.map(s=>({...s})))})();

// ----- the story -----
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.walking .s13-obj{display:block}';document.head.append(style);
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});
 if(!S.mission.here){S.ui.fade(false,1);return null}
 // past midnight: Sunday by the clock, also when the step is opened straight from the list (day 1 is Saturday)
 if(S.time.get()<2*1440)S.time.set(2*1440+S.time.get()%1440);
 const step=S.mission.step(),card=step.title?{date:S.time.dateLabel(),title:step.title,sub:S.time.label()}:null;
 if(card&&!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}
 const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);if(card){document.querySelector('.s13-card').style.transition='';S.ui.card(card,1800)}S.ui.fade(false)},30);
 return {S,step:step.id}})();
// what is happening: none (loading), kerb (on the hood, she rides up, they talk), walk (on foot), dance, mount (she gets on), torace (he gets in), race, after (the car park)
const W={ph:STORY?'none':'race',t:0,eli:null,vera:null,alex:null,talking:false,busy:false,camA:-PI/2,camFrom:null,blend:1,lastCam:null,prompt:'',act:null,beat:'',shot:null,shotT:0};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): the ride in and the talks on the hood, every scripted beat on foot (W.busy:
// the quartet and the dance, the challenge, getting in), Vera to her place on the line, the finish and the car park (the gates, the push, the phone,
// home). Walking about is the player's. undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='walk')return !!W.busy;
 return p==='kerb'||p==='torace'||p==='after'};
const byName=n=>({ELI:W.eli,VERA:W.vera,ALEXANDER:W.alex})[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=(f,ms=6e4)=>new Promise(res=>{const t0=performance.now(),k=setInterval(()=>{if(f()||performance.now()-t0>ms){clearInterval(k);res()}},30)});
function objective(t){if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks; cues (the lines in italics in the script) go to opts.cue
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;W.talkId=id;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){W.speaker=null;if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p&&!q.fixLook)q.look=p;if(!p.fixLook)p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
const linesOf=l=>l.filter(x=>x.text||x.cue).map(x=>x.text?{who:x.who,text:x.text}:{cue:x.cue,note:x.note,pause:x.pause||1400});

// ----- the places outside Altair (road metres: s up Marlowe Street from the Porsche's middle, x to the right, Altair's side) -----
// w3-links: since the re-route Altair is across the street, on the left (street.js ALT): the Porsche is valet-parked on the far kerb, facing home
const HOOD={s:1.92,lift:.27,eli:6.12,vera:5.02,closer:5.3};           // the front of the Porsche's hood, and where each of them sits on it
// motion-hood: the 911's bonnet itself (its mesh, docs/motion/tools/hood/hoodz.py), across the car every 4 cm from x -0.84: hip, what a pelvis finds
// to sit on 8 cm back from the nose (y 1.84; the wings' crests at |x| .6-.7 stand 17 cm over the bonnet's middle); hand, the top 40 cm further back.
// Seated people sit at the bonnet's height under them, not a fixed lift (.27 had Vera's hips 12 cm into the wing and Eli's floating)
const HOODZ={x0:-.84,dx:.04,hip:[.750,.774,.791,.801,.807,.810,.810,.807,.797,.773,.744,.703,.638,.641,.641,.642,.643,.644,.645,.646,.646,.646,.646,.646,.646,.646,.645,.644,.643,.642,.641,.703,.744,.772,.792,.801,.807,.810,.810,.807,.801,.791,.774],
 hand:[.522,.770,.808,.830,.836,.837,.801,.799,.738,.707,.712,.716,.716,.716,.718,.720,.721,.721,.721,.721,.723,.724,.725,.726,.724,.723,.721,.721,.721,.721,.719,.716,.714,.712,.738,.799,.799,.836,.837,.831,.809,.771,.522]};
const hoodZ=(t,cx)=>{const a=HOODZ[t],f=clamp((cx-HOODZ.x0)/HOODZ.dx,0,a.length-1.001),i=floor(f);return mix(a[i],a[i+1],f-i)};
const HSEAT=.65,HSTAND=.40;                                            // the seat height the hood clips were made for, and how far ahead of it they stand up
const hoodLift=x=>hoodZ('hip',x-RT.startX)-HSEAT;                      // road x -> how far the seated person is raised (the car is at RT.startX)
// the bonnet's top at a car point (x across, y along: the hand row's shape, falling 0.21 m per metre towards the nose as the bonnet does)
const hoodTop=(cx,cy)=>hoodZ('hand',cx)-.21*(cy-1.44);
// the hands: the clips put them flat on a panel at the seat's height; here they go down onto the bonnet's real top under them (and stay on the car),
// fully when the clip has them on its panel, not at all when it has them off it (people/acting.js p.plant.fix)
function hoodHands(p){return (k,Wr)=>{const g=Wr[2]-(HSEAT+.035-.21*(Wr[1]+.08)),c=1-sm(.03,.16,g);if(c<.01)return null;
 const cx=clamp(p.x-RT.startX+Wr[0],-.76,.76),cy=p.s+Wr[1],T=[cx-(p.x-RT.startX),Wr[1],hoodTop(cx,cy)+.035-p.lift];return [mix(Wr[0],T[0],c),Wr[1],mix(Wr[2],T[2],c)]}}
const HPUT=[HOOD.s-.02,HOOD.closer+.36];                              // motion-hood: where Vera puts her helmet down on the bonnet, on her right as she sits (between her and Eli)
const SPOT={s:3.75,x:4.15};                                            // where they dance: on the wet street off the Porsche's nose, across from Altair's door
// Vera's way in: round the corner out of Harbor Street at the end of the street behind, up the right-hand lane, and into the gap behind the Porsche
// (w3-links: the corner is Keep Up's cross street at its metre 9030, s -122, out of the left-hand arm)
const RIDE=[[-122,-34],[-120,-20],[-114,-6],[-104,2.4],[-84,3.6],[-56,3.9],[-30,4.3],[-14,5.1],[-7.5,5.75],[VB.s,VB.x]];
let RIDEP=null,VISOR=0;
function rideTrail(){if(RIDEP)return RIDEP;const P=RIDE,out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let k=0;k<24;k++){const t=k/24;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(P[P.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return RIDEP={p:out,L,len:L[L.length-1],at(d){let i=0,j=L.length-1;while(j-i>1){const m=(i+j)>>1;if(L[m]<d)i=m;else j=m}const q=clamp((d-L[i])/max(1e-6,L[j]-L[i])),A=out[i],B=out[j];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}

function cast(){
 if(W.eli)return;
 W.eli=person('w_eliopen',HOOD.s,HOOD.eli,0,{player:1});
 W.vera=person('w_vera',VB.s-.2,VB.x-1,0,{hide:1});   // motion-npc: her own pace (was 1.2 m/s, 1.3x her walk's)
 W.alex=person('w_alexnight',ALT.door-.2,-ALT.face-1.3,PI/2,{hide:1,ghost:1});   // w3-links: in Altair's doorway across the street, facing it
 blocks()}
// the Porsche at the kerb with nobody in it, the engine ticking; the kit's rig, as the race leaves it
function parkMe(){Object.assign(r,{s:0,x:RT.startX,yaw:0,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:0,end:0});RIDER.who.eli=NONE;CARLAMP.on=0}
function hideVera(){const o=r.o[0];if(o){o.s=-1e4;o.v=0;o.x=0;o.y=0;o.lean=0;o.br=0}}
function sitOn(p,x,lift){if(!hoodClips(p)){Object.assign(p,{s:HOOD.s,x,a:0,lift:lift??HOOD.lift,sitting:1,want:'sit',go:null,aim:null});p.w={sit:1};p.v=0;p.plant={to:1,w:1};return}   // motion-acting: hands on the hood behind the hips (people/acting.js)
 Object.assign(p,{s:HOOD.s,x,a:0,lift:lift??hoodLift(x),sitting:1,perch:1,want:'hood',go:null,aim:null});p.w={hood:1};p.v=0;p.plant={to:1,w:1,fix:hoodHands(p)}}   // motion-hood
// motion-hood: up onto the bonnet as people do it (castkit/perch.py, the person's own 'hoodon'): back to the nose, hands back onto the bonnet, a push up
// onto its edge and a slide back, weight on the hands; then 'hood', the loop (breathing, a shift of weight, Vera's left ankle over her right). The root
// stays at the seat while the clip plays, so its feet stay where they stood; down is the same clip backwards. k: 0 standing .. 1 perched
const hoodClips=p=>{const I=RIDER.who[p.model]&&RIDER.who[p.model].I;return !!(I&&I.clips.hood&&I.clips.hoodon)};
function hoodK(p,k,L){const c=RIDER.who[p.model].I.clips.hoodon;p.ph.hoodon=clamp(k,0,1)*(c[1]-1)/c[1];p.w={hoodon:1,sit:1e-4};p.s=HOOD.s;p.a=0;p.lift=L*sm(.3,.58,k);p.hk=k}   // (sit: a trace, so peopleStep leaves the legs to this)
// motion-player: sitting down on the hood is two moves, as people do it: a step or two back and round to just in front of the seat (the walk clip
// stepping by the distance, backwards when it goes back), then down: the hips go back the last 15 cm onto the hood as the sit pose comes in, which
// puts its feet where the standing feet were (they slid 0.4-0.5 m before, the body gliding the whole way on the blend). The seat is where it was.
const SITBACK=.15;
function shuffle(p,to,a1,k,s0,x0,a0,str){const q=sm(0,1,k),ps=p.s,px=p.x;p.s=mix(s0,to[0],q);p.x=mix(x0,to[1],q);p.a=a0+wrap(a1-a0)*q;
 const ds=p.s-ps,dx=p.x-px,f=ds*cos(p.a)+dx*sin(p.a);p.ph.walk=(p.ph.walk||0)+(f<0?-1:1)*hypot(ds,dx)/str}
function sitDown(p,x,done){if(hoodClips(p))return hoodDown(p,x,done);const s0=p.s,x0=p.x,a0=p.a,P1=[HOOD.s+SITBACK,x],d=hypot(P1[0]-s0,P1[1]-x0),tA=d>.04?max(.6,d/.4):0,str=RIDER.who[p.model].I.stride||1;let t=0,k=0;
 p.once=h=>{if(t<tA){t=min(tA,t+h);const kk=t/tA;shuffle(p,P1,0,kk,s0,x0,a0,str);const w=.85*sin(PI*kk);p.w={stand:1-w,walk:w,sit:1e-4};return}   // (sit: a trace, so peopleStep leaves these legs to this)
  k=min(1,k+h/1.3);const q=sm(0,1,k),c=sm(.2,.8,k);p.s=HOOD.s+SITBACK*(1-c);p.x=x;p.a=0;p.lift=HOOD.lift*sm(.35,1,k);p.w={stand:1-c,sit:c};
  if(k>.55&&!p.plant)p.plant={to:1};   // motion-acting: the hands go down onto the hood as she sits
  if(k>=1){p.once=null;p.sitting=1;p.want='sit';if(done)done()}}}
// motion-hood: to the spot 40 cm ahead of the seat (the same two moves: a step or two, backwards when it goes back, and round with her back to the car),
// then up onto the bonnet (1.65 s, the clip's own timing), the hands taking the weight as they go down (p.plant)
function hoodDown(p,x,done){const s0=p.s,x0=p.x,a0=p.a,P1=[HOOD.s+HSTAND,x],d=hypot(P1[0]-s0,P1[1]-x0),tA=d>.04?max(.6,d/.4):0,str=RIDER.who[p.model].I.stride||1,
  L=hoodLift(x),dur=RIDER.who[p.model].I.clips.hoodon[2];let t=0,k=0;
 p.once=h=>{if(t<tA){t=min(tA,t+h);const kk=t/tA;shuffle(p,P1,0,kk,s0,x0,a0,str);const w=.85*sin(PI*kk);p.w={stand:1-w,walk:w,sit:1e-4};return}
  if(!k){p.x=x;p.ph.stand=0;p.perch=0;p.plant={to:1,w:0,fix:hoodHands(p)};if(p===W.vera&&HELMET.on)p.reach={s:HPUT[0],x:HPUT[1],z:hoodTop(HPUT[1]-RT.startX,HPUT[0])+.12,to:1,k:'R',max:.55}}   // motion-hood: her right hand puts the helmet down
  k=min(1,k+h/dur);hoodK(p,k,L);
  if(k>=1){p.once=null;p.sitting=1;p.perch=1;p.want='hood';p.w={hood:1};p.ph.hood=0;p.lift=L;if(done)done()}}}
// motion-player: standing up is the same backwards: up first (the hips forward 15 cm over the feet as he rises), then he walks to his mark at his own
// pace (npcGo) and turns to face (he was carried 1.2 m in 1.1 s before, rising and sliding at once)
function standUp(p,to,done,face){const s0=p.s,x0=p.x;let k=0;p.sitting=0;if(p.plant)p.plant.to=0;   // motion-acting: hands off the hood
 if(p.perch&&hoodClips(p)){const L=p.lift,dur=RIDER.who[p.model].I.clips.hoodon[2];let k=1;p.perch=0;if(p.plant)p.plant.to=1;   // motion-hood: down off the bonnet, the clip backwards
  p.once=h=>{if(k>0){k=max(0,k-h/dur);hoodK(p,k,L);if(p.plant&&k<.35)p.plant.to=0;
    if(k<=0){p.once=null;p.s=HOOD.s+HSTAND;p.lift=0;p.want='stand';p.ph.stand=0;p.w={stand:1};p.vs=0;walkTo(p,[to],face);
     const t0=W.t,til=()=>{if((!p.go&&(face==null||abs(wrap(face-p.a))<.04))||W.t-t0>8){p.aim=null;if(done)done()}else setTimeout(til,16)};setTimeout(til,16)}}};return}
 p.once=h=>{if(k<1){k=min(1,k+h/1.1);const c=sm(.2,.8,k);p.s=s0+cos(p.a)*SITBACK*c;p.x=x0+sin(p.a)*SITBACK*c;p.lift=HOOD.lift*(1-sm(0,.6,k));p.w={stand:c,sit:1-c};
   if(k>=1){p.once=null;p.want='stand';p.w={stand:1};p.vs=0;walkTo(p,[to],face);
    const t0=W.t,til=()=>{if((!p.go&&(face==null||abs(wrap(face-p.a))<.04))||W.t-t0>8){p.aim=null;if(done)done()}else setTimeout(til,16)};setTimeout(til,16)}}}}

// ----- the beats -----
const near=(p,s,x,d)=>hypot(p.s-s,p.x-x)<d;
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,v=W.vera,al=W.alex;W.beat=id;
 if(id==='ride'){
  // the street, empty; Eli on the hood. A single lamp comes round the corner at the far end and up the street, slowly
  W.busy=true;W.shot='ride';W.shotT=0;sitOn(e,HOOD.eli);e.look={pos:at(-60,4,1.2)};WALL.level(.55,0);
  await wait(2600);W.rideOn=1;await until(()=>W.rideDone);
  // she stops in the gap behind the Porsche, a foot down, and lifts the visor: her eyes under the fringe
  e.look={pos:at(VB.s,VB.x,1.45)};await wait(700);W.visorTo=1;await wait(1900);
  // off the bike (the camera is on Eli), the helmet on the seat, and she walks up and sits on the hood, not very near
  W.shot='eli';W.shotT=0;await wait(900);W.swap='off';await until(()=>!W.swap);
  walkTo(v,[[VB.s+1.6,4.3],[HOOD.s+.35,HOOD.vera-.3]],null);v.look=e;await until(()=>!v.go,12000);   // motion-npc: 6.7 m at her own pace takes 7.8 s; 9 s was too tight
  await new Promise(res=>sitDown(v,HOOD.vera,res));W.shot='hood';W.shotT=0;e.look=v;v.look=e;await wait(900);
  await talk('sat-kerb',{with:['ELI','VERA'],cue(k,skip){
   if(k==='engine-ticks')W.tick=4;
   if(k==='quiet'){W.cab=0;e.look={pos:at(-150,0,1)};v.look={pos:at(-150,0,1)};setTimeout(()=>{e.look=v;v.look=e},skip?0:2200)}
   if(k==='vera-shoes'){v.fixLook=1;v.look={pos:at(HOOD.s+1.4,HOOD.vera,0)};setTimeout(()=>{v.fixLook=0},skip?0:2600)}}});
  await wait(1400);
  // a little nearer, or he has
  {const x0=v.x;let k=0;v.once=h=>{k=min(1,k+h/1.6);v.x=mix(x0,HOOD.closer,sm(0,1,k));if(v.perch){v.lift=hoodLift(v.x)+.025*sin(PI*sm(0,1,k));v.ph.hood=(v.ph.hood||0)+h/RIDER.who[v.model].I.clips.hood[2]}if(k>=1)v.once=null}}   // motion-hood: over the bonnet as it falls from the wing, the hips just off it
  await wait(1800);
  await talk('sat-why',{with:['ELI','VERA'],cue(k,skip){
   if(k==='laugh'){e.faceTo=[0,-.12];setTimeout(()=>e.faceTo=[0,0],skip?0:1600)}
   if(k==='quiet'){v.fixLook=1;v.look={pos:at(HOOD.s+.6,HOOD.closer,.55)};setTimeout(()=>v.fixLook=0,skip?0:2400);if(!skip){W.key=1;setTimeout(()=>{W.key=0},2400)}}}});   // fix-props: the key she turns over: the tag inset
  await wait(900);
  if(S&&S.mission.step().id==='virgo-kerb')S.goal();
  beat('up');return}
 if(id==='up'){
  // he gets up and stands in front of her; on foot from here: ask her
  W.busy=true;W.shot=null;await new Promise(res=>standUp(e,[HOOD.s+1.15,HOOD.closer+.35],res,PI+.25));e.a=PI+.25;e.look=v;   // motion-player: he walks there and turns (face)
  W.camA=PI-.2;W.camFrom={...W.lastCam};W.blend=0;W.ph='walk';W.busy=false;objective('Talk to Vera');return}
 if(id==='quartet'){
  W.busy=true;W.prompt='';objective('');e.aim=v;e.look=v;W.shot='quartet';W.shotT=0;WALL.level(.75,0);
  await talk('sat-no-quartet',{with:['ELI','VERA','ALEXANDER'],cue(k,skip){
   if(k==='the-wall'){e.fixLook=v.fixLook=1;e.look=v.look={pos:at(ALT.door,-ALT.face,2)};WALL.level(1,0);setTimeout(()=>{e.fixLook=v.fixLook=0;e.look=v;v.look=e},skip?0:1300)}
   if(k==='dance')danceStart(skip);
   if(k==='dance-still')W.danceStill=1;
   if(k==='nobody-moves'){DOORS.to=1;al.hide=0;al.look={pos:headPos(e)};W.shot='door';W.shotT=0;WALL.level(.4,1,.15)}
   if(k==='door-shuts'){DOORS.to=0;setTimeout(()=>{al.hide=1},500);WALL.level(1,0,.2);W.shot='dance';W.shotT=0}}});
  if(DOORS.to){DOORS.to=0;al.hide=1;WALL.level(1,0)}
  danceEnd();await wait(700);W.shot='challenge';W.shotT=0;
  await talk('sat-challenge',{with:['ELI','VERA'],cue(k,skip){if(k==='vera-key')W.key=1}});
  W.key=0;
  // she does not wait: back to the Ducati (the camera stays on Eli), helmet on, and she rolls it out beside the Porsche
  W.shot='eliface';W.shotT=0;walkTo(v,HELMET.to==='put'?[[HPUT[0]+.62,HPUT[1]-.12],[HOOD.s+.9,HOOD.vera-.9],[HOOD.s-.2,3.7],[VB.s+.6,VB.x-.95]]:[[HOOD.s+.9,HOOD.vera-.9],[HOOD.s-.2,3.7],[VB.s+.6,VB.x-.95]],null);v.look=null;e.look=v;
  await until(()=>!v.go,12000);W.swap='on';   // motion-npc: she walks at her own pace now (about 7-8 s here), so more room than 9 s
  await until(()=>!W.swap,6000);W.outT=0;W.out=1;   // motion-fix (23 Dec): this line had been run into the comment above, so it never ran and her Ducati never rolled out. The 6 s cap: the swap waits for the bike to be off camera; if it is not by then, the story goes on and the roll-out starts once the swap happens (W.out waits on !VB.parked)
  W.ph='walk';W.shot=null;W.camFrom={...W.lastCam};W.blend=0;W.camA=PI*.8;W.busy=false;e.look=null;e.aim=null;objective('Get in the Porsche');W.beat='tocar';return}
 if(id==='getin'){
  W.busy=true;W.prompt='';W.act=null;objective('');
  // motion-entry: to the handle, behind where the door swings (it swept through him at the old spot), the door opens, and only then does he step
  // into the gap and sit in (seatK); it shuts once his legs are in. Was: door and ride started in the same frame, and a snap of up to 1.3 m to the spot
  {const c=carOf(),[ws,wx]=carPt(c,-1.25,-1.05),[hs,hx]=carPt(c,-.92,-.42),[ss,sx]=carPt(c,...INOUT.e911.stand);
   walkTo(e,[[ws,wx]],atan2(hx-wx,hs-ws));await until(()=>!e.go&&e.aim!=null&&abs(wrap(e.a-e.aim))<.12,5000);e.look={pos:at(hs,hx,.75)};
   e.reach={s:hs,x:hx,z:.88,to:1};await wait(420);RDOOR.toL=1;await until(()=>RDOOR.L>.3,900);if(e.reach)e.reach.to=0;/* motion-acting: his hand to the handle (was a 250 ms wait), then the door */await until(()=>RDOOR.L>.75,1500);e.look=null;e.aim=null;
   walkTo(e,[[ss,sx]],c.a);await until(()=>!e.go,3500);e.aim=null;e.ride={t:0,dur:2.1,c:carOf(),out:0};await until(()=>!e.ride||e.ride.t>=e.ride.dur,4000)}
  e.hide=1;e.ride=null;RIDER.who.eli=ELITUX;await wait(120);RDOOR.toL=0;
  await wait(650);CARLAMP.on=1;W.ph='torace';W.camFrom={...W.lastCam};W.tr=0;
  if(S&&S.mission.step().id==='virgo-dance')S.goal();
  return}}
// the dance: half a song through a wall. Close, turning slowly on the spot, not well (the hold clip, with a sway and a step that goes wrong now and then)
function danceStart(skip){const e=W.eli,v=W.vera;if(HELMET.on)HELMET.to=v.perch&&hoodClips(v)?'put':'hood';W.dance={t:skip?9:0,a:-PI/2+.3,still:0,from:[[e.s,e.x,e.a],[v.s,v.x,v.a,v.lift,v.perch&&hoodClips(v)?1:0]]};v.perch=0;for(const p of [e,v]){p.go=null;p.aim=null;p.once=null;p.sitting=0;p.ghost=1;p.want='hug';p.slow=1;p.hugRate=.7}}
function danceStep(h){const D=W.dance;if(!D)return;const e=W.eli,v=W.vera;D.t+=h;const into=sm(0,2.4,D.t);D.still=ease(D.still,W.danceStill?1:0,.8,h);
 const turn=(1-D.still)*(.22+.08*sin(D.t*.7)),sway=(1-D.still*.7)*.07*sin(D.t*TAU*174/60/4);D.a+=h*turn*.32;
 const gap=mix(.36,.27,D.still),c=[SPOT.s+.05*sin(D.t*.5)*(1-D.still),SPOT.x+.04*cos(D.t*.43)*(1-D.still)],dir=D.a;
 e.s=c[0]-cos(dir)*gap/2;e.x=c[1]-sin(dir)*gap/2+sway;v.s=c[0]+cos(dir)*gap/2;v.x=c[1]+sin(dir)*gap/2+sway;e.a=dir;v.a=dir+PI;
 // from where they were (she gets up off the hood) into the hold
 // motion-hood: off the bonnet first, the way she got on it backwards (the hoodon clip, its own 1.65 s), then into the hold from where she stands
 const off=D.from[1][4]?RIDER.who[v.model].I.clips.hoodon[2]:0,intoV=off?sm(off,off+2.2,D.t):into;
 if(off&&D.t<off){const k=1-D.t/off;hoodK(v,k,D.from[1][3]);v.x=D.from[1][1];v.want='hoodon';if(v.plant)v.plant.to=k<.35?0:1}
 else if(off&&!D.down){D.down=1;v.s=HOOD.s+HSTAND;v.x=D.from[1][1];v.lift=0;v.a=0;v.want='hug';v.w={stand:1};v.ph.stand=0;D.from[1]=[v.s,v.x,v.a,0,1];if(v.plant)v.plant.to=0}
 if(into<1){const E=D.from[0];e.s=mix(E[0],e.s,into);e.x=mix(E[1],e.x,into);e.a=E[2]+wrap(e.a-E[2])*into}
 if(off&&D.t<off){}else if(intoV<1){const V=D.from[1];v.s=mix(V[0],v.s,intoV);v.x=mix(V[1],v.x,intoV);v.a=V[2]+wrap(v.a-V[2])*intoV;v.lift=(V[3]||0)*(1-sm(0,.5,intoV))}else v.lift=0;
 e.w.sit=0;if(!off)v.w.sit=into<.5?1-sm(0,.5,into):0;
 // her head on his shoulder once he stands still
 v.faceTo=[.35*D.still,.25*D.still];e.faceTo=[-.2*D.still,.1*D.still];e.fixLook=v.fixLook=1;e.look=v.look=null;
 // he gets a step wrong: "Left." "My left?"
 if(!W.danceStill&&W.talking&&W.speaker===v)e.x+=.015*sin(D.t*9)}
function danceEnd(){const e=W.eli,v=W.vera;W.dance=null;W.danceStill=0;for(const p of [e,v]){p.want='stand';p.slow=0;p.ghost=0;p.faceTo=[0,0];p.fixLook=0}e.look=v;v.look=e;
 // they let go and stand back half a step each, facing
 for(const p of [e,v]){p.sitting=0;p.lift=0;const s0=p.s,x0=p.x,d=p.a;let k=0;p.once=h=>{k=min(1,k+h/1.2);const q=sm(0,1,k);p.s=s0-cos(d)*.32*q;p.x=x0-sin(d)*.32*q;p.w={stand:sm(0,.7,k),hug:1-sm(0,.7,k)};if(k>=1){p.once=null;p.w={stand:1};p.want='stand'}}}}

// ----- the ride up, Vera's bike, her helmet -----
function outLegs(){const R=2.0,g=RT.opponents[0].g;let p=[VB.s,VB.x,VB.a||0];const legs=[];
 // motion-cars (wave 3): back 0.8 m on the right lock, forward 1 m on the left, then out: her old first back of 1.8 m took the tail to the
 // red car's nose (4 cm into its block); now it stays 47 cm off it, 87 cm off the post and over a metre off the Porsche (tools/overlap)
 for(const [dir,side,len] of [[-1,1,.8],[1,-1,1]]){const ph=len/R,arc=CARPATH.arc(p[0],p[1],dir>0?p[2]:p[2]+PI,R,ph,dir*side),e=arc[arc.length-1],na=p[2]+dir*side*ph;
  legs.push({pts:[[p[0],p[1]],...arc],back:dir<0,end:na,top:1,brake:.8,acc:.8,from:false,pause:.6});p=[e[0],e[1],na]}
 legs.push({pts:[[p[0],p[1]],[g[0],g[1]]],top:2.2,brake:.8,acc:.8,end:0,from:false});return legs}
function rideStep(h){
 const o=r.o[0];if(!o)return;
 if(W.rideOn&&!W.rideDone){const T=rideTrail(),R=W.ride||(W.ride={d:0,v:7.5});const left=T.len-R.d,vt=min(left<40?max(0,sqrt(2*1.15*max(0,left-.05))):7.5,R.d<24?4.5+R.d*.12:7.5);
  R.v=R.v>vt?max(vt,R.v-h*3.2):min(vt,R.v+h*1.5);R.d=min(T.len,R.d+R.v*h);const [s,x,a]=T.at(R.d);
  const ky=wrap(a-(heading(s)-heading(o.s||s)));o.lean=ease(o.lean||0,clamp(-(R.ya!==undefined?wrap(a-R.ya)/max(h,1e-3):0)*R.v*.04,-.4,.4),4,h);R.ya=a;
  Object.assign(o,{s,x,y:a,v:R.v,br:R.v>vt+.1||left<14?1:0});if(left<.05&&R.v<.05){W.rideDone=1;o.v=0;o.lean=0;o.y=0}}
 VISOR=ease(VISOR,W.visorTo||0,2.2,h);
 // the swap off the bike and on, done while the camera does not see the bike
 if(W.swap){const b=at(VB.s,VB.x,.9),dv=sub(b,eye),ok=dot(unit(dv),fwd)<cos(.62)||hypot(...dv)>60;
  if(ok&&W.swap==='off'){VB.parked=1;hideVera();HELMET.on=1;HELMET.to='arm';HELMET.p=null;const v=W.vera;Object.assign(v,{hide:0,s:VB.s+.2,x:VB.x-.95,a:.3});W.visorTo=0;VISOR=0;blocks();W.swap=null}
  else if(ok&&W.swap==='on'){VB.parked=0;HELMET.on=0;W.vera.hide=1;const o=r.o[0];Object.assign(o,{s:VB.s,x:VB.x,y:0,v:0,lean:0,br:1});W.visorTo=0;VISOR=0;blocks();W.swap=null}}
 // out beside the Porsche, where the start is (ROUTE grid)
 // motion-cars: she gets it out of its gap as a rider does, sitting on it with her feet down: the gap between Aria's car and the Porsche is too
 // tight to ride out of (the bike turns no tighter than 2 m), so back on the right lock, forward on the left, back again, then out across the
 // lane to her place beside the Porsche, the bars turned each way and the wheels rolled with her (it used to slide 3.5 m sideways, turning on
 // the spot). routes/shared/carpath.js; the race waits for her at 'torace'
 if(W.out&&!VB.parked&&o.s>-50){W.outT+=h;if(!W.vo)W.vo=CARPATH.manoeuvre(outLegs(),{s:VB.s,x:VB.x,a:VB.a||0,v:0,odo:VB.s},{wb:1.43,maxSteer:2.8,rate:9,holdBrake:30});
  if(W.outT>1.2){const M=CARPATH.step(W.vo,h);Object.assign(o,{s:M.s,x:M.x,y:M.a,v:M.v,br:M.brake,lean:0,cpSteer:M.steer,odo:M.odo})}}
 // the helmet: under her left arm while she is off the bike (on her lap on the hood), put down on the hood for the dance and picked up again, on the
 // seat while she pushes the bike at the gates
 if(HELMET.on){const v=W.vera,to=HELMET.to;let tg=null,a=heading(VB.s)+.4;
  if(to==='arm'&&v&&!v.hide&&v.perch!=null&&hoodClips(v)&&(v.sitting||(v.w.hoodon||0)>.5)){const [hs,hx]=HPUT;tg=at(hs,hx,zAt(hs,hx)+hoodTop(hx-RT.startX,hs)+.14);a=heading(HOOD.s)+2.2}   // motion-hood: put down on the bonnet beside her (her hands are on it)
  else if(to==='arm'&&v&&!v.hide){const sat=v.sitting||v.w&&v.w.sit>.5,f=sat?.14:.05,sd=sat?-.17:-.27,s=v.s+f*cos(v.a)-sd*sin(v.a),x=v.x+f*sin(v.a)+sd*cos(v.a);
   tg=at(s,x,zAt(v.s,v.x)+v.lift+(sat?.5:.98));a=heading(v.s)+v.a+PI/2}
  else if(to==='hood'){tg=at(HOOD.s+.12,HOOD.vera-.1,.8);a=heading(HOOD.s)+2.2}
  else if(to==='put'){const [hs,hx]=HPUT;tg=at(hs,hx,zAt(hs,hx)+hoodTop(hx-RT.startX,hs)+.14);a=heading(HOOD.s)+2.2}   // motion-hood: on the bonnet where she put it
  else if(to==='seat')tg=at(VB.s-.12,VB.x,.98);
  if(!tg)HELMET.on=0;else HELMET.p=HELMET.p?lerp(HELMET.p,tg,min(1,h*(to==='arm'?(v.perch!=null&&hoodClips(v)&&!v.hide&&(v.sitting||(v.w.hoodon||0)>.5)?6:14):3))):tg;HELMET.a=a;
  // she picks it up off the hood on her way back to the bike
  if(to==='hood'&&v&&v.go&&hypot(v.s-HOOD.s,v.x-(HOOD.vera-.1))<1.3)HELMET.to='arm';
  if(to==='put'&&v&&v.go&&hypot(v.s-HPUT[0],v.x-HPUT[1])<.85){HELMET.to='arm';v.reach={s:HPUT[0],x:HPUT[1],z:hoodTop(HPUT[1]-RT.startX,HPUT[0])+.12,to:1,k:'R',max:.45}}}}   // motion-hood: picked up as she passes the nose
// Vera rides with the visor shut; stopped at the kerb, it lifts and her eyes show under the fringe (racekit/rider.js: the visor's bone, 36)
function visorHook(){const d0=RIDER.draw;RIDER.draw=(root,M,air,o={})=>{if(o.who==='vera'&&VISOR>.01){const P=Array.isArray(M)?M.slice():Object.assign({},M);P[36]=rx(1.05*VISOR);return d0(root,P,air,{...o,open:VISOR})}return d0(root,M,air,o)}}

// ----- the race -----
// Vera's pace: an honest one. How fast a 996 can take each stretch on a good clean line (the grip the kit's vehicles have, braking before the bends, the
// climb), times her share of it on that stretch (VK). No waiting and no catching up: the kit's duel bends its pace to the player's (racekit/race.js
// duelPace); hers is the same whatever he does. She is strong off the line, downtown and on the bridge, and careful in the tunnels, down the pass and in
// the redwood lane, so her tail lamp is in front of him most of the way (20 to 80 m on a clean drive) and a clean drive catches her late: alongside past
// Summit Gas, by her through the Academy gates or the lane, home first by about half a second. A careful drive does not get by; a slow one never sees her
// again after the bridge. Pilot runs (pilot.js; README): 1.05 wins by 0.8 s, 1.12 by 0.4 s, 1.2 loses by 0.1 s, a slow one by seconds.
// VK: [from road metre, share of the clean line]; each joins the next over 60 m.
const VK=[[0,.9],[200,.92],[520,.879],[1090,.896],[1600,.997],[2170,.941],[2480,.864],[3050,.855],[3600,.786],[4146,.761],[4742,.687],[5200,.807],[5400,.775],[5480,.771],[5600,.76],[5700,.85]];
// VK was tuned on the old road home (5882 m); since 23 Dec the road from the ramp on is Keep Up's, backwards (../going-home/kroad.js), longer in the
// headland and the pass, with Keep Up's harder bends. Its marks are moved to the same places on that road: bridge, headland, tunnels, pass top, gates, finish.
{const P=[[0,0],[520,520],[1090,1090],[2170,2380],[2480,2540],[2760,2980],[2850,3110],[3050,3640],[5480,6868],[5882,7270]],
  to=s=>{let i=0;while(i<P.length-2&&s>P[i+1][0])i++;const [a,A]=P[i],[b,B]=P[i+1];return A+(B-A)*(s-a)/(b-a)};for(const v of VK){v[0]=Math.round(to(v[0]));if(v[0]>=2380)v[1]*=1.068}}   // and from the headland on she is 6.8% quicker, so the race comes out as before (README)
// w3-links (23 Dec): the road now starts at the real Altair and drives Keep Up's downtown (2168 m) where Marlowe Street was 520 m; the rest is +1648
const RERT=s=>s<520?s*S6740/520:s+(S6740-520);for(const v of VK)v[0]=Math.round(RERT(v[0]));
// and her share downtown a little lower (Union and Meridian Streets' two chicanes, the ramp up to the deck), so the race comes out as it did on the
// 7270 m road: pilots 1.05 and 1.12 win by 6.5 and 2.0 m, 1.2 loses by 2.7 m, no boost by 44 m (README)
for(const v of VK){if(v[0]===834)v[1]*=.94;if(v[0]===2168)v[1]*=.94*.985;if(v[0]===2738)v[1]*=.985}   // Union/Meridian Streets, the ramp, the deck
const vkAt=s=>{let i=0;while(i<VK.length-1&&s>=VK[i+1][0])i++;let k=VK[i][1];const B=30;
 if(i>0&&s<VK[i][0]+B)k=mix(VK[i-1][1],k,.5+.5*(s-VK[i][0])/B);if(i<VK.length-1&&s>VK[i+1][0]-B)k=mix(k,VK[i+1][1],.5-.5*(VK[i+1][0]-s)/B);return k};
const VGRIP=1.12;let VSPD=null;
function veraLimit(s){if(!VSPD){VSPD=[];for(let q=roadStart;q<trackEnd-4;q+=2){const c=abs((heading(q+8)-heading(q-3))/11);let v=10;while(v<62&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*VGRIP)v+=.25;VSPD.push(v)}
 for(let i=VSPD.length-2;i>=0;i--)VSPD[i]=min(VSPD[i],sqrt(VSPD[i+1]**2+2*2*(13/VGRIP+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)))}return VSPD[clamp(floor((s-roadStart)/2),0,VSPD.length-1)]}
function veraPace(o){let p=vkAt(o.s+4)*veraLimit(o.s+4);
 // "On the bridge she sits up and takes one hand off the bars. For three seconds nobody is racing."
 if(r.sitUp)p*=mix(1,.62,sm(0,.6,r.sitUp)*(1-sm(3,3.8,r.sitUp)));
 // and she brakes for the Lodge Gate as he does (world.js GATE), early enough to be down to a walk between the piers
 return min(p,sqrt(GATE.v**2+2*GATE.b*max(0,finish-o.s)))}
// off the line the bike goes first (the kit's opponents accelerate like a car): a little more pull while she is slow, nothing by 50 m/s
function launch(r,h){const o=r.o[0];if(!o||r.end||o.s>600)return;const P=veraPace(o);if(o.v<P)o.v=min(P,o.v+h*max(0,6-o.v*.12))}
const AT=(RADIO.at||[]).map(a=>[RERT(a.share*7270),a.lines]);   // w3-links: the shares were set on the 7270 m road (RERT above)
function radio(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined||r.s<300?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 for(const c of r.cues||[])if(!c.done&&r.clock>=c[0]){c.done=1;if(c[1]==='sits-up')r.sitUp=.001;if(c[1]==='roll')r.roll=1}
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||(l.some(x=>x.cue==='sits-up')?G.s:r.s)<s)continue;r.rows[i]=1;speak(r,linesOf(l),1);return}
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,linesOf(RADIO[pe]))}}

// ----- the car park under the Lodge Gate -----
const CP=(X,Y)=>[M.lodge+57+Y,X];                                     // campus metres (school.js) to this road's s, x
function after(){
 const S=STORY&&STORY.S;W.ph='after';W.af=0;W.camFrom={...(W.lastCam||{pos:campusAt(-12.75,-46.15,1.3),look:campusAt(-10.95,-48.12,.78),f:37.8})};W.blend=0;
 W.won=S?!!S.flag('virgo.won'):!!r.won;W.lines=0;
 if(S&&S.mission.step().id==='virgo')S.goal()}
async function gates(){
 const S=STORY&&STORY.S,e=W.eli,v=W.vera;await wait(900);
 // her bike stands where she stopped; she is off it (the camera is on the Porsche), and walks over as he gets out
 const st=VSTOP,[bs,bx]=CP(st[0],st[1]);Object.assign(VB,{s:bs,x:bx,a:0,parked:1});W.swap=null;hideVera();HELMET.on=1;HELMET.to='arm';HELMET.p=null;
 Object.assign(v,{hide:0,s:bs+.1,x:bx-.9,a:-PI/2,ghost:1,go:null});blocks();
 // motion-entry: the door opens first and he waits in the seat (R.until), legs out, up and out into the gap; a step out past the door's swing,
 // it shuts, then he walks to where he used to appear (was: out while the door was still opening, then a 0.7 m snap to this spot)
 RDOOR.toL=1;Object.assign(e,{hide:0,ghost:1});e.ride={t:0,dur:1.9,c:carOf(),out:1,until:()=>RDOOR.L>.75};RIDER.who.eli=NONE;await until(()=>e.ride.t>=e.ride.dur,4500);e.ride=null;e.want='stand';e.w={stand:1};e.lift=0;
 const [ds,dx]=carPt(carOf(),-1.3,.4),[os,ox]=carPt(carOf(),-1.9,-.25);walkTo(e,[[os,ox]],null);
 walkTo(v,[[ds+.4,dx+1.25]],e);W.shot='gates';W.shotT=0;await until(()=>!e.go,2500);RDOOR.toL=0;await wait(450);walkTo(e,[[ds,dx]],v);await until(()=>!v.go&&!e.go,12000);e.aim=v;v.aim=e;await wait(700);
 if(W.won)W.key=1;   // fix-props: the M-with-a-loop tag (the HUD inset) for the whole talk: "She holds the tag where the moon gets it"
 await talk(W.won?'sat-gates-won':'sat-gates-lost',{with:['ELI','VERA'],cue(k){if(k==='vera-looks'){v.fixLook=1;v.look=e;setTimeout(()=>v.fixLook=0,2400)}if(k==='vera-tag')W.key=1}});W.key=0;
 // the bike, pushed back out under the gate and into the redwoods beside the lane; the talk goes on across the car park
 v.aim=null;walkTo(v,[[bs+.1,bx-.85]],null);await until(()=>!v.go,12000);HELMET.to='seat';W.push={M:CARPATH.manoeuvre([{pts:[[bs,bx],...CARPATH.arc(bs,bx,0,2.0,PI,-1),[...CP(1.5,-56.5)],[...CP(1.2,-61)],[...CP(3.4,-66.5)],[...CP(5.6,-71)]],top:1.05,acc:.6,brake:.8}],{s:bs,x:bx,a:VB.a||0,v:0,odo:0},{wb:1.43,maxSteer:2.8,rate:9})};   // motion-cars: walked round on the bars, not spun
 e.aim=null;e.look=v;e.ghost=1;walkTo(e,[CP(-8.6,-46.6),CP(-7.4,-45.3)],null);await wait(2600);
 await talk('sat-gates-end',{with:['ELI','VERA'],cue(k){if(k==='vera-gone'){W.gone=1}}});
 await until(()=>W.push&&W.push.done,15000);v.hide=1;VB.parked=0;HELMET.on=0;
 // his phone, off since Leo's race: eleven texts at once
 // he turns to the Lodge Gate, where she went, and looks down at it: over his right shoulder, the phone's glow, the gate's lanterns and the lane beyond
 {const [gs,gx]=CP(0,-57.5),a0=e.a,a1=atan2(gx-e.x,gs-e.s);let k=0;e.once=h=>{k=min(1,k+h/1.1);e.a=a0+wrap(a1-a0)*sm(0,1,k);e.w={stand:1};if(k>=1)e.once=null};W.phoneA=a1}
 W.shot='phone';W.shotT=0;e.look=null;e.faceTo=[0,.45];
 if(S){S.time.advanceTo('02:05');S.phone.enabled=true;await wait(900);await S.phone.receiveScript('charlie-eleven');await wait(1800)}
 // and back to the Porsche in its bay, where the school page begins (Going Home's last picture)
 W.shot='home';W.shotT=0;e.faceTo=[0,0];await wait(5200);if(S)S.goal()}
// motion-cars: she walks it round on its bars (a U to the left, 2 m, she on the inside) and out under the gate: the bike's heading only from
// where its wheels roll (routes/shared/carpath.js), not swung half round where it stood and along straight lines with corners
function pushStep(h){const P=W.push;if(!P||P.done)return;const M=CARPATH.step(P.M,h),s=M.s,x=M.x,a=M.a;Object.assign(VB,{s,x,a,up:1,odo:M.odo,steer:M.steer});const v=W.vera;
 v.s=s-.15*cos(a)+.62*sin(a);v.x=x-.15*sin(a)-.62*cos(a);v.a=a;v.v=max(.3,M.v);v.go=null;if(M.done)P.done=1}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,park0,ELITUX=null;
function storyHooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;park0=parkedInView;
 ELITUX=RIDER.who.eliopen||RIDER.who.elitux||RIDER.who.eli;RIDER.who.eli=ELITUX;cabParts();visorHook();
 const dp=duelPace;duelPace=(o,r,D,h)=>D===DUEL?veraPace(o):dp(o,r,D,h);
 // Vera's lamp goes out with his for the last hundred yards
 const fl=fleet;fleet=(t,S_,F,racing,yaw)=>{fl(t,S_,F,racing,yaw);if(!r.roll||!r.o[0])return;const o=r.o[0],p=at(o.s,o.x,.9);for(const e of fleetList)if(e.rider==='Vera')e.dark=1;
  for(let i=F.glow.length-1;i>=0;i--){const g=F.glow[i];if(hypot(...sub(g.p,p))<2.2)F.glow.splice(i,1)}};
 parkedInView=()=>{const out=park0();
  if(VB.parked){const P=at(VB.s,VB.x,.15),M_=mm(tr(P),mm(rz(-heading(VB.s)-VB.a),VB.up?I:ry(.17))),e=sub(P,eye);out.push({m:CARMESH['996'],k:'car',s:VB.s,M:M_,d:hypot(...e),vis:1,paint:null,brake:0,steer:0,lean:0})}
  rigDoors();if(anyOpen(RDOOR)&&pts[10].model)doorsOf(out,RDOOR,pts[10].model,r.s,3);return out};
 raceStep=(r,h,a)=>{
  W.t+=h;const S=STORY&&STORY.S;doorsStep(h);DOORS.q=ease(DOORS.q,DOORS.to,DOORS.to?2.6:3.4,h);
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(r.sitUp)r.sitUp+=h;if(!r.end&&r.clock>.3)radio(r);if(r.o[0])r.o[0].d.cap=sqrt(GATE.v**2+2*GATE.b*max(0,finish-r.o[0].s));step0(r,h,a);launch(r,h);   // racing: the gate is the fair AI's cap (launch() is undone by its referee)
   if(r.roll&&!r.end)r.rpm=min(r.rpm,2600);
   if(r.end&&STORY){if(r.end>2.5)r.end=2.5;   // the kit stops stepping past 2.9 (its result card); the car park goes on
    if(!W.ended){W.ended=1;W.endT=W.t;S.flag('virgo.won',r.won?1:0);S.flag('virgo.time',+(r.finishTime||r.time).toFixed(2));W.won=r.won;
     // "Okay." or "You brake early.": on the radio as they roll in
     r.until=0;speak(r,linesOf(r.won?RADIO.won:RADIO.lost))}
    const o=r.o[0];if(o&&o.s<M.lodge-60&&W.t-W.endT>22){o.s=M.lodge-60;o.x=0}   // a long way back: she comes up the lane out of sight
    if(r.still>1.2&&(o&&o.parked||W.t-W.endT>13)&&!W.afterOn&&W.t-W.endT>(r.won?6:3)){W.afterOn=1;after()}}
   return}
  if(W.ph==='after'){r.end=2.5;r.v=0;W.af+=h;if(W.blend<1)W.blend=min(1,W.blend+h/2.4);r.clock=(r.clock||0)+h;peopleStep(h);pushStep(h);rideStep(h);if(W.af>.6&&!W.lines){W.lines=1;gates()}return}
  r.end=0;
  if(W.ph==='torace'){W.tr+=h;peopleStep(h);rideStep(h);if(W.tr>1.6&&!W.raceOn&&(!W.vo||W.vo.done||W.tr>14)){W.raceOn=1;startRace()}return}   // motion-cars: once she is at her place
  if(W.ph==='kerb'||W.ph==='walk'){if(W.blend<1)W.blend=min(1,W.blend+h/2.2);r.s=0;r.x=RT.startX;r.v=0;rideStep(h);danceStep(h);if(W.ph==='walk'&&!(W.busy&&W.eli.go))walk(h);peopleStep(h);/* motion-entry: not while the story walks him (eliWalk zeroes p.vs when p.go is set: he crawled) */offer();WALL.level(W.dance?(DOORS.to?.4:1):.75*(W.ph==='walk'?1:.75),DOORS.to?1:0)}};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='kerb'||ph==='walk'&&W.shot)v=shotCam();
  else if(ph==='walk')v=walkCam();
  else if(ph==='torace')v=toRaceCam();
  else if(ph==='after')v=W.shot?shotCam():null;
  // the kit's fly-round before the start is not shown (it would cut): the camera stays behind the car until the lights, then eases into the chase view
  else if(ph==='race'&&clock<22.4&&W.camFrom)v=clock<21?{...W.camFrom}:arcMix({...W.camFrom},{pos:args[0],look:args[1],f:args[2]},sm(21,22.4,clock));
  if(v){if(W.blend<1&&W.camFrom)v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;if(ph==='after')arriveCam=null;   // after the race the world's arrival camera would ignore these
  cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{const q=t-RT.fly;let at_=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at_&&q<at_+n)line(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 raceUI=(S,t)=>{if(!r.end)ui0(S,t);captions(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  // in the story the kit's "SPACE Skip" is not shown over the grid (video hides it; it hides nothing else before the lights)
  if(!STORY||mode!=='play'||W.ph==='race'&&!r.end)return paint0(t,S,view,mode,video||!!STORY&&W.ph==='race'&&t<RT.t0);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);
  // the Porsche's lamps are off at the kerb and in the car park: no halos at its head lamps (the kit draws them for the player's car unless it is a bike, F.me)
  lightFX(t,headLamps(S.s)>.5?F:Object.assign({},F,{me:F.me||1}));hud2(t);if(paused)paint0(t,S,view,mode,video)};
 // the engine only while he drives; the Ducati's idle while she sits on it at the kerb; the ticking of a hot engine
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race'&&!(r.roll&&r.s>M.lodge-100);if(!on)liveGain.gain.setTargetAtTime(W.ph==='race'?.04:0,audio.currentTime,.4);
  if(W.ph!=='race'&&W.ph!=='after'&&W.ph!=='none')WALL.level(...WALL_NOW());else if(W.ph==='race'||W.ph==='after')WALL.level(0,0,1.2)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
const WALL_NOW=()=>[W.ph==='after'?0:W.dance?(DOORS.to?.45:1):.7,DOORS.to?1:0];
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();parkMe();hideVera();
 if(id==='virgo-kerb'){W.ph='kerb';beat('ride')}
 if(id==='virgo-dance'){W.ph='kerb';VB.parked=1;HELMET.on=1;HELMET.to='arm';sitOn(W.vera,HOOD.closer);W.vera.hide=0;sitOn(W.eli,HOOD.eli);W.rideDone=1;blocks();beat('up')}
 if(id==='virgo'){VB.parked=0;W.vera.hide=1;W.eli.hide=1;Object.assign(r.o[0],{s:RT.opponents[0].g[0],x:RT.opponents[0].g[1]});startRace()}
 if(id==='virgo-gates'){W.eli.hide=1;W.vera.hide=1;r.won=S?!!S.flag('virgo.won'):true;homeNow();after()}}
// opened at the gates: the Porsche backed into its bay and Vera stopped by the turning circle, as the race leaves them
function homeNow(){const B=ARRIVE.bay;Object.assign(r,{s:M.lodge+57+B[1],x:B[0],yaw:PI/2,v:0,vel:0,end:2.5,still:2,arr:{ph:3,t:99,X:B[0],Y:B[1]}});RIDER.who.eli=ELITUX;
 const o=r.o[0];Object.assign(o,{s:M.lodge+57+VSTOP[1],x:VSTOP[0],v:0,y:0,lean:0,parked:1})}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;RIDER.who.eli=ELITUX;W.eli.hide=1;W.vera.hide=1;VB.parked=0;HELMET.on=0;CARLAMP.on=1;W.visorTo=0;
 W.camFrom={...(W.lastCam||{pos:at(-9,3,2.4),look:at(6,5,1),f:44})};begin0(false);r.clock=0;FEAT.recover=true}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStep2(p,h);continue}if(p.once){p.once(h);const I=RIDER.who[p.model].I;faceStep(p,h,W.t);if(p.want==='hug'||!p.sitting&&!p.w.sit)clips(p,h,I);continue}
 if(p===W.eli&&W.ph==='walk'&&!W.busy){const I=RIDER.who[p.model].I;npcCoast(p,h);clips(p,h,I);faceStep(p,h,W.t);continue}   // motion-player: npcCoast (the walker's turn, else it dies away)
 if(p.sitting){const I=RIDER.who[p.model].I,k=p.perch&&I.clips.hood?'hood':'sit';p.w={[k]:1};p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2];faceStep(p,h,W.t);continue}   // motion-hood: 'hood' on the bonnet
 stepPerson(p,h,W.t)}}
const rideStep2=(p,h)=>{rideStepPerson(p,h);faceStep(p,h,W.t)};
// ----- on foot: keys move Eli about the camera's view; Shift runs -----
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.eli,a=action;if(!W.talking&&!p.sitting&&!p.go&&!p.auto)p.want='stand';W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy})}
// what E does where Eli stands now
function offer(){
 const e=W.eli,v=W.vera,b=W.beat;W.prompt='';W.act=null;if(W.ph!=='walk'||W.talking||W.busy||e.once)return;
 const say=(t,fn)=>{W.prompt=t;W.act=fn};
 if(b==='up'&&!v.hide&&near(e,v.s,v.x,2.4))say('Vera',()=>beat('quartet'));
 else if(b==='tocar'){const [s,x]=carPt(carOf(),...INOUT.e911.stand);if(near(e,s,x,1.3))say('Get in',()=>beat('getin'))}}
// the person getting in or out of the Porsche (../libra/people.js rideStep, called here by another name: rideStep is the bike's here)
// motion-entry: one thing after another, not a spin while sliding: in, he turns his back to the seat on his feet (the turn steps: npcLegs),
// sits back and down into it, then swings his legs in to face ahead. Out (k from 1 to .25): legs out, up and out of the seat, and he is left
// standing in the gap facing out. R.until: the ride waits (at its start) until it says go: the door far enough open
const seatK=(k,out)=>{const turn=out?1:sm(0,.28,k),swing=sm(.7,1,k);return {m:sm(.25,.72,k),sit:sm(.22,.62,k),lift:sm(.32,.78,k),turn:turn-swing,feet:!out&&k<.3}};
function rideStepPerson(p,h){const R=p.ride;if(R.until&&!R.until())h=0;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-.75*q:q,c=R.c,S_=INOUT[c.kind],[s0,x0]=carPt(c,...S_.stand),[s1,x1]=carPt(c,S_.seat[0],S_.seat[1]);
 const g=seatK(k,R.out),a=c.a-PI*.5*g.turn,I=RIDER.who[p.model]&&RIDER.who[p.model].I;p.s=mix(s0,s1,g.m);p.x=mix(x0,x1,g.m);p.lift=S_.seat[2]*g.lift;p.v=0;p.go=null;p.jaw=0;
 if(g.feet&&I&&h>0){p.om=wrap(a-p.a)/h;p.da=0;p.a=a;p.want='stand';clips(p,h,I)}else{p.a=a;p.om=0;p.w={stand:1-g.sit,sit:g.sit}}}

// ----- the cameras -----
// set pieces, chosen by W.shot: each is where the camera wants to be; it eases there
function shotCam(){
 const e=W.eli,v=W.vera,sh=W.shot;W.shotT+=1/60;let c=null;
 const mid=(a,b)=>[(a.s+b.s)/2,(a.x+b.x)/2];
 if(sh==='ride'){
  // in front of the Porsche, low, looking back down the empty street: Eli on the hood, and far off the lamp coming round the corner
  const o=r.o[0],far=o&&o.s>-1e3?o:{s:-150,x:0},q=sm(0,1,W.shotT/40);
  c={pos:at(8.6-q*1.2,3.7+q*.4,1.05),look:lerp(at(-40,4.6,1.4),at(far.s,far.x,1.1),sm(-150,-40,far.s)*.5+sm(-40,-8,far.s)*.5),f:mix(36,40,q)}}
 else if(sh==='eli'){c={pos:at(HOOD.s+.5,HOOD.eli+1.75,1.35),look:at(HOOD.s-.25,HOOD.eli-.6,1.05),f:38}}   // from the pavement, across him: the bike behind is out of the picture
 else if(sh==='hood'){
  // the two of them on the hood, from the street before the car; closer on whoever speaks, slowly
  const sp=W.speaker,w=sp===e?-1:sp===v?1:0;W.hw=ease(W.hw||0,w,.25,1/60);const m=[HOOD.s,(e.x+v.x)/2];
  c={pos:at(m[0]+3.9-.25*abs(W.hw),m[1]-.55*W.hw-.2,1.12),look:at(m[0]+.1,m[1]+.18*W.hw,1.0),f:39-3*abs(W.hw)}}
 else if(sh==='quartet'||sh==='dance'||sh==='challenge'){
  // a slow turn round them, the Porsche and Altair's black front beside them
  const m=W.dance?[SPOT.s,SPOT.x]:mid(e,v),a=1.95-.12*sin(W.t*.07)-(sh==='dance'?.35*sm(0,30,W.shotT):0),R=sh==='challenge'?3.2:3.9;   // w3-links: from the kerb side, Altair across the street behind them
  c={pos:at(m[0]+cos(a)*R,m[1]+sin(a)*R,1.5),look:at(m[0],m[1],1.3),f:40}}
 else if(sh==='door'){const m=[SPOT.s,SPOT.x];c={pos:at(m[0]-2.6,m[1]+2.9,1.6),look:at(ALT.door-.5,(m[1]-ALT.face)/2-1.5,1.7),f:44}}   // w3-links: over them to Altair's door across the street
 else if(sh==='eliface'){c={pos:at(e.s+1.6,e.x+1.55,1.62),look:at(e.s,e.x,1.55),f:34}}
 else if(sh==='gates'){
  // the car park: the two of them by the Porsche's door, from the open side, the Lodge Gate behind
  const m=v.hide?[e.s,e.x]:mid(e,v);
  if(W.push&&!v.hide){const g=[(e.s+VB.s)/2,(e.x+VB.x)/2];c={pos:at(e.s+4.2,e.x-1.2,1.75),look:at(g[0],g[1],1.1),f:44}}   // from behind him, over the car park to her and the gate
  else c={pos:at(m[0]+5.4,m[1]+2.4,1.6),look:at(m[0]-1.2,m[1]-.6,1.2),f:40}}
 else if(sh==='phone'){const a=W.phoneA??e.a,f=[cos(a),sin(a)],rt=[-sin(a),cos(a)];   // over his right shoulder, towards the Lodge Gate
  c={pos:at(e.s-f[0]*1.45+rt[0]*.66,e.x-f[1]*1.45+rt[1]*.66,1.8),look:at(e.s+f[0]*9+rt[0]*.6,e.x+f[1]*9+rt[1]*.6,1.05),f:42}}
 else if(sh==='home'){c={pos:campusAt(...ARRIVE.eye),look:campusAt(...ARRIVE.look),f:ARRIVE.fov}}
 if(!c)return null;
 const L=W.shotCam||(W.shotCam={...c});const k=W.shotT<.05&&!W.shotSoft?.04:.03;L.pos=lerp(L.pos,c.pos,k);L.look=lerp(L.look,c.look,k);L.f=mix(L.f,c.f,k);return {pos:L.pos.slice(),look:L.look.slice(),f:L.f}}
// can the camera stand here
function open(s,x){if(s<-40||s>40||x<-10||x>11)return false;   // w3-links: the fronts on this side stand at 11.34 since the re-route
for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3)return false;return true}
function walkCam(){
 const e=W.eli,run=W.run&&e.v>2;if(e.v>.3)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 const A=W.camA,d=[cos(A),sin(A)];let D=run?4.6:3.9;for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx))break}D=camEase(e,d,D,open,{v:e.v});   // motion-eli: eased in, not snapped (walker.js camEase)
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;return {pos:at(cs,cx,1.85),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,1.15),f:44}}
// into the car: down behind it, where the kit's chase camera starts
function toRaceCam(){return arcMix(W.camFrom,{pos:at(-7.5,RT.startX-.6,2.2),look:at(8,RT.startX-.8,1.0),f:46},sm(0,1,W.tr/1.6))}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- over the picture off the road: what E does, the bars while somebody speaks, the key's tag -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'&&!W.talking&&!W.busy);
 const bars=W.talking||W.ph==='kerb'||W.ph==='torace'||W.ph==='after'||W.ph==='race'&&r.end?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&!W.talking&&!W.hinted){W.hintT=(W.hintT||0)+1/60;ctx.save();ctx.globalAlpha=sm(0,1,W.hintT)*(1-sm(5.5,7,W.hintT));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore();if(W.hintT>7)W.hinted=1}
 // the silver tag on her key: an M with a loop at the end (in sat-challenge), the same tag under the moon at the gates
 if(W.key){W.keyF=ease(W.keyF||0,1,3,1/60)}else W.keyF=ease(W.keyF||0,0,3,1/60);
 if(W.keyF>.01){ctx.save();ctx.globalAlpha=W.keyF;const x=1120,y=150;ctx.fillStyle='#0a0d14c0';ctx.beginPath();ctx.arc(x,y,58,0,TAU);ctx.fill();ctx.strokeStyle='#d9dde6';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(x-30,y+22);ctx.lineTo(x-30,y-18);ctx.lineTo(x-12,y+8);ctx.lineTo(x+6,y-18);ctx.lineTo(x+6,y+14);ctx.bezierCurveTo(x+6,y+30,x+30,y+30,x+26,y+12);ctx.bezierCurveTo(x+22,y-2,x+8,y+6,x+14,y+18);ctx.stroke();ctx.restore()}
 if(W.ph==='race')captions(r)}
