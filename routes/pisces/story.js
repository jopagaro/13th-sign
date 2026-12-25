// ---------- THE LONG WAY HOME: the story on the road (step long-way-home of ../../systems/sunday.js) ----------
// The words are in ../../writing/sunday (road: long-1-mountain to long-6-pass, text: long-texts). Each road's lines are placed by share of its own leg
// (LEGSPAN below); cues in them are things that happen on the road (Scarlett's lamp, the dogs, Alexander, the sun, Vera turning off).
// The clock runs with the road (clockAt in legs.js). Past the flag (the Academy gates) both cars roll on up the lane to the turnout short of the Lodge
// Gate, the last words are said, and the camera goes up to the tower: the picture ../../opening/monday.js starts from (SHOT.tower).
// Opened alone, without #m=, or with ?test: the race, with the kit's own card at the end.
const ROADS=(window.Sign13Data&&Sign13Data.road)||{};
const LEGIDS=['long-1-mountain','long-2-docks','long-3-waterfront','long-4-coast','long-5-bridge','long-6-pass'];
// the stretch of road each conversation is spread over (by share): the old state road; the docks from Altair's door; downtown before Altair (and
// Leonardo at Altair's door itself, below); the shore; from Bridge Plaza north to the last tunnel; the last tunnel to the flag
const LEGSPAN=()=>[[S0,LEGS.old.b],[M.altair+60,LEGS.kess.b],[LEGS.town.a+200,M.altair-260],[LEGS.coast.a,LEGS.coast.b],[sOfKu(6300,-1),M.tun2[0]],[M.tun2[0],FINISH]];
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.racing .s13-obj{display:block}';document.head.append(style);
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});
 if(!S.mission.here){S.ui.fade(false,1);return null}
 const step=S.mission.step(),card=step.title?{date:S.time.dateLabel(),title:step.title,sub:S.time.label()}:null;
 if(card&&!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}
 const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);if(card){document.querySelector('.s13-card').style.transition='';S.ui.card(card,1500)}S.ui.fade(false);
  const box=document.querySelector('.s13'),tell=setInterval(()=>{if(clock<21.5)return;box.classList.toggle('racing',clock<28&&!r.end);if(clock>=28)clearInterval(tell)},250)},30);
 return {S,step}})();
const W={t:0,final:0,camFrom:null,lastCam:null};
// ---------- the radio ----------
const TINT={MARINA:'#d8dde6',ELI:'#ffb3a3',VERA:'#ff8f86',GEMMA:'#8fdcec',CHARLIE:'#f6d27a',THEO:'#f0b483',ARIA:'#ff9d8c'};
const long=t=>max(1.5,.75+t.length*.052);
function caption(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
const line=(who,text,q,y)=>{const n=long(text);if(q>0&&q<n)caption(who,text,sm(0,.14,q)*(1-sm(n-.16,n,q)),y)};
// lines one after another from now (or after what is still being said); a pause before a line; a cue happens at its time and takes its pause
function speak(R,list){let t=max(R.told||0,R.until||0);R.say=R.say||[];R.cues=R.cues||[];
 for(const l of list){if(l.cue){R.cues.push([t,l.cue]);t+=(l.pause||1400)/1000;continue}if(!l.text)continue;if(l.pause)t+=l.pause/1000;R.say.push([t,l.who,l.text]);t+=long(l.text)+.12}R.until=t+.4}
const captions=R=>{for(const [t,w,x] of R.say||[])line(w,x,(R.told||0)-t);if(R.phone)texts(R.phone,(R.told||0)-R.phone.at)};
// where each conversation starts, metres along the road: by share of its stretch; Conrad's "Nineteen" as the old state road's hairpin nearest .38 of
// the way down comes up (his number for it); Leonardo's "We're all outside!" as the car comes up to Altair's door and the crowd on its pavement
function radioPlan(){const out=[],sp=LEGSPAN();
 LEGIDS.forEach((id,i)=>{const T=ROADS[id];if(!T)return;const [a,b]=sp[i];(T.at||[]).forEach((e,j)=>{let s=a+(b-a)*e.share;
  if(i===0&&j===0){const want=S0+(LEGS.old.b-S0)*.38,hp=OLDC.filter(c=>c.kind==='hairpin'&&c.to<HEADIN);if(hp.length){const c=hp.reduce((p,c)=>abs(c.apex-want)<abs(p.apex-want)?c:p);s=c.from-70}}
  if(i===2&&j===0)s=M.altair-90;
  out.push({s,lines:e.lines})})});return out.sort((x,y)=>x.s-y.s)}
let PLAN=null;
// the phone on the passenger seat: Owen's texts at five past six, one at a time at the top of the screen
function texts(p,q){const f=sm(0,.2,q)*(1-sm(p.end-.5,p.end,q)),n=p.rows.filter(m=>q>=m.t).length;if(f<=0||!n)return;const w=388,x=1280-w-34,y=134;ctx.save();ctx.globalAlpha=f;
 fill(x,y,w,32,'#0d2c46ee');fill(x,y+32,w,2,'#8fd0ff');txt(p.rows[0].who,x+16,y+17,'bold 14px Arial',ice,'left',1.6);txt(STORY?STORY.S.time.label():'6:05 AM',x+w-16,y+17,'bold 13px Arial','#cfe6f5','right');
 for(let i=0;i<n;i++){const a=p.rows[i],v=y+40+i*46,g=sm(0,.16,q-a.t);ctx.globalAlpha=f*g;fill(x+(1-g)*18,v,w,40,'#e0f1eae8');txt(a.text,x+16+(1-g)*18,v+21,'bold 16px Arial','#10243c')}
 ctx.restore()}
function owen(R){const D=window.Sign13Data||{},list=D.texts&&D.texts['long-texts'];if(!list)return;let t=.3;
 const name=STORY?STORY.S.phone.contact(list[0].from).name.toUpperCase():'OWEN',rows=list.map((m,i)=>{t+=i?m.delay/1000:0;return {t,who:name,text:m.text}});R.phone={at:R.told,rows,end:t+3.6};
 if(STORY){const S=STORY.S;if(!S.phone.delivered('long-texts')){for(const m of list)S.phone.receive(m.from,m.text,{silent:true,nosave:true});S.flag('sms.long-texts',list.length);S.save()}}}
// a cue's moment on the road
function cue(R,c){
 if(c==='scarlett-lamp')LAMP_AT={t0:clock,until:clock+1.3,back:4.4};
 else if(c==='the-dogs')R.dogs=R.told+5;
 else if(c==='sunrise')R.sun=1;
 else if(c==='vera-turns-off')R.veraOff=1}
// ---------- the clock ----------
function runClock(R){if(!STORY)return;const S=STORY.S;if(W.c0==null){W.c0=S.time.get();W.day=floor(W.c0/1440)*1440}const t=W.day+floor(clockAt(R.s));if(t>S.time.get())S.time.set(t)}
// ---------- the end: up the lane to the turnout; the last words; the camera to the tower ----------
const TOWER=()=>({pos:campusAt(1.2,-79.5,2.3),look:campusAt(16,-8,19),f:.62*180/PI});
const arcMix=(a,b,q)=>{const p=lerp(a.pos,b.pos,q),A=sub(a.look,a.pos),B=sub(b.look,b.pos),la=hypot(...A),lb=hypot(...B);return {pos:p,look:add(p,mul(unit(lerp(mul(A,1/la),mul(B,1/lb),q)),mix(la,lb,q))),f:mix(a.f,b.f,q)}};
function keep(R){if(!STORY)return;const S=STORY.S;S.flag('long-way-home.time',+(R.finishTime||0).toFixed(2));S.flag('long-way-home.won',+!!R.won);S.flag('pisces.won',+!!R.won)}
// ---------- hooks into the kit (world.js hooks() calls this) ----------
function storyHooks(){
 PLAN=radioPlan();
 const step0=raceStep,cam0=camera,movie0=movie,ui0=raceUI,card0=result,park0=parkCard,fleet0=fleet;
 if(RIDER.who.eliday)RIDER.who.eli=RIDER.who.eliday;                // Eli at the wheel in his own clothes
 // the race starts at the observatory's gate (S0, this road's metre 0), and every fresh start is put there
 {const f0=fresh;fresh=()=>{const q=f0();q.s=S0;W.mFirst=0;for(const o of q.o)o.s+=S0;return q};r.s=S0;for(const o of r.o)o.s+=S0}
 const grid=(ROADS['long-1-mountain']||{}).grid||[];if(grid.length)RT.fly=max(RT.fly||4.2,2.4+grid.reduce((a,l)=>a+long(l.text)+.12,0));
 raceStep=(R,h,a)=>{
  W.t+=h;R.told=(R.told||0)+h;
  if(R.end&&W.final){R.v=0;R.end=min(R.end,1.2);W.ft+=h;if(W.ft>3.6&&!W.gone){W.gone=1;keep(R);if(STORY)STORY.S.goal()}return}
  // The kit ends a race when the first car crosses the line. Here, when Marina is first, Eli still has to drive home: no cut to the gates. So once she
  // is over, the kit is shown her just short of the line (its race goes on) while this page drives her up the lane to the turnout and stops her
  // there; three metres short of the line Eli gets her back where she really is, and the kit ends the race, lost.
  const o0=R.o[0],fake=o0&&!R.end&&W.mFirst&&R.s<FINISH-3;if(fake){o0.s=FINISH-2;o0.x=60}     // (and off to the side, so nobody runs into where the kit thinks she is)
  step0(R,h,a);
  if(fake){W.mv=min(W.mv,sqrt(max(0,6*(STOPS-.5-W.ms))));W.ms=min(STOPS-.5,W.ms+W.mv*h);o0.s=W.ms;o0.v=W.mv;o0.ex=o0.ex??W.mx;o0.ex+=(1.7-o0.ex)*min(1,h*1.2);o0.x=o0.ex}
  else if(o0&&!R.end&&!W.mFirst&&o0.s>=FINISH-2.5&&R.s<FINISH-3){W.mFirst=1;W.ms=o0.s;W.mv=o0.v;W.mx=o0.x}
  if(clock>=21)escortStep(R,h);
  const o=R.o[0];
  if(!R.end){runClock(R);
   if(clock>21.3){for(let i=0;i<PLAN.length;i++){const e=PLAN[i];if(e.done||R.s<e.s)continue;e.done=1;if(R.s<e.s+500)speak(R,e.lines)}
    if(!R.texted&&clockAt(R.s)>=365){R.texted=1;owen(R)}}
   for(const c of R.cues||[])if(!c.done&&R.told>=c[0]){c.done=1;cue(R,c[1])}}
  else{
   R.after=(R.after||0)+h;
   // both to the turnout: Eli on the left of the lane, Marina beside him on the right, a clear gap between, as monday.js finds them (TURN)
   if(o){if(o.mark===undefined||o.mark!==STOPS-.5)o.mark=STOPS-.5;if(o.s>FINISH+60){o.ex=o.ex??o.x;o.ex+=(1.7-o.ex)*min(1,h*1.2)}if(o.ex!==undefined)o.x=o.ex}   // the kit would keep her at the kerb: her own line, set after it
   if(R.s>FINISH+60){R.ex=R.ex??R.x;R.ex+=(-1.5-R.ex)*min(1,h*1.2)}if(R.ex!==undefined)R.x=R.ex;
   runClock(R);
   const still=R.still>.4&&(!o||o.still>.3)||R.after>30;
   if(still&&!R.last){R.last=1;R.say=[];R.until=R.told+.6;R.phone=null;const T=ROADS['long-6-pass']||{};const l=(R.won?T.won:T.lost)||[];speak(R,l);R.talk=R.after+R.until-R.told+.4}
   if(R.last&&R.after>R.talk&&!W.final){W.final=1;W.ft=0;W.camFrom=W.lastCam}
   R.end=min(R.end,1.2)}};
 camera=(...args)=>{
  const here={pos:args[0],look:args[1],f:args[2]};
  if(W.final){const v=arcMix(W.camFrom||here,TOWER(),sm(0,3.2,W.ft));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam=here;cam0(...args)};
 movie=t=>{movie0(t);let a=RT.fly+1.9;for(const l of grid){line(l.who,l.text,t-a,648);a+=long(l.text)+.12}};
 {const l0=lightFX;lightFX=(t,F)=>{l0(t,F);if(W.final)fill(0,0,1280,720,'rgba(232,192,146,'+(.26*sm(0,2.4,W.ft))+')')}}   // the morning's haze over the last picture, as the gates have it (opening/monday.js)
 raceUI=(R,t)=>{if(W.final){captions(R);return}   // the morning's haze over the last picture, as the gates have it (opening/monday.js)
 kitUI(ui0,R,t);if(!R.end)txt(STORY?STORY.S.time.label():clockLabel(clockAt(R.s)),1232,113,'bold 14px Arial',gold,'right',1.2);captions(R)};
 const talking=R=>{if(!R.end)return false;if(W.final)return true;if(!(R.last||R.after>1))return false;const b=round(32*sm(.1,.9,R.after));fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');captions(R);return true};
 result=(R,v)=>{if(!talking(R))card0(R,v)};parkCard=R=>{if(!talking(R))park0(R)};
 fleet=(t,S2,F,racing,yaw)=>{fleet0(t,S2,F,racing,yaw);escortFleet(t,F)};
 if(STORY){const alone=depart;depart=()=>{if(leaving)return;leaving=true;keep(r);silence();if(!STORY.S.goal()){leaving=false;alone()}};title=()=>{if(!r.end){silence();location.href='../../PLAY.html'}}}
}
// the kit's progress bar, drawn here from the observatory's gate to the Academy gates with this road's checkpoints (the kit draws everything else;
// its bar is left out: its strokes are the only ones on those lines)
const prog=s=>clamp((s-S0)/(FINISH-S0));
function kitUI(ui0,R,t){const f0=fill,t0=txt,a0=arc;
 fill=(x,y,w,h,c)=>{if(y>=58&&y<=63&&x>=470&&x<=810)return;f0(x,y,w,h,c)};txt=(str,x,y,...a)=>{if(x===640&&y===39)return;t0(str,x,y,...a)};arc=(x,y,...a)=>{if(y===63&&x>=465&&x<=815)return;a0(x,y,...a)};
 try{ui0(R,t)}finally{fill=f0;txt=t0;arc=a0}
 if(R.end)return;ctx.save();ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;txt(round(prog(R.s)*100)+'%',640,39,'italic bold 19px Arial',pearl,'center',1.3);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 fill(472,62,336,2,'#f0f0e992');fill(472,62,336*prog(R.s),2,gold);for(const p of [...RT.checkpoints,FINISH])fill(471+prog(p)*336,59,2,8,pearl);
 for(const o of R.o)arc(472+336*prog(o.s),63,4,red,0);arc(472+336*prog(R.s),63,4,gold,0);ctx.restore()}
const clockLabel=m=>{const h=floor(m/60)%24,mm_=floor(m%60);return (h%12||12)+':'+String(mm_).padStart(2,'0')+(h<12?' AM':' PM')};
