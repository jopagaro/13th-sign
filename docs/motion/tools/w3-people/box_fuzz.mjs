// w3-people: walkTo past 1-4 random tables (BOXES grown by .2 as on the pages), random start and end clear of them: arrival, overlap with the real tables, time against the straight line
import fs from 'fs';const src=process.argv[2]||'people/npcstep.js';let sd=+(process.env.SEED||5);const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const NPC=new Function('SC','CROWD','setPoseW','buildW',fs.readFileSync(src,'utf8')+';return NPC')(1.088,{},()=>{},null);
let ok=0,N=300,ov=[],slow=[],stuck=[];const dt=+(process.env.DT||1/60);
for(let k=0;k<N;k++){const B=[];for(let i=0;i<1+R()*4|0;i++){const cx=R()*8-4,cy=R()*8-4,w=.6+R()*2.4,h=.6+R()*1.2,sw=R()<.5;const W=sw?h:w,H=sw?w:h;B.push([cx-W/2-.2,cy-H/2-.2,cx+W/2+.2,cy+H/2+.2])}
 const clear=(x,y)=>B.every(b=>x<b[0]-.35||x>b[2]+.35||y<b[1]-.35||y>b[3]+.35);let s,e;do s=[R()*10-5,R()*10-5];while(!clear(...s));do e=[R()*10-5,R()*10-5];while(!clear(...e)||Math.hypot(e[0]-s[0],e[1]-s[1])<2);
 globalThis.BOXES=B;const c={x:s[0],y:s[1],z:0,h:Math.atan2(e[0]-s[0],e[1]-s[1]),v:0};globalThis.chars=[c];let w=0,t=0,left=9;
 for(;t<40&&left>.012;t+=dt){left=NPC.walkTo(c,e[0],e[1],dt,{pace:1.1});for(const b of B){const q=[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2],dx=Math.max(q[0]-c.x,0,c.x-q[2]),dy=Math.max(q[1]-c.y,0,c.y-q[3]);w=Math.max(w,dx===0&&dy===0?.25+Math.min(c.x-q[0],q[2]-c.x,c.y-q[1],q[3]-c.y):.25-Math.hypot(dx,dy))}}
 if(left<=.012)ok++;else stuck.push(k);ov.push(Math.max(0,w));slow.push(t/(Math.hypot(e[0]-s[0],e[1]-s[1])/1.1))}
ov.sort((a,b)=>a-b);slow.sort((a,b)=>a-b);const q=(A,p)=>A[Math.min(A.length-1,Math.floor(p*A.length))];
console.log(src.split('/').pop(),'dt',dt.toFixed(4),'arrived',ok,'/',N,'| overlap cm: p50',(q(ov,.5)*100).toFixed(1),'p90',(q(ov,.9)*100).toFixed(1),'max',(ov.at(-1)*100).toFixed(1),'| time vs straight p50',q(slow,.5).toFixed(2),'p90',q(slow,.9).toFixed(2),'| stuck',stuck.slice(0,8).join(','));
