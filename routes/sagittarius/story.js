// ---------- SAGITTARIUS: the table with the cake, Alexander's car, the race up the coast at sunset, and the school's forecourt. One page, one picture: no cut and no black ----------
// The words are in ../../writing/saturday (sat-biancas, sat-arrow, and road: sagittarius for the radio and the forecourt).
// Steps of Saturday (../../systems/saturday.js): cake (on foot at the vineyard's table), sagittarius (the race), sagittarius-after (the forecourt, then the school page for Black Tie, ../../opening/blacktie.js).
// Opened alone, without #m=, or with ?test, there is no story: the page is the race, with the kit's own card at the end.
// decisions (25 Dec): the user said yes to the two Cabernet rows by the barn (grapeRows). This page has no Play13, so the flag is set here for
// systems/minigames/away-taurus.js (packed after this file): the rows and the two crates stand at the cake as they did at lunch.
(window.Sign13Data=window.Sign13Data||{}).playFlags=Object.assign({grapeRows:true},Sign13Data.playFlags||{});
const PACE=900;                                           // how much a bend slows Alexander, see corner in ROUTE
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.sagittarius)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[]};
const REPEAT=(window.Sign13Data&&Sign13Data.repeat)||{};
const TINT={CORALIE:'#5fb7b0',GRANT:'#e8c37a',ELI:'#ffb3a3',ALEXANDER:'#9fd0ff'};
const long=t=>max(1.5,.75+t.length*.052);
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
// a list of lines said one after another from the race clock on; a cue line (no words) is a pause
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text){t+=(l.pause||1400)/1000;continue}S.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S.until=t+.5}
const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};

// ----- sounds of the place: wind in the vines, the sea below the highway -----
let WIND=null;
function vineWind(level){if(!audio)return;try{if(!WIND){const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),w=b.getChannelData(0);let z=0;for(let i=0;i<w.length;i++){z+=(Math.random()*2-1-z)*.03;w[i]=z*2.2}
 n.buffer=b;n.loop=true;const g=audio.createGain(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.4;g.gain.value=0;n.connect(f);f.connect(g);g.connect(masters);n.start();WIND=g}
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
// what is happening: walk (at the vineyard), torace, race, after (the forecourt)
const W={ph:STORY?'none':'race',t:0,eli:null,coralie:null,grant:null,alex:null,sinclair:null,boots:null,talking:false,busy:false,said:{},prompt:'',label:null,camA:-PI/2,cam:null,camT:0,fromCam:null,blend:1,
 goal:'',beat:'',seq:0};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): every scripted beat at the table (W.busy: the cake, the goodbyes, the
// arrow, into the cars), the drive to the line, the finish up to the gates, Alexander's lines and his GT going, and the Porsche driven into its bay
// at Redwood (the hand-over). Walking about is the player's. undefined: the kit decides (the fly-by, the race)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return r.end>0||undefined;
 if(p==='walk')return !!W.busy;
 return p==='torace'||p==='after'||p==='drive'};
const byName=n=>({ELI:W.eli,CORALIE:W.coralie,GRANT:W.grant,ALEXANDER:W.alex})[n];
const NONE={I:{neck:[0,0,0]}};let ELIDAY=null;
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
function objective(t){W.goal=t;if(STORY)STORY.S.mission.objective(t||null)}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
// a conversation: everybody in it looks at whoever speaks
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;W.talkId=typeof id==='string'?id:'';
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p&&people.includes(p)){p.talk=1;for(const q of people)if(q!==p&&!q.fixLook)q.look=p;if(!p.fixLook)p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}
function talkLines(lines,opts){return talk(lines.filter(l=>l.text||l.cue).map(l=>l.text?{who:l.who,text:l.text}:{cue:l.cue,note:l.note,pause:l.pause||1400}),opts)}
// a path of [s, x] points, sampled every 10 cm: s, x and heading at each, and its length
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0,j=L.length-1;while(j-i>1){const m=(i+j)>>1;if(L[m]<d)i=m;else j=m}const q=clamp((d-L[i])/max(1e-6,L[j]-L[i])),A=out[i],B=out[j];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}

// ----- at the vineyard: the table after the race, cake; the cars by the oaks where they stopped after it -----
// Alexander's car, a Ford GT: the kit's berlinetta in silver (there is no Ford GT among the cars yet)
const GTSILVER=paintFinish([.86,.86,.84],{flake:.25,rims:'silver'});   // cars-models: the story's white Ford GT; the blue stripes are in the model (name kept for the pages that use it)
CARS.gt={mesh:'fordgt',paint:GTSILVER,s:0,x:0,a:0,show:0,lot:1};
// the cake (Bianca's is the party; the cake is Grant's): a round two-layer cake on a stand, a slice gone, plates and forks round it
PIECES.cake={on:0,M:I};
function cakeBuild(){K.group({hide:()=>true,piece:'cake',far:1e9},()=>{const {post,q,tri}=K,F=K.frameAt([0,0,0],0),CR=[1.25,1.18,1.02],SP=[.55,.30,.20];
 post(F(0,0,0),F(0,0,.10),.06,[.86,.86,.84],8,.05,16);post(F(0,0,.10),F(0,0,.115),.17,[.86,.86,.84],16,.17,16);
 const ring=(r,z0,z1,c,cut)=>{const n=24;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;if(cut&&a<.8)continue;q(F(cos(a)*r,sin(a)*r,z1),F(cos(b)*r,sin(b)*r,z1),F(cos(b)*r,sin(b)*r,z0),F(cos(a)*r,sin(a)*r,z0),c,5);tri(F(0,0,z1),F(cos(b)*r,sin(b)*r,z1),F(cos(a)*r,sin(a)*r,z1),[0,0],[0,0],[0,0],c,5,[0,0,1])}
  if(cut){for(const a of [0,.8])q(F(0,0,z1),F(cos(a)*r,sin(a)*r,z1),F(cos(a)*r,sin(a)*r,z0),F(0,0,z0),SP,5)}};
 ring(.13,.115,.175,CR,1);ring(.13,.175,.18,[1.3,1.0,.95],1);ring(.1,.18,.225,CR,1);
 for(let i=0;i<8;i++){const a=.9+i/8*(TAU-1.1);post(F(cos(a)*.115,sin(a)*.115,.18),F(cos(a)*.115,sin(a)*.115,.205),.012,[1.4,.2,.25],5,.008,5)}
 // plates: before Eli, Coralie, Grant, and the place beside them
 for(const [u,v] of [[.52,1.8],[-.52,1.8],[0,4.5],[-.52,3.25]]){post(F(u,v,.0),F(u,v,.012),.11,[1.05,1.05,1.02],12,.12,16);post(F(u+.03,v,.013),F(u+.03,v+.05,.025),.025,[.5,.3,.2],5,.02,5);post(F(u-.09,v-.06,.014),F(u-.09,v+.1,.014),.006,[.8,.8,.82],4,.006,16)}})}
const GTBAY=[33.0,-9.6,PI],GTDOOR=[33.2,-8.0];
function cast(){
 if(W.eli)return;
 W.eli=person('v_eli',YD.seat.eli[0],YD.seat.eli[1],-PI/2,{player:1});
 W.coralie=person('v_coralie',YD.seat.coralie[0],YD.seat.coralie[1],PI/2,{speed:1.45});
 W.grant=person('v_grant',YD.seat.grant[0],YD.seat.grant[1],PI,{});
 W.alex=person('v_alexander',24.6,-32.4,-PI/2,{speed:1.3});
 seatAt(W.eli,'eli');seatAt(W.coralie,'coralie');seatAt(W.grant,'grant');blocks()}
function lot(){
 Object.assign(CARS.turbo,{show:1,s:YD.bay.turbo[0],x:YD.bay.turbo[1],a:-PI/2,who:null,lot:1,road:0});
 Object.assign(CARS.grant,{show:1,s:47.5,x:-8.4,a:PI,who:null,lot:1,road:0});
 Object.assign(CARS.gt,{show:1,s:GTBAY[0],x:GTBAY[1],a:GTBAY[2],who:null,lot:1,road:0});
 // Miss Sinclair has gone with her box in the half hour since the case (she is not here at five): her Jaguar is gone from the barn door
 CARS.jag.show=0;CARS.red.show=0;parkMe([40.5,-11.6],PI);blocks()}
// the player's car (the kit's) standing still: nobody at the wheel
function parkMe(bay,a=-PI/2){Object.assign(r,{s:bay[0],x:bay[1],yaw:a,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0});RIDER.who.eli=NONE}
function hideRivals(){for(const o of r.o){o.s=-1e4;o.v=0;o.x=0}}
// the walk: keys move Eli about the camera's view; Shift runs
function walk(h){
 const p=W.eli,a=action;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||p.sitting||p.once||!n){p.v=ease(p.v,0,10,h);if(!W.talking)p.want='stand';return 0}
 const dir=W.camA+atan2(sd,f),run=!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 // never boxed in: from a spot he may not be in, any step is allowed
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;W.run=run;return m}
const near=(p,s,x,r)=>hypot(p.s-s,p.x-x)<r;
// what E does where Eli stands now
function offer(){
 const e=W.eli,b=W.beat;W.prompt='';W.act=null;if(W.talking||W.busy||e.once)return;
 const say=(txt,fn)=>{W.prompt=txt;W.act=fn};
 if(b==='tocar'&&(near(e,W.alex.s,W.alex.x,3.6)||near(e,GTBAY[0],GTBAY[1],4.6)))say('Alexander',()=>beat('arrow'))}   // (no Coralie/Grant prompts at 'tocar': no goodbye lines are written, they only turned him, forever)
async function beat(id){
 const S=STORY&&STORY.S,e=W.eli,c=W.coralie,g=W.grant,al=W.alex;W.beat=id;
 if(id==='table'){W.busy=true;g.look=al;e.look=al;c.look=al;await wait(1200);
  await talk('sat-biancas',{with:['ELI','CORALIE','GRANT','ALEXANDER'],cue(k,skip){
   // forks stop: everyone looks at Coralie
   if(k==='table-quiet'){for(const p of [e,g,al]){p.fixLook=1;p.look=c}e.eat=g.eat=0;setTimeout(()=>{for(const p of [e,g,al])p.fixLook=0},skip?0:1800)}}});
  // Alexander goes to his car, swinging his key; Eli gets up and takes the case
  al.look=null;walkTo(al,[[27.5,-27.6],[30.4,-18.5],[31.2,-11.2],GTDOOR],{s:GTBAY[0]+3,x:GTBAY[1]});
  await wait(500);await new Promise(res=>standUp(e,res));CASE.on=0;e.hold=1;
  W.busy=false;W.camA=PI*.18;W.camFrom={...W.lastCam};W.blend=0;objective("Alexander's car");beat('tocar')}
 if(id==='bye-coralie'){W.busy=true;e.a=atan2(c.x-e.x,c.s-e.s);await wait(900);W.busy=false;W.beat='tocar'}
 if(id==='bye-grant'){W.busy=true;e.a=atan2(g.x-e.x,g.s-e.s);await wait(900);W.busy=false;W.beat='tocar'}
 if(id==='arrow'){W.busy=true;e.a=atan2(al.x-e.x,al.s-e.s);al.aim=e;
  await talk('sat-arrow',{with:['ELI','ALEXANDER']});W.busy=false;beat('race')}
 if(id==='race'){W.busy=true;objective('');toRace()}}
// the case Eli took from the table at four thirty: on the table beside him, then in his hand
function placeCase(){Object.assign(CASE,{on:1,s:20.35,x:-29.62,a:PI/2});CASE.p=[CASE.x,CASE.s,YZ+YD.table.top];CASE.a=-PI/2}
const GLASS={on:0},BOTTLE={on:0,turn:0};

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();lot();placeCase();PIECES.cake.on=1;
 if(id==='cake'){W.ph='walk';W.camA=-PI/2;objective('');setTimeout(()=>beat('table'),400)}
 if(id==='sagittarius'){W.ph='walk';W.camA=-PI/2;CASE.on=0;W.eli.hold=1;setTimeout(()=>beat('race'),300)}
 if(id==='sagittarius-after'){hideRivals();W.won=S?S.flag('sagittarius.won'):1;arrive(true)}}
// from the yard to the line: the camera goes up over the vines, looking north to the sea; the two cars are taken to the line meanwhile, and it comes down behind them
function toRace(){W.ph='torace';W.prompt='';W.act=null;W.camFrom={...W.lastCam};W.blend=0;W.tr=0;
 if(W.eli.sitting)standUp(W.eli);
 if(STORY){const S=STORY.S;if(S.mission.step().id==='cake')S.goal();W.label={t0:W.t+2.8,text:'',sub:S.time.label()}}}
function startRace(){
 W.ph='race';FEAT.recover=true;FEAT.splits=true;CARS.gt.show=0;CARS.red.show=0;RIDER.who.eli=ELIDAY;RT.music=1;
 W.eli.hide=1;W.alex.hide=1;W.eli.once=W.alex.once=null;W.eli.hold=0;
 W.camFrom={...W.lastCam};begin0(false);r.clock=0;FEAT.recover=true}

// ----- the race -----
// Alexander: fast and easy, the way he talks; he waits a little when he is far ahead (he wants company), and does not like being passed
// how fast the Ford GT can take each stretch: the same reckoning as a good clean line in the 911 (the grip the kit's cars have, braking before the bends,
// uphill and down), a shade more careful (GTM). The kit's own opponent never slows below about 25 m/s whatever the bend, which up the hairpins to the
// school would be twice what the road allows; this holds him to it
const GTM=1.24;let GTV=null;
const gtLimit=s=>{if(!GTV){GTV=[];for(let q=roadStart;q<roadEnd-4;q+=2){const c=abs((heading(q+8)-heading(q-3))/11);let v=10;while(v<60&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*GTM)v+=.25;GTV.push(v)}
 for(let i=GTV.length-2;i>=0;i--)GTV[i]=min(GTV[i],sqrt(GTV[i+1]**2+2*2*(13/GTM+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)))}return GTV[clamp(floor((s-roadStart)/2),0,GTV.length-1)]};
function drive(r,h){
 const [G]=r.o;if(!G)return;const d=G.d,gap=G.s-r.s;
 let p=1.0;if(gap<-6)p=mix(1.0,1.035,sm(6,70,-gap));if(gap>45)p=mix(p,.955,sm(45,160,gap));
 p*=1-.01*sm(SG.fork-100,SG.fork,G.s);   // up the hill he knows the car is wide for the hairpins and goes a little easier
 const tight=.04*sm(.02,.05,abs(heading(G.s+16)-heading(G.s-2))/18),bend=min(26,abs(heading(G.s+16)-heading(G.s-2))/18*PACE);
 const rub=clamp((r.s-G.s)*.195,0,5);   // the kit's own catching up when Eli leads (to +5 m/s): half of it is taken back
 d.pace=min(p-tight-.5*rub/51,(gtLimit(G.s+3)+bend-.5-rub)/51);
 d.lane=ease(d.lane,G.s<SG.hwy?.4:1.3,1,h);d.amp=.25;d.near=gap>0?5.4:9}
const AT=(RADIO.at||[]).map(a=>[a.share*finish,a.lines]);
function radio(r){
 const G=r.o[0];if(!G)return;const gap=G.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||AT.map(()=>0);r.ev=r.ev||{};
 const ev=r.was===undefined?'':ahead!==r.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';r.was=ahead;
 if(ev==='pass'||ev==='back')r.pend=ev;else if(ev&&!r.pend)r.pend=ev;
 if((r.until||0)>r.clock)return;
 for(let i=0;i<AT.length;i++){const [s,l]=AT[i];if(r.rows[i]||r.s<s)continue;r.rows[i]=1;speak(r,l);return}
 const pe=r.pend;r.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!r.ev[pe]&&RADIO[pe]&&r.s<finish-150){r.ev[pe]=1;if(pe==='pass')r.ev.back=0;speak(r,RADIO[pe])}}

// ----- the forecourt: both cars stand where they rolled to; out of them, the last words, Alexander back in and away down the avenue -----
function sideOf(s,x,h,u,v=0){const F=K.frameAt(at(s,x),heading(s)+h);return F(u,v,0)}
function arrive(direct){
 const S=STORY&&STORY.S;W.ph='after';W.af=0;W.camFrom={...(W.lastCam||{pos:at(SG.stop-30,-6,3),look:at(SG.stop,3,1.5),f:42})};W.blend=0;
 if(S&&!direct&&S.mission.step().id==='sagittarius')S.goal();
 const G=r.o[0];let me=[r.s,r.x],him=[G?G.s:SG.stop+9,G?G.x:3.3];
 if(direct||!G||G.s<SG.gates){me=[SG.stop,3.3];him=[SG.stop+9.5,3.3]}
 Object.assign(r,{s:me[0],x:me[1],yaw:0,v:0,vel:0,turn:0,skid:0,brake:0,rpm:900});hideRivals();
 Object.assign(CARS.gt,{show:1,s:him[0],x:him[1],a:0,road:1,lot:0,who:null,roll:0,brake:0});
 RIDER.who.eli=NONE;
 // out of the cars: Eli by his door, Alexander by his (the driver's door is on the left)
 const z0=height(SG.stop)-YZ,e=W.eli,al=W.alex;for(const p of [e,al]){if(p.sitting){delete SEATED[p.seat];p.sitting=0}p.once=null;p.go=null;p.hold=0}
 const pe=sideOf(me[0],me[1],0,-1.45,-.2),pa=sideOf(him[0],him[1],0,-1.45,.3),h0=heading(me[0]);
 Object.assign(e,{s:pe[1],x:pe[0],z0,a:h0-PI*.4,hide:0,aim:null,look:null,ghost:1,v:0});Object.assign(al,{s:pa[1],x:pa[0],z0,a:h0-PI*.75,hide:0,aim:e,look:e,ghost:1,v:0});
 for(const p of [W.coralie,W.grant])p.hide=1;PIECES.cake.on=0;CASE.on=0;W.won=S?S.flag('sagittarius.won'):!!r.won;W.lines=0}
async function afterTalk(){
 const e=W.eli,al=W.alex;await wait(400);W.busy=true;al.aim=e;e.aim=al;
 await talkLines(W.won?RADIO.won:RADIO.lost,{with:['ELI','ALEXANDER']});
 // he gets back in, turns in the forecourt and goes back down the avenue the way they came; Eli watches him go
 W.busy=false;al.aim=null;walkTo(al,[sideOf(CARS.gt.s,CARS.gt.x,0,-1.3,.2).slice(0,2).reverse()],null);
 for(let i=0;i<30&&al.go;i++)await wait(100);al.hide=1;CARS.gt.who='alexander';e.aim=null;e.look={pos:at(CARS.gt.s,CARS.gt.x,1.2)};
 await wait(900);
 const g=CARS.gt,s0=g.s,x0=g.x;W.leave={d:0,v:0,P:trail([[s0,x0],[s0+7,x0-1.6],[s0+10,x0-6],[s0+6,-9.5],[s0-3,-7.5],[s0-14,-2.2],[s0-40,-1.9],[SG.gates+30,-1.9],[SG.gates-60,-1.9],[SG.gates-260,-1.9]])};
 W.leaveT=0}
function leaveStep(h){
 const L=W.leave;if(!L)return;W.leaveT+=h;const g=CARS.gt,vmax=L.d<26?5:L.d<60?11:22;
 L.v=min(vmax,L.v+h*(L.d<26?2.6:4.2));L.v=max(0,min(L.v,L.v-6*h+6*h));L.d=min(L.P.len,L.d+L.v*h);const [s,x,a]=L.P.at(L.d);
 g.roll=(g.roll||0)+hypot(s-g.s,x-g.x);g.s=s;g.x=x;g.a=a;g.v=L.v;g.brake=0;g.steer=0;
 if(!W.board)W.eli.look={pos:at(g.s,g.x,1.0)};
 if(L.d>L.P.len-2)g.show=0;
 // while the camera watches him go down the avenue, Eli is at his own door and in (out of the picture: there is no clip for getting in)
 boardCar(L.d>30);
 if((L.d>200||W.leaveT>16)&&!W.over){W.over=1;boardCar(true,true);toBay()}}   // the clock is not moved on here: the tower is in the picture (the next step, 6:30 PM, moves it)

// ----- then Eli drives round to the student car park, to the Porsche's bay, where the school page has it at 6:30 (Black Tie) -----
// docs/CAMPUS.md "The two ways out", the drive backwards: from the forecourt south through faculty parking on x 52.8, west along the outside of the car park
// wall (y -64.9), right in at the Lodge Gate (0, -57) and up the car park; past the bay, a stop, and back into it on a curve: (-11, -48.6), nose east, rear
// to the west wall (BAY in school.js). Eli gets out at the driver's door, steps clear and looks up the car park to the gatehouse arch, and the step hands
// over to bt-card on the school page, which starts with him there (the same eye: FINAL). Campus numbers throughout (CF, CAMPUSH in school.js).
// The kit's own car (r) is moved off the world while CARS.red, the same 911 with Eli at the wheel, drives.
const inPicture=(p,m=1)=>{const e=sub(p,eye),z=dot(e,fwd);if(z<.2)return false;return abs(dot(e,right))<z*16/9/focus+m&&abs(dot(e,topV))<z/focus+m};
function boardCar(go,now){
 const e=W.eli;if(W.board===2||!go)return;const out=()=>!inPicture(posOf(e))&&!inPicture(headPos(e));
 if(!W.board&&(out()||now)){W.board=1;e.aim=null;e.look=null;walkTo(e,[sideOf(r.s,r.x,r.yaw,-1.08,.12).slice(0,2).reverse()],null)}
 if(W.board===1&&(!e.go&&out()||now)){W.board=2;e.go=null;e.hide=1;e.v=0;
  // the swap: CARS.red stands where the kit's car stands, the same matrix (the forecourt is level); the kit's car goes off the world
  const q=at(r.s,r.x),H=heading(r.s)+r.yaw;Object.assign(CARS.red,{mesh:'red',paint:null,world:q.slice(),h:H,show:1,who:RIDER.who.eliday?'eliday':null,roll:0,brake:1,steer:0,lot:undefined});
  W.dr={q0:q,h0:H,p0:toCampus(q[0],q[1]),hc0:CAMPUSOF(H)};r.x=1e4}}
// a line of campus points as a path: X, Y and the way along it (the yard's heading) at d metres; heading from either side of d, so it turns smoothly
function cpath(pts){const T=trail(pts.map(p=>[p[1],p[0]])),P=d=>{const q=T.at(clamp(d,0,T.len));return [q[1],q[0]]};
 return {len:T.len,at(d){const [X,Y]=P(d),a=P(d-.6),b=P(d+.6);return [X,Y,atan2(b[0]-a[0],b[1]-a[1])]}}}
// how fast at each half metre: walking pace in the forecourt and the car park, up to 8.5 m/s on the drive, slower in the bends (2.2 m/s² across), starting
// from rest and stopping at the end (2.4 m/s² down)
function speeds(P,top){const n=Math.ceil(P.len/.5)+1,st=P.len/(n-1),v=[];for(let i=0;i<n;i++){const d=i*st,[X,Y]=P.at(d),a=P.at(d-1.5)[2],b=P.at(d+1.5)[2],k=abs(wrap(b-a))/3;v.push(min(top(X,Y,d),sqrt(2.2/max(k,1e-4))))}
 v[n-1]=0;for(let i=n-2;i>=0;i--)v[i]=min(v[i],sqrt(v[i+1]**2+2*2.4*st));return d=>{const f=clamp(d/st,0,n-1),i=floor(f),j=min(n-1,i+1);return mix(v[i],v[j],f-i)}}
// the eye the school page opens bt-card with: behind Eli by the Porsche, looking up the car park to the arch
const SA5WARM=1;   // continuity: how far the car park's light goes towards the Opening's yard (day.js dayWarm)
const FINAL={eli:[-9.4,-46.2],hc:.35,eye:[-10.2,-49.3,1.9],pitch:-.08,f:56};
const WATCH={eye:[-7.6,-54.4,1.7],look:[-8.9,-46.6,.75],f:50};
function toBay(){
 const D=W.dr;if(!D)return;const [X0,Y0]=D.p0,dir=[sin(D.hc0),cos(D.hc0)];
 // round to the left out of the forecourt and down to faculty parking, then the drive
 D.fw=cpath([[X0,Y0],[X0+dir[0]*2,Y0+dir[1]*2],[X0+dir[0]*4.6-.9,Y0+dir[1]*4.6-1.3],[54.3,Y0-4.6],[53.1,min(Y0-9,-14)],[52.8,-24],[52.8,-44],[52.8,-57],[51.9,-62.4],[48.6,-64.9],[40,-64.9],
  [20,-64.9],[8.4,-64.9],[3.6,-64.0],[.9,-61.4],[0,-57.6],[-.4,-54],[-2.2,-50.2],[-3.5,-46.5],[-3.6,-43],[-3.6,-40.6]]);
 D.vf=speeds(D.fw,(X,Y,d)=>Y>-16?3.6:X<16&&Y>-58.5?2.6:X<9?4.2:8.5);
 // back into the bay: straight back a little, then round to the left on a 5.5 m curve, then straight back to the wheel stops
 const B=[],R=5.5,C=[-9.1,-43.1];for(let y=-40.6;y>-43.1;y-=.25)B.push([-3.6,y]);for(let i=0;i<=24;i++){const a=-i/24*PI/2;B.push([C[0]+R*cos(a),C[1]+R*sin(a)])}B.push([-10,-48.6],[BAY.x,BAY.y]);
 D.bk=cpath(B);D.vb=speeds(D.bk,()=>1.3);
 Object.assign(D,{st:'start',t:0,d:0,v:0,roll:0,engine:0,zc:CAMPUS.z+.005});
 W.ph='drive';W.camFrom={...W.lastCam};W.blend=0;D.cam=null}
// the car's pose from a path at d; back: going backwards (the car faces against the way)
function carAt(P,d,back){const [X,Y,hc]=P.at(d),D=W.dr,z=mix(D.q0[2],D.zc,sm(0,10,D.dist||0)),c=CARS.red;c.world=CF(X,Y,0);c.world[2]=z;c.h=CAMPUSH(back?hc+PI:hc);return [X,Y,back?hc+PI:hc]}
function driveStep(h){
 const D=W.dr,c=CARS.red,e=W.eli;if(!D)return;D.t+=h;const st=D.st;let v0=D.v;
 const move=(P,vf,back,next)=>{const want=vf(D.d);D.v=D.v<want?min(want,D.v+h*(back?.9:2.2)):want;if(D.d>P.len-.04&&D.v<.3){D.d=P.len;D.v=0;next()}else D.d=min(P.len,D.d+max(D.v,.08)*h);
  const a=P.at(D.d-.5)[2],b=P.at(D.d+.5)[2];c.steer=clamp((back?-1:1)*atan(2.35*wrap(b-a))/.23,-1.8,1.8);D.dist=(D.dist||0)+D.v*h;c.roll=(c.roll||0)+(back?-1:1)*D.v*h;carAt(P,D.d,back);c.brake=D.v<want-.05||D.v<.05?1:0};
 if(st==='start'){c.brake=1;if(D.t>.5)D.engine=1;if(D.t>2.2){D.st='go';D.d=0}}
 else if(st==='go')move(D.fw,D.vf,false,()=>{D.st='pause';D.t=0;D.cam={from:{...W.lastCam},t0:W.t,to:'watch'}});
 else if(st==='pause'){c.brake=1;c.steer=ease(c.steer,0,3,h);if(D.t>1.1){D.st='back';D.d=0}}
 else if(st==='back')move(D.bk,D.vb,true,()=>{D.st='parked';D.t=0});
 else if(st==='parked'){c.brake=D.t<.9?1:0;c.steer=ease(c.steer,0,2,h);if(D.t>.7)D.engine=0;
  // out at the driver's door (the car's left, north side), rising from the seat behind the roof, then a step clear and a look up the car park
  if(D.t>1.4&&!D.out){D.out=1;c.who=null;const p=CF(...BAY.door,0);Object.assign(e,{x:p[0],s:p[1],z0:CAMPUS.z+.005-YZ,a:CAMPUSH(.15),hide:0,lift:-.95,v:0,aim:null,look:null,go:null,once:null,talk:0});D.ot=W.t}}
 if(D.out){e.lift=-.95*(1-sm(0,1.15,W.t-D.ot));
  if(W.t-D.ot>1.0&&D.out===1){D.out=2;const [ex,ey]=FINAL.eli,[dx,dy]=BAY.door,L=hypot(ex-dx,ey-dy),p=CF(ex+(ex-dx)/L*.1,ey+(ey-dy)/L*.1,0);walkTo(e,[[p[1],p[0]]],CAMPUSH(FINAL.hc));e.speed=1.1;D.cam={from:{...W.lastCam},t0:W.t,to:'final'}}
  if(D.out===2&&!e.go&&abs(wrap(e.a-CAMPUSH(FINAL.hc)))<.05&&W.t-D.cam.t0>3.6&&!W.handed){W.handed=1;e.aim=null;e.a=CAMPUSH(FINAL.hc);if(STORY)STORY.S.goal()}}
 // the engine's note for the sound (sound.js reads r.rpm)
 r.rpm=900+min(2400,D.v*300);if(D.v<.05)r.rpm=900;
 // the camera on the drive: on the way itself, 7 m behind the car and 2.3 m up, looking just ahead of it; eased, so it never jumps
 const P=st==='go'||st==='start'?D.fw:null;if(P){const k=1-exp(-h*4.5),dd=D.d-7,[X0,Y0]=D.p0,dir=[sin(D.hc0),cos(D.hc0)],
  at_=dd<0?[X0+dir[0]*dd,Y0+dir[1]*dd]:P.at(dd),zc=c.world[2],pos=CF(at_[0],at_[1],0),ch=c.h,look=[c.world[0]+sin(ch)*3,c.world[1]+cos(ch)*3,zc+.75];pos[2]=zc+2.3;
  if(!D.rail){D.rail={pos,look}}else{D.rail.pos=lerp(D.rail.pos,pos,k);D.rail.look=lerp(D.rail.look,look,k)}}}
function driveCam(){
 const D=W.dr;if(!D)return W.lastCam;let v=D.rail?{pos:D.rail.pos,look:D.rail.look,f:50}:W.lastCam;
 // turning from the avenue back to the car: about half a turn, so the way round is chosen once, past the car
 if(W.blend<1&&W.camFrom){if(D.turn===undefined){const a=W.camFrom,ang=u=>atan2(u[1],u[0]),A=ang(sub(a.look,a.pos));D.turn=abs(wrap(ang(sub(v.look,v.pos))-A))>2.2?(wrap(ang(sub(CARS.red.world,a.pos))-A)>=0?1:-1):0}if(D.turn)v={...v,turn:D.turn}}
 if(D.cam){const q=sm(0,1,(W.t-D.cam.t0)/(D.cam.to==='watch'?2.8:3.4));v=arcMix(D.cam.from,D.cam.to==='watch'?{pos:CF(...WATCH.eye),look:CF(...WATCH.look),f:WATCH.f}:finalCam(),q)}
 return v}
// Theo's motorcycle (THEOBIKE in school.js): the kit's own superbike, its frame, body, forks and wheels only (no rider, no maker's lettering), leaning on its
// side stand; drawn as a parked car with parts (so it has a shadow, and no rider is put on it)
let BIKEM=null;
function theoBike(){
 if(BIKEM===null){const ids=[20,21,22,23,24,25,26,27];BIKEM=pts[27]&&pts[27].s?{parts:ids.map(i=>({p:i===20?-1:ids.indexOf(pts[i].p),m:i===20?I:i===21?ry(THEOBIKE.lean):pts[i].rest,s:pts[i].s,g:pts[i].g})),wheelR:.304,head:[],tail:[],len:0}:false}
 if(!BIKEM)return null;const q=CF(THEOBIKE.x,THEOBIKE.y,.005),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>220||z<-3)return null;
 return {m:BIKEM,k:'car',s:0,M:mm(tr(q),rz(-CAMPUSH(THEOBIKE.h))),d:max(z,1),vis:1,paint:THEOBIKE.paint,brake:0,steer:0,lean:0}}
function finalCam(){const F=FINAL,pos=CF(...F.eye),a=CAMPUSH(F.hc);return {pos,look:add(pos,[20*sin(a)*cos(F.pitch),20*cos(a)*cos(F.pitch),20*sin(F.pitch)]),f:F.f}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0;
function hooks(){
 const parked0=parkedInView;parkedInView=()=>{const o=parked0(),b=theoBike();if(b)o.push(b);return o};
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;
 RT.opponents[0].home=RT.opponents[0].lane;
 ELIDAY=RIDER.who.eliday||RIDER.who.eli;if(RIDER.who.eliday)RIDER.who.eli=ELIDAY;
 raceStep=(r,h,a)=>{
  W.t+=h;const S=STORY&&STORY.S;towerHands();
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   r.clock=(r.clock||0)+h;if(!r.end){drive(r,h);if(r.clock>.3)radio(r)}step0(r,h,a);
   if(r.clock>.2){if(dirtAt(r.s))dustFrom('me',at(r.s,r.x),heading(r.s)+r.yaw,r.v,envT);const G=r.o[0];if(G&&dirtAt(G.s))dustFrom('him',at(G.s,G.x),heading(G.s)+G.y,G.v,envT)}
   if(r.end&&STORY){if(r.end>2.5)r.end=2.5;
    if(!W.ended){W.ended=1;W.endT=W.t;W.gapEnd=r.o[0].s-r.s;S.flag('sagittarius.won',r.won?1:0);S.flag('sagittarius.time',+r.finishTime.toFixed(2));W.won=r.won;W.camFrom={...W.lastCam}}
    if(r.still>.5&&(r.o[0].still>.3||W.t-W.endT>50)&&!W.homeT){W.homeT=1;arrive(false)}}
   return}
  if(W.ph==='after'){r.end=2.5;r.v=0;W.af+=h;if(W.blend<1)W.blend=min(1,W.blend+h/2.6);r.clock=(r.clock||0)+h;peopleStep(h);leaveStep(h);if(W.af>1.4&&!W.lines){W.lines=1;afterTalk()}return}
  if(W.ph==='drive'){r.end=2.5;r.v=0;if(W.blend<1)W.blend=min(1,W.blend+h/3);r.clock=(r.clock||0)+h;leaveStep(h);driveStep(h);peopleStep(h);
   {const D=W.dr;if(D&&(D.st==='pause'||D.st==='back'||D.st==='parked')&&typeof dayWarm==='number')dayWarm=min(SA5WARM,dayWarm+h/8)}   // continuity (SA5): in the car park the shade's light warms a little over 8 s, towards the Opening's 5:20 (day.js dayWarm)
   return}
  r.end=0;
  if(W.ph==='torace'){W.tr+=h;peopleStep(h);if(W.tr>3.3&&!W.gridded){W.gridded=1;CARS.gt.show=0;W.alex.hide=1;W.eli.hide=1}if(W.tr>3.6&&!W.raceOn){W.raceOn=1;startRace()}return}
  // on foot
  if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
  walk(h);peopleStep(h);offer()};
 // the camera: the kit's behind the car while racing; on foot behind Eli; on the way to the line, up over the vines; at the school, two cameras of its own
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='walk')v=walkCam();
  else if(ph==='torace')v=toRaceCam();
  else if(ph==='after')v=afterCam();
  else if(ph==='drive')v=driveCam();
  else if(ph==='race'&&r.end&&W.ended)v=rollCam(args);
  else if(ph==='race'&&clock<RT.fly+3.4&&W.camFrom)v=arcMix({...W.camFrom,turn:1},{pos:args[0],look:args[1],f:args[2]},sm(0,1,(clock-RT.fly)/3.4));
  if(v){if(W.blend<1&&W.camFrom&&(ph==='walk'||ph==='after'||ph==='drive')){v=arcMix(W.camFrom,v,sm(0,1,W.blend))}W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 // in the countdown the kit fades in from black and shows the road's name: here the picture is already there, so neither; Alexander's words on the grid instead
 movie=t=>{const f=sm(19.55,20.86,t);const b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
  const q=t-RT.fly;let at_=1.2;for(const l of RADIO.grid||[]){const n=long(l.text);if(q>at_&&q<at_+n)line(l.who,l.text,sm(at_,at_+.14,q)*(1-sm(at_+n-.16,at_+n,q)),648);at_+=n+.12}};
 raceUI=(S,t)=>{ui0(S,t);captions(S)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'&&!r.end)return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 // the engine only while somebody drives; the wind always, louder on foot
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='race',eng=W.ph==='drive'&&W.dr&&W.dr.engine;if(!on)liveGain.gain.setTargetAtTime(eng?.5:0,audio.currentTime,eng?.35:.25);vineWind(W.ph==='race'?.05:.14)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p===W.eli){eliStep(p,h);continue}stepPerson(p,h,W.t)}}
function eliStep(p,h){const I=RIDER.who[p.model].I;if(p.aim&&!p.sitting){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tg-p.a)*min(1,h*4)}
 if(p.go)stepPerson(p,h,W.t);else{clips(p,h,I);faceStep(p,h,W.t)}}

// ----- the cameras -----
// can the camera stand here: in the yard, not in a wall, a tree or a car
function open(s,x){if(!inRect(s,x,[-60,80],[-3,-66]))return false;for(const [s0,s1,x0,x1] of CAMB())if(s>s0-.35&&s<s1+.35&&x<x0+.35&&x>x1-.35)return false;return true}
const CAMB=()=>BLOCK.filter(b=>!(b[1]-b[0]<.6&&b[2]-b[3]<.6)&&!(b===BLOCK[0]));
function clearLine(a,b){for(let k=1;k<12;k++){const q=k/12,s=mix(a[0],b[0],q),x=mix(a[1],b[1],q);for(const [s0,s1,x0,x1] of WALLS())if(s>s0&&s<s1&&x<x0&&x>x1)return false}return true}
const WALLS=()=>BLOCK.filter(b=>(b[1]-b[0])*(b[2]-b[3])>.4&&!(b[1]-b[0]<1.3&&b[2]-b[3]<1.3)).slice(0);
function walkCam(){
 const e=W.eli,run=W.run&&e.v>2,talking=W.talking&&W.speaker,low=e.sitting?.42:0;
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*min(1,.016*(1+e.v*.6));
 if(talking){const p=W.speaker===e?(e.look&&e.look.s!==undefined?e.look:W.talkWith&&W.talkWith.find(q=>q!==e)):W.speaker;
  if(p&&p.s!==undefined&&p!==e){const m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=e.sitting?3.3:4.0,z=e.sitting?1.45:1.72;
   const sg=wrap(W.camA-dir)>0?1:-1;let ang=dir+PI+.85*sg;
   for(const k of [dir+PI/2*sg+.45*sg,dir-PI/2*sg-.45*sg,dir+PI/2*sg,dir-PI/2*sg,dir+PI+.85*sg,dir+PI-.85*sg]){const cs=m[0]-cos(k)*R,cx=m[1]-sin(k)*R;if(open(cs,cx)&&clearLine([cs,cx],m)){ang=k;break}}
   W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const cs=m[0]-cos(W.tA)*R,cx=m[1]-sin(W.tA)*R;
   return {pos:[cx,cs,YZ+z],look:[m[1],m[0],YZ+(e.sitting||p.sitting?1.05:1.38)],f:40}}}
 W.tA=undefined;
 const A=W.camA,d=[cos(A),sin(A)];let D=(run?4.6:3.9)-(e.sitting?.6:0),pos,look;
 for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx)&&clearLine([cs,cx],[e.s,e.x]))break}W.camD=W.camD===undefined||D<W.camD?D:W.camD+(D-W.camD)*.035;D=W.camD;
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;pos=[cx,cs,YZ+1.85-low];look=[e.x+d[1]*2.2,e.s+d[0]*2.2,YZ+1.15-low*.8];
 return {pos,look,f:44}}
// up over the vines, looking north over the canyon to the sea in the sun; down again behind the two cars on the line
function toRaceCam(){const q=W.tr/3.6,up={pos:[8,96,YZ+24],look:[-120,420,YZ-20],f:46};return arcMix(W.camFrom,{...up,turn:-1},sm(0,1,q))}
// over the line at the Front Gates: the camera stays at the gates and watches them roll up the avenue to the school, then follows them in
function rollCam(args){const k={pos:args[0],look:args[1],f:args[2]},q=sm(0,1,(W.t-W.endT)/2.5);
 if(r.s<SG.gates+60)return arcMix(W.camFrom||k,k,q);
 const a={pos:at(SG.gates+18,-6.5,2.6),look:at(r.s+8,r.x,1.2),f:40};W.rollFrom=W.rollFrom||{...W.lastCam};return arcMix(W.rollFrom,a,sm(0,1,(r.s-SG.gates-60)/40))}
// at the school: from the avenue side, low, the two of them by their cars on the right and the clock tower over them on the left. The aim and the lens are
// reckoned each frame from where they stand and where the tower stands, so both stay in the picture: while they talk, closer, from their
// knees to over the dial; before and after the lines, further back, from their feet to the top of the tower. Then the car going down the avenue
function afterCam(){
 const e=W.eli,al=W.alex,m=al.hide?[e.s,e.x]:[(e.s+al.s)/2,(e.x+al.x)/2],z0=height(SG.stop);
 const T=W.tower||(W.tower=schoolAt([SCHOOL.gx-SCHOOL.tx,SCHOOL.gy+SCHOOL.GY,0]));
 W.ck=(W.ck??0)+((W.talking?1:0)-(W.ck??0))*.012;const k=sm(0,1,W.ck);
 let pos=lerp(at(SG.stop-16,-6.4),at(SG.stop-9.5,-5.6),k);pos[2]=z0+mix(1.3,1.2,k);
 const P=[m[1],m[0],z0+mix(0,.5,k)],Tp=[T[0],T[1],z0+mix(25,19,k)],dir=v=>{const d=sub(v,pos);return [atan2(d[1],d[0]),atan2(d[2],hypot(d[0],d[1]))]};
 // their feet (in the talk, their knees) a quarter below the middle of the picture, as the lines are shown under them; the tower's top (in the talk, the top
 // of the dial) near the top edge
 const lo=mix(.24,.30,k),[ya,pa]=dir(P),[yb,pb]=dir(Tp),dy=atan2(sin(yb-ya),cos(yb-ya)),yaw=ya+dy*.5,H=max((pb-pa)/(.86+lo),.3),pitch=pa+lo*H,f=clamp(H*360/PI,36,62);
 let look=add(pos,[20*cos(yaw)*cos(pitch),20*sin(yaw)*cos(pitch),20*sin(pitch)]);
 if(W.leave&&W.leave.d>14){const g=CARS.gt,q=sm(14,40,W.leave.d);const c=at(g.s,g.x,1.0);look=lerp(look,c,q*.85);pos=lerp(pos,at(SG.stop-4,-6.5,2.2),q)}
 return {pos,look,f}}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture off the road: what E does, the bars while somebody speaks -----
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk');
 const bars=W.talking||W.ph==='torace'||W.ph==='after'||W.ph==='drive'&&!(W.dr&&W.dr.out===2)||W.ph==='race'&&r.end?1:0;W.bars=   // transitions: the bars go as he walks to his mark, so the last picture is the school page's first (no bars there)
ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&W.beat==='tocar'&&!W.talking&&!W.hinted){W.hintT=(W.hintT||0)+1/60;ctx.save();ctx.globalAlpha=sm(0,1,W.hintT)*(1-sm(5.5,7,W.hintT));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore();if(W.hintT>7)W.hinted=1}
 if(W.label){const q=W.t-W.label.t0,f=sm(0,.8,q)*(1-sm(3.4,4.4,q));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.shadowColor='#0008';ctx.shadowBlur=10;if(W.label.text)txt(W.label.text,62,604,'italic 40px Georgia','#fffaf0');txt(W.label.sub,64,640,'bold 14px Arial','#fff3d6','left',3);ctx.restore()}}
 if(W.ph==='race')captions(r)}
