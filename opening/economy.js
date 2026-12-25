// ---------- economy (24 Dec 2026): a rematch from the phone in free time, and back to where he stood ----------
// systems/races13.js lets the phone start a rematch only in a Play13 free-time window, outside on the quad (Races13.whyNot). It keeps
// where he stood and the clock in the save (rm.back); coming back, the step is entered as usual and this puts him back on the quad, on
// the same spot and facing the same way, at the same time. Packed after main.js with the other opening files (they hook into HOOKS).
{const PH=()=>window.Phone13;
 if(PH())PH().backHook=true;
 HOOKS.step.push((dt,a,p)=>{const P=PH();if(!P||!a||!p)return;const h=P.here||(P.here={});h.scene=a.name;h.x=p.x;h.y=p.y;h.z=p.z||0;h.h=p.h||0});
 HOOKS.start.push(id=>{const R=window.Races13,b=R&&R.comeBack&&R.comeBack(id);if(!b||b.scene!=='yard'||!scenes.yard)return;
  const Y=at('yard');if(!Y||!Y.player)return;
  for(const n in scenes)scenes[n].host.style.opacity=0;active=scenes.yard;active.host.style.opacity=1;
  Object.assign(Y.player,{x:b.x,y:b.y,z:b.z||0,h:b.h});Y.cam={camX:b.x,camY:b.y,camYaw:b.h,camPitch:.08}})}
