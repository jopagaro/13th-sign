// ---------- TAURUS: puts the road together ----------
// The rig's roof is cut before the kit turns the packed meshes into buffers (meshes() lets go of them), see cabParts() in people.js
const setupRoute=()=>{matArrays();PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};RAW=decode(data.bin);hooks()};
function signs(){
 // rows 0-5 and 7: boards 8:1; row 1 the label on the back of a bottle (a bull, the name, small print); row 2 the case's side
 const img=document.createElement('canvas');img.width=1024;img.height=2048;const g=img.getContext('2d'),H=128;g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 bd(0,'#2e2a22','#e9dcb8');fit('STERLING  VINEYARD',512,52,'bold 66px Georgia',930);fit('EST. 1937  \u00b7  PRIVATE ROAD',512,100,'bold 26px Arial',930);
 // the label: cream paper, a bull in black, the name under it. Only the first eighth of the row is used (the bottle's back)
 g.fillStyle='#efe6cf';g.fillRect(0,H,128,H);g.fillStyle='#1a1512';g.save();g.translate(64,H+52);g.scale(1.05,1);g.beginPath();
 g.moveTo(-34,8);g.bezierCurveTo(-36,-10,-20,-16,0,-15);g.bezierCurveTo(16,-16,26,-14,30,-6);g.lineTo(40,-16);g.lineTo(38,-6);g.lineTo(34,2);g.lineTo(30,10);g.lineTo(26,24);g.lineTo(21,24);g.lineTo(21,12);
 g.lineTo(-18,12);g.lineTo(-20,25);g.lineTo(-25,25);g.lineTo(-26,12);g.bezierCurveTo(-34,12,-38,4,-44,6);g.lineTo(-34,8);g.fill();g.beginPath();g.moveTo(28,-9);g.quadraticCurveTo(34,-26,24,-30);g.lineWidth=3;g.strokeStyle='#1a1512';g.stroke();g.restore();
 fit('STERLING',64,H+92,'bold 15px Georgia',118);g.font='9px Arial';g.fillText('NINETY-NINE',64,H+110,118);
 bd(2,'#d9c19a','#4a2f1c');fit('STERLING  \u00b7  99',512,2*H+64,'bold 70px Georgia',940);
 for(let i=3;i<16;i++)bd(i,'#2e2a22','#e9dcb8');
 // 3: the farm stand's board at the yard's mouth, hand-painted, in the middle half of the row (yardDress() in places.js)
 g.fillStyle='#2e2a22';g.fillRect(0,3*H,1024,H);g.fillStyle='#ead9b0';g.fillRect(262,3*H+8,500,H-16);g.strokeStyle='#7a2a1c';g.lineWidth=4;g.strokeRect(270,3*H+14,484,H-28);g.fillStyle='#7a2a1c';fit('FARM  STAND',512,3*H+52,'italic bold 50px Georgia',460);g.fillStyle='#2e3a22';fit('GRAPE JUICE  ·  EGGS  ·  HONEY',512,3*H+96,'bold 24px Georgia',460);
 // 4-9 (w3-valley): the block boards at the lanes round the lap, painted white, the block's number and its grape (estate.js blockBoard)
 ['BLOCK 3  \u00b7  CABERNET SAUVIGNON','BLOCK 7  \u00b7  MERLOT','BLOCK 9  \u00b7  CHARDONNAY','BLOCK 12  \u00b7  PINOT NOIR','BLOCK 14  \u00b7  ZINFANDEL','BLOCK 2  \u00b7  SAUVIGNON BLANC'].forEach((t,i)=>{const y=(4+i)*H;
  g.fillStyle='#efeadc';g.fillRect(0,y,1024,H);g.strokeStyle='#2c4a30';g.lineWidth=8;g.strokeRect(10,y+10,1004,H-20);g.fillStyle='#2c4a30';fit(t,512,y+66,'bold 60px Georgia',940)});
 // 10 (w4-vineyard): Grant's board at the line, hand-painted in the middle half of the row (sterling.js stStart)
 g.fillStyle='#ead9b0';g.fillRect(262,10*H+8,500,H-16);g.strokeStyle='#5a1c14';g.lineWidth=5;g.strokeRect(272,10*H+16,480,H-32);g.fillStyle='#5a1c14';fit('ONE  LAP',512,10*H+50,'italic bold 44px Georgia',440);g.fillStyle='#2e3a22';fit('START  \u00b7  FINISH',512,10*H+94,'bold 26px Georgia',440);
 if(typeof prSigns==='function')prSigns(g,H,fit);   // vineyard-table: rows 11 and 12 (props.js)
 if(typeof bdSigns==='function')bdSigns(g,fit,H);   // vineyard-buildings: rows 13-15 (buildings.js)
 texture('signs',img,false);
 texture('oak',oakArt(),false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cabParts();
 estatePre();sterlingPre();yard();K.group({far:600},()=>{for(const [s,x,r] of YD.oaks)litterUnder(P(s,x,0),r*1.05)});grounds();gate();hankTractor();piecesBuild();if(typeof vssVin==='function'){vssVin();vssLot()}step('places');
 carriageway(roadStart+2,finish+300);stubRoad();edges();fences();step('road');
 terrain();step('terrain');const n=vines();step('vines '+n);country();step('country');estateDress();step('estate');sterling();step('sterling');far();
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 // the race alone (no story): Grant's car and Eli's are on the grid, so not in the yard
 if(!STORY){CARS.grant.show=0;CARS.red.show=0}
}
