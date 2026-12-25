// ---------- LIBRA, 10 PM: the front steps and the race to Orpheus. One page, one picture: no cut and no black ----------
// Steps of Saturday (steplist.js puts them in until ../../systems/saturday.js has them; WIRING.md):
//   libra-steps (on foot, 9:55 PM): the front door of number 13 from outside, as the house page leaves it; Eli comes out. The headmaster waits on the
//     steps for his Jaguar (sat-steps-pembroke; at `maserati` Bianca's Maserati starts at the kerb, its lamps off). Eli walks to the Porsche; Tripp comes
//     out without his jacket (sat-steps-tripp) and goes back up the steps to the headmaster. Eli gets in, through the driver's door.
//   libra-race (10:05 PM): both cars pull out of the kerb and stop side by side up the street, facing east. Then the race, nowhere near the bridge
//     (lines.js, ../shared/ways-line.js): Beaumont Street to the Belvedere, left down Lantern Street, 15 % down the Heights' north face, to Lantern
//     Foot, where the road divides: straight on for the hill (Corso Avenue through Little Italy, Broadway), right for the harbor (Front Street, the
//     Embarcadero, Market Street, Union Street). Bianca takes the other one; the two come together again in Orpheus
//     Street, the line 28 m short of Orpheus's door. Both cars turn at the end of
//     the street and park at Orpheus's kerb where ../scorpio has them; Bianca gets out and goes in, Eli gets out and stands on the pavement: the
//     Scorpio page's first picture (WIRING.md).
// Positions: before the race this road's metres (ML: s east along Beaumont Street, x south); from the grid on, the race line's (LINE, lines.js).
// Everybody's facing (p.a) is against the line they stand on (drawPeople and faceStep below turn it into the compass).
const LIBRA10=(()=>{
const D10={on:0,ph:'',t:0,pw:null,bw:null,B:null,split:0,mz:1.2,bars:0,orph:0};
const RADIO10=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.libra)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[],hill:[],harbor:[]};
const TINT10={BIANCA:'#f6c7d6',ELI:'#ffb3a3'};
const long10=t=>max(1.6,.8+t.length*.055);
function line10(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT10[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
function speak10(S,list,onCue){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){if(l.cue&&onCue)(S.cues=S.cues||[]).push([t,l.cue]);t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long10(l.text)+.12}S.until=t+.5}
const caps10=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long10(x);if(q>0&&q<n)line10(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};
const lines10=l=>(l||[]).filter(x=>x.text||x.cue);

// ----- the Maserati's doors: its own cut and where one gets in (../leo/doors.js), for Bianca's car (people.js: mesh 'gransport', MASPAINT) -----
// cars-models (23 Dec): Bianca's car is the Maserati's own body now (cars/src/gransport.py: door shut lines at y -.56 and .66, the B post at -.58)
// cut along its own shut lines (../shared/doorclip.js, as ../leo/doors.js cuts the kit's cars), so the door comes away with clean edges
DOORCUT.gransport={seam:[[-.561,.22],[-.578,.5],[-.605,.7],[-.62,.9]],front:.66,lo:.222,top:1.0,card:.6,hx:.93};
INOUT.gransport={stand:[-1.3,-.36],seat:[-.393,-.071,-.247]};
const MASRAW=typeof data!=='undefined'&&data.models&&data.models.gransport&&data.models.gransport.bin||null;
const MASD=doorState();
const cab1=cabParts;
cabParts=()=>{cab1();const m=data.models&&data.models.gransport,cm=CARMESH.gransport;
 if(MASRAW&&m&&cm&&cm.parts&&m.parts&&m.parts[10]&&m.parts[12]&&m.parts[11]&&Array.isArray(m.parts[10].s)){try{const b=decode(MASRAW),C=clipCutS(DOORCUT.gransport,b,m.parts);
  CARMESH.gransport_open={...cm,parts:cm.parts.map((q,i)=>i===10?{...q,s:C.b10.body}:i===12?{...q,s:C.b12.body}:i===11?{...q,s:C.s11.body,g:C.g11.body}:q)};DOOR3D.gransport={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')}}catch(e){console.warn('libra: no doors for the Maserati',e)}}};
function masDoors(out,D,B,paint,s,d){const M3=DOOR3D.gransport;if(!M3)return;for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,hinge('gransport',sd,D[sd],D.max)),d,vis:1,paint,brake:0,steer:0,lean:0})}
const doorTick=(D,h)=>{for(const k of ['L','R'])D[k]=clamp(D[k]+clamp(D['to'+k]-D[k],-h/.55,h/.55))};

// ----- where things are -----
const G0=RACE.G0,MOUTH=RACE.M.mouth,FORK=RACE.M.fork,FKD=FORK+20;
const jOf=L=>L===RACE.LH?RACE.M.jH:RACE.M.jB;
const SC=(L,s,x)=>RACE.fromSc(L,s,x);                       // Scorpio's metres on Orpheus Street to a race line's
const FIN_SC=36;                                            // the line: 28 m short of Orpheus's door (Scorpio's metre 8)
const finOf=L=>SC(L,FIN_SC,0)[0];
// Scorpio's kerb (../scorpio/story.js KERB, ../scorpio/WIRING.md): the Porsche in front, the Maserati behind, both nose to the crossing; the bikes; Eli
const KERB10={porsche:[-11,5.3],maserati:[-17.5,5.3],black:[-5.2,5.75],red:[-2.0,5.75],eli:[-7.6,7.55,.35]};
const ARRIVE10={pos:[-25.5,3.4,1.9],look:[-2,8.4,1.55],f:44};
const arriveCam=L=>{const p=SC(L,ARRIVE10.pos[0],ARRIVE10.pos[1]),q=SC(L,ARRIVE10.look[0],ARRIVE10.look[1]);return {pos:at(p[0],p[1],ARRIVE10.pos[2]),look:at(q[0],q[1],ARRIVE10.look[2]),f:ARRIVE10.f}};
const BIKES10={black:{s:KERB10.black[0],x:KERB10.black[1],paint:[.0010,.0010,.0013]},red:{s:KERB10.red[0],x:KERB10.red[1],paint:[.348,.0011,.0037]}};
// a point's nearest place on a line, near s0..s1: {s, x, d}
function proj(L,P,s0,s1){let b=1e18,bi=0;const n=L.T.length;for(let s=max(roadStart,floor(s0));s<=min(roadStart+n-2,Math.ceil(s1));s++){const p=L.T[s-roadStart],d=(p[0]-P[0])**2+(p[1]-P[1])**2;if(d<b){b=d;bi=s}}
 const a=L.T[bi-roadStart],c=L.T[min(n-1,bi-roadStart+1)],dl=hypot(c[0]-a[0],c[1]-a[1])||1,dx=(c[0]-a[0])/dl,dy=(c[1]-a[1])/dl,u=P[0]-a[0],v=P[1]-a[1];return {s:bi+u*dx+v*dy,x:u*dy-v*dx,d:sqrt(b)}}
// her metres on her own line as the player's line counts them: the same to the fork, in proportion on the branches, the same again after them
// (on the branches by how far through it one is in time, driving each as fast as it goes: tabOf below)
function mapTo(s,Lh,Lm){if(Lh===Lm||s<=FORK)return s;const jh=jOf(Lh),jm=jOf(Lm);if(s>=jh)return s-jh+jm;
 const A_=cumOf(Lh),B_=cumOf(Lm),f=A_.at(s)/A_.end;let lo=FORK,hi=jm;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(B_.at(m)/B_.end<f)lo=m;else hi=m}return (lo+hi)/2}
const CUM=new Map();
function cumOf(L){let C=CUM.get(L);if(C)return C;const j=jOf(L),c=[0];for(let s=FORK;s<j;s+=2)c.push(c[c.length-1]+2/refAt(L,s+1));
 C={c,end:c[c.length-1],at(s){const u=clamp((s-FORK)/2,0,c.length-1),i=min(c.length-2,floor(u));return mix(c[i],c[i+1],u-i)}};CUM.set(L,C);return C}

// ----- the cast at ten -----
const who10=n=>({ELI:W.eli,PEMBROKE:W.pem,TRIPP:W.tripp,BIANCA:W.bianca,VALET:W.valet})[n];
function cast10(){cast();if(W.pem)return;
 W.pem=person('w_pemtux',A.house+1.1,7.45,-PI/2-.35,{});   // motion-npc: everyone at their own pace (they were 1.2 to 1.4 m/s, 1.2x to 1.5x their walks')
 W.tripp=person('w_trippshirt',A.house+.3,ST.door+1.0,-PI/2,{hide:1});
 W.bianca=person('l_bianca',0,0,0,{hide:1});blocks()}
function talk10(id,o={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;const ppl=(o.with||[]).map(who10).filter(Boolean);W.talkWith=ppl;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped)return;for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(o.cue)o.cue(l.cue);return}
   const p=who10(who);if(p){p.talk=1;for(const q of ppl)if(q!==p&&!q.fix)q.look=p;if(!p.fix)p.look=last&&last!==p?last:ppl.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
// the player's car and Bianca's, as the walkers reckon them (facings against the line)
const carOf2=()=>({s:r.s,x:r.x,a:r.yaw,ah:r.yaw,D:RDOOR,kind:'e911'});
const masCar=()=>{const c=CARS.bianca;return {s:c.s,x:c.x,a:c.a,ah:c.a,D:MASD,kind:'gransport'}};
// in: round to the driver's door, it opens, he sits down into the car, it shuts (../cancer/story.js getIn)
async function getIn10(p,cf,seat,via=[]){
 let c=cf();const st=carPt(c,...INOUT[c.kind].stand);Object.assign(p,{auto:1,ghost:1,aim:null,look:null,hide:0,talk:0});
 // motion-entry: wait behind the door's sweep facing its handle (doorWait, doorHandle: people.js), it opens, then the step into the gap and in
 // (seatK). Was: stood where the door swings through, and sat in 0.38 s after it started opening
 const wt=doorWait(c),hd=doorHandle(c),hf=atan2(hd[1]-wt[1],hd[0]-wt[0]);
 walkTo(p,[...via,wt],hf);await until(()=>!p.go,14000);p.go=null;p.aim=hf;await until(()=>abs(wrap(p.a-hf))<.08,2000);   // motion-npc: the turn steps now (up to 1.5 s)
 c=cf();p.reach={s:hd[0],x:hd[1],z:.9,to:1};await wait(420);c.D.toL=1;await until(()=>!cf().D||cf().D.L>.3,900);if(p.reach)p.reach.to=0;/* motion-acting: the hand to the handle, then the door */await until(()=>doorOpen(cf()),1500);p.aim=null;walkTo(p,[st],c.ah);await until(()=>!p.go,3500);p.go=null;p.aim=null;
 p.ride={c,t:0,dur:1.9,out:0};await until(()=>!p.ride||p.ride.t>=p.ride.dur,4000);
 p.hide=1;p.ride=null;p.lift=0;p.w={stand:1};if(seat)seat();await wait(120);c.D.toL=0;await wait(600);p.auto=0;p.ghost=0}
// out: the door opens, the walker stands up out of the seat, it shuts behind them
async function getOut10(p,cf,unseat){
 // motion-entry: seated until the door is well open (R.until), out facing out (no p.a=c.ah in one frame), a step out past the door's swing, it shuts
 const c=cf();Object.assign(p,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0});p.ride={c,t:0,dur:1.9,out:1,until:()=>doorOpen(c)};rideStep(p,0);p.ride.t=0;p.hide=1;
 c.D.toL=1;await wait(220);if(unseat)unseat();p.hide=0;
 await until(()=>!p.ride||p.ride.t>=p.ride.dur,4500);p.ride=null;p.lift=0;p.w={stand:1};p.aim=null;
 {const S=INOUT[c.kind];walkTo(p,[carPt(c,S.stand[0]-.65,S.stand[1])],null);await until(()=>!p.go,2500);p.go=null}
 await wait(250);c.D.toL=0;await wait(450);if(!D10.orph)clear_(p);p.auto=0}
// a Maserati starting, low, from across the pavement
function rumble(){try{if(!audio||muted)return;const t=audio.currentTime,o=audio.createOscillator(),o2=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();
 o.type='sawtooth';o2.type='square';o.frequency.setValueAtTime(34,t);o.frequency.linearRampToValueAtTime(82,t+.45);o.frequency.linearRampToValueAtTime(44,t+1.7);o2.frequency.setValueAtTime(17,t);o2.frequency.linearRampToValueAtTime(41,t+.45);o2.frequency.linearRampToValueAtTime(22,t+1.7);
 f.type='lowpass';f.frequency.value=320;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.12);g.gain.setTargetAtTime(.05,t+.9,.6);
 o.connect(f);o2.connect(f);f.connect(g);g.connect(audio.destination);o.start(t);o2.start(t);D10.idle={o,o2,g}}catch(e){}}
// fix-props: a mobile ringing in the other car, through two sets of glass: two trills, low and muffled
function ring10(){try{if(!audio||muted)return;const t=audio.currentTime,f=audio.createBiquadFilter(),g=audio.createGain();f.type='lowpass';f.frequency.value=1100;g.gain.value=0;f.connect(g);g.connect(audio.destination);
 for(const k of [0,1]){const t0=t+k*.75,o=audio.createOscillator(),o2=audio.createOscillator();o.type='square';o2.type='square';for(let i=0;i<10;i++){o.frequency.setValueAtTime(i%2?1320:1760,t0+i*.04);o2.frequency.setValueAtTime(i%2?660:880,t0+i*.04)}o.connect(f);o2.connect(f);o.start(t0);o2.start(t0);o.stop(t0+.42);o2.stop(t0+.42);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.075,t0+.02);g.gain.setValueAtTime(.075,t0+.38);g.gain.linearRampToValueAtTime(0,t0+.42)}}catch(e){}}
function hush(){const I=D10.idle;if(!I)return;D10.idle=null;try{const t=audio.currentTime;I.g.gain.setTargetAtTime(0,t,.3);I.o.stop(t+1.5);I.o2.stop(t+1.5)}catch(e){}}

// ----- libra-steps -----
// the first picture: from the street beside the Porsche's nose (he parked it facing east, libra-build 24 Dec), the steps and the open front door
const DOORSHOT=()=>({pos:at(A.house-4.6,1.25,1.62),look:at(A.house+.15,ST.door,1.8),f:40});
async function steps(){
 const S=STORY&&STORY.S,e=W.eli,pm=W.pem;D10.ph='steps';W.ph='walk';W.busy=true;
 parkMe();RIDER.who.eli=NONE;Object.assign(e,{s:A.house,x:ST.door+1.0,a:-PI/2,hide:0,ghost:1,auto:1,go:null,aim:null,look:null,lift:0,speed:0});e.w={stand:1};   // motion-npc: his own pace
 W.valet.look=null;W.shot='door';W.shotT=0;W.blend=1;W.camFrom=null;objective(null);
 await wait(500);DOOR.to=1;await until(()=>DOOR.q>.7,3000);
 walkTo(e,[[A.house,ST.door-.45],[A.house-.12,8.45],[A.house-.42,6.75],[A.house-.62,6.05]],null);pm.look=e;
 await until(()=>e.x<8.4,6000);DOOR.to=0;await until(()=>!e.go,9000);e.aim=pm;e.look=pm;
 await until(()=>abs(wrap(atan2(pm.x-e.x,pm.s-e.s)-e.a))<.06,1800);   // motion-npc: he turns to Pembroke with the walker's stepping turn (e.aim), not a 0.6 s spin
 W.camFrom={...W.lastCam};W.blend=0;W.shot=null;e.ghost=0;e.auto=0;W.camA=wrap(e.a);
 await talk10('sat-steps-pembroke',{with:['ELI','PEMBROKE'],cue(k){if(k==='maserati'){CARS.bianca.who='biancanight';CARS.bianca.shake=W.t;rumble();W.camFrom={...W.lastCam};W.blend=0;W.shot='mas';W.shotT=0;setTimeout(()=>{if(W.shot==='mas'){W.camFrom={...W.lastCam};W.blend=0;W.shot=null}},2600)}}});
 if(W.shot){W.camFrom={...W.lastCam};W.blend=0;W.shot=null}
 pm.look=null;pm.aim=-PI/2-.35;e.look=null;e.aim=null;
 const c=carOf2();W.camA=atan2(c.x-e.x,c.s-e.s);W.camFrom={...W.lastCam};W.blend=0;W.busy=false;W.hintT=W.t;objective('Get in the Porsche');D10.ph='free'}
// near the car: Tripp comes out, they talk across the roof; then in
async function tripp(){
 const S=STORY&&STORY.S,e=W.eli,t=W.tripp,pm=W.pem,c=carOf2(),st=carPt(c,...INOUT.e911.stand);D10.ph='tripp';W.busy=true;objective(null);
 Object.assign(e,{auto:1,ghost:1,aim:null,look:null});
 // libra-build: he parked it facing east, so its driver's door is on the kerb: from the steps straight to it; from the street, round the nearer end
 const end=e.s>c.s?c.s+3.0:c.s-3.0,kerbSide=st[1]>c.x;walkTo(e,(e.x>2.4)===kerbSide?[st]:[[end,e.x],[end,kerbSide?5.6:2.55],st],kerbSide?-PI/2:PI/2);
 await wait(600);Object.assign(t,{s:A.house+.3,x:ST.door+1.0,a:-PI/2,hide:0,ghost:1,go:null,look:null,aim:null});t.w={stand:1};DOOR.to=1;
 await until(()=>DOOR.q>.6,3000);walkTo(t,[[A.house+.2,ST.door-.45],[A.house,8.45],[A.house-.5,6.7],...(kerbSide?[[A.kerb-3.2,5.75]]:[[A.kerb-.35,5.45]])],e);   // kerb side: by the Porsche's nose, on the pavement
 await until(()=>t.x<8.4,7000);DOOR.to=0;await until(()=>!t.go&&!e.go,14000);e.aim=t;e.look=t;t.aim=e;t.look=e;await wait(500);
 W.camFrom={...W.lastCam};W.blend=0;
 await talk10('sat-steps-tripp',{with:['ELI','TRIPP','PEMBROKE'],cue(k){
  if(k==='tripp-stands'){t.fix=1;t.look={pos:at(c.s,c.x,1.05)};setTimeout(()=>{t.look={pos:at(A.house+.6,ST.line+.2,5.2)}},1200)}
  if(k==='tripp-goes'){D10.pagesT=W.t;t.fix=0;t.look=null;t.aim=null;walkTo(t,[[A.house-.55,6.65],[A.house-.75,7.7]],pm);pm.look=t;W.talkWith=[e,t];W.camFrom={...W.lastCam};W.blend=0;W.shot='steps2';W.shotT=0}
  if(k==='tripp-decides'){t.fix=1;t.aim=e;t.look=e;setTimeout(()=>{t.fix=0},2600)}}});
 t.fix=0;pm.look=null;t.look=null;t.aim=pm;e.look=null;e.aim=null;await wait(450);
 // in, through the driver's door
 W.camFrom={...W.lastCam};W.blend=0;W.shot='in';W.shotT=0;
 await getIn10(e,carOf2,()=>{RIDER.who.eli=ELITUX});
 await wait(500);if(S)S.goal();pre()}

// ----- libra-race: out of the kerb and up the street, side by side facing east -----
// libra-build (24 Dec): he parks the Porsche himself on the drive to dinner, facing the other way (story.js kerbPose: the flags libra.park.*); so at
// ten it turns round in the street: out of the space and along to where both kerbs are clear, a three-point turn there on the 911's own lock
// (CARPATH.threePoint: forward to the right across the street, back, forward away), and then up the street past the house to the line like before
// motion-cars: road10()/drive10() (a trail's speeds, and a car moved along it) gave way to routes/shared/carpath.js
const ARC=(cs,cx,R,a0,a1,n=9,dir=1)=>{const o=[];for(let i=1;i<n;i++){const t=mix(a0,a1,i/n);o.push([cs+dir*R*sin(t),cx+R*cos(t)])}return o};
function pre(){
 const S=STORY&&STORY.S;D10.ph='pre';W.ph='pre';LINE=null;track=ML.T;W.camFrom={...(W.lastCam||DOORSHOT())};W.blend=0;W.shot=null;objective(null);
 RIDER.who.eli=ELITUX;W.eli.hide=1;CARS.bianca.who='biancanight';if(!D10.idle)rumble();
 // the grid: 45 m up the street from the door, he on the bay side, she on the other (ML metres)
 const G=RACE.G0;
 // fix-clipping: Tripp's M6 stands 7.4 m ahead of the Porsche (a 2.9 m gap): he backs up 1.5 m while she pulls away, then leaves the kerb on full lock
 // (the old line passed through the M6's tail)
 // motion-cars: both cars driven as cars (routes/shared/carpath.js): he backs the 1.5 m, stops, and leaves the kerb on two arcs of the 911's own
 // lock (5.6 m: out 35 degrees, then straight beside the M6), not a line no car could steer; heading only from where it rolls, front wheels
 // steered from the bend, wheels rolled by the distance, the speed eased; up the street to the line facing east, where both stop
 const [ks,kx,ka]=kerbPose(),from={s:ks,x:kx,a:ka};let legs;
 if(abs(wrap(ka))>PI/2){
  // out of the space to the right, round the Jaguar (A.kerb-11, on this kerb) and past the SUV on the far one (A.kerb-6.5), along to the stretch
  // where both kerbs are clear (A.kerb-13.5 to -28), the three-point turn there across the whole street, then back past the house to the line.
  // Planned against the parked cars with the 911's own lock (5.6 m); no corner comes within 15 cm of a car
  const R=5.6,K=A.kerb,X1=1.6,ph=Math.acos(clamp(1-(kx-X1)/(2*R),-1,1)),o1=CARPATH.arc(ks,kx,ka,R,ph,1),m1=o1[o1.length-1],o2=CARPATH.arc(m1[0],m1[1],ka+ph,R,ph,-1);
  const T0={s:K-18.5,x:3.0,a:PI};
  legs=[{pts:[[ks,kx],...o1,...o2,[K-13.8,X1+.1],[K-16.3,2.5],[T0.s,T0.x]],from:false,top:4,lat:2.2,end:PI,pause:.45},...CARPATH.threePoint(T0,{side:1,R,p1:1.4,p2:.8,out:2})];
  Object.assign(legs[1],{top:2.8,lat:2,pause:.45});Object.assign(legs[2],{top:1.9,pause:.45});
  const L3=legs[3];L3.pts.push([K-8,1.5],[K,1.4],[K+10,1.45],[K+19,2.0],[A.house+30,2.3],[G-9,2.3],[G,2.3]);Object.assign(L3,{top:9,lat:3.0,brake:2.8,acc:2.4,end:0})}
 else{const k0=ks-1.5,R=5.6,ph=Math.acos(1-2.02/(2*R)),o1=CARPATH.arc(k0,kx,0,R,ph,-1),m1=o1[o1.length-1],o2=CARPATH.arc(m1[0],m1[1],-ph,R,ph,1);   // the old way, nose east
  legs=[{pts:[[ks,kx],[k0,kx]],back:true,end:0,top:.75,brake:.8,acc:.8,from:false,pause:.4},{pts:[[k0,kx],...o1,...o2,[A.kerb+12,1.85],[A.kerb+19,2.2],[A.house+30,2.3],[G-9,2.3],[G,2.3]],top:9,lat:3.0,brake:2.8,acc:2.4,end:0,from:false}]}
 D10.me={legs,from,wait:2.4,M:null};
 const c=CARS.bianca;D10.her={M:CARPATH.manoeuvre([{pts:[[c.s,c.x],[c.s+4.5,3.3],[c.s+11,2.45],[A.house+30,.2],[G-8,-2.2],[G,-2.3]],top:9,lat:3.0,brake:2.8,acc:2.2,end:0}],{s:c.s,x:c.x,a:c.a||0,v:0,odo:c.s},{holdBrake:.8})};
 D10.preT=0;D10.ch=null}
function preStep(h){
 D10.preT+=h;const me=D10.me,her=D10.her,c=CARS.bianca,H=her.M;
 if(!H.done||H.t<2){CARPATH.step(H,h);Object.assign(c,{s:H.s,x:H.x,a:H.a,brake:H.brake,lit:1,steer:H.steer,odo:H.odo,acc:H.acc,lat:H.lat,v:H.v})}
 // fix-clipping: round the U-turn he keeps a car's length and a half behind her (he caught her on the arc and drove into her)
 const M=me.M;
 if(M&&!H.done){const p=at(r.s,r.x),q=at(c.s,c.x),dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy),hh=heading(r.s)+(r.yaw||0);M.cap=d<12&&dx*sin(hh)+dy*cos(hh)>.3*d?max(0,(d-6.8)*1.6):null}else if(M)M.cap=null;
 // motion-cars / libra-build: from half a second in, the pull-out pre() planned (the three-point turn when he parked facing east), on the brakes between legs
 if(!M&&D10.preT>.5){me.M=CARPATH.manoeuvre(me.legs,{...me.from,v:0,odo:r.s},{holdBrake:.8})}
 if(me.M){const N=me.M;CARPATH.step(N,h);Object.assign(r,{s:N.s,x:N.x,yaw:N.a,v:N.v,vel:N.v*sin(N.a),turn:N.steer,roll:0,skid:0,brake:N.brake,rpm:880+N.v*140,end:0});CARPATH.wheels(N.odo);me.done=N.done}   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 else Object.assign(r,{s:me.from.s,x:me.from.x,yaw:me.from.a,v:0,rpm:880,end:0,brake:1});
 her.done=H.done;
 if(me.done&&her.done&&!D10.go){D10.go=W.t}
 if(D10.go&&W.t-D10.go>.6&&D10.ph==='pre'){CARPATH.wheels(null);startRace10()}}
// the camera through it: behind the Porsche, its heading eased, so it swings round the turn after the car
function preCam(){const h=heading(r.s)+r.yaw;D10.ch=D10.ch==null?h:D10.ch+wrap(h-D10.ch)*.035;const p=at(r.s,r.x),a=D10.ch;
 return {pos:[p[0]-sin(a)*7.4,p[1]-cos(a)*7.4,p[2]+2.35],look:[p[0]+sin(a)*12,p[1]+cos(a)*12,p[2]+.85],f:44}}

// ----- the race -----
const DUEL10={script:[[0,0],[1e5,0]],free:1e5};
function setRace(L){LINE=L;track=L.T;finish=finOf(L);ROUTE.length=finish;
 // at the fork, Lantern Foot is open: the car may go straight on (the hill) while the harbor's line bends away right
 // and out of the corner into Orpheus Street, a little more room before the parked cars
 RT.halfAt=s=>!D10.pw&&LINE===RACE.LB&&s>FORK-6&&s<FKD+3?max(RACE.halfOf(LINE,s),RACE.M.split(s)+4.4):s>LINE.sv.o-12&&s<LINE.sv.o+40?max(RACE.halfOf(LINE,s),mix(5.6,3.4,sm(LINE.sv.o-12,LINE.sv.o+40,s))):RACE.halfOf(LINE,s);
 const sk=k=>{const v=L.sv;for(let i=0;i<v.kind.length;i++)if(v.kind[i]===1&&v.k[i]>=k)return i+roadStart;return 1e5};
 const M=RACE.M,H=M.hill,B=M.harbor;
 RT.sections=[[0,'Beaumont Street'],[M.bel-25,'The Belvedere'],[M.top-10,'Lantern Street'],...(L===RACE.LH?[[M.foot+10,'Corso Avenue \u00b7 Little Italy'],[H.piazza-60,'The Piazza \u00b7 San Lorenzo'],[H.bway-30,'Broadway'],[H.side,'Broadway \u00b7 downtown']]
  :[[M.fork+10,'Vallejo Street'],[B.kl6880-12,'Front Street'],[B.pier-20,'Pier Street'],[B.emb-20,'The Embarcadero'],[B.market-60,'The Market Hall'],[B.market+30,'Market Street'],[B.union-10,'Union Street']]),[L.sv.o,'Orpheus Street']]}
function startRace10(){
 const S=STORY&&STORY.S;hush();
 // everybody still in Beaumont Street, to the race line's metres (the street, from the grid)
 for(const p of PEOPLE_ON){if(p.rl)continue;p.rl=1;p.s=p.s-G0}
 CARS.bianca.show=0;RIDER.who.eli=ELITUX;W.eli.hide=1;
 setRace(RACE.LB);RT.startX=2.3;RT.stop=0;RT.traffic=null;RT.checkpoints=[];RT.dest='Orpheus';RT.place='Beaumont Street';
 RT.opponents=[{name:'Bianca',k:'car',mesh:'gransport',driver:'biancanight',guide:false,pace:1,duel:DUEL10,lane:0,amp:.4,ph:0,paint:MASPAINT,slot:false,g:[0,-2.3],lim:3.72,near:10,clear:2,side:2.15}];
 Object.assign(D10,{ph:'race',pw:null,bw:null,B:null,split:0,mz:1.2,won:null});W.ph='race';
 W.camFrom={...W.lastCam};begin0(false);clock=21-8.4;D10.g0=clock;r.clock=0;r.until=0;r.say=[];FEAT.recover=true;FEAT.splits=false;
 if(S)objective('Beat Bianca to Orpheus \u00b7 downtown')}
// her speed along a line: the kit's own reckoning of how fast a bend can be taken (pilot.js vtab), braking ahead of the tight ones
const TAB=new Map();
function tabOf(L){let T=TAB.get(L);if(T)return T;T=[];const n=L.T.length;
 for(let s=roadStart;s<roadStart+n-12;s+=2){const c=abs((headingL(L,s+8)-headingL(L,s-3))/11);let v=10;while(v<60&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13+9.8*(heightL(L,roadStart+2*i+2)-heightL(L,roadStart+2*i))/2)));TAB.set(L,T);return T}
const refAt=(L,s)=>{const T=tabOf(L);return T[clamp(floor((s-roadStart)/2),0,T.length-1)]};
// how hard she drives each part (tuned with pilot.js: a clean drive beats her by a little on either way, a sloppy one does not)
const K10={hill:.91,harbor:1.3,tail:1.07,band:.035};   // race-difficulty 25 Dec: about x1.3 (refAt leaves out raceStep's steer-in hold; a driver who drives the car as it goes won by 12-13 s), and her top speed on her own road is the 911's 59.2 (was 62): that driver now wins either way by under a second Was {hill:.70,harbor:.91,tail:.82}: w3-links 23 Dec (the lead): harbor .95 -> .91, her pace when you take the hill; checked in the browser, a 1.12 drive wins the hill by 1.8 s, sloppy still loses both ways
function herK(L,s){const j=jOf(L);return s<FORK?1:s<j?(L===RACE.LH?K10.hill:K10.harbor):K10.tail}
function herPace(o,r){const L=LINE,ref=refAt(L,o.s),gap=o.s-r.s;
 // to the fork she keeps with him, a few metres ahead, never much slower than the road allows
 // as the road comes to divide she drops in behind him, so that he can take either side and she the other
 if(o.s<FORK){const G=r.s>FORK-620&&!D10.pw?-9:3;return clamp(r.v+clamp((G-gap)*.7,-6,5),ref*.8,ref)}
 return ref*herK(L,o.s)*(1-K10.band*clamp(gap/120,-1,1))}
function herSplit(o,h){const B=D10.B,ref=refAt(B.L,B.s),gap=mapTo(B.s,B.L,LINE)-r.s,pace=ref*herK(B.L,B.s)*(1-K10.band*clamp(gap/120,-1,1));
 B.v=clamp(B.v+h*clamp((pace-B.v)*1.95,-13,9.85-B.v*.082),0,59.2);B.s+=B.v*h;
 const bc=(headingL(B.L,B.s+16)-headingL(B.L,B.s-2))/18,lim=RACE.halfOf(B.L,B.s)-.89;B.x=ease(B.x,clamp(clamp(bc*116,-1.55,1.55),-lim,lim),2.63,h);B.br=pace<B.v-1.5?1:0}
// the fork: whichever road the car is nearer when the two are 7 m apart is the one he has taken
function forkMe(){
 if(D10.pw||r.s<FKD)return;const P=atL(LINE,r.s,r.x),q=proj(RACE.LH,P,r.s-20,r.s+40),S=STORY&&STORY.S,o=r.o[0];D10.fk={s:+r.s.toFixed(1),x:+r.x.toFixed(2),d:+q.d.toFixed(2),qs:+q.s.toFixed(1),qx:+q.x.toFixed(2)};
 if(q.d<abs(r.x)){const h0=headingL(LINE,r.s);setRace(RACE.LH);r.s=q.s;r.x=q.x;r.yaw=wrap(r.yaw+h0-headingL(LINE,r.s));D10.pw='hill'}else{setRace(RACE.LB);D10.pw='harbor'}
 // she took the same road and is well ahead on it, out of sight round the bend: she went the other way after all
 const B=D10.B;if(B&&B.L===LINE&&B.s-r.s>110){const L2=LINE===RACE.LH?RACE.LB:RACE.LH;B.s=mapTo(B.s,LINE,L2);B.L=L2;B.x=0;D10.bw=D10.pw==='hill'?'harbor':'hill';D10.swap=1}
 if(B&&B.L===LINE){o.s=B.s;o.x=B.x}
 if(S)S.flag('libra.way',D10.pw);speak10(r,lines10(RADIO10[D10.pw]),1)}
// she decides as she comes up to it, by which side he is keeping to (the other one), and goes over to her side
function herFork(o,h){
 if(!D10.B){if(D10.pw)D10.bw=D10.pw==='hill'?'harbor':'hill';else if(o.s>FORK-300&&o.s<FORK-60)D10.bw=r.x>.8?'hill':r.x<-.8?'harbor':D10.bw||'hill'}
 const d=o.d,on=D10.bw&&!D10.B&&o.s>FORK-320&&o.s<FKD+4;d.lane=on?(D10.bw==='hill'?-2.6:1.9):0;d.amp=on?0:.4;if(on)o.side=D10.bw==='hill'?-1:1;
 if(D10.bw&&!D10.B&&o.s>=FKD){const L=D10.bw==='hill'?RACE.LH:RACE.LB,P=atL(LINE,o.s,o.x),q=L===LINE?{s:o.s,x:o.x}:proj(L,P,o.s-20,o.s+40);D10.B={L,s:q.s,x:q.x,v:o.v,br:0}}}
function herStep(o,h){
 herFork(o,h);const B=D10.B;if(!B){D10.split=0;return}
 const was=D10.split;D10.split=B.L!==LINE&&!(r.s>=jOf(LINE)&&B.s>=jOf(B.L))?1:0;
 if(D10.split){herSplit(o,h);o.s=mapTo(B.s,B.L,LINE);o.x=B.x;o.v=B.v;o.y=0;o.br=B.br;o.lean=0}
 else if(B.L!==LINE){if(was){o.s=mapTo(B.s,B.L,LINE);o.x=B.x;o.v=B.v}B.L=LINE;B.s=o.s;B.x=o.x;B.v=o.v}
 else{B.s=o.s;B.x=o.x;B.v=o.v}}
function radio10(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||[0,0];r.ev=r.ev||{};
 const ev=r.was===undefined||r.s<300||D10.split?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';if(!D10.split)r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 if((r.until||0)>r.clock)return;
 const AT=(RADIO10.at||[]).map(a=>[a.share*finish,a.lines]);
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;speak10(r,lines10(l),1);return}
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO10[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak10(r,lines10(RADIO10[pe]),1)}}
function raceTick(r,h,a){
 r.clock=(r.clock||0)+h;const o=r.o[0];
 // fix-props: the beats in the road talk (speak10 queues them): 'phone', a phone ringing in her car
 for(const c of r.cues||[])if(!c.done&&r.clock>=c[0]){c.done=1;if(c[1]==='phone')ring10()}
 if(!r.end&&r.clock>.3)radio10(r);
 step0(r,h,a);
 if(!r.end){forkMe();if(o)herStep(o,h)}
 else if(D10.ph==='race')finish10()}

// ----- after the line: both cars on to the end of the street, round, back to Orpheus's kerb; out, Bianca in, Eli on the pavement -----
function finish10(){
 const S=STORY&&STORY.S,o=r.o[0],L=LINE;D10.ph='after';W.ph='after';D10.won=!!r.won;D10.afT=0;r.end=.5;D10.split=0;
 if(S){S.flag('libra.won',D10.won?1:0);S.flag('libra.time',+(r.finishTime||r.time).toFixed(2));if(!S.flag('libra.way'))S.flag('libra.way',D10.pw||'harbor')}
 if(D10.sim)return;
 r.until=0;speak10(r,lines10(D10.won?RADIO10.won:RADIO10.lost),1);
 const F=(s,x)=>SC(L,s,x);
 // in Scorpio's metres: on the right of the street going west (x < 0), round at its end, back east along Orpheus's side
 const way=(end)=>[...[[-2,-2.6],[-24,-3.2],[-37,-4.6]].map(p=>F(...p)),...ARC(-46,.2,5.0,PI,0,10,-1).map(p=>F(...p)),...end.map(p=>F(...p))];
 const me=[[r.s,r.x],...way([[-38,4.6],[-28,3.1],[-19,2.95],[-15.2,3.35],[-12.8,4.55],[-11,5.3]])];
 const her=[[o.s,o.x],...way([[-38,4.6],[-29,3.6],[-22.5,4.4],[-19.3,5.1],[-17.5,5.3]])];
 // motion-cars: both driven as cars (routes/shared/carpath.js): taken from the speed and line each had at the flag (a lead-in along its own
 // heading), braked at 4 to 5 m/s^2 (it was up to 11), round the turn on its lock at walking pace, wheels steered and rolling the way it goes,
 // lined up with the kerb before it stops. Bianca is drawn as her own car from here (CARS.bianca), as she is once parked
 const legs=(pts,v)=>[{pts,top:30,lat:3.0,brake:4.2,acc:2.5,hard:7,end:PI}];
 D10.me={M:CARPATH.manoeuvre(legs(me,r.v),{s:r.s,x:r.x,a:r.yaw||0,v:r.v,steer:r.turn||0,odo:r.s},{holdBrake:.9})};
 D10.her={M:o?CARPATH.manoeuvre(legs(her,o.v),{s:o.s,x:o.x,a:o.y||0,v:o.v,odo:o.s},{holdBrake:.9}):null};
 D10.lead=o.s>r.s?'her':'me';D10.gap0=abs(o.s-r.s);
 if(o)Object.assign(CARS.bianca,{L,s:o.s,x:o.x,a:o.y||0,show:1,who:'biancanight',lit:1,shake:null,brake:0,steer:0,odo:o.s,v:o.v});if(o){o.s=-1e5;o.v=0}
D10.camFrom={...W.lastCam};W.blend=0;W.camFrom=D10.camFrom;D10.ch=null}
function afterStep(h){
 D10.afT+=h;r.clock=(r.clock||0)+h;const me=D10.me,her=D10.her,c=CARS.bianca;if(!me||!me.M)return;const M=me.M,H=her&&her.M;
 // the one behind keeps its distance until the one in front has stopped
 const G=(D10.gap0||0)-15,dm=M.c.d+M.i*1e3,dh=H?H.c.d+H.i*1e3:0;
 M.cap=H&&D10.lead==='her'&&!H.done&&dm>dh+G?H.v-(dm-dh-G)*.8:null;if(H)H.cap=D10.lead==='me'&&!M.done&&dh>dm+G?M.v-(dh-dm-G)*.8:null;
 CARPATH.step(M,h);Object.assign(r,{s:M.s,x:M.x,yaw:M.a,v:M.v,vel:M.v*sin(M.a),turn:M.steer,roll:0,skid:0,brake:M.brake,rpm:M.done?800:850+M.v*130,end:.5});CARPATH.wheels(M.odo);me.done=M.done;   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 if(H&&!D10.parked){CARPATH.step(H,h);Object.assign(c,{s:H.s,x:H.x,a:H.a,brake:H.brake,steer:H.steer,odo:H.odo,acc:H.acc,lat:H.lat,v:H.v})}her.done=!H||H.done;
 if(me.done&&her.done&&M.t>.4&&(!H||H.t>.4)&&!D10.parked){D10.parked=1;afterSeq()}}
async function afterSeq(){
 const S=STORY&&STORY.S,e=W.eli,b=W.bianca,L=LINE,F=(s,x)=>SC(L,s,x),o=r.o[0];D10.orph=1;
 const [ms,mx]=F(...KERB10.maserati);Object.assign(CARS.bianca,{L,s:ms,x:mx,a:PI,show:1,who:'biancanight',lit:0,shake:null,brake:0});if(o){o.s=-1e5;o.v=0}
 const [ps,px]=F(...KERB10.porsche);Object.assign(r,{s:ps,x:px,yaw:PI,v:0});
 W.camFrom={...W.lastCam};W.blend=0;D10.cam='arrive';
 await until(()=>!((r.until||0)>r.clock+.3),16000);await wait(300);
 // Bianca out of her car and round its back onto the pavement, to the door; Eli out of his, round its nose to the pavement
 Object.assign(b,{hide:1,ghost:1});const bOut=getOut10(b,masCar,()=>{CARS.bianca.who=null});await wait(700);
 const eOut=getOut10(e,carOf2,()=>{RIDER.who.eli=NONE});
 await bOut;b.speed=1.15;/* motion-npc: a brisk walk of her own (1.35 was 1.4x her walk's pace, a scurry); the wait for her below is 34 s, was 25 */walkTo(b,[F(-20.3,4.15),F(-20.6,6.9),F(-14,7.35),F(-9.4,8.55),F(-3,8.5),F(3.2,7.35),F(8,7.25),F(8,9.2),F(8,10.7),F(8,12.2)],null);
 await eOut;e.ghost=1;e.speed=0;/* motion-npc: his own pace (was 1.2) */walkTo(e,[F(-8.25,4.25),F(-7.95,6.8),F(KERB10.eli[0],KERB10.eli[1])],wrap(KERB10.eli[2]+PI));
 await until(()=>!e.go&&abs(wrap(e.a-wrap(KERB10.eli[2]+PI)))<.03,14000);e.a=wrap(KERB10.eli[2]+PI);e.ghost=0;
 await until(()=>b.hide,34000);await until(()=>OCITY.doors.q<.01&&W.blend>=1,8000);await wait(900);
 D10.ph='done';if(S){S.join.focus=[.6,.55];S.join.push=1.0;S.join.secs=1.2;S.goal()}}
// the door opens for whoever comes up to it (as Scorpio's does); inside, a step past the door, she is out of sight of the street
function orphStep(h){
 if(!D10.orph)return;const L=LINE,[dS,dX]=SC(L,8,OCITY.kerbAt(8)+3.6);
 OCITY.doors.to=PEOPLE_ON.some(p=>!p.hide&&!p.ride&&hypot(p.s-dS,p.x-dX)<2.4)?1:0;OCITY.doorStep(h);
 const b=W.bianca;if(!b.hide&&!b.ride){const [,xs]=RACE.toSc(L,b.s,b.x);if(xs>OCITY.kerbAt(8)+3.5+2.0){b.hide=1;b.go=null}}}

// ----- the ground, where one can stand, which way people face -----
const zAt0=zAt,free0=free;
const ORPHF=.16;
zAt=(s,x)=>{
 if(LINE&&D10.orph&&s>LINE.sv.o-30){const [sc,xs]=RACE.toSc(LINE,s,x),k=OCITY.kerbAt(sc);if(xs>k+3.5-.35)return ORPHF;return xs<k-.02?0:xs<k+.02?.15*sm(k-.02,k+.02,xs):.15}
 if(LINE&&s<=MOUTH+5)return zAt0(G0+s,x);return zAt0(s,x)};
free=(s,x,who)=>{
 if(LINE&&D10.orph)return true;
 if(LINE&&s<=MOUTH+5)return free0(G0+s,x,who&&{...who,s:G0+who.s});return free0(s,x,who)};
const dp0=drawPeople,fs0=faceStep;
drawPeople=(t,air)=>{const d=PEOPLE_ON.map(p=>wrap(heading(p.s)-H0));PEOPLE_ON.forEach((p,i)=>p.a+=d[i]);try{dp0(t,air)}finally{PEOPLE_ON.forEach((p,i)=>p.a-=d[i])}};
faceStep=(p,h,t)=>{const d=wrap(heading(p.s)-H0);p.a+=d;try{fs0(p,h,t)}finally{p.a-=d}};

// ----- what is drawn besides the kit's own: the guests' cars (each on its own line), Bianca's (moving, its doors), the parked cars, the bikes -----
function carLamps(m,M,F,lit,brake){if(!m||!F)return;for(const [list,head] of [[m.head||[],1],[m.tail||[],0]])for(const p of list)for(const sx of p[0]&&!m.both?[-1,1]:[1]){
 if(head&&!lit||!head&&!lit&&!brake)continue;const w=mv(M,[p[0]*sx,p[1],p[2]]).slice(0,3),to=sub(eye,w),d=hypot(...to),f=dot([M[4],M[5],M[6]],to)/d*(head?1:-1);if(f<.03||d>320)continue;const a=sm(.03,.3,f);
 if(head)F.glow.push({p:w,c:[1,.86,.6],r:1.75,a:.42*a,min:9,far:330},{p:w,c:[1,.97,.88],r:.62,a,min:4,far:330});else F.glow.push({p:w,c:[1,.096,.027],r:.7,a:(.32+.42*(brake||0))*a,min:2.2,far:260})}}
// fix-clipping: she sits on the street's slope (pitch and roll for whichever way she points), not level over it
const masM=c=>{const L=c.L||ML,q=atL(L,c.s,c.x),k=c.shake!=null?max(0,1-(W.t-c.shake)/1.8):0,g=(heightL(L,c.s+1)-heightL(L,c.s-1))*.5,
 M=mm(tr(q),mm(rz(-headingL(L,c.s)-c.a),mm(rx(atan(g*cos(c.a))+k*.006*sin(W.t*61)),ry(atan(g*sin(c.a))))));return {q,M}};
// motion-cars: Bianca's Maserati on its springs: braking, pulling away, round the turns, a shake while it idles at the kerb, a rock as a door shuts
function masBody(h){const c=CARS.bianca;if(!c.show)return;const B=c.bst||(c.bst={py:-.1,pz:.3}),run=!!c.who&&(c.shake!=null||D10.ph==='pre'||D10.ph==='after');
 const shut=MASD.L<.02&&(c.dl||0)>=.02;c.dl=MASD.L;if(shut)CARPATH.slam(B,-1);
 const moving=(c.v||0)>.05&&(D10.ph==='pre'||D10.ph==='after');c.body=CARPATH.body(B,h,{acc:moving?c.acc||0:0,lat:moving?c.lat||0:0,idle:run&&!moving?1:0})}
function inView10(){
 const out=[],R=min(airAt(curS)[1],260),vis=(q,z)=>{const e=sub(q,eye),zz=dot(e,fwd);return hypot(...e)<300&&zz>-6&&abs(dot(e,right))<zz*1.9/focus+7};
 for(const k in CARS){const c=CARS[k];if(!c.show)continue;const L=c.L||ML;let m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
  const open=c===CARS.bianca&&anyOpen(MASD)&&CARMESH.gransport_open;if(open)m=CARMESH.gransport_open;
  const {q,M}=c===CARS.bianca?masM(c):(()=>{const q=atL(L,c.s,c.x);return {q,M:mm(tr(q),rz(-headingL(L,c.s)-c.a))}})();if(!vis(q))continue;
  const o={m,k:'car',s:c.s,M,d:max(dot(sub(q,eye),fwd),1),vis:1,paint:c.paint||null,brake:c.brake||0,steer:0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o);
  if(c===CARS.bianca)CARPATH.dress(o,{steer:c.steer||0,odo:c.odo??c.s,body:c.body});   // motion-cars: her wheels steered and rolled, her body on its springs
  if(open){const P=m.parts,Bd=c===CARS.bianca&&c.body&&o.fxB?c.body:I;masDoors(out,MASD,mm(mm(mm(mm(M,P[0].m),P[1].m),Bd),P[10].m),c.paint||null,o.s,o.d)}}
 for(const c of PARKED){if(!c.M){const p=c.p||atL(ML,c.s,c.x),hh=c.p?c.h:headingL(ML,c.s)+(c.turn||0);c.M=mm(tr(p),rz(-hh));c.q=p}
  const e=sub(c.q,eye),z=dot(e,fwd);if(hypot(...e)>R||z<-4||abs(dot(e,right))>z*1.8/focus+6)continue;
  out.push({m:CARMESH[c.mesh],k:'car',s:c.s||0,M:c.M,d:z,vis:1,paint:c.paint===0?null:paintOf(c.paint||'black'),brake:0,steer:0,lean:0})}
 // Scarlett's two MV Agustas on their stands at Orpheus's kerb (../scorpio/story.js bikeMatrix): there before the cars come
 if(CARMESH['996'])for(const k of ['black','red']){const b=BIKES10[k],p=OCITY.at(b.s,b.x,0);if(!vis(p))continue;const M=mm(tr(p),mm(rz(-OCITY.heading(b.s)),ry(.13)));
  out.push({m:CARMESH['996'],k:'bike',s:b.s,M,d:max(1,hypot(...sub(p,eye))),vis:1,paint:b.paint,brake:0,steer:0,lean:.13,rider:'none',P:null,cool:1})}
 if(anyOpen(RDOOR)&&pts[10].model)doorsOf(out,RDOOR,pts[10].model,r.s,3);
 return out}

// ----- the cameras -----
function shot10(sh){
 if(sh==='door')return DOORSHOT();
 if(sh==='mas'){const c=CARS.bianca;return {pos:at(A.house-1.6,6.4,1.72),look:at(c.s,c.x,.85),f:36}}
 // from the far side of the street, over the Porsche's roof: Eli at its door, Tripp going back up the steps to Pembroke
 if(sh==='steps2')return {pos:at(A.kerb-7.5,.9,1.85),look:at(A.house-.4,6.4,1.45),f:40};
 if(sh==='in'){const c=carOf2(),[s,x]=carPt(c,-3.4,-2.6);return {pos:at(s,x,1.75),look:at(c.s+.4,c.x-.2,.95),f:42}}
 return null}
// after the line: behind the Porsche, eased, then from behind both cars at the kerb, the picture the Scorpio page opens on
function afterCam(){if(D10.cam==='arrive')return arriveCam(LINE);return preCam()}

// ----- what is drawn over the picture -----
function prompt10(t){
 const s=r.s;if(D10.pw||s<FORK-420||s>FKD+6)return;const q=sm(FORK-420,FORK-380,s)*(1-sm(FKD,FKD+6,s)),side=r.x>.6?1:r.x<-.6?-1:0;
 ctx.save();ctx.globalAlpha=q;ctx.shadowColor='#000c';ctx.shadowBlur=8;
 txt('THE ROAD DIVIDES AT LANTERN FOOT',640,168,'bold 15px Arial',gold,'center',2.4);
 fill(326,182,628,60,'#060a12a8');fill(639,188,2,48,'#fff0bd70');
 txt('\u25C0  KEEP LEFT',350,207,'bold 15px Arial',side<0?'#ffe6a0':pearl,'left',1.6);txt('THE HILL \u00b7 straight on, Little Italy',350,230,'italic 15px Arial',side<0?'#ffe6a0':'#e9dfd3','left');
 txt('KEEP RIGHT  \u25B6',930,207,'bold 15px Arial',side>0?'#ffe6a0':pearl,'right',1.6);txt('THE HARBOR \u00b7 the Embarcadero',930,230,'italic 15px Arial',side>0?'#ffe6a0':'#e9dfd3','right');
 ctx.restore()}
function map10(S){
 const x=126,y=585,o=S.o[0],near=!D10.pw&&S.s>FORK-400&&S.s<FKD+40,Z=near?.075:D10.split?.2:1.2;D10.mz=ease(D10.mz,Z,2.2,1/60);const z=D10.mz;
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
 const q=at(S.s,S.x),a=heading(S.s),oy=z<.5?44:30,P=w=>{const u=w[0]-q[0],v=w[1]-q[1];return [(u*cos(a)-v*sin(a))*z,oy-(u*sin(a)+v*cos(a))*z]};
 const span=[S.s-110/z,S.s+(z<.5?140:170)/z],st=max(2,round(3/z));
 const draw=(L,c,w)=>{const p=[];for(let s=max(roadStart+2,span[0]);s<=min(roadStart+L.T.length-3,span[1]);s+=st)p.push(P(atL(L,s)));if(p.length>1)for(const [ww,cc] of [[w+5,'#090f1a'],[w+2,'#dfdfd3'],[w,c]])path(p,cc,ww)};
 const other=LINE===RACE.LH?RACE.LB:RACE.LH;
 draw(other,D10.pw?'#3d444b':'#6f7a84',z<.5?2.5:7);draw(LINE,'#5f676c',z<.5?3.5:11);
 if(abs(S.s-finish)<160/z){const A_=P(atL(LINE,finish,-6)),B_=P(atL(LINE,finish,6));path([A_,B_],gold,4)}
 if(near){ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=4;const h=P(atL(RACE.LH,FORK+260)),b=P(atL(RACE.LB,FORK+420));
  txt('HILL',h[0]-6,h[1],'bold 11px Arial',S.x<-.6?'#ffe6a0':pearl,'right',1.4);txt('HARBOR',b[0]+6,b[1],'bold 11px Arial',S.x>.6?'#ffe6a0':pearl,'left',1.4);ctx.restore()}
 if(o){const w=D10.split&&D10.B?atL(D10.B.L,D10.B.s,D10.B.x):at(o.s,o.x),[u,v]=P(w);if(hypot(u,v-oy+30)<120){arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,red,0)}}
 ctx.translate(0,oy-30);ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()}
function hud10(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'&&!W.busy);
 const bars=W.talking||D10.ph==='pre'||D10.ph==='after'||D10.ph==='done'||D10.ph==='steps'&&W.shot?1:0;D10.bars=ease(D10.bars,bars,4,1/60);const b=round(34*D10.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 const hq=W.t-(W.hintT??-99);if(W.ph==='walk'&&hq<9&&!W.talking&&!W.busy){ctx.save();ctx.globalAlpha=sm(.5,1.5,hq)*(1-sm(7.5,9,hq));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   WALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}
 if(D10.ph==='after'||D10.ph==='done')caps10(r);
 pages10()}
// fix-props: "Pembroke is still there, with four pages in his hand": Mrs. Thayer's list, in an inset like Virgo's key tag, for a few seconds after tripp-goes
function pages10(){const q=W.t-(D10.pagesT??-99),f=sm(0,.35,q)*(1-sm(4.2,4.8,q));if(f<=.01)return;const x=1120,y=150;ctx.save();ctx.globalAlpha=f;ctx.fillStyle='#0a0d14c0';ctx.beginPath();ctx.arc(x,y,58,0,TAU);ctx.fill();
 ctx.translate(x,y+4);for(let i=3;i>=0;i--){ctx.save();ctx.rotate(-.18+i*.09);ctx.fillStyle=i?'#d9d1bd':'#f1ead8';ctx.fillRect(-22,-30,44,58);ctx.strokeStyle='#00000030';ctx.lineWidth=1;ctx.strokeRect(-22,-30,44,58);
  if(!i){ctx.fillStyle='#22305a';for(let j=0;j<8;j++){const w=12+((j*37)%5)*4;ctx.fillRect(-16,-23+j*6.4,w,1.6);if(j%3!==1)ctx.fillRect(-12+w,-23+j*6.4,9,1.6)}}ctx.restore()}ctx.restore()}

// ----- the kit, told how this part of the page goes -----
function hooks10(){
 const rs1=raceStep,cam1=camera,pt1=paint,mv1=movie,ui1=raceUI,map0=mapHUD,fl0=fleet,tp0=touchPlayer,dp=duelPace,snd1=soundTick,pv0=parkedInView,rd0=RIDER.draw;
 duelPace=(o,r,D,h)=>D===DUEL10?herPace(o,r):dp(o,r,D,h);
 touchPlayer=(r,o,h,Wd)=>{if(D10.on&&D10.split)return;tp0(r,o,h,Wd)};
 RIDER.draw=(root,M,air,o)=>o&&o.who==='none'?null:rd0(root,M,air,o);
 parkedInView=()=>D10.on?inView10():pv0();
 fleet=(t,S_,F,racing,yaw)=>{fl0(t,S_,F,racing,yaw);if(!D10.on)return;
  // Bianca on her own road while the two are on different ones
  if(D10.split&&D10.B&&racing){const o=S_.o[0],k=fleetList.findIndex(e=>e.rider==='Bianca');if(k>=0)fleetList.splice(k,1);const B=D10.B,M=mm(tr(atL(B.L,B.s,B.x)),mm(rz(-headingL(B.L,B.s)),rx(atan((heightL(B.L,B.s+1)-heightL(B.L,B.s-1))*.5))));
   const p=[M[12],M[13],M[14]],e={m:CARMESH.gransport||CARMESH.tourer,k:'car',s:B.s,x:B.x,yaw:0,dir:1,M,d:hypot(...sub(p,eye)),vis:dot(sub(p,eye),fwd)>-4,rider:'Bianca',paint:o.d.paint,who:'biancanight',ph:0,lean:0,brake:B.br,steer:0};fleetList.push(e);carLamps(CARMESH.tourer,M,F,1,B.br)}
  // her lamps while she pulls out at Beaumont Street
  const c=CARS.bianca;if(c.show&&c.lit){const {M}=masM(c);carLamps(CARMESH.gransport||CARMESH.tourer,M,F,1,c.brake)}
  if(D10.ph==='steps'||D10.ph==='free'||D10.ph==='tripp'){for(let i=fleetList.length-1;i>=0;i--)if(!fleetList[i].me&&fleetList[i].rider)fleetList.splice(i,1)}};
 mapHUD=S=>D10.on&&D10.ph==='race'?map10(S):map0(S);
 raceStep=(r,h,a)=>{
  if(!D10.on)return rs1(r,h,a);
  W.t+=h;if(typeof untilTick==='function')untilTick(1);   // motion-npc (wave 3): the story's until() polls once per game step (story.js)
  doorStep(h);doorsStep(h);doorTick(MASD,h);masBody(h);if(W.blend<1)W.blend=min(1,W.blend+h/(D10.ph==='after'?3.2:2.0));
  if(W.shot)W.shotT=(W.shotT||0)+h;
  if(D10.ph==='race'){raceTick(r,h,a);if(D10.ph!=='after')return}
  if(D10.ph==='pre'){preStep(h);peopleStep(h);return}
  if(D10.ph==='after'||D10.ph==='done'){r.end=.5;afterStep(h);peopleStep(h);orphStep(h);return}
  r.end=0;
  if(W.ph==='walk'){if(D10.ph==='free')unstick(h);walk(h)}
  peopleStep(h);
  if(D10.ph==='free'&&!W.busy){const e=W.eli,c=carOf2(),st=carPt(c,...INOUT.e911.stand);if(hypot(e.s-c.s,e.x-c.x)<3.6||hypot(e.s-st[0],e.x-st[1])<1.6)tripp()}};
 camera=(...args)=>{
  if(!D10.on)return cam1(...args);
  let v=null;const ph=D10.ph;
  if(W.shot)v=shot10(W.shot);
  else if(ph==='steps'||ph==='free'||ph==='tripp')v=walkCam();
  else if(ph==='pre')v=preCam();
  else if(ph==='race'&&clock<22.4&&W.camFrom)v=clock<21?{...W.camFrom}:arcMix({...W.camFrom},{pos:args[0],look:args[1],f:args[2]},sm(21,22.4,clock));
  else if(ph==='after'||ph==='done')v=afterCam();
  if(v){if(W.blend<1&&W.camFrom&&ph!=='race')v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{if(!D10.on)return mv1(t);if(D10.ph!=='race')return;const q=t-(D10.g0||RT.fly);let at_=1.0;for(const l of RADIO10.grid||[]){const n=long10(l.text);if(q>at_&&q<at_+n)line10(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 raceUI=(S,t)=>{if(!D10.on)return ui1(S,t);if(!S.end)ui1(S,t);prompt10(t);caps10(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!D10.on||mode!=='play')return pt1(t,S,view,mode,video);
  if(D10.ph==='race'&&!S.end)return paint0(t,S,view,mode,video||t<RT.t0);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,D10.ph==='pre'||D10.ph==='after'&&r.v>.1?F:Object.assign({},F,{me:F.me||1}));hud10(t);if(paused)paint0(t,S,view,mode,video)};
 soundTick=()=>{if(!D10.on)return snd1();sound0();if(!audio||!liveGain)return;const on=D10.ph==='pre'&&D10.preT>D10.me.wait-.6||D10.ph==='race'||D10.ph==='after'&&!(D10.me&&D10.me.done);if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.3)}}
const hooks1=hooks;hooks=()=>{hooks1();hooks10()};
const begin1=begin;
begin=id=>{
 if(id!=='libra-steps'&&id!=='libra-race')return begin1(id);
 const S=STORY&&STORY.S;D10.on=1;W.t=0;parkMe();cast10();hideRivals();CARS.bianca.show=1;CARS.bianca.L=ML;
 if(id==='libra-steps'){steps();return}
 // opened at the race: he is at the wheel at the kerb, she in hers, the two of them on the steps
 Object.assign(W.tripp,{s:A.house-.75,x:7.7,a:PI/2,hide:0,aim:W.pem});W.pem.aim=W.tripp;W.eli.hide=1;W.camFrom={pos:at(A.kerb-9.5,-1.4,1.7),look:at(A.kerb+2,4.2,1.0),f:42};W.lastCam=W.camFrom;pre()};

// ----- for tests (pilot-race.js): the race alone, quickly, from the grid; way: the fork the driver will take -----
function sim(fn,maxT=400){
 Object.assign(D10,{wl:[],on:1,sim:1,ph:'race',pw:null,bw:null,B:null,split:0,won:null,orph:0});W.ph='race';
 setRace(RACE.LB);RT.startX=2.3;RT.stop=0;RT.traffic=null;RT.checkpoints=[];
 RT.opponents=[{name:'Bianca',k:'car',mesh:'gransport',driver:'biancanight',guide:false,pace:1,duel:DUEL10,lane:0,amp:.4,ph:0,paint:MASPAINT,slot:false,g:[0,-2.3],lim:3.72,near:10,clear:2,side:2.15}];
 r=fresh();r.clock=0;let walls=0,was=0;const L=[];
 for(let j=0;j<120*maxT&&D10.ph==='race';j++){const a=fn(r);raceStep(r,1/120,a);const w=abs(r.x)>RT.halfAt(r.s)-.05;if(w&&!was){walls++;(D10.wl=D10.wl||[]).push(r.s|0)}was=w;if(j%1200===0)L.push([r.time|0,r.s|0,((r.o[0].s-r.s)|0),r.v|0,D10.split])}
 const out={wl:D10.wl,fk:D10.fk,way:D10.pw,her:D10.bw,won:D10.won,t:+(r.finishTime||r.time).toFixed(2),gap:+(r.s-r.o[0].s).toFixed(1),delta:+(r.delta||0).toFixed(2),walls,L};D10.on=0;D10.sim=0;return out}
return {D10,K10,sim,setRace,proj,mapTo,FORK,FKD,tabOf}})();
