// On the way back, Caldwell checks the rooms in order. Being caught costs a
// demerit and changes the ending, but does not replay the drive or reset Eli.
function rounds(H){
 const night=H.NIGHT, she=night.she;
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
 // late: he lost the race home and she is at 207 already, or she caught him on the way before the page was loaded again
 let late=$S.flag('home.won')===0||!!$S.flag('home.caught'),sent=false;
 const caught=()=>{
   if(!late){late=true;sent=true;$S.flag('home.caught',1);H.hush();H.say('MRS. CALDWELL','Mr. Ophiuchus. Room 207. Now.')}
 };
 // Seen is caught, and so is being heard running (Charlie: SHE CAN HEAR RUNNING): there is no outrunning her to his own door.
 const sim=Stealth.init({...H.world([]),guards:[{...H.GUARDS[0],x:1,y:late?AT207.y:10,h:late?PI:0,route,range:7,hearing:.8,walkSpeed:.95}],
   onCaught:caught,onSeen:caught,onHeard(g,e){if(e.kind==='steps'&&H.player.v>2.1)caught()},onWaypoint(g,w){
     if(w.tag===7){caught();return}
     if(Math.abs(g.y-H.player.y)<12){const b=checks[w.tag-1];H.say(b.who,b.text)}
   }});
 Stealth.bind('caldwell',she);sim.update(0,H.player);
 // upstairs, while she is still doing the rooms and he is on his feet, the tip says what to do about it
 const hint=()=>{if(late||H.player.z<-.4)return '';const h=night.hint.call({sim});if(h)return h;
  return !H.player.crouch&&Math.hypot(she.x-H.player.x,she.y-H.player.y)<18?'Crouch. She is doing the rooms':''};
 H.MODE={stairs:false,held:0,hint,
   update(dt){
     if(H.player.z<-.4)return;
     if(!late)night.out=Stealth.update(dt,H.player);
     else if(sent){
       // caught on the way: she goes on to 207 ahead of him, so that she is in his room when he gets there
       const dx=AT207.x-she.x,dy=AT207.y-she.y,d=Math.hypot(dx,dy),v=d>.05?Math.min(1.1,d*2):0;
       if(v){const m=Math.min(d,v*dt);she.x+=dx/d*m;she.y+=dy/d*m;she.h=Math.atan2(dx,dy)}else she.h=PI;she.v=v;
     }
     else she.v=0;
     if(!H.ENV.is207()&&far(H.player,[H.DW,32.5])<1.6)H.ENV.open207();
   },
   hud(dt){
     if(late||H.player.z<-.4)H.OUTSIDE.hud(dt);else night.hud(dt);
     H.$('goal').textContent=H.player.z<-.4?'Up the stairs':H.ENV.is207()?'Room 207':'Room 207 · '+far(H.player,[H.DW,32.5]).toFixed(0)+' m';
   }};
}
async function lightsOut(){
 const late=$S.flag('home.won')===0||$S.flag('home.caught');
 await $S.dialogue.play(late?'bed-late':'bed-made');
 if(late){$S.flag('home.demerit',1);$S.save()}
 const spokeToVera=$S.flag('dlg.altair-vera-won')||$S.flag('dlg.altair-vera-lost');
 await $S.dialogue.play(spokeToVera?'bed-stand':'bed-dark');
 $S.time.advanceTo('04:05');$S.goal();
}
