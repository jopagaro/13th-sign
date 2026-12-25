// On the way back, Caldwell checks the rooms in order. Being caught costs a
// demerit and changes the ending, but does not replay the drive or reset Eli.
// On the way back, Caldwell checks the rooms in order with her flashlight (its light on the floor: sneak.js). Seen, or heard running, he is sent back to the last safe
// place he reached (the stair head, the window seat, behind a post in the common room) with a line, and she goes back to where she was then: no black, no replay
// of the drive. The third time she walks him to 207 herself, which is the demerit ending; so is reaching 207 after her, and losing the race home.
function rounds(H){
 const night=H.NIGHT, she=night.she, DEG=PI/180;
 H.hush();H.cast([she]);H.SPOTS.length=0;
 H.$('place').innerHTML='<b>North Hall</b><span id="floor">ground floor</span><span id="clock"></span>';
 const checks=Sign13Data.barks.caldwell_room_checks;
 // The doors as they come along the hall from the stairs: 201 (right), 204 (left), 202, 203 (right), 205, 206 (left), then his own.
 // She works up the hall in that order and never turns back towards the stairs, so the way past her is plain to see: crouched, on the far
 // side of the hall, while she has her head in a doorway (four seconds a room). She walks a little slower than at eleven (0.95 m/s, which a
 // crouching boy can keep up with) and reaches 207 about fifty seconds after he comes up.
 const DOOR={201:[1,11],202:[1,15],203:[1,19],204:[-1,14],205:[-1,23],206:[-1,27]};
 const route=[201,204,202,203,205,206].map(n=>{const i=checks.findIndex(b=>b.room===n),[x,y]=DOOR[n];return {x,y,wait:4,face:x>0?PI/2:-PI/2,tag:i+1}});
 // she waits beside 207, not in front of it: the hall is 1.42 m from its middle to the wall here and she keeps him half a metre off,
 // so standing at y 32.5 she would close the doorway and he could never go to bed
 const AT207={x:1,y:33.4};
 route.push({...AT207,wait:90,face:PI,tag:7});
 if(window.Sneak&&Sneak.onRoute)try{Sneak.onRoute(route)}catch(e){console.error(e)}   // others may lengthen a stop (fun-favours: Toby keeps her at 204); tag = room - 200
 // fun-favours (systems/favours.js): if Eli took Toby his notebook at 10:40, Toby (204) keeps her at his door a few seconds longer
 const cov=globalThis.Sign13Favours&&Sign13Favours.cover(),covAt=w=>!!cov&&!!checks[w.tag-1]&&checks[w.tag-1].room===cov.room;if(cov)for(const w of route)if(covAt(w))w.wait+=cov.hold;
 // late: he lost the race home and she is at 207 already, or she caught him on the way before the page was loaded again
 let late=$S.flag('home.won')===0||!!$S.flag('home.caught'),sent=false,held=0,grace=0,cp=-1;const snaps=[];
 const toLate=()=>{
   if(!late){late=true;sent=true;$S.flag('home.caught',1);H.hush();H.say('MRS. CALDWELL','Mr. Ophiuchus. Room 207. Now.')}
 };
 // where a catch puts him back, and when a place counts as reached (only while she is calm): crouched, facing up the hall
 const CPS=[{id:'stairs',zone:p=>p.z>-.4,p:[.25,4.7,0,0,1]},{id:'bay',zone:p=>p.y>15.7&&p.y<18.3&&p.x<-.6,p:[-1.15,17,0,0,1]},{id:'common',zone:p=>p.x>2.05&&p.y>21.9&&p.y<28.1,p:[2.4,23.7,0,-.3,1]}];
 const caught=async g=>{
   if(late||held||grace>0)return;const n=($S.flag('home.cc')|0)+1;$S.flag('home.cc',n);
   if(n>=3||cp<0){toLate();return}
   held=1;H.MODE.held=1;H.hush();she.h=Math.atan2(H.player.x-she.x,H.player.y-she.y);
   const cs=$S.cutscene?$S.cutscene.begin({label:'caldwell-caught'}):null;
   await (cs?cs.wait(350):new Promise(r=>$S.after(350,r)));
   await $S.dialogue.play(Sign13Data.dialogue['caldwell-caught-'+n]||[{who:'MRS. CALDWELL',text:'Back you go.'}]);$S.save();
   const again=()=>{const [x,y,h,yaw,low]=CPS[cp].p;Stealth.restore(snaps[cp]);H.place(x,y,h,yaw,!!low);Stealth.sim.player.fresh=true;Stealth.sim.crouch=!!low;night.out=Stealth.update(0,H.player);grace=2.5};
   if($S.join&&$S.join.cross&&!(cs&&cs.skipped))await $S.join.cross(again,900);else again();
   held=0;H.MODE.held=0;if(cs)cs.end()
 };
 // Seen is caught, and so is being heard running (Charlie: SHE CAN HEAR RUNNING): there is no outrunning her to his own door.
 const sim=Stealth.init({...H.world([]),guards:[{...H.GUARDS[0],x:1,y:late?AT207.y:10,h:late?PI:0,route,range:7,touchRange:1.15,hearing:.8,walkSpeed:.95,torch:{range:6.5,half:20*DEG}}],
   onCaught:caught,onSeen:caught,onHeard(g,e){if(e.kind==='steps'&&H.player.v>2.1)caught(g)},onWaypoint(g,w){
     if(w.tag===7){toLate();return}
     if(Math.abs(g.y-H.player.y)<12){const b=checks[w.tag-1];H.say(b.who,b.text)}
     if(covAt(w)){if(Math.abs(g.y-H.player.y)<14)for(const l of cov.lines)H.say(l.who,l.text);cov.pay()}   // fun-favours
     // Charlie, behind 207's door, counts her down
     const T={3:['SHES AT 202'],6:['206','MOVE']}[w.tag];if(T&&!late&&!$S.flag('home.ct'+w.tag)){$S.flag('home.ct'+w.tag,1);T.forEach((t,i)=>$S.after(500+i*1300,()=>$S.phone.receive('charlie',t,{nosave:true})))}
   }});
 Stealth.bind('caldwell',she);sim.update(0,H.player);
 if(window.Sneak)Sneak.rounds={sim,live:()=>!late&&H.player.z>-.4};
 // upstairs, while she is still doing the rooms and he is on his feet, the tip says what to do about it
 const hint=()=>{if(late||H.player.z<-.4)return '';const h=night.hint.call({sim});if(h)return h;
  return !H.player.crouch&&Math.hypot(she.x-H.player.x,she.y-H.player.y)<18?'Crouch. She is doing the rooms':''};
 H.MODE={stairs:false,held:0,hint,
   update(dt){
     if(H.player.z<-.4)return;
     if(!late){if(grace>0){grace-=dt;for(const g of sim.guards)g.s=0}night.out=Stealth.update(dt,H.player);
      for(let i=CPS.length-1;i>cp;i--)if(CPS[i].zone(H.player)){if(Stealth.calm()&&!sim.guards.some(g=>g.sees||g.s>.02)){cp=i;snaps[i]=sim.snapshot()}break}}
     else if(sent&&!she.gone){
       // caught on the way: she goes on to 207 ahead of him
       // and is through the door when he comes in: her hand is on it first
       const open=H.ENV.is207(),to=open?{x:H.DW+.55,y:32.5}:AT207,dx=to.x-she.x,dy=to.y-she.y,d=Math.hypot(dx,dy),v=d>.05?Math.min(1.1,d*2+.2):0;
       if(v){const m=Math.min(d,v*dt);she.x+=dx/d*m;she.y+=dy/d*m;she.h+=wrap(Math.atan2(dx,dy)-she.h)*(1-Math.exp(-8*dt))}else she.h=PI;she.v=v;
       // qa-friday: once she is through (hidden), her hall body leaves the doorway; people push him 0.5 m off (dorm.js collide), so standing there she kept him out of 207
       if(d<.06){if(open){she.gone=1;she.v=0;she.x=H.DW+2.6}else H.ENV.open207()}
     }
     else if(!she.gone){she.v=0;she.gone=1}                            // he lost the race home: she has been in there a while
     if(!H.ENV.is207()&&far(H.player,[H.DW,32.5])<1.6)H.ENV.open207();
   },
   hud(dt){
     if(late||H.player.z<-.4)H.OUTSIDE.hud(dt);else night.hud(dt);
     H.$('goal').textContent=H.player.z<-.4?'Up the stairs':H.ENV.is207()?'Room 207':'Room 207 · '+far(H.player,[H.DW,32.5]).toFixed(0)+' m';
   }};
}
// Bedtime in Room 207. Late (he lost the race home, or she caught him): she is at his bed already when he comes in, talking to Charlie about a pillow, and he
// is let go to bed afterwards. In time: he is down when the door opens, and all of it is seen from his pillow, as the talk with Charlie in the dark is.
// Camera places are in the room: his bed is on the west wall (x 2 to 3), Charlie's on the east (x 5.2 to 6.2), the door in the north wall at x 4.1.
const late207=()=>$S.flag('home.won')===0||!!$S.flag('home.caught');
const VIEW={
 in:{eye:[3.22,4.72,1.66],at:[4.12,1.45,1.02],fov:.92},        // from the door: her back, his bed, Charlie sitting up in the other one
 bed:{eye:[3.72,3.72,1.56],at:[3.92,1.25,1.08],fov:.84},
 two:{eye:[5.95,2.92,1.55],at:[3.75,3.02,1.30],fov:.98},      // across the room: she has turned round, he is by the door
 pillow:{eye:[2.62,.62,.98],at:[4.02,5.2,1.12],fov:.62},
 pal:{eye:[2.62,.66,.90],at:[5.35,1.62,.95],fov:.80},
 dark:{eye:[2.62,.66,.88],at:[4.6,2.6,1.45],fov:.86},
 feet:{eye:[2.64,.58,1.05],at:[2.62,3.5,.62],fov:.92},        // down the bed from his pillow: four feet at the end of it, and the door
 count:{eye:[3.85,3.55,1.42],at:[2.55,1.75,.66],fov:.78}};     // from where she stands: the end of his bed, the loafers and his own shoes side by side
// Charlie's bed fake (bed-made, bed-late: "a pillow and a pair of loafers in the bed, the loafers sticking out at the foot"), his own shoes beside them when
// he is in it too, and Mrs. Caldwell's flashlight: ../props/things.py, ../props/hold.js. Eli's bed is x 2.04 to 3.04, its foot at y 2.2, the mattress ~0.6 up
const FAKE={lump:[2.32,1.3,.55],loafers:[2.3,2.14,.55],his:[2.74,2.14,.55],in_:[2.74,1.7,.45]};
const bedtime={on:false,cam:null,walks:[],
 room(){return scenes.room&&scenes.room.scene},
 get charlie(){return this.room().npcs[0]},get she(){return this.room().npcs[1]},
 do(k,clip){if(k.clip!==clip)Object.assign(k,{clip0:k.clip,idle0:k.idle,clip,idle:0,mixT:0})},
 // the camera goes from where it is to the next place in one movement
 look(v,dur=1.5){if($S.cutscene.skipping)dur=1e-3;const s=this.room(),c=s.free||s.camera();this.cam={a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:VIEW[v]||v,t:0,dur}},
 back(dur=1.1){if($S.cutscene.skipping)dur=1e-3;this.cam={a:this.room().free,b:null,t:0,dur}},
 go(who,pts,v=1.05){return new Promise(done=>{this.walks=this.walks.filter(w=>w.who!==who);this.walks.push({who,pts:pts.slice(),v,done,snap:$S.cutscene.skipping})})},
 // skip-onfoot: bed-late and lights out are cutscenes (Sign13.cutscene); a tap of Esc fast-forwards them: walks arrive, the camera move and the turn end at once
 snap(){for(const w of [...this.walks]){const q=w.pts[w.pts.length-1];w.who.x=q[0];w.who.y=q[1];w.who.v=0;this.walks=this.walks.filter(o=>o!==w);w.done()}if(this.cam)this.cam.t=this.cam.dur;if(this.turn){this.turn.who.h=this.turn.h;this.turn=null}},
 step(dt){const s=this.room();if(!s||!this.set)return;if(globalThis.Hold)Hold.step(dt);if($S.cutscene.skipping||this.walks.some(w=>w.snap))this.snap();
  for(const k of s.npcs)if(k.mixT<1)k.mixT=Math.min(1,k.mixT+dt/.5);
  if(this.cam){const c=this.cam,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);c.t+=dt;const k=smooth(0,1,c.t/c.dur);
   let b=c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
   s.free={eye:m(c.a.eye,b.eye,k),at:m(c.a.at,b.at,k),fov:c.a.fov+((b.fov||.95)-c.a.fov)*k};
   if(c.t>=c.dur){this.cam=null;if(!c.b)s.free=null}}
  if(this.turn){const {who,h}=this.turn,d=wrap(h-who.h);who.h+=Math.max(-3.2*dt,Math.min(3.2*dt,d));if(Math.abs(d)<.02)this.turn=null}
  for(const w of [...this.walks]){const q=w.pts[0],p=w.who,dx=q[0]-p.x,dy=q[1]-p.y,d=Math.hypot(dx,dy),t=wrap(Math.atan2(dx,dy)-p.h);
   p.h+=Math.max(-3.4*dt,Math.min(3.4*dt,t));const v=w.v*Math.max(0,Math.cos(t))**2*(w.pts.length<2?Math.min(1,d*2.2+.15):1);w.s=(w.s||0)+(v-(w.s||0))*(1-Math.exp(-7*dt));p.v=w.s;const m=Math.min(d,w.s*dt);p.x+=Math.sin(p.h)*m;p.y+=Math.cos(p.h)*m;
   if(d<(w.pts.length<2?.06:.2)){w.pts.shift();if(!w.pts.length){p.v=0;this.walks=this.walks.filter(q=>q!==w);w.done()}}}},
 face(who,h){this.turn={who,h};if($S.cutscene.skipping){who.h=h;this.turn=null}},
 // the things on the bed, made once when they are first wanted; his own shoes only if he is in it
 fake(him){if(!globalThis.Hold||!globalThis.THINGS||!scenes.room)return null;if(!this.F){const env=scenes.room,d=Hold.leafDrawer(env,(e,v,h,o)=>{const l=new Leaf(GL,v,h,o);e.leaves.push(l);return l});
   this.F={lump:Hold.thing('pillow_lump',d).put({x:FAKE.lump[0],y:FAKE.lump[1],z:FAKE.lump[2],h:0}),loafers:Hold.thing('loafers',d).put({x:FAKE.loafers[0],y:FAKE.loafers[1],z:FAKE.loafers[2],h:0}),
    his:Hold.thing('eli_shoes',d).put({x:FAKE.his[0],y:FAKE.his[1],z:FAKE.his[2],h:0}).hide(),torch:Hold.thing('flashlight',d).hide()}}
  if(him)this.F.his.show();return this.F},
 torch(on){const F=this.fake();if(!F)return;if(on)F.torch.hold(this.she,{grip:'chest',yaw:PI,pitch:-.35});else F.torch.hide()},
 wait:ms=>$S.cutscene.wait(ms),
 talk(id,on={}){const who={'MRS. CALDWELL':this.she,CHARLIE:this.charlie},rest={'MRS. CALDWELL':'idle',CHARLIE:'sit'};
  return $S.dialogue.play(id,{onLine:(name,line)=>{for(const n in who)this.do(who[n],n===name?(n==='CHARLIE'?'sittalk':'talk'):rest[n]);const cue=line&&line.cue;if(on[name])on[name]();if(cue&&on[cue])on[cue]()}})
   .then(()=>{for(const n in who)this.do(who[n],rest[n])})},
 shut(){if(D.r7&&D.r7.to){D.r7.swing(0);doorSound('close',{gain:.4})}},
 // Charlie is in bed, or was
 enter(){const s=this.room(),c=this.charlie;if(this.set)return;this.set=1;const H=at('hall');if(H)H.NIGHT.she.gone=1;Object.assign(c,{x:5.34,y:1.5,h:-PI/2,clip:'sit',idle:0});if(late207()&&!$S.flag('dlg.bed-late'))this.late()},
 async late(){const cs=$S.cutscene.begin({label:'bed-late'}),s=this.room(),she=this.she,p=s.player;this.on=true;$S.mission.objective(null);
  Object.assign(she,{gone:0,x:3.42,y:1.18,h:-PI/2,v:0,clip:'idle',idle:0});this.fake(false);this.torch(true);
  const inside=this.go(p,[[4.12,4.25]],.9);await this.wait(800);this.look('in',1.3);await this.wait(500);
  await this.talk('bed-late',{'caldwell-at-the-bed':()=>this.look('count',1.6),'caldwell-turns':()=>{this.go(she,[[3.62,1.95]],.8).then(()=>this.face(she,.25));this.look('two',1.8);p.h=PI+.2},CHARLIE:()=>{if(!this.near){this.near=1;this.look('bed',2.6)}}});await inside;
  $S.flag('home.demerit',1);$S.save();
  this.go(p,[[3.55,3.55]],.9);await this.wait(500);this.back(1.8);await this.go(she,[[4.35,2.6],[4.2,4.3],[4.1,5.3],[4.1,6.2]],1.15);Object.assign(she,{gone:1,x:-50,y:-50});this.torch(false);this.shut();
  if(cs.skipped){this.cam=null;s.free=null}cs.end();this.on=false;$S.mission.objective('Get into bed')},
 async lightsOut(){const cs=$S.cutscene.begin({label:'bed-lights-out'}),s=this.room(),she=this.she,p=s.player;this.on=true;$S.mission.objective(null);
  this.look('pillow',2.2);await this.wait(1100);p.gone=1;await this.wait(1200);
  if(!$S.flag('dlg.bed-late')){
   // the door opens: she stands in it with the light of the hall behind her
   if(D.r7&&scenes.hall){const n=at('hall').NIGHT;if(n&&n.she)n.she.gone=1;D.r7.d.shut=false;D.r7.swing(1);doorSound('open',{gain:.5})}
   const F=this.fake(true);Object.assign(she,{gone:0,x:4.1,y:5.55,h:PI,v:0,clip:'idle',idle:0});this.torch(true);this.look('feet',1.6);await this.go(she,[[4.1,5.12]],.7);
   await this.talk('bed-made',{'light-under-door':()=>this.look('feet',1.2),'MRS. CALDWELL':()=>{if(this.counted===1){this.counted=2;this.look('count',1.4)}},
    CHARLIE:()=>{if(!this.counted)this.counted=1},                                   // "I count six feet." is her line after his first: from her side, the end of the bed
    'feet-go-in':()=>{if(F)F.his.move({x:FAKE.in_[0],y:FAKE.in_[1],z:FAKE.in_[2],h:0},{secs:.9}).then(()=>F.his.hide())},'door-shuts':()=>this.look('feet',1.2)});
   this.face(she,0);await this.wait(700);await this.go(she,[[4.1,6.2]],1);Object.assign(she,{gone:1,x:-50,y:-50});this.torch(false);this.shut();await this.wait(900)}
  this.look('pal',2.4);await this.wait(1500);
  const spokeToVera=$S.flag('dlg.altair-vera-won')||$S.flag('dlg.altair-vera-lost');
  await this.talk(spokeToVera?'bed-stand':'bed-dark',{'phone-lights-up':()=>this.look('dark',2.6)});
  cs.end();$S.time.advanceTo('04:05');$S.goal()}};
globalThis.Sign13&&Sign13.on&&Sign13.on('cutscene:skip',()=>{if(bedtime.on&&bedtime.set)bedtime.snap()});   // at the tap itself, before the script goes on
