// Drives the player through walking, weaving, running, stopping and turning back, saving one picture per frame.
for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.shot({x:0.2,y:34,h:3.1416,v:0,steps:30})');
const seq=[[40,{f:1}],[28,{f:1,r:1}],[28,{f:1,r:-1}],[50,{f:1,run:true}],[24,{f:0}],[34,{f:-1}],[30,{f:1,r:-1}],[30,{f:1}]];let k=0;
for(const [n,o] of seq)for(let i=0;i<n;i++){const a=await e('demo.shot('+JSON.stringify({...o,steps:2,move:1,keep:1,auto:1})+')');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(3,'0')+'.jpg',Buffer.from(a,'base64'))}
