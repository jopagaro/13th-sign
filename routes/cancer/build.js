// ---------- CANCER: puts the road together ----------
// The rig's roof is cut before the kit turns the packed meshes into buffers (meshes() lets go of them), see cabParts() in people.js
const setupRoute=()=>{matArrays();PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};RAW=decode(data.bin);hooks()};
function signs(){
 // rows 0-5 and 7: boards 8:1; row 6: eight square signs
 const img=document.createElement('canvas');img.width=1024;img.height=2048;const g=img.getContext('2d'),H=128;g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 bd(0,'#f6f1e6','#d86a2e');fit('THE  SOLARIUM',512,64,'bold 76px Georgia',930);
 bd(1,'#23463c','#f4ead0');fit('DR. AND MRS. FOLGER  ·  NO TURNING',512,H+64,'italic bold 50px Georgia',940);
 bd(2,'#4a3322','#f1e2bd');fit('THE  LIGHTHOUSE',512,2*H+48,'bold 62px Georgia',940);fit('ROAD  ENDS  ·  ONE  WAY  ROUND  THE  POINT',512,2*H+98,'bold 28px Arial',940);
 bd(3,'#2c5a44','#f2ecd8');fit('ELLERY  COVE  ·  COME  BACK  SOON',512,3*H+64,'bold 56px Georgia',940);
 for(let i=4;i<16;i++)if(i!==6){bd(i,'#f6f1e6','#d86a2e')}
 bd(4,'#1f3d38','#f2ecd8');fit('CHANGING  CABINS',512,4*H+66,'bold 64px Georgia',900);
 bd(5,'#f6f1e6','#d86a2e');fit('THE  BAR',512,5*H+66,'italic bold 70px Georgia',900);
 bd(7,'#f6f1e6','#23463c');fit('MEMBERS  ·  BEACH  STAIRS',512,7*H+66,'bold 54px Georgia',940);
 const tile=(j,f)=>{g.save();g.translate(j*H,6*H);g.beginPath();g.rect(0,0,H,H);g.clip();f();g.restore()},Y='#ffb41e',B='#16181b';
 for(const j of [0,1])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=24;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(84),8);g.lineTo(m(35),64);g.lineTo(m(84),120);g.stroke()});
 texture('signs',img,false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cabParts();
 solarium();cabinDoors();solBeach();lighthouse();houses();beach();slopes();step('places');
 carriageway(roadStart+2,A.k);edges();step('road');terrain();step('terrain');surfLine();stacks();verge();fogs();step('surf');far();
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 // the race alone (no story): Eli in the cream car from the start, his own red one parked
 if(!STORY){mine('cream');CARS.cream.show=CARS.turbo.show=0;CARS.red.show=1;SHEET.off=1}
}
