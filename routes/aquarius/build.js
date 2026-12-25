// ---------- AQUARIUS: puts the road together ----------
// squeeze (../leo/squeeze.py) packs the big meshes gzipped, listed in data.gz: back to the base64 the kit reads, before meshes() and kitCars()
async function setupRoute(){await unzip();matArrays();hooks()}
async function unzip(){
 for(const path of data.gz||[]){const k=path.split('.'),n=k.pop();let o=data;for(const x of k)o=o[x];
  const b=atob(o[n]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
  const u=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o[n]=btoa(s)}
 data.gz=null}
// the twelve marks over Naomi's hooks, drawn (the same marks as on the silver key tags, SCRIPT.md sun-hooks): two curls, a bull's head, ... two wavy lines
function marks(g,i){
 const L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.stroke()},C=(x,y,r,a=0,b=TAU)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()},B=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=6)g.bezierCurveTo(p[k],p[k+1],p[k+2],p[k+3],p[k+4],p[k+5]);g.stroke()};
 [()=>{L(0,30,0,-4);B(0,-4,0,-30,-30,-32,-26,-8);B(0,-4,0,-30,30,-32,26,-8)},
  ()=>{C(0,12,15);C(0,-26,20,.12*PI,.88*PI)},
  ()=>{L(-10,-20,-10,20);L(10,-20,10,20);B(-22,-26,-8,-18,8,-18,22,-26);B(-22,26,-8,18,8,18,22,26)},
  ()=>{C(-12,-9,7);B(-12,-16,4,-24,20,-18,26,-6);C(12,9,7);B(12,16,-4,24,-20,18,-26,6)},
  ()=>{C(-14,10,8);B(-8,5,-6,-28,20,-28,14,0);B(14,0,8,14,14,26,24,20)},
  ()=>{L(-24,-12,-24,24);B(-24,-8,-24,-20,-10,-20,-10,-8);L(-10,-8,-10,24);B(-10,-8,-10,-20,4,-20,4,-8);L(4,-8,4,14);B(4,14,4,30,26,24,18,4);B(18,4,12,-6,6,10,24,26)},
  ()=>{L(-26,24,26,24);B(-26,12,-14,12,-14,12,-12,8);g.beginPath();g.arc(0,2,12,PI*.75,PI*2.25);g.stroke();L(12,8,14,12,26,12)},
  ()=>{L(-26,-12,-26,22);B(-26,-8,-26,-20,-12,-20,-12,-8);L(-12,-8,-12,22);B(-12,-8,-12,-20,2,-20,2,-8);L(2,-8,2,16);B(2,16,2,26,14,26,22,22);L(16,16,24,22,16,28)},
  ()=>{L(-22,24,22,-20);L(4,-22,22,-22,22,-4);L(-14,4,4,22)},
  ()=>{L(-26,-14,-14,18,-4,-18);B(-4,-18,4,10,24,20,18,4);B(18,4,12,-8,-2,8,4,24)},
  ()=>{L(-26,-2,-17,-12,-8,-2,1,-12,10,-2,19,-12,26,-4);L(-26,16,-17,6,-8,16,1,6,10,16,19,6,26,14)},
  ()=>{B(-24,-28,-8,-14,-8,14,-24,28);B(24,-28,8,-14,8,14,24,28);L(-16,0,16,0)}][i]()}
function signs(){
 // rows 0, 3-5: boards 8:1 of this page; 1, 2 and 6-15 the Cove's (as on Saturday, ../regents/build.js); row 6: eight square signs
 const img=document.createElement('canvas');img.width=1024;img.height=2560;const g=img.getContext('2d'),H=128;   // w3-coast: 18 rows; 16 and 17 Hale Farm's fingerpost (CK.paint)
g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 // 0: the strip over the hooks, plain wood; a mark over each of the first twelve hooks (hookBoard() in garage.js: hook j stands at u = -1.385 + j x 2.77/12 on a strip from -1.45 to 1.45, +u is to the left seen from inside, where the strip's picture starts; the broom's hook j = 0 on the right)
 g.fillStyle='#caa577';g.fillRect(0,0,1024,H);g.strokeStyle='#1d1a17';g.lineWidth=5.5;g.lineCap=g.lineJoin='round';
 for(let i=0;i<12;i++){const u=-1.385+(12-i)*2.77/12,px=(1.45-u)/2.9*1024;g.save();g.translate(px,64);g.scale(.95,.95);marks(g,i);g.restore()}
 bd(1,'#23463c','#f4ead0');fit('Ellery Cove General Store',512,H+64,'italic bold 66px Georgia',940);
 bd(2,'#7d2a20','#f6ead2');fit('THE  CRAB  POT   \u00b7   CHOWDER',512,2*H+64,'bold 56px Georgia',940);
 bd(3,'#4a3322','#f1e2bd');fit('VISTA  POINT',512,3*H+48,'bold 62px Georgia',940);fit('TURNOUT  300  FT     \u00b7     SLOW  VEHICLES',512,3*H+98,'bold 28px Arial',940);
 bd(4,'#4a3322','#f1e2bd');fit('BLACKWOOD  SUMMIT',512,4*H+48,'bold 62px Georgia',940);fit('ELEV  814  FT     \u00b7     ELLERY  COVE  6  MI',512,4*H+98,'bold 28px Arial',940);
 bd(5,'#23463c','#f1e9d2');fit('THE  BOATYARDS',512,5*H+50,'bold 60px Georgia',960);fit('HAUL-OUT   \u00b7   CHANDLERY   \u00b7   AKIYAMA  MOTO   \u2190',512,5*H+100,'bold 26px Arial',940);
 for(const [i,t,bg,fg] of [[8,'OYSTERS  \u00b7  ONE DOLLAR','#f4ead0','#7a2a20'],[9,'HOT  CHOWDER','#24506b','#f6ead2'],[10,'APPLE  CIDER','#7a2f1e','#f6e2b0'],[11,'THE  HARBOR  INN','#1d3140','#e9d6a4'],[12,'SMOKED  SALMON','#f0e6cc','#23463c'],[13,'BAIT  &  TACKLE','#e9dfc8','#1f3a5a'],[14,'KETTLE  CORN','#c9952c','#2a1a10'],[15,'ELLERY  COVE  \u00b7  POP. 640','#2c5a44','#f2ecd8']]){bd(i,bg,fg);fit(t,512,i*H+64,'bold 58px Georgia',940)}
 bd(7,'#f1e9d4','#1f4a63');fit('ELLERY COVE OYSTER FAIR',512,7*H+46,'bold 62px Georgia',960);fit('SATURDAY  &  SUNDAY     \u00b7     OCTOBER  14  \u2013  15',512,7*H+98,'bold 30px Arial',940);
 const tile=(j,f)=>{g.save();g.translate(j*H,6*H);g.beginPath();g.rect(0,0,H,H);g.clip();f();g.restore()},Y='#ffb41e',Bk='#16181b';
 for(const j of [0,1])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=Bk;g.lineWidth=24;g.lineCap='butt';g.lineJoin='miter';g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(84),8);g.lineTo(m(35),64);g.lineTo(m(84),120);g.stroke()});
 tile(2,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.fillStyle=Bk;fit('STEEP',64,44,'bold 25px Arial');fit('8 %',64,72,'bold 30px Arial');fit('GRADE',64,98,'bold 18px Arial')});
 for(const [j,d] of [[3,1],[4,-1]])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=g.fillStyle=Bk;g.lineWidth=10;g.translate(64,64);g.scale(d,1);g.beginPath();g.moveTo(-18,34);g.lineTo(-18,-8);g.arc(0,-8,18,PI,0);g.lineTo(18,12);g.stroke();g.beginPath();g.moveTo(4,8);g.lineTo(32,8);g.lineTo(18,30);g.fill()});
 tile(5,()=>{g.fillStyle='#4a3322';g.fillRect(0,0,H,H)});
 tile(6,()=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,H,H);g.strokeStyle=Bk;g.lineWidth=5;g.strokeRect(10,6,H-20,H-12);g.fillStyle=Bk;fit('SPEED',64,26,'bold 19px Arial');fit('LIMIT',64,47,'bold 19px Arial');fit('25',64,92,'bold 50px Arial')});
 tile(7,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.fillStyle=Bk;fit('NARROW',64,52,'bold 21px Arial');fit('BRIDGE',64,78,'bold 21px Arial')});
 if(typeof CK!=='undefined')CK.paint(g,16*H,H);
 // w4-boatyards: row 18, tile 0 the A-board outside the shop (chalk on black); tiles 1-2 the basin's NO WAKE board; row 19 the yard office's board
 g.textAlign='center';g.textBaseline='middle';{const T=(j,f)=>{g.save();g.translate(j*H,18*H);g.beginPath();g.rect(0,0,H,H);g.clip();f();g.restore()};
  T(0,()=>{g.fillStyle='#17191a';g.fillRect(0,0,H,H);g.strokeStyle='#8a6a44';g.lineWidth=8;g.strokeRect(0,0,H,H);g.fillStyle='#ecebe4';g.font='bold 17px Georgia';g.fillText('AKIYAMA',64,24);g.fillText('MOTO',64,44);
   g.font='13px Arial';g.fillStyle='#f2d48a';g.fillText('service \u00b7 tuning',64,66);g.fillStyle='#ecebe4';g.fillText('fabrication',64,82);g.fillStyle='#e88a7a';g.font='bold 18px Georgia';g.fillText('OPEN',64,108)});
  g.save();g.translate(H,18*H);g.fillStyle='#f3efe4';g.fillRect(0,0,2*H,H);g.strokeStyle='#1d3a5c';g.lineWidth=7;g.strokeRect(6,6,2*H-12,H-12);g.fillStyle='#1d3a5c';g.font='bold 40px Arial';g.fillText('NO  WAKE',H,48);g.font='bold 22px Arial';g.fillText('5 MPH  \u00b7  PRIVATE MOORINGS',H,90,2*H-20);g.restore();
  // row 19: two boards for the Ridge (ridge.js): the ranch's name over its gate on the left half, OPEN RANGE on the right
  for(const [j,a,b] of [[0,'BLACKWOOD  RANCH','EST.  1874   \u00b7   PLEASE  SHUT  THE  GATE'],[1,'OPEN  RANGE','WATCH  FOR  CATTLE   \u00b7   NEXT  4  MI']]){const x0=j*512;g.fillStyle='#5b3b26';g.fillRect(x0,19*H,512,H);g.strokeStyle='#efe2c0';g.lineWidth=6;g.strokeRect(x0+10,19*H+10,492,H-20);
   g.fillStyle='#efe2c0';fit(a,x0+256,19*H+50,'bold 48px Arial',470);fit(b,x0+256,19*H+97,'bold 24px Arial',460)}}
 texture('signs',img,false);shopArt();texture('oak',oakArt(),false);
}
// the shop's own pictures (garage.js, SHOP: [x0, y0, x1, y1] in pixels of this 1024 square): the painted sign, the pegboard, posters, the cassette, the gauge,
// the socks sign, the calendar, the whiteboard. All invented: no real makers, no star-sign names
function shopArt(){
 const img=document.createElement('canvas');img.width=img.height=1024;const g=img.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 const R=SHOP,fit=(t,x,y,f,c,w=900)=>{g.font=f;g.fillStyle=c;g.fillText(t,x,y,w)},rect=(r,c)=>{g.fillStyle=c;g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1])};
 const grain=(r,n,a,c='#000')=>{g.save();g.globalAlpha=a;g.fillStyle=c;for(let i=0;i<n;i++){const x=r[0]+Math.random()*(r[2]-r[0]),y=r[1]+Math.random()*(r[3]-r[1]);g.fillRect(x,y,1+Math.random()*3,1+Math.random()*2)}g.restore()};
 // the sign: hand-painted on a steel board, cream on deep green, a thin red line, weathered
 {const r=R.sign,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#1f3b31');g.strokeStyle='#e9dfc4';g.lineWidth=6;g.strokeRect(x0+12,y0+12,x1-x0-24,y1-y0-24);g.strokeStyle='#a8362a';g.lineWidth=3;g.strokeRect(x0+24,y0+24,x1-x0-48,y1-y0-48);
  fit('AKIYAMA   MOTO',cx,y0+82,'bold 92px Georgia','#efe5c8',940);fit('SERVICE   \u00b7   TUNING   \u00b7   FABRICATION',cx,y0+150,'bold 30px Arial','#e2c98f',900);
  grain(r,2600,.18,'#d8d0b8');grain(r,900,.25,'#0c1612');g.save();g.globalAlpha=.22;g.fillStyle='#5a3a1c';for(let i=0;i<14;i++){const x=x0+Math.random()*(x1-x0);g.fillRect(x,y1-40,3,40+Math.random()*10)}g.restore()}
 // the pegboard: brown hardboard, a grid of holes, white outlines where each tool goes back (the 3D tools hang on most of them)
 {const r=R.peg,[x0,y0,x1,y1]=r;rect(r,'#8a6440');grain(r,3000,.15,'#3a2410');g.fillStyle='#2a1a0c';for(let y=y0+6;y<y1;y+=12)for(let x=x0+6;x<x1;x+=12){g.beginPath();g.arc(x,y,2.1,0,TAU);g.fill()}
  g.strokeStyle='#f2efe6';g.lineWidth=2.4;g.lineJoin='round';const W=(x,y,l)=>{g.beginPath();g.moveTo(x-5,y);g.lineTo(x-5,y+l);g.arc(x,y+l+7,8,PI,0,true);g.lineTo(x+5,y);g.arc(x,y-6,9,0,PI,true);g.stroke()};
  for(let i=0;i<9;i++)W(x0+40+i*22,y0+40,60+i*9);for(let i=0;i<6;i++){g.strokeRect(x0+260+i*20,y0+36,6,90+i*6)}g.strokeRect(x0+400,y0+40,70,18);g.strokeRect(x0+430,y0+58,12,70);
  g.beginPath();g.ellipse(x0+300,y0+165,46,16,0,0,TAU);g.stroke();g.strokeRect(x0+60,y0+150,150,14);g.strokeRect(x0+390,y0+150,18,30)}
 // three posters on the back wall: an old hill climb, a motor oil, a swap meet
 {const r=R.p1,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#e8dcc0');g.fillStyle='#b2321f';g.fillRect(x0,y0,x1-x0,96);fit('HILL CLIMB',cx,y0+40,'bold 30px Georgia','#f4ead2',160);fit('BLACKWOOD  1994',cx,y0+76,'bold 15px Arial','#f4ead2',160);
  g.fillStyle='#1b1b1d';g.beginPath();g.moveTo(x0,y1-50);g.lineTo(x0+60,y0+140);g.lineTo(x0+110,y0+175);g.lineTo(x1,y0+120);g.lineTo(x1,y1-50);g.fill();
  g.beginPath();g.arc(cx-34,y0+168,14,0,TAU);g.arc(cx+30,y0+168,14,0,TAU);g.fill();g.fillRect(cx-30,y0+146,58,12);g.beginPath();g.arc(cx+4,y0+134,8,0,TAU);g.fill();
  fit('SUNDAY  \u00b7  SEPT  18',cx,y1-28,'bold 14px Arial','#2a2420',160);grain(r,500,.2,'#6a5a40')}
 {const r=R.p2,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#14243c');g.fillStyle='#e0a42a';g.beginPath();g.arc(cx,y0+100,52,0,TAU);g.fill();fit('HALVERSON',cx,y0+180,'bold 24px Arial','#f2ecd8',160);
  fit('MOTOR  OIL',cx,y0+206,'bold 16px Arial','#e0a42a',160);fit('10W\u201340',cx,y0+100,'bold 26px Georgia','#14243c',100);fit('SINCE 1952',cx,y1-18,'11px Arial','#9fb0c8',160);grain(r,400,.18,'#c0c8d8')}
 {const r=R.p3,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#f1e6c6');fit('PORT',cx,y0+34,'bold 30px Georgia','#2a3d5c',160);fit('AURELIA',cx,y0+66,'bold 30px Georgia','#2a3d5c',160);
  fit('MOTORCYCLE',cx,y0+108,'bold 17px Arial','#a8362a',160);fit('SWAP  MEET',cx,y0+132,'bold 22px Arial','#a8362a',160);g.strokeStyle='#2a3d5c';g.lineWidth=3;
  for(let i=0;i<3;i++){g.beginPath();g.arc(cx-40+i*40,y0+182,15,0,TAU);g.stroke()}fit('PIER  NINE  \u00b7  OCT  22',cx,y1-24,'bold 13px Arial','#2a2420',160);grain(r,400,.2,'#6a5a40')}
 // the cassette, seen from above: dark shell, a cream label with a pencilled line, the window with the two hubs and the brown tape
 {const r=R.tape,[x0,y0,x1,y1]=r,w=x1-x0,h=y1-y0;rect(r,'#2b2b2e');g.fillStyle='#ece3cb';g.fillRect(x0+8,y0+7,w-16,h*.62);g.fillStyle='#b8402e';g.fillRect(x0+8,y0+7,w-16,7);
  g.fillStyle='#232326';g.fillRect(x0+w*.28,y0+h*.30,w*.44,h*.26);g.fillStyle='#4a2c1a';g.beginPath();g.arc(x0+w*.38,y0+h*.43,h*.11,0,TAU);g.arc(x0+w*.62,y0+h*.43,h*.07,0,TAU);g.fill();
  g.fillStyle='#e8e8ea';for(const u of [.38,.62]){g.beginPath();g.arc(x0+w*u,y0+h*.43,h*.045,0,TAU);g.fill()}
  g.strokeStyle='#4a4a5a';g.lineWidth=1.2;g.beginPath();g.moveTo(x0+14,y0+h*.22);for(let i=0;i<9;i++)g.lineTo(x0+16+i*5,y0+h*.22+(i%2?-2:2));g.stroke();fit('A',x1-16,y0+h*.22,'bold 9px Arial','#4a4a5a');
  g.fillStyle='#1c1c1e';g.beginPath();g.moveTo(x0+w*.2,y1);g.lineTo(x0+w*.26,y1-h*.24);g.lineTo(x0+w*.74,y1-h*.24);g.lineTo(x0+w*.8,y1);g.fill();g.fillStyle='#808084';for(const [u,v] of [[.06,.1],[.94,.1],[.06,.9],[.94,.9],[.5,.9]]){g.beginPath();g.arc(x0+w*u,y0+h*v,2,0,TAU);g.fill()}}
 // the pressure gauge on the compressor
 {const r=R.gauge,[x0,y0,x1,y1]=r,cx=(x0+x1)/2,cy=(y0+y1)/2;rect(r,'#1a1a1a');g.fillStyle='#f4f2ea';g.beginPath();g.arc(cx,cy,54,0,TAU);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=2;
  for(let i=0;i<=10;i++){const a=PI*.75+i*PI*.15;g.beginPath();g.moveTo(cx+cos(a)*40,cy+sin(a)*40);g.lineTo(cx+cos(a)*50,cy+sin(a)*50);g.stroke()}g.strokeStyle='#b8402e';g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(PI*1.55)*44,cy+sin(PI*1.55)*44);g.stroke();fit('PSI',cx,cy+26,'bold 12px Arial','#1a1a1a')}
 // Odell's rule, by the door
 {const r=R.socks,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#f3d23a');g.strokeStyle='#161616';g.lineWidth=7;g.strokeRect(x0+8,y0+8,x1-x0-16,y1-y0-16);fit('SOCKS  ONLY',cx,y0+50,'bold 40px Arial','#161616',230);fit('PAST  THIS  LINE',cx,y0+92,'bold 24px Arial','#161616',230)}
 // the calendar: October, the 15th ringed
 {const r=R.cal,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#f6f3ea');g.fillStyle='#2b4a6a';g.fillRect(x0,y0,x1-x0,70);fit('OCTOBER',cx,y0+86,'bold 15px Arial','#2a2a2a',120);g.fillStyle='#c4c8cc';g.fillRect(x0+6,y0+6,x1-x0-12,58);
  g.fillStyle='#2b4a6a';g.fillRect(x0+14,y0+14,x1-x0-28,42);g.font='10px Arial';g.fillStyle='#333';let d=1;for(let row=0;row<5;row++)for(let c=0;c<7;c++){const n=row*7+c+1;if(n>31)continue;g.fillText(String(n),x0+12+c*17,y0+104+row*14)}
  g.strokeStyle='#c8321e';g.lineWidth=2;g.beginPath();g.arc(x0+12+0*17,y0+104+2*14,7,0,TAU);g.stroke()}
 // the whiteboard: Naomi's figures for the car, in marker
 {const r=R.board,[x0,y0,x1,y1]=r;rect(r,'#9aa0a4');g.fillStyle='#f7f7f4';g.fillRect(x0+8,y0+8,x1-x0-16,y1-y0-30);g.fillStyle='#55595c';g.fillRect(x0+8,y1-22,x1-x0-16,10);
  g.textAlign='left';const hand=(t,x,y,c,s=24)=>{g.save();g.translate(x,y);g.rotate(-.015);g.font='italic '+s+'px Georgia';g.fillStyle=c;g.fillText(t,0,0);g.restore()};
  hand('911  (red)',x0+24,y0+40,'#1d3f8a',30);hand('pads \u2014 front + rear',x0+30,y0+82,'#222');hand('rubber \u2014 softer',x0+30,y0+114,'#222');hand('springs \u2014 ?',x0+30,y0+146,'#222');
  hand('1220 kg  \u00b7  41 / 59',x0+30,y0+184,'#b02a1c',22);hand('by 2!',x1-110,y0+40,'#b02a1c',30);g.strokeStyle='#1d3f8a';g.lineWidth=2;g.beginPath();g.moveTo(x0+24,y0+56);g.lineTo(x0+190,y0+54);g.stroke();g.textAlign='center'}
 // the van's side: the same green as the sign, cream letters
 {const r=R.van,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#e7e4dc');g.fillStyle='#1f3b31';g.fillRect(x0,y0+70,x1-x0,46);fit('AKIYAMA  MOTO',cx,y0+40,'bold 44px Georgia','#1f3b31',460);fit('PORT  AURELIA',cx,y0+93,'bold 22px Arial','#efe5c8',460);grain(r,1200,.12,'#6a6050')}
 // the old yard's name, painted big on the shed's end in the forties and fading since: cream letters on the boards, half gone
 {const r=SHOP.ghost,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;g.clearRect(x0,y0,x1-x0,y1-y0);rect(r,'#8f3a2c');grain(r,5000,.22,'#3a1a12');
  g.save();g.globalAlpha=.82;fit('PIER  NINE',cx,y0+44,'bold 64px Georgia','#efe2c4',980);fit('MARINE   &   MACHINE   WORKS',cx,y0+98,'bold 40px Georgia','#efe2c4',980);g.restore();
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#8f3a2c';for(let i=0;i<900;i++){const x=x0+Math.random()*(x1-x0),y=y0+Math.random()*(y1-y0);g.globalAlpha=.25+.5*Math.random();g.fillRect(x,y,2+Math.random()*14,1+Math.random()*3)}g.restore();
  g.save();g.globalAlpha=.3;g.fillStyle='#2a120c';for(let i=0;i<40;i++){g.fillRect(x0+Math.random()*(x1-x0),y0,1.5,y1-y0)}g.restore()}
 // the chandlery's board, and a second for the haul-out
 {const r=SHOP.chand,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#f1ead6');g.strokeStyle='#1f3a5a';g.lineWidth=4;g.strokeRect(x0+5,y0+5,x1-x0-10,y1-y0-10);fit('SHIP  CHANDLERY  \u00b7  ROPE  &  PAINT',cx,(y0+y1)/2+2,'bold 30px Georgia','#1f3a5a',480)}
 {const r=SHOP.p5,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#1f3b31');fit('HAUL-OUT  \u00b7  STORAGE  \u00b7  REPAIRS',cx,(y0+y1)/2+2,'bold 30px Arial','#efe5c8',480)}
 // the neon in the window: MOTO in red tube on its black back, and a poster of the road races at Sea Rock (invented)
 {const r=SHOP.neon,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#0c0b0d');g.save();const gr=g.createRadialGradient(cx,(y0+y1)/2,10,cx,(y0+y1)/2,130);gr.addColorStop(0,'rgba(255,70,40,.45)');gr.addColorStop(1,'rgba(255,70,40,0)');g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0);g.restore();g.strokeStyle='#777';g.lineWidth=4;g.strokeRect(x0+3,y0+3,x1-x0-6,y1-y0-6);
  g.save();g.shadowColor='#58c8ff';g.shadowBlur=12;g.strokeStyle='#cdefff';g.lineWidth=3;g.beginPath();g.moveTo(x0+30,y0+108);g.lineTo(x1-30,y0+108);g.stroke();g.restore()}
 {const r=SHOP.p4,[x0,y0,x1,y1]=r,cx=(x0+x1)/2;rect(r,'#f0e4c2');g.fillStyle='#1d5a7a';g.fillRect(x0,y0,x1-x0,44);fit('SEA  ROCK  200',cx,y0+24,'bold 30px Georgia','#f6ecd2',240);
  g.fillStyle='#c8321e';g.beginPath();g.moveTo(x0+20,y1-20);g.quadraticCurveTo(cx,y0+40,x1-20,y1-34);g.lineWidth=10;g.strokeStyle='#2a2420';g.stroke();fit('MOTORCYCLE  ROAD  RACES  \u00b7  1986',cx,y1-10,'bold 13px Arial','#2a2420',240)}
 texture('shop',img,false)}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 // the yard and the garage stand level with the street
 flatRect(-162,22,-7.2,-60);   // w4-boatyards: out to -60, so the boats laid up behind her fence stand level
 // the Boatyards: the hardstand on the shore road, the hard beside the yard, the quay along the basin, the basin's far bank (mountain.js)
 flatRect(-720,-640,7.2,24.4);flatRect(-640,-334,7.2,24.4);flatRect(-278,-160,-7.2,-46);flatRect(-278,16,7.2,13.9);flatRect(-278,-96,74,112);
 forest();shoreWoods();farWood();step('forest');garage();if(typeof gdDress==='function')gdDress();boatyards();heights();step('garage');coveBuild();slopes();step('places');
 carriageway(roadStart+4,A.end-8);edges();step('road');terrain();step('terrain');COVE.far();piecesBuild();aqDress();yardDress();boatyardLife();if(typeof vssYard==='function'){vssYard();vssCoast();vssApron()}ridgeDress();if(typeof bldAll==='function')bldAll();   /* boatyard-buildings: buildings.js */   // w3-coast: dress.js, yard.js (last: its rnd() draws move nothing else)
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 // the friends' cars at the Cove's kerb, where ../rivalry/story.js has them (KERB, MESH, PAINT; their metres s are 7572 - these, x is -KX)
 const KERB={fitz:-3,hollis:-10,tripp:-17,darius:-24,julian:-31,charlie:-38,sebastian:-45},MESH={tripp:'v10',julian:'coupe',hollis:'aria',fitz:'tourer',darius:'tourer',charlie:'coupe',sebastian:'tourer'},PAINT={julian:'burgundy',hollis:'white',fitz:'silver',darius:'black',sebastian:'green',charlie:'blue'};
 for(const k in KERB)CARS['k_'+k]={mesh:MESH[k],paint:PAINT[k]?PAINTS[PAINT[k]]:null,s:A.park-KERB[k],x:6.8,a:PI,show:1};
 // the race alone (no story): the 911 is on the lift
 if(!STORY){Object.assign(CARS.red,{s:GA.lift[0],x:GA.lift[1],a:-PI/2,z:1.75,lot:0});LIFT.up=1;DOOR.up=1}
}
