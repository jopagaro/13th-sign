// Walks the player from the doors to Vera's friends at the bar and saves the frames. STEP is how many sixtieths of a second pass
// between pictures (5 gives 12 a second), SIZE the picture size; both are kept small so the software renderer keeps up.
// Join the frames with: ffmpeg -framerate 12 -i f%04d.jpg -pix_fmt yuv420p walk.mp4
const step=+(process.env.STEP||5),size=(process.env.SIZE||'640x360').split('x').map(Number);
for(let i=0;i<900&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
await e('demo.size='+JSON.stringify(size));
await e('demo.shot({x:0,y:-3.3,h:0,v:0,steps:20})');
const path=[[0,-.3],[.05,1.6],[.3,5.2],[.55,9.4],[.62,11.35]];let k=0;
const save=a=>writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'));
for(const [x,y] of path)for(let i=0;i<400;i++){const [px,py,st]=await e('demo.pos()');if(Math.hypot(px-x,py-y)<.35||st==='done')break;
 save(await e('demo.shot('+JSON.stringify({to:[x,y],steps:step,move:1,keep:1,auto:1})+')'))}
for(let i=0;i<Math.ceil(40/step);i++)save(await e('demo.shot('+JSON.stringify({steps:step,move:1,keep:1,auto:1})+')'));
console.log('frames',k,await e('demo.pos()'));
