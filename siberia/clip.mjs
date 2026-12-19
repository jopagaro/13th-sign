// Walks the player from the street door to Gemma by the bikes (down the steps, through the strip curtain, across the lit floor), one picture per frame.
for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.shot({x:0,y:-10.6,h:0,v:0,steps:30})');
const path=[[0,-7.2,0],[0,-1.6,0],[0,1.6,0],[-.5,5.0,0],[-2.6,8.5,0],[-2.7,12.4,0],[-3.9,14.2,0],[-3.8,15.0,0]];let k=0;
for(const [x,y,run] of path)for(let i=0;i<500;i++){const [px,py,st]=await e('demo.pos()');if(Math.hypot(px-x,py-y)<.3||st==='done')break;
 const a=await e('demo.shot('+JSON.stringify({to:[x,y],run:!!run,steps:2,move:1,keep:1,auto:1})+')');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'))}
for(let i=0;i<30;i++){const a=await e('demo.shot({steps:2,move:1,keep:1,auto:1})');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'))}
console.log('frames',k,await e('demo.pos()'),await e("document.getElementById('end').style.opacity"));
