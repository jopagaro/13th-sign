// Walks the player through the whole floor (corridor, common room, window bays, landing, stairs), one picture per frame.
for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.shot({x:0.2,y:35.5,h:3.1416,v:0,steps:30})');
const path=[[0.2,30.5,1],[0.5,25.6,0],[2.6,24.3,0],[5.7,24.3,0],[5.95,27.65,0],[2.5,27.7,0],[0,25,0],[-.4,19,1],[-.7,12,0],[0,7.6,0],[-1.2,3.6,0],[-2.3,1.2,0],[-4.6,1.2,0]];let k=0;
for(const [x,y,run] of path)for(let i=0;i<400;i++){const [px,py,st]=await e('demo.pos()');if(Math.hypot(px-x,py-y)<.3||st==='done')break;
 const a=await e('demo.shot('+JSON.stringify({to:[x,y],run:!!run,steps:2,move:1,keep:1,auto:1})+')');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'))}
for(let i=0;i<30;i++){const a=await e('demo.shot({steps:2,move:1,keep:1,auto:1})');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'))}
console.log('frames',k,await e('demo.pos()'));
