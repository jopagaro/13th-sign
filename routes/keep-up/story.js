// ---------- the story: only when the page is opened as a step of the run (#m=friday&s=keep-up, see ../../systems) ----------
// Opened alone or with a plain #next=, none of this does anything.
if(!testing&&/[#&]m=/.test(location.hash)){
 // the kit skips its title screen for #from=; main.js reads the address after this file has run
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=courtyard&'+location.hash.slice(1));
 const S=window.Sign13,style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.racing .s13-obj{display:block}';document.head.append(style);
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});          // the chapter card stands on black while the road loads
 if(S.mission.here){
  // the card stands there, also after a reload, until the road is ready
  const card={date:S.time.dateLabel(),title:S.mission.step().title,sub:S.time.label()};if(!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}   // reached by a join: the courtyard's last picture stands there instead (../../systems/held.js)

  const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);document.querySelector('.s13-card').style.transition='';S.ui.card(card,1500);S.ui.fade(false);
   // the objective shows for the first seconds of the race, then leaves the picture to the race
   const box=document.querySelector('.s13'),tell=setInterval(()=>{if(clock<21.5)return;const on=clock<28&&!r.end;box.classList.toggle('racing',on);if(clock>=28)clearInterval(tell)},250)},30);
  // at the kerb, the picture black: won or lost, the night goes on. Altair's people know which it was
  const alone=depart;depart=()=>{if(leaving)return;leaving=true;S.flag('race.won',r.won?1:0);S.flag('race.time',+r.finishTime.toFixed(2));silence();if(!S.goal()){leaving=false;alone()}};
  // Esc on the pause screen: back to the list of scenes, where Continue picks the race up again
  title=()=>{if(!r.end){silence();location.href='../../PLAY.html'}}
 }else S.ui.fade(false,1)
}
