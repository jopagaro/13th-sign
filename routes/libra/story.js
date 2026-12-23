// ---------- LIBRA: the drive to dinner and the front door. One page, one picture: no cut and no black ----------
// Saturday 14 October 2006. Steps of Saturday (../../systems/saturday.js): libra-road (the drive, 7:25 PM: from the student car park out of the
// Lodge Gate, down Blackwood Pass and through the tunnels to Harbour Heights, left off the shelf into Beaumont Street, to the kerb under the
// awning of number 13) and libra-door (on foot, 7:58 PM: out of the car, the valet, sat-keys-inside, up the steps and in at the front door,
// which hands over to ../../beaumont, the house, by the game's join: the last picture held, no black).
// Opened alone, without #m=, or with ?test, there is no story: the page is the road, with the kit's own card at the end.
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
// what is happening: none (loading), drive, park, out (getting out, the valet coming), walk, in (through the door), done
const W={ph:STORY?'none':'race',t:0,eli:null,valet:null,talking:false,busy:false,camA:PI/2,cam:null,camFrom:null,blend:1,lastCam:null,prompt:'',act:null,said:{}};
const byName=n=>({ELI:W.eli,VALET:W.valet})[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=(f,ms)=>new Promise(res=>{const t0=W.t,k=setInterval(()=>{if(f()||W.t-t0>ms/1000){clearInterval(k);res()}},30)});
function objective(t){if(STORY)STORY.S.mission.objective(t||null)}
// a conversation: everybody in it looks at whoever speaks
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;
 const people=(opts.with||[]).map(byName).filter(Boolean);W.talkWith=people;
 return S.dialogue.play(id,{onLine(who,l,i,info){if(info&&info.skipped)return;
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue)return;
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p)q.look=p;p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;W.talkWith=null})}

// ----- the people -----
const VPOST=[A.house+2.15,5.75];                         // where the valet stands, beside the awning, facing the street
let ELITUX=null;
function cast(){
 if(W.eli)return;
 W.eli=person('x_eli',A.kerb,2.7,0,{player:1,hide:1});
 W.valet=person('valet',VPOST[0],VPOST[1],-PI/2,{speed:1.45});
 blocks()}
// the player's car standing at the kerb under the awning: nobody at the wheel once he is out
const KERB=[A.kerb,3.92];
function parkMe(){Object.assign(r,{s:KERB[0],x:KERB[1],yaw:0,v:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,damage:0,rpm:900,end:0})}
function hideRivals(){for(const o of r.o||[]){o.s=-1e5;o.v=0}}

// ----- phases -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();blocks();
 if(id==='libra-road'){W.ph='drive';RIDER.who.eli=ELITUX;W.eli.hide=1;RT.music=0;objective(null);return}
 if(id==='libra-door'){parkMe();RIDER.who.eli=ELITUX;W.ph='out';W.camFrom=null;W.blend=1;blocks();arrive()}}
// the drive. Ahead of him the traffic going his way turns off on the shelf for the bridge; the last 45 m are taken from him: the Porsche pulls in
const ARRIVE=[[-46,1.5],[-22,1.5],[-10,1.7],[-5,2.6],[-2,3.5],[0,KERB[1]]];
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0;while(i<out.length-2&&L[i+1]<d)i++;const q=clamp((d-L[i])/max(1e-6,L[i+1]-L[i])),A_=out[i],B=out[i+1];return [mix(A_[0],B[0],q),mix(A_[1],B[1],q),atan2(B[1]-A_[1],B[0]-A_[0])]}}}
function follow(c,P,h,vmax){const left=P.len-c.d,v=min(max(vmax,c.v-6*h),c.v+3*h,sqrt(2*2.6*max(0,left)));c.v=max(0,v);c.d=min(P.len,c.d+c.v*h);const [s,x,a]=P.at(c.d);return [s,x,c.d>P.len-2?a*(1-sm(P.len-2,P.len,c.d)):a,left<.04]}
function driveStep(r,h,a){
 const S=STORY&&STORY.S;
 if(W.ph==='drive'){
  // the first moments: the camera comes down from the tower to the car at the gate; then it is his
  const want={...a};if(W.t<2.2){want.gas=0;want.brake=1}
  step0(r,h,want);hideRivals();
  for(const e of r.tr||[])if(e.dir>0&&e.s>A.turn-30&&e.s<A.turn+400){e.s=-1e5}
  if(r.s>A.t2b&&!W.said.heights){W.said.heights=1}
  if(r.s>A.kerb-46){W.ph='park';W.me={d:0,v:r.v,P:trail([[r.s,r.x],...ARRIVE.filter(p=>p[0]>r.s-A.kerb+2).map(([s,x])=>[A.kerb+s,x])])};W.camFrom=W.lastCam;W.blend=0;W.pt=0}
  return}
 // in to the kerb: the car along its path, slowing to a stop under the awning; the camera swings round to the house
 W.pt+=h;const [s,x,ya,done]=follow(W.me,W.me.P,h,9.5);Object.assign(r,{s,x,yaw:ya,v:W.me.v,turn:0,vel:0,roll:(r.roll||0),skid:0,brake:W.me.v<6?1:0,rpm:900+W.me.v*110});r.time+=h;
 W.blend=min(1,W.blend+h/4);
 if(done&&W.pt>1&&!W.parked){W.parked=1;parkMe();r.brake=0;blocks();W.ph='out';W.outT=0;if(S)S.goal();arrive()}}
// out of the car: the door opens, he stands up out of it; the valet comes round the front of the car to him. Then they talk
async function arrive(){
 const e=W.eli,v=W.valet;W.busy=true;W.outT=0;objective(null);
 await wait(900);
 v.look=null;walkTo(v,[[VPOST[0]-.3,5.2],[A.kerb+2.9,4.95],[A.kerb+2.95,2.6],[A.kerb+1.1,1.75]],e);
 await getOut(e,()=>{RIDER.who.eli=NONE});
 e.a=.15;await until(()=>!v.go,9000);v.aim=e;e.aim=v;e.look=v;v.look=e;
 // he turns to the valet
 for(let i=0;i<30;i++){e.a+=wrap(atan2(v.x-e.x,v.s-e.s)-e.a)*.2;await wait(30)}
 W.ph='walk';W.camA=wrap(e.a);W.camFrom={...W.lastCam};W.blend=0;
 await talk('sat-keys-inside',{with:['ELI','VALET']});
 e.aim=null;e.look=null;v.look=null;objective(null);
 // he keeps his key; the valet stays by the car and watches him go
 v.aim=e;
 W.busy=false;W.camFrom={...W.lastCam};W.blend=0;W.camA=PI*.35;W.hintT=W.t}
async function getOut(p,unseat){
 const c=carOf();Object.assign(p,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0});p.ride={c,t:0,dur:1.15,out:1};rideStep(p,0);p.ride.t=0;p.hide=1;
 c.D.toL=1;await wait(250);if(unseat)unseat();p.hide=0;
 await until(()=>!p.ride||p.ride.t>=p.ride.dur,3000);p.ride=null;p.lift=0;p.w={stand:1};p.a=c.ah;p.aim=null;await wait(300);c.D.toL=0;await wait(450);p.ghost=0;blocks();clear_(p);p.auto=0}
// out of the car he may still stand inside its outline: put him on the nearest free spot (a few centimetres, never through the car)
function clear_(p){if(free(p.s,p.x,p))return;for(let r=.2;r<=1.5;r+=.1)for(let i=0;i<12;i++){const a=i*PI/6,s=p.s+cos(a)*r,x=p.x+sin(a)*r;if(free(s,x,p)){p.s=s;p.x=x;return}}}
// a safety net: if Eli is held (busy or auto) for 4 s with nothing going on, give him back to the player
function unstick(h){const e=W.eli;if(!e||W.ph!=='walk')return;const idle=!W.talking&&!(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active)&&!e.go&&!e.ride&&!e.hide&&!(W.valet&&W.valet.go);
 if((W.busy||e.auto)&&idle){W.stuckT=(W.stuckT||0)+h;if(W.stuckT>4){W.stuckT=0;W.busy=false;e.auto=0;e.ghost=0;e.aim=null;console.warn('libra: gave Eli back after a stall')}}else W.stuckT=0}
// the walk: keys move Eli about the camera's view; Shift walks a little quicker (no running in black tie)
function walk(h){
 const p=W.eli,a=action;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||p.auto||!n){p.v=ease(p.v,0,10,h);if(!W.talking)p.want='stand';return 0}
 const dir=W.camA+atan2(sd,f),sp=a.boost?2.1:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;return m}
// the front doors open as he comes up to them (from inside: the house expects him); on the landing the last steps are his own way in
function doorWatch(){
 const e=W.eli,m=A.house;if(W.ph!=='walk'||W.busy)return;
 const near=e.x>5.2&&abs(e.s-m)<2.2&&hypot(e.s-m,(e.x-ST.door)*.8)<3.3;if(near&&DOOR.to<1){DOOR.to=1}
 if(e.x>8.0&&abs(e.s-m)<1.1&&DOOR.q>.6&&said('sat-keys-inside'))goIn()}
const said=id=>STORY?!!STORY.S.flag('dlg.'+id):!!W.said[id];
// the house page starts with Eli just inside, at (0, 1.0) in its own metres, facing in, its camera over his right shoulder: this page ends on that picture
const LAST={eli:[0,1.0],eye:[.32,-1.885,1.93],at:[.32,1.0,1.62],f:.95*180/PI};
const lastCam=()=>({pos:HF(...LAST.eye),look:HF(...LAST.at),f:LAST.f});
async function goIn(){
 const e=W.eli,S=STORY&&STORY.S;W.ph='in';W.busy=true;W.camFrom={...W.lastCam};W.blend=0;W.inT=0;DOOR.to=1;
 const [s,x]=[A.house-LAST.eli[0],ST.door+LAST.eli[1]];e.speed=1.25;e.ghost=1;walkTo(e,[[s,ST.door-.35],[s,x]],PI/2);
 await until(()=>!e.go,8000);e.s=s;e.x=x;e.aim=PI/2;await until(()=>abs(wrap(e.a-PI/2))<.03&&W.blend>=1&&e.v<.05,4000);e.a=PI/2;
 W.ph='done';await wait(250);
 if(S){S.join.focus=[.47,.56];S.join.push=1.04;S.join.secs=5;S.goal()}}

// ----- the kit, told how this page goes -----
let step0,cam0,paint0,movie0,ui0,begin0,quit0,sound0,pose0;
function hooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;quit0=title;sound0=soundTick;pose0=pose;
 ELITUX=RIDER.who.elitux||RIDER.who.eli;RIDER.who.eli=ELITUX;
 // while the Porsche's door is open the rig is drawn without it (rigDoors() in people.js)
 pose=(...a)=>{rigDoors();pose0(...a)};
 raceStep=(r,h,a)=>{
  W.t+=h;
  if(W.ph==='race'){step0(r,h,a);return}
  if(W.ph==='none')return;
  r.end=0;doorStep(h);doorsStep(h);
  if(W.ph==='drive'||W.ph==='park'){driveStep(r,h,a);peopleStep(h);return}
  if(W.ph==='out'){W.outT=(W.outT||0)+h;peopleStep(h);return}
  if(W.blend<1)W.blend=min(1,W.blend+h/(W.ph==='in'?2.6:1.8));
  if(W.ph==='walk'){unstick(h);walk(h)}
  peopleStep(h);doorWatch()};
 // the camera: from the tower down to the car, behind the car on the road, round to the house at the kerb; on foot, behind Eli
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='none')v={pos:OPEN.eye.slice(),look:OPEN.at.slice(),f:OPEN.fov};
  else if(ph==='drive'&&W.t<OPEN.till)v=openShot(W.t,args);
  else if(ph==='park')v=arcMix(W.camFrom||{pos:args[0],look:args[1],f:args[2]},kerbCam(),sm(0,1,W.blend));
  else if(ph==='out')v=kerbCam();
  else if(ph==='walk')v=walkCam();
  else if(ph==='in'||ph==='done')v=inCam();
  if(v){if(W.blend<1&&W.camFrom&&ph==='walk')v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 movie=t=>{if(!STORY)movie0(t)};
 raceUI=(S,t)=>{ui0(S,t)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race')return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused){paint0(t,S,view,mode,video)}};
 // the engine only while he drives; nothing on foot (no footsteps)
 soundTick=()=>{sound0();if(!audio||!liveGain)return;const on=W.ph==='drive'||W.ph==='park';if(!on)liveGain.gain.setTargetAtTime(0,audio.currentTime,.25)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none')return;begin0(d);silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)};
 title=()=>{silence();location.href='../../PLAY.html'};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}});
}
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStep(p,h);continue}
 if(p===W.eli&&!p.auto&&!p.go){const I=RIDER.who[p.model].I;if(p.aim!=null&&W.talking){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tg-p.a)*min(1,h*4)}else if(typeof p.aim==='number'){p.a+=wrap(p.aim-p.a)*min(1,h*4)}clips(p,h,I);faceStep(p,h,W.t)}
 else stepPerson(p,h,W.t)}}

// ----- the cameras -----
// the opening: from over the car park wall, the clock tower above the lit quad (Keep Up's picture, ../keep-up/build.js OPEN), back and down to the car
function openShot(t,args){const [e,l,f]=args,k=sm(.7,OPEN.till,t),d=sm(.3,3.7,t),up=sm(.9,OPEN.till,t),dir=(p,q)=>unit(sub(q,p));
 const eye=[mix(OPEN.eye[0]+.12*t,e[0],k),mix(OPEN.eye[1],e[1],k),mix(OPEN.eye[2],e[2],up)],u=dir(OPEN.eye,OPEN.at),v=dir(e,l),w=u.map((x,i)=>mix(x,v[i],d));
 return {pos:eye,look:add(eye,mul(unit(w),20)),f:mix(OPEN.fov,f,k)}}
// at the kerb: from across the street, low, the Porsche in front of the awning, the steps and the lit door
function kerbCam(){const e=W.eli,v=W.valet,q=sm(0,1,(W.outT||0)/6);
 const pos=at(A.house-7.6+1.2*q,-5.6,1.65),look=at(A.house+.4-1.4*q,5.4,1.5-.2*q);return {pos,look,f:44-4*q}}
// on foot: behind Eli and a little above, turning after him; in a conversation the two of them from the side
function open(s,x){if(x<-8.4||x>8.45&&abs(s-A.house)>1.2||x>9.4)return false;for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3&&!(s1-s0>3))return false;return true}
function walkCam(){
 const e=W.eli,o=posOf(e),gz=zAt(e.s,e.x);
 if(e.v>.3&&!W.talking)W.camA+=wrap(e.a-W.camA)*min(1,.016*(1+e.v*.6));
 if(W.talking&&W.talkWith&&W.talkWith.length>1){const p=W.talkWith.find(q=>q!==e)||W.valet,m=[(e.s+p.s)/2,(e.x+p.x)/2],dir=atan2(p.x-e.x,p.s-e.s),R=3.6;
  let ang=dir+PI/2+.35;for(const k of [dir+PI/2+.35,dir-PI/2-.35,dir+PI/2,dir-PI/2])if(open(m[0]-cos(k)*R,m[1]-sin(k)*R)){ang=k;break}
  W.tA=W.tA===undefined?ang:W.tA+wrap(ang-W.tA)*.03;const cs=m[0]-cos(W.tA)*R,cx=m[1]-sin(W.tA)*R;
  return {pos:at(cs,cx,zAt(cs,cx)+1.72),look:at(m[0],m[1],gz+1.42),f:40}}
 W.tA=undefined;
 const A_=W.camA,d=[cos(A_),sin(A_)];let D=3.9;
 for(;D>1.2;D-=.25){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx))break}
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;
 return {pos:at(cs,cx,gz+1.85),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,gz+1.2),f:44}}
// in at the door: from behind him to the house page's own first picture
function inCam(){const b=lastCam();return W.camFrom?arcMix(W.camFrom,b,sm(0,1,W.blend)):b}
const arcMix=(a,b,q)=>{const A_=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A_[2],l(A_)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A_);d=atan2(sin(d),cos(d));if(b.turn&&d*b.turn<0)d+=b.turn*TAU;
 const y=ang(A_)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- what is drawn over the picture: where he is going, how far, the place; the bars while somebody speaks -----
const sectionAt=s=>{let n='';for(const [a,name] of ROUTE.sections)if(s>=a)n=name;return n};
function hud2(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='walk'||W.ph==='drive'&&W.t>3&&W.t<14);
 const bars=W.talking||W.ph==='park'||W.ph==='out'||W.ph==='in'||W.ph==='done'?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='drive'&&W.t>OPEN.till-1){ctx.save();ctx.globalAlpha=sm(OPEN.till-1,OPEN.till+.5,W.t);ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=max(0,A.kerb-r.s);
  txt('13 BEAUMONT STREET',46,50,'italic bold 24px Arial',pearl,'left',1);txt(left<30?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',47,86,'italic bold 22px Arial',gold);
  txt(sectionAt(r.s),1230,50,'italic bold 18px Arial','#e9dfd3','right');txt(round(r.v*2.23694)+' MPH',1232,82,'bold 14px Arial',pearl,'right',2);ctx.restore();
  // a place's name, as he comes to it
  const n=sectionAt(r.s);if(n!==W.secName){W.secName=n;W.secT=W.t}const q=W.t-(W.secT||0);if(W.secT&&q<4.2&&W.t>OPEN.till+.5){ctx.save();ctx.globalAlpha=sm(0,.6,q)*(1-sm(3.2,4.2,q));ctx.shadowColor='#0008';ctx.shadowBlur=10;txt(n,64,640,'italic 36px Georgia','#fffaf0');ctx.restore()}}
 const hq=W.t-(W.hintT??-99);if(W.ph==='walk'&&hq<9&&!W.talking&&!W.busy){ctx.save();ctx.globalAlpha=sm(.5,1.5,hq)*(1-sm(7.5,9,hq));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   WALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}}
