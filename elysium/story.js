// ---------- the evening: Sunday 8 PM, Elysium (../systems/sunday.js, steps elysium, elysium-cake, elysium-stairs; the words: ../writing/sunday/SCRIPT.md) ----------
// One continuous evening in one round white room: the curtain and the list, everybody he has met, the cake round the water, the name, the rule, the friends
// going for the gate, the stairs, and the kerb, where the silver car has been parked near his since Friday. The camera never cuts.
if(!/[#&]s=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#alone&m=sunday&s=elysium');   // opened by itself: from the kerb
const S=window.Sign13;
const T=TalkCam({clear:(x,y,z)=>inC(x,y,z),people:()=>chars.filter(c=>!c.off)});
const busy=()=>!!(ring||cine||S&&S.busy);
let ring=null,cine=false,step='',tip='',hold=0;
const say=n=>SAY[n];
const follow=()=>walkCam();
// where someone's eyes are this frame (the Head bone, a little above it): the cameras aim there
const HEADB={};
function headOf(k){const S=CROWD[k.model],I=S.info,b=HEADB[k.model]??=I.bone_names.indexOf('Head');poseOf(k);const P=S.pose,o=b*12,q=I.bind[b],r=[q[0],q[1],q[2]+.085];
 const px=P[o]*r[0]+P[o+1]*r[1]+P[o+2]*r[2]+P[o+3]-S.cx,py=P[o+4]*r[0]+P[o+5]*r[1]+P[o+6]*r[2]+P[o+7],pz=P[o+8]*r[0]+P[o+9]*r[1]+P[o+10]*r[2]+P[o+11]+S.oz;
 const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll||0),sr=sin(k.roll||0),cp=cos(k.pit||0),sp=sin(k.pit||0),R=[ca*cr,sa*cr,-sr,ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp,ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1));
 return [k.x+R[0]*px+R[3]*py+R[6]*pz,k.y+R[1]*px+R[4]*py+R[7]*pz,k.z+R[2]*px+R[5]*py+R[8]*pz]}
const eyeOf=c=>{if(c===player&&player.sitting){const h=[player.x,player.y,player.z+1.2];return {x:h[0],y:h[1],z:h[2]-1.57,h:c.h,is:c}}const h=headOf(c);return {x:h[0],y:h[1],z:h[2]-1.57*(c.tall||1),tall:c.tall,h:c.h,is:c}};
// ---------- talking ----------
// shot(s,h): a picture of my own for a line (the ring round the water); otherwise the talking camera frames the speaker over the listener's shoulder
function gather(list,shot){if(ring)return;ring={who:list.filter(Boolean),say:null,hear:null,shot,was:new Map(list.filter(Boolean).map(n=>[n,[n.clip,n.h]]))};if(!T.on)T.begin(follow());showTip('')}
function turnTo(s,h){ring.say=s;ring.hear=h;const q=ring.shot&&ring.shot(s,h);if(q)T.look(q,1.0);else T.frame(eyeOf(s),eyeOf(h))}
function converse(id,{to={},cue,letterbox,keep}={}){
 let last=ring.who.find(n=>n!==player)||player;const rest=n=>ring.was.has(n)?ring.was.get(n)[0]:'idle';
 return S.dialogue.play(id,{letterbox,onLine(name,line,i,info){
  if(!name){if(cue)cue(line.cue,line,info&&info.skipped);return}
  if(info&&info.skipped)return;
  const s=name==='ELI'?player:say(name)||last,h=s===player?last:to[i]&&to[i]!=='ELI'?say(to[i])||player:player;
  if(s!==player){last=s;s.says=performance.now()}
  for(const n of ring.who)if(n!==player&&!n.path&&!n.route&&!n.seated){const r=rest(n);n.clip=n===s&&!/glass|tray/.test(r)?'talk':r==='talk'?'stand':r}
  for(const n of ring.who)if(n.seated&&n.clip!=='sitdown'&&n.clip!=='standup'&&n.clip!=='sitx')n.clip=n===s?'sittalk':/sitglass/.test(rest(n))?'sitglass':'sit';
  if(hold>0){hold--;ring.say=s;ring.hear=h}else if(!keep)turnTo(s,h)}}).then(()=>{for(const n of ring?ring.who:[]){if(n===player)continue;n.says=undefined;if(!n.path&&!n.route&&n.clip!=='sitdown'&&n.clip!=='standup'&&n.clip!=='sitx')n.clip=n.seated?/glass/.test(rest(n))?'sitglass':'sit':rest(n)}});
}
function disperse(toward,yaw){hold=0;if(!ring)return;for(const [n,[clip,h]] of ring.was){n.heed=null;if(n!==player&&!n.path&&!n.route&&!n.seated&&!n.stays)n.back=h}ring=null;   // motion-player: heads come back (heed)
 if(yaw!==undefined)camYaw=yaw;else if(toward){const want=atan2(toward[0]-player.x,toward[1]-player.y);let best=null;for(let a=-1.5;a<=1.51;a+=.15){camYaw=want+a;const c=camTarget(),cost=abs(a)*.5+(3-c.dist);if(!best||cost<best[0])best=[cost,camYaw]}camYaw=best[1]}else camYaw=player.h;
 camPitch=.12;camD=camTarget().dist;lastLook=clock+1;T.end(follow)}
async function talk(id,list,o={}){gather(list,o.shot);await converse(id,o);if(!o.stay)disperse(o.toward);S.mission.objective(null)}
function showTip(t){if(t===tip)return;tip=t;const el=$('tip');el.textContent=t;el.style.opacity=t?1:0}
const near=(a,b,r)=>a&&!a.off&&hypot(a.x-b.x,a.y-b.y)<r&&abs((a.z||0)-(b.z||0))<1.2;
const said=id=>S.flag('dlg.'+id);
function walkTo(x,y,done,left=8){if(skipping()){sim=null;snapTo(x,y);if(done)done();return}sim={f:0,r:0,run:0,to:[x,y],done,left}}
const wait=s=>S.cutscene?S.cutscene.wait(s*1000):new Promise(r=>S.after(s*1000,r));   // over at once while a cutscene is skipped
// skip-onfoot: the stretches he only watches are cutscenes (../systems/sign13.js): one tap of Esc / X goes to where they end. While one is
// being skipped, walks arrive at once and waits are over at once, so each script runs straight to its own end
const CUT=(label,skip)=>S.cutscene?S.cutscene.begin({label,skip}):{end(){},skipped:false,guard:p=>p};
const skipping=()=>!!(S.cutscene&&S.cutscene.skipping);
function snapTo(x,y){Object.assign(player,{x,y,z:floorZ(x,y),vx:0,vy:0});camX=x;camY=y;camZ=player.z}
function walkNow(){if(!sim||!sim.to)return;const s=sim;sim=null;snapTo(s.to[0],s.to[1]);if(s.done)s.done()}
// a car door, skipped: out (standing clear of the door's swing, on his feet) or in (out of sight in the seat), the door shut
function rideNow(R_){const i=RIDES.indexOf(R_);if(i<0)return;RIDES.splice(i,1);const n=R_.n,c=R_.c,I=R_.I,me=n===player;c.doorTo=0;c.door=0;
 if(!R_.out){n.off=1;if(!me)n.clip='sit'}
 else{let k=.65;const inBox=q=>BOXES.some(([x0,y0,x1,y1])=>q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1);while(k<1.4&&inBox(CARS.pt(c,I.stand[0]-k,I.stand[1])))k+=.05;const q=CARS.pt(c,I.stand[0]-k,I.stand[1]);
  if(me){Object.assign(player,{h:c.h-PI/2,sitting:false,sitZ:undefined});snapTo(q[0],q[1]);ELI.actor.stand('idle',.01)}else Object.assign(n,{x:q[0],y:q[1],z:floorZ(q[0],q[1]),h:c.h-PI/2,clip:'idle',route:null})}
 R_.then&&R_.then()}
// ---------- pictures ----------
// from over the water, looking at someone in the ring (or anyone, from the middle of the room)
function ringShot(p,d=1.75){const hw=p===who.leonardo?.8:.62;const H=p===player?[player.x,player.y,player.z+1.6]:headOf(p),v=[RC[0]-H[0],RC[1]-H[1]],l=hypot(...v)||1;
 return {eye:[H[0]+v[0]/l*d,H[1]+v[1]/l*d,H[2]+.04],at:[H[0],H[1],H[2]-.1],fov:2*Math.atan(hw/d)}}
// over the listener's shoulder at the speaker, my own (where the talking camera finds no room: out on the pavement)
function overShoulder(s,h){const A=s===player?[player.x,player.y,player.z+1.6]:headOf(s),B=h===player?[player.x,player.y,player.z+1.6]:headOf(h),dx=A[0]-B[0],dy=A[1]-B[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
 const eye=[B[0]-ux*.9+uy*.62,B[1]-uy*.9-ux*.62,B[2]+.1],d=hypot(A[0]-eye[0],A[1]-eye[1]);return {eye,at:[A[0],A[1],A[2]-.12],fov:2*Math.atan(.62/d)}}
// a talk in a loose circle: the picture is from the middle of the circle, so nobody stands between it and the one speaking (those it is
// nearest are put out of it, as in front of every talking camera)
const headAt=p=>{if(p===player)return [player.x,player.y,player.z+1.6];const H=headOf(p);return H[2]-(p.z||0)>1.1?H:[p.x,p.y,(p.z||0)+1.6]};
function groupShot(s,h){const L=ring.who.filter(n=>n!==s&&!n.off);let cx=0,cy=0;for(const n of L){cx+=n.x;cy+=n.y}cx/=L.length||1;cy/=L.length||1;
 if(h&&h!==s){cx=h.x;cy=h.y}   // from the side of the one spoken to, a little past them, so the speaker's face is in it
 const H=headAt(s),dx=cx-s.x,dy=cy-s.y,l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,d=1.75;return {eye:[H[0]+ux*d+uy*.35,H[1]+uy*d-ux*.35,H[2]+.06],at:[H[0],H[1],H[2]-.1],fov:2*Math.atan(.62/d)}}
const seatShot=p=>{const h=(p.seated&&p.seated.h!==undefined?p.seated.h:p.h)+.3,H=headOf(p),d=1.75;return {eye:[H[0]+sin(h)*d,H[1]+cos(h)*d,H[2]+.12],at:[H[0],H[1],H[2]-.12],fov:2*Math.atan(.62/d)}};
const faceShot=(p,d=1.3)=>{const h=p.h,H=headOf(p);return {eye:[H[0]+sin(h)*d,H[1]+cos(h)*d,H[2]+.03],at:[H[0],H[1],H[2]-.07],fov:2*Math.atan(.42/d)}};
// where on the dome a figure is: straight up the band from the middle of the room, over chair i, when the sky has turned to where it is at the cake
function domeAt(i){const a=ringA(i),el=(SKY_BAND+(i===8?3:0))*D2R,d=[cos(a)*cos(el),sin(a)*cos(el),sin(el)];for(let t=1;t<20;t+=.02){const p=[RC[0]+d[0]*t,RC[1]+d[1]*t,1.6+d[2]*t];if(p[2]>domeZ(hypot(p[0]-RC[0],p[1]-RC[1]))-.05)return p}return [RC[0],RC[1],DOMEZ]}
// from where he stands, up at the man with the snake
const skyShot=()=>{const e=[player.x,player.y,1.62],p=domeAt(8);return {eye:e,at:p,fov:1.05}};
// across the water at Vera, over his shoulder
function acrossShot(v){const H=headOf(v),e=[player.x-sin(player.h)*.5+cos(player.h)*.3,player.y-cos(player.h)*.5-sin(player.h)*.3,1.72],d=hypot(H[0]-e[0],H[1]-e[1]);return {eye:e,at:[H[0],H[1],H[2]-.12],fov:2*Math.atan(1.1/d)}}
// ---------- the lights ----------
const LT={dim:1,key:0,amb:1,mist:1};
function lights(dt){for(const k in LT)LIGHT[k]+=(LT[k]-LIGHT[k])*ease(.9,dt);
 // the stars turn a little every time he looks up, and stand where they belong when the cake comes
 if(step==='elysium'||step==='elysium-stairs'||HOUR){LIGHT.sky+=dt*(HOUR&&HOUR.t<1?.016:.0055)}else{LIGHT.sky+=angd(0,LIGHT.sky)*ease(.5,dt)}}
// ---------- who sits where at the cake ----------
const TWELVE=RINGWHO.filter(Boolean);
const behindChair=(i,o=.75,da=0)=>pol(RING+o,ringA(i)+da);
// motion-seat: into and out of a ring chair by the gap beside it (s: which side, -1 or 1), so nobody walks through their own chair: people/seat.js walks on
// to the point in front of the seat, turns them round on their feet and sits them down (hands back to the seat), or gets them up onto that point.
// Inert where the page has no people/seat.js (SEATOK false): then the old way. No chair or seat moved.
const SEATOK=()=>typeof SEAT==='object'&&SEAT.CFG.on;
const gapPts=(i,s)=>[pol(RING+.2,ringA(i)+s*.26).slice(0,2),pol(RING-.42,ringA(i)+s*.14).slice(0,2)];   // outside the ring to just in front of the chair, beside it
const gapSide=(i,toward)=>angd(toward,ringA(i))>=0?1:-1;
function upAndOut(n,toward,then,o={}){const q=n.seated;if(!SEATOK()||!q||q.ring===undefined)return false;const P=gapPts(q.ring,gapSide(q.ring,toward)).reverse();
 return SEAT.stand(n,{then:m=>then(m,P),wait:o.wait})}
function toChair(k,now){const n=who[k],q=seatOf[k];if(!n||n.seated===q)return;n.extras=k==='marina'?['knee']:k==='vera'?['water']:[];
 if(now){sitAt(n,q,'sit');return}
 const r=hypot(n.x-RC[0],n.y-RC[1]),a=atan2(n.y-RC[1],n.x-RC[0]),pts=[];const ar=ringA(RINGWHO.indexOf(k));
 // round outside the ring to behind the chair, then in to the seat
 let d=angd(ar,a);const N=max(1,Math.ceil(abs(d)/.35));for(let j=1;j<=N;j++){const p=pol(max(RING+.95,min(r,6.2)),a+d*j/N);pts.push([p[0],p[1]])}
 // motion-seat: the last of the way round stops at the gap on the near side, then in through it to the front of the seat, round on the feet, and down
 if(SEATOK()){const i=RINGWHO.indexOf(k),s=d>=0?-1:1,P=pts.slice(0,-1);P.push(pol(max(RING+.95,min(r,6.2)),ar+s*.26).slice(0,2),...gapPts(i,s));
  if(SEAT.sit(n,q,{pts:P,wait:.3+random()*1.5,pace:1.0,clip:'sit',direct:2}))return}
 pts.push(behindChair(RINGWHO.indexOf(k),.55).slice(0,2),[q.x,q.y]);
 go(n,pts,m=>{sitAt(m,q,'sitdown');m.idle=0;setTimeout(()=>{if(m.seated===q&&m.clip==='sitdown')m.clip='sit'},1700)},{wait:.3+random()*1.5,face:q.h,pace:1.0})}
// the friends at the cake: each behind the one they spent the evening with
const STANDBY={charlie:[2,.8,.12],darius:[4,.8,-.1],theo:[11,.8,.1],julian:[3,.85,.14],nell:[3,.85,-.12]};
function friendsBehind(now){for(const k in STANDBY){const n=who[k],[i,o,da]=STANDBY[k],p=behindChair(i,o,da),h=atan2(RC[0]-p[0],RC[1]-p[1]);
 if(now)Object.assign(n,{x:p[0],y:p[1],z:0,h,clip:'idle',seated:null,route:null});else go(n,[[p[0],p[1]]],null,{face:h,wait:random()*2})}}
// ---------- the talks that are his to start (E) ----------
const OPTIONAL=[
 {id:'sun-talk-sebastian',p:'sebastian',w:['grant'],name:'Sebastian and Grant',r:2.3},{id:'sun-talk-charlie',p:'charlie',w:['gemma'],name:'Charlie and Gemma'},
 {id:'sun-talk-darius',p:'darius',w:['leonardo'],name:'Darius and Leonardo'},{id:'sun-talk-theo',p:'theo',w:['naomi'],name:'Theo and Naomi'},
 {id:'sun-talk-julian',p:'julian',w:['nell'],name:'Julian'},{id:'sun-talk-aria',p:'aria',name:'Aria'},{id:'sun-talk-scarlett',p:'scarlett',name:'Scarlett'},
 {id:'sun-talk-coralie',p:'coralie',name:'Coralie'},{id:'sun-talk-alexander',p:'alexander',name:'Alexander'},{id:'sun-talk-conrad',p:'conrad',name:'Conrad',r:2.2},
 {id:'sun-talk-regents',p:'brooks',w:['tripp','fitz','hollis'],name:'the Regents',need:()=>REGENTS_IN},
 {id:'sun-talk-bianca',p:'bianca',w:[],name:'Bianca \u00b7 the tape',once:1},
 {id:'sun-charlie-march',p:'charlie',name:'Charlie',at:'elysium-cake',need:()=>said('sun-the-rule')&&!said('sun-friends-go')}];
function nearGuest(){if(busy())return null;for(const g of OPTIONAL){const p=who[g.p];if((g.at||'elysium')!==step||!p||p.route||p.off||g.need&&!g.need())continue;if(g.once&&said(g.id))continue;if(near(p,player,g.r||1.8))return g}return null}
async function talkToGuest(){const g=nearGuest();if(!g)return;const p=who[g.p],list=[p,...(g.w||[]).map(k=>who[k])];
 // activities-away (24 Dec): the lighthouse errand's payoff (spec §4 #9): after her own talk, the next E on Coralie, once
 if(g.id==='sun-talk-coralie'&&said(g.id)&&S.flag('err.light')==='done'&&!said('play-err-light-pay')&&((window.Sign13Data||{}).dialogue||{})['play-err-light-pay'])return talk('play-err-light-pay',list);
 if(said(g.id)){const r=((window.Sign13Data||{}).repeat||{})[g.id];if(r){gather(list);await converse(r);disperse()}return}
 if(g.id==='sun-talk-bianca')return bianca();
 if(g.id==='sun-talk-charlie')return talk(g.id,list,{to:{0:'CHARLIE',4:'CHARLIE'},cue(c){if(c==='charlie-turns'){const ch=who.charlie;ch.back=undefined;ch.h=atan2(who.gemma.x-ch.x,who.gemma.y-ch.y);hold=1;T.look(faceShot(ch,1.5),1.2)}}});
 if(g.id==='sun-talk-regents')return talk(g.id,list,{to:{1:'BROOKS',2:'TRIPP',7:'LEONARDO'},cue(c,l){if(c==='leo-glass')leoGlass(l)}});
 if(g.id==='sun-talk-julian')return talk(g.id,list).then(()=>S.after(10000,()=>{if(!said('sun-the-name'))S.phone.receiveScript('sun-charlie-real')}));
 if(g.id==='sun-talk-alexander')return talk(g.id,list,{cue(c){if(c==='looks-at-watch'){hold=1;T.look(faceShot(who.alexander,1.4),1.0)}}});
 // somebody on a sofa is seen from in front, a little to one side, not over the back of the sofa
 await talk(g.id,list,{shot:(a,b)=>a&&a.seated?seatShot(a):null})}
// Leo goes by the Regents and gives Fitz his empty glass
function leoGlass(l){const L=who.leonardo,F=who.fitz;if(L.route)return;l.pause=max(l.pause||0,2600);const home=[L.x,L.y,L.h];hold=1;
 const p=[F.x+(RC[0]-F.x)*.12,F.y+(RC[1]-F.y)*.12];go(L,[p],n=>{F.extras=['tumbler'];L.extras=[];setTimeout(()=>go(L,[[home[0],home[1]]],m=>{m.back=home[2];m.clip='talk'}),900)},{pace:1.4})}
// the present: the tape goes from his hand to hers
let TAPE=null;
async function bianca(){const b=who.bianca;TAPE=grip(player,TAPEG,{size:1});
 await talk('sun-talk-bianca',[b,who.g2],{to:{},stay:1,line:null,cue(){}});
 ungrip(TAPE);TAPE=grip(b,TAPEG,{size:1});setTimeout(()=>{ungrip(TAPE);TAPE=null},6000);
 disperse([RC[0],RC[1]]);S.goal()}
// ---------- Vera, across the water ----------
function veraAcross(){if(said('sun-talk-vera')||busy())return;const v=who.vera,d=hypot(v.x-player.x,v.y-player.y);if(d<5||d>11)return;
 const a1=atan2(player.y-RC[1],player.x-RC[0]),a2=atan2(v.y-RC[1],v.x-RC[0]);if(abs(angd(a1,a2))<2.2)return;
 const want=atan2(v.x-player.x,v.y-player.y);if(abs(angd(camYaw,want))>.55)return;
 // only with nobody standing in the way
 for(const c of chars){if(c===v||c===player||c.off)continue;const t=clamp(((c.x-player.x)*(v.x-player.x)+(c.y-player.y)*(v.y-player.y))/(d*d),0,1);if(t>.05&&t<.95&&hypot(player.x+(v.x-player.x)*t-c.x,player.y+(v.y-player.y)*t-c.y)<.4)return}
 // she looks over, and lifts her glass about an inch
 cine=true;const g=v.h;v.h=want+PI;v.clip='glass';T.begin(follow());T.look(acrossShot(v),1.6);const cs=CUT('vera-across');
 S.dialogue.play('sun-talk-vera',{onLine(){}}).then(()=>wait(1.8)).then(()=>{setTimeout(()=>{v.back=g},1500);cine=false;cs.end();T.end(follow)})}
// ---------- the steps ----------
let REGENTS_IN=false;
function enter(id,first){step=id;showTip('');if(first)where(id);
 if(id==='elysium')return arrive();
 if(id==='elysium-cake')return cake();
 if(id==='elysium-stairs')return stairs()}
function place_(x,y,h){Object.assign(player,{x,y,z:floorZ(x,y),h,vx:0,vy:0});camX=x;camY=y;camZ=player.z;camYaw=h;camPitch=.12}
// opened at a later step: everything as it would be by then
function where(id){if(id==='elysium')return;
 regentsIn(true);imogenStays();
 if(id==='elysium-cake'){place_(-1.6,5.6,.3)}
 if(id==='elysium-stairs'){friendsGone(true);CAKE=2;roamAgain(true);for(const k of TWELVE)if(!['vera','marina'].includes(k))who[k].seated=who[k].seated&&who[k].seated.ring!==undefined?null:who[k].seated;place_(3.2,6.2,.9)}}
// 8:00. At the kerb, the valet has his key; the curtain, Imogen with the list, and the Regents in front of her
function arrive(){const e=CARS.by.eli;place_(START[0],START[1],-.25);camPitch=.1;camD=3.2;
 if(said('sun-door')){regentsIn(true);imogenStays();return}
 // he has just pulled up: out of his car on the road side; the valet comes round for the key and takes the car's place in his head
 const q=CARS.pt(e,...CARS.INOUT.porsche.stand);place_(q[0],q[1],e.h-PI/2);camX=q[0];camY=q[1]-.4;camYaw=-.75;camPitch=.16;camD=4.2;
 // transitions (SU4): the first picture is Capricorn's last, the same framing of the same car (TAILCAM): close behind the Porsche, its lamps
 // on, him in the seat; it holds, then the camera comes round to the road side as he switches off and gets out (arriveStep)
 ARRIVE={t:0,e};e.tail=.35;player.sitting=true;sim=null;ELI.actor.stand('sit',.01);rideAt({n:player,c:e,I:CARS.INOUT.porsche,out:true},1);free=tailCam(e);
 const cs=CUT('arrive',()=>{arriveEnd();const R_=RIDES.find(r=>r.n===player);if(R_)rideNow(R_)});   // skip-onfoot: skipped, he is out of his car on his feet, the door shut
 ARRIVE.go=()=>ride(player,e,true,()=>{cs.end();const v=who.valet,b=[v.x,v.y,v.h];go(v,[[e.x-2.7,K0+.25],[e.x-2.75,e.y-1.4],[q[0]-.9,q[1]-.25]],n=>{n.back=atan2(player.x-n.x,player.y-n.y);
  setTimeout(()=>go(n,[[e.x-2.75,e.y-1.4],[e.x-2.7,K0+.25],[b[0],b[1]]],m=>{m.back=b[2]},{pace:1.0}),2200)},{pace:1.25});S.mission.objective(null)});
 if(cs.skipped)arriveEnd()}
// transitions (SU4): Capricorn's hand-over framing, in the car's own terms (../routes/capricorn/story.js TAILCAM has the same numbers)
const TAILCAM={back:4.6,up:1.55,ahead:6,at:.85,f:40};
function tailCam(c){const f=[sin(c.h),cos(c.h)],T=TAILCAM;return {eye:[c.x-f[0]*T.back,c.y-f[1]*T.back,ZR_+T.up],at:[c.x+f[0]*T.ahead,c.y+f[1]*T.ahead,ZR_+T.at],fov:T.f*PI/180}}
let ARRIVE=null;
// held until the page is shown (the picture is the one handed over); 0.7 s, then 1.9 s round to the walking camera behind him on the road side;
// the door opens and he gets out as it comes round
function arriveStep(dt){const A=ARRIVE;if(!A)return;const J=S&&S.join;if(J&&J.arriving&&!J.released)return;A.t+=dt;
 if(A.t>1.0&&A.go){const g=A.go;A.go=null;A.e.tail=0;g()}
 const q=sm_(.7,2.6,A.t),T=tailCam(A.e);free=null;const w=walkCam(),L=(a,b)=>a.map((v,i)=>mix(v,b[i],q));
 free={eye:L(T.eye,w.eye),at:L(T.at,w.at),fov:mix(T.fov,w.fov,q)};if(q>=1)arriveEnd()}
// over (or skipped): the walking camera, and he is getting out (or out)
function arriveEnd(){const A=ARRIVE;if(!A)return;ARRIVE=null;free=null;A.e.tail=0;if(A.go){const g=A.go;A.go=null;g()}}
function imogenStays(){Object.assign(who.imogen,{x:-.95,y:-.65,h:PI*.85})}
// the Regents go in through the curtain and stand along the aquarium
const RSPOT={brooks:[8.45,182],tripp:[8.4,190],fitz:[8.35,198],hollis:[8.45,174]};
function regentsIn(now){REGENTS_IN=true;for(const k in RSPOT){const n=who[k],[r,a]=RSPOT[k],p=pol(r,a*D2R),h=atan2(p[0]-RC[0],p[1]-RC[1])+(k==='brooks'?0:PI);
  if(now){Object.assign(n,{x:p[0],y:p[1],z:0,h,route:null,clip:k==='brooks'?'idle':'stand'});continue}
  const t=pol(6.7,214*D2R),u=pol(7.4,200*D2R);go(n,[[n.x*.3,-.6],[0,.35],[0,1.6],[0,2.9],[-1.3,4.2],[t[0],t[1]],[u[0],u[1]],[p[0],p[1]]],m=>{m.clip=k==='brooks'?'idle':'stand'},{face:h,wait:{hollis:0,tripp:.6,brooks:1.2,fitz:1.8}[k],pace:1.05})}}
async function door(){const L=[who.imogen,who.hollis,who.tripp,who.brooks,who.fitz];
 await talk('sun-door',L,{to:{0:'IMOGEN',2:'IMOGEN',3:'IMOGEN',4:'IMOGEN',8:'ELI',11:'ELI'},cue(c,l){
  if(c==='eli-arrives'){hold=1;const I=headOf(who.imogen);T.look({eye:[player.x+.35,player.y-.5,1.68],at:[I[0],I[1],I[2]-.1],fov:.85},1.4)}
  if(c==='the-regents'){hold=1;const H=headOf(who.tripp);T.look({eye:[H[0]-1.2,H[1]+1.7,1.62],at:[H[0]+.4,H[1]-.2,1.45],fov:.9},1.3);for(const k of ['tripp','brooks','hollis','fitz'])who[k].back=atan2(0-who[k].x,.2-who[k].y)}},toward:[0,3]});
 regentsIn(false);setTimeout(imogenStays,4000)}
// 9:30. The lights go down, the cake, the twelve round the water; he stands in the gap between Marina's chair and Aria's
let CAKE_ON=false,CAKECS=null;
function cake(){CAKE=1;LT.dim=.3;LT.key=1.6;LT.amb=.55;LT.mist=1.6;S.mission.objective(null);
 for(const k of TWELVE)toChair(k,step!=='elysium-cake'||!S.mission.here);
 friendsBehind(false);who.g2.back=undefined;go(who.g2,[pol(5.3,62*D2R).slice(0,2)],null,{face:PI*1.1});
 if(TAPE){ungrip(TAPE);TAPE=null}}
function cakeReady(){return hypot(player.x-ELISPOT.x,player.y-ELISPOT.y)<1.3}
async function cakeTalk(){if(CAKE_ON)return;CAKE_ON=true;cine=true;
 // skip-onfoot: the cake, the name and the rule are one cutscene; skipped, the ring breaks up, the lights come part way back and the friends gather
 const cs=CAKECS=CUT('cake',()=>{walkNow()});
 // everyone still on the way sits down; he takes his place in the gap
 for(const k of TWELVE){const n=who[k];if(n.seated!==seatOf[k]){n.route=null;sitAt(n,seatOf[k],'sit')}}
 walkTo(ELISPOT.x,ELISPOT.y,()=>{},3);await wait(1.2);sim=null;Object.assign(player,{x:ELISPOT.x,y:ELISPOT.y,h:ELISPOT.h,vx:0,vy:0});
 const R=[player,...TWELVE.map(k=>who[k])];const shot=s=>ringShot(s);
 const WIDE_=()=>({eye:[...pol(1.4,ringA(13)-.25,1.85)],at:[BTAB.x,BTAB.y,.55],fov:.95});
 cine=false;
 await talk('sun-cake',R,{shot,stay:1,cue(c,l){if(c==='the-cake'){hold=1;T.look(WIDE_(),2.2)}if(c==='they-laugh'){hold=1;T.look({eye:[...pol(1.0,ringA(2),1.5)],at:[...pol(RING,ringA(10),1.1)],fov:1.1},1.6)}}});
 ring=null;
 await talk('sun-the-name',R,{shot,stay:1,cue(c,l){
  if(c==='naomi-looks-up'){hold=1;T.look(ringShot(who.naomi,2.2),1.2);LT.dim=.22;for(const k of TWELVE)who[k].pit=-.25}
  if(c==='the-ceiling'){hold=1;l.pause=max(l.pause||0,3600);T.look(skyShot(),2.6)}
  if(c==='eli-looks-at-vera'){hold=1;for(const k of TWELVE)who[k].pit=0;T.look(ringShot(who.vera,2.0),1.4)}}});
 for(const k of TWELVE)who[k].pit=0;ring=null;
 await talk('sun-the-rule',R,{shot,stay:1,cue(c,l,sk){
  if(c==='beside-him'){hold=1;const M=headOf(who.marina);T.look({eye:[player.x+(RC[0]-player.x)*.33,player.y+(RC[1]-player.y)*.33,1.2],at:[M[0],M[1],M[2]-.25],fov:.8},1.4)}
  if(c==='the-coats'){if(sk){COATSOFF=true;return}l.pause=max(l.pause||0,9500);coats()}}});
 disperse([RC[0],RC[1]+4]);cine=false;CAKE=2;cs.end();
 // the lights come part of the way back; the friends have twenty minutes to make the gate
 LT.dim=.62;LT.key=.7;LT.amb=.8;LT.mist=1.2;S.time.advanceTo('21:40');friendsGather();roamAgain(false,['gemma'])}
// Aria takes the coats off the thirteenth chair and puts them on Leonardo; he goes to sit down; "Not yet."
function coats(){const A=who.aria,ia=0,ic=8,il=4;
 const arc=(a0,a1,r=3.28)=>{const P=[],N=10;for(let j=1;j<=N;j++){const p=pol(r,a0+angd(a1,a0)*j/N);P.push([p[0],p[1]])}return P};
 // motion-seat: she gets up onto the front of her chair (people/seat.js) and goes round inside the ring from there; else as before
 const goA=(f,ms)=>{if(SEATOK()&&A.seated&&SEAT.stand(A,{then:f}))return;A.clip='standup';A.idle=0;A.seated=null;setTimeout(f,ms)};
 goA(()=>{const p0=pol(3.28,ringA(ia));go(A,[[p0[0],p0[1]],...arc(ringA(ia),ringA(ic)-.12,3.28),behindChair(ic,-.25).slice(0,2)],n=>{COATSOFF=true;n.extras=[];
  go(n,[...arc(ringA(ic),ringA(il)+.12,3.28),pol(3.3,ringA(il)).slice(0,2)],m=>{const L=who.leonardo;L.coat=makeCoat('m','leonardo',[.07,.07,.09]);m.back=atan2(L.x-m.x,L.y-m.y)},{pace:1.7})},{pace:1.7})},700);
 const T_=T.cam;T.look({eye:[...pol(1.2,ringA(13)+.3,1.8)],at:[...pol(RING,ringA(ic),.8)],fov:1.25},2.5);
 // he takes a step toward the empty chair
 setTimeout(()=>{if(CAKECS&&CAKECS.skipped)return;const p=pol(RING-.15,ringA(13)-.35);walkTo(p[0],p[1],()=>{},2)},6200)}
// twenty to ten: the friends by the way out; Elliot Marsh is here
const FRIENDS=['darius','charlie','julian','sebastian','theo'];
function friendsGather(){const spots={darius:[6.0,258],charlie:[6.4,250],julian:[5.6,266],sebastian:[6.5,264],theo:[5.9,274],elliot:[6.7,272],gemma:[6.6,245]};
 const s=who.sebastian;s.clip='standup';s.idle=0;s.seated=null;
 for(const k in spots){const n=who[k],[r,a]=spots[k],p=pol(r,a*D2R),h=atan2(pol(6.1,262*D2R)[0]-p[0],pol(6.1,262*D2R)[1]-p[1]);
  if(k==='elliot'){Object.assign(n,{off:0,x:p[0],y:p[1],z:0,h,clip:'stand'});continue}
  if(k==='gemma'&&upAndOut(n,a*D2R,(m,P)=>go(m,[...P,[p[0],p[1]]],null,{face:h}),{wait:.8}))continue;   // motion-seat: up and out by the gap
  if(k==='gemma'){setTimeout(()=>{n.seated=null;n.clip='standup';n.idle=0;setTimeout(()=>go(n,[behindChair(2,.6).slice(0,2),[p[0],p[1]]],null,{face:h}),1500)},800);continue}
  setTimeout(()=>go(n,[[p[0],p[1]]],null,{face:h}),k==='sebastian'?1800:0)}
 S.mission.objective('Your friends \u00b7 by the way out, before they go for the gate')}
async function friendsGo(){cine=true;const L=[...FRIENDS,'gemma','elliot'].map(k=>who[k]);
 await talk('sun-friends-go',L,{to:{1:'DARIUS',2:'CHARLIE',3:'ELI',4:'JULIAN',5:'SEBASTIAN',6:'DARIUS',8:'ELLIOT',10:'ELLIOT'},shot:(a,b)=>groupShot(a,b),cue(c){if(c==='elliot-is-here'){hold=1;T.look(groupShot(who.elliot,player),1.1)}},toward:[0,2.6]});
 cine=false;friendsGone(false);S.mission.objective('Elysium \u00b7 the evening goes on')}
function friendsGone(now){const out=[[0,4.0],[0,2.7],[0,1.2],[0,.35],[0,-.8],[-2.5,-2.6],[-6,-3.0]];
 for(const k of [...FRIENDS,'elliot']){const n=who[k];if(now){n.off=1;continue}const p=[n.x,n.y];go(n,[[p[0]*.6,p[1]*.7+1],...out],m=>{m.off=1},{wait:random()*2.2,pace:1.2})}
 if(now){Object.assign(who.gemma,{x:pol(5.6,300*D2R)[0],y:pol(5.6,300*D2R)[1],seated:null,clip:'glass'});who.nell.off=1}
 else go(who.nell,[[0,4.0],[0,2.7],[0,1.2],[0,.35],[0,-.8],[-2.5,-2.6],[-6,-3.0]],m=>{m.off=1},{wait:3.5,pace:1.1});
 if(!now)S.after(6000,()=>{if(step==='elysium-cake')hour()})}
// after the cake: the ring breaks up; people go back to where they were standing
const ROAM={};
function roamAgain(now,skip=[]){for(const n of TWELVE.map(k=>who[k])){if(!ROAM[n.id]||n.off||skip.includes(n.id))continue;const r=ROAM[n.id];if(n.id==='vera'||n.id==='marina')continue;
 if(now||!n.seated){Object.assign(n,{x:r.x,y:r.y,z:r.z,h:r.h,seated:r.seated,clip:r.clip,route:null,extras:r.extras});continue}
 const q=n.seated;
 // motion-seat: up onto the front of the chair, out by the gap on the side they go, and back to where they were (sitting down there properly if it is a seat)
 if(upAndOut(n,r.seated?angOf(r.seated.x,r.seated.y):angOf(r.x,r.y),(m,P)=>{if(r.seated&&r.seated.h!==undefined&&SEAT.sit(m,r.seated,{pts:P,clip:r.clip,pace:.9}))return;go(m,[...P,[r.x,r.y]],k=>{k.clip=r.clip},{face:r.h,pace:.9})},{wait:1.6+random()*2.5}))continue;
 n.clip='standup';n.idle=0;setTimeout(()=>{n.seated=null;if(r.seated){sitAt(n,r.seated,r.clip);return}go(n,[behindChair(q.ring,.6).slice(0,2),[r.x,r.y]],m=>{m.clip=r.clip},{face:r.h,pace:.9})},1600+random()*2500)}
 who.leonardo.coat=null}
// ---------- the hour, twenty to ten to twenty to eleven, played through in the room ----------
// The clock runs on a minute at a time; the stars go round the dome; the candles in the water burn down and go out one by one; the guests thin out
// through the curtain (Aria to her car, which is gone from the kerb after); Marina goes out to wait by hers; Vera goes up the stairs and sits. Then the stairs.
let HOUR=null,ARIA_CAR=true;
const LEAVERS=[['g4',.06],['g5',.09],['aria',.2],['g7',.28],['g6',.31],['alexander',.4],['g8',.48],['grant',.56],['g3',.62],['marina',.72]];
const OUTWAY=[[0,4.0],[0,2.7],[0,1.2],[0,.35],[0,-.8]];
function hour(now){HOUR={t:now?1:0,dur:84,m:0,gone:new Set()};S.mission.objective('Elysium \u00b7 the party goes on; Vera is still here');
 if(now){for(const [k] of LEAVERS)leaveRoom(who[k],1);veraUp(1);LIGHT.burn=1;LT.key=.2;ARIA_CAR=false}
 // skip-onfoot: the hour is a cutscene he can walk about in; skipped, it is twenty to eleven, the guests have gone, the candles are out and Vera sits on the stairs
 else HOUR.cut=CUT('hour',()=>{const H=HOUR;if(!H||H.t>=1)return;H.t=1;for(const [k] of LEAVERS){H.gone.add(k);leaveRoom(who[k],1)}H.vera=1;veraUp(1);LIGHT.burn=1;LT.key=.2;ARIA_CAR=false;S.time.advanceTo('22:40');H.cut.end()})}
function hourStep(dt){const H=HOUR;if(!H)return;if(!who.aria.off)ARIA_CAR=true;else if(camY>2.5)ARIA_CAR=false;if(H.t>=1)return;H.t=min(1,H.t+dt/H.dur);const t=H.t,m=Math.floor(t*60+1e-6);if(t>=1&&H.cut)H.cut.end();
 if(m>H.m){H.m=m;const q=21*60+40+m;S.time.advanceTo(String(q/60|0).padStart(2,'0')+':'+String(q%60).padStart(2,'0'))}
 LIGHT.burn=t;LT.key=.7*(1-.72*t);
 for(const [k,at] of LEAVERS)if(t>=at&&!H.gone.has(k)){H.gone.add(k);leaveRoom(who[k])}
 if(t>=.8&&!H.vera){H.vera=1;veraUp()}}
// somebody leaving: up out of their chair if they are in one, round to the passage and out through the curtain; Marina to her car
function leaveRoom(n,now){if(!n||n.off)return;const her=n===who.marina,spot=[6.3,-3.85],end=her?[[1.2,-1.9],spot]:[[-2.5,-2.7],[-9,-3.2]];
 const done=m=>{if(her){Object.assign(m,{h:-PI/2-.35,back:undefined,clip:'stand',extras:[]})}else m.off=1};
 if(now){if(her){Object.assign(n,{x:spot[0],y:spot[1],z:0,seated:null,route:null,extras:[]});done(n)}else n.off=1;return}
 const walk=()=>{const r=hypot(n.x-RC[0],n.y-RC[1]),a=atan2(n.y-RC[1],n.x-RC[0]),P=[];let d=angd(270*D2R,a);const N=max(1,Math.ceil(abs(d)/.4)),rr=max(RING+.9,min(r,6.5));
  for(let j=1;j<=N;j++)P.push(pol(rr,a+d*j/N).slice(0,2));go(n,[...P,...OUTWAY,...end],done,{pace:1.05,wait:.2})};
 if(n.seated&&upAndOut(n,270*D2R,(m,P)=>go(m,P,walk,{pace:1.0})))return;   // motion-seat: up onto the front of the chair, out by the gap beside it, then on
 if(n.seated){n.clip='standup';n.idle=0;setTimeout(()=>{n.seated=null;walk()},1500)}else walk()}
// Vera from her chair to the foot of the stairs, up them, and down onto a step over the water
function veraUp(now){const v=who.vera,t=treadAt(VSTAIR,STR0+.62),h=atan2(RC[0]-t.x,RC[1]-t.y)-.55,sit=()=>{v.extras=[];Object.assign(v,{x:t.x,y:t.y,z:t.z-.45,h,h0:h,ghost:1,seated:{x:t.x,y:t.y,z:t.z-.45,h},route:null});v.clip=now?'sit':'sitdown';v.idle=0;if(!now)setTimeout(()=>{if(v.clip==='sitdown')v.clip='sit'},1700)};
 if(now)return sit();
 const P=[];const a1=t.a;for(let i=0;i<=8;i++){const a=ST0-.05+(a1-ST0+.05)*i/8;P.push(pol(i?STR0+.62:7.3,a).slice(0,2))}
 if(upAndOut(v,20*D2R,(m,Q)=>HOUR&&HOUR.cut&&HOUR.cut.skipped?sit():go(m,[...Q,pol(6.4,20*D2R).slice(0,2),pol(6.9,345*D2R).slice(0,2),...P],sit,{pace:.8})))return;   // motion-seat: up and out by the gap
 v.clip='standup';v.idle=0;setTimeout(()=>{if(HOUR&&HOUR.cut&&HOUR.cut.skipped)return;v.seated=null;go(v,[behindChair(5,.6).slice(0,2),pol(6.4,20*D2R).slice(0,2),pol(6.9,345*D2R).slice(0,2),...P],sit,{pace:.8})},1500)}
// 10:40. Vera on the stairs, over the water; he sits down one step below her
const VSTAIR=11,ESTAIR=9;
const treadAt=(i,r)=>{const a_=ST0+(i-.5)/STN*((ST1-ST0+4*PI)%(2*PI));return {x:pol(r,a_)[0],y:pol(r,a_)[1],z:STZ*i/STN,a:a_}};
function stairs(){CAKE=2;LT.dim=.72;LT.amb=.85;LT.mist=1.3;
 if(!HOUR||HOUR.t<1)hour(true);   // opened at this step: the hour has passed already
 S.mission.objective(null)}
let SEATED=false;
async function veraStairs(){cine=true;const v=who.vera,t=treadAt(ESTAIR,STR0+.4),h=atan2(RC[0]-t.x,RC[1]-t.y)-.65;
 // skip-onfoot: the stairs are one cutscene; skipped, she has gone out through the curtain and he is on his feet, for the kerb
 const cs=CUT('stairs',()=>{walkNow()});
 walkTo(t.x,t.y,()=>{},3);await wait(1.0);sim=null;
 player.slide={x0:player.x,y0:player.y,x1:t.x,y1:t.y,k:0};Object.assign(player,{h,vx:0,vy:0,sitZ:t.z-.45});player.sitting=true;ELI.actor.play('sitdown',{in:.2,then:'sit'});SEATED=true;
 await wait(1.6);
 const two=()=>{const V=headOf(v),E=[player.x,player.y,player.z+1.15],m=[(V[0]+E[0])/2,(V[1]+E[1])/2,(V[2]+E[2])/2],o=[RC[0]-m[0],RC[1]-m[1]],l=hypot(...o);return {eye:[m[0]+o[0]/l*2.1,m[1]+o[1]/l*2.1,m[2]+.1],at:[m[0],m[1],m[2]-.1],fov:.62}};
 cine=false;
 await talk('sun-vera-stairs',[v],{letterbox:true,stay:1,cue(c,l,sk){
  if(c==='the-water'){hold=1;const p=pol(8.25,ST0+14*D2R);T.look({eye:[player.x+(RC[0]-player.x)*.15,player.y+(RC[1]-player.y)*.15,player.z+1.3],at:[p[0],p[1],.02],fov:.75},2.0)}
  if(c==='the-sleeve'){hold=1;T.look(two(),1.4)}
  if(c==='vera-goes-down'&&sk){Object.assign(v,{seated:null,route:null,then:null,off:1});return}
  if(c==='vera-goes-down'){l.pause=max(l.pause||0,5200);hold=1;veraDown()}}});
 if(cs.skipped&&!v.off)Object.assign(v,{seated:null,route:null,then:null,off:1});
 // he stands; the curtain is where she went
 ELI.actor.play('standup',{in:.2,then:'idle'});player.slide={x0:player.x,y0:player.y,x1:player.x+(RC[0]-player.x)*.04,y1:player.y+(RC[1]-player.y)*.04,k:0,up:1};SEATED=false;
 disperse([0,2.6]);cs.end();S.mission.objective('Outside \u00b7 the kerb')}
function veraDown(){const v=who.vera,P=[];const a0=angOf(v.x,v.y);v.seated=null;v.clip='standup';v.idle=0;
 for(let i=1;i<=6;i++){const a=a0-(a0-ST0+2*PI)%(2*PI)*i/6,p=pol(STR0+.55,a);P.push([p[0],p[1]])}
 P.push(pol(6.6,300*D2R).slice(0,2),[1.2,3.6],[0,2.8],[0,1.0]);
 setTimeout(()=>go(v,P,n=>{n.back=atan2(player.x-n.x,player.y-n.y);setTimeout(()=>go(n,[[0,.3],[0,-.8],[-3.2,-2.9],[-8,-3.2]],m=>{m.off=1},{pace:1.1}),1500)},{pace:.95}),1300);
 T.look({eye:[...pol(STR0-1.6,(ST0+ST1)/2-.2,2.4)],at:[0,2.4,1.2],fov:1.0},3.5)}
// ---------- in and out of a car through its door (as Leo's people do: routes/leo/doors.js rideStep) ----------
// k 0: standing behind the open door, 1: in the seat. The door opens, they turn their back to the seat and sit down into it and swing round to face
// ahead (or the other way, getting out), and the door shuts. Inside, behind the dark glass, they are not drawn.
const RIDES=[];
// motion-entry: one thing after another, as people do it, and no spin into the seat (was: slid from the door to the seat on a straight line while
// turned through a quarter turn and back, the door opening round them where they stood). In (R_.ph): to the spot behind the door's sweep
// (doorWaitPt), a turn to the handle, the door opens; once it is well open a step into the gap, the back turned to the seat on the feet (motion.js
// steps the turn), back and down into it (sitdown), the legs swung in to face ahead, and only then does the door shut. Out: the door opens and they
// wait in the seat; legs out, up out of it (standup), facing out; a step out past the door's swing, and it shuts. Door speed and size are the car's.
const doorWaitPt=c=>{const I=CARS.INOUT[c.name];return CARS.pt(c,I.stand[0]-.05,I.stand[1]-.8)};
const seatK=(k,out)=>{const turn=out?1:sm_(0,.28,k),swing=sm_(.7,1,k);return {m:sm_(.25,.72,k),sit:sm_(.22,.62,k),lift:sm_(.32,.78,k),turn:turn-swing}};
function ride(n,c,out,then){const R_={n,c,out,t:0,dur:2.1,then,I:CARS.INOUT[c.name],ph:out?'open':'to'};RIDES.push(R_);n.off=0;n.route=null;n.ghost=1;
 if(out){c.doorTo=1;if(n===player){player.sitting=true;sim=null;ELI.actor.stand('sit',.01)}else n.clip='sit';rideAt(R_,1);return}
 if(n===player){sim=null;player.sitting=true;player.sitZ=undefined}else n.clip='idle';R_.walk=0}
const sm_=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const angW=a=>atan2(sin(a),cos(a));
function rideAt(R_,k){const c=R_.c,I=R_.I,[x0,y0]=R_.p0||CARS.pt(c,...I.stand),[x1,y1]=CARS.pt(c,I.seat[0],I.seat[1]),[sx,sy]=CARS.pt(c,...I.stand),g=seatK(k,R_.out);
 // the last few centimetres from where the step ended to the spot are taken up during the turn
 const b=R_.out?1:sm_(0,.2,k),bx=mix(x0,sx,b),by=mix(y0,sy,b),x=mix(bx,x1,g.m),y=mix(by,y1,g.m),h=c.h-PI/2*g.turn+(R_.out?0:angW((R_.h0??c.h)-c.h)*(1-sm_(0,.2,k))),z=ZR_+I.seat[2]*g.lift;
 const n=R_.n;if(n===player){Object.assign(player,{x,y,h,vx:0,vy:0,sitZ:z})}else Object.assign(n,{x,y,z,h})}
// a few steps to a spot: the player by hand here (he is 'sitting' for the scene all through, so no keys and no push out of the car's box),
// at a walk that speeds up and brakes onto the spot, facing where he goes (motion.js puts the steps under him); anyone else by their own go()
function rideWalk(R_,to,next,dt){const n=R_.n;
 if(n!==player){if(R_.walk===to)return;R_.walk=to;if(hypot(n.x-to[0],n.y-to[1])<.08){R_.ph=next;return}go(n,[to],()=>{if(R_.walk===to)R_.ph=next},{pace:1});return}
 if(R_.walk!==to){R_.walk=to;R_.v=0}const dx=to[0]-n.x,dy=to[1]-n.y,d=hypot(dx,dy);
 if(d<.02){R_.ph=next;R_.v=0;return}
 R_.v=min(1.1,R_.v+1.6*dt,sqrt(2*1.4*d));const st=min(d,R_.v*dt);n.x+=dx/d*st;n.y+=dy/d*st;if(d>.15)n.h+=clamp(angW(atan2(dx,dy)-n.h),-5*dt,5*dt);player.vx=player.vy=0}
function rideStep(dt){for(let i=RIDES.length-1;i>=0;i--){const R_=RIDES[i],n=R_.n,c=R_.c,I=R_.I,me=n===player,pos=()=>[n.x,n.y];
 if(R_.ph==='to'){if(!R_.to)R_.to=doorWaitPt(c);rideWalk(R_,R_.to,'face',dt);continue}
 if(R_.ph==='face'){if(!R_.faceT){R_.faceT=1e-6;c.doorTo=1}R_.faceT+=dt;const [hx,hy]=CARS.pt(c,-.92,-.42),want=atan2(hx-n.x,hy-n.y),d=angW(want-n.h);n.h+=clamp(d,-5*dt,5*dt);if(me){player.vx=player.vy=0}
  if(c.door>.75&&R_.faceT>.35){R_.ph='step';R_.walk=0}continue}
 if(R_.ph==='step'){if(!R_.st)R_.st=CARS.pt(c,...I.stand);rideWalk(R_,R_.st,'seat',dt);if(R_.ph==='seat'){R_.p0=pos();R_.h0=n.h;R_.t=0}continue}
 if(R_.ph==='open'){rideAt(R_,1);if(c.door>.75){R_.ph='seat';R_.t=0}continue}
 if(R_.ph==='seat'){R_.t+=dt;const q=sm_(0,1,R_.t/R_.dur),k=R_.out?1-.75*q:q;
  // the clip that bends him into the seat (or up out of it) starts as the body goes down (or up)
  if(!R_.clip&&(R_.out?k<.66:k>.2)){R_.clip=1;if(me)ELI.actor.play(R_.out?'standup':'sitdown',{in:.2,then:R_.out?'idle':'sit'});else{n.clip=R_.out?'standup':'sitdown';n.idle=0}}
  rideAt(R_,k);
  if(R_.t>=R_.dur){if(R_.out){if(me){player.sitZ=undefined}else n.clip='idle';R_.ph='clear';R_.walk=0}
   else{if(!me)n.clip='sit';R_.ph='shut'}}continue}
 if(R_.ph==='clear'){if(!R_.cl){let k=.65;const inBox=q=>BOXES.some(([x0,y0,x1,y1])=>q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1);while(k<1.4&&inBox(CARS.pt(c,I.stand[0]-k,I.stand[1])))k+=.05;R_.cl=CARS.pt(c,I.stand[0]-k,I.stand[1])}   // out past the door's swing, and past the car's blocking box (else the push out of it is a snap once he is on his feet)
 rideWalk(R_,R_.cl,'shut',dt);continue}
 if(R_.ph==='shut'){R_.ph='closing';c.doorTo=0;try{window.Sound13&&Sound13.door&&Sound13.door('close',{})}catch(e){}R_.close=R_.out?.5:.7;continue}
 if((R_.close-=dt)<=0){RIDES.splice(i,1);if(!R_.out)n.off=1;else if(me){player.sitting=false;player.sitZ=undefined;player.z=floorZ(player.x,player.y)}R_.then&&R_.then()}}}
// outside: Marina by the silver car
async function marina(){cine=true;const m=who.marina;m.h=atan2(player.x-m.x,player.y-m.y);cine=false;
 // skip-onfoot: the talk and her getting into her car are one cutscene; skipped, she is in her car with its lamps on and he has his feet back
 const c=CARS.by.marina,cs=CUT('marina',()=>{const R_=RIDES.find(r=>r.n===m);if(R_)rideNow(R_);else if(!m.off){Object.assign(m,{route:null,then:null,off:1});c.tail=1;T.end(follow);cine=false;cs.end()}});
 if(!said('sun-marina'))await talk('sun-marina',[m],{stay:1,shot:(a,b)=>overShoulder(a,b)});
 disperse([CARS.by.eli.x,CARS.by.eli.y]);
 if(cs.skipped){if(!m.off){Object.assign(m,{route:null,then:null,off:1});c.tail=1}cine=false;cs.end();S.mission.objective('Follow Marina \u00b7 your car, the driver\u2019s door');return}
 // she gets in her car; her lamps come on
 const sp=doorWaitPt(c);   // motion-entry: to behind her door's sweep (ride opens it, then she steps in)
// the picture watches her go round to the road side and in through her door, then gives him back his feet
 cine=true;T.begin(follow());T.look({eye:[c.x+3.6,c.y-3.3,1.55],at:[c.x+.2,c.y-.8,.85],fov:.95},2.0);
 go(m,[[c.x+2.9,K0+.2],[c.x+2.9,c.y-1.5],sp],n=>{ride(n,c,false,()=>{c.tail=1;T.end(follow);cine=false;cs.end()})},{pace:1.1});
 S.mission.objective('Follow Marina \u00b7 your car, the driver\u2019s door')}
// she pulls out past his car and goes west down the street; the picture is from behind his car, her red lamps ahead in it
let DRIVE=null;
function leave(){cine=true;const c=CARS.by.marina,e=CARS.by.eli;c.tail=1;
 // skip-onfoot: skipped, he is in his car and the next page comes at once (the same join)
 let gone=false;const next=()=>{if(gone)return;gone=true;cs.end();Object.assign(S.join,{focus:[.5,.56],push:1.25,secs:3});S.goal()};
 const cs=CUT('leave',()=>{const R_=RIDES.find(r=>r.n===player);if(R_)rideNow(R_);else next()});
 // he gets into his own car through its door; when it shuts she pulls out, and the picture is from behind his car, down the street after her lamps
 T.begin(follow());T.look({eye:[e.x+3.4,e.y-2.6,1.5],at:[e.x-.3,e.y-.9,.9],fov:.85},1.6);
 ride(player,e,false,()=>{DRIVE={t:0,x0:c.x,y0:c.y};T.look({eye:[e.x+2.3,K0+.5,1.3],at:[e.x-14,e.y-1.9,.75],fov:.72},2.2);
  if(cs.skipped)next();else wait(5.2).then(next)})}
// motion-cars: she drives it out as a car (../routes/shared/carpath.js, in a frame of y along and x across, so its heading is the street's h):
// the same way (out 1.9 m from the kerb, 26 m west, stopping there), but its heading only ever from where it rolls (it was eased in time and
// slid), unhurried off the kerb, no more than 7 m/s, braking gently to the stop; the body on its springs (squats pulling away, leans out of
// the pull-out, dips braking, settles). One baked mesh, so no wheels turned or rolled
function driveStep(dt){if(!DRIVE)return;const c=CARS.by.marina;DRIVE.t+=dt;
 if(!DRIVE.M){const x0=DRIVE.x0,y0=DRIVE.y0;DRIVE.M=CARPATH.manoeuvre([{pts:[[y0,x0],[y0-.25,x0-3.5],[y0-1.45,x0-8],[y0-1.9,x0-12.5],[y0-1.9,x0-26]],top:7,acc:2.8,hard:3.2,lat:2.6,end:-PI/2}],{s:y0,x:x0,a:c.h,v:0,odo:0},{wb:2.5});
  DRIVE.B={py:-.2,pz:.32};const g0=Object.getOwnPropertyDescriptor(c,'M').get;Object.defineProperty(c,'M',{configurable:true,get(){const m=g0.call(this);return this.body?mmul(m,this.body):m}})}
 const Q=CARPATH.step(DRIVE.M,dt);c.x=Q.x;c.y=Q.s;c.h=Q.a;c.v=Q.v;c.body=CARPATH.body(DRIVE.B,dt,{acc:Q.acc,lat:Q.lat,idle:Q.done?1:0})}
// ---------- each frame ----------
let DOOR_ON=false,LEFT=false;
const HIDE=new Set();
function occluders(){HIDE.clear();if(!T.on||!T.cam)return;const e=T.cam.eye,a=T.cam.at,al=hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2])||1,f=[(a[0]-e[0])/al,(a[1]-e[1])/al,(a[2]-e[2])/al],sp=ring&&ring.say,fov=T.cam.fov||1;
 // the one the picture is of: of those in the talk, whoever's head is nearest the middle of the picture (a held shot may be of somebody who is
 // not speaking); nobody, when there is no talk (a shot of the street)
 let tg=null,tb=1e9;if(ring)for(const c of ring.who){if(c.off)continue;const z=c.z+(c.seated||c===player&&player.sitting?1.15:1.55),v=[c.x-e[0],c.y-e[1],z-e[2]],d=hypot(...v),hd=hypot(v[0],v[1]);if(hd<.7||hd>6)continue;const off=1-(v[0]*f[0]+v[1]*f[1]+v[2]*f[2])/d-(c===sp&&Math.acos(min(1,(v[0]*f[0]+v[1]*f[1]+v[2]*f[2])/d))<fov*.8?1:0);if(off<tb){tb=off;tg=c}}   // the speaker, when in the picture
 const ad=tg?hypot(tg.x-e[0],tg.y-e[1]):3.2;
 for(const c of chars){if(c.off)continue;const hd=hypot(c.x-e[0],c.y-e[1]);if(hd<1.25&&(c!==tg||hd<.7)){HIDE.add(c);continue}if(c===tg)continue;for(const hz of [1.35,.95]){const p=[c.x,c.y,c.z+(c.seated||c===player&&player.sitting?hz-.4:hz)],v=[p[0]-e[0],p[1]-e[1],p[2]-e[2]],d=hypot(...v);
  if(d>2.6||hypot(c.x-e[0],c.y-e[1])>ad-.3)continue;const cs=(v[0]*f[0]+v[1]*f[1]+v[2]*f[2])/d;if(cs>.2&&Math.acos(min(1,cs))<fov*.62+.25/d){HIDE.add(c);break}}}}
function talkKey(){const L=lamps[TALKKEY],s=ring&&ring.say;let on=0;if(T.on&&s&&s.y!==undefined&&s.y<-.1&&T.cam){const H=s===player?[s.x,s.y,s.z+1.6]:headOf(s),e=T.cam.eye,d=hypot(e[0]-H[0],e[1]-H[1])||1;
  L.p[0]=H[0]+(e[0]-H[0])/d*1.0+(e[1]-H[1])/d*.5;L.p[1]=H[1]+(e[1]-H[1])/d*1.0-(e[0]-H[0])/d*.5;L.p[2]=H[2]+.45;on=.16}LIGHT.tk+=(on-LIGHT.tk)*.08}
function story(dt){lights(dt);arriveStep(dt);rideStep(dt);eliStep(dt);T.step(dt);driveStep(dt);hourStep(dt);CARS.step(dt);occluders();talkKey();
 if(!S||!S.mission||!S.mission.here)return;
 const st=S.mission.step();if(st&&st.id!==step)enter(st.id);
 // motion-player (as Beaumont): everyone in the talk looks at the speaker (the speaker at whom they speak to) with the head and a little of the chest (c.heed);
 // the body turns only past that, at a capped rate and stepping; seated people turn only their heads. Eli turns at his standing rate (STEER.face), stepping
 if(ring&&ring.say&&!sim){const face=(c,q,k)=>{if(c===player||!q||q===c)return;c.heed=q;if(!c.path&&!c.route&&!c.seated)NPC.face(c,q,dt,{dead:k>5?.25:.45})};for(const c of ring.who)face(c,c===ring.say?ring.hear:ring.say,c===ring.say?6:3.5);
  if(!player.sitting&&!player.route&&!CAKE_ON){const q=ring.say===player?ring.hear:ring.say;if(q&&q!==player)STEER.face(player,atan2(q.x-player.x,q.y-player.y),dt,5)}}
 if(busy()){showTip('');return}
 if(step==='elysium'){
  if(!said('sun-door')&&!DOOR_ON&&(near(who.imogen,player,3.4)||player.y>-2.4)){DOOR_ON=true;door();return}
  if(said('sun-door'))veraAcross()}
 if(step==='elysium-cake'){
  if(!CAKE_ON){S.mission.objective('The cake \u00b7 stand by Marina, at the south of the ring');if(cakeReady()){cakeTalk();return}}
  else if(said('sun-the-rule')&&!said('sun-friends-go')&&near(who.darius,player,2.6)&&!who.darius.route){friendsGo();return}
  else if(HOUR&&HOUR.t>=1&&who.vera.seated&&!who.vera.route){S.goal();return}}
 if(step==='elysium-stairs'){
  if(!said('sun-vera-stairs')&&!SEATED&&who.vera.seated&&near(who.vera,player,1.9)){veraStairs();return}
  if(said('sun-vera-stairs')&&!said('sun-marina')&&!who.marina.off&&near(who.marina,player,3.6)){marina();return}
  if(said('sun-marina')&&!LEFT&&CARS.by.marina.tail>0){const q=CARS.pt(CARS.by.eli,...CARS.INOUT.porsche.stand);if(hypot(player.x-q[0],player.y-q[1])<1.1){LEFT=true;leave();return}}}
 const g=nearGuest();showTip(g?'E \u00b7 talk to '+g.name:'')}
function eliStep(dt){const p=player;
 if(p.slide){const s_=p.slide;s_.k=min(1,s_.k+dt/.7);const u=s_.k*s_.k*(3-2*s_.k);p.x=mix(s_.x0,s_.x1,u);p.y=mix(s_.y0,s_.y1,u);p.vx=p.vy=0;if(s_.k>=1){p.slide=null;if(s_.up){p.sitting=false;p.sitZ=undefined}}}
 if(p.sitting){const A=ELI.actor;p.z=p.sitZ??floorZ(p.x,p.y);A.update(dt,p.x,p.y,p.z,p.h);p.mouth=[0,0,0];return}
 ELI.step(dt,p)}
// ---------- boot ----------
function startStory(){if(!S)return;S.boot({manual:true,fadeIn:false});S.ui.fade(false,1);$('goal').textContent='';$('keys').textContent='';
 for(const n of CAST)ROAM[n.id]={x:n.x,y:n.y,z:n.z,h:n.h,seated:n.seated,clip:n.clip,extras:n.extras};
 if(!S.mission.here){S.phone.enabled=false;return}
 $('title').style.display='none';state='play';clock=0;
 S.input.on('advance',talkToGuest);
 const st=S.mission.step();$('place').lastChild.textContent='Sunday \u00b7 '+S.time.label();if(st)enter(st.id,true);
 S.on&&S.on('time',()=>{$('place').lastChild.textContent='Sunday \u00b7 '+S.time.label()})}
