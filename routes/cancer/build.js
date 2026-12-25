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
 // w3-coast: row 9 the Boatyards' board at their lane (Aquarius has the yard's own); row 6 tile 3 the state route shield, tile 4 FALLING ROCKS before the Big Sur cut
 bd(9,'#3b2a20','#efe2c4');fit('←  THE  BOATYARDS',512,9*H+50,'bold 60px Georgia',940);fit('MOORINGS  ·  HAUL-OUT  ·  REPAIRS',512,9*H+100,'bold 28px Arial',940);
 const tile=(j,f)=>{g.save();g.translate(j*H,6*H);g.beginPath();g.rect(0,0,H,H);g.clip();f();g.restore()},Y='#ffb41e',B='#16181b';
 for(const j of [0,1])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=24;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(84),8);g.lineTo(m(35),64);g.lineTo(m(84),120);g.stroke()});
 // row 6, tile 2: the yellow diamond before the point, a road that goes up, once round to the right and back (drawn turned a quarter, the board is hung as a diamond)
 tile(2,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=6;g.strokeRect(7,7,H-14,H-14);g.translate(64,64);g.rotate(-PI/4);g.lineWidth=14;g.lineCap='butt';
  g.beginPath();g.moveTo(0,50);g.lineTo(0,14);g.stroke();g.beginPath();g.arc(0,-10,25,PI/2+.55,PI/2-.2,false);g.stroke();
  g.fillStyle=B;g.beginPath();g.moveTo(25,14);g.lineTo(43,-12);g.lineTo(7,-12);g.closePath();g.fill()});
 tile(3,()=>{g.fillStyle='#f4f4ee';g.fillRect(0,0,H,H);g.fillStyle='#1d6b3a';g.beginPath();g.moveTo(64,10);g.quadraticCurveTo(84,22,112,18);g.quadraticCurveTo(118,74,64,120);g.quadraticCurveTo(10,74,16,18);g.quadraticCurveTo(44,22,64,10);g.fill();
  g.strokeStyle='#f4f4ee';g.lineWidth=4;g.stroke();g.fillStyle='#f4f4ee';fit('CALIFORNIA',64,34,'bold 11px Arial',80);fit('1',64,76,'bold 52px Arial')});
 tile(4,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=6;g.strokeRect(7,7,H-14,H-14);g.translate(64,64);g.rotate(-PI/4);g.fillStyle=B;fit('FALLING',0,-14,'bold 20px Arial',100);fit('ROCKS',0,14,'bold 22px Arial',100)});
 // row 8: on the left half the board on the nose between the way in and the way out (three chevrons, keep left); on the right half ONE WAY with its arrow to the left
 {const y=8*H;g.fillStyle=Y;g.fillRect(0,y,512,H);g.strokeStyle=B;g.lineWidth=7;g.strokeRect(6,y+6,500,H-12);g.lineWidth=26;g.lineJoin='miter';
  for(const cx of [118,256,394]){g.beginPath();g.moveTo(cx+30,y+20);g.lineTo(cx-28,y+64);g.lineTo(cx+30,y+108);g.stroke()}
  g.fillStyle=B;g.fillRect(512,y,512,H);g.fillStyle='#f4f4ee';g.fillRect(520,y+8,496,H-16);g.fillStyle=B;g.fillRect(528,y+16,480,H-32);
  g.fillStyle='#f4f4ee';g.beginPath();g.moveTo(548,y+64);g.lineTo(640,y+24);g.lineTo(640,y+42);g.lineTo(990,y+42);g.lineTo(990,y+86);g.lineTo(640,y+86);g.lineTo(640,y+104);g.closePath();g.fill();
  g.fillStyle=B;fit('ONE  WAY',815,y+66,'bold 40px Arial',330)}
 texture('signs',img,false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cabParts();
 solarium();solDress();if(typeof vssSol==='function')vssSol();cabinDoors();solBeach();lighthouse();pointFence();pointSigns();houses();beach();strait();slopes();step('places');
 carriageway(roadStart+2,A.k);edges();step('road');terrain();step('terrain');surfLine();stacks();verge();fogs();step('surf');far();coastDress();step('dress');   // w3-coast: dress.js, after every other draw of rnd()
 
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 // the race alone (no story): Eli in the cream car from the start, his own red one parked
 if(!STORY){mine('cream');CARS.cream.show=CARS.turbo.show=0;CARS.red.show=1;SHEET.off=1}
}
