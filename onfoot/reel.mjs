// Records the Phase 3 moves one after another, a cut between each: open a door and step in, crouch-walk, sit and get up, pick up, stairs, a turn on the spot.
// Run like shots.mjs with OUT=<folder for frames>, then: ffmpeg -framerate 30 -i f%04d.jpg -c:v libx264 -pix_fmt yuv420p moves.mp4
for(let i=0;i<300&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
const P=Math.PI,x='demo.info().x',base={size:[1280,720],steps:2,hud:1,move:1,keep:1,auto:1},drop=['x','y','h','v','key','crouch','job','yaw','pitch'];
// each entry: shot options, seconds, and optionally a condition that ends it early
const reel=[
 // door 208: walk up, E, the leaf swings in, step into the doorway
 [{job:0,x:-.3,y:33.9,h:-2.3,yaw:-2.1,pitch:.12,auto:0,to:[-1,32.9]},.6],[{key:'e',auto:0},2.3],[{to:[-2.7,32.5]},1.7,x+'<-2.62'],[{},.25],
 // crouch: walking, C, crouch-walk
 [{job:0,x:.3,y:21,h:P,yaw:P,pitch:.14,v:1.3,to:[.3,10]},.45],[{key:'c',to:[.3,10]},1.9],
 // sofa: E to sit, a moment seated, forward to stand
 [{job:0,x:4.95,y:24.4,h:P,yaw:2.64,pitch:.22,auto:0},.3],[{key:'e',auto:0},4,"demo.info().mode==='sit'"],[{auto:0},.7],[{f:1,auto:0},.2],[{auto:0},2,'!demo.info().busy'],
 // the car keys on the coffee table
 [{to:[4.62,24.42],pitch:.3,auto:0},.45],[{key:'e',auto:0},2.5,'demo.info().hidden&&!demo.info().busy'],[{auto:0},.2],
 // down the stairs
 [{job:0,x:-2.3,y:1.2,h:-P/2,yaw:-P/2,pitch:.38,v:1.3,to:[-4.95,1.2]},3.5,x+'<-4.88'],
 // a turn on the spot: he faces away, the stick is pulled back
 [{job:0,x:.2,y:30.2,h:P,yaw:P+.25,pitch:.24,auto:0},.3],[{f:-1,auto:0},1.3]];
let k=0;const marks=[];for(const [opt,sec,until] of reel){if(opt.job===0)marks.push(k);for(let i=0;i<Math.round(sec*30);i++){const o={...base,...opt};if(i)for(const d of drop)delete o[d];
 const a=await e('demo.shot('+JSON.stringify(o)+')');writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'));if(until&&await e(until))break}}
console.log('frames',k,'segments start at',marks.join(' '),JSON.stringify(await e('demo.info()')));
