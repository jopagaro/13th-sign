// ---------- CAPRICORN: puts the road together ----------
const setupRoute=()=>{matArrays();doorsRaw();delete RAWM.v10;delete RAWM.slr;hooks();gullPrep()};   // doorsRaw, cutDoors: the Porsche's door (../rivalry/doors.js); Conrad's are GULL's
function signs(){
 // row 0 the board at the turn off the lane; row 2 chevrons in tiles of 128; rows 3 to 6 the corner numbers 1 to 31 in tiles (32: the barrier's STOP);
 // rows 7 to 15 the enamel plates on the gatehouse wall, one to a row, top to bottom
 const img=document.createElement('canvas');img.width=1024;img.height=2560;const g=img.getContext('2d'),H=128;g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 for(let i=0;i<16;i++)bd(i,'#1d2326','#e8e4da');
 bd(0,'#1d2326','#e8e4da');fit('BLACKWELL\u2019S  MOUNTAIN',512,50,'bold 60px Georgia',930);fit('PRIVATE ROAD  \u00b7  NO THROUGH TRAFFIC',512,100,'bold 26px Arial',930);
 bd(1,'#11603a','#f2f2ea');fit('ASCENSION BRIDGE  \u2193  PORT AURELIA',512,H+50,'bold 58px Arial',930);fit('ASCENSION HEAD  \u00b7  VISTA POINT  \u2192',512,H+102,'bold 30px Arial',930);   // fix-sunday: the green board at Ascension Head (row 1 was unused)
 for(let j=0;j<8;j++){const x=j*128,y=2*H;g.fillStyle='#f2c40c';g.fillRect(x,y,128,H);g.fillStyle='#111';g.beginPath();const d=j<4?-1:1,cx=x+64;g.moveTo(cx-d*26,y+14);g.lineTo(cx+d*22,y+64);g.lineTo(cx-d*26,y+114);g.lineTo(cx-d*4,y+114);g.lineTo(cx+d*44,y+64);g.lineTo(cx-d*4,y+14);g.fill()}
 // w3-mountain: the other tiles of row 2 (only 0 and 4 are the chevrons): 1 and 5 the hairpin warnings (yellow diamonds, painted turned 45 degrees: the
 // quad that shows them is a diamond, its corners the tile's), 2, 3, 6, 7 the speed plates under them (15, 20, 25, 35 MPH)
 for(const [j,d] of [[1,-1],[5,1]]){const x=j*128,y=2*H;g.fillStyle='#f2c40c';g.fillRect(x,y,128,H);g.strokeStyle='#111';g.lineWidth=7;g.strokeRect(x+6,y+6,116,116);
  g.save();g.translate(x+64,y+64);g.rotate(-PI/4);g.scale(d,1);g.lineWidth=11;g.lineCap='butt';g.strokeStyle='#111';g.beginPath();g.moveTo(-14,34);g.lineTo(-14,-6);g.arc(4,-6,18,PI,0);g.lineTo(22,14);g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(10,12);g.lineTo(34,12);g.lineTo(22,32);g.fill();g.restore()}
 for(const [j,v] of [[2,15],[3,20],[6,25],[7,35]]){const x=j*128,y=2*H;g.fillStyle='#f2c40c';g.fillRect(x,y,128,H);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(x+7,y+7,114,114);g.fillStyle='#111';fit(String(v),x+64,y+56,'bold 62px Arial',104);fit('MPH',x+64,y+102,'bold 24px Arial',104)}
 // rows 16 to 19: the observatory's board at the top (brown, the county's parks), the turn-off board for Ascension Head (green), VISTA POINT, the farm's name
 bd(16,'#4a2e1c','#efe6cf');fit('BLACKWELL  OBSERVATORY',512,16*H+52,'bold 62px Georgia',930);fit('VISITORS\u2019 PARKING  \u00b7  THE DOME OPEN SATURDAY NIGHTS',512,16*H+102,'bold 26px Arial',930);
 bd(17,'#11603a','#f2f2ea');fit('ASCENSION HEAD   2',512,17*H+52,'bold 62px Arial',930);fit('OLD STATE ROAD  \u00b7  VISTA POINT  \u00b7  BRIDGE  \u2192',512,17*H+102,'bold 28px Arial',930);
 bd(18,'#4a2e1c','#efe6cf');fit('VISTA  POINT',512,18*H+66,'bold 70px Georgia',930);
 bd(19,'#efe6cf','#2b2b2b');fit('TRES ROBLES  RANCH',512,19*H+52,'bold 60px Georgia',930);fit('CATTLE \u00b7 HAY \u00b7 PLEASE SHUT THE GATE',512,19*H+102,'bold 26px Arial',930);
 // the numbers: white enamel, a dark blue rim and a numeral as big as it goes
 for(let n=1;n<=32;n++){const i=3+floor((n-1)/8),j=(n-1)%8,x=j*128,y=i*H;g.fillStyle=n===32?'#b3150f':'#f3f0e6';g.fillRect(x,y,128,H);g.strokeStyle=n===32?'#f3f0e6':'#1c2f5a';g.lineWidth=8;g.strokeRect(x+8,y+8,112,H-16);
  g.fillStyle=n===32?'#f3f0e6':'#1c2f5a';fit(n===32?'STOP':String(n),x+64,y+68,n===32?'bold 40px Arial':'bold 84px Arial',104)}
 // the plates: who drives the road, and when. White enamel, blue letters; Miss Sinclair's second from the top
 const PL=[['C. BLACKWELL','DAILY'],['V. SINCLAIR','TUESDAYS'],['A. HOLLOWAY','MONDAYS'],['R. OKAFOR','WEDNESDAYS'],['D. MARCHETTI','THURSDAYS'],['E. LINDQVIST','FRIDAYS'],['S. TANAKA-REID','SATURDAYS'],['',''],['','']];
 PL.forEach(([n,d],k)=>{const y=(7+k)*H;g.fillStyle='#ece8dc';g.fillRect(0,y,1024,H);g.strokeStyle='#1c2f5a';g.lineWidth=9;g.strokeRect(12,y+12,1000,H-24);g.fillStyle='#1c2f5a';
  if(n){g.textAlign='left';fit(n,52,y+67,'bold 66px Georgia',560);g.textAlign='right';fit(d,972,y+67,'bold 50px Arial',360);g.textAlign='center'}
  for(const x of [30,994])for(const yy of [y+30,y+H-30]){g.beginPath();g.arc(x,yy,6,0,TAU);g.fill()}});
 if(typeof GATES!=='undefined')GATES.paint(g,14*H,H);   // fix-approaches: rows 14 and 15 (two blank plates) the fingerpost at the fork
 texture('signs',img,false);
 texture('oak',oakArt(),false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cutDoors();
 forecourt();summit();summitHall();street();gates();forkStub();turnouts();farmSites();piecesBuild();gullBuild();if(typeof vssCap==='function')vssCap();step('places');
 K.group({far:1500},()=>{pave(roadStart+2,min(roadEnd-2,CAPHEAD.p+3));verges(roadStart+2,min(roadEnd-2,CAPHEAD.p+3))});furniture();step('road');
 // w3-mountain: the road's own sides (slopes.js): rock cuts, walls under the hairpins, turnouts, chaparral and oaks, redwood pockets, the telephone line, School Hill's floor
 cutFaces();outWalls();turnoutsBuild();summitHallBuild();chaparral();poles();understory();roadDress();outcrops();farmBuild();farWalls();summitGrounds();summitGarden();step('slopes, pockets '+chaparral.pockets);
 terrain();step('terrain');country();step('country '+country.trees);far();step('far');
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 if(!STORY){CARS.slr.show=0}
 // the city's street lamps glow (ui.js lightFX); the lamps on the upper gate's piers
 for(const L of LAMPS)beacons.push({s:L.s,p:L.p,c:[1,.74,.40],r:1.6});
 for(const e of [-1,1]){const F=K.frame(TOP.gate,e*4.6);beacons.push({s:TOP.gate,p:F(0,-.13,2.77),c:[1,.74,.40],r:.9})}
}
