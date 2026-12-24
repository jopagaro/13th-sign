// ---------- SAGITTARIUS: puts the road together ----------
// The vineyard is Taurus's (../taurus: the yard, the barn, the gate, the vines, its roads on its own line, see asTaurus() in road.js); then this road's own:
// the north track and the canyon, the coast, the bay road, the school.
const setupRoute=()=>{matArrays();PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};RAW=decode(data.bin);
 // the vines, the yard and the oaks keep off the shore: the coast is grass, ice plant and cypress
 for(let i=0;i<SHL.length;i+=3)CLEAR.push([SHL[i][0],SHL[i][1],150]);
 hooks()};
function signs(){
 // boards 8:1: row 0 the vineyard's, 1 the label on the back of a bottle, 2 the case's side (as Taurus); 3 the highway's board north, 4 the school's board,
 // 5 the junction's sign; row 6 chevrons in tiles; row 7 the gas station's price board (its first quarter)
 const img=document.createElement('canvas');img.width=1024;img.height=2048;const g=img.getContext('2d'),H=128;g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 bd(0,'#2e2a22','#e9dcb8');fit('STERLING  VINEYARD',512,52,'bold 66px Georgia',930);fit('EST. 1937  \u00b7  PRIVATE ROAD',512,100,'bold 26px Arial',930);
 // the label: cream paper, a bull in black, the name under it. Only the first eighth of the row is used (the bottle's back)
 g.fillStyle='#efe6cf';g.fillRect(0,H,128,H);g.fillStyle='#1a1512';g.save();g.translate(64,H+52);g.scale(1.05,1);g.beginPath();
 g.moveTo(-34,8);g.bezierCurveTo(-36,-10,-20,-16,0,-15);g.bezierCurveTo(16,-16,26,-14,30,-6);g.lineTo(40,-16);g.lineTo(38,-6);g.lineTo(34,2);g.lineTo(30,10);g.lineTo(26,24);g.lineTo(21,24);g.lineTo(21,12);
 g.lineTo(-18,12);g.lineTo(-20,25);g.lineTo(-25,25);g.lineTo(-26,12);g.bezierCurveTo(-34,12,-38,4,-44,6);g.lineTo(-34,8);g.fill();g.beginPath();g.moveTo(28,-9);g.quadraticCurveTo(34,-26,24,-30);g.lineWidth=3;g.strokeStyle='#1a1512';g.stroke();g.restore();
 fit('STERLING',64,H+92,'bold 15px Georgia',118);g.font='9px Arial';g.fillText('NINETY-NINE',64,H+110,118);
 bd(2,'#d9c19a','#4a2f1c');fit('STERLING  \u00b7  99',512,2*H+64,'bold 70px Georgia',940);
 // 3: green highway board, white letters
 bd(3,'#1f5a3a','#f2f2ea');fit('1   NORTH   \u00b7   NORTH BAY   \u00b7   MENDOCINO',512,3*H+66,'bold 58px Arial',940);
 // 4: the school's board at the Front Gates: gilt letters on dark green
 bd(4,'#17261f','#c9a25a');fit('REDWOOD  ACADEMY',512,4*H+54,'bold 64px Georgia',930);fit('F O U N D E D   1 8 8 7',512,4*H+102,'bold 24px Georgia',930);
 // 5: the junction's sign: route 1 left (south, to Ascension Bridge and the city) and right (north, round to the North Bay and the school)
 bd(5,'#1f5a3a','#f2f2ea');fit('\u2190 1 SOUTH  Port Aurelia      1 NORTH  North Bay \u2192',512,5*H+66,'bold 44px Arial',960);
 // 6: chevrons, black on yellow, in tiles of 128 (8 to the row): the left half points left, the right half right
 for(let j=0;j<8;j++){const x=j*128,y=6*H;g.fillStyle='#f2c40c';g.fillRect(x,y,128,H);g.fillStyle='#111';g.beginPath();const d=j<4?-1:1,cx=x+64;g.moveTo(cx-d*26,y+14);g.lineTo(cx+d*22,y+64);g.lineTo(cx-d*26,y+114);g.lineTo(cx-d*4,y+114);g.lineTo(cx+d*44,y+64);g.lineTo(cx-d*4,y+14);g.fill()}
 // 7: the gas station's board, prices of October 2006
 g.fillStyle='#f4f1ea';g.fillRect(0,7*H,256,H);g.fillStyle='#b01a14';g.fillRect(0,7*H,256,38);g.fillStyle='#fff';fit('GULL ROCK GAS',128,7*H+20,'bold 24px Arial',240);g.fillStyle='#111';
 fit('REG  2.79\u2079',128,7*H+60,'bold 26px Arial',240);fit('PREM  2.99\u2079',128,7*H+96,'bold 26px Arial',240);
 // (w3-valley) the rest of row 7: the fishing pier's board at the turnout, cream on brown
 g.fillStyle='#5a3a1e';g.fillRect(256,7*H,768,H);g.strokeStyle='#efe6cf';g.lineWidth=5;g.strokeRect(265,7*H+9,750,H-18);g.fillStyle='#efe6cf';fit('PUBLIC  FISHING  PIER',640,7*H+54,'bold 52px Arial',700);fit('STAIRS  TO  THE  WATER  \u2193',640,7*H+100,'bold 26px Arial',700);
 for(let i=8;i<16;i++)bd(i,'#2e2a22','#e9dcb8');
 // 8: the turnout's brown board (the Vista Point is Aquarius', over the bridge); 9: the cattle guard's warning, black on yellow; 10: Highway 1's own 'slower traffic' board, black on white
 bd(8,'#5a3a1e','#efe6cf');fit('GULL  ROCK  TURNOUT',512,8*H+66,'bold 64px Arial',930);
 bd(9,'#f2c40c','#111111');fit('CATTLE  GUARD',512,9*H+66,'bold 66px Arial',930);
 bd(10,'#f2f2ea','#111111');fit('SLOWER  TRAFFIC  USE  TURNOUTS',512,10*H+66,'bold 54px Arial',950);
 if(typeof GATES!=='undefined')GATES.paint(g,11*H,H);
 // 13-15 (w3-valley): the farm stand's board, hand-lettered on white; the ranch's name, burnt into a plank; the State's road-crew yard, white on green
 bd(13,'#f3efe2','#8a2a14');g.fillStyle='#b5401a';fit('PUMPKINS  \u00b7  APPLES  \u00b7  HONEY',512,13*H+58,'italic bold 60px Georgia',930);g.fillStyle='#2e4a22';fit('FRESH  PICKED  \u00b7  OPEN  TILL  DARK',512,13*H+104,'bold 26px Arial',900);
 bd(14,'#6a4a2c','#2a1a0e');g.fillStyle='#1e120a';fit('WILLET  CREEK  RANCH',512,14*H+56,'bold 70px Georgia',930);fit('E S T .   1 9 0 8',512,14*H+104,'bold 24px Georgia',900);
 bd(15,'#1f5a3a','#f2f2ea');fit('STATE  HIGHWAY  MAINTENANCE  \u00b7  YARD  14',512,15*H+66,'bold 48px Arial',950);   // fix-approaches: rows 11 and 12 the fingerpost at the fork (school.js forkSign)
 texture('signs',img,false);
 texture('oak',oakArt(),false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cabParts();
 yard();grounds();gate();hankTractor();piecesBuild();cakeBuild();PIECES.cake.M=tr([-30.0,19.2,YZ+YD.table.top]);if(typeof stShared==='function')stShared();else if(typeof stParty==='function')stParty();step('places');   // vineyard-table: the house, the entrance, the dressed table and the party, as Taurus (../taurus/sterling, buildings, props)
 // Taurus's roads on Taurus's own line: the county road, the drive, the lap round the vines
 asTaurus(()=>{carriageway(roadStart+2,finish+300);stubRoad();edges();fences()});step('taurus roads');
 // this road
 pave(SG.br,SG.gates+1);stubPave(SOUTH,7.1,3.7,3.15,-.03);stubPave(BAYON,7.1,3.7,3.15,-.03);verges(SG.br,SG.gates-8);furniture();roadside();creek();station();step('road');
 terrain();step('terrain');const n=vines();step('vines '+n);country();step('country');slopes();step('slopes');surfLine();stacks();horizon();step('coast');valley();asTaurus(()=>estateTall());step('valley');
 school();parkedCars();step('school');
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 if(!STORY){CARS.red.show=0;CARS.gt.show=0}
}
