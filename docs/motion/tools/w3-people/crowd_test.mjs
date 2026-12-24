// w3-people: 8 walkers crossing a 6 m circle (20 seeds) through NPC.walkTo at 30/60/144 Hz: closest pass while both are more than 0.8 m from their marks, arrivals, turn rate
import fs from 'fs';globalThis.SC=1;const NPC=new Function(fs.readFileSync(process.argv[2]||'people/npcstep.js','utf8')+';return NPC')();globalThis.player={};
for(const dt of [1/30,1/60,1/144]){let R=[];for(let s=0;s<20;s++){let seed=s*7+1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const P=[];for(let i=0;i<8;i++){const a=i*Math.PI/4+(rnd()-.5)*.3,b=a+Math.PI+(rnd()-.5)*.8;const p={x:3*Math.sin(a),y:3*Math.cos(a),h:a+Math.PI,sp:0,to:[3*Math.sin(b),3*Math.cos(b)],pace:.9+.2*rnd()};NPC.me(p).seed=rnd()*99;P.push(p)}
 globalThis.chars=P;let mind=9,maxom=0,done=0,arrT=0;for(let t=0;t<30;t+=dt){done=0;for(const p of P){const h0=p.h;const l=NPC.walkTo(p,p.to[0],p.to[1],dt,{pace:p.pace});if(l<.02)done++;maxom=Math.max(maxom,Math.abs(p.h-h0)/dt)}if(done===8&&!arrT)arrT=t;
  for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);const ei=Math.hypot(P[i].x-P[i].to[0],P[i].y-P[i].to[1]),ej=Math.hypot(P[j].x-P[j].to[0],P[j].y-P[j].to[1]);if(ei>.8&&ej>.8)mind=Math.min(mind,d)}}
 R.push([mind,done,maxom,arrT])}
 const ms=R.map(r=>r[0]).sort((a,b)=>a-b);console.log('dt',dt.toFixed(4),'| closest min',ms[0].toFixed(2),'p10',ms[2].toFixed(2),'median',ms[10].toFixed(2),'| all 8 arrived in',R.filter(r=>r[1]===8).length,'/20, mean time',(R.reduce((a,r)=>a+r[3],0)/20).toFixed(1),'s | max turn rate',Math.max(...R.map(r=>r[2])).toFixed(1))}
