// ---------- THE RIVALRY: Ellery Cove at four, three against three up the hill, the Front Gates. One page, one picture: no cut and no black ----------
// Sunday 15 October 2006. The words are in ../../writing/sunday/SCRIPT.md, "4:30 PM · The Rivalry" (played by id from writing/sunday/dialogue-sunday.js):
// the text sun-tripp-harbor, sun-terms, sun-m6-man (only with the flag tripp.calls), sun-who-drives, sun-judge, road: rivalry (the radio), sun-rivalry-won
// or -lost, sun-vera-gate. Steps of ../../systems/sunday.js: rivalry-terms (on foot outside the Crab Pot; into the Porsche), rivalry (the race),
// rivalry-after (the Front Gates: everybody out of the cars, the result, the others go, Vera). Then capricorn-gate (routes/capricorn).
// Who came in what (writing/sunday-CLARITY.md, Continuity decisions): the four friends each drove down in their own car, the Regents came after them;
// Odell brought the Porsche down from Naomi's and has gone. Eli, Darius and Julian race; Charlie (Ashby beside him) and Sebastian follow.
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.rivalry)||{grid:[],at:[],pass:[],back:[]};
const TINT={TRIPP:'#e4e8ee',ELI:'#ffb3a3',JULIAN:'#9fd0ff',DARIUS:'#f2d48a',CHARLIE:'#ffd08a',SEBASTIAN:'#a9e3bd',HOLLIS:'#f0c0e0',FITZ:'#c9d6ff',BROOKS:'#d8d0c0',ASHBY:'#d0e8c8',VERA:'#f3d7a4'};
const long=t=>max(1.6,.8+t.length*.055);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};
const linesOf=l=>(l||[]).filter(x=>x.text).map(x=>({who:x.who,text:x.text}));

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
// the tower's hands at the top of the avenue (academy.js): five o'clock
const dialStart=()=>[17,0];
// what is happening: none (loading), cove (on foot or in a talk outside the Crab Pot), grid (the cars out to the line), race, roll (in at the gates), gates (on foot there)
const W={ph:STORY?'none':'race',t:0,talking:false,busy:false,camA:-PI/2,camFrom:null,blend:1,lastCam:null,prompt:'',act:null,beat:'',shot:null,shotT:0,P:{}};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): every scripted beat at the Crab Pot (W.busy: the arrival, Tripp's terms,
// getting in), the cars out to the grid, the roll up to the gates after the line, everyone out and the talk there, and Vera at the gate. Walking
// about is the player's. undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='cove'||p==='gates')return !!W.busy;
 return p==='grid'||p==='roll'};
const byName=n=>W.P[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=(f,ms=6e4)=>new Promise(res=>{const t0=performance.now(),k=setInterval(()=>{if(f()||performance.now()-t0>ms){clearInterval(k);res()}},30)});
function objective(t){if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks; cues (the lines in italics in the script) go to opts.cue
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;W.talkId=id;let last=null;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){W.speaker=null;if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;if(!p.fixLook)p.look=last&&last!==p?last:p===W.P.ELI?(W.P.TRIPP||null):W.P.ELI;W.speaker=p;W.listener=p.look}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON){p.talk=0;if(!p.fixLook)p.look=null}W.talking=false;W.speaker=null;W.listener=null})}

// ----- who and where (route.js: s up the hill from the start line beside the Crab Pot, x to the right) -----
// the cars along the Crab Pot's kerb, noses up the hill, in the order they came; the Porsche across the street by the harbour wall, where Odell left it
const KERB={fitz:-3,hollis:-10,tripp:-17,darius:-24,julian:-31,charlie:-38,sebastian:-45},KX=-6.8;
const MESH={tripp:'v10',julian:'coupe',hollis:'murci',fitz:'vanquish',darius:'tourer',charlie:'coupe',sebastian:'tourer'};   // cars-models: Hollis's orange wedge and Fitz's Aston have bodies of their own (world.js)
const OPP={tripp:0,julian:1,hollis:2,fitz:3,darius:4};              // their place in ROUTE.opponents
const DRIVER={tripp:'TRIPP',julian:'JULIAN',hollis:'HOLLIS',fitz:'FITZ',darius:'DARIUS',charlie:'CHARLIE',sebastian:'SEBASTIAN'};
const PORSCHE={s:-14,x:6.6};
const MODEL={ELI:'w_eli',CHARLIE:'w_charlie',VERA:'w_vera',TRIPP:'wv_tripp',BROOKS:'wv_brooks',DARIUS:'wv_darius',JULIAN:'wv_julian',HOLLIS:'wv_hollis',FITZ:'wv_fitz',ASHBY:'wv_ashby',SEBASTIAN:'wv_sebastian',MAN:'d_m3'};
// at the Front Gates (M.gate: the piers; the line is 30 m below them): ours just inside on the left of the avenue (Eli's nearest the gates), Charlie's and
// Sebastian's inside on the right, the Regents' three outside on the bay road, so that they can go back down. Vera's Ducati inside the left pier; they meet by it
const TOP={left:[M.gate+17,M.gate+24,M.gate+31],lx:-3.4,right:[M.gate+15,M.gate+22],rx:3.4,out:[M.gate-10,M.gate-17.5,M.gate-25],ox:3.7,bike:[M.gate+7.5,-5.5],meet:[M.gate+11,-6.9]};
function cast(){
 if(W.P.ELI)return;const P=W.P;
 for(const n in SITS){const [T,ds,e]=SITS[n],q=seatAt(T,ds,e);P[n]=walker(MODEL[n],q.s,q.x,q.a,{sitting:1,want:'sit',w:{sit:1}})}
 P.ELI=walker('w_eli',PORSCHE.s+.4,PORSCHE.x-1.45,-1.6,{player:1});
 P.VERA=walker('w_vera',VB.s-.4,VB.x-1.1,-2.2,{});
 if(STORY&&STORY.S.flag('tripp.calls'))P.MAN=walker('d_m3',-36,9.4,PI,{hide:1,ghost:1});
 for(const k in KERB)car(k,MESH[k],KERB[k],KX,{k:OPP[k]??-1});
 blocks()}
// the Porsche at the kerb with nobody in it; the kit's rig, where the race leaves it
function parkMe(s=PORSCHE.s,x=PORSCHE.x,yaw=0){Object.assign(r,{s,x,yaw,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:0,end:0});RIDER.who.eli=NONE}
// the kit's five opponents out of the picture while their cars are ours (CARS), their drivers hidden; and back
const DRIVERS={};
function hideField(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0;o.y=0;o.br=0}for(const o of RT.opponents){if(!DRIVERS[o.driver])DRIVERS[o.driver]=RIDER.who[o.driver];RIDER.who[o.driver]=NONE}}
function showField(){for(const o of RT.opponents)if(DRIVERS[o.driver])RIDER.who[o.driver]=DRIVERS[o.driver]}

// ----- getting in and out, through a door -----
const carC=c=>c==='me'?carOf('me'):{s:c.s,x:c.x,a:c.a,ah:c.a,D:c.doors,kind:KIND[c.mesh]};
// motion-entry: wait clear of the door's sweep facing its handle (doorWait, doorHandle: doors.js), it opens, then the step into the gap and in
// (seatK); it shuts once the legs are in. Was: stood where it swings through; side 'B' walked to the left door and sat in through the right one
async function getIn(p,c,side='L'){const C=carC(c),D=C.D,dk=side==='B'?'R':side,e=dk==='R'?-1:1,S_=INOUT[C.kind],[ds,dx]=carPt(C,e*S_.stand[0],S_.stand[1]);
 const wt=doorWait(C,e),hd=doorHandle(C,e),hf=atan2(hd[1]-wt[1],hd[0]-wt[0]);
 p.ghost=1;p.sitting=0;walkTo(p,[...offTerrace(p,wt[0]),wt],hf);await until(()=>!p.go,45000);await until(()=>abs(wrap(p.a-hf))<.1,1500);   // motion-player: 45 s (was 25): at their own pace Sebastian's 36.6 m takes ~38 s, Charlie's 33.4 m ~37 s; at 25 s they were cut 10-11 m short of the car
 D['to'+dk]=1;await until(()=>D[dk]>.75,1500);p.aim=null;walkTo(p,[[ds,dx]],C.ah);await until(()=>!p.go,3500);p.go=null;p.aim=null;
 p.ride={t:0,dur:1.9,c:C,out:0,side:dk};await until(()=>!p.ride||p.ride.t>=p.ride.dur,4000);p.ride=null;await wait(120);D['to'+dk]=0;
 if(c==='me'){p.hide=1;RIDER.who.eli=ELIDAY}else p.car={c,side};p.ghost=0}
async function getOut(p,c,side='L'){const C=carC(c),D=C.D,dk=side==='B'?'R':side;
 if(c==='me')RIDER.who.eli=NONE;p.car=null;p.hide=0;p.ghost=1;p.sitting=0;p.once=null;D['to'+dk]=1;p.ride={t:0,dur:1.9,c:C,out:1,side:dk,until:()=>D[dk]>.75};await until(()=>!p.ride||p.ride.t>=p.ride.dur,4500);p.ride=null;p.want='stand';p.w={stand:1};p.lift=0;
 // motion-entry: seated until the door is well open, out facing out, then straight out past the door's swing before it shuts, then on to the old
 // spot (it is ahead of the open door: walking there first went through it)
 const e=dk==='R'?-1:1,[ds,dx]=carPt(C,e*(INOUT[C.kind].stand[0]-.2),.5),[os,ox]=carPt(C,e*(INOUT[C.kind].stand[0]-.65),INOUT[C.kind].stand[1]);walkTo(p,[[os,ox]],null);await until(()=>!p.go,3000);D['to'+dk]=0;await wait(400);walkTo(p,[[ds,dx]],null);await until(()=>!p.go,6000);p.ghost=0}
// from a seat at the tables round the end of the table and down onto the street, not through it
function offTerrace(p,ds){if(p.x>-8.6)return [];const pts=[];
 for(const T of Object.values(TABLES))if(abs(p.s-T.s)<T.len/2+.8&&p.x<T.x-.3&&abs(p.x-T.x)<1.6){const e=ds>T.s?1:-1;pts.push([p.s,T.x-1.3]);pts.push([T.s+e*(T.len/2+.7),T.x-1.3]);pts.push([T.s+e*(T.len/2+.7),T.x+1.3])}
 pts.push([pts.length?pts[pts.length-1][0]:p.s,-8.9]);return pts}
// up from a bench: a step back from the table as they rise
function rise(p){return new Promise(res=>{const s0=p.s,x0=p.x,a=p.a;let k=0;p.once=h=>{k=min(1,k+h/1.1);const b=.45*sm(.2,1,k);p.s=s0-cos(a)*b;p.x=x0-sin(a)*b;p.w={stand:sm(.2,.8,k),sit:1-sm(.2,.8,k)};if(k>=1){p.once=null;p.sitting=0;p.want='stand';p.w={stand:1};res()}}})}

// ----- the beats -----
const near=(p,s,x,d)=>hypot(p.s-s,p.x-x)<d;
async function beat(id){
 const S=STORY&&STORY.S,P=W.P,e=P.ELI;W.beat=id;
 if(id==='arrive'){
  // by the Porsche at the harbour wall, the keys in his hand; Tripp's text, if it has not come on the way down
  W.busy=true;W.shot='arrive';W.shotT=0;await wait(1600);
  if(S&&!S.phone.delivered('sun-tripp-harbor')){S.phone.enabled=true;await S.phone.receiveScript('sun-tripp-harbor');await wait(1200);S.phone.enabled=false}
  W.ph='cove';W.shot=null;W.camFrom={...W.lastCam};W.blend=0;W.camA=-1.75;W.busy=false;objective('Tripp \u00b7 at the long table outside the Crab Pot');W.beat='totripp';return}
 if(id==='terms'){
  W.busy=true;W.prompt='';objective('');const T=P.TRIPP;
  // to the end of the two tables, between the Regents' and the friends'
  e.ghost=1;walkTo(e,[[TABLES.long.s+3.2,-10.4]],null);await until(()=>!e.go,8000);e.aim={s:T.s,x:T.x};e.ghost=0;W.shot='talk';W.shotT=0;await wait(600);
  await talk('sun-terms',{cue(k){if(k==='ashby-holds-it'){BOOK.who='table';P.ASHBY.faceTo=[0,.35];setTimeout(()=>P.ASHBY.faceTo=[0,0],900)}}});await wait(600);
  if(P.MAN){const m=P.MAN;m.hide=0;walkTo(m,[[-26,4],[-18.5,-8.4]],{s:T.s,x:T.x});W.shot=null;W.shotCam=null;W.shot='talk';await until(()=>!m.go,25000);m.ghost=0;await talk('sun-m6-man');await wait(400);m.ghost=1;walkTo(m,[[-26,3],[-52,9.4]],null);until(()=>!m.go,60000).then(()=>{m.hide=1})}   // motion-player: hidden when he gets there (40 m at his pace is ~40 s; at 22 s he vanished mid-walk)
  await talk('sun-who-drives');await wait(500);
  // the judge: everybody looks at Vera by her Ducati
  const v=P.VERA;for(const p of PEOPLE_ON)if(p!==v&&p!==P.MAN){p.look=v;p.fixLook=1}W.shot='judge';W.shotT=0;await wait(1500);for(const p of PEOPLE_ON)p.fixLook=0;
  await talk('sun-judge',{cue(k){
   if(k==='vera-looks-at-bike'){v.fixLook=1;v.look={pos:at(VB.s,VB.x,.9)};setTimeout(()=>{v.look=P.FITZ},700);setTimeout(()=>{v.fixLook=0},1300)}
   if(k==='vera-goes'){v.fixLook=0;v.ghost=1;walkTo(v,[[VB.s-.15,VB.x-.75]],null);W.veraGo=1;W.shot='julian';W.shotT=0}}});
  await wait(400);
  // everybody up and to the cars. Ashby rides up beside Charlie
  for(const n of ['TRIPP','BROOKS','FITZ','HOLLIS','ASHBY','CHARLIE','JULIAN','DARIUS','SEBASTIAN'])setTimeout(()=>rise(P[n]).then(()=>{if(n==='ASHBY')BOOK.who='ASHBY'}),200+700*hsh(n.length,2));
  await wait(1600);
  const go=(n,k,side,ms=0)=>setTimeout(()=>getIn(P[n],CARS[k],side||'L'),ms);
  go('FITZ','fitz');go('HOLLIS','hollis',0,400);go('TRIPP','tripp');go('BROOKS','tripp','R',900);go('DARIUS','darius',0,300);go('JULIAN','julian',0,700);
  go('CHARLIE','charlie',0,500);go('ASHBY','charlie','R',1400);go('SEBASTIAN','sebastian',0,900);
  W.ph='cove';W.shot=null;W.camFrom={...W.lastCam};W.blend=0;W.camA=PI*.55;W.busy=false;e.look=null;e.aim=null;objective('Get in the Porsche');W.beat='tocar';return}
 if(id==='getin'){
  W.busy=true;W.prompt='';W.act=null;objective('');await getIn(e,'me');await wait(300);
  if(S&&S.mission.step().id==='rivalry-terms')S.goal();
  toGrid();return}}

// ----- out to the line: front first, each into its place on the grid (ROUTE grid), the Porsche last; Charlie and Sebastian wait at the kerb -----
function toGrid(){
 // motion-cars (wave 3): the front row first (Julian, Tripp: their slots are beyond Fitz's and Hollis's in the same lanes, and they used to drive
 // through those cars parked on them), each backing 1.2 m off the car ahead at the kerb before it pulls out on a fuller lock; the second row
 // from 7.5 s, then Darius, then the Porsche. The overlap sweep: up to 1.8 m before, none now (docs/motion/tools/overlap/riv-grid.mjs)
 const order=['julian','tripp','hollis','fitz','darius'],GO=i=>i<2?.6+i*1.3:7.5+(i-2)*1.3;W.ph='grid';W.gt=0;W.camFrom={...W.lastCam};W.blend=0;W.shot=null;
 // motion-cars: the same lines, each car driven along its own as a car (people.js carGo/carMove, routes/shared/carpath.js): out of the kerb with
 // its front wheels on the lock the line needs, its heading only from where it rolls, the wheels rolled by the distance, brake lamps as it stops
 // on its grid slot facing up the road; the Porsche likewise (its wheels: the kit's, by the distance it really goes)
 // (Fitz, nearest the grid, has no room for the long line: its fourth point went back down the road and the car looped on the spot; his is a
 // plain S out of the kerb onto his slot)
 order.forEach((k,i)=>{const c=CARS[k],g=RT.opponents[OPP[k]].g,s0=c.s,x0=c.x;c.v=0;
  if(i<2){const b=s0-1.2;carGo(c,[{pts:[[s0,x0],[b,x0]],back:true,end:0,top:.8,brake:.8,acc:.8,pause:.4},{pts:[[b,x0],[b+2.2,x0+.7],[b+5,x0+2.4],[b+9,x0+4.3],[g[0]-8,g[1]],[g[0]-3,g[1]],[g[0],g[1]]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0,from:false}],{holdBrake:.8});c.path=c.mv;c.d=0;c.go=GO(i);return}   // motion-cars (wave 3)
  carGo(c,[{pts:g[0]-8>s0+7?[[s0,x0],[s0+2.5,x0+.5],[s0+6,x0+2.2],[min(g[0]-8,s0+12),mix(x0,g[1],.8)],[g[0]-3,g[1]],[g[0],g[1]]]:[[s0,x0],[s0+3,x0+.6],[s0+6.5,x0+3.2],[g[0],g[1]]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0}],{holdBrake:.8});c.path=c.mv;c.d=0;c.go=GO(i)});
 const p0=[r.s,r.x];W.me={M:CARPATH.manoeuvre([{pts:[p0,[p0[0]+2.5,p0[1]-.5],[p0[0]+7,p0[1]-2.6],[-3,RT.startX+.1],[0,RT.startX]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0}],{s:r.s,x:r.x,a:r.yaw||0,v:0},{self:r,size:[4.25,1.78]}),go:GO(order.length)+.4}}
function gridStep(h){
 W.gt+=h;let all=true;
 for(const k in OPP){const c=CARS[k];if(!c.path)continue;if(W.gt<c.go){all=false;continue}const M=carMove(c,h);if(M.done&&M.t>.4)c.path=null;else all=false}
 const m=W.me;if(m){if(W.gt>=m.go){const N=CARPATH.step(m.M,h);Object.assign(r,{s:N.s,x:N.x,yaw:N.a,v:N.v,vel:N.v*sin(N.a),turn:N.steer,brake:N.brake,rpm:900+N.v*160});if(N.done&&N.t>.4)W.me=null;else all=false}else all=false}   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 if(all&&!W.raceOn){W.raceOn=1;setTimeout(startRace,300)}}
// the cars become the kit's: same places, now with their drivers at the wheel and racing
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;RIDER.who.eli=ELIDAY;W.P.ELI.hide=1;Object.assign(r,{s:0,x:RT.startX,yaw:0,v:0});
 for(const k in OPP)CARS[k].show=false;for(const n of ['TRIPP','JULIAN','HOLLIS','FITZ','DARIUS','BROOKS'])W.P[n].hide=1;
 // Charlie's M3 and the DB7 stay at the kerb, behind; they come up after the race
 for(const k of ['charlie','sebastian'])CARS[k].show=false;for(const n of ['SEBASTIAN','CHARLIE','ASHBY'])W.P[n].hide=1;
 VB.parked=0;W.P.VERA.hide=1;
 showField();W.camFrom={...(W.lastCam||{pos:at(-7.5,RT.startX-.4,2.2),look:at(8,RT.startX-.6,1),f:46})};begin0(false);r.clock=0}

// ----- the race -----
// Tripp: first away, tidy, quick, and he likes to be seen winning (a little off when far ahead). Julian, who really can drive, sits behind Tripp and stays
// there. Hollis has a lot of car for the road; Darius gets stuck behind him; Fitz is in a hedge at seven tenths. The result is Eli's: the Rivalry is won
// if he is ahead of Tripp when the first car reaches the line.
// Their pace (d.pace) is a share of the kit's own (racekit/race.js): 51 m/s less a bend's worth, and the kit's own pull towards the player (up to 5 m/s
// more when the player is ahead, up to 8 less when behind). Uphill the player's car loses g·slope (raceStep below); theirs is in the pace.
const PACE={tripp:.955,julian:.935,hollis:.86,fitz:.89,darius:.875},HOLD=.25,CATCH=.03;
// the road's own share, by where a car is: the kit's opponents take long fast bends more slowly than a good driver and hairpins more quickly, so on Shore
// Road and Hale Farm they get a little more and through the Elbows and the hairpins a little less; with it the pack stays in sight of a clean drive all the
// way up instead of falling 130 m back and then closing (s in metres from the start, share added to the pace)
const BIAS=[[0,.05],[1800,.05],[1950,-.07],[2550,-.07],[2650,.05],[3000,.05],[3100,-.08],[3650,-.08],[3750,.08],[4500,.08]];
const bias=s=>{for(let i=1;i<BIAS.length;i++)if(s<BIAS[i][0]){const [a,p]=BIAS[i-1],[b,q]=BIAS[i];return mix(p,q,clamp((s-a)/(b-a)))}return BIAS[BIAS.length-1][1]};
function drive(r,h){
 const [T,J,H,F,D]=r.o;if(!T)return;const gap=T.s-r.s;
 // the kit pulls every car towards the player (race.js: up to 5 m/s faster when he is ahead, 8 slower when behind); for Tripp and Julian most of that
 // pull is taken off again, so that the result is the drive's own and not the kit's
 const band=o=>(1-HOLD)*min(5,max(-8,(r.s-o.s)*.195))/51;
 // a little kinder when he is a long way ahead, a little more when a long way behind
 let p=PACE.tripp;if(gap>90)p-=.02*sm(90,200,gap);if(gap<-40)p+=CATCH*sm(40,130,-gap);T.d.pace=p+bias(T.s)-band(T);
 // he moves over in front of whoever closes on him
 r.block=r.block||{t:0};const b=r.block;b.t-=h;if(T.d.home===undefined)T.d.home=T.d.lane;
 if(gap>7&&gap<40&&b.t<=0&&r.v>T.v-1.5&&abs(r.x-T.x)>.8){b.x=clamp(r.x+(r.x>0?.3:-.3),-3,3);b.t=3.2}
 T.d.lane=ease(T.d.lane,gap>7&&gap<40&&b.x!==undefined?b.x:T.d.home,1.1,h);
 if(J){const g=T.s-J.s;J.d.pace=(g<14?p-.04:g>45?p+.03:p-.01)+bias(J.s)-band(J)}
 if(H)H.d.pace=PACE.hollis+bias(H.s);
 if(D&&H){const g=H.s-D.s;D.d.pace=(g>0&&g<16?min(PACE.darius,PACE.hollis):PACE.darius)+bias(D.s)}
 if(F){F.d.pace=PACE.fitz+bias(F.s);if(r.hedge)F.d.pace=r.hedge.t<9?0:.5;F.d.story=!!(r.hedge&&r.hedge.t<9);if(r.hedge)F.d.hold=r.hedge.t<9?0:r.hedge.t<13?25:undefined}}   // racing: the hedge is the story's; the fair AI (racekit AIK) drives him otherwise
// Fitz in the hedge: off onto the verge on his side, stopped for nine seconds, then back on and slowly away
const HEDGE=.70;
function hedgeStep(r,h){const F=r.o[3];if(!F)return;if(!r.hedge&&F.s>HEDGE*finish){r.hedge={t:0,x:(F.x>=0?1:-1)*(halfW(OLD(F.s))+1.4)}}
 const q=r.hedge;if(!q)return;q.t+=h;if(q.t<9){F.x=mix(F.x,q.x,min(1,h*1.6));F.v=max(0,F.v-h*20)}}
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
function radio(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined||r.s<200?'':ahead!==r.was?(ahead?'pass':'back'):'';r.was=ahead;
 if(ev)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;if(r.s<s+500)speak(r,linesOf(l));return}
 const pe=r.pend;r.pend=null;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;speak(r,linesOf(RADIO[pe]))}}
const slope=s=>(height(s+3)-height(s-3))/6;

// ----- in at the gates. Ours through them and up the left of the avenue, Eli first, by the pier; the Regents' three on the bay road outside, along the
// right; Charlie and Sebastian, who followed, inside on the right. Each brakes from where it is to its place, then everybody gets out and walks over to Vera
function arrive(){
 const S=STORY&&STORY.S;W.ph='roll';W.rt=0;W.camFrom={...W.lastCam};W.blend=0;W.shot=null;W.shotCam=null;
 const list=[{k:'me',s:r.s,x:r.x,v:r.v,ours:1},...Object.keys(OPP).map(k=>{const o=r.o[OPP[k]];return {k,s:o.s,x:o.x,v:o.v,ours:k==='julian'||k==='darius'}})];
 // a car a long way back (Fitz, out of his hedge) comes on from just out of sight below the line: the camera is behind the Porsche, looking up the avenue
 for(const q of list)if(q.k!=='me'&&q.s<M.fin-150){q.s=M.fin-150;q.x=1.5;q.v=max(q.v,20)}
 list.sort((a,b)=>b.s-a.s);let L=1,R=0;
 // motion-cars (wave 3): which of ours parks where is as before (the Porsche the first place, the others in the order they come); a place whose
 // neighbour behind is already taken when it gets there (that car came first) is reversed into, as a driver parks between two cars: on past it
 // a car's length, stop, and back in. Forwards on an S its tail swept across the parked car's nose (the overlap sweep: 0.5-1.8 m)
 {let l=1;for(const q of list)q.slot=q.ours?(q.k==='me'?0:l++):-1;for(const q of list)if(q.slot>0){const b=list.find(o=>o.ours&&o.slot===q.slot-1);q.rev=!!b&&list.indexOf(b)<list.indexOf(q)}}
 for(const q of list){const spot=q.ours?[TOP.left[q.k==='me'?0:L++],TOP.lx]:[TOP.out[R++],TOP.ox];
  const pts=[[q.s,q.x]],run=spot[0]-q.s;
  if(q.ours){if(run>40)pts.push([q.s+run*.45,q.x*.4]);pts.push([spot[0]-9,-.3]);pts.push([spot[0]-3,spot[1]*.85])}
  else{if(run>30)pts.push([q.s+run*.5,(q.x+spot[1])*.5]);pts.push([spot[0]-5,spot[1]*.9])}
  pts.push(spot);
  // motion-cars: driven in as cars (routes/shared/carpath.js): from each car's own line, heading and speed (no sideways whip, no speed lost in a
  // frame: it used to be cut to 24 m/s at once), braking at a sports car's 4.5 m/s^2 (harder only if the place is too near for that) to its place,
  // nose lined up with it before it stops; front wheels steered, wheels rolled by the distance, brake lamps, the body dipping as it stops
  const v=max(q.v,6),rn=max(8,spot[0]-q.s),leg={pts,top:24,brake:4.5,hard:clamp(v*v/(2*max(6,rn-6))*1.1,6,13),lat:3.2,end:0};
  // motion-cars: a place too near to stop for at this speed (the Regents' places outside the gates are 5-20 m past the line, the cars come over
  // it at 20 m/s): it brakes hard (8 m/s^2) on past it along its own side of the road, stops, and backs straight into it (it used to stop dead)
  // weekend-fixes: a car over the line at 45-52 m/s braked at 8 m/s^2 after a 0.35 s pause, stopped ~170 m on and backed the whole way at 3 m/s
  // (~45 s, the Porsche ~130-145 m). Now a hard ABS stop at once (10 m/s^2, as a 911 brakes; the leg's `hard`), and it backs down at a driver's
  // brisk reverse on an empty drive (up to 6 m/s, eased on and off), so the back-up is about a third as long in time
  const D=v*v/20+v*.12+2,bkTop=clamp((q.s+D-spot[0])/12,3,6),legs=q.rev?(()=>{const P=spot[0]+6.8,pr=[[q.s,q.x]];if(run>40)pr.push([q.s+run*.45,q.x*.4]);pr.push([spot[0]-6,-.5],[P,-.9]);const rP=max(8,P-q.s);
    return [{pts:pr,top:24,brake:4.5,hard:clamp(v*v/(2*max(6,rP-6))*1.1,6,13),lat:3.2,end:0,pause:.7},{pts:[[P,-.9],[spot[0]+3.4,-2.1],spot],back:true,end:0,top:2.2,brake:1.2,acc:1,from:false}]})()   // motion-cars (wave 3): reversed in
   :v*v/(2*max(6,rn-6))*1.1>9?[{pts:[[q.s,q.x],[q.s+D*.55,mix(q.x,spot[1],.7)],[q.s+D,spot[1]]],top:24,brake:10,hard:10,lat:3.2,end:0,pause:.6},
   {pts:[[q.s+D,spot[1]],[spot[0]+2,spot[1]],spot],back:true,end:0,top:bkTop,brake:1.5,acc:1.5,from:false}]:[leg];
  if(q.k==='me')W.me={M:CARPATH.manoeuvre(legs,{s:q.s,x:q.x,a:r.yaw||0,v},{self:r,size:[4.25,1.78]})};   // motion-cars (wave 3): self/size, it keeps clear
  else{const c=CARS[q.k],o=r.o[OPP[q.k]];Object.assign(c,{s:q.s,x:q.x,a:o.y||0,v,d:0,show:true,roll:1});carGo(c,legs);c.path=c.mv;o.s=-1e4;o.v=0}}
 // the drivers in their seats (the kit's are hidden with their cars), Brooks beside Tripp
 hideField();const P=W.P;for(const k in OPP){P[DRIVER[k]].hide=0;P[DRIVER[k]].car={c:CARS[k],side:'L'}}P.BROOKS.hide=0;P.BROOKS.car={c:CARS.tripp,side:'R'};
 // Charlie (Ashby beside him) and Sebastian come up the hill behind, a few seconds after
 const fol=(k,s0,x,spot,wt)=>{const c=CARS[k];Object.assign(c,{s:s0,x,a:0,v:20,show:false,d:0,roll:1,wait:wt});carGo(c,[{pts:[[s0,x],[M.fin-40,x],[M.gate-12,-.6],[M.gate+2,.2],[spot-6,.8],[spot-2,TOP.rx*.85],[spot,TOP.rx]],top:22,brake:4,lat:3,end:0}]);c.path=c.mv};   // motion-cars: driven (carGo)
 fol('charlie',M.fin-300,1.4,TOP.right[0],W.won?7:4);fol('sebastian',M.fin-330,-1.4,TOP.right[1],W.won?8.5:5.5);
 for(const n of ['SEBASTIAN','CHARLIE','ASHBY'])P[n].hide=0;P.CHARLIE.car={c:CARS.charlie,side:'L'};P.ASHBY.car={c:CARS.charlie,side:'R'};P.SEBASTIAN.car={c:CARS.sebastian,side:'L'};
 // Vera, who rode up first: on her Ducati by the stone pier, watching the line
 Object.assign(VB,{parked:1,up:1,s:TOP.bike[0],x:TOP.bike[1],a:-.45});HELMET.to='tank';HELMET.p=null;HELMET.k=1;if(BOOK.who==='table')BOOK.who='ASHBY';Object.assign(P.VERA,{hide:0,go:null,ghost:1,onBike:1,look:null});
 if(S&&S.mission.step().id==='rivalry')S.goal()}
function rollStep(h){
 W.rt=(W.rt||0)+h;let still=true;
 // motion-cars: each moved by its manoeuvre (arrive); its lamps stay on a moment after it stops
 for(const c of Object.values(CARS)){if(!c.roll||!c.path)continue;if(c.wait&&W.rt<c.wait){still=false;continue}c.show=true;const M=carMove(c,h);
  // qa-weekend: one that has stood still (unheld) 2.5 s within a metre of its place is in it: CARPATH could leave a car 0.4 m short at v 0 for good, and the roll never ended (a softlock at the gates)
  {const Lg=M.legs&&M.legs[M.legs.length-1],end=Lg&&Lg.P.at(Lg.P.len);c.stand=!M.done&&M.v<.05&&!(M.wait>0)&&end&&hypot(c.s-end[0],c.x-end[1])<1?(c.stand||0)+h:0;if(c.stand>2.5){Object.assign(c,{s:end[0],x:end[1],a:Lg.P.yaw(Lg.P.len)});M.done=1;M.t=1}}
  if(M.done&&M.t>.9){c.path=null;c.v=0;c.roll=0;c.moving=false;c.brake=0}else still=false}
 const m=W.me;if(m&&m.M){const N=CARPATH.step(m.M,h);Object.assign(r,{s:N.s,x:N.x,yaw:N.a,v:N.v,vel:N.v*sin(N.a),turn:N.steer,skid:0,rpm:900+N.v*90,brake:N.brake});if(N.done&&N.t>.9){r.v=0;r.brake=0;W.me=null}else still=false}   // motion-cars: vel, its sideways speed (fx.js reads vel against yaw as a slide and turned the wheels into it)
 return still}
// where they stand round Vera on her bike: [metres up the avenue, metres across] from the gathering place G (TOP.meet)
const MEET={ELI:[0,0],VERA:[-5.6,.9],TRIPP:[.6,2.6],BROOKS:[1.5,3.4],FITZ:[-.6,3.5],HOLLIS:[-1.6,2.9],ASHBY:[2.3,2.4],JULIAN:[1.6,-.6],DARIUS:[2.5,.3],SEBASTIAN:[3.1,1.4],CHARLIE:[-1.3,-.9]};
const meetAt=n=>[TOP.meet[0]+MEET[n][0],TOP.meet[1]+MEET[n][1]];
async function gates(){
 const P=W.P,e=P.ELI,won=W.won;W.ph='gates';W.busy=true;W.shot='gates';W.shotT=0;blocks();
 const to=n=>{const [s,x]=meetAt(n);P[n].ghost=1;walkTo(P[n],[[s,x]],{s:VB.s+1,x:VB.x+.6})};
 const out=(n,k,side,ms)=>(async()=>{await wait(ms);await getOut(P[n],k==='me'?'me':CARS[k],side);to(n)})();
 out('ELI','me','L',200);for(const k in OPP)out(DRIVER[k],k,'L',400+1200*hsh(k.length,3));out('BROOKS','tripp','R',1600);
 (async()=>{await until(()=>!CARS.charlie.roll,40000);out('CHARLIE','charlie','L',200);out('ASHBY','charlie','R',900)})();
 (async()=>{await until(()=>!CARS.sebastian.roll,40000);out('SEBASTIAN','sebastian','L',300)})();
 await until(()=>['ELI','TRIPP','ASHBY','CHARLIE','SEBASTIAN','JULIAN','DARIUS'].every(n=>!P[n].go&&!P[n].ride&&!P[n].car),45000);
 for(const p of PEOPLE_ON)p.ghost=0;W.shot='talk';W.shotT=0;await wait(700);
 if(won){
  await talk('sun-rivalry-won',{cue(k){if(k==='ashby-gives-it')giveBook()}});
  await wait(700);goIn(['tripp','hollis','fitz','julian','darius','charlie','sebastian'],{hollis:['ASHBY','R']})}
 else{
  await talk('sun-rivalry-lost',{cue(k){if(k==='regents-go')goOut();if(k==='seb-keys')giveBook()}});
  await wait(500);goIn(['julian','darius','charlie','sebastian'])}
 // the others go in, up the avenue; Eli and Vera by the pier
 await wait(2500);W.shot=null;W.camFrom={...W.lastCam};W.blend=0;W.camA=wrap(atan2(VB.x-e.x,VB.s-e.s));W.busy=false;e.look=null;objective('Vera \u00b7 on her Ducati by the gate');W.beat='tovera'}
// in at the gates and up the avenue to the school: each to their own car and away, the one furthest up first. Won, Ashby rides in with Hollis; lost, Ashby
// drives the DB7 with Sebastian lying in the back
async function goIn(keys,extra={}){const P=W.P,lost=!W.won;keys=keys.slice().sort((a,b)=>CARS[b].s-CARS[a].s);
 for(const k of keys)(async()=>{await wait(900*keys.indexOf(k));const c=CARS[k];
  if(k==='sebastian'&&lost){await getIn(P.SEBASTIAN,c,'B');await getIn(P.ASHBY,c,'L')}
  else{await getIn(P[DRIVER[k]],c);if(k==='tripp')await getIn(P.BROOKS,c,'R');if(extra[k])await getIn(P[extra[k][0]],c,extra[k][1])}
  // motion-cars (wave 3): one with a car still standing ahead of it in the list (Hollis waiting for Ashby) goes once that one is on its way:
  // Fitz's Aston drove out through Hollis's car standing in its line (the overlap sweep: 63 cm for 2.7 s)
  const ahead=keys.slice(0,keys.indexOf(k)).map(q=>CARS[q]).filter(q=>q.s>c.s&&q.s-c.s<30&&abs(q.x-c.x)<4);
  if(ahead.length)await until(()=>ahead.every(q=>q.show===false||q.leave&&(!q.path||q.mv&&q.mv.c&&q.mv.c.d>9)),20000);
  await wait(500);const s=c.s,x=c.x;c.v=0;carGo(c,[{pts:s<M.gate?[[s,x],[s+6,x*.6],[M.gate-3,.3],[M.gate+12,0],[M.gate+300,0]]:[[s,x],[s+7,x*.25],[s+20,0],[M.gate+300,0]],top:d=>d<16?4:14,acc:2.2,lat:2.6}]);c.path=c.mv;c.d=0;c.leave=1})()}   // motion-cars: driven away (carGo)
// back down the hill to dinner, the Regents' three: each round on the bay road outside the gates; Ashby stays
async function goOut(){const P=W.P;
 for(const [k,dt] of [['fitz',0],['hollis',2.2],['tripp',4.4]])(async()=>{await wait(dt*1000);const c=CARS[k];await getIn(P[DRIVER[k]],c);if(k==='tripp')await getIn(P.BROOKS,c,'R');
  // motion-cars: turned round as a driver turns a car in a road this wide (routes/shared/carpath.js threePoint): forward on full left lock
  // across the bay road, stop, a short shunt back on the right lock, then forward round on the left lock and away down the hill. It used to drive
  // a loop no car could steer (4 m across) with the wheels straight. In the room the old loop took, a little less of it (tools/carmotion2/tp.mjs)
  // motion-cars (wave 3): one turns round at a time: the next waits (in the car) until the one before is round and 12 m on down the hill (their
  // three-point turns, 2.2 s apart, crossed the road together and held each other up until one drove through the other)
  const prev={hollis:'fitz',tripp:'hollis'}[k];if(prev)await until(()=>{const p=CARS[prev];return p.show===false||p.leave&&(!p.path||p.mv&&p.mv.i>=p.mv.legs.length-1&&p.mv.c&&p.mv.c.d>12)},25000);
  // motion-cars (wave 3): first back straight along the kerb 4.5 m (the road behind is clear: the one before has gone), then the turn: from the
  // place itself its first swing forward on full lock ran into the tail of the car parked ahead (the overlap sweep: 37 cm and 26 cm)
  await wait(400);c.v=0;const bk=4.5,legs=CARPATH.threePoint({s:c.s-bk,x:c.x,a:c.a||0},{side:-1,R:5.6,p1:1.1,p2:.3,out:4,top:6});legs[2].pts.push([c.s-20,-1.8],[M.gate-200,-1.8]);
  legs[2].top=d=>d<14?5:14;legs.unshift({pts:[[c.s,c.x],[c.s-bk,c.x]],back:true,end:c.a||0,top:.9,brake:.8,acc:.8,from:false});carGo(c,legs,{holdBrake:.5});c.path=c.mv;c.d=0;c.leave=1})()}
function leaveStep(h){for(const c of Object.values(CARS)){if(!c.leave||!c.path)continue;const Mv=carMove(c,h);if(Mv.done||c.s<M.gate-160||c.s>M.gate+240){c.show=false;c.leave=0;c.path=null;for(const p of PEOPLE_ON)if(p.car&&p.car.c===c)p.hide=1}}}   // motion-cars: carMove
async function veraGate(){const S=STORY&&STORY.S,P=W.P,e=P.ELI,v=P.VERA;W.busy=true;W.prompt='';objective('');e.aim=v;W.shot='vera';W.shotT=0;
 // the helmet goes on and the engine starts on the cue; after Eli's last question she rides off up the avenue, and the picture stays with him
 await talk('sun-vera-gate',{cue(k){if(k==='vera-rides-in'){HELMET.to='head';HELMET.k=0;W.bike={on:1,real:1,t:0}}}});
 if(!W.bike){HELMET.to='head';HELMET.k=0;W.bike={on:1,real:1,t:0}}
 await wait(900);W.shot='watch';W.shotT=0;W.ride={path:1,M:CARPATH.manoeuvre([{pts:[[VB.s,VB.x],[VB.s+5,-3.2],[VB.s+14,-1.5],[VB.s+26,-1.4],...[1,2,3,4,5,6,7,8].map(i=>[VB.s+26+i*28,-1.4])],top:16,acc:4.5,lat:3.2}],{s:VB.s,x:VB.x,a:VB.a||0,v:0,odo:0},{wb:1.43,maxSteer:2.4,rate:6})};   // motion-cars: ridden off as a motorcycle (routes/shared/carpath.js): off the stand's angle on the bars, heading only from where it rolls, wheels rolled
 await wait(4200);if(S)S.goal()}
// the giving of the book: from Ashby's hand to Eli's
function giveBook(){BOOK.from=BOOK.who==='table'?null:BOOK.who;BOOK.who='ELI';BOOK.k=0}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,ELIDAY=null;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;
 // off the road (on foot, the talks, the cars moving about) the picture has no motion blur: the camera's easing would smear it
 if(STORY&&typeof POST==='object'&&POST.end){const end0=POST.end;POST.end=(F,S,t)=>end0(W.ph==='race'?F:Object.assign({},F,{phone:1}),S,t)}
 ELIDAY=RIDER.who.eliday||RIDER.who.eli;RIDER.who.eli=ELIDAY;
 raceStep=(r,h,a)=>{
  W.t+=h;doorsStep(h);carsBody(h);   // motion-cars: the cars' springs (people.js)
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end&&clock>=21){drive(r,h);radio(r)}step0(r,h,a);if(!r.end&&clock>=21){hedgeStep(r,h);r.v=max(0,r.v-slope(r.s)*9.81*h*clamp(r.v/4))}
   if(r.end&&!W.ended){W.ended=1;W.won=r.o[0]?r.s>r.o[0].s:!!r.won;W.gap=r.o[0]?r.s-r.o[0].s:0;r.won=W.won;if(STORY){const S=STORY.S;S.flag('rivalry.won',W.won?1:0);S.flag('rivalry.time',+(r.finishTime||r.time).toFixed(2));S.flag('rivalry.place',r.place)}}
   if(r.end&&STORY&&!W.rollOn){W.rollOn=1;arrive()}
   return}
  r.end=W.ph==='roll'||W.ph==='gates'?2.5:0;r.clock=(r.clock||0)+h;
  if(W.ph==='grid'){if(W.blend<1)W.blend=min(1,W.blend+h/2.4);peopleStep(h);gridStep(h);return}
  if(W.ph==='roll'){if(W.blend<1)W.blend=min(1,W.blend+h/2.6);peopleStep(h);const still=rollStep(h);if(still&&!W.gatesOn&&W.rt>2){W.gatesOn=1;gates()}return}
  if(W.ph==='cove'||W.ph==='gates'){if(W.blend<1)W.blend=min(1,W.blend+h/2.2);r.v=0;veraStep(h);if(!W.busy)walk(h);peopleStep(h);leaveStep(h);rollStep(h);offer()}};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if((ph==='cove'||ph==='gates')&&W.shot)v=shotCam();
  else if(ph==='cove'||ph==='gates')v=walkCam();
  else if(ph==='grid')v=gridCam();
  else if(ph==='roll')v=rollCam();
  // the kit's fly-round before the start is not shown (it would cut): the camera stays behind the car until the lights, then eases into the chase view
  else if(ph==='race'&&STORY&&clock<22.4&&W.camFrom)v=clock<21?{...W.camFrom}:arcMix({...W.camFrom},{pos:args[0],look:args[1],f:args[2]},sm(21,22.4,clock));
  // w4-boatyards: a blend never travels through the mountain. If the last picture was a long way off (the race stepped on without drawing, a skipped
  // frame run), the camera starts where it is going; the arc between two cameras 300 m apart went under the land and showed it upside down from below
  if(v&&W.blend<1&&W.camFrom&&hypot(W.camFrom.pos[0]-v.pos[0],W.camFrom.pos[1]-v.pos[1],W.camFrom.pos[2]-v.pos[2])>60)W.blend=1;
  if(v){if(W.blend<1&&W.camFrom)v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 // on the grid, before the lights: the radio (road: rivalry, grid), over the held picture
 movie=t=>{if(!STORY)return movie0(t);const q=t-RT.fly;let a=.6;for(const l of linesOf(RADIO.grid)){const n=long(l.text);if(q>a&&q<a+n)line(l.who,l.text,sm(a,a+.14,q)*(1-sm(a+n-.16,a+n,q)));a+=n+.1}};
 raceUI=(S,t)=>{if(!r.end)ui0(S,t);captions(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'&&!r.end)return paint0(t,S,view,mode,video||!!STORY&&t<RT.t0);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused)paint0(t,S,view,mode,video)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none')return;begin0(d);silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)};
 title=()=>{silence();location.href='../../PLAY.html'};
 // the sound off the road: the Porsche's engine only when it is moving (out to the grid, in at the gates); Vera's Ducati when it starts and goes
 if(STORY){const tick0=soundTick;soundTick=()=>{tick0();if(!audio||!liveGain||!pipes||!pipes[1]||paused)return;const n=audio.currentTime,set=(p,v,q=.06)=>p.setTargetAtTime(v,n,q);
  const drive=W.ph==='race'||W.ph==='grid'||W.ph==='roll'&&W.me,B=W.bike;if(!drive)set(pipes[0].level.gain,0,.2);
  if(B&&B.on){B.t+=1/60;let p,v;if(B.real){p=at(VB.s,VB.x,.6);v=VB.v||0}else{B.s+=B.v/60;B.v=min(30,B.v+6/60);p=at(B.s,B.x,.6);v=B.v;if(B.t>14)B.on=0}
   const d=hypot(...sub(p,eye)),g=max(0,1-d/140)**1.5*(B.real&&VB.parked===0?0:1);set(liveGain.gain,max(drive?1:0,.9));set(pipes[1].o.frequency,(1500+min(1,v/40)*4800+(B.t<1.2?900*sin(B.t*PI/1.2):0))/120,.05);
   set(pipes[1].level.gain,.3*g);set(pipes[1].pan.pan,clamp(dot(sub(p,eye),right)/12,-.8,.8))}
  else if(!drive)set(liveGain.gain,0,.3)}}
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function begin(id){
 const S=STORY&&STORY.S;W.t=0;parkMe();cast();hideField();const P=W.P;
 if(id==='rivalry-terms'){W.ph='cove';beat('arrive')}
 else if(id==='rivalry'){for(const n in SITS)P[n].hide=1;BOOK.who='ASHBY';startRace()}
 else if(id==='rivalry-after'){W.won=S?!!S.flag('rivalry.won'):true;for(const n in SITS)P[n].hide=1;
  // straight to the gates: the cars as they come over the line
  W.ended=1;W.rollOn=1;for(const k in OPP){const i=OPP[k];r.o[i].s=M.fin-(W.won?12:-6)-i*13;r.o[i].x=i%2?-1.5:1.5;r.o[i].v=20}Object.assign(r,{s:M.fin,x:-.5,v:22,yaw:0});
  W.lastCam={pos:at(M.gate+30,-7,2.2),look:at(M.gate-30,0,1),f:44};arrive()}}
function peopleStep(h){seatPeople();
 for(const p of PEOPLE_ON){if(p.hide||p.car)continue;
  if(p.ride){rideStep(p,h);faceStep(p,h,W.t);continue}
  if(p.onBike){mountStep(p,1,{s:VB.s,x:VB.x,a:VB.a,ah:VB.a,bike:1});p.a=VB.a+.25;faceStep(p,h,W.t);continue}
  const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)continue;
  if(p.once){p.once(h);faceStep(p,h,W.t);clips(p,h,I);continue}
  if(p===W.P.ELI&&!W.busy&&!p.go&&(W.ph==='cove'||W.ph==='gates')){npcCoast(p,h);clips(p,h,I);faceStep(p,h,W.t);continue}   // motion-player: the walker's turn, else it dies away
  if(p.sitting){p.w={sit:1};p.ph.sit=(p.ph.sit||0)+h/I.clips.sit[2];faceStep(p,h,W.t);continue}
  stepPerson(p,h,W.t)}}
// Vera's Ducati: in the Cove she rides it off up the hill while nobody is looking at it (she is the judge at the top)
function veraStep(h){const v=W.P.VERA;const R=W.ride;if(R&&R.path){const Q=CARPATH.step(R.M,h);VB.s=Q.s;VB.x=Q.x;VB.a=Q.a;VB.v=Q.v;VB.odo=Q.odo;VB.steer=Q.steer;if(Q.done||VB.s>M.gate+220){R.path=null;VB.parked=0;v.hide=1;HELMET.to=null;blocks()}}
 if(W.veraGo&&!v.go&&VB.parked){const b=at(VB.s,VB.x,.9),dv=sub(b,eye),ok=dot(unit(dv),fwd)<cos(.75)||hypot(...dv)>70;if(ok){VB.parked=0;v.hide=1;W.veraGo=0;blocks();W.bike={on:1,real:0,t:0,s:VB.s,x:VB.x,v:0}}}}
// ----- on foot: keys move Eli about the camera's view; Shift runs -----
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.P.ELI,a=action;if(!W.talking&&!p.go)p.want='stand';W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy})}
// what E does where Eli stands now
function offer(){
 const e=W.P.ELI,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy||e.hide)return;
 const say=(t,fn)=>{W.prompt=t;W.act=fn};
 if(b==='totripp'&&near(e,TABLES.long.s+2.6,-10.6,3.6))say('Tripp',()=>beat('terms'));
 else if(b==='tocar'){const [s,x]=carPt(carOf('me'),...INOUT.e911.stand);if(near(e,s,x,1.5))say('Get in',()=>beat('getin'))}
 else if(b==='tovera'&&near(e,VB.s,VB.x,3))say('Vera',()=>veraGate())}

// ----- the cameras -----
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};
// set pieces, chosen by W.shot: where the camera wants to be; it eases there
function shotCam(){
 const P=W.P,e=P.ELI,sh=W.shot;let c=null;
 if(sh==='arrive')c={pos:at(PORSCHE.s+6.5,PORSCHE.x+.9,1.7),look:at(PORSCHE.s-4,-7,1.2),f:44};
 else if(sh==='talk'){
  // whoever speaks, over the shoulder of whoever they speak to; when nobody does, the group from the street
  const A=W.speaker,B=W.listener&&W.listener.s!==undefined?W.listener:e;
  if(A&&B&&A!==B&&!A.hide){const a=headPos(A),b=headPos(B),d=sub(a,b),L=max(.1,hypot(d[0],d[1])),u=[d[0]/L,d[1]/L,0],n=[-u[1],u[0],0];
   const ref=W.ph==='gates'?at(VB.s,VB.x+6,1):at(TABLES.long.s,0,1),side=dot(n,sub(ref,b))>0?1:-1;
   // near: over the listener's shoulder; far apart (across the tables): in close on the speaker, from the listener's side
   c=L<3.2?{pos:add(b,add(add(mul(u,-1.25),mul(n,side*.7)),[0,0,.1])),look:lerp(a,b,.1),f:36}:{pos:add(a,add(add(mul(u,-2.5),mul(n,side*1.0)),[0,0,.05])),look:add(a,[0,0,-.08]),f:36}}
  else{const g=W.ph==='gates'?[TOP.meet[0]-1,TOP.meet[1]+1.5]:[TABLES.long.s+2.5,-11.8];c={pos:at(g[0]-1,g[1]+6.6,1.8),look:at(g[0]+.5,g[1]-.4,1.05),f:40}}}
 else if(sh==='judge'){const v=P.VERA;c={pos:at(v.s-3.8,v.x+2.4,1.65),look:at(v.s+.2,v.x-.1,1.4),f:38}}
 else if(sh==='julian'){const j=P.JULIAN;c={pos:at(j.s+2.6,j.x+2.4,1.5),look:at(j.s-.2,j.x,1.1),f:38}}
 else if(sh==='gates'){
  // from the right of the avenue, a little up from the gates: the piers, Vera on her Ducati, our cars on the left, the Regents' outside on the road
  c={pos:at(M.gate+28,3.6,2.5),look:at(M.gate+5,-3.8,.9),f:46}}
 else if(sh==='watch'){c={pos:at(e.s-2.6,e.x+1.1,1.75),look:at(VB.s,VB.x,1.0),f:40}}
 else if(sh==='vera'){const v=P.VERA,m=[(e.s+VB.s)/2,(e.x+VB.x)/2];c={pos:at(m[0]+3.4,m[1]+3.0,1.55),look:at(m[0]-.4,m[1]-.3,1.2),f:38}}
 if(!c)return null;
 const L=W.shotCam||(W.shotCam={...c}),k=W.shot!==W.shotWas?.035:.06;W.shotWas=W.shot;L.pos=lerp(L.pos,c.pos,k);L.look=lerp(L.look,c.look,k);L.f=mix(L.f,c.f,k);return {pos:L.pos.slice(),look:L.look.slice(),f:L.f}}
function open(s,x){return free(s,x,{ghost:1,s:1e9,x:1e9})}
function walkCam(){
 const e=W.P.ELI,run=W.run&&e.v>2;if(e.v>.3)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 const A=W.camA,d=[cos(A),sin(A)];let D=run?4.6:3.9;for(;D>1.2;D-=.1){if(open(e.s-d[0]*D,e.x-d[1]*D))break}D=camEase(e,d,D,open,{min:1.2,v:e.v});   // motion-eli: eased in, not snapped (walker.js camEase)
 return {pos:at(e.s-d[0]*D,e.x-d[1]*D,1.85),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,1.15),f:44}}
// in at the gates: behind the Porsche, as the chase camera was, as it slows and turns in
function rollCam(){const c={pos:at(r.s-7.2,r.x*.85,2.2+.4*sm(20,4,r.v)),look:at(r.s+9,r.x*.5,1.0),f:46},L=W.rc||(W.rc={...c});L.pos=lerp(L.pos,c.pos,.12);L.look=lerp(L.look,c.look,.12);L.f=c.f;return {pos:L.pos.slice(),look:L.look.slice(),f:L.f}}
// out to the line: from the pavement on the harbour side, then down behind the Porsche, where the kit's chase camera starts
function gridCam(){const q=W.me&&W.me.go!==undefined?sm(0,1,(W.gt-W.me.go)/5):1,a={pos:at(-24,8.8,2.4),look:at(2,-1,1.0),f:42},b={pos:at(r.s-7.5,r.x-.4,2.2),look:at(r.s+8,r.x-.6,1.0),f:46};return arcMix(a,b,q)}

// ----- over the picture off the road: what E does, the bars while somebody speaks -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',(W.ph==='cove'||W.ph==='gates')&&!W.talking&&!W.busy);
 const bars=W.talking||W.busy||W.ph==='grid'||W.ph==='roll'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if((W.ph==='cove'||W.ph==='gates')&&!W.talking&&!W.busy&&!W.hinted){W.hintT=(W.hintT||0)+1/60;ctx.save();ctx.globalAlpha=sm(0,1,W.hintT)*(1-sm(5.5,7,W.hintT));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore();if(W.hintT>7)W.hinted=1}
 if(W.ph==='race'||W.ph==='roll')captions(r)}
