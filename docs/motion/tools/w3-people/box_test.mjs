// w3-people: NPC.walkTo past furniture (BOXES as the pages have them: grown by 0.2 m) in node: a table across the way, a long table broadside, between two tables, and a mark at the table
import fs from 'fs';const src=process.argv[2]||'people/npcstep.js';
const NPC=new Function('SC','CROWD','setPoseW','buildW',fs.readFileSync(src,'utf8')+';return NPC')(1.088,{},()=>{},null);
const cases={'table across':{b:[[-.78,1.3,.78,2.9]],from:[0,0],to:[0,4.2]},'long table broadside':{b:[[-2,1.6,2,2.6]],from:[.3,0],to:[0,4.5]},
 'between two tables':{b:[[-2.2,1.6,-.45,2.6],[.45,1.6,2.2,2.6]],from:[-1.5,0],to:[1.2,4.5]},'to a chair at a table':{b:[[-.8,1.6,.8,2.6]],from:[2,0],to:[0,1.35]},'to a place across the table':{b:[[-.8,1.6,.8,2.6]],from:[0,0],to:[0,2.85]}};
for(const [nm,C] of Object.entries(cases)){globalThis.BOXES=C.b;const c={x:C.from[0],y:C.from[1],z:0,h:0,v:0};globalThis.chars=[c];let worst=0,t=0,left=9;
 for(;t<20&&left>.012;t+=1/60){left=NPC.walkTo(c,C.to[0],C.to[1],1/60,{pace:1.1});for(const b of C.b){const q=[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2],dx=Math.max(q[0]-c.x,0,c.x-q[2]),dy=Math.max(q[1]-c.y,0,c.y-q[3]);const ins=dx===0&&dy===0,d=ins?.25+Math.min(c.x-q[0],q[2]-c.x,c.y-q[1],q[3]-c.y):.25-Math.hypot(dx,dy);worst=Math.max(worst,d)}}
 console.log(nm.padEnd(24),'arrived',left<=.012,'t',t.toFixed(1),'end',c.x.toFixed(3),c.y.toFixed(3),'worst overlap with the real table',(Math.max(0,worst)*100).toFixed(1),'cm')}
