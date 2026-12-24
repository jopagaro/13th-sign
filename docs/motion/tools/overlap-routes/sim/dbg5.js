const fs=require('fs');let s=fs.readFileSync(__dirname+'/sim.js','utf8');s=s.replace(/\nrun\('head on'[\s\S]*$/,'');
s+=`\nPEOPLE_ON.length=0;const a=person('w_vera',0,0,0),b=person('w_eli',-1.2,.3,0,{ghost:1});go(a,[[4,0]]);go(b,[[4,0]]);const h=1/30;
for(let f=0;f<200;f++){W.t+=h;for(const p of PEOPLE_ON){let mv=0;if(p.go&&p.go.pts.length)mv=npcGo(p,h,p.I);else if(p.aim!=null)npcTurn(p,p.aim,h,NPCW.turn);else npcCoast(p,h);p.v=mv;npcLegs(p,h,p.I,'stand',7)}
 if(f>100&&f%4==0)console.log(f,'a',a.s.toFixed(2),!!a.go,'b',b.s.toFixed(2),b.x.toFixed(2),'v',b.v.toFixed(2),'qw',(b.qw||0).toFixed(2),'d',Math.hypot(a.s-b.s,a.x-b.x).toFixed(2))}`;
eval(s);
