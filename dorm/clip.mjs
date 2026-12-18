for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.shot({x:0.25,y:31,h:3.1416,v:1.45,steps:30})');
for(let i=0;i<150;i++){const a=await e('demo.shot({v:'+(i>90?3.7:1.45)+',steps:2,move:1})');writeFileSync(process.env.OUT+'/f'+String(i).padStart(3,'0')+'.jpg',Buffer.from(a,'base64'))}
