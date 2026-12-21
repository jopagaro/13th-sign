// On the way back, Caldwell checks the rooms in order. Being caught costs a
// demerit and changes the ending, but does not replay the drive or reset Eli.
function rounds(H){
 const night=H.NIGHT, she=night.she;
 H.hush();H.cast([she]);H.SPOTS.length=0;
 H.$('place').innerHTML='<b>North Hall</b><span id="floor">ground floor</span><span id="clock"></span>';
 const checks=Sign13Data.barks.caldwell_room_checks;
 const route=checks.map((b,i)=>({x:i<3?1:-1,y:[11,15,19,14,23,27][i],wait:3,face:i<3?PI/2:-PI/2,tag:i+1}));
 // she waits beside 207, not in front of it: the hall is 1.42 m from its middle to the wall here and she keeps him half a metre off,
 // so standing at y 32.5 she would close the doorway and he could never go to bed
 const AT207={x:1,y:33.4};
 route.push({...AT207,wait:90,face:PI,tag:7});
 let late=$S.flag('home.won')===0;
 const caught=()=>{
   if(!late){late=true;$S.flag('home.caught',1);H.hush();H.say('MRS. CALDWELL','Mr. Ophiuchus. Room 207. Now.')}
 };
 const sim=Stealth.init({...H.world([]),guards:[{...H.GUARDS[0],x:1,y:late?AT207.y:10,h:late?PI:0,route,range:7,hearing:.8}],
   onCaught:caught,onWaypoint(g,w){
     if(w.tag===7){caught();return}
     if(Math.abs(g.y-H.player.y)<12){const b=checks[w.tag-1];H.say(b.who,b.text)}
   }});
 Stealth.bind('caldwell',she);sim.update(0,H.player);
 H.MODE={stairs:false,held:0,hint:()=>late?'':night.hint.call({sim}),
   update(dt){
     if(H.player.z<-.4)return;
     if(!late)night.out=Stealth.update(dt,H.player);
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
