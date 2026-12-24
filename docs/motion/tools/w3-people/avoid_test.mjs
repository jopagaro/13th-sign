// w3-people: NPC.walkTo with avoidance, two walkers (head-on, crossing, overtaking, a standing person in the way, Eli in the way): closest distance and arrival
import fs from 'fs';const src=fs.readFileSync(process.argv[2]||'people/npcstep.js','utf8');globalThis.SC=1;const NPC=new Function(src+';return NPC')();
const cases={headon:[[0,0,0,4],[0.05,4,0,0]],cross:[[0,0,0,4],[-2,2,2,2]],standing:[[0,0,0,4],[0.05,2,null]],overtake:[[0,0,0,5,1.1],[0,.8,0,5,.6]],eli:[[0,0,0,4],[0.1,2,null,null,0,'eli']],ring:[[0,0,0,4],[-.3,2,null],[.35,2.1,null]]};
for(const [k,C] of Object.entries(cases)){const P=C.map((c,i)=>({x:c[0],y:c[1],h:c[2]==null?Math.PI:Math.atan2(c[2]-c[0],c[3]-c[1]),sp:0,v:0,go:c[2]!=null,to:[c[2],c[3]],pace:c[4]||1,vx:0,vy:0}));globalThis.chars=P;globalThis.player=C.find(c=>c[5]==='eli')?P[1]:{};
 let mind=9,t=0,arr=[];for(;t<14;t+=1/30){for(const [i,p] of P.entries()){if(!p.go)continue;const left=NPC.walkTo(p,p.to[0],p.to[1],1/30,{pace:p.pace});if(left<.01&&!arr[i])arr[i]=t.toFixed(1)}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)mind=Math.min(mind,Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y))}
 console.log(k.padEnd(9),'closest',mind.toFixed(2),'m  arrived at',JSON.stringify(arr),'end',P.filter(p=>p.go).map(p=>[p.x.toFixed(2),p.y.toFixed(2)].join(',')).join(' '))}
