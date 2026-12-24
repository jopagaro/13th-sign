// w3-people: a doorway (walls either side, inA as the pages have it) with someone standing just past it, and two people meeting in a 1.6 m corridor: nobody off the floor
import fs from 'fs';const src=process.argv[2]||'people/npcstep.js';
const NPC=new Function('SC','CROWD','setPoseW','buildW',fs.readFileSync(src,'utf8')+';return NPC')(1.088,{},()=>{},null);
const run=(nm,inA,walkers,still,T=20)=>{globalThis.inA=inA;globalThis.BOXES=[];const W=walkers.map(([x,y,tx,ty])=>({x,y,z:0,h:Math.atan2(tx-x,ty-y),v:0,tx,ty})),S=still.map(([x,y])=>({x,y,z:0,h:0,v:0}));globalThis.chars=[...W,...S];
 let off=0,close=9,t=0;const arr=W.map(()=>null);for(;t<T&&arr.some(a=>a===null);t+=1/60){W.forEach((c,i)=>{if(arr[i]!==null)return;const l=NPC.walkTo(c,c.tx,c.ty,1/60,{pace:1.1});if(l<.012)arr[i]=t;
  for(const [dx,dy] of [[.2,0],[-.2,0],[0,.2],[0,-.2]])if(!inA(c.x+dx,c.y+dy))off=Math.max(off,1);if(!inA(c.x,c.y))off=2});for(const a of chars)for(const b of chars)if(a!==b)close=Math.min(close,Math.hypot(a.x-b.x,a.y-b.y))}
 console.log(nm.padEnd(30),'arrived',arr.map(a=>a===null?'NO':a.toFixed(1)).join(','),'| centre off the floor',off===2?'YES':'no','| body touching a wall',off>=1?'yes':'no','| closest',close.toFixed(2))};
run('doorway, someone past it',(x,y)=>y<2?Math.abs(x)<3:y<2.3?Math.abs(x)<.5:Math.abs(x)<3,[[0,0,0,4.5]],[[0,2.9]]);
run('corridor 1.6 m, head-on',(x,y)=>Math.abs(x)<.8&&y>-1&&y<9,[[0,0,0,8],[0,8,0,0]],[]);
run('corridor 1.2 m, overtaking a stander',(x,y)=>Math.abs(x)<.6&&y>-1&&y<9,[[0,0,0,8]],[[0,4]]);
