// What stands beside the road between Altair and Siberia: the painted sign sheet, a small facade kit, and the set pieces
// district by district. world.js supplies the road, the light and the drawing.
// ---------- sign sheet ----------
// One 2048 x 4096 canvas. The top row holds eight cut-out room furnishings that the window shader hangs inside lit rooms.
const SG={},SERIF='Georgia,"Times New Roman",serif',SANS='Arial,Helvetica,sans-serif',NARROW='Impact,"Arial Narrow Bold","Arial Black",sans-serif',SCRIPT='"Snell Roundhand","Brush Script MT",Georgia,serif',MONO='"Courier New",Courier,monospace';
// Shop fronts: name, board, lettering, face (serif, sans, narrow, script), neon, what stands in the window, district
const SHOPS={
 d1:['ASHWORTH SHIRTS','#14181f','#e8e2d2',0,0,0,'d'],d2:['Maison Clair','#efe6d6','#3a1c22',3,0,0,'d'],d3:['HARLAN & POOL','#1d1512','#d8b46a',0,0,0,'d'],d4:['LUMEN OPTICS','#0e1c26','#9fe0f2',1,1,14,'d'],
 d5:['Arcade Shoes','#5a1620','#f6e2c4',0,0,0,'d'],d6:['PALMER PIANOS','#0c0c0e','#e4d3a2',0,0,14,'d'],d7:['THE COPPER GRILL','#2a1208','#ff9a4a',2,1,5,'d'],d8:['Osteria Nera','#10241c','#f2e4c0',3,0,5,'d'],
 d9:['CAFE MIRADOR','#f0e2c0','#5a2a14',2,0,2,'d'],d10:['BLACKWELL TOBACCO','#23301f','#e2cb86',0,0,11,'d'],d11:['FOURTH STREET DELI','#b02a20','#fff4dc',2,0,8,'d'],d12:['AURELIA CAMERA','#f2c21e','#15120c',1,0,13,'d'],
 d13:['Bell & Finch Stationers','#1b2a44','#f2ead2',0,0,1,'d'],d14:['CORVID COCKTAILS','#0a0a12','#b07cff',2,1,7,'d'],d15:['CITY DRUG','#0f5a3c','#f4fff6',1,0,11,'d'],d16:['TRAVEL BUREAU','#d8e6ee','#143a5e',1,0,3,'d'],d17:['Delphine','#1c0e18','#f2b6cc',3,1,0,'d'],d18:['FOLIO PRINTS','#e9e4da','#1d1d22',1,0,14,'d'],
 l1:['MOON GATE DUMPLINGS','#7a1612','#ffdc7c',2,0,10,'l'],l2:['Silver Carp Seafood','#0d3b52','#dff4f6',0,0,8,'l'],l3:['RED CRANE TEA','#173a2a','#f0cf7c',0,0,11,'l'],l4:['EAST WIND IMPORTS','#ece0c0','#7c1a14',2,0,14,'l'],
 l5:['PLUM BLOSSOM DUCK','#1c0808','#ff5a34',2,1,10,'l'],l6:['Jade Palace','#0c2018','#4affb0',3,1,5,'l'],l7:['LANTERN BARBER','#f4efe4','#1d3f7a',1,0,12,'l'],l8:['HARMONY HERBS','#31451f','#f3e3a0',0,0,11,'l'],
 l9:['NIGHT MARKET BBQ','#150a0a','#ffb52e',2,1,10,'l'],l10:['Pearl Bakery','#f3d9dc','#8c2440',3,0,2,'l'],l11:['LUCKY 13 GIFTS','#c2241c','#ffe89a',2,0,14,'l'],l12:['GOLDFISH & CO','#e8801e','#fff6e0',1,0,13,'l'],l13:['CLOUD PALACE NOODLE','#12122a','#ff6ab0',2,1,10,'l'],l14:['SILK & BUTTON','#2c1238','#e9cfa0',0,0,0,'l'],
 o1:['Marchetti Tailors','#1a2232','#e6dcc2',0,0,0,'o'],o2:['CANAL ST HARDWARE','#b8371e','#fff2d8',2,0,13,'o'],o3:['THE BRASS RAIL','#12100c','#ffc04a',0,1,7,'o'],o4:["SAL'S PIZZA",'#f2ede2','#b3201a',2,0,2,'o'],
 o5:['UNION BARBERS','#1c2f5c','#f6f2ea',1,0,12,'o'],o6:['ROSSI SHOE REPAIR','#e2c88a','#3a2012',2,0,11,'o'],o7:['1 HOUR PHOTO','#f4c81c','#b01c18',1,0,13,'o'],o8:['CHECKS CASHED','#1a6a34','#fff48a',2,0,3,'o'],
 o9:['TV & RADIO REPAIR','#243038','#dfe9ee',1,0,13,'o'],o10:['Moreau Antiques','#2b1a14','#e6c58a',0,0,14,'o'],o11:['KEYS MADE','#e9e6dc','#1c1c20',2,0,13,'o'],o12:['Cafe Lisboa','#0f3550','#ffe9b8',3,0,5,'o'],
 o13:['LIQUORS','#0e0c10','#ff3a44',2,1,1,'o'],o14:['DONUTS','#f6cfe0','#8a2a52',1,0,2,'o'],o15:['ANCHOR TAVERN','#0b1a22','#54d8ff',0,1,7,'o'],o16:['VIDEO PALACE','#2a1260','#ffd42e',2,0,1,'o'],o17:['FABRIC & THREAD','#6a2438','#f4e4d6',0,0,0,'o'],o18:['MIDTOWN VACUUM','#dfe3e0','#0f4c5c',1,0,9,'o']};
const STOCK={books:1,records:1,flowers:15,grocer:8,laundry:9,herbs:11,bail:13,watch:14,oriel:0,galerie:14,open:2,tattoo:7};
let usedSign={};
// The first use of a named shop keeps its name; after that the next name of the district is taken, so no street repeats itself.
function nextShop(s){const d=s<1370?'d':s<1700?'l':'o',gap_=k=>(usedSign[k]||[]).reduce((m,p)=>min(m,abs(p-s)),1e4);let best='',g=-1;const near_={d:'d',l:'lo',o:'ol'}[d];
 for(const k in SHOPS){const o=SHOPS[k][6],v=min(gap_(k),600)-(o===d?0:140);if(near_.includes(o)&&v>g+.5){g=v;best=k}}(usedSign[best]=usedSign[best]||[]).push(s);return best}
function paintSheets(){
 const S=2048,H=4096,c=document.createElement('canvas');c.width=S;c.height=H;const x=c.getContext('2d');
 x.textAlign='center';x.textBaseline='middle';
 let sd=77;const rn=()=>((sd=Math.imul(1103515245,sd)+12345|0)>>>0)/4294967296;
 // shelf packing under the sprite row
 let px=0,py=516,row=0;
 const todo=[],sg=(...a)=>todo.push(a),place=([name,w,h,f])=>{
  if(px+w>S){px=0;py+=row+4;row=0}
  if(py+h>H)throw Error('sign sheet full at '+name);
  x.save();x.beginPath();x.rect(px,py,w,h);x.clip();x.translate(px,py);gw=w;f(w,h);x.restore();
  SG[name]=[(px+1.5)/S,(py+1.5)/H,(px+w-1.5)/S,(py+h-1.5)/H];px+=w+4;row=max(row,h)};
 const font=(p,f=SANS,w='')=>x.font=w+' '+p+'px '+f;
 const rect=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const say=(t,a,b,m)=>x.fillText(t,a,b,m);
 let gw=400;const gap=(t,a,b,g)=>{const ch=[...t],w=ch.map(q=>x.measureText(q).width),tot=w.reduce((p,q)=>p+q,0)+g*(ch.length-1),k=min(1,(gw-34)/tot);x.save();x.translate(a,0);x.scale(k,1);let u=-tot/2;ch.forEach((q,i)=>{x.fillText(q,u+w[i]/2,b);u+=w[i]+g});x.restore()};
 const neon=(col,f,hot='#fff')=>{x.shadowColor=col;x.shadowBlur=26;x.fillStyle=x.strokeStyle=col;f();x.shadowBlur=9;f();x.shadowBlur=0;x.globalAlpha=.8;x.fillStyle=x.strokeStyle=hot;f(1);x.globalAlpha=1};
 const tube=(t,a,b,size,col,fam=SCRIPT,lw=5)=>neon(col,hot=>{font(size,fam,'bold');x.lineWidth=hot?1.6:lw;x.strokeText(t,a,b)});
 const star=(cx,cy,r,col,lw)=>{x.save();x.translate(cx,cy);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=lw;for(let i=0;i<6;i++){x.rotate(PI/3);x.beginPath();x.moveTo(0,r*.2);x.lineTo(0,r);x.stroke();
  for(const t of [.55,.8]){x.beginPath();x.moveTo(-r*.2,r*(t+.16));x.lineTo(0,r*t);x.lineTo(r*.2,r*(t+.16));x.stroke()}}x.fillRect(-r*.1,-r*.1,r*.2,r*.2);x.restore()};
 const person=(u,b,h,col,o={})=>{ // plain standing or seated figure, feet at b
  x.fillStyle=col;const k=h/100;x.beginPath();x.ellipse(u,b-91*k,6.4*k,8.4*k,0,0,7);x.fill();
  x.beginPath();x.moveTo(u-4*k,b-84*k);x.quadraticCurveTo(u-15*k,b-80*k,u-14*k,b-50*k);x.lineTo(u-(o.skirt?13:8)*k,b-(o.skirt?28:46)*k);x.lineTo(u+(o.skirt?13:8)*k,b-(o.skirt?28:46)*k);x.lineTo(u+14*k,b-50*k);x.quadraticCurveTo(u+15*k,b-80*k,u+4*k,b-84*k);x.fill();
  if(!o.bust){x.fillRect(u-7.5*k,b-50*k,6*k,50*k);x.fillRect(u+1.5*k,b-50*k,6*k,50*k)}};
 // ----- sprites, 256 each -----
 const spr=(i,f)=>{x.save();x.translate(i*256,0);x.beginPath();x.rect(2,2,252,252);x.clip();f();x.restore()};
 spr(0,()=>{person(58,252,188,'#d9cfc0');x.fillStyle='#1c2746';x.beginPath();x.moveTo(36,86);x.lineTo(80,86);x.lineTo(88,188);x.lineTo(28,188);x.fill();
  person(134,252,182,'#e2d8ca',{skirt:1});x.fillStyle='#7c1226';x.beginPath();x.moveTo(114,92);x.lineTo(154,92);x.lineTo(170,214);x.lineTo(98,214);x.fill();
  person(206,252,186,'#cfc5b6');x.fillStyle='#2c2a2b';x.beginPath();x.moveTo(184,88);x.lineTo(228,88);x.lineTo(236,206);x.lineTo(176,206);x.fill();rect('#8a7a63',20,244,216,12)});
 spr(1,()=>{for(let r=0;r<5;r++){rect('#3a2c20',6,48+r*42,244,6);for(let i=0;i<19;i++){const h=18+rn()*16,w=5+rn()*6;rect(['#8c3f2c','#b88a3f','#3d6a55','#6d7f95','#c9b79a','#5a2f3c'][floor(rn()*6)],10+i*12.6,48+r*42-h,w,h)}}rect('#3a2c20',4,30,7,226);rect('#3a2c20',244,30,7,226)});
 spr(2,()=>{rect('#9a9da3',0,196,256,9);rect('#5b1d24',0,205,256,51);for(let i=0;i<5;i++){rect('#b9bcc2',24+i*52,222,5,34);rect('#8a1f2a',12+i*52,214,30,10)}person(50,214,112,'#23202a',{bust:1});person(154,214,108,'#2d2320',{bust:1});person(108,194,118,'#d8d4cc',{bust:1});rect('#cfd2d6',186,160,32,36);rect('#8f2630',226,176,16,20)});
 spr(3,()=>{rect('#2b2f36',20,196,130,8);rect('#23262c',26,204,8,52);rect('#23262c',136,204,8,52);rect('#9fc6ea',60,150,52,38);rect('#1c1f24',80,188,10,8);person(186,256,172,'#1b2029');x.fillStyle='#1d3a24';for(let i=0;i<9;i++){x.beginPath();x.ellipse(232+10*sin(i*2),150+i*9,14,7,i,0,7);x.fill()}rect('#5c4a3a',222,226,22,30)});
 spr(4,()=>{rect('#4a2f1f',8,90,78,166);for(let r=0;r<4;r++)for(let i=0;i<8;i++)rect(['#7c2d28','#b18a4a','#2f4d5a','#8c8372'][floor(rn()*4)],13+i*8.6,100+r*40,7,30);x.fillStyle='#ffdf9c';x.beginPath();x.moveTo(176,112);x.lineTo(214,112);x.lineTo(228,148);x.lineTo(162,148);x.fill();rect('#6b5638',192,148,5,108);x.fillStyle='#5d2a22';x.beginPath();x.roundRect(98,176,72,80,14);x.fill()});
 spr(5,()=>{for(const u of [60,190]){rect('#e8e2d4',u-34,194,68,8);rect('#4a3c30',u-3,202,6,54);rect('#ffcf7a',u-3,180,6,14);person(u-42,246,120,'#262028',{bust:1});person(u+42,246,116,'#34231f',{bust:1})}rect('#7a5b35',112,120,30,136)});
 spr(6,()=>{for(const u of [34,222]){const g=x.createLinearGradient(u-18,0,u+18,0);g.addColorStop(0,'#5d4e3a');g.addColorStop(.4,'#d8c49a');g.addColorStop(1,'#54452f');x.fillStyle=g;x.fillRect(u-18,0,36,256)}rect('#6a4a2c',78,188,100,68);rect('#c9a96a',74,182,108,8);person(128,190,104,'#1d1c22',{bust:1});rect('#a98b55',100,84,56,40)});
 spr(7,()=>{rect('#241a24',0,190,256,66);person(60,216,150,'#141019');person(150,206,146,'#18111b',{skirt:1});x.fillStyle='#c99a3c';x.beginPath();x.ellipse(84,150,9,20,.6,0,7);x.fill();rect('#1b1420',196,120,50,136);rect('#51364f',200,126,42,20)});
 // a second row: what the old-quarter shops sell
 const spr2=(i,f)=>{x.save();x.translate(i*256,256);x.beginPath();x.rect(2,2,252,252);x.clip();f();x.restore()},dot_=(c,a,b,r_)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r_,0,7);x.fill()};
 spr2(0,()=>{for(let r=0;r<3;r++){rect('#4a3826',4,60+r*38,248,5);for(let i=0;i<16;i++)rect(['#b5352a','#d9a53a','#3f7d4c','#e4dcc8','#2f5f94'][floor(rn()*5)],8+i*15.2,60+r*38-26,12,26)}for(let i=0;i<4;i++){rect('#6b4a2a',6+i*62,196,58,60);const c=['#e0792a','#b92f2a','#7fa83a','#e3c244'][i];for(let k=0;k<26;k++)dot_(c,12+i*62+rn()*46,176+rn()*26,6.5);rect('#f2e8c8',24+i*62,210,24,14)}});
 spr2(1,()=>{rect('#cfd6da',0,118,256,10);for(let i=0;i<4;i++){rect('#e6eaec',3+i*64,128,58,128);rect('#9aa4aa',3+i*64,128,58,20);dot_('#7c868c',32+i*64,196,23);dot_(['#31506e','#22303c','#6e3f3a','#2c4a52'][i],32+i*64,196,17);dot_('#d94a3a',50+i*64,138,3)}rect('#f0c63c',40,60,70,44);rect('#e6eaec',150,40,90,64)});
 spr2(2,()=>{rect('#b9bec2',0,186,256,8);rect('#7c2118',0,194,256,62);rect('#8d9499',10,52,236,4);for(let i=0;i<6;i++){x.fillStyle=i%2?'#a8541f':'#8c3a14';x.beginPath();x.ellipse(34+i*26,88,9,25,0,0,7);x.fill();rect('#777',33+i*26,54,2,14)}person(212,190,124,'#ece6da',{bust:1});for(const u of [40,96]){rect('#9da3a7',u-20,156,42,30);x.fillStyle='rgba(255,250,240,.55)';for(let i=0;i<3;i++){x.beginPath();x.ellipse(u-8+i*9,142-i*10,9,8,0,0,7);x.fill()}}person(150,232,112,'#241f2b',{bust:1})});
 spr2(3,()=>{rect('#4b2a18',4,40,248,216);for(let r=0;r<6;r++)for(let i=0;i<9;i++){rect('#7a4a28',9+i*27,132+r*20,23,16);rect('#d9b25a',18+i*27,139+r*20,5,3)}for(let i=0;i<10;i++){rect(['#d8cfae','#b8643a','#6e8f64','#c9a24a'][i%4],10+i*24.5,64+(i%3)*4,17,28-(i%3)*4);rect('#2a1a10',8+i*24.5,60+(i%3)*4,21,5)}rect('#2e1a0e',4,94,248,5);for(let i=0;i<10;i++)rect(['#e6dfc9','#7d3b2c','#50705a'][i%3],11+i*24.5,104,15,24)});
 spr2(4,()=>{for(const u of [56,190]){rect('#b9d2dd',u-40,44,80,82);rect('#6a4a30',u-44,40,88,5);rect('#7e1f22',u-24,150,48,50);rect('#7e1f22',u-28,192,60,14);rect('#c6ccd0',u-5,206,10,40);rect('#c6ccd0',u-24,244,48,8);rect('#c6ccd0',u-30,170,6,24)}person(126,252,176,'#dfe6e8');rect('#c73230',118,10,6,26);rect('#f0f0f0',124,10,6,26);rect('#2a4c9c',130,10,6,26)});
 spr2(5,()=>{rect('#3a3230',0,150,256,6);rect('#3a3230',0,246,256,10);for(let i=0;i<4;i++){const u=30+i*34,c=['#b5622a','#8c2a20','#d7a44a','#2a2a30'][i];dot_(c,u,120,13);dot_(c,u,98,9);rect('#4a2f1c',u-2,40,4,58)}rect('#1c1f24',160,86,86,62);rect('#8ab6e0',167,92,64,48);rect('#22252a',12,180,70,62);rect('#5f86b0',18,186,50,46);rect('#c9a24a',100,200,60,44);rect('#7d5a2a',106,206,48,32);for(let i=0;i<5;i++)dot_('#e4c25a',182+i*15,222,5)});
 spr2(6,()=>{rect('#5a3a22',14,170,96,10);rect('#5a3a22',20,180,8,76);rect('#5a3a22',96,180,8,76);x.fillStyle='#3c6a8c';x.beginPath();x.ellipse(44,146,15,24,0,0,7);x.fill();x.fillStyle='#a8472c';x.beginPath();x.ellipse(82,150,11,20,0,0,7);x.fill();rect('#6a4426',140,60,50,196);dot_('#efe6cc',165,90,18);rect('#2a1a10',164,78,2,13);x.fillStyle='#ffd98a';x.beginPath();x.moveTo(212,100);x.lineTo(238,100);x.lineTo(250,134);x.lineTo(200,134);x.fill();rect('#8a6a3a',223,134,5,122);rect('#b08a3c',14,40,80,60);rect('#2c4a3c',20,46,68,48)});
 spr2(7,()=>{for(let i=0;i<5;i++){const u=26+i*51;x.fillStyle='#7e8a8e';x.beginPath();x.moveTo(u-20,196);x.lineTo(u+20,196);x.lineTo(u+14,252);x.lineTo(u-14,252);x.fill();for(let k=0;k<9;k++){x.strokeStyle='#2c5a2c';x.lineWidth=2;const a=u-20+rn()*40,b=120+rn()*50;x.beginPath();x.moveTo(u,198);x.lineTo(a,b);x.stroke();dot_([['#e2486a','#f2a3b4'],['#f2f0e4','#f4d44a'],['#d93a2a','#f08a4a'],['#b06ad0','#e0b4f0'],['#f2c12e','#fff0a0']][i][k%2],a,b,7.5)}}for(let i=0;i<9;i++){x.fillStyle='#2f6034';x.beginPath();x.ellipse(14+i*29,34+6*(i%2),9,26,.3*(i%3-1),0,7);x.fill()}});
 // ----- signs -----
 for(const [k,[t,bg,fg,f,st]] of Object.entries(SHOPS))sg(k,336,64,(w,h)=>{const F_=[SERIF,SANS,NARROW,SCRIPT][f];if(st){rect(bg,0,0,w,h);neon(fg,()=>{font(f===3?44:40,F_,f===1?'bold':'');say(t,w/2,h/2+2,w-26)},'#fff6f0')}
  else{rect(bg,0,0,w,h);if(t.length%3===0){x.strokeStyle=fg;x.lineWidth=2;x.strokeRect(5,5,w-10,h-10)}x.fillStyle=fg;font(f===2?42:f===3?42:36,F_,f===0&&t.length%2?'italic':f===1?'bold':'');if(f===0&&t.length<13)gap(t,w/2,h/2+2,6);else say(t,w/2,h/2+2,w-26)}});
 sg('altair',640,120,(w,h)=>{neon('#2f6bff',()=>{font(84,SANS,'');gap('ALTAIR',w/2,h/2+4,30)},'#e9f1ff');for(const u of [46,w-46])neon('#2f6bff',()=>{x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?5:19;x.lineTo(u+r*sin(a),h/2-r*cos(a))}x.fill()})});
 LONGPIER.cells((n,w,h,f)=>sg(n,Math.ceil(w/2),Math.ceil(h/2),()=>{x.scale(.5,.5);f(x,w,h,rn)}));   // continuity-joins: the Long Pier's own pictures, as Aries paints them (../shared/longpier.js), at half size: the sheet is nearly full
 // (continuity-joins: the dark LONG PIER board over the old quay road is gone with the road; its cell freed for the Long Pier's own, LONGPIER.cells)
 sg('exchange',768,84,(w,h)=>{font(56,SERIF);x.fillStyle='#d9e0ea';gap('MARLOWE  EXCHANGE',w/2,h/2,11)});
 sg('altairv',120,760,(w,h)=>{rect('#05070f',0,0,w,h);x.strokeStyle='#3c6cff';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);[...'ALTAIR'].forEach((t,i)=>neon('#2f6bff',()=>{font(86,SANS,'');say(t,w/2,70+i*106)},'#e9f1ff'));neon('#2f6bff',()=>{x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q_=i%2?7:30;x.lineTo(w/2+q_*sin(a),700-q_*cos(a))}x.fill()})});
 sg('riders',760,92,(w,h)=>{for(let i=0;i<9;i++){const u=42+i*84;rect('#5a2f1c',u-30,52,44,40);if(i%4!==2)person(u-8,96,i%3===1?88:78,['#1d1a22','#2c2420','#1a2430','#30202a'][i%4],{bust:1})}rect('#c9b27a',0,14,w,4);for(let i=0;i<16;i++)rect('#8c6a3a',20+i*48,18,5,12)});
 sg('cassian',640,100,(w,h)=>{neon('#ffb75e',()=>{font(66,SERIF);gap('HOTEL CASSIAN',w/2,h/2,7)},'#fff3d8')});
 sg('brannock',640,100,(w,h)=>{neon('#ffc67a',()=>{font(64,SERIF,'bold');gap('THE BRANNOCK',w/2,h/2,8)},'#fff6e4')});
 sg('hotelv',128,640,(w,h)=>{rect('#1a0a10',0,0,w,h);x.strokeStyle='#ff4a6a';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);[...'HOTEL'].forEach((t,i)=>neon('#ff2348',()=>{font(112,NARROW);say(t,w/2,72+i*124)},'#ffd9e0'))});
 sg('meridianv',150,760,(w,h)=>{rect('#210d12',0,0,w,h);x.strokeStyle='#ffb53c';x.lineWidth=6;x.strokeRect(9,9,w-18,h-18);[...'MERIDIAN'].forEach((t,i)=>neon('#ff9c22',()=>{font(92,NARROW);say(t,w/2,66+i*90)},'#fff0c8'))});
 sg('marquee',760,200,(w,h)=>{rect('#fff1d2',0,0,w,h);for(let i=0;i<4;i++)rect('#d9c69c',0,48+i*48,w,2);x.fillStyle='#16110f';font(50,NARROW);say('THE  GLASS  CONSTELLATION',w/2,30,720);font(42,NARROW);say('LATE  SHOW  FRI  &  SAT  12:15',w/2,82,700);x.fillStyle='#a3151b';font(46,NARROW);say('PORT  AURELIA  FILM  WEEK',w/2,131,700);x.fillStyle='#16110f';font(36,NARROW);say('TWO  SEATS  LEFT   ·   NO  REFUNDS',w/2,177,690)});
 sg('halloran',760,96,(w,h)=>{neon('#fff0cf',()=>{font(70,SERIF,'italic');gap('Halloran & Fitch',w/2,h/2,3)},'#fffaf0')});
 sg('savings',900,84,(w,h)=>{font(54,SERIF,'bold');x.fillStyle='#e8dcc0';gap('PORT AURELIA SAVINGS',w/2,h/2,9)});
 sg('clock',256,256,(w,h)=>{x.fillStyle='#fff3cf';x.beginPath();x.arc(128,128,122,0,7);x.fill();x.strokeStyle='#2a221a';x.lineWidth=9;x.stroke();for(let i=0;i<12;i++){x.save();x.translate(128,128);x.rotate(i*PI/6);rect('#1b1612',-4,-108,8,i%3?14:26);x.restore()}for(const [a,l,u] of [[1.02*PI/6,60,11],[.08,92,7]]){x.save();x.translate(128,128);x.rotate(a);rect('#1b1612',-u/2,-l,u,l+14);x.restore()}});
 sg('park',150,420,(w,h)=>{rect('#0c1230',0,0,w,h);[...'PARK'].forEach((t,i)=>neon('#4fa6ff',()=>{font(96,NARROW);say(t,w/2,64+i*96)}))});
 sg('subway',420,96,(w,h)=>{rect('#10204a',0,0,w,h);font(46,SANS,'bold');x.fillStyle='#f2f4f8';say('FRONT ST STATION',w/2,h/2,390)});
 sg('jazz',300,300,(w,h)=>{neon('#36c8ff',()=>{x.lineWidth=7;x.beginPath();x.arc(150,150,128,0,7);x.stroke()});tube('Blue',150,108,92,'#ff3c9e');tube('Orrery',150,196,78,'#ff3c9e')});
 sg('route',360,110,(w,h)=>{rect('#111',0,0,w,h);font(62,MONO,'bold');x.fillStyle='#ffb02e';say('13 HARBOR',w/2,h/2+3,340)});
 sg('taxi',340,90,(w,h)=>{rect('#f2b31c',0,0,w,h);font(54,SANS,'bold');x.fillStyle='#14110a';say('TAXI STAND',w/2,h/2+3)});
 sg('lantern',760,150,(w,h)=>{rect('#7a1411',0,0,w,h);x.strokeStyle='#e9b648';x.lineWidth=8;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#ffd978';font(88,SERIF,'bold');gap('LANTERN ROW',w/2,h/2+4,14)});
 sg('noodle',330,330,(w,h)=>{rect('#1c0806',0,0,w,h);neon('#ff3a22',()=>{x.lineWidth=8;x.beginPath();x.arc(165,205,92,0,PI);x.closePath();x.stroke()});neon('#ffd24a',()=>{x.lineWidth=5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(112+i*34,186);x.bezierCurveTo(96+i*34,150,130+i*34,136,112+i*34,96);x.stroke()}});neon('#ff3a22',()=>{font(46,NARROW);say('NOODLES',165,52)})});
 sg('tea',130,460,(w,h)=>{rect('#0c2a1c',0,0,w,h);x.strokeStyle='#d8b25a';x.lineWidth=4;x.strokeRect(7,7,w-14,h-14);x.fillStyle='#f2d68a';font(84,SERIF,'bold');['T','E','A'].forEach((t,i)=>say(t,w/2,70+i*94));font(30,SERIF);say('HOUSE',w/2,350);say('OF JADE',w/2,390)});
 sg('herbs',420,90,(w,h)=>{rect('#e6d3a0',0,0,w,h);x.fillStyle='#4a1712';font(48,SERIF,'bold');say('ORCHID APOTHECARY',w/2,h/2+2,390)});
 sg('laundry',420,90,(w,h)=>{rect('#0b3a66',0,0,w,h);font(50,SANS,'bold');x.fillStyle='#eaf6ff';say('COIN LAUNDRY 24H',w/2,h/2+3,396)});
 sg('diner',640,170,(w,h)=>{tube("Dottie's",w*.3,h*.5,122,'#ff3d6d',SCRIPT,6);neon('#43e0ff',()=>{font(82,NARROW);say('DINER',w*.78,h*.5)})});
 sg('open',220,90,(w,h)=>{neon('#ff3030',()=>{font(60,SANS,'bold');say('OPEN',w/2,h/2+3)});x.strokeStyle='#3da0ff';x.lineWidth=4;x.strokeRect(6,6,w-12,h-12)});
 sg('lux',150,560,(w,h)=>{rect('#0d0a1c',0,0,w,h);[...'LUX'].forEach((t,i)=>neon(['#ff2f86','#ff2f86','#ff2f86'][i],()=>{font(172,NARROW);say(t,w/2,108+i*172)}));x.strokeStyle='#46d6ff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16)});
 sg('luxm',560,120,(w,h)=>{rect('#f6f4ff',0,0,w,h);x.fillStyle='#1a1230';font(52,NARROW);say('MIDNIGHT  DOUBLE  BILL',w/2,36,530);font(44,NARROW);x.fillStyle='#b3124e';say('ROBOT  CITY   +   SLOW  ORBIT',w/2,88,530)});
 sg('luxs',240,120,(w,h)=>{rect('#f6f4ff',0,0,w,h);x.fillStyle='#b3124e';font(64,NARROW);say('LUX',w/2,36,220);x.fillStyle='#1a1230';font(40,NARROW);say('OPEN  ALL  NIGHT',w/2,90,222)});
 sg('merid',380,180,(w,h)=>{rect('#fff1d2',0,0,w,h);for(let i=0;i<4;i++)rect('#d9c69c',0,42+i*42,w,2);x.fillStyle='#16110f';font(46,NARROW);say('THE  GLASS',w/2,28,350);say('CONSTELLATION',w/2,74,360);x.fillStyle='#a3151b';font(44,NARROW);say('TONIGHT  12:15',w/2,124,350)});
 sg('cat',240,240,(w,h)=>{neon('#45ff9a',()=>{x.lineWidth=7;x.beginPath();x.moveTo(60,200);x.lineTo(60,100);x.lineTo(52,54);x.lineTo(84,78);x.lineTo(116,78);x.lineTo(148,54);x.lineTo(140,110);x.quadraticCurveTo(190,130,176,200);x.closePath();x.stroke();x.beginPath();x.moveTo(176,196);x.quadraticCurveTo(230,180,206,110);x.stroke()});neon('#ffd13d',()=>{x.beginPath();x.arc(84,106,6,0,7);x.arc(116,106,6,0,7);x.fill()})});
 sg('bail',360,110,(w,h)=>{neon('#ffcf33',()=>{font(64,NARROW);say('PAWN  &  LOAN',w/2,h/2+2,340)})});
 sg('books',420,80,(w,h)=>{rect('#15291f',0,0,w,h);x.fillStyle='#e9d9a8';font(44,SERIF,'italic');say('Ferrier Books & Maps',w/2,h/2+2,400)});
 sg('oriel',420,80,(w,h)=>{rect('#101418',0,0,w,h);x.fillStyle='#dfe4ea';font(44,SERIF);gap('ORIEL',w/2,h/2+2,20)});
 sg('galerie',480,80,(w,h)=>{rect('#1b1714',0,0,w,h);x.fillStyle='#d9cdb6';font(42,SERIF);gap('GALERIE NOCTURNE',w/2,h/2+2,5)});
 sg('vesper',420,80,(w,h)=>{rect('#2a0f18',0,0,w,h);x.fillStyle='#f0d2a0';font(46,SERIF,'italic');say('Vesper Wine Bar',w/2,h/2+2)});
 sg('watch',420,80,(w,h)=>{rect('#0c0e12',0,0,w,h);x.fillStyle='#e6c98c';font(42,SERIF);gap('KESSLER WATCHES',w/2,h/2+2,4)});
 sg('flowers',420,80,(w,h)=>{rect('#233826',0,0,w,h);x.fillStyle='#ffe3ea';font(48,SCRIPT,'bold');say('Night Garden Flowers',w/2,h/2+2,400)});
 sg('records',420,80,(w,h)=>{rect('#e2571e',0,0,w,h);x.fillStyle='#160d08';font(54,NARROW);say('SECOND SIDE RECORDS',w/2,h/2+3,400)});
 sg('grocer',420,80,(w,h)=>{rect('#1a6a3a',0,0,w,h);x.fillStyle='#fff8dc';font(48,SANS,'bold');say('GOLDEN STAR MARKET',w/2,h/2+3,400)});
 sg('tattoo',420,80,(w,h)=>{rect('#0d0d10',0,0,w,h);neon('#ff3b52',()=>{font(52,NARROW);say('NORTH STAR TATTOO',w/2,h/2+3,390)})});
 sg('fwy',760,240,(w,h)=>{x.fillStyle='#0b5a3c';x.beginPath();x.roundRect(0,0,w,h,18);x.fill();x.strokeStyle='#eef4ee';x.lineWidth=7;x.beginPath();x.roundRect(10,10,w-20,h-20,13);x.stroke();x.fillStyle='#f6faf5';font(72,SANS,'bold');x.textAlign='left';say('Canal District',44,82);say('Docks',44,170);x.textAlign='center';x.beginPath();x.moveTo(650,44);x.lineTo(700,104);x.lineTo(670,104);x.lineTo(670,196);x.lineTo(630,196);x.lineTo(630,104);x.lineTo(600,104);x.fill()});
 sg('low',300,130,(w,h)=>{rect('#f2b41c',0,0,w,h);x.strokeStyle='#111';x.lineWidth=7;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#111';font(50,SANS,'bold');say('CLEARANCE',w/2,42,270);font(56,SANS,'bold');say('15 FT 6 IN',w/2,94,260)});
 sg('bridge',420,110,(w,h)=>{rect('#e9e9e2',0,0,w,h);x.strokeStyle='#a31a1a';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#161616';font(38,SANS,'bold');say('DRAWBRIDGE',w/2,36);font(30,SANS,'bold');say('STOP ON RED SIGNAL',w/2,78,390)});
 sg('chev',120,150,(w,h)=>{rect('#ffb61c',0,0,w,h);x.strokeStyle='#141414';x.lineWidth=30;x.beginPath();x.moveTo(36,14);x.lineTo(88,75);x.lineTo(36,136);x.stroke()});
 sg('chevl',120,150,(w,h)=>{rect('#ffb61c',0,0,w,h);x.strokeStyle='#141414';x.lineWidth=30;x.beginPath();x.moveTo(84,14);x.lineTo(32,75);x.lineTo(84,136);x.stroke()});
 sg('rr',200,200,(w,h)=>{x.translate(100,100);for(const a of [PI/4,-PI/4]){x.save();x.rotate(a);rect('#eeeeea',-96,-17,192,34);x.restore()}x.fillStyle='#111';font(22,SANS,'bold');x.save();x.rotate(-PI/4);say('RAILROAD',0,1);x.restore()});
 sg('stop',160,160,(w,h)=>{x.fillStyle='#b3151b';x.beginPath();for(let i=0;i<8;i++)x.lineTo(80+78*cos(i*PI/4+PI/8),80+78*sin(i*PI/4+PI/8));x.fill();x.fillStyle='#fff';font(52,SANS,'bold');say('STOP',80,83)});
 for(const [n,t] of [['stmar','MARLOWE  ST'],['stfro','FRONT  ST'],['stlan','LANTERN  ROW'],['stcan','CANAL  ST'],['stwar','WAREHOUSE  ROW']])sg(n,380,70,(w,h)=>{rect('#0c4a2c',0,0,w,h);x.strokeStyle='#dfe8df';x.lineWidth=4;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#f4f8f2';font(40,SANS,'bold');say(t,w/2,h/2+2,350)});
 sg('banner',110,300,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14285a');g.addColorStop(1,'#0a1430');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#d8b25a';x.lineWidth=3;x.beginPath();x.arc(55,92,32,0,7);x.stroke();x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?9:24;x.lineTo(55+r*sin(a),92-r*cos(a))}x.fillStyle='#e6c474';x.fill();font(25,SERIF);x.fillStyle='#f0e3c0';say('PORT',55,170);say('AURELIA',55,202,100);font(17,SERIF);say('AUTUMN 2006',55,250,100)});
 sg('posters',420,300,(w,h)=>{rect('#2a201b',0,0,w,h);const P=(a,b,u,v,bg,fg,t1,t2,r)=>{x.save();x.translate(a,b);x.rotate(r);rect(bg,0,0,u,v);x.fillStyle=fg;font(30,NARROW);say(t1,u/2,v*.28,u-12);font(17,MONO,'bold');say(t2,u/2,v*.52,u-12);for(let i=0;i<3;i++)x.fillRect(12,v*.66+i*14,(u-24)*(.5+rn()*.5),5);x.restore()};
  P(8,12,120,170,'#c8d4de','#101820','NIGHT SIGNAL','FRI 13 OCT',-.03);P(136,6,120,160,'#b0161d','#ffe9c8','VELVET TIGERS','LIVE AT THE PIER',.04);P(268,16,130,180,'#0a0d16','#57b4ff','PERMAFROST','B2 · NO DAYLIGHT',-.02);P(20,176,130,118,'#e8d48a','#22201a','BOXING','SAT 8 PM',.03);P(166,170,120,122,'#1f5c52','#f0f4e8','SLOW ORBIT','OUT NOW',-.05);P(300,200,108,96,'#d9d9d2','#a51520','LOST CAT','REWARD',.06)});
 sg('siberia',512,330,(w,h)=>KESSLER.stencil(x,w,h));
 sg('frost',256,256,(w,h)=>{star(128,128,118,'#d7e6f8',17);x.globalCompositeOperation='destination-out';for(let i=0;i<500;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('arrow',300,140,(w,h)=>{x.fillStyle='#dfe6ee';x.beginPath();x.moveTo(20,48);x.lineTo(190,48);x.lineTo(190,12);x.lineTo(286,70);x.lineTo(190,128);x.lineTo(190,92);x.lineTo(20,92);x.fill();x.globalCompositeOperation='destination-out';for(let i=0;i<400;i++)x.fillRect(rn()*w,rn()*h,1+rn()*5,1+rn()*3)});
 sg('pier',420,160,(w,h)=>{font(150,NARROW);x.fillStyle='#d8d2c2';say('PIER 9',w/2,h/2+6,400);x.globalCompositeOperation='destination-out';for(let i=0;i<900;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('dock',300,120,(w,h)=>{font(110,NARROW);x.fillStyle='#e7c66a';say('4  5  6',w/2,h/2+6,280)});
 sg('cold',620,130,(w,h)=>{font(96,NARROW);x.fillStyle='#cdd6dc';say('AURELIA COLD STORAGE CO.',w/2,h/2+4,600);x.globalCompositeOperation='destination-out';for(let i=0;i<1200;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('cannery',620,130,(w,h)=>{font(96,NARROW);x.fillStyle='#d9b483';say('HARBOR LIGHT CANNERY',w/2,h/2+4,600);x.globalCompositeOperation='destination-out';for(let i=0;i<1300;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('keepout',220,150,(w,h)=>{rect('#e4e4dc',0,0,w,h);x.strokeStyle='#b01c1c';x.lineWidth=9;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#b01c1c';font(34,SANS,'bold');say('PRIVATE',w/2,46);say('KEEP OUT',w/2,88);font(17,SANS,'bold');x.fillStyle='#222';say('GUARD DOG ON DUTY',w/2,124,200)});
 for(const [i,[t,bg,fg]] of [['NORVIK','#9b3b1e','#f0e6d8'],['PACMERE','#1d4a78','#e8eef2'],['TALLOW LINE','#20604a','#e6ecdc'],['OSTERHAUS','#b88a22','#1a1610'],['MARIS','#7c8288','#16181a'],['HALCYON','#6e1c24','#eadfd0']].entries())sg('box'+i,384,150,(w,h)=>{rect(bg,0,0,w,h);for(let u=0;u<w;u+=12){rect('rgba(0,0,0,.26)',u,0,4,h);rect('rgba(255,255,255,.08)',u+5,0,2,h)}x.fillStyle=fg;font(64,SANS,'bold');say(t,w/2,66,330);font(17,MONO,'bold');say('PAU '+(204117+i*38311)+' '+i,w*.78,128);for(let k=0;k<60;k++)rect('rgba(40,20,8,'+rn()*.4+')',rn()*w,rn()*h,2+rn()*14,1+rn()*3);x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=7;x.strokeRect(0,0,w,h)});
 sg('mural',760,300,(w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#12324a');g.addColorStop(.5,'#5a2352');g.addColorStop(1,'#a0442a');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<7;i++){x.strokeStyle=['#e8a03a','#e0563a','#d8d2bc','#3fa0a8'][i%4];x.lineWidth=15;x.beginPath();x.moveTo(-20,90+i*36);x.bezierCurveTo(200,-60+i*44,420,330-i*16,790,60+i*38);x.stroke()}x.fillStyle='#0c1420';for(let i=0;i<13;i++){const a=i*TAU/13;x.save();x.translate(380+112*cos(a),150+112*sin(a));x.rotate(a);x.beginPath();for(let k=0;k<8;k++){const r=k%2?5:16;x.lineTo(r*sin(k*PI/4),r*cos(k*PI/4))}x.fill();x.restore()}x.fillStyle='#f0e2bd';x.beginPath();x.arc(380,150,58,0,7);x.fill();x.fillStyle='#5a2352';x.beginPath();x.arc(402,138,52,0,7);x.fill()});
 sg('tag',380,170,(w,h)=>{x.lineWidth=9;x.lineJoin='round';font(116,NARROW,'italic');x.strokeStyle='#0c0c10';x.strokeText('ZERO13',w/2,h/2+4,350);x.fillStyle='#8fd0e8';say('ZERO13',w/2,h/2+4,350)});
 sg('tag2',380,170,(w,h)=>{x.lineWidth=10;x.lineJoin='round';font(108,SCRIPT,'bold');x.strokeStyle='#e6dcd0';x.strokeText('Moth',w/2,h/2,350);x.fillStyle='#b8265e';say('Moth',w/2,h/2,350)});
 todo.sort((a,b)=>b[2]-a[2]).forEach(place);SG.used=(py+row)/H;return c
}
// ---------- facade kit ----------
// A frame stands on the building line: a runs left to right as seen from the street, d comes out toward the kerb, z up from the sidewalk.
function frameOf(L,R,zf){const t=unit([R[0]-L[0],R[1]-L[1],0]),n=[t[1],-t[0],0];
 return {L,t,n,len:hypot(R[0]-L[0],R[1]-L[1]),zf,lo:min(L[2],R[2])+.16-zf,P:(a,d,z)=>[L[0]+t[0]*a+n[0]*d,L[1]+t[1]*a+n[1]*d,zf+z]}}
const lineX=(s,e,back=0)=>e*(kerb(s)+walk(s)+back);
// Round the outside of a bend a straight front would cut across the sidewalk, so the lot steps back until it clears it.
const lotLog=[];
function lot(e,s0,s1,back=0){let A=at(s0,lineX(s0,e,back)),B=at(s1,lineX(s1,e,back)),t=unit([B[0]-A[0],B[1]-A[1],0]),n=[t[1]*e,-t[0]*e,0],out=0;
 for(let k=1;k<8;k++){const u=mix(s0,s1,k/8),p=at(u,lineX(u,e,back));out=max(out,(p[0]-A[0])*n[0]+(p[1]-A[1])*n[1])}
 if(out>.12){A=add(A,mul(n,out));B=add(B,mul(n,out))}if(out>.8&&PASS)lotLog.push([e,s0,s1,+out.toFixed(1)]);
 setS(clamp((s0+s1)/2,roadStart,roadEnd-1));
 const F=frameOf(e>0?B:A,e>0?A:B,max(A[2],B[2])+.16);F.e=e;F.s=a=>e>0?mix(s1,s0,a/F.len):mix(s0,s1,a/F.len);return F}
const WHITE3=[1,1,1];
function fq(F,a0,a1,z0,z1,d,alb,k=0,uv=[0,0,1,1]){if(PASS)ql(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),alb,k,uv,F.n)}
function fside(F,a,d0,d1,z0,z1,dir,alb,k=0,uv=[0,0,1,1]){if(PASS){const n=mul(F.t,dir),[p,q_]=dir>0?[d1,d0]:[d0,d1];ql(F.P(a,p,z1),F.P(a,q_,z1),F.P(a,q_,z0),F.P(a,p,z0),alb,k,uv,n)}}
function fflat(F,a0,a1,d0,d1,z,dir,alb,k=0,uv=[0,0,1,1]){if(PASS)ql(F.P(a0,d0,z),F.P(a1,d0,z),F.P(a1,d1,z),F.P(a0,d1,z),alb,k,uv,[0,0,dir])}
function fbox(F,a0,a1,d0,d1,z0,z1,alb,k=0,uv){fq(F,a0,a1,z0,z1,d1,alb,k,uv);fside(F,a0,d0,d1,z0,z1,-1,alb,k,uv);fside(F,a1,d0,d1,z0,z1,1,alb,k,uv);fflat(F,a0,a1,d0,d1,z1,1,alb,k,uv);if(z0>1.4)fflat(F,a0,a1,d0,d1,z0,-1,alb,k,uv)}
// emissive quads: no shading
function fglow(F,a0,a1,z0,z1,d,col,k=7,uv=[0,0,1,1]){q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),col,k,uv)}
function fline(F,p,r_,alb,n=5,k=0){for(let i=0;i<p.length-1;i++)lpost(F.P(...p[i]),F.P(...p[i+1]),r_,alb,n,r_,k)}
// masonry: photographed surfaces in real metres, cut into short lengths so the street light has corners to fall on
const TILE=[1.25,2.1,1.4,2.6,3.2,2.2,2.4,2.4];
function wall(F,a0,a1,z0,z1,d,tint,lay,step=4){
 if(!PASS||a1-a0<.01||z1-z0<.01)return;const n=max(1,round((a1-a0)/step)),T=TILE[lay];
 for(let i=0;i<n;i++){const u=mix(a0,a1,i/n),w=mix(a0,a1,(i+1)/n);fq(F,u,w,z0,z1,d,tint,40+lay,[u/T,-z1/T,w/T,-z0/T])}
}
const wallS=(F,a,d0,d1,z0,z1,dir,tint,lay)=>{const T=TILE[lay];fside(F,a,d0,d1,z0,z1,dir,tint,40+lay,[0,-z1/T,abs(d1-d0)/T,-z0/T])};
let roomN=0;usedSign={};
// a pane with a room behind it. type: 0 dark, 1 office, 2 flat, 3 shop, 4 diner, 5 hotel hall, 6 bar, 7 restaurant
function pane(F,a0,a1,z0,z1,d,type,seed=rnd()){const n=(roomN=(roomN*7+13)%997);if(PASS)q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),[type+.02+seed*.96,a1-a0,z1-z0],26,[n+.002,.002,n+.998,.998])}
// a whole curtain of windows on one quad, for the storeys nobody drives past: cells of w by h metres
function glazing(F,a0,a1,z0,z1,d,w,h,type,seed=rnd()){const nx=max(1,round((a1-a0)/w)),ny=max(1,round((z1-z0)/h)),o=floor(seed*400);
 if(PASS)q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),[type+.02+seed*.96,(a1-a0)/nx,(z1-z0)/ny],27,[o,o,o+nx,o+ny])}
function winBay(F,a0,a1,z0,z1,o){
 // one window opening with wall round it, real reveals, a sill and a head
 const w=a1-a0,h=z1-z0,ww=w*(o.ww??.5),wh=h*(o.wh??.56),u=a0+(w-ww)/2,v=u+ww,b=z0+h*(o.sill??.2),t=b+wh,D=-.22,T=o.tint,Y=o.lay,tr=o.trim;
 if(!PASS){rnd();rnd();return}
 wall(F,a0,a1,z0,b,0,T,Y,9);wall(F,a0,a1,t,z1,0,T,Y,9);wall(F,a0,u,b,t,0,T,Y,9);wall(F,v,a1,b,t,0,T,Y,9);
 const rv=mul(tr,.8);fside(F,u,D,0,b,t,1,rv);fside(F,v,D,0,b,t,-1,rv);fflat(F,u,v,D,0,t,-1,mul(rv,.7));
 const lit=rnd(),type=lit<(o.lit??.3)?(o.type??2):0;pane(F,u,v,b,t,D,type,rnd());
 fbox(F,u-.1,v+.1,0,.14,b-.13,b,tr);
 if(o.head!==0){fbox(F,u-.12,v+.12,0,.1,t,t+(o.head??.24),tr)}
}
// cornice: three stepped mouldings and, when asked, brackets
function cornice(F,a0,a1,z,c,big=1){fbox(F,a0-.05,a1+.05,0,.16*big,z-.5*big,z-.28*big,c);fbox(F,a0-.1,a1+.1,0,.34*big,z-.28*big,z-.08*big,mul(c,1.05));fbox(F,a0-.16,a1+.16,0,.55*big,z-.08*big,z+.1*big,mul(c,1.12));
 if(big>=1)for(let a=a0+.5;a<a1-.2;a+=1.1)fbox(F,a-.1,a+.1,0,.32,z-.62,z-.3,mul(c,.9))}
// upper storeys from zb. Detailed for the first storeys, flat glazing above; then roofline, party walls and roof clutter
function upper(F,zb,o){
 const L=F.len,nb=max(2,round(L/(o.bay??3.1))),fh=o.fh??3.5,nf=o.fl??4,det=min(nf,o.det??3);let z=zb;
 const a0=o.pad??0,W=(L-2*a0)/nb;
 for(let f=0;f<nf;f++,z+=fh){
  if(f<det)for(let i=0;i<nb;i++)winBay(F,a0+i*W,a0+(i+1)*W,z,z+fh,o);
  else{const rest=(nf-f)*fh;wall(F,0,L,z,z+rest,0,o.tint,o.lay);glazing(F,0,L,z,z+rest,.03,W*.5+.6,fh,10+(o.hi??(o.type===1?1:2)));
   if(o.piers)for(let i=0;i<=nb;i++)fbox(F,clamp(a0+i*W-.22,0,L-.4),clamp(a0+i*W+.22,.4,L),0,.2,z,z+rest,o.trim);z+=rest;break}
  if(o.band&&f%o.band===0)fbox(F,0,L,0,.12,z+fh-.16,z+fh,o.trim)
 }
 const D=-(o.depth??15);
 for(const [a,dir] of [[0,-1],[L,1]]){if(PASS){wallS(F,a,D,0,F.lo-.6,z+.9,dir,mul(o.tint,.85),o.lay);
  if(o.glaz){const n=round(-D/2.6),O=floor(abs(a)*7+z)*3,[p,r_]=dir>0?[0,D]:[D,0],m=nf,x_=a+dir*.03;q(F.P(x_,p,zb+nf*fh),F.P(x_,r_,zb+nf*fh),F.P(x_,r_,zb),F.P(x_,p,zb),[10.4+(o.type??2),-D/n,fh],27,[O,O,O+n,O+nf])}}}
 // where a side faces a cross street the shop goes round the corner
 if(F.s&&zb<7)for(const [a,dir] of [[0,-1],[L,1]]){const sa=F.s(a);if(!crossings.some(c=>abs(abs(sa-c)-11)<1.2))continue;
  const k=[3,7,105,6,114,101][floor(hsh_(sa,7)*6)],x_=a+dir*.04,S=[rnd(),rnd(),rnd()],zt=min(zb-1,3.5),lamp=k===6?[1,.25,.35]:[1,.82,.56];
  for(let i=0;i<3;i++){const u0=-1.3-i*4.4,u1=u0-3.4,[p,r_]=dir>0?[u0,u1]:[u1,u0];
   if(PASS){q(F.P(x_,p,zt),F.P(x_,r_,zt),F.P(x_,r_,.7),F.P(x_,p,.7),[k+.02+S[i]*.96,3.4,zt-.7],26,[i+7.002,.002,i+7.998,.998]);
    for(const [za,zz,o_] of [[.5,.7,.22],[zt,zt+.22,.16]])fside(F,a+dir*o_,min(u0,u1)-.2,max(u0,u1)+.2,za,zz,dir,o.trim);fside(F,a+dir*.1,(u0+u1)/2-.05,(u0+u1)/2+.05,.7,zt,dir,[.1,.09,.08])}
   light(F.P(a+dir*1.4,(u0+u1)/2,1.7),lamp,1.6,{i:1.3,reach:5.5,noGlow:1})}
  for(let i=0;i<3;i++){const p=F.P(a+dir*.35,-.7-i*4.4,zt+.35);light(p,[1,.74,.42],1,{i:.8,reach:4})}}
 fflat(F,0,L,D,0,z+.2,1,[.1,.1,.11],5);
 wall(F,0,L,z,z+.95,0,o.tint,o.lay);if(o.cor!==0)cornice(F,0,L,z+.95,o.trim,o.cor??1);
 if(PASS&&o.occ!==0)occ.push({s:[F.s?F.s(0):curS,F.s?F.s(L):curS],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,D,0),F.P(0,D,0)],top:F.zf+z});
 F.top=z+.95;return F.top
}
// the order of corners for the hidden() test must turn one way; frames give left, right, back right, back left
// ground floors -------------------------------------------------------------
const STYPE={shop:3,diner:4,hall:5,bar:6,rest:7,dark:0};
const SLIGHT={3:[1,.86,.62],4:[1,.7,.5],5:[1,.74,.4],6:[1,.25,.35],7:[1,.68,.36],0:[0,0,0]};
function awning(F,a0,a1,z,out,drop,col){
 if(!PASS)return;const n=max(2,round((a1-a0)/.55));
 for(let i=0;i<n;i++){const u=mix(a0,a1,i/n),v=mix(a0,a1,(i+1)/n),c=i%2?col:[.55,.53,.48];
  ql(F.P(u,.05,z),F.P(v,.05,z),F.P(v,out,z-drop),F.P(u,out,z-drop),c,5,[u,0,v,1],unit(add(F.n,[0,0,1.2])));
  fq(F,u,v,z-drop-.26,z-drop,out,c,5);ql(F.P(u,.05,z-.02),F.P(v,.05,z-.02),F.P(v,out,z-drop-.02),F.P(u,out,z-drop-.02),mul(c,.5),5,[0,0,1,1],[0,0,-1])}
 for(const a of [a0,a1])if(PASS)ql(F.P(a,.05,z),F.P(a,out,z-drop),F.P(a,out,z-drop-.26),F.P(a,.05,z-.4),mul(col,.6),5,[0,0,1,1],F.t)
}
// a shop: stall riser, display windows with bronze bars, recessed door, sign band with its own lamps
function shop(F,a0,a1,h,o){
 if(o.sign&&(o.kind!=='dark'||o.sign==='*')){if(o.sign==='*'||usedSign[o.sign]){const k=nextShop(curS);o=o.kind==='dark'?{...o,sign:k,lit:[.3,.3,.32]}:{...o,sign:k,kind:'shop',stock:SHOPS[k][5]}}else{usedSign[o.sign]=[curS];if(o.kind==='shop'||!o.kind)o={...o,stock:STOCK[o.sign]}}}
 const sk=o.stock,ty=sk===7?6:sk===5?7:sk===2||sk===10?4:STYPE[o.kind||'shop'],pt=sk===undefined||sk===5?ty:100+sk,f=o.frame||[.1,.085,.07],w=a1-a0,door=o.door??.5,dw=1.15,dc=mix(a0+1.1,a1-1.1,door),zt=h-1.15,R=.48;
 const run=(u,v)=>{if(v-u<.5)return;fbox(F,u,v,-.05,.06,F.lo-.3,R,o.riser||[.16,.15,.15],5);const n=max(1,round((v-u)/(o.bar??2.4)));for(let i=0;i<n;i++){const p=mix(u,v,i/n),r=mix(u,v,(i+1)/n);pane(F,p+.05,r-.05,R,zt,-.06,pt,o.seed??rnd());fbox(F,p-.05,p+.05,-.06,.07,R,zt,f);
   if(ty)light(F.P((p+r)/2,1.1,1.5),SLIGHT[ty],1.5,{i:o.i??1.1,reach:4.6,glowOnly:0,noGlow:1})}fbox(F,v-.05,v+.05,-.06,.07,R,zt,f)};
 run(a0+.1,dc-dw/2);run(dc+dw/2,a1-.1);
 if(door>=0){ // door set back
  fside(F,dc-dw/2,-.9,0,F.lo-.2,zt,1,mul(f,1.3));fside(F,dc+dw/2,-.9,0,F.lo-.2,zt,-1,mul(f,1.3));pane(F,dc-dw/2+.1,dc+dw/2-.1,.12,2.25,-.88,pt);pane(F,dc-dw/2+.06,dc+dw/2-.06,2.35,zt,-.88,pt);fbox(F,dc-dw/2,dc+dw/2,-.95,-.84,2.24,2.36,f);fflat(F,dc-dw/2,dc+dw/2,-.9,.02,.02,1,[.2,.19,.18],18)}
 fbox(F,a0,a1,-.1,.1,zt,h,o.band||[.07,.06,.06],5);fbox(F,a0,a1,0,.2,h-.12,h,mul(f,1.6));
 if(o.sign){const r_=SG[o.sign]||[0,0,1,1],asp=(r_[2]-r_[0])/(r_[3]-r_[1]),sw=min(w-.6,o.sw??(o.big??.8)*asp),sh=sw/asp,m=mix(a0,a1,o.at??.5);fglow(F,m-sw/2,m+sw/2,zt+.5-sh/2+.05,zt+.5+sh/2+.05,.13,o.lit??[1,1,1],22,r_);light(F.P(m,.8,zt+.4),o.glow||[1,.8,.55],1.1,{i:.7,reach:4,noGlow:1})}
 if(o.awn)awning(F,a0+.2,a1-.2,zt+.12,1.35,.62,o.awn);
}
function doorway(F,a,w,h,o={}){const c=o.c||[.12,.07,.05];fside(F,a-w/2,-.5,0,0,h,1,c);fside(F,a+w/2,-.5,0,0,h,-1,c);fbox(F,a-w/2,a+w/2,-.6,-.46,F.lo-.2,h-.5,c,5);pane(F,a-w/2,a+w/2,h-.5,h,-.46,o.lit??2);fbox(F,a-w/2-.2,a-w/2,0,.16,F.lo-.2,h+.2,o.trim||[.5,.46,.4]);fbox(F,a+w/2,a+w/2+.2,0,.16,F.lo-.2,h+.2,o.trim||[.5,.46,.4]);fbox(F,a-w/2-.35,a+w/2+.35,0,.3,h+.2,h+.44,o.trim||[.5,.46,.4])}
// iron fire escape: landings, rails and the zigzag of steps
function escape(F,a0,a1,z0,fh,n){
 const c=[.085,.08,.08],D=1.05;if(!PASS)return;
 for(let i=0;i<n;i++){const z=z0+i*fh;fbox(F,a0,a1,0,D,z-.07,z,c);
  for(const h of [.5,.95])fline(F,[[a0,.05,z+h],[a0,D,z+h],[a1,D,z+h],[a1,.05,z+h]],.022,c,3);
  for(let a=a0;a<=a1+.01;a+=(a1-a0)/6)lpost(F.P(a,D,z),F.P(a,D,z+.95),.016,c,3);
  if(i<n-1){const [p,r_]=i%2?[a0+.4,a1-.7]:[a1-.4,a0+.7];for(const d of [.35,.8])fline(F,[[p,d,z],[r_,d,z+fh]],.035,c,4);for(let k=1;k<9;k++){const t=k/9;lpost(F.P(mix(p,r_,t),.35,z+fh*t),F.P(mix(p,r_,t),.8,z+fh*t),.022,c,3)}}}
 fline(F,[[a0+.5,D-.1,z0],[a0+.5,D-.1,z0-2.1]],.02,c,3);fline(F,[[a0+.9,D-.1,z0],[a0+.9,D-.1,z0-2.1]],.02,c,3)
}
function roofTank(F,a,d,z){if(!PASS)return;const w=[.17,.12,.085];for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])lpost(F.P(a+i,d+j,z),F.P(a+i*.8,d+j*.8,z+3),.1,[.12,.11,.11],4);post(F.P(a,d,z+3),F.P(a,d,z+6.2),1.5,tint(w,shade(F.P(a,d+2,z+3),null)),12);post(F.P(a,d,z+6.2),F.P(a,d,z+7.6),1.65,tint([.12,.11,.12],shade(F.P(a,d+2,z+3),null)),12,.05)}
// the flat plinth of a tall building seen over the roofs
function shaft(F,a0,a1,d0,d1,z0,z1,w,h,type,o={}){
 const sd=o.seed??rnd(),G={...F};glazing(G,a0,a1,z0,z1,d1,w,h,type,sd);
 if(PASS){const L=d1-d0,n=max(1,round(L/w)),ny=max(1,round((z1-z0)/h)),c=[type+.02+sd*.96,L/n,(z1-z0)/ny],O=floor(sd*300);
  q(F.P(a0,d0,z1),F.P(a0,d1,z1),F.P(a0,d1,z0),F.P(a0,d0,z0),c,27,[O,O,O+n,O+ny]);q(F.P(a1,d1,z1),F.P(a1,d0,z1),F.P(a1,d0,z0),F.P(a1,d1,z0),c,27,[O+50,O,O+50+n,O+ny]);fflat(F,a0,a1,d0,d1,z1,1,[.1,.1,.12],5)}
 if(o.crown){const c=o.crown;fglow(F,a0,a1,z1-1.3,z1-.8,d1+.06,c,7);if(PASS)for(const [a,s_] of [[a0,-1],[a1,1]])q(F.P(a+s_*.06,d0,z1-.8),F.P(a+s_*.06,d1,z1-.8),F.P(a+s_*.06,d1,z1-1.3),F.P(a+s_*.06,d0,z1-1.3),c,7)}
 if(o.beacon){post(F.P((a0+a1)/2,(d0+d1)/2,z1),F.P((a0+a1)/2,(d0+d1)/2,z1+o.beacon),.18,[.1,.1,.11],4,.05);const p=F.P((a0+a1)/2,(d0+d1)/2,z1+o.beacon);glow(p,.5,[1.2,.1,.06]);light(p,[1,.12,.07],2.4,{glowOnly:1})}
}
// ---------- street things ----------
const BLACKIRON=[.07,.072,.08];
function hydrant(s,x){const c=[.34,.035,.025],a=at(s,x,.16);lpost(a,add(a,[0,0,.5]),.12,c,7,.11);lpost(add(a,[0,0,.5]),add(a,[0,0,.66]),.14,c,7,.04);const r_=unit(sub(at(s,x+1),at(s,x)));lpost(add(add(a,mul(r_,-.22)),[0,0,.38]),add(add(a,mul(r_,.22)),[0,0,.38]),.06,c,6)}
function bin(s,x){const a=at(s,x,.16);lpost(a,add(a,[0,0,.85]),.27,[.1,.13,.11],9,.3);lpost(add(a,[0,0,.85]),add(a,[0,0,1]),.32,[.06,.07,.06],9,.2)}
function meter(s,x){const a=at(s,x,.16);lpost(a,add(a,[0,0,1.15]),.028,[.3,.31,.33],4);lpost(add(a,[0,0,1.15]),add(a,[0,0,1.42]),.07,[.22,.23,.25],6,.05)}
function planter(s,x,w=.5){rbox(s-w,s+w,x-.38,x+.38,.16,.72,[.16,.16,.17],44);if(!PASS)return;for(let i=0;i<7;i++){const p=at(s+sin(i*7+s)*w*.8,x+.2*sin(i*4.1),.72),L=shade(p,null),h=.6+.25*sin(i*3+s),r_=mul(unit([sin(i*2),cos(i*2),0]),.35);q(add(sub(p,r_),[0,0,h]),add(add(p,r_),[0,0,h]),add(p,r_),sub(p,r_),tint([.5,.6,.5],L),2,[.48,.61,.99,1])}}
// bare street tree, its branches wound with small warm lamps
function tree(s,x,h=6,lamps=1){
 const bark=[.13,.1,.08],a=at(s,x,.16);rbox(s-.7,s+.7,x-.7,x+.7,.165,.18,[.06,.055,.05],5);
 if(!PASS){for(let i=0;i<90;i++)rnd();if(lamps)light(add(a,[0,0,h*.62]),[1,.72,.38],1.6,{i:.9,reach:5});return}
 let used=0;const R=()=>{used++;return rnd()};
 const go=(p,d,l,r_,n)=>{const e=add(p,mul(d,l));lpost(p,e,r_,bark,5,r_*.6);if(lamps&&n<3)for(let i=0;i<3;i++){const g=lerp(p,e,(i+.5)/3);glowX(add(g,[.05*sin(i*9),.05,.02]),.045,[1.5,1,.5])}
  if(n)for(let i=0;i<(n>2?3:2);i++)go(e,unit(add(d,[(R()-.5)*1.5,(R()-.5)*1.5,(R()-.2)*.6])),l*.72,r_*.6,n-1)};
 go(a,[0,0,1],h*.36,.12,3);for(;used<90;)R();
 if(lamps)light(add(a,[0,0,h*.62]),[1,.72,.38],1.6,{noGlow:1})
}
// point lamp seen from every side: two crossed cards
function glowX(p,r_,c){if(!PASS)return;q(add(p,[-r_,0,r_]),add(p,[r_,0,r_]),add(p,[r_,0,-r_]),add(p,[-r_,0,-r_]),c,17);q(add(p,[0,-r_,r_]),add(p,[0,r_,r_]),add(p,[0,r_,-r_]),add(p,[0,-r_,-r_]),c,17)}
function ropeLine(pts_){const c=[.62,.6,.55];for(let i=0;i<pts_.length;i++){const [s,x]=pts_[i];lpost(at(s,x,.16),at(s,x,1.1),.028,c,6);lpost(at(s,x,.16),at(s,x,.2),.17,c,8);lpost(at(s,x,1.1),at(s,x,1.18),.05,c,6,.02);
  if(i){const [u,v]=pts_[i-1];for(let k=0;k<6;k++){const f=t=>at(mix(u,s,t),mix(v,x,t),1.04-.9*t*(1-t));lpost(f(k/6),f((k+1)/6),.022,[.05,.07,.2],4)}}}}
// people: man() and stroll() in life.js
// traffic lights of one crossing: mast arms over the lanes, side heads, walk boxes, street name plates
function signalSet(c,i){
 const iron=[.11,.115,.12];
 const head=(s,x,z,face,set)=>{rbox(s-.12,s+.12,x-.19,x+.19,z-.56,z+.56,[.035,.04,.035]);for(let k=0;k<3;k++){const y=z+.35-k*.35;if(!PASS)continue;const w=.145,S_=s-.125*face;
   const A=at(S_,x-w*face,y+w),B=at(S_,x+w*face,y+w),C=at(S_,x+w*face,y-w),D=at(S_,x-w*face,y-w);q(A,B,C,D,[k+set*3+.2,0,i/8],23);
   lpost(at(s-.13*face,x-.16,y+.17),at(s-.34*face,x-.16,y+.15),.012,[.03,.03,.03],3);lpost(at(s-.13*face,x+.16,y+.17),at(s-.34*face,x+.16,y+.15),.012,[.03,.03,.03],3)}
  if(set===0)for(let k=0;k<3;k++)light(at(s-.3*face,x,z+.35-k*.35),sigCol[k],1.2,{glowOnly:1,dyn:()=>sigLit(i,k)?sigCol[k]:[0,0,0]})};
 for(const f of [1,-1]){const s=c+8.6*f,x=(kerb(c)+.7)*f;
  lpost(at(s,x,.1),at(s,x,6.4),.11,iron,7,.08);lpost(at(s,x,6.1),at(s,x-5.6*f,6.5),.07,iron,6,.04);
  head(s,x-5.2*f,5.9,f,0);head(s,x-2.6*f,5.75,f,0);head(s,x-.34*f,3.4,f,0);
  board(s-.13*f,x-3.9*f,6.62,1.7,.32,SG[['stfro','stmar','stcan','stfro','stlan'][i]],{k:22,c:[.62,.62,.62],back:f>0});
  if(f<0)board(s+.13,x-3.9*f,6.62,-1.7,.32,SG[['stfro','stmar','stcan','stfro','stlan'][i]],{k:22,c:[.5,.5,.5]})}
}
// side streets: sidewalks, two rows of facades, lamps and something to close the view
function sideStreet(c,i){
 for(const e of [-1,1]){
  const kw=kerb(c);setS(c);
  for(const f of [-1,1]){
   const s0=c+f*7.5,s1=c+f*11;
   if(PASS)for(let j=0;j<6;j++){const xa=e*(kw+walk(c)+j*13.5),xb=e*(kw+walk(c)+(j+1)*13.5),P=[at(s0,xa,.16),at(s0,xb,.16),at(s1,xb,.16),at(s1,xa,.16)];q(P[0],P[1],P[2],P[3],null,18,[xa,s0,xb,s1],P.map(p=>shade(p,up)));ql(at(s0,xa,.16),at(s0,xb,.16),at(s0,xb,0),at(s0,xa,0),[.3,.3,.31],5,[0,0,1,1],unit(sub(at(s0-f,xa),at(s0,xa))))}
   // facade along the side street, from just behind the corner building
   const X0=e*(kw+walk(c)+15.4),X1=e*(kw+walk(c)+84),A=at(s1,X0),B=at(s1,X1);
   const F=frameOf(e*f>0?A:B,e*f>0?B:A,A[2]+.16);F.s=()=>c;
   const st=STYLES[(i*3+e+f+6)%STYLES.length];
   wall(F,0,F.len,0,4.2,0,st.tint,st.lay,7);for(let a=3;a<F.len-3;a+=6.5)pane(F,a-1.7,a+1.7,.6,3.3,.04,rnd()<.45?3:0);
   upper(F,4.2,{...st,det:0,fl:3+floor(rnd()*4),occ:0});
   light(at(c+f*6.5,e*(kw+9),5.4),[1,.8,.55],2.4,{i:1.9,reach:10,noGlow:1});light(at(c+f*6.5,e*(kw+18),6),[1,.8,.55],2.4,{i:1.5,reach:10,noGlow:1});
   for(const x of [26,52,78]){const p=at(c+f*8.2,e*(kw+x),.16);lpost(p,add(p,[0,0,6.5]),.08,BLACKIRON,5);glowX(add(p,[0,0,6.6]),.2,[1.4,1,.6]);light(add(p,[0,0,6.4]),[1,.74,.42],1.7,{i:1.3,reach:8})}
   if(rnd()<.8)parked(pick(['saloon','offroad','saloon']),c+f*6.2,e*(kw+20+rnd()*26),PI/2*f,pick(PAINTJOBS))
  }
  // what closes the side street
  const A=at(c-24,e*(kw+96)),B=at(c+24,e*(kw+96)),F=frameOf(e>0?B:A,e>0?A:B,A[2]);F.s=()=>c;
  wall(F,0,F.len,0,5,0,[.5,.46,.4],3,8);for(let a=4;a<44;a+=5)pane(F,a,a+3,.8,4.2,.05,rnd()<.6?5:0);shaft(F,4,F.len-4,-18,0,5,34+rnd()*30,2.3,3.5,1,{beacon:rnd()<.5?6:0});
 }
}
const PAINTJOBS=[[.02,.02,.025],[.35,.35,.36],[.04,.07,.2],[.3,.05,.07],[.5,.49,.45],[.09,.1,.1],[.05,.13,.1],[.18,.17,.16]];
// ---------- building styles ----------
const LIME=[.66,.6,.5],STYLES=[
 {lay:3,tint:[.62,.58,.52],trim:[.5,.46,.4],fl:6,fh:3.6,type:1,lit:.22,piers:1,band:2,cor:1.3},
 {lay:0,tint:[.5,.46,.44],trim:[.42,.38,.33],fl:5,fh:3.4,type:2,lit:.3,cor:1},
 {lay:1,tint:[.52,.46,.42],trim:[.46,.43,.38],fl:6,fh:3.4,type:2,lit:.28,band:3,cor:1.1},
 {lay:4,tint:[.42,.42,.44],trim:[.3,.31,.33],fl:8,fh:3.5,type:1,lit:.3,ww:.72,wh:.6,head:0,cor:0},
 {lay:3,tint:[.5,.5,.52],trim:[.42,.42,.43],fl:7,fh:3.6,type:1,lit:.25,piers:1,cor:1.2,wh:.64},
 {lay:2,tint:[.5,.46,.43],trim:[.36,.33,.3],fl:5,fh:3.3,type:2,lit:.58,cor:.9}];
const OLD=[
 {lay:0,tint:[.5,.42,.38],trim:[.4,.36,.3],fl:3,fh:3.2,type:2,lit:.58,cor:1.1,bay:2.4,ww:.46},
 {lay:1,tint:[.5,.42,.36],trim:[.12,.2,.17],fl:3,fh:3.3,type:2,lit:.58,cor:1.2,bay:2.5,ww:.48},
 {lay:6,tint:[.42,.37,.31],trim:[.3,.1,.07],fl:3,fh:3.1,type:2,lit:.58,cor:1,bay:2.6,ww:.5},
 {lay:2,tint:[.52,.44,.4],trim:[.34,.32,.28],fl:4,fh:3.1,type:2,lit:.58,cor:1.1,bay:2.4,ww:.46},
 {lay:4,tint:[.34,.4,.38],trim:[.46,.42,.32],fl:3,fh:3.2,type:2,lit:.58,cor:1,bay:2.7,ww:.5},
 {lay:0,tint:[.36,.3,.3],trim:[.44,.4,.34],fl:4,fh:3.2,type:2,lit:.58,cor:1.2,bay:2.3,ww:.46}];
// an ordinary city lot: shops below, storeys above, sometimes a tower over them
function block(e,s0,s1,st,shops,o={}){
 const F=lot(e,s0,s1),gh=o.gh??4.7,L=F.len,S_={...st,...o};
 if(shops&&shops.length){const n=shops.length;shops.forEach((c,i)=>{const a=L*i/n,b=L*(i+1)/n;fbox(F,a,a+.35,-.1,.18,F.lo-.3,gh,S_.trim);fbox(F,b-.35,b,-.1,.18,F.lo-.3,gh,S_.trim);if(typeof c==='function')c(F,a+.35,b-.35,gh);else shop(F,a+.35,b-.35,gh,c)})}
 else{wall(F,0,L,F.lo-.3,gh,0,S_.tint,S_.lay);for(let i=0,n=round(L/3.4);i<n;i++){const a=(i+.5)*L/n;pane(F,a-1,a+1,1,3.4,.02,rnd()<.2?1:0);fbox(F,a-1.15,a+1.15,0,.14,.86,1,S_.trim)}}
 fbox(F,0,L,0,.2,gh-.02,gh+.22,S_.trim);
 const z=upper(F,gh+.2,S_);
 if(o.tower)shaft(F,o.tower.in??2,L-(o.tower.in??2),-14,-(o.tower.back??2.5),z-1,z+o.tower.h,o.tower.w??2.1,3.5,o.tower.type??1,o.tower);
 else if(o.tank)roofTank(F,L*.6,-7,z-.8);
 return F}
function cityBlocks(){
 roomN=0;usedSign={};
 oneCity()   // (w3-city) downtown(), underFreeway(), warehouses(), backdrop() belonged to the drive's own city and are no longer built
}
// ---------- 1. downtown ----------
const B_=(e,list)=>list.forEach(([a,b,st,shops,o])=>block(e,a,b,typeof st==='number'?STYLES[st]:st,shops,o));
// In the Friday run the drive does not start at the club. Aria led him off the Long Pier back through its freight shed, and the shed comes out at
// the foot of Marlowe Street (writing/friday-part-two/README.md, "Aries, the drive"). So behind the two cars, where the standalone road has the
// front of Altair, there is the mouth of that shed: a dark gable across the street with its name over the opening, and a long dim shed behind it.
// The drive starts inside it, where Aries stopped the two cars (world.js PIER), with no crane shot, and comes out here on to the street.
// Polish round, 23 Dec (docs/polish/WORLD-ATLAS.md row 11): the Long Pier is 4 km west along the waterfront, so a shed from it cannot open on Marlowe
// Street. In the Friday run too the drive now starts at Altair's block, as on its own: Aria has led him back along the waterfront to the club (Marlowe
// Street runs two blocks on to the waterfront), and from there to Siberia. pierShed() is kept, no longer built.
// continuity-joins (23 Dec, evening): since w3-city's re-route the drive's own road starts on the shed's quay at the Long Pier (world.js KU), so in the
// Friday run (#m=) it starts inside the shed again, where Aries stopped the two cars (world.js PIER = ../aries/world.js SHED less 4976), with no crane
// shot: Aries' last picture is the drive's first. On its own the drive starts on the quay as before. If the drive's route changes, check this join again.
const STORY=typeof location==='object'&&/[#&]m=/.test(location.hash);
function pierShed(){
 // continuity-joins (23 Dec, night): this road now leaves the Long Pier along Aries' causeway (world.js), so the plaza behind the start, the
 // causeway's railing and standards and the finish's life on it are Aries' own, from ../shared/longpier.js (lpDrive below): Aries' last picture
 // and this page's first are one place, and the way out is the way Aries came in. No shed and no quay (quay() is kept, no longer built).
 const [K,P]=lpDrive();
 K.seed(1892);LONGPIER.plaza(K,P);K.seed(2795);LONGPIER.life(K,P);LONGPIER.deck(K,P);LONGPIER.approach(K,P)
}
// The Long Pier's shared pieces (../shared/longpier.js) drawn with this road's kit. They are laid in Aries' world, moved by however far this road's
// causeway stands from Aries' (about 15 cm west and 18 cm south: this road is pinned at the shore road, world.js KU), measured here. deck() is
// the causeway's own furniture and the finish gantry, approach() the pavers from the finish to the round (this road is not laid there).
// Aries' materials are given as this page's nearest (MAT); the chunk is picked from where each piece stands; Aries' palms get Aries' dice.
function lpDrive(){
 const A0=at(-200,0),R0=LONGPIER.frame(0).at(4512,0),DX=A0[0]-R0[0],DY=A0[1]-R0[1],Y0=at(0,0)[1],MAT={1:1,3:6,5:5,6:6,7:7,8:8,9:22,10:18,12:12,14:8,16:8,19:8,20:22,21:8,43:25},kk=k=>MAT[k]??8,UV=[0,0,1,1];
 const P=LONGPIER.frame(DX,{dy:DY,floor:false,finish:4491,   // Aries' finish line and banner (../aries/world.js ROUTE.length)
  finishSign:(s,x,z,w,h)=>{const A=[P.at(s,x-w/2,z+h),P.at(s,x+w/2,z+h),P.at(s,x+w/2,z),P.at(s,x-w/2,z)],B=A.map(p=>add(p,[0,-.05,0]));K.q(...A,[2.1,2.1,2.1],6,SG.lpFinish);K.q(B[1],B[0],B[3],B[2],[.1,.1,.1])},sg:n=>SG['lp'+n[0].toUpperCase()+n.slice(1)],
  car:(s,p,h,kind,paint)=>{if(PASS===1)props.push({kind,s:p[1]-Y0,m:mm(tr(p),rz(-h)),paint})}});
 let seed=1310;const here=p=>setS(p[1]-Y0);
 const K={
  get pass(){return PASS},seed(v){seed=v},
  rnd:()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296,
  setS(){},shade:(p,n)=>shade(p,n),shadow(){},
  q(A,B,C,D,alb,k=8,uv=UV,n){if(!PASS)return;here(A);n=n||unit(cross(sub(D,A),sub(B,A)));ql(A,B,C,D,alb,kk(k),k===43?[uv[0]*20,uv[1],uv[2]*20,uv[3]]:uv,n)},
  qs(A,B,C,D,alb,k,uv=UV,nu=1,nv=1,n){if(!PASS)return;n=n||unit(cross(sub(D,A),sub(B,A)));
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=lerp(A,D,j/nv),b=lerp(B,C,j/nv),c=lerp(A,D,(j+1)/nv),d=lerp(B,C,(j+1)/nv),f=(u,v)=>[mix(uv[0],uv[2],u),mix(uv[1],uv[3],v)];
    const [x0,y0]=f(i/nu,j/nv),[x1,y1]=f((i+1)/nu,(j+1)/nv);K.q(lerp(a,b,i/nu),lerp(a,b,(i+1)/nu),lerp(c,d,(i+1)/nu),lerp(c,d,i/nu),alb,k,[x0,y0,x1,y1],n)}},
  em(A,B,C,D,c,k=7,uv=UV){if(!PASS)return;here(A);const m=k===7?0:kk(k);q(A,B,C,D,c,m,m?uv:UV)},
  post(A,B,r,c,n=6,r2=r,k=8,glow=false){if(!PASS)return;here(A);glow?post(A,B,r,c,n,r2,7):lpost(A,B,r,c,n,r2,kk(k))},
  light(p,c,r=8,o={}){here(p);if(!o.halo)light(p,c,0,{reach:r,noGlow:1});if(PASS&&o.size!==0)K.halo(p,o.hc||c,o.size||1.5)},
  halo(p,c,r=1.5){if(!PASS)return;here(p);glowX(p,min(.5,r*.16),mul(c,1.2))},
  ground(A,B,C,D,k,uvs,alb=[1,1,1]){if(!PASS)return;here(A);const Q=[A,B,C,D],m=kk(k),arr=m===1||m===18?cur.g:cur.o;for(const i of [0,1,2,0,2,3])vtx(arr,Q[i],uvs[i][0]*.66,uvs[i][1]*.66,tint(alb,shade(Q[i],up)),m)},
  leaf(A,B,C,D,k,uv,cs){if(!PASS)return;here(A);q(A,B,C,D,null,6,uv,cs)},
  box:(...a)=>LONGPIER.box(K,...a),
  deck(A,B,C,D,uvs){K.q(A,B,C,D,[.2,.2,.21],8,UV,up)}};
 return [K,P]}
// projecting sign, read from the road in both directions
function bladeSign(s,e,r_,w,h,z,glowc,bulbs){
 const x=lineX(s,e)-e*(w/2+.35);setS(s);
 rbox(s-.17,s+.17,x-w/2-.06,x+w/2+.06,z-.06,z+h+.06,[.05,.04,.05]);for(const y of [z+.4,z+h-.4])lpost(at(s,x+e*w/2,y),at(s,lineX(s,e),y),.04,BLACKIRON,4);
 board(s-.19,x,z,w,h,r_,{k:22});board(s+.19,x,z,-w,h,r_,{k:22});
 if(bulbs&&PASS)for(const f of [-1,1])for(const g of [-1,1])q(at(s+f*.2,x+g*(w/2+.14)-.09,z+h),at(s+f*.2,x+g*(w/2+.14)+.09,z+h),at(s+f*.2,x+g*(w/2+.14)+.09,z),at(s+f*.2,x+g*(w/2+.14)-.09,z),[1.3,.9,.35],28,[0,0,1,round(h*2.4)]);
 for(const f of [-1.4,1.4])light(at(s+f,x-e*.3,z+min(h*.35,2)),glowc,1.6,{i:1.25,reach:5.5,noGlow:1})
}
function streetcar(){ // car 13 of the harbour line, waiting at its platform on the cross street
 const c=TRAM_C,x1=-8.6,x0=-24.4,sy=c+2.1,cream=[.4,.36,.27],green_=[.05,.2,.13];setS(c);
 // rails right across the junction
 if(PASS)for(const t of [-4,0])for(const d of [-.72,.72])for(let x=-80;x<80;x+=4){const y=c+t+2.1+d;q(at(y-.045,x,.014),at(y-.045,x+4,.014),at(y+.045,x+4,.014),at(y+.045,x,.014),[.34,.36,.4],5)}
 const A=at(sy-1.25,x0),B=at(sy-1.25,x1),F=frameOf(A,B,A[2]);F.s=()=>c; // the side toward approaching traffic
 for(let x=-76;x<76;x+=8)lpost(at(sy,x,5.7),at(sy,x+8,5.7),.014,BLACKIRON,3);LEAF=3;
 const body=(G,fl)=>{fbox(G,.4,G.len-.4,-2.5,0,.42,1.35,green_);fbox(G,.4,G.len-.4,-2.5,0,1.35,1.5,[.6,.45,.18]);fbox(G,.3,G.len-.3,-2.56,.06,2.75,3.1,cream);fbox(G,.8,G.len-.8,-2.3,-.2,3.1,3.4,mul(cream,.8));fbox(G,3,G.len-3,-1.8,-.7,3.4,3.62,[.3,.3,.3]);
  const n=9;for(let i=0;i<n;i++){const a=.8+i*(G.len-1.6)/n,b=.8+(i+1)*(G.len-1.6)/n;fglow(G,a+.07,b-.07,1.5,2.75,.01,[.86,.7,.44],7,[.42,.42,.58,.58]);fbox(G,a-.07,a+.07,-.02,.05,1.5,2.75,cream);
   if(i%3===1)fglow(G,a+.35,a+.85,1.5,2.35,.02,[.08,.06,.06],0)}};
 body(F,0);fglow(F,.9,F.len-.9,1.5,2.7,.03,[.8,.8,.8],6,SG.riders);fbox(F,1.4,3.9,-2.3,-.2,.1,.5,[.04,.04,.045]);fbox(F,F.len-3.9,F.len-1.4,-2.3,-.2,.1,.5,[.04,.04,.045]);fbox(F,4.4,F.len-4.4,-2.2,-.3,.24,.5,[.05,.05,.05]);fline(F,[[1,.06,1.42],[F.len-1,.06,1.42]],.02,[.6,.45,.18]);for(const a of [2.6,F.len-2.6]){fbox(F,a-1.75,a+1.75,.0,.05,.2,.5,[.035,.04,.04]);for(const d of [-.8,.8])fbox(F,a+d-.16,a+d+.16,.05,.09,.2,.46,[.08,.08,.085])}const G=frameOf(at(sy+1.25,x1),at(sy+1.25,x0),A[2]);G.s=()=>c;body(G,1);
 for(const a of [2.6,F.len-2.6])for(const d of [-.8,.8])for(const y of [-.05,-2.45]){lpost(F.P(a+d,y,.34),F.P(a+d,y+.1,.34),.34,[.05,.05,.055],12);lpost(F.P(a+d,y+.1,.34),F.P(a+d,y+.12,.34),.34,[.07,.07,.075],12,0)}
 // nose
 if(PASS){const N=(y,z)=>at(sy+y,x1-.1,z);for(const [a,b,z,w,col,k] of [[-1.25,1.25,.42,1.5,green_,0],[-1.25,1.25,2.75,3.1,cream,0]])ql(N(b,w),N(a,w),N(a,z),N(b,z),col,k,[0,0,1,1],unit(sub(at(c,1),at(c,0))));
  q(N(1.1,2.72),N(-1.1,2.72),N(-1.1,1.55),N(1.1,1.55),[1.1,.95,.68],7,[.42,.42,.58,.58]);q(at(sy-.8,x1-.05,3.34),at(sy+.8,x1-.05,3.34),at(sy+.8,x1-.05,2.86),at(sy-.8,x1-.05,2.86),[1,1,1],22,SG.route);q(N(.2,1.2),N(-.2,1.2),N(-.2,.8),N(.2,.8),[1.6,1.5,1.2],17)}
 lpost(F.P(F.len*.45,-1.25,3.6),F.P(F.len*.2,-1.25,5.7),.03,BLACKIRON,4);
 light(at(sy-.2,x1+.6,1.1),[1,.92,.7],2.2,{i:1.6,reach:7});for(const x of [-12,-18,-23])light(at(sy-2,x,1.9),[1,.84,.55],2,{i:1.3,reach:5,noGlow:1});LEAF=0;
 // platform and shelter on the far side
 rbox(c+4.6,c+6.6,-25,-9,.02,.34,[.4,.4,.41],44);for(const x of [-12,-16,-20,-24])lpost(at(c+6.3,x,.3),at(c+6.3,x,3),.05,BLACKIRON,5);rbox(c+4.9,c+6.7,-24.6,-11.4,3,3.1,[.1,.14,.13],5);
 light(at(c+5.6,-15,2.8),[.85,.95,1],1.8,{i:1.2,reach:5});light(at(c+5.6,-21,2.8),[.85,.95,1],1.8,{i:1.2,reach:5});man('wait',c+5.5,-13.4,PI,[.14,.1,.07]);man('idle',c+5.8,-18,PI+.4,[.05,.07,.12])
}
const SH=(sign,kind,o={})=>({sign,kind,...o});
// ---------- 2. the old quarter ----------
function tiledRoof(s,x0,x1,z,d,h,lift,tile=[.08,.2,.15]){ // swept eaves: ridge along x, upturned ends
 if(!PASS)return;const N=14,w=x1-x0,up_=t=>lift*pow(abs(2*t-1),3),X=t=>x0+w*t,gold_=[.75,.5,.16];
 for(let i=0;i<N;i++){const f=i/N,g=(i+1)/N;for(const e of [-1,1]){
   const A=at(s,X(mix(.5,f,.86)),z+h+up_(f)*.5),B=at(s,X(mix(.5,g,.86)),z+h+up_(g)*.5),M=(t,k)=>at(s+e*d*k,X(mix(.5,t,.86+.14*k)),z+h*(1-k)*(1-k*.35)+up_(t)*(.5+.5*k));
   for(let k=0;k<3;k++){const u=k/3,v=(k+1)/3;ql(M(f,u),M(g,u),M(g,v),M(f,v),mul(tile,1+.25*(i%2)),5,[0,0,.5,.5],unit(add(mul(unit(sub(at(s+e,0),at(s,0))),.7),up)))}
   ql(M(f,1),M(g,1),add(M(g,1),[0,0,-.16]),add(M(f,1),[0,0,-.16]),gold_,5,[0,0,1,1],unit(sub(at(s+e,0),at(s,0))));
   q(add(M(f,1),[0,0,-.16]),add(M(g,1),[0,0,-.16]),at(s,X(g),z-.05),at(s,X(f),z-.05),[.06,.02,.015],5)}
  lpost(at(s,X(mix(.5,f,.86)),z+h+up_(f)*.5+.06),at(s,X(mix(.5,g,.86)),z+h+up_(g)*.5+.06),.12,gold_,5)}
}
function lanternBall(p,r_=.3,c=[1,.2,.08]){if(PASS){const P=(t,a)=>add(p,[r_*sin(t)*cos(a),r_*sin(t)*sin(a),r_*.82*cos(t)]);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const t=i*PI/4,u=(i+1)*PI/4,a=j*PI/4,b=(j+1)*PI/4,k=.75+.5*sin((t+u)/2);q(P(t,a),P(t,b),P(u,b),P(u,a),mul([1.35,.4,.16],k),7,[.35,.35,.65,.65])}
  post(add(p,[0,0,r_*.75]),add(p,[0,0,r_]),.1,[.6,.4,.1],6);post(add(p,[0,0,-r_*1.5]),add(p,[0,0,-r_*.8]),.02,[.8,.5,.1],4,.05)}}
function lanternGate(s){
 setS(s);const kw=kerb(s)+.8,red_=[.55,.05,.035],gold_=[.8,.55,.18];
 for(const e of [-1,1]){for(const d of [-.9,.9]){lpost(at(s+d,e*kw,.1),at(s+d,e*kw,.9),.5,[.5,.48,.44],10,.42,0);lpost(at(s+d,e*kw,.9),at(s+d,e*kw,7.6),.27,red_,12);for(const z of [1.1,6.9])lpost(at(s+d,e*kw,z),at(s+d,e*kw,z+.22),.31,gold_,12)}
  for(const z of [5.6,7.2])rbox(s-1.1,s+1.1,e*kw-.13,e*kw+.13,z,z+.34,red_);tiledRoof(s,e*kw-1.9,e*kw+1.5,7.4,1.5,1,.4)}
 for(const [z,h] of [[5.7,.45],[7.3,.5]]){rbox(s-.22,s+.22,-kw,kw,z,z+h,red_);rbox(s-.25,s+.25,-kw,kw,z-.06,z+.02,gold_);rbox(s-.25,s+.25,-kw,kw,z+h-.02,z+h+.06,gold_)}
 for(let x=-kw+.6;x<kw;x+=.9)rbox(s-.16,s+.16,x-.12,x+.12,6.15,7.3,mul(gold_,.8));
 board(s-.3,0,6.05,5.6,1.12,SG.lantern,{k:22,c:[.95,.95,.95]});board(s+.3,0,6.05,-5.6,1.12,SG.lantern,{k:22,c:[.8,.8,.8]});
 rbox(s-.18,s+.18,-3.2,3.2,7.8,9.1,red_);for(let x=-2.8;x<3;x+=.8)rbox(s-.24,s+.24,x-.1,x+.1,7.9,9,gold_);tiledRoof(s,-4.6,4.6,9,2,1.5,.75);tiledRoof(s,-kw+1.2,kw-1.2,7.7,1.5,.9,.3);
 for(const x of [-3.6,-2.2,2.2,3.6]){lanternBall(at(s-.5,x,5.15),.32);light(at(s-.8,x,5),[1,.34,.14],1.7,{i:1.2,reach:6})}
 light(at(s-2.2,0,6),[1,.75,.4],2,{i:1.8,reach:7,noGlow:1});for(const e of [-1,1]){light(at(s-1.6,e*(kw-.6),.8),[1,.7,.36],1.8,{i:1.6,reach:6,noGlow:1});light(at(s+2,e*3,7),[1,.55,.25],2,{i:1.2,reach:7,noGlow:1})}
}
function lanternString(s,i){setS(s);const w=kerb(s)+walk(s)-.1,zl=6.2+.5*sin(i*2.3),f=t=>at(s+1.6*sin(i)*(t-.5),mix(-w,w,t),zl+.6*abs(t-.5)*2-1.1*4*t*(1-t)*.8);
 if(PASS)for(let k=0;k<10;k++)post(f(k/10),f((k+1)/10),.014,[.04,.03,.03],3);
 for(let k=0;k<5;k++){const p=add(f((k+.8)/5.6+.02),[0,0,-.36]);lanternBall(p,.27+.04*sin(k*3+i));if(k%2===0)light(p,[1,.36,.15],1.35,{i:.85,reach:5.5})}}
// (w3-city) the old quarter's houses, the cinema and the diner stand 430 m on from where they stood, on Ramp Street past Vallejo
function luxCinema(){const F=lot(1,1708,1736),L=F.len,c=L/2,cr=[.5,.42,.52];for(const [a,b] of [[0,c-8],[c+8,L]])wall(F,a,b,F.lo-.5,4.2,0,cr,4);wall(F,0,L,4.2,13,0,cr,4);fflat(F,c-8,c+8,-1.8,0,4.2,-1,[.4,.2,.32],5);fflat(F,c-8,c+8,-1.8,0,.02,1,[.34,.3,.34],18);
 for(let i=-3;i<=3;i++){const h=13+2.6*(1-abs(i)/3.5);fbox(F,c+i*1.5-.6,c+i*1.5+.6,0,.3+.16*(3-abs(i)),5.6,h,[.6,.5,.58],44);fglow(F,c+i*1.5-.05,c+i*1.5+.05,6,h-.4,.34+.16*(3-abs(i)),i%2?[.4,1.2,1.5]:[1.6,.25,.75])}
 fbox(F,c-8,c+8,-1.8,-1.7,F.lo-.2,4.2,[.1,.06,.12],5);for(let i=0;i<5;i++)pane(F,c-7.4+i*3,c-4.6+i*3,.1,3.4,-1.66,5,.3);for(const s_ of [-1,1]){fside(F,c+s_*8,-1.8,0,F.lo-.2,4.2,-s_,[.3,.14,.24],5);fglow(F,c+s_*10.3-1.2,c+s_*10.3+1.2,1,2.8,.08,[.85,.85,.85],22,SG.posters)}
 fbox(F,c-7,c+7,0,3,4.2,5.9,[.14,.1,.16],5);fglow(F,c-5,c+5,4.3,5.75,3.04,[1,1,1],22,SG.luxm);if(PASS)for(const s_ of [-1,1]){const [p_,q_]=s_>0?[2.8,.2]:[.2,2.8],A=c+s_*7.02;q(F.P(A,p_,5.72),F.P(A,q_,5.72),F.P(A,q_,4.34),F.P(A,p_,4.34),[1,1,1],22,SG.luxs)}if(PASS)for(const y of [4.16,5.8])q(F.P(c-7,3.05,y+.18),F.P(c+7,3.05,y+.18),F.P(c+7,3.05,y),F.P(c-7,3.05,y),[1.3,.4,.8],28,[0,0,42,1]);
 if(PASS)q(F.P(c-7,0,4.18),F.P(c+7,0,4.18),F.P(c+7,3,4.18),F.P(c-7,3,4.18),[1.1,.6,.8],28,[0,0,26,6]);for(const a of [-4.5,0,4.5])light(F.P(c+a,2.2,3.7),[1,.5,.72],2.4,{i:1.9,reach:7,noGlow:1});light(F.P(c,4,8),[1,.25,.6],3,{i:1.5,reach:9,noGlow:1});
 fglow(F,c-1.3,c+1.3,15.4,15.5,.5,[.3,.3,.3],0);fbox(F,c-1.15,c+1.15,-.2,1.1,10.2,17.4,[.05,.04,.08]);fglow(F,c-1,c+1,10.4,17.2,1.14,[1.05,1.05,1.05],22,SG.lux);light(F.P(c,2.4,14),[1,.22,.55],3.4,{i:1.6,reach:9});cornice(F,0,L,13.4,cr,1);
 for(const [a,dir] of [[0,-1],[L,1]])if(PASS)wallS(F,a,-15,0,F.lo-.5,13.4,dir,mul(cr,.6),4);if(PASS)occ.push({s:[1708,1736],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-15,0),F.P(0,-15,0)],top:F.zf+13});
 // the double bill is letting out
 const X=(s,d)=>lineX(s,1)-d;for(const [k,s,d,y,w] of [['talk',1715.2,1.15,.5,'w2'],['tell',1716.1,1.0,PI+.2,'m7'],['wait',1716,1.8,-1.2,'m3'],['talk',1720.6,.9,-.4,'m5'],['tell',1721.7,1.1,PI-.3,'w3'],['idle',1725.2,1.5,-1.9,'m1'],['talk',1728,.9,.2,'w4'],['tell',1728.9,1.2,PI+.3,'m2'],['lean',1733.4,.35,-PI/2,'m6']])man(k,s,X(s,d),y,w)}
function diner(){ // a chrome railcar diner on the outside of the last bend
 const F=lot(-1,1894,1920,1.2),L=F.len,ch=[.5,.53,.57];fbox(F,0,L,-6.5,0,F.lo-.4,1.15,[.45,.07,.08],5);for(const z of [.35,.62,.9])fbox(F,-.02,L+.02,-.1,.05,z,z+.09,ch,5);
 const n=9;for(let i=0;i<n;i++){const a=.3+i*(L-.6)/n,b=.3+(i+1)*(L-.6)/n;if(i===4){pane(F,a+.1,b-.1,.1,2.6,-.02,4,.5);fbox(F,a-.06,b+.06,0,1,2.75,2.9,ch,5)}else pane(F,a+.07,b-.07,1.2,2.75,-.02,4,i*.11);fbox(F,a-.07,a+.07,-.05,.06,1.1,2.85,ch,5)}
 fbox(F,-.1,L+.1,-6.6,.14,2.85,3.15,ch,5);for(const z of [3.2,3.32])fglow(F,-.1,L+.1,z,z+.05,.17,z>3.3?[.35,1.3,1.5]:[1.6,.25,.5]);fbox(F,.2,L-.2,-6.2,-.2,3.15,3.55,mul(ch,.8),5);
 for(let a=L/2-4.4;a<=L/2+4.5;a+=2.2)fline(F,[[a,-1.2,3.5],[a,-1.2,5.9]],.045,BLACKIRON,4);fglow(F,L/2-4.7,L/2+4.7,3.75,6.25,-1.1,[1.1,1.1,1.1],22,SG.diner);light(F.P(L/2,1,5),[1,.35,.5],3.2,{i:1.6,reach:9});
 for(let i=0;i<5;i++)light(F.P(L*(i+.5)/5,1.6,2),[1,.82,.58],1.8,{i:1.5,reach:5.5,noGlow:1});for(const [a,dir] of [[0,-1],[L,1]]){fside(F,a,-6.5,0,F.lo-.4,3.2,dir,[.4,.4,.43],5);}
 if(PASS)occ.push({s:[1894,1920],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-6,0),F.P(0,-6,0)],top:F.zf+3.5});man('wait',F.s(L*.62),lineX(1907,-1)+.2,.8,PAINTJOBS[3]);
 const B=lot(-1,1892,1922,9);wall(B,0,B.len,-1,13,0,[.42,.36,.34],1);fglow(B,3,B.len-3,5.6,12.4,.04,[.3,.28,.3],6,SG.mural);light(B.P(B.len*.3,2.4,12),[1,.85,.6],3,{i:1.6,reach:8,noGlow:1});light(B.P(B.len*.7,2.4,12),[1,.85,.6],3,{i:1.6,reach:8,noGlow:1})
}
function oldQuarter(){
 lanternGate(1394);
 const names=['herbs','grocer','records','tattoo','laundry','bail','flowers','vesper','books'],kinds=['shop','shop','bar','rest','shop','diner','rest','dark','shop'],awn=[[.28,.05,.04],null,[.05,.2,.12],null,[.3,.2,.04],[.05,.1,.22]];
 const run=(e,a,b,skip=[])=>{let s=a,i=e>0?0:4;while(s<b-4){let w=8+floor(rnd()*4)*1.6;if(s+w>b-5)w=b-s;const hit=skip.find(([p,r_])=>s<r_&&s+w>p);if(hit){if(hit[0]-s>3){one(e,s,hit[0],i++)}s=hit[1];continue}one(e,s,s+w,i++);s+=w}};
 const one=(e,a,b,i)=>{const st=OLD[(i*5+(e>0?1:3))%6],red_=a<1680,F=block(e,a,b,st,[{...SH('*',i%11===7?'dark':'shop'),big:.74+.06*(i%3),at:[.5,.5,.42,.58][i%4],bar:[2.4,1.7,3.2][i%3],door:[.5,.14,.86,.5,.3][i%5],awn:awn[(i+(e>0?0:2))%6],i:1.15}],{gh:3.9,fl:e>0&&b>1912?0:st.fl-(i%3===1)});
  if(i%3===0&&!(e>0&&b>1912))escape(F,F.len*.22,F.len*.78,4.2+.9,st.fh,st.fl-(i%3===1));
  if(red_&&i%2===0&&PASS!==undefined)tiledEave(F,F.top,[.08,.22,.16]);
  if(i%4===1&&b<1900)roofTank(F,F.len*.5,-6,F.top-.8)};
 run(1,1370,1708);luxCinema();run(1,1736,1975);run(-1,1370,1894);diner();run(-1,1920,1975);
 bladeSign(1415,1,SG.noodle,1.7,1.7,4.4,[1,.3,.14]);bladeSign(1442,-1,SG.tea,1,3.4,4.3,[.7,.6,.25]);bladeSign(1496,1,SG.cat,1.5,1.5,4.6,[.3,1,.6]);bladeSign(1528,-1,SG.noodle,1.8,1.8,4.5,[1,.3,.14]);bladeSign(1576,1,SG.tea,1,3.4,4.2,[.7,.6,.25]);bladeSign(1634,-1,SG.hotelv,1.2,6,4.4,[1,.16,.28]);bladeSign(1656,1,SG.noodle,1.7,1.7,4.4,[1,.3,.14]);bladeSign(1792,-1,SG.cat,1.6,1.6,4.8,[.3,1,.6]);bladeSign(1832,1,SG.hotelv,1.2,6,4.6,[1,.16,.28]);bladeSign(1861,-1,SG.park,1,2.8,4.4,[.35,.65,1]);
 for(let s=1410,i=0;s<1676;s+=11,i++)lanternString(s,i);
 for(const [s,e] of [[1432,1],[1488,-1],[1550,1],[1616,-1],[1670,1],[1770,-1],[1820,1],[1882,1],[1950,-1]]){hydrant(s,e*(kerb(s)+.4));bin(s+4,e*(kerb(s)+.5))}
 for(const [s,x] of [1434,1492,1608,1666,1782,1840].map(s=>[s,1.35]))steamAt(s,x);
 for(const [k,s,e,d,y,c] of [['talk',1404,1,1,.3,3],['tell',1405.1,1,1,PI,2],['wait',1430,-1,.8,-1.5,4],['idle',1478,1,.8,-1.5,0],['idle',1504,-1,.8,1.4,6],['talk',1534,-1,.9,0,5],['tell',1535.1,-1,.9,PI,3],['wait',1570,1,.8,1.6,2],['sit',1610,1,.5,-1.4,1],['wait',1644,-1,.8,1.5,0],['idle',1760,-1,.8,-1.5,3],['wait',1830,1,.8,-1.3,5],['idle',1866,-1,.8,1.6,0]])man(k,s,lineX(s,e)-e*d,y,PAINTJOBS[c]);
 for(const [s,e] of [[1454,1],[1457,1],[1562,-1],[1802,1]]){parked('1426',s,e*(kerb(s)+.45),PI/2*e+.4,pick([[.05,.2,.3],[.5,.1,.05],[.3,.3,.3]]),{z:.16,lean:.16})}
 // the lane looks out over the canal where the hill breaks
}
function tiledEave(F,z,c){if(!PASS)return;const n=max(3,round(F.len/1));for(let i=0;i<n;i++){const a=F.len*i/n,b=F.len*(i+1)/n,l=t=>.35*pow(abs(2*t/F.len-1),3);ql(F.P(a,-.1,z+.9+l(a)),F.P(b,-.1,z+.9+l(b)),F.P(b,1,z+.1+l(b)),F.P(a,1,z+.1+l(a)),mul(c,1+.3*(i%2)),5,[0,0,.5,.5],unit(add(F.n,[0,0,1])));fq(F,a,b,z-.02+l((a+b)/2),z+.12+l((a+b)/2),1.01,[.75,.5,.16],5);ql(F.P(a,0,z),F.P(b,0,z),F.P(b,1,z+.08),F.P(a,1,z+.08),[.2,.04,.03],5,[0,0,1,1],[0,0,-1])}}
// ---------- 3. freeway and drawbridge ----------
function fence(e,s0,s1,back,h=2.6){const X=s=>e*(kerb(s)+walk(s)+back);for(let s=s0;s<s1;s+=4){setS(s);const b=min(s1,s+4);if(PASS){const c=shade(at(s,X(s),1.6),null);q(at(s,X(s),h),at(b,X(b),h),at(b,X(b),.05),at(s,X(s),.05),tint([.4,.42,.44],c),24,[0,0,(b-s)/1.6,h/1.6])}
 lpost(at(s,X(s),0),at(s,X(s),h+.1),.04,[.3,.32,.33],5);lpost(at(s,X(s),h),at(b,X(b),h),.028,[.3,.32,.33],4);lpost(at(s,X(s),h+.1),at(s,X(s)-e*.35,h+.5),.025,[.3,.32,.33],3);for(const [d,z] of [[.12,.22],[.24,.35],[.35,.5]])lpost(at(s,X(s)-e*d,h+z),at(b,X(b)-e*d,h+z),.01,[.2,.2,.21],3)}}
const clearOfRoad=(p,w)=>{for(let s=1400;s<2300;s+=5){const c=at(s);if(hypot(c[0]-p[0],c[1]-p[1])<w)return false}return true};
let tailP,tailH;
const hsh_=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)};
const waterZ=()=>height(DBM)-7.4;
function drawbridge(){
 const ox=[.2,.25,.24],red_=[.28,.1,.07],mid=DBM,half_=25,kx=s=>kerb(s)+1.95,top=s=>2.4+8.8*pow(clamp(abs(s-mid)/half_),1.35);
 const beam=(A,B,r_,c=ox)=>lpost(A,B,r_,c,4);
 for(const e of [-1,1]){
  for(let s=SPAN[0];s<SPAN[2];s+=5){const b=min(SPAN[2],s+5),inMid=abs(s+2.5-mid)<2.6;LEAF=s+2.5<mid?1:2;setS(s);const x=e*kx(s),x2=e*kx(b);
   beam(at(s,x,.1),at(s,x,top(s)),.13);if(!inMid){beam(at(s,x,top(s)),at(b,x2,top(b)),.2,[.24,.3,.28]);beam(at(s,x,0),at(b,x2,0),.2);const down=s<mid;beam(at(s,x,down?top(s):0),at(b,x2,down?0:top(b)),.1)}
   if((s-SPAN[0])%10===0){const p=at(s,x,top(s)+.18);glowX(p,.11,[1.5,1.2,.8]);light(p,[1,.82,.55],1,{i:.5,reach:4})}
   if(top(s)>6.4){const z=top(s)-.1;if(e>0){beam(at(s,-x,z),at(s,x,z),.12);beam(at(s,-x,z),at(b,x2,min(z,top(b))),.06)}}}
  for(const s of [mid-21,mid-11,mid+11,mid+21]){LEAF=s<mid?1:2;setS(s);const x=kerb(s)+.25,h=6.4;beam(at(s,e*(kx(s)),min(top(s),6.6)),at(s,e*(x-.9),h+.12),.05);if(top(s)<6.4)beam(at(s,e*kx(s),.1),at(s,e*kx(s),6.6),.1)}
  LEAF=0;
  // towers with the counterweight slung between them
  for(const s of [SPAN[0]-1,SPAN[2]+1]){setS(s);const x=e*(kx(s)+.5);for(const d of [-2.4,2.4]){beam(at(s+d,x,-5),at(s+d,x,15),.32,[.24,.3,.28]);}for(let z=0;z<15;z+=3){beam(at(s-2.4,x,z),at(s+2.4,x,z+3),.08);beam(at(s+2.4,x,z),at(s-2.4,x,z+3),.08);beam(at(s-2.4,x,z+3),at(s+2.4,x,z+3),.12)}
   rbox(s-3.6,s+3.6,x-1.6,x+1.6,-9,-.4,[.4,.4,.41],44,[0,0,2,2]);const p=at(s,x,15.5);glow(p,.35,[1.4,.14,.07]);light(p,[1,.12,.06],2.6,{glowOnly:1});light(at(s+(s<mid?-3:3),e*2.6,9),[1,.75,.45],2.4,{i:1.5,reach:8,noGlow:1})}
 }
 for(const s of [SPAN[0]-1,SPAN[2]+1]){setS(s);const w=kx(s)+.5;for(const d of [-2.4,2.4])for(const z of [8.6,15])beam(at(s+d,-w,z),at(s+d,w,z),.26,[.24,.3,.28]);rbox(s-2.2,s+2.2,-w+.4,w-.4,9.2,12.8,[.46,.46,.47],44,[0,0,4,1.2]);if(PASS)for(let i=0;i<16;i++){const f=s<mid?-2.22:2.22,a=-w+.4+i*(2*w-.8)/16;q(at(s+f,a,9.9),at(s+f,a+.3,9.9),at(s+f,a+.7,9.2),at(s+f,a+.4,9.2),[.55,.38,.05],5)}board(s-2.3,0,10.5,4.4,1.15,SG.bridge,{k:6,c:[1.5,1.5,1.5]});light(at(s-4,0,10),[1,.9,.7],2,{i:1.4,reach:5,noGlow:1})}
 // gates (they swing, see life.js), each with a lamp on its arm; bells and a pair of stop lamps that take turns
 GATES.forEach(([s,e],i)=>{setS(s);const x=e*(kerb(s)+.6),f=s<mid?-1:1,n=12;rbox(s-.3,s+.3,x-.3,x+.3,.1,1.3,[.5,.5,.5]);
  LEAF=4+i;const tip=e>0===(s<mid)?5.1:5.1;lpost(at(s,x,1.1),at(s,x,1.15+tip),.07,[.8,.8,.78],4);lpost(at(s,x,1.1),at(s,x,.2),.16,[.3,.3,.3],4);if(PASS)for(let k=0;k<5;k++)post(at(s-.02,x,1.5+k),at(s-.02,x,2+k),.085,[.6,.05,.04],4);
  for(const z of [2.7,4.2,5.7]){const p=at(s+f*.1,x,z);glowX(p,.08,[1.5,.1,.05])}light(at(s,x,5.9),[1,.1,.05],.9,{glowOnly:1,dyn:()=>lifeOf(r).bell?[1,.1,.05]:[0,0,0]});LEAF=0;
  const P=at(s+f*.8,x,0);lpost(P,at(s+f*.8,x,3.4),.06,[.35,.36,.38],5);lpost(at(s+f*.8,x-.42,3),at(s+f*.8,x+.42,3),.05,[.1,.1,.1],4);
  for(const d of [-1,1]){const y=s+f*.88,p=at(y,x+d*.34,3);lpost(at(s+f*.8,x+d*.34,3),at(y-f*.02,x+d*.34,3),.2,[.04,.04,.045],8);const c=[d>0?0:.5,0,0];q(at(y,x+d*.34+.17*f,3.17),at(y,x+d*.34-.17*f,3.17),at(y,x+d*.34-.17*f,2.83),at(y,x+d*.34+.17*f,2.83),c,30);
   light(at(y+f*.1,x+d*.34,3),[1,.08,.04],1.5,{glowOnly:1,dyn:t=>lifeOf(r).bell&&(t*.95+(d>0?0:.5))%1>.5?[1,.08,.04]:[0,0,0]})}});
 // bridge tender's house
 {const s=mid-35,x=kerb(s)+6.2;setS(s);rbox(s-2.6,s+2.6,x-2.2,x+2.2,-8,3.4,[.4,.4,.41],44,[0,0,1.6,3]);rbox(s-3,s+3,x-2.6,x+2.6,3.4,3.6,[.2,.22,.22]);const A=at(s-2.3,x-1.9,3.6),B=at(s-2.3,x+1.9,3.6),C=at(s+2.3,x+1.9,3.6),D=at(s+2.3,x-1.9,3.6);for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){const F=frameOf(a,b,a[2]);F.s=()=>s;fbox(F,0,F.len,-.1,0,0,.9,[.16,.24,.22]);for(let i=0;i<3;i++)pane(F,F.len*i/3+.07,F.len*(i+1)/3-.07,.9,2.5,-.04,1,.9);fbox(F,-.4,F.len+.4,-.1,.5,2.5,2.75,[.3,.1,.07])}lpost(at(s,x,6.35),at(s,x,7.6),3.1,[.2,.08,.06],4,.1);light(at(s-3.6,x,5),[1,.85,.55],2,{i:1.3,reach:6})}
 // banks, quay walls, water, moorings
 const W=waterZ();for(const [s,f] of [[mid-20.5,1],[mid+20.5,-1]]){setS(s);const z=at(s)[2];for(const e of [-1,1])for(let i=0;i<(e<0?2:10);i++){const w_=e<0?22:25,a=e*i*w_,b=e*(i+1)*w_;if(PASS)ql(at(s,a,-.2),at(s,b,-.2),at(s,b,W-z-1),at(s,a,W-z-1),[.34,.34,.35],44,[0,0,8,2.4],mul(unit(sub(at(s+1,0),at(s,0))),f));if(i%2===0&&i){const p=at(s-f*2,a,5);lpost(at(s-f*2,a,0),p,.08,BLACKIRON,5);glowX(p,.25,[1.5,.9,.4]);light(p,[1,.6,.25],2.2,{i:1.2,reach:8})}}}
 setS(mid);const kept=cur;cur=FAR(mid-500,mid+440);ZR=W;const c=at(mid);if(PASS){const t=unit(sub(at(mid+1),at(mid))),n=[t[1],-t[0],0],P=(a,b)=>[c[0]+t[0]*a+n[0]*b,c[1]+t[1]*a+n[1]*b,W];for(let i=-1;i<5;i++)q(P(20.6,i*50),P(20.6,i*50+50),P(-20.6,i*50+50),P(-20.6,i*50),[.12,.14,.17],12)}cur=kept;
 // the quays along the canal (Gemini's, 40 m of water; the road crosses it 43 m from its north end)
 if(PASS)for(const [a0,a1] of [[mid-27,mid-20.5],[mid+20.5,mid+27]])for(const [b0,b1] of [[-44,-10],[10,60],[60,140],[140,250]]){setS(a0);const P=[at(a0,b0,.02),at(a0,b1,.02),at(a1,b1,.02),at(a1,b0,.02)];q(P[0],P[1],P[2],P[3],null,18,[b0*.4,a0*.4,b1*.4,a1*.4],P.map(p=>mul(shade(p,up),.7)))}
 // two tugs against the east quay and a string of barges
 for(const [s,x,l] of [[mid-12,70,16],[mid+12,140,18],[mid+11,-30,15]]){setS(s);const z=at(s)[2],w=W-z;rbox(s-2.6,s+2.6,x-l/2,x+l/2,w-.3,w+1.7,[.1,.1,.11],25,[0,0,14,1]);rbox(s-2.75,s+2.75,x-l/2-.2,x+l/2+.2,w+1.5,w+1.8,[.4,.07,.05]);rbox(s-1.7,s+1.7,x-l*.1,x+l*.22,w+1.7,w+4.2,[.6,.58,.52]);rbox(s-1.4,s+1.4,x-l*.02,x+l*.16,w+4.2,w+6.2,[.6,.58,.52]);const F=frameOf(at(s-1.41,x-l*.02,w+4.2),at(s-1.41,x+l*.16,w+4.2),0);F.zf=z+w+4.2;F.s=()=>s;pane(F,.2,F.len-.2,.8,1.7,.02,1,.9);lpost(at(s,x+l*.06,w+6.2),at(s,x+l*.06,w+10),.07,[.5,.5,.5],5);const p=at(s,x+l*.06,w+10);glowX(p,.2,[1.5,1.4,1.2]);light(p,[1,.95,.85],2,{i:1.4,reach:8});light(at(s-2,x,w+3.2),[1,.7,.4],1.8,{i:1,reach:6})}
 // Canal Street's own crossing, along the canal from here (Gemini's canal at lap x -310; Keep Up's carriageway is the deck): a low iron
 // truss each side with its top chord, verticals and diagonals, the deck's girder face and stone abutments, and a lamp at each corner
 {const v=CITYMASK.lap(...at(mid).slice(0,2))[1],B=v+272,b0=B-7.4,b1=B+7.4,kept=cur;setS(mid);cur=FAR(mid-460,mid+320);ZR=0;const hi=3.6,BL=[.16,.17,.18];
  for(const b of [b0,b1]){
   for(let a=-21;a<21;a+=3.5){const s=mid+a,s2=mid+min(21,a+3.5),up=a<0;
    lpost(at(s,b,.1),at(s,b,hi),.11,ox,4);lpost(at(s,b,hi),at(s2,b,hi),.17,ox,4);lpost(at(s,b,.35),at(s2,b,.35),.19,ox,4);lpost(at(s,b,up?.35:hi),at(s2,b,up?hi:.35),.07,ox,4);
    lpost(at(s,b,1.05),at(s2,b,1.05),.04,BL,4)}
   lpost(at(mid+21,b,.1),at(mid+21,b,hi),.11,ox,4);
   rbox(mid-21,mid+21,b-.3,b+.3,-1.5,.1,[.26,.27,.28],44,[0,0,10,1]);
   for(const f of [-1,1])rbox(mid+f*20.6-1.4,mid+f*20.6+1.4,b-1.2,b+1.2,W-.5,.2,[.42,.4,.37],44,[0,0,1,3])}
  for(let a=-18;a<=18;a+=6)rbox(mid+a-.18,mid+a+.18,b0,b1,-1.7,-1.45,BL);
  for(const [a,b] of [[-23,b0-.8],[23,b0-.8],[-23,b1+.8],[23,b1+.8]]){const p=at(mid+a,b,5.4);lpost(at(mid+a,b,.1),p,.09,BLACKIRON,5);glowX(p,.3,[1.5,1,.5]);light(p,[1,.68,.34],2.4,{i:1.3,reach:10})}
  cur=kept}
}
// ---------- 4. the warehouses ----------
function apron(e,s0,s1,depth,c=.75){if(!PASS)return;for(let s=s0;s<s1;s+=4){setS(s);const b=min(s1,s+4),X=kerb(s)+walk(s);for(let j=0;j<3;j++){const x0=X+depth*j/3,x1=X+depth*(j+1)/3,P=[at(s,e*x0,.15),at(s,e*x1,.15),at(b,e*x1,.15),at(b,e*x0,.15)];q(P[0],P[1],P[2],P[3],null,18,[e*x0*.4,s*.4,e*x1*.4,b*.4],P.map(p=>mul(shade(p,up),c)))}}}
function flood(F,a,z,c=[1,.62,.26],k=1){fbox(F,a-.22,a+.22,.1,.5,z,z+.2,[.12,.12,.12]);if(PASS)q(F.P(a-.18,.14,z-.01),F.P(a+.18,.14,z-.01),F.P(a+.18,.46,z-.01),F.P(a-.18,.46,z-.01),mul([1.5,1,.45],1),7);light(F.P(a,1,z-.3),c,2.1*k,{i:2*k,reach:8})}
// a warehouse: brick or sheet, pilasters, loading doors, high windows, painted name
function shed(e,s0,s1,o){
 const F=lot(e,s0,s1,o.back||0),L=F.len,h=o.h??9,n=o.n??max(2,round(L/6.5)),W=L/n,dz=o.dock?1.15:0,tr=o.trim||[.3,.28,.26];
 if(o.lay>=0)wall(F,0,L,F.lo-.6,h,0,o.tint,o.lay,W/2);else fq(F,0,L,F.lo-.6,h,0,o.tint,25,[0,0,L*3,1]);
 for(let i=0;i<=n;i++)fbox(F,clamp(i*W-.3,0,L-.6),clamp(i*W+.3,.6,L),0,.22,F.lo-.6,h,o.lay>=0?mul(o.tint,.9):tr,o.lay>=0?40+o.lay:0,[0,-h/1.3,.5,0]);
 for(let i=0;i<n;i++){const a=i*W+W/2,k=(o.plan||'rrwrrd')[i%(o.plan||'rrwrrd').length];
  if(k==='r'||k==='o'){const w=1.75,hh=dz+3.5;fbox(F,a-w-.18,a+w+.18,0,.12,hh,hh+.25,tr);fbox(F,a-w-.18,a-w,0,.12,dz,hh,tr);fbox(F,a+w,a+w+.18,0,.12,dz,hh,tr);
   if(k==='r')fq(F,a-w,a+w,dz,hh,.04,o.door||[.3,.31,.32],25,[0,0,1,1]),PASS&&fq(F,a-w,a+w,dz,hh,.05,o.door||[.24,.25,.26],29,[0,0,1,14]);else{pane(F,a-w,a+w,dz,hh,-.02,1,.85);light(F.P(a,2,dz+1.6),[.85,.95,1],2.2,{i:1.8,reach:7,noGlow:1})}
   if(o.dock){fbox(F,a-w,a+w,0,.5,.35,1.1,[.05,.05,.05]);for(const s_ of [-1,1])fbox(F,a+s_*(w-.25)-.14,a+s_*(w-.25)+.14,.5,.66,.4,1.05,[.5,.38,.05])}
   flood(F,a,hh+.5,o.lampc)}
  else if(k==='w'){for(let j=0;j<2;j++)pane(F,a-1.9,a+1.9,2.4+j*2.6,4.6+j*2.6,.03,o.litw?1:0);fbox(F,a-2.1,a+2.1,0,.16,2.15,2.4,tr)}
  else if(k==='d'){doorway(F,a,1.2,2.5,{c:[.1,.14,.15],trim:tr,lit:0});flood(F,a,3.2,[1,.78,.5],.7)}}
 if(o.high)for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*W+W*(j+.5)/3;pane(F,a-.75,a+.75,h-2.2,h-.9,.03,hsh_(i*3+j,s0)<(o.lit??.25)?1:0,hsh_(i,j))}
 if(o.sign){const r_=SG[o.sign],w=min(L*.8,o.sw||15),sh=w*(r_[3]-r_[1])/(r_[2]-r_[0]);fglow(F,L/2-w/2,L/2+w/2,h-sh-(o.high?2.6:.8),h-(o.high?2.6:.8),.05,o.sc||[.34,.32,.3],6,r_)}
 fbox(F,-.1,L+.1,-.2,.3,h,h+.3,tr);const D=-22;for(const [a,dir] of [[0,-1],[L,1]])if(PASS){if(o.lay>=0)wallS(F,a,D,0,F.lo-.6,h,dir,mul(o.tint,.8),o.lay);else fside(F,a,D,0,F.lo-.6,h,dir,mul(o.tint,.8),25,[0,0,60,1])}
 // saw-tooth or pitched roof
 if(PASS){if(o.saw){const m=round(L/6.5);for(let i=0;i<m;i++){const a=L*i/m,b=L*(i+1)/m;ql(F.P(a,-.1,h+.3),F.P(b,-.1,h+2.6),F.P(b,-.1,h+.3),F.P(a,-.1,h+.3),mul(tr,.8),5,[0,0,1,1],F.n);ql(F.P(a,D,h+.3),F.P(b,D,h+2.6),F.P(b,-.1,h+2.6),F.P(a,-.1,h+.3),[.12,.12,.13],25,[0,0,20,1],unit(add(up,mul(F.t,-.4))))}}
  else fflat(F,0,L,D,0,h+.25,1,[.1,.1,.11],5);
  occ.push({s:[s0,s1],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,D,0),F.P(0,D,0)],top:F.zf+h})}
 if(o.dock){fbox(F,0,L,0,.02,0,1.1,[.3,.3,.31],44,[0,0,L/3,.4])}
 for(const a of o.vents||[]){lpost(F.P(a,-4,h+.2),F.P(a,-4,h+1.6),.45,[.35,.36,.38],10);lpost(F.P(a,-4,h+1.6),F.P(a,-4,h+2.1),.7,[.35,.36,.38],10,.2)}
 if(PASS&&o.gable){for(const [a,dir] of [[0,-1],[L,1]]){const r_=SG[o.gable],w=13,sh=w*(r_[3]-r_[1])/(r_[2]-r_[0]),z=h-2.4-sh/2,x_=a+dir*.04,[p,u]=dir>0?[-2.5,-2.5-w]:[-2.5-w,-2.5];q(F.P(x_,p,z+sh/2),F.P(x_,u,z+sh/2),F.P(x_,u,z-sh/2),F.P(x_,p,z-sh/2),o.sc||[.4,.37,.34],6,r_)}}
 for(const [a,dir] of [[0,-1],[L,1]]){light(F.P(a+dir*1.2,-7,h*.62),o.lampc||[1,.62,.26],1.8,{i:1.6,reach:8});if(PASS){const g=F.P(a+dir*.25,-7,h*.62+.15);post(F.P(a,-7,h*.62+.2),g,.06,[.1,.1,.1],4)}}
 F.h=h;return F}
// a container: painted corrugated sides, along the road (dir 0) or end on (dir 1)
const CT=[[.45,.17,.09],[.08,.2,.34],[.08,.27,.2],[.5,.36,.09],[.34,.36,.38],[.3,.08,.1]];
function container(s,x,z,c,dir=0){const l=dir?1.22:6.1,w=dir?6.1:1.22,h=2.6,P=(i,j,k)=>at(s+i*l,x+j*w,z+k*h);if(!PASS)return;const r_=SG['box'+c],n1=unit(sub(at(s,x),at(s+1,x))),n2=unit(sub(at(s,x+1),at(s,x)));
 const F=(A,B,C,D,n,long)=>ql(A,B,C,D,long?[1.15,1.15,1.15]:mul(CT[c],1.1),long?6:25,long?r_:[0,0,7,1],n);
 F(P(-1,-1,1),P(-1,1,1),P(-1,1,0),P(-1,-1,0),n1,dir);F(P(1,1,1),P(1,-1,1),P(1,-1,0),P(1,1,0),mul(n1,-1),dir);
 F(P(1,-1,1),P(-1,-1,1),P(-1,-1,0),P(1,-1,0),mul(n2,-1),!dir);F(P(-1,1,1),P(1,1,1),P(1,1,0),P(-1,1,0),n2,!dir);
 ql(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),mul(CT[c],.7),25,[0,0,20,1],up)}
function stacks(e,s0,s1,back,rows,seed=1){for(let s=s0+6.2,i=0;s<s1-5;s+=12.6,i++)for(let r_=0;r_<rows;r_++){const n=1+floor(hsh_(i*3+seed,r_)*3.6),x=e*(kerb(s)+walk(s)+back+r_*2.75);setS(s);for(let k=0;k<n;k++)container(s+(hsh_(i,k+r_)-.5)*.4,x,.15+k*2.62,floor(hsh_(i*7+k+seed,r_*5)*6)%6)}}
function mast(s,x,h,c=[1,.62,.28]){setS(s);lpost(at(s,x,0),at(s,x,h),.17,[.3,.31,.32],6,.1);rbox(s-.12,s+.12,x-1.4,x+1.4,h,h+.16,[.2,.2,.21]);for(const d of [-1.1,-.4,.4,1.1]){const p=at(s-.2,x+d,h-.05);glowX(p,.2,[1.6,1.1,.55])}light(at(s-.4,x,h-.2),c,3.2,{i:3,reach:15})}
// tractor and trailer nose out from a dock, in the dock's own frame
function rig(F,a,o={}){const t=o.c||[.6,.6,.58];fbox(F,a-1.25,a+1.25,.8,o.l??9.4,1.25,4.0,t,25,[0,0,10,1]);if(o.sign!==undefined&&PASS)for(const s_ of [-1,1])fside(F,a+s_*1.27,.9,(o.l??9.4)-.1,1.3,3.95,s_,[1,1,1],6,SG['box'+o.sign]);const l=o.l??9.4;fbox(F,a-.5,a+.5,.8,l,.85,1.25,[.1,.1,.1]);
 for(const d of [2,3.3,l-1.6])for(const s_ of [-1,1]){lpost(F.P(a+s_*1.22,d,.5),F.P(a+s_*.86,d,.5),.5,[.04,.04,.045],12);lpost(F.P(a+s_*1.22,d,.5),F.P(a+s_*1.2,d,.5),.5,[.05,.05,.055],12,.27);lpost(F.P(a+s_*1.2,d,.5),F.P(a+s_*1.1,d,.5),.27,[.3,.31,.33],10,0)}
 fside(F,a-1.25,.8,l,1.15,1.25,-1,[.6,.1,.05]);if(PASS)for(let d=1.4;d<l;d+=1.6)for(const s_ of [-1,1])fside(F,a+s_*1.28,d,d+.12,1.16,1.24,s_,[2,.8,.2])}
// ---------- 5. Siberia ----------
// Kessler Street (../kessler-street.js KESSLER), the same street Gemini and Going Home start on. u is metres from Siberia's steel door
// along the road (s = 2944 + u); Siberia's side is the left as the road drives it, and the drive parks both cars in the bay across the
// street from it (world.js ROUTE.park). What used to stand on the left, the container yard and the cannery shed, is now on the right.
// The front is KESSLER's: the bike door (rollers[1]) comes before the steel door as the road goes, the shut roller (rollers[0]) after it.
// the ground under the backdrop is left out behind Siberia's two open doors, so the steps and the ramp can be seen going down
const groundHoles=[];
function siberiaDoor(){
 const K=KESSLER,fr_=K.front,D=DOOR,S_=u=>D+u,blueW=[.62,.82,1],BD=K.brick,CONC=[.3,.3,.31],WARM=[.34,.3,.26],DARK=[.05,.05,.055],h=fr_.h;
 const F=lot(-1,S_(fr_.from),S_(fr_.to)),L=F.len,A=u=>L*(u-fr_.from)/(fr_.to-fr_.from),c=A(fr_.door),[[r0,r1],[b0,b1]]=fr_.rollers;
 const O=F.P(c,0,0),half=[O[0],O[1],F.n[0],F.n[1]];   // walkin-cast: the street's lamps stop at the brick front (world.js shade), so inside the door is lit by its own warm lamps, as siberia/ is
 groundHoles.length=0;groundHoles.push([S_(fr_.door-1.3),S_(fr_.door+1.3)],[S_(b0),S_(b1)]);
 // one long brick front without a window: a plinth, eight bays of piers with blind panels, a cornice; openings for the door and the bike door
 wall(F,0,A(b0),F.lo-.6,h,0,BD,0,3);wall(F,A(b1),c-1.2,F.lo-.6,h,0,BD,0,3);wall(F,c+1.2,L,F.lo-.6,h,0,BD,0,3);wall(F,c-1.2,c+1.2,2.95,h,0,BD,0,3);wall(F,A(b0),A(b1),3.8,h,0,BD,0,3);
 fbox(F,0,A(b0),0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,4,.3]);fbox(F,A(b1),c-1.2,0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,6,.3]);fbox(F,c+1.2,L,0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,6,.3]);
 const pier=i=>mix(.5,L-.5,i/8),above=a=>a>c-1.7&&a<c+1.7?4:a>A(r0)-.6&&a<A(r1)+.6||a>A(b0)-.6&&a<A(b1)+.6?4.2:F.lo-.6;
 for(let i=0;i<=8;i++){const a=pier(i);fbox(F,a-.45,a+.45,0,.4,above(a),h-1.1,mul(BD,1.12),40,[0,-9,.6,0]);
  if(i<8){const p=a+1.2,q_=pier(i+1)-1.2;wall(F,p,q_,4.4,7.4,.03,mul(BD,.5),0,3);fbox(F,p-.1,q_+.1,0,.13,4.2,4.4,CONC,44,[0,0,4,.2])}}
 for(const [z0,z1,d] of [[h-1.1,h-.8,.3],[h-.8,h-.5,.42]])fbox(F,0,L,0,d,z0,z1,mul(BD,1.05),40,[0,-1,L/2,0]);fbox(F,-.2,L+.2,-.2,.5,h,h+.18,CONC,44,[0,0,L/3,.2]);
 for(const [a,dir] of [[0,-1],[L,1]])if(PASS)wallS(F,a,-30,0,F.lo-.6,h,dir,mul(BD,.7),0);if(PASS){fflat(F,0,L,-30,0,h,1,[.08,.08,.09],5);occ.push({s:[S_(fr_.from),S_(fr_.to)],c:[F.P(0,-.4,0),F.P(L,-.4,0),F.P(L,-30,0),F.P(0,-30,0)],top:F.zf+h})}
 for(const u of [-31,-19,4])fbox(F,A(u),A(u+3),-10,-6,h,h+1.8,[.2,.21,.22]);{const p=F.P(A(-8),-3,h+3.4);lpost(F.P(A(-8),-3,h+.2),p,.05,DARK,4);glowX(p,.16,[1.6,.12,.06]);light(p,[1,.1,.05],1.4,{glowOnly:1})}
 // the steel door stands open: a short concrete landing with a cold lamp over it, the leaf back against the right-hand wall, the steps going down
 fside(F,c-1.2,-6.6,0,-3.2,2.95,1,WARM,44,[0,0,2,1.2]);fside(F,c+1.2,-6.6,0,-3.2,2.95,-1,WARM,44,[0,0,2,1.2]);fflat(F,c-1.2,c+1.2,-6.6,0,2.95,-1,[.16,.165,.17]);
 fflat(F,c-1.2,c+1.2,-2.6,0,.01,1,[.27,.26,.25],18);fflat(F,c-1.6,c+1.6,0,1.5,.02,1,[.3,.31,.33],18);
 for(let i=0;i<8;i++){const d0=-2.6-i*.5,z=-(i+1)*.36;fq(F,c-1.2,c+1.2,z,z+.36,d0,[.24,.25,.27]);fflat(F,c-1.2,c+1.2,d0-.5,d0,z,1,[.22,.23,.25],18)}
 fq(F,c-1.2,c+1.2,-3.2,2.95,-6.6,[.1,.105,.11],44,[0,0,1.2,3]);fglow(F,c-1.1,c+1.1,-3.1,-1.5,-6.55,[.16,.26,.6]);
 fbox(F,c-1.15,c-1.05,-2.95,-.65,0,2.9,[.23,.22,.215],8);for(const z of [.35,1.45,2.55])fbox(F,c-1.05,c-.99,-2.9,-.7,z-.05,z+.05,[.32,.31,.3]);   // walkin-cast: the open leaf a warm grey, as the club's walls by its lamp
 fbox(F,c-1.25,c-1.15,-.05,.05,0,2.95,[.18,.19,.2]);fbox(F,c+1.15,c+1.25,-.05,.05,0,2.95,[.18,.19,.2]);fbox(F,c-1.25,c+1.25,-.05,.05,2.95,3.05,[.18,.19,.2]);
 if(PASS)q(F.P(c-.5,-1.2,2.93),F.P(c+.5,-1.2,2.93),F.P(c+.5,-2,2.93),F.P(c-.5,-2,2.93),[1.5,1.8,2.1],7);
 light(F.P(c-.6,-1.6,2.3),[1,.6,.3],2,{i:3.0,reach:5.5,noGlow:1});fbox(F,c-1.05,c-.96,-1.85,-1.35,2.05,2.4,DARK);if(PASS)q(F.P(c-.95,-1.8,2.36),F.P(c-.95,-1.4,2.36),F.P(c-.95,-1.4,2.09),F.P(c-.95,-1.8,2.09),[2.6,1.5,.55],7);   // siberia-walkin (23 Dec): the lamp over the landing is the sodium bulkhead on the left-hand wall that siberia/ opens on (scene.js, 1.6 m in; here on the open leaf, which stands against that wall), so the step through the door is one picture; it was a cold lamp in the middle of the ceiling
 light(F.P(c-.6,-.6,2.3),[1,.66,.36],1.6,{i:1.2,reach:4,noGlow:1});   // walkin-cast: this one had gone into the comment above
 fbox(F,c+.98,c+1.2,-1.25,-.85,1,1.65,[.5,.04,.03]);fline(F,[[c+1.12,-.4,2.75],[c+1.12,-6.5,2.75]],.03,DARK,4);if(PASS)q(F.P(c+1.19,-.5,2.66),F.P(c+1.19,-1.05,2.66),F.P(c+1.19,-1.05,2.44),F.P(c+1.19,-.5,2.44),[.3,1.5,.6],7);light(F.P(c,.4,1.2),[.55,.75,1],1.6,{i:1.1,reach:5,noGlow:1,half});
 // its canopy and its one lamp
 fbox(F,c-.55,c+.55,0,1,3.25,3.5,DARK);fbox(F,c-.35,c+.35,0,.9,3.5,3.68,DARK);fbox(F,c-.06,c+.06,0,.3,3.68,3.9,[.16,.17,.18]);if(PASS)q(F.P(c-.45,.15,3.24),F.P(c+.45,.15,3.24),F.P(c+.45,.95,3.24),F.P(c-.45,.95,3.24),[1.7,2,2.4],7);fglow(F,c-.5,c+.5,3.22,3.3,1.01,[1.5,1.8,2.2]);
 light(F.P(c,1.9,3.1),blueW,3.4,{i:3.1,reach:8.5,half});light(F.P(c,4,2.4),blueW,2.4,{i:.8,reach:7,noGlow:1,half});
 // the stencil: beside the door and big up the wall (the frost star and the name, as on the water tower)
 {const r_=SG.siberia,k=(r_[3]-r_[1])/(r_[2]-r_[0])*2;for(const [u0,u1,zc,col] of [[-4.5,-2.2,3.45,[.95,1.05,1.15]],[-23.4,-19,8.2,[.5,.56,.64]]]){const w=A(u1)-A(u0),hh=w*k;fglow(F,A(u0),A(u1),zc-hh/2,zc+hh/2,.05,col,6,r_)}}
 light(F.P(A(-21.2),3,7),blueW,2.2,{i:1.2,reach:9,noGlow:1,half});
 for(const [u,z] of [[20,9],[6,8],[-14,8.6],[-34,8.4]])light(F.P(A(u),5,z),[.3,.42,.78],3,{i:1.1,reach:13,noGlow:1,half});
 // drainpipes, the long pipe under the cornice, a meter box by the door
 for(const u of [8.5,-11,-35]){const a=A(u);fline(F,[[a,.5,.2],[a,.5,h-1]],.13,[.07,.075,.085],8);for(let z=1.2;z<h-1;z+=2.4)fbox(F,a-.1,a+.1,0,.5,z,z+.08,DARK)}
 fline(F,[[A(-35),.55,11],[A(r1),.55,11]],.3,[.11,.12,.135],10);for(let u=-34;u<r1;u+=4)fbox(F,A(u)-.08,A(u)+.08,0,.9,10.65,11.35,DARK);
 fbox(F,c+4.1,c+4.9,0,.3,1,2,[.25,.27,.28],5);fline(F,[[c+4.5,.12,2],[c+4.5,.12,5],[c+1.8,.12,5]],.03,[.3,.31,.32],4);
 // the shut roller door, a gooseneck lamp over it
 fbox(F,A(r0),A(r1),.02,.1,0,3.8,[.13,.15,.18],29,[0,0,1,16]);fbox(F,A(r0)-.3,A(r1)+.3,0,.3,3.8,4.2,[.2,.21,.22]);for(const a of [A(r0)-.15,A(r1)+.15])fbox(F,a-.12,a+.12,0,.18,0,3.8,[.2,.21,.22]);
 {const a=A(16.2);fline(F,[[a,.35,4.6],[a,.35,5.4],[a,.75,5.75],[a,1.25,5.45]],.04,DARK,5);fbox(F,a-.22,a+.22,1.05,1.45,5.3,5.5,DARK);if(PASS)q(F.P(a-.17,1.1,5.29),F.P(a+.17,1.1,5.29),F.P(a+.17,1.4,5.29),F.P(a-.17,1.4,5.29),[1.6,1.9,2.3],7);light(F.P(a,1.5,4.9),[.6,.8,1],2.2,{i:1.5,reach:8})}
 // Siberia's own roller door, the bikes' way in and out (Gemini starts and ends at it), rolled up: a ramp down to the bike bay, lit cold inside
 {const a0=A(b0),a1=A(b1),am=(a0+a1)/2,R=9.5,zR=-2.7,B_=-14;
  fbox(F,a0-.35,a1+.35,0,.35,3.8,4.2,[.2,.21,.22]);fbox(F,a0,a1,-1,-.25,3.35,3.8,[.12,.13,.14],29,[0,0,1,4]);for(const a of [a0-.15,a1+.15])fbox(F,a-.15,a+.15,0,.2,0,3.8,[.2,.21,.22]);
  if(PASS){const n=unit(add(mul(F.n,zR),[0,0,R])),zd=d=>.03-zR*d/R;ql(F.P(a0,-R,zR),F.P(a1,-R,zR),F.P(a1,0,.01),F.P(a0,0,.01),[.26,.26,.28],44,[0,0,2,4],n);
   for(let i=0;i<9;i++){const d=-.6-i;ql(F.P(a0+.4,d-.12,zd(d-.12)),F.P(a1-.4,d-.12,zd(d-.12)),F.P(a1-.4,d,zd(d)),F.P(a0+.4,d,zd(d)),[.5,.36,.05],5,[0,0,1,1],n)}}
  fflat(F,a0,a1,B_,-R,zR,1,[.22,.22,.24],44,[0,0,2,2]);
  fside(F,a0,B_,0,zR-.2,3.8,1,CONC,44,[0,0,5,2]);fside(F,a1,B_,0,zR-.2,3.8,-1,CONC,44,[0,0,5,2]);fflat(F,a0,a1,B_,-1,3.8,-1,[.12,.125,.13]);
  {const W2=1.2,dW=B_+.25,DH=3.3,dS=B_+.13,c0=am-W2,c1=am+W2,ST=[.5,.36,.05];   // fun-entry (24 Dec): the club's end wall with siberia/'s roller door in it, rolled up, a strip curtain across (../../siberia/sidedoor.js is its other side); it was a blue glow
   fq(F,a0,c0,zR-.2,zR+6.5,dW,[.1,.105,.11],44,[0,0,1,2]);fq(F,c1,a1,zR-.2,zR+6.5,dW,[.1,.105,.11],44,[0,0,1,2]);fq(F,c0,c1,zR+DH,zR+6.5,dW,[.1,.105,.11],44,[0,0,1,1]);
   fside(F,c0,B_,dW,zR,zR+DH,1,[.09,.095,.1]);fside(F,c1,B_,dW,zR,zR+DH,-1,[.09,.095,.1]);fflat(F,c0,c1,B_,dW,zR+DH,-1,[.09,.095,.1]);
   fbox(F,c0-.12,c0,dW,dW+.1,zR,zR+DH+.12,[.16,.165,.17]);fbox(F,c1,c1+.12,dW,dW+.1,zR,zR+DH+.12,[.16,.165,.17]);fbox(F,c0-.12,c1+.12,dW,dW+.1,zR+DH,zR+DH+.32,[.16,.165,.17]);
   for(const a of [c0-.38,c1+.38])lpost(F.P(a,dW+.3,zR),F.P(a,dW+.3,zR+.92),.07,ST,8);
   fglow(F,c0,c1,zR,zR+DH,B_-1.2,[.16,.24,.46]);fside(F,c0,B_-1.2,B_,zR,zR+DH,1,[.03,.032,.04]);fside(F,c1,B_-1.2,B_,zR,zR+DH,-1,[.03,.032,.04]);fflat(F,c0,c1,B_-1.2,B_,zR,1,[.05,.05,.055]);   // the club beyond the strips, lit cold as siberia/'s bike bay is
   if(PASS){fline(F,[[c0,dS,zR+DH-.06],[c1,dS,zR+DH-.06]],.03,[.3,.31,.33],6);const n=round((c1-c0)/.1)-1;for(let i=0;i<n;i++){const u0=c0+i*.1-.02,u1=u0+.2,v=.86+.18*hsh_(i,3),d=dS+(i%2?.014:-.014);fglow(F,u0+.012,u1-.012,zR+.04,zR+DH-.08,d,[.42*v,.56*v,.86*v])}}}
  for(const [a,dir] of [[a0+.03,1],[a1-.03,-1]])if(PASS){const P=(d,z)=>F.P(a,d,z);q(P(-1.5,2.7),P(-12.5,2.7+zR*.95),P(-12.5,2.5+zR*.95),P(-1.5,2.5),[1.2,1.55,2],7)}
  for(const d of [-3,-8,-12.5])if(PASS)q(F.P(am-1.3,d+.15,3.78),F.P(am+1.3,d+.15,3.78),F.P(am+1.3,d-.15,3.78),F.P(am-1.3,d-.15,3.78),[1.4,1.75,2.1],7);
  light(F.P(am,-1.6,3.2),[.6,.8,1],2.6,{i:3,reach:7,noGlow:1});light(F.P(am,-6,1.6),[.55,.75,1],2.4,{i:2.6,reach:7,noGlow:1});light(F.P(am,-11,0),[.45,.65,1],2.4,{i:2.6,reach:7,noGlow:1});light(F.P(am,1.2,1.4),[.5,.7,1],1.8,{i:1.2,reach:5.5,noGlow:1});
  {const a=am+1.6;fline(F,[[a,.05,4.5],[a,.05,5.4],[a,.45,5.75],[a,.95,5.45]],.04,DARK,5);fbox(F,a-.22,a+.22,.75,1.15,5.3,5.5,DARK);if(PASS)q(F.P(a-.17,.8,5.29),F.P(a+.17,.8,5.29),F.P(a+.17,1.1,5.29),F.P(a-.17,1.1,5.29),[1.6,1.9,2.3],7);light(F.P(a,1.2,4.9),[.6,.8,1],2,{i:1.3,reach:7})}}
 steamAt(S_(-36),-3.5);steamAt(D-20,lineX(D-20,1)+6);
 // rope, the man on the door just inside it (where siberia/ has him at the top of the steps, seen from the street), the queue along the wall back from the door (KESSLER.door)
 const X=lineX(D,-1),rx=X+1.35,ln=[];for(let i=0;i<8;i++)ln.push([D+1.4+i*1.5,rx]);ropeLine(ln);ropeLine([[D-1.5,rx],[D-1.5,X+2.2]]);
 man('idle',D-.45,X-.5,PI/2-.25,'door');
 [['talk',D+3.4,.75,.2,'w2'],['tell',D+4.5,.7,-PI,'m3'],['wait',D+6,.8,.5-PI,'m5'],['idle',D+7.6,.6,-PI-.3,'w4'],['talk',D+9.3,.8,-.1,'w1'],['tell',D+10.4,.75,-PI,'m1'],['wait',D+12.4,.7,.2-PI,'m6']].slice(0,K.door.queue).forEach(([k,s,d,y,w])=>man(k,s,X+d,y,w));
 // what is parked on the street (KESSLER.parked): his car and Aria's are the two that drive in, so they are left out here
 for(const [u,e,m,p] of K.parked){if(m==='porsche'||m==='aria')continue;const s=S_(u),side=-e;
  if(m==='996')parked('996',s,side*(kerb(s)+1.2),side*(PI/2+.5),p,{z:.16,lean:.17});else parked(m,s,side*(kerb(s)-1.25),e>0?PI:0,p)}
 // before and after on Siberia's side, and across the way: KESSLER.next, the same buildings Gemini and Going Home draw; the last on each side runs on 26 m to the backdrop
 for(const [u0,u1,e,kind,o] of K.next){const a=S_(u0),b=S_(u1+(u1===150?26:0)),side=-e;
  if(kind==='dress'){nsKesslerDress([u0,u1,e,kind,o]);continue}   // night-streets (dress.js): the street's life, as on Gemini and Going Home
  if(kind==='shed')shed(side,a,b,{h:o.h,lay:o.lay,tint:o.tint,plan:side>0?nsPlanFrom(u0,u1,u1+(u1===150?26:0),o):o.plan,n:o.n,lit:o.lit,high:o.high});
  else{fence(side,a,b,.2);apron(side,a,b,44,.6);stacks(side,a+2,b-2,6,o.rows,o.seed);if(o.mast!==undefined)mast(S_(o.mast),kerb(S_(o.mast))+walk(S_(o.mast))+1.2,15)}}
 {const x=-(kerb(D-76)+.75);board(D-76,x,1.7,-1.7,.8,SG.arrow,{k:22,c:[.45,.55,.68],back:1});lpost(at(D-75.9,x,.1),at(D-75.9,x,2.4),.04,[.2,.2,.21],4)}
}
// ---------- far things ----------
// ---------- (w3-city, 23 Dec) one world ----------
// The drive now runs in Keep Up's city (world.js; the city itself is ../aries/acity.js). What it builds of its own: the pier shed and its quay,
// the houses on Ramp Street (generic rows, the old quarter's houses past Vallejo), its cross streets, the drawbridge over Gemini's canal and the
// canal's quays, the sheds of Warehouse Row and the docks, Siberia's frontage (KESSLER, as Scorpio and Gemini draw it), and the ground behind its houses.
// On the shore, under the ramp, on Vallejo, Broadway and Canal Street the houses are Keep Up's and Libra's.
function oneCity(){
 pierShed();
 crossings.forEach((c,i)=>{signalSet(c,i);if(c!==1339&&c!==4030)sideStreet(c,i)});streetcar();
 rampStreet();oldQuarter();drawbridge();canalStreet();warehouseRow();dockCranes();siberiaDoor();sideGround();
 nsDress();   // night-streets: dress.js
}
// the quay between the shed's mouth and the shore: plank deck either side of the road, a timber edge, piles, two lamps and bollards
function quay(){
 const a0=-9,a1=56,c=[.27,.24,.2];
 if(PASS)for(let s=a0;s<a1;s+=4){const b=min(a1,s+4);setS(s);for(const e of [-1,1]){const x0=e*(kerb(s)+walk(s)-.2),x1=e*16,P=[at(s,x0,.1),at(s,x1,.1),at(b,x1,.1),at(b,x0,.1)];q(P[0],P[1],P[2],P[3],null,18,[x0*.5,s*.5,x1*.5,b*.5],P.map(p=>mul(shade(p,up),.55)))}}
 for(const e of [-1,1]){rbox(a0,a1,e*16-.25,e*16+.25,-5,.35,c,25,[0,0,16,1]);for(let s=a0+2;s<a1;s+=6){setS(s);lpost(at(s,e*15.6,-6),at(s,e*15.6,.1),.22,[.18,.15,.12],6);if((s-a0)%12===2)lpost(at(s,e*15.2,.1),at(s,e*15.2,.7),.2,[.1,.1,.1],8)}
  for(const s of [10,40]){setS(s);const p=at(s,e*14.6,7.2);lpost(at(s,e*14.6,.1),p,.09,BLACKIRON,5);glowX(p,.3,[1.5,.95,.45]);light(p,[1,.62,.28],2.4,{i:1.3,reach:10})}}
 // the quay's own life: a few cars nosed in to the rail, two anglers at the edge, a bait hut with its lamp
 [[6,-1,'offroad',2],[16,-1,'saloon',5],[28,1,'saloon',0],[46,1,'taxi',3]].forEach(([s,e,k,c])=>parked(k,s,e*11.2,e*PI/2,PAINTJOBS[c]));
 man('idle',22,-14.6,-PI/2,PAINTJOBS[6]);man('wait',38,14.6,PI/2,PAINTJOBS[1]);
 {const s=50,x=-12.5;setS(s);rbox(s-1.8,s+1.8,x-1.6,x+1.6,.1,2.6,[.34,.3,.25],25,[0,0,2,1]);rbox(s-2.1,s+2.1,x-1.9,x+1.9,2.6,2.8,[.2,.12,.08]);const p=at(s+2.2,x+1.7,2.3);glowX(p,.2,[1.5,1,.55]);light(p,[1,.65,.3],1.8,{i:1.2,reach:6})}
}
// Ramp Street: generic rows of the city's own kind (STYLES) from the shore to the ramp, from the ramp to Vallejo, and from the old quarter to Broadway
function rampStreet(){
 const run=(e,a,b,seed)=>{let s=a,i=seed;while(s<b-6){let w=14+floor(hsh_(i,e)*4)*4;if(s+w>b-9)w=b-s;const st=STYLES[(i*3+(e>0?1:2))%STYLES.length],tall=hsh_(i,e+7);
   block(e,s,s+w,st,hsh_(i,e+3)<.75?[SH('*','shop'),SH('*',hsh_(i,e+5)<.5?'bar':'shop')]:null,tall>.82?{tower:{h:26+tall*40}}:tall>.6?{tank:1}:{});s+=w;i++}};
 for(const e of [-1,1]){run(e,815,930,1);run(e,1004,1088,7);run(e,1112,1324,13);run(e,2002,2118,29);run(e,2142,e>0?2262:2268,37)}
 for(const [s,e] of [[1040,1],[1150,-1],[1230,1],[2060,-1],[2200,1]]){hydrant(s,e*(kerb(s)+.4));bin(s+4,e*(kerb(s)+.5))}
 for(const s of [1052,1196,2090,2236])steamAt(s,1.35);
 // the life of the street: cars in its bays, people at the shop doors and on the corners, blade signs over the walks
 const KINDS=['saloon','offroad','saloon','taxi','saloon','tourer','offroad','v10'];let n=0;
 for(const [a,b,e] of [[1020,1080,1],[1120,1200,-1],[1240,1310,1],[2010,2100,-1],[2150,2240,1]])for(let s=a+4;s<b-3;s+=6.6){if(hsh_(s,e)<.18)continue;
  parked(KINDS[n%KINDS.length],s,e*(kerb(s)+1.05),e>0?0:PI,PAINTJOBS[(n*3+1)%PAINTJOBS.length]);n++}
 const folk=[[1016,1],[1061,-1],[1124,1],[1168,-1],[1212,1],[1263,-1],[1298,1],[2014,1],[2056,-1],[2098,1],[2160,-1],[2204,1],[2248,-1],[860,1],[902,-1]];
 folk.forEach(([s,e],i)=>{const c=i%PAINTJOBS.length;if(i%3===0){man('talk',s,lineX(s,e)-e*1.1,.3,PAINTJOBS[c]);man('tell',s+1.1,lineX(s,e)-e*1.05,PI,PAINTJOBS[(c+3)%8])}
  else man(i%3===1?'wait':'idle',s,lineX(s,e)-e*.8,e>0?-1.5:1.5,PAINTJOBS[(c+5)%8])});
 for(const [s,e,k,w,h,c] of [[1030,1,'diner',1.4,1.4,[1,.35,.5]],[1092,-1,'noodle',1.7,1.7,[1,.3,.14]],[1180,1,'hotelv',1.2,6,[1,.16,.28]],[1250,-1,'cat',1.5,1.5,[.3,1,.6]],[2030,1,'tea',1,3.4,[.7,.6,.25]],[2120,-1,'park',1.6,1.6,[.4,.6,1]],[2190,1,'noodle',1.7,1.7,[1,.3,.14]],[880,-1,'diner',1.4,1.4,[1,.35,.5]]])
  if(SG[k])bladeSign(s,e,SG[k],w,h,4.4,c);
 // under the ramp: Keep Up's columns stand clear of the road; a lamp each side under the deck
 for(const s of [952,976])for(const e of [-1,1]){setS(s);const p=at(s,e*(kerb(s)+1.2),5.8);lpost(at(s,e*(kerb(s)+1.2),.1),p,.08,BLACKIRON,5);glowX(p,.24,[1.5,1.1,.6]);light(p,[1,.72,.4],2,{i:1.4,reach:9})}
}
// the canal street: from Canal Street to the drawbridge, and from it to Warehouse Row (the canal is Gemini's, ../gemini/landmarks.js)
function canalStreet(){
 const BR=[.5,.4,.36],BD=[.42,.34,.32];
 shed(1,3572,3622,{h:9,lay:1,tint:BR,plan:'rrdrr',sign:'dock',sw:7,high:1});shed(-1,3574,3628,{h:10,lay:0,tint:BD,plan:'rwrdw',saw:1,lit:.12});
 shed(1,3690,DBM-36,{h:8,lay:0,tint:BD,n:5,plan:'rrd',high:1,lit:.1});shed(-1,3686,DBM-40,{h:7.5,lay:-1,tint:[.3,.34,.36],plan:'rwrdr',vents:[8,20]});
 shed(1,DBM+30,3858,{gable:'cold',h:9,lay:2,tint:BR,plan:'wrwrdw',saw:1,lit:.12});apron(-1,DBM+30,3862,30,.6);stacks(-1,DBM+32,3858,6,3,11);
 for(const s of [3600,DBM+50])steamAt(s,1.35);
}
// Warehouse Row and the street to Kessler: sheds, yards and stacks (the warehouses' kinds, in the places this road has)
function warehouseRow(){
 const BR=[.5,.4,.36],BD=[.42,.34,.32];
 shed(1,3906,3960,{h:10,lay:0,tint:BR,sign:'cannery',high:1,plan:'rwrdw',saw:1});fence(1,3960,4016,.2);apron(1,3960,4016,34,.7);stacks(1,3962,4014,6,3,2);mast(3988,kerb(3988)+walk(3988)+1.4,14);
 apron(1,4044,4100,15);shed(1,4044,4100,{h:9.5,lay:1,tint:BD,dock:1,back:15,plan:'rror',n:8,lit:.3,high:1,sign:'cold',sw:20});shed(1,4100,4148,{h:7.5,lay:-1,tint:[.3,.34,.36],plan:'rwrdr',vents:[8,20,34],gable:'pier'});
 apron(-1,3912,3964,15);shed(-1,3912,3964,{h:8.5,lay:-1,tint:[.32,.3,.26],back:15,dock:1,plan:'rorr',n:8});shed(-1,3964,4016,{gable:'pier',h:11,lay:2,tint:BR,plan:'wrwdwr',litw:1,saw:1,sign:'cold',sw:22,high:0});
 fence(-1,4044,4170,.2);apron(-1,4044,4170,44,.6);stacks(-1,4046,4166,7,4,3);mast(4100,-(kerb(4100)+walk(4100)+1.2),15);
 shed(1,4198,4256,{h:11,lay:2,tint:BR,plan:'rwrwd',saw:1,back:10,litw:1,high:0,sign:'pier',sw:9});fence(1,4256,4322,.2);apron(1,4256,4322,40,.6);stacks(1,4258,4320,7,4,5);
 shed(-1,4176,4250,{gable:'cold',h:9,lay:0,tint:BD,plan:'rrdrw',high:1,lit:.15,sign:'cannery',sw:18});shed(-1,4250,4320,{h:10,lay:1,tint:BR,n:7,plan:'wrw',litw:1});
 {const F=lot(1,4044,4100,15),W=F.len/8;rig(F,W*1.5,{sign:1});rig(F,W*4.5,{c:[.5,.5,.5]});const G=lot(-1,3912,3964,15),V=G.len/8;rig(G,V*2.5,{sign:0});rig(G,V*6.5,{sign:5})}
 for(const s of [3930,4070,4230,4300])steamAt(s,1.35);
 for(const [s,e,k,c] of [[3940,1,'offroad',5],[4080,-1,'saloon',0],[4120,1,'saloon',4],[4220,-1,'offroad',2],[4280,1,'saloon',7]])parked(k,s,e*(kerb(s)-1.25),e>0?0:PI,PAINTJOBS[c])
}
// visual-places (24 Dec): the container terminal's ship-to-shore cranes over the stacks of Warehouse Row (the user: the docks looked weaker than
// the city, and the fog hid the cranes). Five of them, 70-100 m back on both sides, booms out away from the road, two raised; drawn in a far
// chunk with the low-fog material (k 13, as the old backdrop's cranes were) so they stand up through the docks' fog as dark steel with their
// red lamps on the apex and the boom tip and the cold floods under the boom. No road, lot or building moves
function dockCranes(){
 const C=FAR(3860,4500),list=[[3992,1,74,0,0],[4072,1,96,1,1],[4290,1,82,0,2],[4086,-1,88,0,3],[4170,-1,104,1,4]];
 for(const [s0,e,x0,up,i] of list){cur=C;curS=s0;ZR=height(s0);
  const p=at(s0,e*x0,-2),q_=at(s0,e*(x0+10),-2),u=unit([q_[0]-p[0],q_[1]-p[1],0]),v=[-u[1],u[0],0],h=48,Q=(a,b,z)=>add(p,add(add(mul(u,a),mul(v,b)),[0,0,z]));
  const k=i%2?[.07,.11,.2]:[.2,.12,.09],beam=(A,B,r_)=>post(A,B,r_,k,4,r_,13);
  for(const a of [-9,9])for(const b of [-8,8])beam(Q(a,b,0),Q(a,b,h*.62),.8);
  for(const b of [-8,8]){beam(Q(-9,b,h*.3),Q(9,b,h*.3),.7);beam(Q(-9,b,h*.62),Q(9,b,h*.62),.8);beam(Q(-9,b,h*.3),Q(9,b,h*.62),.4)}
  for(const a of [-9,9])beam(Q(a,-8,h*.62),Q(a,8,h*.62),.7);
  const tip=up?Q(18,0,h*1.62):Q(52,0,h*.66);
  for(const b of [-3,3]){beam(Q(-22,b,h*.66),Q(0,b,h*.66),.9);beam(Q(0,b,h*.66),up?Q(18,b,h*1.62):Q(52,b,h*.66),.9);beam(Q(0,b,h*.66),Q(0,b,h),.7);beam(Q(0,b,h),up?Q(16,b,h*1.5):Q(40,b,h*.68),.25);beam(Q(0,b,h),Q(-20,b,h*.68),.25)}
  if(PASS){const m=[.3,.31,.32];for(const [a0,a1] of [[-22,-12]]){const B=(a,b,z)=>Q(a,b,z);q(B(a0,-3.5,h*.66+4.5),B(a1,-3.5,h*.66+4.5),B(a1,-3.5,h*.66+.8),B(a0,-3.5,h*.66+.8),m,13);q(B(a1,3.5,h*.66+4.5),B(a0,3.5,h*.66+4.5),B(a0,3.5,h*.66+.8),B(a1,3.5,h*.66+.8),m,13);q(B(a0,-3.5,h*.66+4.5),B(a0,3.5,h*.66+4.5),B(a1,3.5,h*.66+4.5),B(a1,-3.5,h*.66+4.5),mul(m,.8),13)}}
  for(const [g,c_,r_] of [[Q(0,0,h+1),[1,.12,.07],3.4],[tip,[1,.12,.07],3.4],[Q(-22,0,h*.66+5),[1,.12,.07],2.6]]){glowX(g,1,mul(c_,1.4));light(g,c_,r_,{glowOnly:1})}
  if(!up)for(const a of [14,30,46]){const g=Q(a,0,h*.63);glowX(g,.9,[1.3,1.25,1.15]);light(g,[.8,.9,1],2.6,{glowOnly:1})}
  for(const a of [-9,9]){const g=Q(a,0,h*.6);glowX(g,.8,[1.4,1.2,.8]);light(g,[1,.85,.55],2.2,{glowOnly:1})}}
 setS(4300)
}
// the ground behind this road's own houses, so no gap shows below them (Keep Up's city has its own elsewhere)
function sideGround(){
 if(PASS)for(let s=roadStart;s<roadEnd;s+=12){if(!(s>800&&s<2290||s>3540)||s+12>DBM-28&&s<DBM+28)continue;setS(s);for(const e of [-1,1]){if(e<0&&groundHoles.some(([a,b])=>s<b&&s+12>a))continue;const x=kerb(s)+walk(s)-.2,x2=kerb(s+12)+walk(s+12)-.2,far=42;q(at(s,e*x,-.06),at(s,e*far,-.5),at(s+12,e*far,-.5),at(s+12,e*x2,-.06),[.055,.055,.065],13)}}
}
