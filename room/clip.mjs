// Walks Eli from the edge of his bed to the door, leaning on furniture and walls on the way, one picture per frame.
// Frames are 640 x 360, four simulation steps apart (15 a second). Checks on every frame that he is inside the room and outside every blocker. Room coordinates; OX is added here.
for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
const OX=await e('OX');let k=0,bad=0;const out=process.env.OUT;
const frame=async o=>{const a=await e('demo.shot('+JSON.stringify({steps:4,move:1,keep:1,auto:1,...o})+')');writeFileSync(out+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'));
 const [x,y,st,ok]=await e('(()=>{const p=demo.pos();return [...p,rise<1||(inA(p[0],p[1])&&!BOXES.some(b=>p[0]>b[0]+1e-6&&p[0]<b[2]-1e-6&&p[1]>b[1]+1e-6&&p[1]<b[3]-1e-6))]})()');if(!ok){bad++;console.log('OUT OF BOUNDS',x-OX,y)}return [x-OX,y,st]};
await e('demo.shot({seat:1,keep:1,steps:20,size:[640,360]})');for(let i=0;i<8;i++)await frame({});
// [x, y, frames to keep pushing (0 = until reached)]
const path=[[1.7,2.3,0],[0.9,3.35,20],[2.1,3.9,0],[0.5,5.3,22],[2.6,4.3,0],[6,4.4,20],[4.0,1.5,24],[2.1,4.6,0],[2.1,5.4,0]];
for(const [x,y,push] of path){for(let i=0;i<(push||400);i++){const [px,py,st]=await frame({to:[x+OX,y]});if(st==='done'||(!push&&Math.hypot(px-x,py-y)<.25))break}console.log('leg',x,y,'->',(await e('demo.pos()')).map(v=>typeof v==='number'?+v.toFixed(2):v).join(' '))}
for(let i=0;i<6;i++)await frame({});
console.log('frames',k,'out of bounds',bad,'state',(await e('demo.pos()'))[2]);
