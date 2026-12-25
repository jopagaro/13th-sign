// The 13th Sign: what happens in North Hall. Packed straight after dorm.js and in the same scope.
//   NIGHT      Friday 10:40 PM, the step called `sneak`: Eli leaves Room 207 and has to reach the stairs past Mrs. Caldwell and the hall prefect.
//   AFTERNOON  Friday 3:30 PM, the step called `hall`: he comes up the stairs and finds his room.
// The guards are ../stealth/stealth.js. The route, the hiding places and what blocks sight are worked out here from the furniture as it really stands,
// so moving a sofa in dorm.js moves them too. The words are in ../writing (window.WRITING, put there by build.py).
let MODE=null;
const S13=()=>testing?null:window.Sign13,snd=()=>testing?null:window.Sound13;
const DEG=PI/180,N_=0,E_=PI/2,S_=PI,W__=-PI/2;

// ---------- the people ----------
const CAST={
 caldwell:{model:'f',outfit:'cami',face:3,hairdo:'updo',hair:[2.0,2.8,3.5],skin:[1,1,1],sweater:[.15,.05,.07],trousers:[.055,.055,.066],shoe:[.03,.025,.022],metal:[.6,.5,.3],knit:[.16,.05,.075],shirt:[.75,.73,.68]},
 ashby:{sweater:[.028,.032,.06],hair:[.5,.46,.44],skin:[1.03,1.0,1.0],trousers:[.10,.10,.12],shirt:[.88,.88,.9]},
 julian:{sweater:[.36,.37,.40],hair:[.5,.45,.43],skin:[.93,.86,.82],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 sebastian:{sweater:[.62,.56,.40],hair:[1.8,.95,.6],skin:[1.08,1.04,1.04],trousers:[.14,.13,.13],shirt:[.9,.9,.92]},
 theo:{sweater:[.16,.17,.19],hair:[.38,.36,.38],skin:[1.0,.94,.88],trousers:[.13,.14,.19],shirt:[.50,.62,.86]},
 darius:{sweater:[.26,.035,.05],hair:[.36,.34,.34],skin:[.55,.47,.42],trousers:[.55,.50,.42],shirt:[.86,.86,.84]},
 toby:{sweater:[.30,.36,.46],hair:[1.05,.95,.85],skin:[1.06,1.03,1.02],trousers:[.30,.36,.46],shirt:[.9,.88,.84]}};
const STUDENTS=[
 {id:'julian',name:'Julian',at:()=>props.seat(chairA,0,1),clip:'sit'},{id:'sebastian',name:'Sebastian',at:()=>props.seat(sofaA,.14,2),clip:'sit'},
 {id:'theo',name:'Theo',at:()=>props.seat(chairB,0,1),clip:'sit'},{id:'darius',name:'Darius',at:()=>({x:5.16,y:25.93,z:0,h:.9}),clip:'talk'},
 {id:'toby',name:'Toby',at:()=>({x:-HW-.05,y:11,z:.002,h:E_}),clip:'sit'}];

// ---------- what the guards know of the floor ----------
const aabb=(o,g=0)=>{const ex=o.round?max(o.hx,o.hy):abs(o.c)*o.hx+abs(o.s)*o.hy,ey=o.round?max(o.hx,o.hy):abs(o.s)*o.hx+abs(o.c)*o.hy;return [o.x-ex-g,o.y-ey-g,o.x+ex+g,o.y+ey+g]};
const solidOf=it=>props.solids.find(o=>o.name===it.name&&hypot(o.x-it.x,o.y-it.y)<.5);
function world(people){
 const sa=aabb(solidOf(sofaA)),sb=aabb(solidOf(sofaB));
 return {areas:AREAS.slice(0,4),
  // what she walks round: every floor piece, post and person, with room for her shoulders
  boxes:[...props.solids.filter(o=>o.walk).map(o=>aabb(o,.2)),...POSTS.map(p=>[p.x-.36,p.y-.36,p.x+.36,p.y+.36]),...BOXES,...NH_BOX,...people.map(n=>[n.x-.28,n.y-.28,n.x+.28,n.y+.28])],
  // the rooms wall to wall, and what stands in the way of a look: furniture at its true size and height, the posts, the chimney breast, the bookcase, the rail round the stair well
  sight:[[-HW,0,HW,LEN],[HW,LY0,LX,LY1],[SX,0,-HW,SY],...BAYS.map(y=>[-HW-BAY,y-.9,-HW,y+.9])],
  sightBoxes:[...props.solids.filter(o=>o.walk&&o.z1>.35).map(o=>[...aabb(o),o.z1]),...POSTS.map(p=>[p.x-.14,p.y-.14,p.x+.14,p.y+.14]),[6.62,24,LX,26],[2.5,LY0,6.3,LY0+.4],[SX,WELL+.03,TOP,WELL+.13,.96]],
  // crouched in one of these he is out of sight unless somebody comes within `reveal` metres
  hides:[{id:'bay',rect:[-HW-BAY,16.1,-1.62,17.9],reveal:.9},
   {id:'sofa-a',name:'behind the sofa',rect:[sa[0]-.15,LY0+.6,sa[2]+.1,sa[1]],reveal:1.6},{id:'sofa-b',name:'behind the sofa',rect:[sb[0]-.15,sb[3],sb[2]+.1,LY1-.6],reveal:1.6},
   {id:'post-a',name:'behind the post',rect:[2.0,23.27,2.75,24.07],reveal:1.55},{id:'post-b',name:'behind the post',rect:[2.0,25.93,2.75,26.73],reveal:1.55}],
  lights:[{rect:[-HW,0,HW,LEN],level:.45},...BAYS.map(y=>({rect:[-HW,y-.8,1,y+.9],level:.65})),{rect:[-HW,37.2,HW,LEN],level:.7},{rect:[HW,LY0,LX,LY1],level:.8},{rect:[2.2,LY0,6,22.8],level:.4},{rect:[2.2,27.2,6,LY1],level:.4},{rect:[SX,0,-HW,SY],level:.7},{rect:[-HW,2.5,HW,SY],level:.55}],ambient:.45}}
// Mrs. Caldwell: the landing, then a look into the common room from between its posts (she does not go round the sofas), the far window, and back
const ROUTE=[{x:.1,y:8.2,wait:3,face:S_+.45,look:32*DEG,tag:'landing'},{x:.25,y:23.6},{x:.95,y:25,wait:5,face:E_,look:34*DEG,lookPeriod:4.6,tag:'common'},{x:.25,y:26.6},{x:.1,y:36.9,wait:2.6,face:N_,look:20*DEG,tag:'window'},{x:.05,y:20}];
const GUARDS=[{who:'caldwell',id:'caldwell',x:.15,y:21.5,h:S_,start:0,route:ROUTE,keen:.8,range:10,chaseSpeed:2.9,catchDist:.8,tNear:.5},
 // Ashby is meant to watch the stairs. He watches the drive, and every so often looks over his shoulder
 {who:'prefect',id:'ashby',name:'Ashby',x:-5.35,y:4.1,h:W__,hearing:.6,keen:.6,range:8,half:42*DEG,tNear:.6,chaseSpeed:3.1,leash:9,chaseTime:6,catchDist:.8,
  route:[{x:-5.35,y:4.1,wait:13,face:W__,look:9*DEG,lookPeriod:7,tag:'drive'},{x:-5.35,y:4.1,wait:3.2,face:E_-.1,look:8*DEG,tag:'glance'}]}];
// where a retry (or a reload) puts him, how far on he is when that place counts, and where Mrs. Caldwell is then: walking away
const CHECKPOINTS=[{id:'door',zone:()=>true,p:[START.x,START.y,START.h,START.yaw],she:[.15,24,S_,0]},
 {id:'common',zone:p=>p.x>2.05&&p.y>LY0&&p.y<LY1,p:[2.75,22.1,W__,W__+.12,1],she:[.1,28.5,N_,4]},
 {id:'bay',zone:p=>p.y<18&&p.y>8.5,p:[-1.1,16.6,S_,S_+.35,1],she:[.1,28.5,N_,4]},
 {id:'landing',zone:p=>p.y<6.4&&p.y>2.6&&p.x<1,p:[.35,5.95,S_+.45,S_+.45,1],she:[.1,28.5,N_,4]}];

// ---------- small words on the screen ----------
const talkFlag=(k,v)=>{const S=S13();return S?(v===undefined?S.flag(k):S.flag(k,v)):(talkFlag.m=talkFlag.m||{},v===undefined?talkFlag.m[k]:talkFlag.m[k]=v)};
const bark={q:[],t:0};
function say(who,text,ms){bark.q.push([who,text,ms||900+text.length*62])}
function stepBark(dt){const el=$('say');if(bark.t>0){bark.t-=dt*1000;if(bark.t<=0)el.style.opacity=0;return}if(bark.t>-180){bark.t-=dt*1000;return}if(bark.q.length){const [w,x,ms]=bark.q.shift();el.innerHTML='<b></b><span></span>';el.firstChild.textContent=w;el.lastChild.textContent=x;el.style.opacity=1;bark.t=ms}}
const hush=()=>{bark.q.length=0;bark.t=0;$('say').style.opacity=0};
const clockText=()=>{const S=S13();return S&&S.mission.here?S.time.label():''};

// ---------- the night ----------
const NIGHT={stairs:true,held:0,caught:0,cp:0,sim:null,out:null,facing:null,walsh:0,round:0,gagged:0,
 setup(){const st=STUDENTS.map(s=>({...makeChar(0,0,0,CAST[s.id]),...s.at(),still:1,clip:s.clip,who:s}));this.people=st;this.she=Object.assign(makeChar(.15,21.5,S_,CAST.caldwell),{guard:1});this.ash=Object.assign(makeChar(-5.35,4.1,W__,CAST.ashby),{guard:1});
  for(const n of [...st,this.she,this.ash])n.hp=n.h;cast([...st,this.she,this.ash]);
  const W=window.WRITING;this.sim=Stealth.init({...world(st),guards:GUARDS.map(g=>({...g,route:g.route.map(w=>({...w}))})),options:{shoutRadius:9},player:{crouchHeight:.62},
   onBark:(g,text,kind)=>this.bark(g,text,kind),onCaught:g=>this.onCaught(g),onWaypoint:(g,w)=>this.waypoint(g,w),onNotice:()=>{const s=snd();s&&s.ui&&s.ui('tick')},onHeard:()=>{}});
  Stealth.bind('caldwell',this.she);Stealth.bind('ashby',this.ash);
  SPOTS.length=0;for(const n of st)SPOTS.push({x:n.x,y:n.y,r:n.who.id==='toby'?1.25:2.1,label:'Talk to '+n.who.name,off:()=>!Stealth.calm(),on:()=>this.talk(n)});
  SPOTS.push({x:-1.3,y:17,r:.85,arc:4,label:'Hide in the window seat',seat:[-2.02,17,.46,S_],out:[-1.22,17,0,E_],view:[-1.2,17]});
  if(S13()){const T=Sign13Data.texts;for(const t of W.texts)if(!T[t.id])T[t.id]=t.messages}
  $('place').innerHTML='<b>North Hall</b>Boys\u2019 dormitory \u00b7 second floor<span id="clock"></span>'},
 // begin, or pick up where he was if the page was loaded again half way
 start(){const S=S13(),i=S&&S.mission.here?CHECKPOINTS.findIndex(c=>c.id===S.flag('sneak.cp')):-1;this.caught=S&&S.mission.here?S.flag('sneak.caught')||0:0;this.walsh=this.round=0;this.held=0;this.cp=max(0,i);this.back();
  if(!S)return;const s=snd();if(s){s.start&&s.start();s.scene('dorm-hall',{fade:2})}S.after(4500,()=>S.phone.receiveScript('julian-with-someone'))},
 // put everyone back for the checkpoint he has reached
 back(){const c=CHECKPOINTS[this.cp],[x,y,h,yaw,low]=c.p,sim=this.sim,g=sim.guard('caldwell');sim.reset();[g.x,g.y,g.h,g.wp]=c.she;g.char.h=g.char.hp=g.h;g.goTo(g.route[g.wp]);place(x,y,h,yaw,!!low);sim.player.fresh=true;sim.crouch=!!low;hush();this.sim.update(0,player);
  for(const n of [this.she,this.ash])n.v=0},
 waypoint(g,w){if(state!=='play'||!WRITING||g.id!=='caldwell'||w.tag!=='common')return;const R=WRITING.faculty.caldwell,far=hypot(player.x-g.x,player.y-g.y)>15;if(far)return;
  const own=R.rounds_before_eleven.barks.filter(b=>['julian','theo','sebastian'].includes(b.to));
  if(player.x>HW&&!this.walsh){this.walsh=1;let t=0;for(const l of R.through_the_door.in_the_common_room){say(l.who,l.text,1500);t+=1.68}g.waitT=max(g.waitT,t+.4)}else{const b=own[this.round++%own.length];say(b.who,b.text)}},
 bark(g,text,kind){if(kind==='caught')return;const C=WRITING.faculty.caldwell,who=g.id==='caldwell'?'MRS. CALDWELL':'ASHBY';
  if(g.id==='caldwell'&&(kind==='lost'||kind==='dismiss')){const L=(kind==='lost'?C.lost_him:C.near_miss).barks.filter(b=>/sofa/.test(b.text)?player.x>HW:/Park/.test(b.text)?player.x<HW:true);this.gagged++;text=L[this.gagged%L.length].text}
  hush();say(who,text)},
 async onCaught(g){if(this.held)return;this.held=1;hush();this.facing=g;this.caught++;const S=S13(),C=WRITING.faculty.caldwell,n=this.caught;let L;
  if(g.id==='ashby')L=[{who:'ASHBY',text:n%2?'This is going in the book, new boy.':'Name and house. Actually, I know your name.'}];else L=n===1?(player.x<-HW||player.y<7.5?C.caught_first.b:C.caught_first.a):n===2?C.caught_second.lines:n===3?C.caught_third.lines:[{who:'MRS. CALDWELL',text:['Nice try, dear. Room. Now.','Mr. Ophiuchus. Shoes on, at this hour? Back to bed.'][n%2]}];
  if(player.job)player.job=null;
  // being caught is a cutscene (Sign13.cutscene): Esc, X or the pad's B skips her lines and the dissolve; he is back at the checkpoint, the minute still taken
  const cs=S&&S.cutscene?S.cutscene.begin({label:'caught'}):null;
  if(S){S.flag('sneak.caught',n);const s=snd();await (cs?cs.wait(450):wait(.45));await S.dialogue.play(L);if(S.mission.here&&S.time.get()<22*60+47)S.time.add(1);if(n===1&&S.mission.here)S.after(30000,()=>S.phone.receiveScript('vera-caught'));S.save()}
  const again=()=>{this.facing=null;this.back();this.grace=3};
  // the walk back is a dissolve, not a cut to black, and she takes a moment to turn round again
  if(S&&S.join&&S.join.cross&&!(cs&&cs.skipped))await S.join.cross(again,1100);else again();this.held=0;Object.assign(keys,{use:0});if(cs)cs.end()},
 // which block of his lines fits now: the first whose `when` holds and which he has not said yet. A hint about the hall comes before the gossip
 talk(n){const id=n.who.id,d=WRITING.hall.find(t=>t.id===id),S=S13(),now=S&&S.mission.here?S.time.get():22*60+40,is={always:true,vera_texted:true,near_eleven:now>=22*60+50,after_eleven:now>=23*60,ran_past:false,from_common_room:false};
  const ok=w=>w.split('&').every(p=>{p=p.trim();const no=p[0]==='!',v=!!is[no?p.slice(1):p];return no?!v:v}),hint=b=>/Caldwell only looks|window seats/.test(JSON.stringify(b.lines))?0:/on the stairs/.test(JSON.stringify(b.lines))?2:1;
  const L=d.state.map((b,i)=>({b,i})).filter(({b,i})=>ok(b.when)&&!talkFlag('talk.'+id+'.'+i)&&hint(b)<2).sort((p,q)=>hint(p.b)-hint(q.b)||p.i-q.i)[0];let lines;
  if(L){lines=L.b.lines;talkFlag('talk.'+id+'.'+L.i,1)}else{const k=talkFlag('talk.'+id+'.r')||0,R=d.repeat.filter(r=>!r.when||ok(r.when));lines=[R[k%R.length]];talkFlag('talk.'+id+'.r',k+1)}
  const fv=S&&globalThis.Sign13Favours?Sign13Favours.lines('hall',id,lines):null;if(fv){if(fv.replace&&L)talkFlag('talk.'+id+'.'+L.i,0);lines=fv.lines}   // fun-favours (systems/favours.js): an ask put on, or a hand-over
  if(!S){this.said=lines;return}this.facing=n;const mouth={};for(const q of this.people)mouth[q.who.name.toUpperCase()]=q;let on=null;const quiet=()=>{if(on){on.to=0;on=null}};
  S.dialogue.play(lines,{onLine:who=>{quiet();const q=mouth[who];if(q)on=layer(q,q.clip==='sit'?'sittalk':'talk',{loop:true,in:.3,out:.35})}}).then(()=>fv&&fv.done()).then(()=>{quiet();this.facing=null;S.save()})},
 // while somebody has him in conversation he turns to them, and the camera comes round to show both
 talking(dt){const n=this.facing;if(!n)return;const p=player,a=atan2(n.x-p.x,n.y-p.y);p.h+=angd(a,p.h)*ease(7,dt);const side=angd(camYaw,a)>=0?1:-1;camYaw+=angd(a+side*(n.guard?.85:.5),camYaw)*ease(3,dt);camPitch+=(.06-camPitch)*ease(3,dt);lastLook=clock;if(n.guard&&n!==p)n.v=0},
 hint(){const h=this.sim.world.hideAt(player.x,player.y);return h&&!player.crouch?'Crouch '+h.name:''},
 update(dt){const p=player;if(this.grace>0){this.grace-=dt;for(const g of this.sim.guards)g.s=0}this.out=Stealth.update(dt,p);if(this.held)return;
  // she never walks through the prefect
  const a=this.she,b=this.ash,d=hypot(a.x-b.x,a.y-b.y);if(d<.6&&d>1e-3){const g=this.sim.guard('caldwell');g.x+=(a.x-b.x)/d*(.6-d);g.y+=(a.y-b.y)/d*(.6-d)}
  if(p.job&&p.job.ph==='in'&&clock-lastLook>1.1){const up=a.y>p.y?1:-1;camYaw+=angd(up>0?-.62:PI+.62,camYaw)*ease(1.6,dt)}       // on the window seat, look up the hall to where she is
  if(!p.job)for(let i=CHECKPOINTS.length-1;i>this.cp;i--)if(CHECKPOINTS[i].zone(p)){if(Stealth.calm()&&!this.sim.guards.some(g=>g.sees||g.s>.02)){this.cp=i;const S=S13();if(S){S.flag('sneak.cp',CHECKPOINTS[i].id);S.save()}}break}
  const s=snd();if(s&&s.ambience&&clock-(this.amb||-9)>.4){this.amb=clock;s.ambience({fire:clamp(1.15-hypot(p.x-6.3,p.y-25)/9,0,1)},.5)}},
 // the eye at the top: how much of him they have seen, and from where
 hud(dt){stepBark(dt);const o=this.out;$('clock').textContent=clockText()?' \u00b7 '+clockText():'';$('goal').textContent=state==='play'?'Stairs \u00b7 '+hypot(player.x-TOP,player.y-1.1).toFixed(0)+' m':'';if(!o)return;const d=o.detect,el=$('eye'),lv=this.held?'hunted':d.level,v=state==='play'?lv==='hidden'?.8:min(1,d.value*4):0;
  el.style.opacity=state==='play'&&(d.value>.02||lv==='hidden')?max(.35,v):0;if(this.lv!==lv){this.lv=lv;el.className='hud '+lv;$('eyeword').textContent={hidden:'Hidden',noticed:'',suspicious:'Noticed',searching:'Searching',hunted:'Seen'}[lv]||''}
  $('iris').setAttribute('r',(1.5+7.5*d.value).toFixed(1));
  // the pointer shows who is looking; while he hides it shows where Mrs. Caldwell is, so he knows when to go
  const ar=$('eyedir'),g=this.she,near=lv==='hidden'&&hypot(g.x-player.x,g.y-player.y)<13,dir=d.value>.02&&isFinite(d.dist)?d.dir:atan2(g.x-player.x,g.y-player.y);ar.style.opacity=d.value>.02||near?1:0;ar.setAttribute('transform','rotate('+(angd(dir,camYaw)/DEG).toFixed(0)+' 40 40)')},
 leave(){hush();this.out=null;$('eye').style.opacity=0;showTip('','');const s=snd();s&&s.door&&s.door('open',{heavy:true,gain:.6})}};
// seconds of real time
const wait=s=>new Promise(r=>setTimeout(r,s*1000));

// ---------- the afternoon ----------
const AFTERNOON={stairs:false,held:0,day:true,
 setup(){cast([{...makeChar(-.95,22,0,LOOKS[1]),a:9,b:33,dir:1,lane:-.95,wait:0},{...makeChar(.9,14,PI,LOOKS[2]),a:8.5,b:31,dir:-1,lane:.9,wait:0},
   {...makeChar(0,0,0,CAST.sebastian),...props.seat(sofaA,.14,2),still:1,clip:'sit'},{...makeChar(0,0,0,CAST.theo),...props.seat(chairB,0,1),still:1,clip:'sit'},
   {...makeChar(5.16,25.93,.9,CAST.darius),still:1,clip:'talk'},{...makeChar(3.35,21.83,PI+.12,LOOKS[5]),still:1},{...makeChar(-HW-.05,11,E_,CAST.toby),z:.002,still:1,clip:'sit'}]);
  SPOTS.length=0;SPOTS.push({x:HW-.3,y:32.5,r:1.3,arc:4,label:'Open your door \u00b7 207',on:()=>leaveFloor()});$('mark').style.display='block';$('place').innerHTML='<b>North Hall</b>Boys\u2019 dormitory \u00b7 second floor<span id="clock"></span>'},
 start(){place(-2.2,1.5,.55,.45);const s=snd();if(s){s.start&&s.start();s.scene('dorm-hall',{fade:2})}},
 hint(){return''},update(){},
 // he opens his own door; the next thing is black, then 10:38 PM
 leave(){showTip('','');$('mark').style.opacity=0;const s=snd();s&&s.door&&s.door('open',{gain:.6})},
 hud(){$('clock').textContent=clockText()?' \u00b7 '+clockText():'';const d=hypot(player.x-HW,player.y-32.5),on=state==='play';$('goal').textContent=on?'Room 207 \u00b7 '+d.toFixed(0)+' m':'';
  // a marker over his door, held at the edge of the screen when the door is out of view
  const m=$('mark'),V=lastVP;if(!V||!on){m.style.opacity=0;return}const q=[HW,32.5,2.55],c=i=>V[i]*q[0]+V[4+i]*q[1]+V[8+i]*q[2]+V[12+i],w=c(3);let x=c(0)/w,y=c(1)/w;if(w<.1){x=x>0?-1:1;y=0}
  m.style.left=clamp(50+50*x,5,95)+'%';m.style.top=clamp(50-50*y,14,80)+'%';m.style.opacity=.95}};
