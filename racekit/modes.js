// ---------- racekit: free drive, rematch and time trial (racing, 24 Dec 2026) ----------
// pack.py puts this right after engine.js, before the road's own files, so systems/races13.js (economy: the last of a road's files) can
// call it. RACE_MODES.<mode>(ROUTE) changes a road's ROUTE in place for that mode and marks it (ROUTE.__mode). race.js does the same by
// itself when the address says #play=free|rematch|trial and nothing has done it yet. On a story page these run without the story (no m=).
//  free     the page's road with traffic, no clock, nobody to race and nowhere to be: it ends when the car stops at the end of the road
//  rematch  the race as it was, the same rivals at their own skill and a touch sharper (they remember it), no story talk
//  trial    the road alone against the clock: the limit is the par time (a clean run at the full limits, race.js AIK.par) x 1.15;
//           RT.par is set for the medals (economy: par x1, x1.07, x1.15)
var RACE_MODES={
 free(R){if(!R||R.__mode)return R;R.__mode='free';
  Object.assign(R,{mode:'cruise',free:true,opponents:[],flyby:0,intro:false,stop:undefined,dest:'The end of the road',winText:'End of the road',music:.42,
   park:{x:[-30,30]},traffic:R.traffic||.45});return R},
 rematch(R){if(!R||R.__mode)return R;R.__mode='rematch';R.rematch=true;if(typeof window==='object')window.RACE_AI_SCALE=1.02;return R},
 trial(R){if(!R||R.__mode)return R;R.__mode='trial';Object.assign(R,{mode:'timetrial',opponents:[],bonus:0,parLimit:true,limit:R.limit||0,intro:false});return R}};
if(typeof window==='object')window.RACE_MODES=RACE_MODES;
