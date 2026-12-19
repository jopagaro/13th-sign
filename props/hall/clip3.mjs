// Walks the player through the whole furnished floor (corridor, common room round the sofas and behind them, landing, stairs).
// One picture per frame; EVERY=n keeps only each n-th. The route keeps to the walkways between the props' blockers.
for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.shot({x:0.2,y:35.5,h:3.1416,v:0,steps:30})');
const every=+(process.env.EVERY||1),log=[];
const path=[[0.2,30.5,1],[0.4,25.3,0],[2.7,25.0,0],[3.0,25.97,0],[5.2,25.97,0],[5.25,25.0,0],[5.2,25.97,0],[3.0,25.97,0],[2.85,27.87,0],[5.0,27.87,0],[2.85,27.87,0],[0.2,25.6,0],
 [-.4,19,1],[-.7,12,0],[0,7.6,0],[-2.9,5.7,0],[-2.9,3.4,0],[-1.2,3.2,0],[-2.3,1.2,0],[-4.6,1.2,0]];let k=0,f=0;
const save=a=>{if(f++%every===0)writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'))};
for(const [x,y,run] of path){let got=0;for(let i=0;i<150;i++){const [px,py,st]=await e('demo.pos()');if(Math.hypot(px-x,py-y)<.3||st==='done'){got=1;break}
  save(await e('demo.shot('+JSON.stringify({to:[x,y],run:!!run,steps:2,move:1,keep:1,auto:1})+')'))}
 const [px,py]=await e('demo.pos()');log.push([x,y,got?'reached':'MISSED at '+px.toFixed(2)+','+py.toFixed(2)].join(' '))}
for(let i=0;i<30;i++)save(await e('demo.shot({steps:2,move:1,keep:1,auto:1})'));
console.log('frames',k,await e('demo.pos()'));console.log(log.join('\n'));
