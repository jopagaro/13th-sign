// Eli gets up from his desk and makes straight for the door. The straight line crosses the back right-hand desk, so he has to slide round it.
// One picture every 3 steps of 1/60 s (20 a second); every position is checked against the furniture boxes.
for(let i=0;i<300&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
const OUT=process.env.OUT,size=[800,450],boxes=await e('demo.boxes()'),log=[];let k=0,worst=9;
const save=a=>writeFileSync(OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'));
const check=async()=>{const [x,y,st,seat]=await e('demo.pos()');if(!(seat>0))for(const [x0,y0,x1,y1] of boxes){const d=Math.min(x-x0,x1-x,y-y0,y1-y);if(d>1e-3)console.log('INSIDE A BOX',x,y,[x0,y0,x1,y1]);worst=Math.min(worst,-d)}log.push([+x.toFixed(2),+y.toFixed(2)]);return [x,y,st]};
save(await e('demo.shot('+JSON.stringify({sit:1,steps:20,yaw:-.22,pitch:.12,size})+')'));
for(let i=0;i<8;i++)save(await e('demo.shot({steps:3,move:1,keep:1,f:0})'));
for(const [x,y] of [[2.8,.45],[2.8,-1.2]])for(let i=0;i<260;i++){const [px,py,st]=await check();if(Math.hypot(px-x,py-y)<.25||st==='done')break;save(await e('demo.shot('+JSON.stringify({to:[x,y],steps:3,move:1,keep:1,auto:1})+')'))}
for(let i=0;i<8;i++)save(await e('demo.shot({steps:3,move:1,keep:1,auto:1,f:0})'));
console.log('frames',k,'end',JSON.stringify(await e('demo.pos()')),'deepest into any box (m; above 0.001 would be inside):',(-worst).toFixed(4));console.log('path',JSON.stringify(log.filter((_,i)=>i%5===0)));
