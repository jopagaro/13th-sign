// ---------- THE REGENTS: how the three others drive, the hill, what they say, and the table after it ----------
// The lines on the radio and the two endings are a DRAFT for the user to read; the talk at the table is in ../../writing/saturday (sat-chowder-*, sat-friend).
// The four cars carry Charlie's marine radios, so anybody can talk and everybody hears it. Voices after wt-game/writing/STYLE.md.
const RADIO='CH 13';
// the talk on the grid, [seconds into the opening, who, line]; openingDrive() times it to the drive round from the car park
const GRID=[[.5,'TRIPP',"First one to the water. Loser buys lunch."],[3.1,'SEBASTIAN',"What's lunch?"],[4.7,'TRIPP',"Whatever Elliot can afford."]];
// [key, metres from which it may be said, lines]. Keys: at = when Eli gets there, pass = Eli goes past Tripp, lost = Tripp takes the place back, near = close behind Tripp
const TALK=[['at',260,[['CHARLIE',"Is this on?"],['CHARLIE',"Bro. Is this on?"],['SEBASTIAN',"Yeah."]]],
 ['near',700,[['TRIPP',"Is that you, Elliot? I can't really hear it."]]],
 ['pass',300,[['TRIPP',"No, good. Go ahead."]]],
 ['lost',700,[['TRIPP',"There we are."]]],
 ['at',1853,[['CHARLIE',"That was a bridge."]]],
 ['at',2650,[['SEBASTIAN',"Nice out."]]],
 ['near',2862,[['TRIPP',"It has seven gears. I don't use all of them."]]],
 ['pass',2862,[['CHARLIE',"ELI."],['TRIPP',"He can have this bit."]]],
 ['lost',2862,[['TRIPP',"Sorry. Were you there?"]]],
 ['at',4377,[['CHARLIE',"I can see a boat."]]]];
const AFTER={won:[['TRIPP',"I was being careful with the clutch."],['CHARLIE',"It doesn't have a clutch pedal."],['TRIPP',"Right."],['SEBASTIAN',"You're buying. I'm having the chowder."]],
 lost:[['TRIPP',"No, you did really well, Elliot."],['TRIPP',"For what it is."],['CHARLIE',"What's that mean?"],['ELI',"It means I'm buying lunch."]]};
const TINT={TRIPP:'#e4e8ee',CHARLIE:'#ffd08a',SEBASTIAN:'#a9e3bd',ELI:'#ffb3a3'};
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
const long=t=>max(1.5,.75+t.length*.052);
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const [w,x] of list){S.say.push([t,w,x]);t+=long(x)+.12}S.until=t+.5}

// ----- the drivers -----
const PACE=1000; // how much a bend slows them, see corner in ROUTE
const slope=s=>(height(s+3)-height(s-3))/6;
function drive(r,h){
 const [T,B,C]=r.o;if(!T)return;const d=T.d,gap=T.s-r.s,left=RT.length-r.s;
 // Tripp: first away, tidy, quick. He moves over once in front of whoever closes on him and holds it; a feint gets by. He waits to be seen winning
 RT.corner=mix(PACE,560,sm(2950,3100,r.s)); // the hairpins are slow, the farm road below them is not
 let p=1.10;if(gap>70)p=mix(1.10,1.04,sm(70,180,gap));if(gap<-6)p=mix(1.10,1.125,sm(10,90,-gap));if(r.s>3300&&gap>-25)p=max(p,1.11);const tight=o=>.065*sm(.018,.032,abs(heading(o.s+16)-heading(o.s-2))/18);d.pace=p-tight(T);
 r.block=r.block||{t:0,x:d.home};const b=r.block;b.t-=h;
 if(gap>7&&gap<42&&b.t<=0&&r.v>T.v-1.5&&abs(r.x-T.x)>.8){b.x=clamp(r.x+(r.x>0?.3:-.3),-3,3);b.t=3.4}
 if(gap<=5||gap>60)b.x=d.home;d.lane=ease(d.lane,b.x,1.1,h);d.amp=gap<60&&gap>5?.12:.35;d.near=gap>0?5.2:9;
 // Sebastian: one hand on the wheel, wide round lines, never late on the brakes and never in a hurry
 if(B){const g=B.s-r.s;B.d.pace=(g>40?.98:g<-60?1.12:1.04)-tight(B);B.d.lane=ease(B.d.lane,1.5*sin(B.s*.0053+.6),.5,h);B.d.amp=.15}
 // Charlie: everything at once. Flat out, brakes late, runs wide, gets it back
 if(C){const g=C.s-r.s,bc=heading(C.s+26)-heading(C.s-2);C.d.pace=(g>30?1.0:g<-50?1.15:1.07)+.05*sin(C.s*.011)-tight(C)*.7;C.d.lane=ease(C.d.lane,abs(bc)>.25?-sign(bc)*2.9:sin(C.s*.019)*1.2,1.5,h);C.d.amp=.55}
}
// ----- as a step of Saturday (../../systems/saturday.js): `regents` is the race, `crab-pot` the table. One page, one picture: no cut and no black in between -----
// Opened alone, without #m=, or with ?test, STORY is null and the road ends with the kit's own card
// the tower's hands in the first picture (academy.js): the time the school page handed over at, as its own tower showed it, if the page was reached that way; else the story's clock
const DIAL={before:null};
function dialStart(){const S=window.Sign13;if(!S||!S.time||!S.mission||!S.mission.here)return [11,0];const now=S.time.get(),b=DIAL.before;
 const m=S.join&&S.join.arriving&&b!=null&&now-b>=0&&now-b<40?b:now;return S.time.hm(m)}
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;
 // the kit skips its title screen for #from=; main.js reads the address after this file has run
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.racing .s13-obj{display:block}';document.head.append(style);
 // the clock as the page before left it (the school page hands over at 10:52): the step's own time (11:00) is put on it as the step begins, so it is read first
 const adv=S.time.advanceTo;S.time.advanceTo=function(hm){S.time.advanceTo=adv;if(DIAL.before==null)DIAL.before=S.time.get();return adv.apply(this,arguments)};
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});
 if(!S.mission.here){S.ui.fade(false,1);return null}
 const step=S.mission.step(),direct=step.id==='crab-pot',card=step.title?{date:S.time.dateLabel(),title:step.title,sub:S.time.label()}:null;
 // the chapter card stands there, also after a reload, until the road is ready; reached by a join the last picture of the page before stands there instead
 if(card&&!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}
 const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);if(card){document.querySelector('.s13-card').style.transition='';S.ui.card(card,1500);RT.titleLate=1.75}S.ui.fade(false);
  const box=document.querySelector('.s13'),tell=setInterval(()=>{if(clock<21.5)return;box.classList.toggle('racing',clock<28&&!r.end);if(clock>=28)clearInterval(tell)},250)},30);
 return {S,step,direct,over:false,keep(r){S.flag('regents.time',+r.finishTime.toFixed(2));S.flag('regents.place',r.place);S.flag('regents.won',r.won?1:0)}}})();

// ----- the table -----
// The camera leaves the road in one move: up behind the cars, round over the bay, and down to the table outside the Crab Pot. While it looks out over
// the water the four cars go to their places and the boys sit down. Its places are [s, x, height over the road] and what it looks at the same way
const LUNCH={on:false,t:0,dt:0,from:null,swap:false,side:0,want:0,look:0,wantLook:0,away:0,awayWant:0,label:null,surf:null};
const sitDown=()=>{                                 // four cars in the marked places, nobody in them, six at the table (Brooks out of Tripp's car with them)
 LUNCH.swap=true;const park=CRABPOT.park,none={I:{neck:[0,0,0]}};for(const n of ['eli','tripp','charlie','sebastian']){if(!RIDERS0[n])RIDERS0[n]=RIDER.who[n];RIDER.who[n]=none}
 Object.assign(r,{s:park+9,x:6.85,v:0,yaw:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900});r.o.forEach((o,i)=>Object.assign(o,{s:park+[3,15,21][i],x:6.8+.08*(i-1),v:0,y:0,lean:0,br:0}));
 for(const n in TABLE)TABLE[n].in=1};
// where the camera sits at the table: on an arc round its near end. side: -1 over the shoulders with their backs to the street, 1 by the house
function tableView(){
 const L=LUNCH,[ts,tx]=CRABPOT.table,a=L.side*.56,R=3.55+.25*cos(L.t*.11),breathe=.03*sin(L.t*.37);
 return {pos:[ts+R*cos(a),tx+R*sin(a)+breathe,1.70+.05*sin(L.t*.21)],look:[ts-.1+.35*L.look,tx-.10*L.side,1.13+.02*sin(L.t*.29)],f:37}}
const awayView=()=>({pos:[CRABPOT.table[0]+13,7.4,2.5],look:[CRABPOT.table[0]+8,-30,2.0],f:42});
const arcMix=(a,b,q)=>{                             // from one view to another, the eye turning at an even pace instead of cutting through what lies between
 const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};
function lunchCamera(set,args){
 const L=LUNCH,flat=v=>{const p=at(v[0],v[1]);p[2]=height(v[0])+v[2];return p};
 // everything in metres along and across the road here: the street is all but straight from the finish to the table
 const T0=tableView(),aw=awayView(),k=sm(0,1,L.away),near=k?arcMix(T0,{...aw,turn:1},k):T0;let v=near;
 if(L.t<L.come){
  if(!L.from){const o=at(r.s),h=heading(r.s),rel=p=>{const d=sub(p,o);return [r.s+d[0]*sin(h)+d[1]*cos(h),d[0]*cos(h)-d[1]*sin(h),p[2]-height(r.s)]};L.from={pos:rel(args[0]),look:rel(args[1]),f:args[2]}}
  // a lost race ends where the car is, up to half a kilometre before the village: then the camera flies along the water first (L.far metres in L.fly seconds)
  const T=L.t-L.fly,far=L.far*sm(2.5,8.2+L.fly,L.t),roll=L.v0*1.4*(1-exp(-L.t/1.4)),up=min(13,L.far/28)*sm(1.5,6.2,L.t)*(1-sm(5.8,9.5,T));
  const a={...L.from,pos:add(L.from.pos,[roll,0,0]),look:add(L.from.look,[roll,0,0])},bay={pos:[a.pos[0]-4,1.5,5.4],look:[a.pos[0]+(L.far>250?42:-9),-60,3.2],f:46,turn:-1},go=q=>L.fly?sm(0,1,q):sm(0,1,q)*.5+q/2;
  const to={...near,turn:-1,pos:sub(near.pos,[L.far,0,0]),look:sub(near.look,[L.far,0,0])};
  v=L.t<6.25*L.k?arcMix(a,bay,go(L.t/6.25/L.k)):T<6.25*L.k?{...arcMix(bay,to,0)}:arcMix(bay,to,go(T/6.25/L.k-1));v={...v,pos:add(v.pos,[far,0,up]),look:add(v.look,[far,0,up])}}
 if(LEAVE.on)v=leaveView(near);
 set(flat(v.pos),flat(v.look),v.f,0,.12)}
// the sea against the wall, in place of the music
function surf(){const L=LUNCH;if(L.surf||!audio)return;try{const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),w=b.getChannelData(0);let z=0;for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.09;w[i]=z}
 n.buffer=b;n.loop=true;const g=audio.createGain(),o=audio.createOscillator(),og=audio.createGain();g.gain.value=0;g.gain.setTargetAtTime(.34,audio.currentTime,2.5);o.frequency.value=.13;og.gain.value=.13;o.connect(og);og.connect(g.gain);n.connect(g);g.connect(masters);n.start();o.start();L.surf=g}catch(e){}}
async function lunch(direct){
 const {S}=STORY,L=LUNCH,wait=ms=>new Promise(res=>S.after(ms,res)),SIDE={TRIPP:-1,BROOKS:-1,FITZ:-1,ELI:1,CHARLIE:1,SEBASTIAN:1};
 L.on=true;L.t=0;L.v0=r.v;L.far=direct||r.s>A.stop-40?0:A.stop-r.s;L.fly=min(9,L.far/60);L.k=direct?.52:1;L.come=12.5*L.k+L.fly;if(direct)sitDown();
 STORY.over=true;L.label={t0:direct?1.2:6.2+L.fly,text:'Ellery Cove',sub:S.time.label()};
 let last='TRIPP';
 const talk=id=>S.dialogue.play(id,{onLine(who){if(!who)return;TALKING.to=last===who?(who==='TRIPP'?'ELI':'TRIPP'):last;TALKING.who=who;last=who;L.want=SIDE[who]||0;L.wantLook=-(TABLE[who]?TABLE[who].seat[0]:0)}}).then(()=>{TALKING.who=null});
 await wait(L.come*1000-300);
 await talk(S.flag('regents.won')?'sat-chowder-won':'sat-chowder-lost');await wait(1100);
 await talk('sat-chowder-tonight');await wait(700);
 // the rest of lunch: the eye goes out over the water and comes back at ten past twelve
 L.awayWant=1;await wait(4300);S.time.advanceTo('12:10');L.label={t0:L.t,text:'',sub:S.time.label()};await wait(1500);L.want=1;L.wantLook=.1;L.awayWant=0;await wait(4200);
 S.phone.enabled=true;TALKING.down.ELI=1;const reading=wait(6500).then(()=>{TALKING.down.CHARLIE=2;TABLE.CHARLIE.look='ELI'});
 await S.phone.receiveScript('coralie-hi');await reading;await wait(1500);TALKING.down={};
 // after the talk the text's little window would come back up for the rest of its time: it stays down, and nothing is on the screen as they get up
 S.phone.enabled=false;await talk('sat-friend');S.phone.peekUntil=min(S.phone.peekUntil,1);await wait(900);leaveTable()}
// ----- after lunch: up from the table, to the cars and away, in one picture. Tripp (Brooks beside him) and Sebastian turn in the street and go back
// the way they came; Eli and Charlie pull out and go on along the coast, the camera behind Eli's car, until it goes out over the shore and looks down on
// the water (seaView). The next page (../cancer, coast-road) begins with the same picture, the two cars rolling on at the same pace (LV), and comes down behind his car.
// Fitz stays at the table: he came by the other road and is in no hurry. The walkers (w_*night, castkit/race.py) are the same people as at the table
const RIDERS0={};
const LV={v:11,gap:18,eliX:1.6,charlieX:1.9};      // the two leave the village at 11 m/s, Charlie 18 m behind: ../cancer/story.js (ROLL) starts from this
const LEAVE={on:false,t:0,walk:{},cars:{},cam:'table',camT:0,gone:false};
const WALKER={ELI:'w_elinight',CHARLIE:'w_charlienight',TRIPP:'w_trippnight',BROOKS:'w_brooksnight',SEBASTIAN:'w_sebastiannight'};
// a path of [s, x] points, sampled every 10 cm: s, x and heading at each, and its length (as ../cancer/story.js)
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0;while(i<out.length-2&&L[i+1]<d)i++;const q=clamp((d-L[i])/max(1e-6,L[i+1]-L[i])),A=out[i],B=out[i+1];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}
// where each walks: from where they stand up, round the end of the table or straight out to the pavement, between two cars to the street side, to the driver's door.
// The cars stand at CRABPOT.park + 3, 9, 15, 21 (Tripp, Eli, Sebastian, Charlie), x about 6.8, nose along the road; Brooks gets in on the kerb side
function leavePaths(){const P=CRABPOT.park,T=P+3,E=P+9,B=P+15,C=P+21,t0=CRABPOT.table[0];
 return {SEBASTIAN:[[B+3.0,10.9],[B+3.0,8.3],[B+3.0,5.0],[B+.4,5.0]],
  ELI:[[t0,10.2],[E+3.0,8.3],[E+3.0,5.0],[E+.4,5.0]],                          // a step back off the table first: the planters (fix-clipping)
  CHARLIE:[[t0+.9,10.2],[C+3.0,10.2],[C+3.0,8.3],[C+3.0,5.0],[C+.4,5.05]],
  TRIPP:[[t0-2.6,14.4],[t0-3.0,10.6],[T+3.0,8.5],[T+3.0,5.0],[T+.4,5.0]],
  BROOKS:[[t0-2.6,14.6],[t0-3.4,10.9],[T+1.4,8.5],[T+.4,8.3]]}}
// the cars' ways out: Tripp and Sebastian round in the street and back towards the finish; Eli and Charlie out past the car in front and on along the shore
function carPaths(){const P=CRABPOT.park,T=P+3,E=P+9,B=P+15,C=P+21,line=(a,b,x)=>{const o=[];for(let s=a;b>a?s<=b:s>=b;s+=b>a?8:-8)o.push([s,x]);return o},   // straight on, a point every 8 m (the spline needs them even)
  round=(a,x0)=>[[a,x0],[a+2,x0-.85],[a+4.5,4.35],[a+7.5,2.3],[a+10.5,-.7],[a+11.5,-3.7],[a+10,-6.1],[a+6,-6.9],[a,-6.5],[a-7,-5.3],[a-15,-3.1],[a-23,-2.2],...line(a-31,A.fin-120,-2.0)];
 return {TRIPP:trail(round(T,6.72)),SEBASTIAN:trail(round(B,6.8)),
  ELI:trail([[E,6.85],[E+2.5,6.1],[E+5.5,4.4],[E+8.5,2.7],[E+12,LV.eliX+.1],...line(E+20,A.end-30,LV.eliX)]),
  CHARLIE:trail([[C,6.88],[C+2.5,6.0],[C+5.5,4.2],[C+8.5,2.5],[C+12,LV.charlieX],...line(C+20,A.end-30,LV.charlieX)])}}
const zAt=x=>mix(.02,.15,sm(7.7,8.0,x));             // the road and the parking, or the pavement and the terrace
function leaveTable(){if(LEAVE.on)return;
 const L=LEAVE,P=leavePaths();L.on=true;L.t=0;L.cam='table';L.camT=0;TALKING.who=null;TALKING.down={};
 // up from the bench (Fitz stays), then each is the walker of the same model in the same place, and walks
 const order={SEBASTIAN:1.15,CHARLIE:1.35,ELI:1.7,TRIPP:1.5,BROOKS:2.3};
 for(const n in order){const q=TABLE[n];q.up=0;const [ds,e]=q.seat,s=CRABPOT.table[0]+ds,x=CRABPOT.table[1]+e*(.90+.45);   // a step back from the bench, as in drawPeople
  L.walk[n]={name:n,model:WALKER[n],s,x,a:e>0?-PI/2:PI/2,v:0,ph:0,wk:0,pts:P[n].map(p=>p.slice()),at:order[n],on:false,ready:false,inT:0,in:false}}
 const C=carPaths();for(const n in C)L.cars[n]={P:C[n],d:0,v:0,go:false,done:false};
 L.cars.ELI.o=r;[L.cars.TRIPP.o,L.cars.SEBASTIAN.o,L.cars.CHARLIE.o]=r.o}
// a car along its way; returns where it is. vmax(d): the pace at d along it
function carStep(c,h,vmax,acc=2.6){c.v=min(c.v+acc*h,vmax(c.d),c.v+2.6*h);c.v=max(0,min(c.v,sqrt(2*3*max(0,c.P.len-c.d))+.3));c.d=min(c.P.len,c.d+c.v*h);return c.P.at(c.d)}
function leaveStep(h){
 const L=LEAVE,S=STORY.S;L.t+=h;L.camT+=h;
 for(const n in L.walk){const w=L.walk[n],q=TABLE[n];
  if(!w.on){q.up=min(1,sm(w.at-1.15,w.at,L.t));if(L.t>=w.at){w.on=true;q.in=0}continue}
  if(w.in)continue;
  if(w.pts.length){const [ts,tx]=w.pts[0],ds=ts-w.s,dx=tx-w.x,d=hypot(ds,dx);
   if(d<.14){w.pts.shift()}else{const want=atan2(dx,ds);w.a+=atan2(sin(want-w.a),cos(want-w.a))*min(1,h*6);const k=clamp(cos(want-w.a)*1.3,0,1),st=min(d,1.35*h*k);w.s+=ds/d*st;w.x+=dx/d*st;w.v=st/h}}
  else{w.v=0;const face=n==='BROOKS'?-PI/2:PI/2;w.a+=atan2(sin(face-w.a),cos(face-w.a))*min(1,h*5);w.inT+=h;
   // in: the door is the car's own, shut; the person sits down out of sight and is the driver (or the one beside him)
   if(w.inT>.7){w.in=true;if(n==='BROOKS')L.brooks=1;else RIDER.who[{ELI:'eli',TRIPP:'tripp',CHARLIE:'charlie',SEBASTIAN:'sebastian'}[n]]=RIDERS0[n.toLowerCase()]}}
  w.wk=ease(w.wk,w.v>.2?1:0,8,h);const I=RIDER.who[w.model]&&RIDER.who[w.model].I;w.ph+=h*w.v/((I&&I.stride)||1.1)}
 if(L.cam==='table'&&L.t>1.4){L.cam='street';L.camT=0}
 const W=L.walk,K=L.cars,T=K.TRIPP,B=K.SEBASTIAN,E=K.ELI,C=K.CHARLIE;
 // Tripp once he and Brooks are in; Sebastian when Tripp is round; Eli when Sebastian is round; Charlie when Eli has gone by
 if(!T.go&&W.TRIPP.in&&W.BROOKS.in){T.wait=(T.wait||0)+h;if(T.wait>1.1)T.go=true}
 if(!B.go&&W.SEBASTIAN.in&&T.d>17)B.go=true;
 if(!E.go&&W.ELI.in&&B.d>15&&W.CHARLIE.in){E.go=true;L.cam='out';L.camT=0}
 if(!C.go&&E.go&&E.d>11)C.go=true;
 const turnPace=d=>d<24?3.6:d<40?7:13;
 for(const [c,pace] of [[T,turnPace],[B,turnPace]]){if(!c.go||c.done)continue;const o=c.o,[s,x,a]=carStep(c,h,pace);Object.assign(o,{s,x,y:a,v:c.v,lean:0,br:c.v<1?1:0});if(c.d>=c.P.len-.5||c.d>60&&abs(s-r.s)>140){c.done=true;o.s=-1e4;o.v=0}}
 if(E.go){const [s,x,a]=carStep(E,h,d=>d<14?5.5:LV.v,2.4);Object.assign(r,{s,x,yaw:a,v:E.v,vel:0,turn:0,roll:0,skid:0,brake:0,rpm:900+E.v*120})}
 if(C.go){const gap=r.s-C.o.s,[s,x,a]=carStep(C,h,d=>d<14?5.5:clamp(LV.v+(gap-LV.gap)*.5,0,LV.v+4),3);Object.assign(C.o,{s,x,y:a,v:C.v,lean:0,br:0})}
 // well out of the village, the camera turns to the water; then the next page
 if(L.cam==='out'&&r.s>CRABPOT.park+9+46){L.cam='sea';L.camT=0}
 // the water, as the camera turns down to it: from the Cove's bay to the next page's open sea, its colour and its sun on it (daySea, day.js)
 if(L.cam==='sea')daySea=sm(0,4.2,L.camT);
 if(L.cam==='sea'&&L.camT>4.2&&!L.gone){L.gone=true;S.goal()}}
// the views, [s, x, height] as in lunchCamera. From the pavement past Charlie's car, back along the four cars to the table; behind Eli's car as the kit's camera
// would be; and out over the water to the left of the car, looking down on it (the next page's first picture is this one: ../cancer/story.js, seaView)
const streetView=()=>({pos:[CRABPOT.park+27.5,9.6,2.5],look:[CRABPOT.park+8,3.2,.9],f:46});
const chaseView=()=>({pos:[r.s-6.6,r.x*.8,2.2],look:[r.s+12,r.x*.9,1.0],f:45.4});
// The hand-over picture (SEA, the same in ../cancer/story.js): out over the shore, down on open water to the left of the car, with no land and no far shore
// in it, so that both pages show the same thing. [back, side (left negative), eye over the sea, yaw from the road (left negative), pitch, lens]
const SEA={back:3,side:-40,z:20,yaw:-1.45,pitch:-.5,f:34};
const seaView=()=>{const S=SEA,s=r.s-S.back,x=r.x+S.side,d=40,ls=s+d*cos(S.yaw)*cos(S.pitch),lx=x+d*sin(S.yaw)*cos(S.pitch);return {pos:[s,x,S.z-height(s)],look:[ls,lx,S.z+d*sin(S.pitch)-height(ls)],f:S.f}};
function leaveView(T0){const L=LEAVE,k=q=>sm(0,1,q);
 if(L.cam==='street')return arcMix(T0,streetView(),k(L.camT/3.4));
 if(L.cam==='out')return arcMix(streetView(),chaseView(),k(L.camT/3.6));
 if(L.cam==='sea')return arcMix(chaseView(),seaView(),k(L.camT/3.6));
 return T0}
// the five on their feet (drawPeople in crowd.js calls this); Brooks beside Tripp in the silver car
function leavePeople(t,S,see){const L=LEAVE;if(!L.on)return;
 for(const n in L.walk){const w=L.walk[n];if(!w.on||w.in)continue;const p=at(w.s,w.x,zAt(w.x)),d=see(p,S?70:120);if(!d)continue;const I=RIDER.who[w.model]&&RIDER.who[w.model].I;if(!I)continue;
  RIDER.stand(w.model,mm(tr(p),rz(-(heading(w.s)+w.a))),NOAIR,{d:S?20:d,shade:S&&S.p,moves:[['walk',w.ph,w.wk],['stand',t/I.clips.stand[2],1-w.wk]]})}
 if(L.brooks&&RIDER.who.w_brooksnight){const e=fleetList.find(e=>e.who==='tripp');if(e&&e.vis)RIDER.stand('w_brooksnight',mm(e.M,tr(BROOKSEAT)),NOAIR,{d:S?20:e.d,shade:S&&S.p,moves:[['sit',0,1]]})}}
const BROOKSEAT=[.38,-.12,-.2];                        // in the silver car's own frame: right of Tripp, the seat lower than a chair
// ----- the opening: out of the student car park, out of the Lodge Gate, round to the front and on to the grid. No cut from the school page -----
// The school page ends with the camera over the car park wall, the clock tower over the roofs (../../opening/main.js crane: e1, a1, .64 rad).
// This road's first picture is that one, the same eye and lens (both are vertical angles). Then the four cars pull out of their bays (Tripp's v10 is already
// in the aisle, where he left it), go through the Lodge Gate one at a time, turn left off the redwood lane (that is Friday's road, to the city) on to
// the school's drive, up through faculty parking, across the forecourt under the clock and out on to the avenue to their places: the kit's grid.
// The drive is the road itself behind the start (DRIVE in route.js), so the cars are drawn where they are with the kit's own pictures.
// Campus (X, Y) of a road point: X = 74.5 + world y, Y = -5.8 - world x (route.js); on the car park's straight s = sG - (Y + 57), x = -X.
const OPENING={len:21,cars:null,sG:0,cam:{eye:[-3.6,-55.5,15.6],at:[11.5,0,9.6],fov:36.67},
 // where the cars stand in the car park, as on the school page (../../opening/saturday.js, ../../courtyard/layout.js): campus x, y, heading (0 north, PI/2 east)
 bays:{TRIPP:[2.4,-45,PI],SEBASTIAN:[-11.1,-38.9,PI/2-.02],CHARLIE:[-11.2,-35.2,PI/2+.02],ELI:[-11,-48.6,PI/2]}};
const campusAt=p=>[CAMPUS0[0]+p[1],CAMPUS0[1]-p[0],p[2]-at(0)[2]],campusPt=(X,Y,Z)=>[CAMPUS0[1]-Y,X-CAMPUS0[0],at(0)[2]+Z];
function openingPaths(){
 const O=OPENING,bez=(a,b,c,d,t)=>[0,1].map(j=>(1-t)**3*a[j]+3*(1-t)**2*t*b[j]+3*(1-t)*t*t*c[j]+t**3*d[j]);
 let sG=roadStart+2;while(sG<0&&campusAt(at(sG))[1]>-57)sG+=.05;O.sG=sG;
 const slot={TRIPP:RT.opponents[0].g,SEBASTIAN:RT.opponents[1].g,CHARLIE:RT.opponents[2].g,ELI:[0,RT.startX]};
 const car=(name,start)=>{const [X,Y,h]=O.bays[name],s0=sG-(Y+57),x0=-X,P=[],[S1,X1]=slot[name];
  // out of the bay into the aisle, west of the turning circle (campus (0, -42.5)) for the two that start north of it
  if(name==='TRIPP')for(let t=0;t<=1;t+=.02)P.push([s0+t*9,mix(x0,0,sm(0,1,t))]);
  else{const aisle=name==='ELI'?0:4,len=name==='ELI'?6.5:9;for(let t=0;t<=1;t+=.02)P.push(bez([s0,x0],[s0,x0-3.4],[s0+len*.45,aisle],[s0+len,aisle],t))}
  // then along the road: single file to the gate and round the drive, into its own lane for the last metres
  const lane=s=>{const a=P[P.length-1];return s<sG?mix(a[1],0,sm(a[0],sG-1,s)):mix(0,X1,sm(-34,S1-4,s))};
  for(let s=P[P.length-1][0]+.5;s<=S1;s+=.5)P.push([s,lane(s)]);P.push([S1,X1]);
  const U=[0];for(let i=1;i<P.length;i++)U.push(U[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  // how fast: gently out of the bays and through the car park, then as a bend allows, and stopped on the mark
  const n=P.length,V=new Float64Array(n),out=name==='ELI'?7:name==='TRIPP'?3:10;
  for(let i=0;i<n;i++){const s=P[i][0],k=abs(heading(s+3)-heading(s-3))/6;V[i]=U[i]<out?3.9:s<sG+1?6.4:min(14,sqrt(5.6/max(k,1e-4)))}
  V[n-1]=0;for(let i=n-2;i>=0;i--)V[i]=min(V[i],sqrt(V[i+1]**2+2*3.2*(U[i+1]-U[i])));
  return {name,P,U,V,start,out,u:0,v:0,go:false,log:[]}};
 const C=[car('TRIPP',.2),car('SEBASTIAN',.5),car('CHARLIE',.9),car('ELI',-1)];
 const pos=c=>{const U=c.U;let i=0;while(i<U.length-2&&U[i+1]<c.u)i++;const q=clamp((c.u-U[i])/(U[i+1]-U[i]||1)),a=c.P[i],b=c.P[i+1];return [mix(a[0],b[0],q),mix(a[1],b[1],q),atan2(b[1]-a[1],b[0]-a[0])]};
 const vAt=c=>{const U=c.U;let i=0;while(i<U.length-2&&U[i+1]<c.u)i++;return mix(c.V[i],c.V[i+1],clamp((c.u-U[i])/(U[i+1]-U[i]||1)))};
 const dt=1/30;
 for(let f=0;f<60*30;f++){const T=f*dt;let moving=0;
  for(const c of C){const p=pos(c);c.log.push([p[0],p[1],p[2],c.v]);
   if(!c.go){c.go=c.start>=0?T>=c.start:pos(C[2])[0]>c.P[0][0]+1.5;if(!c.go)continue}
   const end=c.U[c.U.length-1];if(c.u>=end-.03){c.u=end;c.v=0;continue}moving=1;
   let want=max(.3,min(vAt(c),sqrt(6.4*(end-c.u))));
   // once out of its bay, keep eight metres behind whoever is ahead in the same lane
   if(c.u>c.out)for(const d of C){if(d===c||!d.go)continue;const q=pos(d);if(q[0]>p[0]+.5&&q[0]<p[0]+16&&abs(q[1]-p[1])<2.4)want=min(want,max(0,(q[0]-p[0]-7.5)*1.2))}
   c.v=clamp(want,c.v-3.8*dt,c.v+3.2*dt);c.u=min(end,c.u+c.v*dt)}
  if(!moving&&C.every(c=>c.go)){for(const c of C){const p=pos(c);c.log.push([p[0],p[1],p[2],0])}break}}
 O.cars=C;O.len=C[0].log.length*dt+.6;return O}
// the state of the cars at a moment of the opening, as a copy of r the kit can draw
function openingState(T){
 const O=OPENING,k=min(floor(T*30),1e9),get=c=>{const L=c.log,a=L[min(k,L.length-1)],b=L[min(k+1,L.length-1)],q=T*30-k;return [mix(a[0],b[0],q),mix(a[1],b[1],q),a[2],a[3],b[3]]};
 const by={};for(const c of O.cars)by[c.name]=get(c);const e=by.ELI;
 const S=Object.assign(Object.create(Object.getPrototypeOf(r)),r,{s:e[0],x:e[1],yaw:e[2],v:e[3],brake:e[4]<e[3]-.01||e[3]<.05?1:0,turn:0,roll:0,fire:0,damage:0,skid:0,boost:1});
 S.o=r.o.map((o,i)=>{const c=by[['TRIPP','SEBASTIAN','CHARLIE'][i]];return Object.assign(Object.create(Object.getPrototypeOf(o)),o,{s:c[0],x:c[1],y:c[2],v:c[3],lean:0,br:c[4]<c[3]-.01||c[3]<.05?1:0})});
 return S}
// the camera of the opening: the school page's last picture, down into the car park by the gate as the cars pull out, then after Eli round the drive,
// across the forecourt with Main's east front and the clock beside the cars, and into the kit's own place behind the car on the grid
function openingCamera(T,S){
 const O=OPENING,C=campusPt,lerp3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),D=O.len;
 const top={eye:C(...O.cam.eye),at:C(...O.cam.at),f:O.cam.fov};top.eye[0]+=0;
 const e=campusAt(at(S.s,S.x)),gate={eye:C(-6.6,-53.1,1.9),at:C(e[0],e[1],.9),f:50};
 // behind Eli, in the road's own frame: [s, back, across, up, ahead, look across, look up, lens]
 const R=[[O.sG-4,9,0,3.4,12,0,.8,50],[O.sG+3,8,-2.5,4.4,9,7,.4,54],[-108,10,2.5,4.6,14,-1,.4,50],[-80,10,3,3.4,14,-3,1.2,50],[-58,9,3.6,2.4,12,-6,3.2,52],[-36,7,5.2,2.0,6,-12,5.5,55],[-20,3,8,1.8,0,-22,7,56],[-1.5,6.58,-3.5,1.27,7,.255,.9,45],[0,6.58,-3.5,1.27,7,.255,.9,45]];
 let i=0;while(i<R.length-2&&R[i+1][0]<S.s)i++;const q=sm(R[i][0],R[i+1][0],S.s),p=R[i].map((v,j)=>mix(v,R[i+1][j],q)),[,back,ac,up,ah,lac,lup,f]=p;
 const chase={eye:at(S.s-back,S.x+ac,up),at:at(S.s+ah,S.x+lac,lup),f};chase.eye[2]=height(S.s-back)+up;
 // the opening's three moves: off the crane, at the gate, after him
 const k1=sm(1.5,7.6,T),k2=sm(0,1,(S.s-(O.sG-3))/10);let v={eye:lerp3(top.eye,gate.eye,sm(.25,1,k1)),at:lerp3(top.at,gate.at,sm(0,.75,k1)),f:mix(top.f,gate.f,k1)};
 if(k2>0)v={eye:lerp3(v.eye,chase.eye,k2),at:lerp3(v.at,chase.at,k2),f:mix(v.f,chase.f,k2)};
 return v}
function openingDrive(){
 if(testing)return;openingPaths();const O=OPENING;RT.fly=RT.t0-O.len;
 // what they say on the way: at the gate, which way; on the drive, the bet (each line waits for the one before it)
 const when=(name,s)=>{const c=O.cars.find(c=>c.name===name),i=c.log.findIndex(l=>l[0]>=s);return (i<0?c.log.length:i)/30};
 GRID.splice(0,GRID.length,[when('ELI',O.sG-6),'CHARLIE',"Not the lane, Eli. That's the city."],[when('ELI',O.sG+6),'TRIPP',"Out the front gates, Elliot. The Cove's the bay road."],
  [O.len-8.6,'TRIPP',"First one to the water. Loser buys lunch."],[0,'SEBASTIAN',"What's lunch?"],[0,'TRIPP',"Whatever Elliot can afford."]);
 const shoot=take,lens=camera;let view=null;
 camera=(...a)=>view?lens(view.eye,view.at,view.f,0,.2):lens(...a);
 take=(t,S=r,m=cam)=>{const T=t-RT.fly;if(T<0||t>=RT.t0||S!==r)return shoot(t,S,m);const F=openingState(T);view=openingCamera(T,F);try{return shoot(21+.05*T,F,m)}finally{view=null}}}
function hooks(){
 const step=raceStep,title0=movie,ui=raceUI,card=result,park=parkCard,make=fresh,begin=start,cam0=camera,quit=title;
 for(const o of RT.opponents)o.home=o.lane;
 fresh=()=>{for(const o of RT.opponents){o.lane=o.home;o.near=10}return make()};
 raceStep=(r,h,a)=>{
  if(LUNCH.on){                                     // the race is over: only the table lives
   const L=LUNCH;r.end=2.5;L.t+=h;L.side=ease(L.side,L.want*.85,.55,h);L.look=ease(L.look,L.wantLook,.5,h);L.away+=clamp(L.awayWant-L.away,-h/3.6,h/3.6);
   if(!L.swap){const d=r.v*h;r.s+=d;for(const o of r.o)if(o.v>1&&o.s<A.stop)o.s+=min(o.v,14)*h;if(L.t>(L.fly?5.5:L.come*.5))sitDown()}RT.music=max(0,(RT.music??1)-h/7);surf();tableMoves(h,L.t+3);if(LEAVE.on)leaveStep(h);return}
  r.clock=(r.clock||0)+h;if(!r.end)drive(r,h);step(r,h,a);tableMoves(h,r.clock);
  const T=r.o[0];
  if(!r.end){const g=slope(r.s);r.v=max(0,r.v-g*9.81*h*clamp(r.v/4));
   if(T){const gap=T.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||TALK.map(()=>0);
    if(r.was===undefined)r.was=0;const ev=ahead!==r.was?(ahead?'pass':'lost'):gap>6&&gap<15?'near':'';r.was=ahead;
    if((r.until||0)<r.clock)for(let i=0;i<TALK.length;i++){const [k,s,l]=TALK[i];if(r.rows[i]||r.s<s||k==='at'&&r.s>s+160||k!=='at'&&(k!==ev||r.s>4333))continue;r.rows[i]=1;speak(r,l);break}}
  }else{
   r.after=(r.after||0)+h;if(!r.told){r.told=1;r.say=[];r.until=0;r.clock=0;speak(r,r.won?AFTER.won:AFTER.lost);r.talk=r.until+.4;for(const l of r.say)l[0]+=.9;r.talk+=.9}
   if(r.after<r.talk)r.end=min(r.end,1.2);
   else if(STORY){r.end=min(r.end,1.2);if(!STORY.over&&(r.still>.3||r.after>14||r.s<A.stop-200&&r.after>r.talk+.5)){STORY.over=true;STORY.keep(r);STORY.S.goal();lunch(false)}}}
 };
 const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};
 movie=t=>{title0(t);const q=t-RT.fly;let end=0;for(const [a0,w,x] of GRID){const n=long(x),a=max(a0,end+.15);end=a+n;if(q>a&&q<a+n)line(w,x,sm(a,a+.14,q)*(1-sm(a+n-.16,a+n,q)),648)}};   // each line waits for the one before it
 raceUI=(S,t)=>{ui(S,t);captions(S)};
 // the exchange comes first, with the picture clear; the card after it. In the story there is no card: the bars open again as the camera leaves the road
 const talk=S=>{const L=LUNCH;if(!(S.after<S.talk)&&!STORY)return false;const b=round(32*sm(.1,.9,S.after)*(L.on?1-sm(.5,2.5,L.t):1));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}if(!L.on)captions(S);
  if(L.label){const q=L.t-L.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;if(L.label.text)txt(L.label.text,62,604,'italic 40px Georgia','#fffaf0');txt(L.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}return true};
 result=(S,v)=>{if(!talk(S))card(S,v)};parkCard=S=>{if(!talk(S))park(S)};
 if(!STORY)return openingDrive();
 camera=(...a)=>LUNCH.on?lunchCamera(cam0,a):cam0(...a);
 // Enter and R do not begin the race again once it is run; Esc on the pause screen goes back to the list of scenes, where Continue picks this up again
 start=d=>{if(STORY.over||r.end)return;begin(d);if(STORY.direct){const w=STORY.S.flag('regents.won')?1:0;Object.assign(r,{s:A.stop,x:3,end:2.5,won:!!w,told:1,after:99,talk:0,finishTime:1});clock=40;lunch(true)}};
 title=()=>{if(!r.end){silence();location.href='../../PLAY.html'}};
 openingDrive();
}
