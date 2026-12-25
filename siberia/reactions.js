
// E on things and people for a short line at Siberia (fun-reactions; systems/interact13.js, the words in systems/reactions-friday.js).
// Packed after siberia.js (build.py). It never takes E while the page has its own: a talk in reach (#tip), a talk, a cutscene, the phone.
{const RI=window.Interact13,RD=window.Interact13Data;
 if(RI&&RD&&RD.friday&&campaign){
  const rkeep={},rnear=(x,y)=>npcs.find(n=>!n.who&&hypot(n.x-x,n.y-y)<.7)||null;
  const rwho=name=>rkeep[name]||(rkeep[name]=name==='black_shirt'?rnear(1.0,10.3):name==='ink_shirt'?rnear(-1.35,15.75):npcs.find(n=>n.who===name)||null);
  let ron=0;const rtip=$('tip');
  const rtick=()=>{requestAnimationFrame(rtick);if(!window.ready||!player)return;
   if(!ron){ron=1;RI.mount($('stage'),{accent:'#8fb0ff',who:rwho});RI.load(RD.friday.siberia);RI.canUse=()=>state==='play'}
   const st=campaign.mission.here&&campaign.mission.step()?campaign.mission.step().id:'';
   const ok=(st==='siberia'||st==='going-home')&&state==='play'&&!ring&&!campaign.busy&&!nearbyTalk(player)&&rtip.style.opacity!=='1';
   RI.tick({scene:'siberia',x:player.x,y:player.y,z:player.z||0,h:player.h,free:ok})};
  requestAnimationFrame(rtick)}}
