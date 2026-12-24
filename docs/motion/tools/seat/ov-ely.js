// motion-seat probe (Elysium): worst overlap so far of each walker with the ring's tulip chairs (round, r .29) as a 0.2 m body disc; own chair left out once
// they are turning round in front of it or getting up from it (the calves meet the seat front, as they should); window.__ov = {name: cm}
(()=>{const O=window.__ov||(window.__ov={}),C=[];for(let i=0;i<13;i++)C.push(pol(RING,ringA(i)));
 for(const c of chars){if(c===player||c.off)continue;const j=c.seatS&&c.seatS.job,mv=(j&&(j.ph==='walk'||j.ph==='turn'||(j.kind==='up'&&j.ph==='clip')))||(c.route&&!c.seated);if(!mv)continue;
  const own=c.seatS&&c.seatS.job&&c.seatS.job.q&&c.seatS.job.q.ring,late=j&&j.ph!=='walk';
  for(let i=0;i<13;i++){if(late&&i===own)continue;const d=.49-Math.hypot(c.x-C[i][0],c.y-C[i][1]);if(d>0){const k=c.id||'?';O[k]=Math.max(O[k]||0,Math.round(d*100))}}}
 return 1})()
