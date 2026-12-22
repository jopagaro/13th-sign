// ---------- THE REGENTS: how the three others drive, the hill, what they say, and the table after it ----------
// The lines on the radio and the two endings are a DRAFT for the user to read; the talk at the table is in ../../writing/saturday (sat-chowder-*, sat-friend).
// The four cars carry Charlie's marine radios, so anybody can talk and everybody hears it. Voices after wt-game/writing/STYLE.md.
const RADIO='CH 13';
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
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;
 // the kit skips its title screen for #from=; main.js reads the address after this file has run
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.racing .s13-obj{display:block}';document.head.append(style);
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
const sitDown=()=>{                                 // four cars in the marked places, nobody in them, six at the table
 LUNCH.swap=true;const park=CRABPOT.park,none={I:{neck:[0,0,0]}};for(const n of ['eli','tripp','charlie','sebastian'])RIDER.who[n]=none;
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
 S.phone.enabled=false;await talk('sat-friend');await wait(1500);S.goal()}
function hooks(){
 const step=raceStep,title0=movie,ui=raceUI,card=result,park=parkCard,make=fresh,begin=start,cam0=camera,quit=title;
 for(const o of RT.opponents)o.home=o.lane;
 fresh=()=>{for(const o of RT.opponents){o.lane=o.home;o.near=10}return make()};
 raceStep=(r,h,a)=>{
  if(LUNCH.on){                                     // the race is over: only the table lives
   const L=LUNCH;r.end=2.5;L.t+=h;L.side=ease(L.side,L.want*.85,.55,h);L.look=ease(L.look,L.wantLook,.5,h);L.away+=clamp(L.awayWant-L.away,-h/3.6,h/3.6);
   if(!L.swap){const d=r.v*h;r.s+=d;for(const o of r.o)if(o.v>1&&o.s<A.stop)o.s+=min(o.v,14)*h;if(L.t>(L.fly?5.5:L.come*.5))sitDown()}RT.music=max(0,(RT.music??1)-h/7);surf();tableMoves(h,L.t+3);return}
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
 if(!STORY)return;
 camera=(...a)=>LUNCH.on?lunchCamera(cam0,a):cam0(...a);
 // Enter and R do not begin the race again once it is run; Esc on the pause screen goes back to the list of scenes, where Continue picks this up again
 start=d=>{if(STORY.over||r.end)return;begin(d);if(STORY.direct){const w=STORY.S.flag('regents.won')?1:0;Object.assign(r,{s:A.stop,x:3,end:2.5,won:!!w,told:1,after:99,talk:0,finishTime:1});clock=40;lunch(true)}};
 title=()=>{if(!r.end){silence();location.href='../../PLAY.html'}};
}
