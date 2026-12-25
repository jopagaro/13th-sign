// ---------- the school's insides by the clock (visual-places, 24 Dec 2026) ----------
// Friday's free time runs from 3:30 to 10:30 on Play13's clock (Sign13.time), and Saturday has its dusk window: indoors the light now follows it.
// Main (the wing: corridor, stair, library, Great Hall, entrance hall, chapel, Long Room), Room 12 (the classroom) and North Hall (the hall) go from
// the afternoon through a low gold sun to dusk and night: the sun fades out of the windows, the measured daylight drains away and what is left is the
// lamps' warm light; the glass goes deep blue and then black. Each scene is only touched through its own light object or ENV; Black Tie and Monday set their own light and are left alone. Hooks into main.js (HOOKS.step), as play.js does.
// Uniform eveC (rgb: what the glass lets through, w: how far it has gone) is read by ../opening/wing/light.glsl.js and ../classroom/classroom.js;
// ENV.dayK (0..1) by ../dorm/dorm.js (North Hall's day lamps and ambient light).
(()=>{
 const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mx=(a,b,k)=>a+(b-a)*k,mx3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 const WING_SUN=[3.6,2.75,1.65],ROOM_SUN=[3.6,2.75,1.65],ROOM_AMB=[.2,.185,.17],ROOM_SKY=[.36,.39,.44];
 let last=-1,touched=false;
 // how the evening stands at hour h: gold (the sun low and warm), sun (left of it), dusk (the glass dims), night (the lamps are all there is)
 function at_(h){return {gold:sm(16.6,18.2,h),sun:1-sm(17.5,18.6,h),dusk:sm(17.6,18.9,h),night:sm(18.4,19.9,h),day:1-sm(17.9,19.6,h)}}
 function glass(e){return [...mx3([.78,.56,.6],[.04,.055,.13],e.night),e.dusk]}
 function wing(e){const S=scenes.wing&&scenes.wing.scene,L=S&&S.LIGHT;if(!L||S.ENV&&S.ENV.morning)return;
  const w=[1,mx(1,.72,e.gold),mx(1,.46,e.gold)];L.sunC=WING_SUN.map((v,i)=>v*w[i]*e.sun);
  // the measured daylight (and its fill) times (1 + morn.rgb): drained by night to the lamps' warm share; morn.w stays 0 (the morning's sky)
  L.morn=[-.66*e.night+.04*e.gold*(1-e.night),-.72*e.night-.02*e.gold*(1-e.night),-.81*e.night-.1*e.gold*(1-e.night),0];L.eveC=glass(e)}
 function classroom(e){const S=scenes.classroom&&scenes.classroom.scene,L=S&&S.ENV&&S.ENV.cLIGHT;if(!L)return;
  const w=[1,mx(1,.72,e.gold),mx(1,.46,e.gold)];L.sunC=ROOM_SUN.map((v,i)=>v*w[i]*e.sun);L.ambC=ROOM_AMB.map(v=>v*mx(1,.55,e.night));
  L.skyC=mx3(ROOM_SKY,[.03,.04,.08],e.night).map(v=>v*mx(1,.8,e.dusk));L.eveC=glass(e)}
 function hall(e){const S=scenes.hall&&scenes.hall.scene;if(S&&S.ENV)S.ENV.dayK=e.day}
 function reset(){const W=scenes.wing&&scenes.wing.scene;if(W&&W.LIGHT&&!(W.ENV&&W.ENV.morning)){W.LIGHT.sunC=WING_SUN.slice();W.LIGHT.morn=[0,0,0,0];W.LIGHT.eveC=[1,1,1,0]}
  const C=scenes.classroom&&scenes.classroom.scene,L=C&&C.ENV&&C.ENV.cLIGHT;if(L){L.sunC=ROOM_SUN.slice();L.ambC=ROOM_AMB.slice();L.skyC=ROOM_SKY.slice();L.eveC=[1,1,1,0]}
  const H=scenes.hall&&scenes.hall.scene;if(H&&H.ENV)H.ENV.dayK=null;touched=false;last=-1}
 HOOKS.step.push(()=>{const T=window.Sign13&&Sign13.time;if(!T)return;
  if(director.bt||director.mon){if(touched)reset();return}   // (night steps follow the clock too: the wing by night is dark, as it should be)
  let h=((T.get()%1440)+1440)%1440/60;if(h<5)h=23;else if(h<12){if(touched)reset();return}   // after midnight is still night; a morning is the morning's own light
  if(Math.abs(h-last)<1/240&&touched)return;last=h;touched=true;const e=at_(h);wing(e);classroom(e);hall(e)});
 window.Evening13={at:at_,reset};
})();
