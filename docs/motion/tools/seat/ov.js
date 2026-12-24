// motion-seat probe: worst overlap so far of each person in a SEAT job (walk/turn) with the page's furniture boxes (body as a 0.2 m disc; own seat's box left out
// from the turn on: the calves meet the seat front there, as they should); window.__ov = {name: cm}
(()=>{const O=window.__ov||(window.__ov={}),r=.2,dB=(x,y,b)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-y,0,y-b[3]));
 for(const c of (typeof chars!=='undefined'?chars:[])){const j=c.seatS&&c.seatS.job;if(!j||(j.ph!=='walk'&&j.ph!=='turn'&&!(j.kind==='up'&&j.ph==='clip')))continue;const q=j.q;
  for(const b0 of BOXES){const b=[b0[0]+.2,b0[1]+.2,b0[2]-.2,b0[3]-.2];if(j.ph!=='walk'&&q&&q.x>b[0]-.35&&q.x<b[2]+.35&&q.y>b[1]-.35&&q.y<b[3]+.35)continue;
   const d=r-dB(c.x,c.y,b);if(d>0){const k=(c.id||c.who||'?');O[k]=Math.max(O[k]||0,Math.round(d*100))}}}
 return JSON.stringify(O)})()
